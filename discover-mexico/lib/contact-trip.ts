import { journeys, type Locale } from "../data/content";
import { catalogExperience, catalogRegion, experiences, regions } from "../data/discover-catalog";
import { findPlace } from "../data/discover-places";
import { mexicoExperiences } from "../data/mexico-experiences";
import { getTourIdentityById } from "../data/tour-identities";

const categories = ["comfort", "premium", "luxury"];
const budgets = ["under-1000", "1000-2000", "2000-4000", "4000+"];

export function contactTrip(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const selection = value as Record<string, unknown>;
  const tour = typeof selection.package === "string"
    ? getTourIdentityById(selection.package)
    : undefined;
  const journey = tour ? undefined : journeys.find((item) => item.slug === selection.journey);
  const place = findPlace(tour?.destinationSlug ?? (journey ? undefined : selection.destination));
  const region = catalogRegion(selection.region);
  const experience = catalogExperience(selection.experience)
    ?? mexicoExperiences.find((item) => item.slug === selection.experience)?.slug;
  const hotelCategory = tour ? categories.find((category) => category === selection.hotelCategory) : undefined;
  const budget = budgets.find((value) => value === selection.budget);
  return {
    package: tour?.id,
    destination: place?.id,
    journey: journey?.slug,
    hotelCategory,
    budget,
    region: !region || (place && place.region !== region) ? undefined : region,
    experience,
  };
}

export function contactTripLabels(value: unknown, locale: Locale) {
  const trip = contactTrip(value);
  const experience = catalogExperience(trip.experience);
  const experienceName = experience ? experiences[experience].name[locale]
    : mexicoExperiences.find((item) => item.slug === trip.experience)?.name[locale];
  return [
    findPlace(trip.destination)?.name[locale] || (trip.region && regions[trip.region].name[locale]),
    experienceName,
  ].filter(Boolean).join(" · ");
}

export function contactTripLines(value: unknown) {
  const trip = contactTrip(value);
  return [
    trip.package && `Paquete: ${trip.package}`,
    trip.destination && `Destino: ${trip.destination}`,
    trip.journey && `Circuito: ${trip.journey}`,
    trip.hotelCategory && `Categoría de hotel: ${trip.hotelCategory}`,
    trip.budget && `Presupuesto por persona (USD): ${trip.budget}`,
    trip.region && `Región: ${regions[trip.region].name.es}`,
    trip.experience && `Experiencia: ${contactTripLabels({ experience: trip.experience }, "es")}`,
  ].filter((line): line is string => Boolean(line));
}
