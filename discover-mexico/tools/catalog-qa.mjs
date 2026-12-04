import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.env.QA_DISCOVER_URL || "http://127.0.0.1:4191";
assert.ok(["127.0.0.1", "localhost"].includes(new URL(base).hostname), "Local QA only");
const output = "storage/qa/catalog";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.QA_CHROMIUM_PATH || "C:/Users/aschz/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe",
});
const context = await browser.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" });
await context.route("**/*", (route) => {
  const url = new URL(route.request().url());
  if (url.origin === base) return route.continue();
  return route.fulfill({ status: 200, body: "" });
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const eventCount = (name) => page.evaluate((event) => (window.dataLayer || []).filter((entry) => entry?.event === event).length, name);

try {
  const landing = await context.request.get(base + "/destinations/south-america?utm_source=google&gclid=test-click&gbraid=test-braid&wbraid=test-web", { maxRedirects: 0 });
  assert.equal(landing.status(), 308);
  const target = new URL(landing.headers().location, base);
  assert.equal(target.pathname, "/en/destinations/south-america");
  assert.deepEqual(Object.fromEntries(target.searchParams), { utm_source: "google", gclid: "test-click", gbraid: "test-braid", wbraid: "test-web" });

  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: width === 1440 ? 960 : 844 });
    await page.goto(base + "/en");
    assert.equal(await page.locator("main h1").innerText(), "Discover Latin America\n& the Caribbean");
    assert.equal(await page.locator(".discover-region-card").count(), 4);
    assert.equal(await page.locator(".discover-place-card").count(), 12);
    assert.equal(await page.locator(".discover-style-grid a").count(), 10);
    assert.equal(await page.locator(".tour-card").count(), 3);
    await page.locator(".discover-hero-main img").evaluate((image) => image.decode());
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
    if (width !== 320) await page.screenshot({ path: `${output}/home-${width}.png` });
    if (width === 390) {
      await page.getByRole("button", { name: "Toggle navigation" }).click();
      await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Destinations", exact: true }).click();
      await page.waitForURL("**/en/destinations");
      assert.equal(await page.locator(".discover-region-card").count(), 4);
    }
  }

  for (const [locale, path, names] of [
    ["en", "destinations", ["Mexico", "South America", "Central America", "Caribbean"]],
    ["es", "destinos", ["México", "Sudamérica", "Centroamérica", "Caribe"]],
  ]) {
    for (const [index, id] of ["mexico", "south-america", "central-america", "caribbean"].entries()) {
      await page.goto(`${base}/${locale}/${path}/${id}?utm_source=google`);
      assert.equal(await page.locator("main h1").innerText(), names[index]);
      assert.match(await page.locator("link[rel=canonical]").getAttribute("href"), new RegExp(`/${locale}/${path}/${id}$`));
      await page.locator(".discover-heading-image img").evaluate((image) => image.decode());
      assert.equal(await page.locator('.discover-page-heading a[href$="region=' + id + '"]').count(), 1);
      assert.equal(await page.locator('.discover-quote a[href$="region=' + id + '"]').count(), 1);
      assert.ok(await page.locator(".discover-place-card").count() >= 7);
    }
  }

  await page.setViewportSize({ width: 1440, height: 940 });
  await page.goto(base + "/en/destinations/south-america?utm_source=google&utm_campaign=qa");
  await page.screenshot({ path: `${output}/south-america-1440.png` });
  await page.locator(".site-header .language").click();
  await page.waitForURL("**/es/destinos/south-america?utm_source=google&utm_campaign=qa");
  await page.goto(base + "/en/destinations/cartagena");
  await page.locator('.discover-style-grid a[href*="experience=culture"]').click();
  await page.waitForURL("**/en/tailor-made-trips?destination=cartagena&experience=culture");
  const form = page.locator("form[data-contact-form]");
  assert.match(await form.locator(".discover-trip-context").innerText(), /Cartagena · Cultural Experiences/);
  assert.equal(await form.locator('input[name="destination"]').getAttribute("value"), "cartagena");
  assert.equal(await form.locator('input[name="experience"]').getAttribute("value"), "culture");
  await page.screenshot({ path: `${output}/plan-1440.png` });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${output}/plan-390.png` });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);

  const receipts = [];
  const conversionId = "c0".repeat(16);
  await page.route("**/api/contact", (route) => {
    const request = route.request();
    receipts.push({ key: request.headers()["idempotency-key"], trip: request.postDataJSON().trip });
    return receipts.length === 1
      ? route.fulfill({ status: 502, json: { error: "DELIVERY_UNAVAILABLE" } })
      : route.fulfill({ status: 202, json: { ok: true, conversionId } });
  });
  await form.locator('input[name="name"]').fill("Discover Catalog QA");
  await form.locator('input[name="email"]').fill("catalog-test@example.invalid");
  await form.locator("textarea").fill("QA details only");
  const submit = form.locator('button[type="submit"]');
  await submit.click();
  assert.equal(receipts.length, 0);
  await form.locator('input[name="consent"]').check();
  await submit.click();
  await form.locator('[data-state="error"]').waitFor();
  assert.equal(await eventCount("discover_lead_submitted"), 0);
  await submit.click();
  await form.locator('[data-state="success"]').waitFor();
  assert.deepEqual(receipts.map((receipt) => receipt.trip), [
    { destination: "cartagena", experience: "culture" }, { destination: "cartagena", experience: "culture" },
  ]);
  assert.equal(receipts[0].key, receipts[1].key);
  for (const event of ["quote_request_validated", "quote_request_received", "discover_lead_submitted"]) assert.equal(await eventCount(event), 1);
  const lead = await page.evaluate(() => window.dataLayer.find((entry) => entry?.event === "discover_lead_submitted"));
  assert.equal(lead.lead_transaction_id, conversionId);
  assert.equal(lead.destination, "cartagena");
  assert.equal(lead.page_type, "plan");
  assert.doesNotMatch(JSON.stringify(lead), /Catalog QA|catalog-test|QA details|\?destination=/);
  assert.equal(await page.locator("#discover-gtm-loader").count(), 1);
  await page.evaluate((id) => document.dispatchEvent(new CustomEvent("contact:accepted", {
    detail: { requestId: "fake-retry", sourceUrl: location.href, conversionId: id },
  })), conversionId);
  assert.equal(await eventCount("discover_lead_submitted"), 1);
  assert.deepEqual(errors, []);
  console.log("Catalog QA passed at 1440, 390 and 320 px. Four regions in both languages and one deduplicated conversion after retry.");
} finally {
  await browser.close();
}
