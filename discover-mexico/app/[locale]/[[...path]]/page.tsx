import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { destinations, journeys, type Locale } from "../../../data/content";
import { mexicoExperiences } from "../../../data/mexico-experiences";
import { catalogExperience, catalogRegion, experiences, regions } from "../../../data/discover-catalog";
import { findPlace } from "../../../data/discover-places";
import {
  ExperienceDetail,
  ExperienceListing,
} from "../../../components/featured-experiences";
import { sections, href, siteUrl, type Section } from "../../../lib/routes";
import {
  CatalogHeading, DestinationsIndex, ExperienceLanding, PlaceLanding, RegionLanding,
} from "../../../components/discover-catalog";
import { TourPackageCards } from "../../../components/tour-package";
import {
  Home,
  Listing,
  PlanPage,
  About,
  Contact,
  Information,
} from "../../../components/pages";
import {
  DestinationDetail,
  JourneyDetail,
} from "../../../components/editorial";
type Props = {
  params: Promise<{ locale: string; path?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
function resolve(locale: Locale, path: string[] = []) {
  const section = (Object.keys(sections) as Section[]).find(
    (s) => sections[s][locale] === path[0],
  );
  return { section, slug: path[1] };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: raw, path = [] } = await params;
  if (raw !== "en" && raw !== "es") notFound();
  const locale: Locale = raw === "es" ? "es" : "en";
  const { section, slug } = resolve(locale, path);
  if (path.length > 2 || (path.length && !section)) notFound();
  const en = locale === "en";
  const regionId = section === "destinations" ? catalogRegion(slug) : undefined;
  const region = regionId && regions[regionId];
  const place = section === "destinations" ? findPlace(slug) : undefined;
  const styleId = section === "experiences" ? catalogExperience(slug) : undefined;
  const style = styleId && experiences[styleId];
  const experience = section === "experiences"
    ? mexicoExperiences.find((e) => e.slug === slug)
    : undefined;
  const journey = section === "tours" ? journeys.find((item) => item.slug === slug) : undefined;
  if (slug && !(region || place || style || experience || journey)) notFound();
  const titles = {
    home: en ? "Discover Latin America & the Caribbean" : "Descubre Latinoamérica y el Caribe",
    destinations: en ? "Destinations in Latin America & the Caribbean" : "Destinos en Latinoamérica y el Caribe",
    experiences: en ? "Travel experiences in Latin America & the Caribbean" : "Experiencias en Latinoamérica y el Caribe",
    packages: en ? "Latin America travel packages" : "Paquetes de viaje por Latinoamérica",
    tours: en ? "Mexico tours & multi-city journeys" : "Circuitos por México",
    plan: en ? "Plan a tailor-made trip" : "Planea un viaje a medida",
    about: en ? "About Discover by deviaje.mx" : "Acerca de Discover by deviaje.mx",
    contact: en ? "Contact our travel advisors" : "Contacta a nuestros asesores de viaje",
    privacy: en ? "Privacy" : "Privacidad",
    terms: en ? "Terms" : "Términos",
    travel: en ? "Mexico travel information" : "Información para viajar a México",
  };
  const title = (region && region.seo[locale])
    || (place && (en ? `${place.name.en} travel & tailor-made trips` : `Viajes a ${place.name.es} a medida`))
    || (style && style.name[locale]) || journey?.name[locale] || experience?.name[locale] || titles[section || "home"];
  const summaries = {
    home: en ? "Discover Mexico, South America, Central America and the Caribbean. Plan a personalized trip with the travel experts at deviaje.mx."
      : "Descubre México, Sudamérica, Centroamérica y el Caribe. Planea un viaje personalizado con los asesores de deviaje.mx.",
    experiences: en ? "Find private Latin America tours, all-inclusive stays and multi-country journeys, planned around your interests."
      : "Encuentra tours privados, vacaciones todo incluido y viajes por varios países, según tus intereses.",
    packages: en ? "Explore published Mexico itineraries and request a customized vacation package across Latin America and the Caribbean."
      : "Explora itinerarios publicados de México y cotiza un paquete a medida por Latinoamérica y el Caribe.",
    plan: en ? "Share your contact information and trip ideas with Discover’s travel advisors for a personalized quote."
      : "Comparte tus datos e ideas de viaje con los asesores de Discover para recibir una cotización personalizada.",
  };
  const description = (region && region.summary[locale]) || place?.summary[locale] || (style && style.summary[locale])
    || journey?.tagline[locale] || experience?.tagline[locale]
    || (section && summaries[section as keyof typeof summaries]) || summaries.home;
  const photo = (region && region.photo) || place?.photo || (style && findPlace(style.cover)?.photo)
    || experience?.imageSlug || (section === "tours" ? "oaxaca" : "latin-america/patagonia");
  return {
    title,
    description,
    alternates: {
      canonical: href(locale, section, slug),
      languages: {
        en: href("en", section, slug),
        es: href("es", section, slug),
        "x-default": href("en", section, slug),
      },
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl()}${href(locale, section, slug)}`,
      locale: locale === "en" ? "en_US" : "es_MX",
      type: "website",
      images: [
        { url: `/media/${photo}.webp`, alt: (region && region.photoAlt[locale]) || place?.name[locale] || title },
      ],
    },
    robots:
      section === "privacy" || section === "terms"
        ? { index: false, follow: true }
        : undefined,
  };
}
export default async function Page({ params, searchParams }: Props) {
  const { locale: raw, path = [] } = await params;
  if (raw !== "en" && raw !== "es") notFound();
  const locale = raw as Locale;
  const { section, slug } = resolve(locale, path);
  if (path.length > 2 || (path.length && !section)) notFound();
  if (!section) return <Home locale={locale} />;
  if (section === "experiences") {
    if (!slug) return <ExperienceListing locale={locale} />;
    const style = catalogExperience(slug);
    if (style) return <ExperienceLanding locale={locale} id={style} />;
    const experience = mexicoExperiences.find((e) => e.slug === slug);
    if (!experience) notFound();
    return <ExperienceDetail experience={experience} locale={locale} />;
  }
  if (section === "destinations") {
    if (!slug) return <DestinationsIndex locale={locale} />;
    const region = catalogRegion(slug);
    if (region) return <RegionLanding id={region} locale={locale} />;
    const d = destinations.find((d) => d.slug === slug);
    if (d) return <DestinationDetail destination={d} locale={locale} />;
    const place = findPlace(slug);
    if (!place) notFound();
    return <PlaceLanding place={place} locale={locale} />;
  }
  if (section === "tours") {
    if (!slug) return <Listing locale={locale} kind={section} />;
    const j = journeys.find((j) => j.slug === slug);
    if (!j) notFound();
    return <JourneyDetail journey={j} locale={locale} />;
  }
  if (slug) notFound();
  if (section === "packages") {
    const en = locale === "en";
    return (
      <>
        <div className="discover-catalog">
          <CatalogHeading locale={locale} title={en ? "Travel packages" : "Paquetes de viaje"}
            description={en ? "Explore our published Mexico itineraries or request a personalized quote for Latin America and the Caribbean." : "Explora los itinerarios publicados de México o solicita una cotización personalizada para Latinoamérica y el Caribe."}
            quote={href(locale, "plan")} />
        </div>
        <TourPackageCards locale={locale} />
      </>
    );
  }
  if (section === "plan") {
    return <PlanPage locale={locale} trip={await searchParams} />;
  }
  if (section === "about") return <About locale={locale} />;
  if (section === "contact") return <Contact locale={locale} />;
  return <Information locale={locale} kind={section} />;
}
