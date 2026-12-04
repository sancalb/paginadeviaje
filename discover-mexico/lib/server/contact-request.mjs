import { createHash } from "node:crypto";

const maxBodyBytes = 16 * 1024;
const emailPattern = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const controlCharacters = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

async function readContact(body) {
  if (!body) return { error: "INVALID_CONTACT", status: 400 };
  const reader = body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBodyBytes) {
        void reader.cancel().catch(() => {});
        return { error: "CONTACT_TOO_LARGE", status: 413 };
      }
      chunks.push(value);
    }
    return { value: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { error: "INVALID_CONTACT", status: 400 };
  } finally {
    reader.releaseLock();
  }
}

function validatedContact(value, site) {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      value.consent !== true || value.website !== "" ||
      !(value.locale === "es" || (site === "discover" && value.locale === "en"))) return null;

  const { name, email = "", phone = "", details = "" } = value;
  if (![name, email, phone, details].every((field) => typeof field === "string" && !controlCharacters.test(field))) return null;

  const contact = { name: name.trim(), email: email.trim(), phone: phone.trim(), details: details.trim(), locale: value.locale };
  if (!contact.name || contact.name.length > 120 || /[\r\n]/.test(contact.name) || contact.details.length > 2000) return null;
  if (!contact.email && !contact.phone) return null;
  if (contact.email && (contact.email.length > 254 || !emailPattern.test(contact.email))) return null;
  const digits = contact.phone.replace(/\D/g, "").length;
  if (contact.phone && (contact.phone.length > 32 || !/^\+?[\d ().-]+$/.test(contact.phone) || digits < 7 || digits > 15)) return null;
  return contact;
}

/** @type {(value: unknown) => string[]} */
const noTripDetails = () => [];

export function createContactHandler({ site, env = process.env, transport = fetch, now = Date.now, tripDetails = noTripDetails }) {
  const siteName = site === "discover" ? "Discover Mexico" : "deviaje.mx";
  let minuteStart = 0;
  let requests = 0;
  const reply = (status, body, headers = {}) => Response.json(body, {
    status, headers: { "Cache-Control": "no-store", ...headers },
  });

  return async function handleContact(request) {
    if (request.method !== "POST") return reply(405, { error: "METHOD_NOT_ALLOWED" }, { Allow: "POST" });
    const token = env.CONTACT_RESEND_API_KEY?.trim();
    const from = env.CONTACT_EMAIL_FROM?.trim();
    const to = env.CONTACT_EMAIL_TO?.trim();
    const origins = (env.CONTACT_FORM_ORIGIN || "").split(",").map((origin) => origin.trim()).filter(Boolean);
    if (!token || !from || !to || !emailPattern.test(to) || !origins.length) {
      return reply(503, { error: "CONTACT_UNAVAILABLE" });
    }
    if (!origins.includes(request.headers.get("origin")) || request.headers.get("sec-fetch-site") === "cross-site") {
      return reply(403, { error: "ORIGIN_NOT_ALLOWED" });
    }
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) {
      return reply(415, { error: "JSON_REQUIRED" });
    }
    const key = request.headers.get("idempotency-key") || "";
    if (!uuidPattern.test(key)) return reply(400, { error: "IDEMPOTENCY_KEY_REQUIRED" });
    if (Number(request.headers.get("content-length")) > maxBodyBytes) {
      return reply(413, { error: "CONTACT_TOO_LARGE" });
    }
    const time = now();
    if (time - minuteStart >= 60_000) {
      minuteStart = time;
      requests = 0;
    }
    if (requests >= 20) return reply(429, { error: "RATE_LIMITED" }, {
      "Retry-After": String(Math.max(1, Math.ceil((minuteStart + 60_000 - time) / 1000))),
    });
    requests++;

    const parsed = await readContact(request.body);
    if (parsed.error) return reply(parsed.status, { error: parsed.error });
    const contact = validatedContact(parsed.value, site);
    if (!contact) return reply(422, { error: "INVALID_CONTACT" });

    const text = [
      `Sitio: ${siteName}`,
      `Idioma del formulario: ${contact.locale === "en" ? "Inglés" : "Español"}`,
      `Nombre: ${contact.name}`,
      `Correo: ${contact.email || "Sin correo"}`,
      `Teléfono: ${contact.phone || "Sin teléfono"}`,
      ...tripDetails(parsed.value.trip),
      "",
      "Detalles del viaje",
      contact.details || "Sin detalles adicionales",
    ].join("\n");

    try {
      const upstream = await transport("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(10_000),
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          "Idempotency-Key": `contact/${site}/${key.toLowerCase()}`,
        },
        body: JSON.stringify({
          from, to: [to], subject: `Solicitud de viaje · ${siteName}`, text,
          ...(contact.email ? { reply_to: contact.email } : {}),
        }),
      });
      if (!upstream.ok) {
        void upstream.body?.cancel().catch(() => {});
        return reply(502, { error: "DELIVERY_UNAVAILABLE" });
      }
      const result = await upstream.json();
      if (typeof result?.id !== "string" || !result.id) return reply(502, { error: "DELIVERY_UNAVAILABLE" });
      if (site === "discover") {
        // Use the provider's idempotent message ID without exposing it or any form field.
        const conversionId = createHash("sha256").update(`discover-contact-v1:${result.id}`).digest("hex").slice(0, 32);
        return reply(202, { ok: true, conversionId });
      }
      return reply(202, { ok: true });
    } catch {
      return reply(502, { error: "DELIVERY_UNAVAILABLE" });
    }
  };
}
