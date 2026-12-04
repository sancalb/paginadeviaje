import { destinations, journeys } from "../data/content";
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
  const destination = tour?.destinationSlug ??
    (journey ? undefined : destinations.find((item) => item.slug === selection.destination)?.slug);
  const hotelCategory = tour ? categories.find((category) => category === selection.hotelCategory) : undefined;
  const budget = budgets.find((value) => value === selection.budget);
  return {
    package: tour?.id,
    destination,
    journey: journey?.slug,
    hotelCategory,
    budget,
  };
}

export function contactTripLines(value: unknown) {
  const trip = contactTrip(value);
  return [
    trip.package && `Paquete: ${trip.package}`,
    trip.destination && `Destino: ${trip.destination}`,
    trip.journey && `Circuito: ${trip.journey}`,
    trip.hotelCategory && `Categoría de hotel: ${trip.hotelCategory}`,
    trip.budget && `Presupuesto por persona (USD): ${trip.budget}`,
  ].filter((line): line is string => Boolean(line));
}
