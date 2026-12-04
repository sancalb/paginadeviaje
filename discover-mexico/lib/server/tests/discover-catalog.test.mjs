import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { regionIds, experienceIds, experiences, regions } from "../../../data/discover-catalog.ts";
import { places, findPlace, featuredPlaces } from "../../../data/discover-places.ts";
import { publishedTourPrice, tourPackages } from "../../../data/tour-packages.ts";
import { alternatePath, href, planHref } from "../../routes.ts";
import { adLandingPath, marketingParams } from "../../ad-attribution.ts";
import { contextForUrl, createAnalyticsClient } from "../../analytics.ts";
import { contactTrip, contactTripLabels, contactTripLines } from "../../contact-trip.ts";
import sitemap from "../../../app/sitemap.ts";

const root = new URL("../../../", import.meta.url);
const site = "https://discover.deviaje.mx";

test("catalog destinations, styles and regions link to bilingual indexed routes with licensed media", async () => {
  const credits = (await Promise.all(["image-credits", "latin-america-image-credits"].map((name) =>
    readFile(new URL(`data/${name}.json`, root), "utf8").then(JSON.parse),
  ))).flatMap((set) => set.images || set);
  const urlset = sitemap();
  assert.equal(new Set(urlset.map(({ url }) => url)).size, urlset.length);
  assert.equal(regionIds.length, 4);
  assert.equal(featuredPlaces.length, 12);
  assert.equal(experienceIds.length, 10);
  for (const [section, ids] of [["destinations", [...regionIds, ...places.map(({ id }) => id)]], ["experiences", experienceIds]]) {
    for (const id of ids) {
      const en = href("en", section, id);
      const es = href("es", section, id);
      assert.equal(alternatePath(en), es);
      assert.equal(alternatePath(es), en);
      assert.equal(urlset.find((entry) => entry.url.endsWith(en)).alternates.languages.es, urlset.find((entry) => entry.url.endsWith(es)).url);
    }
  }
  for (const place of places) {
    assert.ok(credits.some(({ file, licenseUrl }) => file === `${place.photo}.webp` && licenseUrl.startsWith("https://")));
    await access(new URL(`public/media/${place.photo}.webp`, root));
    for (const id of place.styles) assert.ok(experiences[id]);
    for (const id of place.parents) assert.equal(findPlace(id)?.region, place.region);
    assert.ok(regions[place.region]);
  }
});

test("a regional quote preserves catalog context while ignoring submitted personal query values", () => {
  const href = planHref("en", { destination: "cartagena", experience: "culture" });
  assert.equal(href, "/en/tailor-made-trips?destination=cartagena&experience=culture");
  const selection = { destination: "cartagena", region: "south-america", experience: "culture" };
  assert.equal(contactTripLabels(selection, "en"), "Cartagena · Cultural Experiences");
  assert.deepEqual(contactTripLines(selection), ["Destino: cartagena", "Región: Sudamérica", "Experiencia: Experiencias culturales"]);
  assert.equal(contactTrip({ destination: "cartagena", region: "caribbean" }).region, undefined);
  assert.deepEqual(contactTripLines({ destination: "private@example.invalid", experience: "fake", region: "constructor" }), []);
  assert.equal(contactTrip({ experience: "cancun-coast-and-city" }).experience, "cancun-coast-and-city");
  const tracking = new URL(adLandingPath({
    utm_source: "google", utm_medium: "cpc", utm_campaign: "South America | US",
    gclid: "QA-click", gbraid: "QA-braid", wbraid: "QA-wbraid", utm_content: "private@example.invalid", email: "private@example.invalid",
  }), site);
  assert.equal(tracking.searchParams.get("utm_campaign"), "South America | US");
  assert.equal(tracking.searchParams.get("gclid"), "QA-click");
  assert.equal(tracking.searchParams.get("gbraid"), "QA-braid");
  assert.equal(tracking.searchParams.get("wbraid"), "QA-wbraid");
  assert.equal(tracking.searchParams.has("utm_content"), false);
  assert.equal(tracking.searchParams.has("email"), false);
  assert.equal(marketingParams(new URLSearchParams("utm_source=a&utm_source=b")).size, 0);
  assert.equal(contextForUrl("/en/destinations/south-america").page_type, "region");
  assert.equal(contextForUrl("/en/destinations/cartagena").destination, "cartagena");
  const events = [];
  const client = createAnalyticsClient({ getUrl: () => site + href, getReferrer: () => "", push: (event) => events.push(event) });
  const receipt = "ab".repeat(16);
  client.contactLeadAccepted(receipt, site + "/en/destinations/cartagena");
  client.contactLeadAccepted(receipt, site + href + "&email=private@example.invalid");
  client.contactLeadAccepted(receipt, site + href);
  assert.equal(events.length, 1);
  assert.equal(events[0].event, "discover_lead_submitted");
  assert.equal(events[0].destination, "cartagena");
  assert.equal(events[0].page_location, site + "/en/tailor-made-trips");
});

test("package cards require a verified, current commercial rate before rendering USD", () => {
  const original = tourPackages[0];
  for (const tour of tourPackages) assert.equal(publishedTourPrice(tour, "en"), null);
  const paid = { ...original, publicationStatus: "published", price: {
    verified: true, confirmedUsd: 975.25, source: "QA fixture", validUntil: "2030-01-01T00:00:00Z",
  } };
  assert.match(publishedTourPrice(paid, "en", Date.parse("2026-01-01")), /USD\s+975\.25/);
  assert.equal(publishedTourPrice(paid, "en", Date.parse("2030-01-01")), null);
  assert.equal(publishedTourPrice({ ...paid, price: { ...paid.price, source: "" } }, "en", Date.parse("2026-01-01")), null);
});
