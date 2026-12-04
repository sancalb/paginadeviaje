const contactAttempts = new WeakMap();

const contactMessages = {
  en: {
    missing: "Enter an email address or phone number.",
    invalid: "Check your name, email and phone number.",
    pending: "Sending your request…",
    success: "Thanks. We received your request and will get in touch.",
    unavailable: "We couldn't send your request. Your details are still here. Try again or contact us on WhatsApp.",
    slowDown: "Please wait a minute and try again.",
  },
  es: {
    missing: "Escribe un correo electrónico o un número de teléfono.",
    invalid: "Revisa tu nombre, correo electrónico y número de teléfono.",
    pending: "Enviando tu solicitud…",
    success: "Gracias. Recibimos tu solicitud y nos pondremos en contacto contigo.",
    unavailable: "No pudimos enviar tu solicitud. Tus datos siguen aquí. Inténtalo de nuevo o escríbenos por WhatsApp.",
    slowDown: "Espera un minuto e inténtalo de nuevo.",
  },
};

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.matches("[data-contact-form]")) return;
  event.preventDefault();

  const fields = form.querySelector("fieldset");
  const status = form.querySelector("[data-contact-status]");
  if (fields.disabled) return;

  const data = new FormData(form);
  const locale = data.get("locale") === "en" ? "en" : "es";
  const message = contactMessages[locale];
  const show = (state, text) => {
    status.dataset.state = state;
    status.textContent = text;
  };
  const email = data.get("email").trim();
  const phone = data.get("phone").trim();
  if (!email && !phone) {
    show("error", message.missing);
    form.elements.namedItem("email").focus();
    return;
  }

  const trip = Object.fromEntries([...form.querySelectorAll("[data-contact-trip]")]
    .map((field) => [field.name, field.value]));
  const body = JSON.stringify({
    locale, email, phone,
    name: data.get("name").trim(),
    details: data.get("details").trim(),
    website: data.get("website"),
    consent: data.get("consent") === "on",
    ...(Object.keys(trip).length ? { trip } : {}),
  });

  const sourceUrl = new URL(window.location.pathname, window.location.origin);
  for (const name of ["package", "destination", "journey", "region", "experience"]) {
    if (trip[name]) sourceUrl.searchParams.set(name, trip[name]);
  }
  fields.disabled = true;
  show("pending", message.pending);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    let attempt = contactAttempts.get(form);
    if (attempt?.body !== body) {
      attempt = { body, key: crypto.randomUUID() };
      contactAttempts.set(form, attempt);
    }

    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": attempt.key },
      body,
      signal: controller.signal,
    });
    const receipt = response.status === 202 ? await response.json() : null;
    if (receipt?.ok === true) {
      form.reset();
      contactAttempts.delete(form);
      show("success", message.success);
      document.dispatchEvent(new CustomEvent("contact:accepted", {
        detail: { requestId: attempt.key, sourceUrl: sourceUrl.href, conversionId: receipt.conversionId },
      }));
    } else {
      const errorMessage = response.status === 422 ? message.invalid :
        response.status === 429 ? message.slowDown : message.unavailable;
      show("error", errorMessage);
    }
  } catch {
    show("error", message.unavailable);
  } finally {
    clearTimeout(timeout);
    fields.disabled = false;
  }
});
