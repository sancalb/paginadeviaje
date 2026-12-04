import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { contactTripLines } from "../../contact-trip.ts";
import { createContactHandler } from "../contact-request.mjs";

const origin = "https://discover.example";
const env = {
  CONTACT_FORM_ORIGIN: origin,
  CONTACT_RESEND_API_KEY: "synthetic-server-key",
  CONTACT_EMAIL_FROM: "Travel <sender@example.invalid>",
  CONTACT_EMAIL_TO: "team@example.invalid",
};
const input = {
  locale: "es",
  name: "María Prueba",
  email: "",
  phone: "+52 81 5555 0123",
  details: "Queremos visitar Oaxaca.\nFechas flexibles, somos cuatro.",
  website: "",
  consent: true,
};
const request = (body = input, { key = randomUUID(), from = origin } = {}) => new Request(origin + "/api/contact", {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: from, "Idempotency-Key": key },
  body: JSON.stringify(body),
});

test("both sites send the original notes to the configured inbox and identify their source", async () => {
  const key = randomUUID();
  const calls = [];
  const transport = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return Response.json({ id: "synthetic-provider-receipt" });
  };
  for (const site of ["deviaje", "discover"]) {
    const handle = createContactHandler({ site, env, transport });
    let priorConversionId;
    for (let i = 0; i < 2; i++) {
      const response = await handle(request(input, { key }));
      assert.equal(response.status, 202);
      const body = await response.json();
      if (site === "deviaje") {
        assert.deepEqual(body, { ok: true });
      } else {
        assert.equal(body.ok, true);
        assert.match(body.conversionId, /^[a-f\d]{32}$/);
        assert.ok(!JSON.stringify(body).includes("synthetic-provider-receipt"));
        if (priorConversionId) assert.equal(body.conversionId, priorConversionId);
        priorConversionId = body.conversionId;
      }
    }
  }
  assert.deepEqual(calls.map(({ init }) => init.headers["Idempotency-Key"]), [
    `contact/deviaje/${key}`, `contact/deviaje/${key}`,
    `contact/discover/${key}`, `contact/discover/${key}`,
  ]);
  for (const { url, body } of calls) {
    assert.equal(url, "https://api.resend.com/emails");
    assert.deepEqual(body.to, [env.CONTACT_EMAIL_TO]);
    assert.ok(body.text.includes(input.details));
    assert.ok(body.text.includes(input.phone));
    assert.equal(body.reply_to, undefined);
  }
  assert.match(calls[0].body.subject, /deviaje\.mx/);
  assert.match(calls[2].body.subject, /Discover Mexico/);
});

test("an English request can use email alone and omit trip details", async () => {
  const handle = createContactHandler({
    site: "discover", env,
    transport: async (_url, init) => {
      const body = JSON.parse(init.body);
      assert.equal(body.reply_to, "visitor@example.invalid");
      assert.match(body.text, /Inglés/);
      return Response.json({ id: "synthetic" });
    },
  });
  const response = await handle(request({
    ...input, locale: "en", phone: undefined, email: "visitor@example.invalid", details: undefined,
  }));
  assert.equal(response.status, 202);
});

test("rejects invalid submissions and unconfigured delivery before calling the provider", async () => {
  const transport = () => assert.fail("the email provider must not be called");
  const handle = createContactHandler({ site: "deviaje", env, transport });
  assert.equal((await handle(request(input, { from: "https://another.example" }))).status, 403);
  for (const update of [
    { consent: false }, { website: "automated" }, { phone: "" }, { phone: "123" },
    { email: "invalid email" }, { name: "  " }, { locale: "en" }, { details: "x".repeat(2001) },
  ]) {
    assert.equal((await handle(request({ ...input, ...update }))).status, 422);
  }
  assert.equal((await handle(request({ ...input, details: "x".repeat(17_000) }))).status, 413);
  const unconfigured = createContactHandler({ site: "deviaje", env: {}, transport });
  assert.equal((await unconfigured(request())).status, 503);
});

test("provider failures never produce a success confirmation or expose provider data", async () => {
  for (const transport of [
    async () => Response.json({ name: "sensitive upstream error" }, { status: 400 }),
    async () => Response.json({}),
    async () => { throw new Error("sensitive upstream error"); },
  ]) {
    const handle = createContactHandler({ site: "discover", env, transport });
    const response = await handle(request());
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: "DELIVERY_UNAVAILABLE" });
  }
});

test("Discover sends approved trip context separately from the traveler's notes", async () => {
  let email;
  const handle = createContactHandler({
    site: "discover", env, tripDetails: contactTripLines,
    transport: async (_url, init) => {
      email = JSON.parse(init.body);
      return Response.json({ id: "synthetic" });
    },
  });
  const response = await handle(request({
    ...input,
    trip: {
      package: "MEX-CUN-7D6N", hotelCategory: "luxury", budget: "1000-2000",
      destination: "oaxaca", journey: "private@example.invalid",
    },
  }));
  assert.equal(response.status, 202);
  assert.ok(email.text.includes("Paquete: MEX-CUN-7D6N"));
  assert.ok(email.text.includes("Destino: cancun"));
  assert.ok(email.text.includes("Categoría de hotel: luxury"));
  assert.ok(email.text.includes("Presupuesto por persona (USD): 1000-2000"));
  assert.ok(email.text.includes(input.details));
  assert.ok(!email.text.includes("private@example.invalid"));
});
