import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.env.QA_DISCOVER_URL || "http://localhost:4191";
assert.ok(["localhost", "127.0.0.1"].includes(new URL(base).hostname), "Local QA only");
const realContainer = process.argv.includes("--real-container");
const dir = "storage/qa/analytics";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.QA_CHROMIUM_PATH || "C:/Users/aschz/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe",
});
const report = { realContainer, routes: [], receipts: [], whatsapp: [], errors: [], googleRequests: 0 };
const canary = "PRIVATE_ANALYTICS_CANARY";
const conversionId = "0123456789abcdef0123456789abcdef";
const loaderRequests = [];
const googleRequests = [];
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" });
const googleHost = /(^|\.)(google\.[a-z.]+|google-analytics\.com|googletagmanager\.com|googleadservices\.com|doubleclick\.net|googlesyndication\.com)$/;
await context.route("**/*", async (route) => {
  const request = route.request(), url = new URL(request.url());
  if (url.hostname === "wa.me") return route.fulfill({ status: 200, contentType: "text/html", body: "Local QA: no message sent" });
  if (!googleHost.test(url.hostname)) return route.continue();
  if (url.hostname === "www.googletagmanager.com" && url.pathname === "/gtm.js") loaderRequests.push(request.url());
  if (request.resourceType() === "script" && url.hostname === "www.googletagmanager.com" && /^\/(gtm\.js|gtag\/)/.test(url.pathname)) {
    if (realContainer) {
      const response = await fetch(request.url());
      return route.fulfill({ status: response.status, contentType: "application/javascript", body: await response.text() });
    }
    return route.fulfill({ contentType: "application/javascript", body: "window.__qaGtmLoads=(window.__qaGtmLoads||0)+1;" });
  }
  // Inspect but never deliver measurement hits, including tests with the real public container.
  googleRequests.push(request.url() + " " + (request.postData() || ""));
  return route.fulfill({ status: 204 });
});
const page = await context.newPage();
page.setDefaultTimeout(12000);
page.on("pageerror", (error) => report.errors.push(error.message));
page.on("popup", async (popup) => { await popup.close(); });
const events = () => page.evaluate(() => (window.dataLayer || []).filter((e) => e?.measurement_source === "discover_app" && e?.event));
const count = async (name) => (await events()).filter((e) => e.event === name).length;
async function ready() {
  await page.waitForFunction(() => window.dataLayer?.some((e) => e?.event === "page_view"));
  await page.waitForTimeout(100);
}
async function privacy() {
  const text = JSON.stringify(await events());
  for (const forbidden of [canary, "private-qa@example.invalid", "info@deviaje.mx", "12125550123", "\"requestId\"", "wa.me", "Idempotency-Key"]) {
    assert.ok(!text.includes(forbidden), "Personal/private data in application events");
  }
}
async function fillContact() {
  const form = page.locator("form[data-contact-form]");
  await form.locator('input[name="name"]').fill(canary);
  await form.locator('input[name="email"]').fill("private-qa@example.invalid");
  await form.locator('input[name="phone"]').fill("+12125550123");
  await form.locator("textarea").fill(canary);
  return form;
}
try {
  if (realContainer) {
    await page.goto(base + `/en/tailor-made-trips?package=MEX-CUN-7D6N&origin=${canary}&email=private-qa%40example.invalid#${canary}`);
    await ready();
    await page.evaluate((token) => {
      history.pushState({}, "", `/en/tailor-made-trips?package=MEX-CUN-7D6N&destination=cancun&origin=${token}&email=private-qa%40example.invalid`);
    }, canary);
    const form = await fillContact();
    await form.locator('input[name="consent"]').check();
    await page.route("**/api/contact", (route) => route.fulfill({ status: 202, json: { ok: true, conversionId } }));
    await form.locator('button[type="submit"]').click();
    await form.locator('[data-state="success"]').waitFor();
    assert.equal(await count("discover_lead_submitted"), 1);
    assert.equal(loaderRequests.filter((url) => new URL(url).searchParams.get("id") === "GTM-K45KXVZR").length, 1);
    await privacy();
    await page.goto(base + "/en");
    await ready();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.locator('a.whatsapp-float.is-visible[href^="https://wa.me/"]').click();
    assert.equal(await count("whatsapp_click"), 1);
    assert.equal(await count("discover_lead_submitted"), 0);
    await page.waitForTimeout(2500);
    await privacy();
    assert.equal((await context.cookies(base)).some(({ name }) => /^_gcl_/.test(name)), false);
    for (const hit of googleRequests) {
      let decoded = hit;
      for (let i = 0; i < 3; i++) { try { decoded = decodeURIComponent(decoded); } catch { break; } }
      const privateValues = [canary, canary.toLowerCase(), "private-qa@example.invalid", "12125550123", "+12125550123"];
      const privateHashes = privateValues.map((value) => createHash("sha256").update(value).digest("hex"));
      for (const forbidden of [...privateValues, ...privateHashes]) {
        assert.ok(!decoded.includes(forbidden), "Google's current container attempted to transmit private data");
      }
    }
    report.googleRequests = googleRequests.length;
  } else {
    const landingUrl = new URL("/", base);
    const clickIds = { gclid: "qa-gclid_123", gbraid: "qa-gbraid_456", wbraid: "qa-wbraid_789" };
    for (const [name, value] of Object.entries(clickIds)) landingUrl.searchParams.set(name, value);
    landingUrl.searchParams.set("email", "private-qa@example.invalid");
    const landing = await context.request.get(landingUrl.href, { maxRedirects: 0 });
    const redirected = new URL(landing.headers().location, base);
    assert.equal(landing.status(), 307);
    assert.equal(redirected.pathname, "/en");
    assert.deepEqual(Object.fromEntries(redirected.searchParams), clickIds);
    await page.goto(base + "/en");
    await ready();
    assert.equal(await count("page_view"), 1);
    assert.equal(await page.locator("#discover-gtm-loader").count(), 1);
    const loads = loaderRequests.length;
    await page.locator(".tour-card-main").first().click();
    await page.waitForURL("**/en/tours/cancun-all-inclusive");
    await page.waitForFunction(() => window.dataLayer?.some((e) => e?.event === "view_package"));
    assert.equal(await count("select_package"), 1);
    assert.equal(await count("page_view"), 2);
    assert.equal(loaderRequests.length, loads, "No container reload on SPA navigation");
    await page.locator("a.language").click();
    await page.waitForURL("**/es/tours/cancun-todo-incluido");
    await page.waitForFunction(() => window.dataLayer?.some((e) => e?.event === "view_package" && e.language === "es"));
    assert.equal(await count("select_package"), 1, "Language switch is not package selection");
    assert.equal(await count("page_view"), 3);
    await page.goBack();
    await page.waitForURL("**/en/tours/cancun-all-inclusive");
    await page.waitForTimeout(200);
    assert.equal(await count("page_view"), 4, "Back counts one visit");
    const packages = {
      en: ["cancun-all-inclusive", "guadalajara-tequila", "mexico-city"],
      es: ["cancun-todo-incluido", "guadalajara-tequila", "ciudad-de-mexico"],
    };
    for (const locale of ["en", "es"]) {
      for (const slug of packages[locale]) {
        const path = `/${locale}/tours/${slug}`;
        await page.goto(base + path);
        await ready();
        assert.equal(await count("page_view"), 1);
        assert.equal(await count("view_package"), 1);
        assert.equal((await events()).find((e) => e.event === "view_package").language, locale);
        report.routes.push(path);
      }
      const plannerPath = locale === "en" ? "/en/tailor-made-trips" : "/es/viajes-personalizados";
      for (const [http, response, accepted, converts] of [
        [202, { ok: true, conversionId }, true, true],
        [202, { ok: true, conversionId: "invalid-id" }, true, false],
        [202, { ok: false, conversionId }, false, false],
        [200, { ok: true, conversionId }, false, false],
        [422, { ok: false }, false, false],
        [503, { ok: true, conversionId }, false, false],
      ]) {
        await page.goto(base + `${plannerPath}?package=MEX-CUN-7D6N&origin=${canary}&email=private-qa%40example.invalid`);
        await ready();
        let submitted = 0;
        await page.route("**/api/contact", (route) => {
          submitted++;
          return route.fulfill({ status: http, json: response });
        });
        const form = await fillContact();
        const before = await count("page_view");
        await form.locator('button[type="submit"]').click();
        assert.equal(submitted, 0, "Invalid form cannot submit or convert");
        assert.equal(await count("discover_lead_submitted"), 0);
        await form.locator('input[name="consent"]').check();
        await form.locator('button[type="submit"]').click();
        await form.locator(accepted ? '[data-state="success"]' : '[data-state="error"]').waitFor();
        assert.equal(await count("quote_request_validated"), Number(accepted));
        assert.equal(await count("quote_request_received"), Number(accepted));
        assert.equal(await count("generate_lead"), 0, "Email acceptance is not delivery");
        assert.equal(await count("discover_lead_submitted"), Number(converts));
        if (converts) {
          const lead = (await events()).find((e) => e.event === "discover_lead_submitted");
          assert.equal(lead.lead_transaction_id, conversionId);
          assert.equal(lead.page_type, "plan");
          await form.evaluate((element, id) => element.dispatchEvent(new CustomEvent("contact:accepted", {
            bubbles: true,
            detail: { requestId: "duplicate-qa", conversionId: id, sourceUrl: location.href },
          })), conversionId);
          assert.equal(await count("discover_lead_submitted"), 1, "The same receipt cannot convert twice");
        }
        assert.equal(await count("page_view"), before, "Form receipts do not create virtual pages");
        await privacy();
        report.receipts.push({ locale, http, accepted, leads: Number(converts) });
        await page.unroute("**/api/contact");
      }
    }
    await page.goto(base + "/en");
    await ready();
    for (const [selector, event] of [
      ['footer a[href^="mailto:"]', "email_click"],
      ['footer a[href*="www.instagram.com/"]', "instagram_click"],
      ['footer a[href*="www.facebook.com/"]', "facebook_click"],
    ]) {
      await page.evaluate(() => window.addEventListener("click", (event) => event.preventDefault(), { once: true }));
      await page.locator(selector).click();
      assert.equal(await count(event), 1);
    }
    assert.equal(await count("discover_lead_submitted"), 0);
    await privacy();
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      for (const locale of ["en", "es"]) {
        await page.goto(base + "/" + locale);
        await ready();
        const office = page.locator('.branch-feature a[href^="https://wa.me/"]');
        for (let i = 0; i < 2; i++) {
          const before = await count("whatsapp_click");
          await office.nth(i).click();
          assert.equal(await count("whatsapp_click"), before + 1);
          assert.equal((await events()).filter((e) => e.event === "whatsapp_click").at(-1).office, i === 0 ? "monterrey" : "guadalajara");
        }
        const floating = page.locator('a.whatsapp-float[href^="https://wa.me/"]');
        await floating.click();
        assert.equal((await events()).filter((e) => e.event === "whatsapp_click").at(-1).interaction_location, "floating");
        assert.equal(await count("generate_lead"), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false);
        report.whatsapp.push({ locale, width, officeAndFloating: true });
        if (width === 375 || width === 1440) await page.screenshot({ path: `${dir}/${locale}-${width}.png` });
      }
    }
    await context.route("**/gtm.js?*", (route) => route.abort());
    await page.goto(base + "/en/tours/cancun-all-inclusive");
    await ready();
    assert.equal(await page.locator(".tour-itinerary > details").count(), 7);
    assert.equal(await page.locator("form[data-contact-form]").count(), 1);
    assert.equal(report.errors.length, 0);
  }
  writeFileSync(`${dir}/${realContainer ? "container-privacy" : "report"}.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report));
} finally {
  await browser.close();
}
