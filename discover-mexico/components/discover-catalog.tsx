import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Binoculars, Compass, HeartHandshake,
  Landmark, MapPinned, Mountain, Palmtree, Route, Sparkles, Sun, UsersRound,
} from "lucide-react";
import type { Locale } from "../data/content";
import { experiences, experienceIds, regions, regionIds, type ExperienceId, type RegionId } from "../data/discover-catalog";
import { featuredPlaces, findPlace, places, type Place } from "../data/discover-places";
import { href, planHref, siteUrl } from "../lib/routes";
import { DestinationExplorer } from "./explore";
import { Hero as MexicoGallery } from "./hero";

const imageSizes = "(max-width: 560px) 48vw, (max-width: 900px) 49vw, (max-width: 1400px) 25vw, 340px";
const styleIcons = [Sun, Compass, Landmark, Palmtree, UsersRound, Sparkles, Mountain, HeartHandshake, Route, MapPinned];

function Photo({ photo, alt, sizes = imageSizes, priority = false }: {
  photo: string; alt: string; sizes?: string; priority?: boolean;
}) {
  return <Image src={`/media/${photo}.webp`} alt={alt} fill sizes={sizes} fetchPriority={priority ? "high" : undefined}
    loading={priority ? "eager" : undefined} />;
}

export function CatalogHero({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const organization = {
    "@context": "https://schema.org", "@type": "TravelAgency",
    name: "Discover by deviaje.mx", url: siteUrl(),
    logo: `${siteUrl()}/media/logo-black.png`,
    telephone: "+528117803429",
    areaServed: regionIds.map((id) => regions[id].name.en),
  };
  return (
    <section className="discover-hero" id="inicio" aria-labelledby="discover-hero-title">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} />
      <div className="discover-hero-content">
        <p className="discover-eyebrow">{en ? "Personalized travel by deviaje.mx" : "Viajes a medida por deviaje.mx"}</p>
        <h1 id="discover-hero-title">{en ? <>Discover Latin America <em>&amp; the Caribbean</em></> : <>Descubre Latinoamérica <em>y el Caribe</em></>}</h1>
        <p className="discover-hero-summary">
          {en ? "From Mexico’s vibrant cities to the Caribbean’s turquoise waters and South America’s extraordinary landscapes. Let our travel experts design your perfect journey."
            : "De las ciudades vibrantes de México a las aguas turquesas del Caribe y los paisajes extraordinarios de Sudamérica. Diseña tu viaje con nuestros asesores."}
        </p>
        <div className="discover-actions">
          <Link className="discover-button" href={href(locale, "plan")}>
            {en ? "Plan Your Trip" : "Planea tu viaje"} <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <a className="discover-button discover-button-outline" href="#regions">
            {en ? "Explore Destinations" : "Explora destinos"} <ArrowDown size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="discover-hero-photos">
        <Link className="discover-hero-photo discover-hero-main" href={href(locale, "destinations", "patagonia")}>
          <Photo photo="latin-america/patagonia" alt="" sizes="(max-width: 680px) 68vw, (max-width: 1100px) 48vw, 40vw" priority />
          <span>Patagonia, Chile</span>
        </Link>
        <Link className="discover-hero-photo discover-hero-beach" href={href(locale, "destinations", "punta-cana")}>
          <Photo photo="latin-america/punta-cana" alt="" sizes="(max-width: 680px) 34vw, 19vw" />
          <span>Punta Cana</span>
        </Link>
        <Link className="discover-hero-photo" href={href(locale, "destinations", "cartagena")}>
          <Photo photo="latin-america/cartagena" alt="" sizes="(max-width: 680px) 34vw, 19vw" />
          <span>Cartagena</span>
        </Link>
      </div>
    </section>
  );
}

export function RegionCards({ locale }: { locale: Locale }) {
  return (
    <div className="discover-region-grid">
      {regionIds.map((id) => {
        const region = regions[id];
        return (
          <Link className="discover-region-card" key={id} href={href(locale, "destinations", id)}>
            <Photo photo={region.photo} alt={region.photoAlt[locale]} />
            <div>
              <h3>{region.name[locale]}</h3>
              <p>{region.summary[locale]}</p>
            </div>
            <span className="discover-round-arrow"><ArrowUpRight size={21} aria-hidden="true" /></span>
          </Link>
        );
      })}
    </div>
  );
}

function SectionHeading({ id, title, description, link }: {
  id: string; title: string; description?: string; link?: { href: string; name: string };
}) {
  return (
    <div className="discover-section-heading">
      <div>
        <h2 id={id}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {link && <Link className="discover-text-link" href={link.href}>{link.name} <ArrowRight size={18} aria-hidden="true" /></Link>}
    </div>
  );
}

export function PlaceCards({ locale, items }: { locale: Locale; items: Place[] }) {
  return (
    <ul className="discover-place-grid">
      {items.map((place) => (
        <li key={place.id}>
          <Link className="discover-place-card" href={href(locale, "destinations", place.id)}>
            <div className="discover-place-photo"><Photo photo={place.photo} alt="" /></div>
            <div className="discover-place-caption">
              <div><p>{regions[place.region].name[locale]}</p><h3>{place.name[locale]}</h3></div>
              <ArrowUpRight size={19} aria-hidden="true" />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function StyleCards({ locale, items = experienceIds }: { locale: Locale; items?: ExperienceId[] }) {
  return (
    <ul className="discover-style-grid">
      {items.map((id) => {
        const Icon = styleIcons[experienceIds.indexOf(id)];
        return (
          <li key={id}>
            <Link href={href(locale, "experiences", id)}><Icon size={23} aria-hidden="true" />
              <span>{experiences[id].name[locale]}</span><ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CatalogHomeSections({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <div className="discover-catalog">
      <section className="discover-wrap discover-section" id="regions" aria-labelledby="discover-regions-title">
        <SectionHeading id="discover-regions-title" title={en ? "Explore by region" : "Explora por región"}
          description={en ? "Four regions, many ways to travel." : "Cuatro regiones, muchas formas de viajar."}
          link={{ href: href(locale, "destinations"), name: en ? "All destinations" : "Todos los destinos" }} />
        <RegionCards locale={locale} />
      </section>
      <section className="discover-catalog-tint" aria-labelledby="discover-featured-title">
        <div className="discover-wrap discover-section">
          <SectionHeading id="discover-featured-title" title={en ? "Featured destinations" : "Destinos destacados"}
            link={{ href: href(locale, "destinations"), name: en ? "Explore all destinations" : "Explora todos los destinos" }} />
          <PlaceCards locale={locale} items={featuredPlaces} />
        </div>
      </section>
      <section className="discover-wrap discover-section" aria-labelledby="discover-styles-title">
        <SectionHeading id="discover-styles-title" title={en ? "Travel your way" : "Viaja a tu manera"}
          link={{ href: href(locale, "experiences"), name: en ? "All experiences" : "Todas las experiencias" }} />
        <StyleCards locale={locale} />
      </section>
    </div>
  );
}

export function CatalogPlanning({ locale }: { locale: Locale }) {
  const en = locale === "en";
  const reasons = en
    ? ["Local travel expertise", "Personalized itineraries", "Professional travel advisors", "Multiple destinations, one travel partner", "Assistance before and during your trip", "Backed by deviaje.mx"]
    : ["Conocimiento local", "Itinerarios personalizados", "Asesores profesionales", "Varios destinos, una sola agencia", "Asistencia antes y durante tu viaje", "Con el respaldo de deviaje.mx"];
  const steps = en
    ? ["Tell us about your dream trip.", "Receive a personalized travel proposal.", "Book and enjoy your journey."]
    : ["Cuéntanos cómo imaginas tu viaje.", "Recibe una propuesta de viaje personalizada.", "Reserva y disfruta tu viaje."];
  const icons = [Compass, Route, UsersRound, MapPinned, HeartHandshake, Binoculars];
  return (
    <div className="discover-catalog">
      <section className="discover-why" id="ayuda">
        <div className="discover-wrap discover-why-grid">
          <div>
            <h2>{en ? "Why travel with Discover?" : "¿Por qué viajar con Discover?"}</h2>
            <p>{en ? "Extraordinary destinations. Local expertise. Travel designed around you." : "Destinos extraordinarios. Conocimiento local. Viajes diseñados para ti."}</p>
          </div>
          <ul>{reasons.map((reason, index) => {
            const Icon = icons[index];
            return <li key={reason}><Icon size={22} aria-hidden="true" /><span>{reason}</span></li>;
          })}</ul>
        </div>
      </section>
      <section className="discover-wrap discover-section" aria-labelledby="discover-process-title">
        <SectionHeading id="discover-process-title" title={en ? "How it works" : "Cómo funciona"} />
        <ol className="discover-steps">{steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
      <QuotePanel locale={locale} />
    </div>
  );
}

export function QuotePanel({ locale, to = planHref(locale) }: { locale: Locale; to?: string }) {
  const en = locale === "en";
  return (
    <section className="discover-wrap discover-quote">
      <div>
        <h2>{en ? "Plan your trip" : "Planea tu viaje"}</h2>
        <p>{en ? "Share your ideas and contact details with a travel advisor." : "Comparte tus ideas y datos de contacto con un asesor de viajes."}</p>
      </div>
      <Link className="discover-button" href={to}>
        {en ? "Request a personalized quote" : "Solicita una cotización personalizada"} <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function CatalogHeading({ locale, title, description, photo, alt, parent, quote }: {
  locale: Locale; title: string; description: string; photo?: string; alt?: string;
  parent?: { name: string; url: string }; quote?: string;
}) {
  return (
    <section className={`discover-page-heading${photo ? " discover-page-feature" : ""}`}>
      {photo && <div className="discover-heading-image"><Photo photo={photo} alt={alt || ""} sizes="(max-width: 700px) 100vw, 48vw" priority /></div>}
      <div className="discover-page-copy">
        {parent && <Link className="discover-text-link" href={parent.url}>{parent.name} <ArrowRight size={16} aria-hidden="true" /></Link>}
        <h1>{title}</h1>
        <p>{description}</p>
        {quote && <Link className="discover-button" href={quote}>
          {locale === "en" ? "Request a personalized quote" : "Solicita una cotización personalizada"} <ArrowUpRight size={18} aria-hidden="true" />
        </Link>}
      </div>
    </section>
  );
}

function BreadcrumbData({ locale, name, path }: { locale: Locale; name: string; path: string }) {
  const trail = [
    [locale === "en" ? "Home" : "Inicio", href(locale)],
    [locale === "en" ? "Destinations" : "Destinos", href(locale, "destinations")],
    [name, path],
  ];
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([label, url], index) => ({
      "@type": "ListItem", position: index + 1, name: label, item: siteUrl() + url,
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function DestinationsIndex({ locale }: { locale: Locale }) {
  const en = locale === "en";
  return (
    <div className="discover-catalog">
      <CatalogHeading locale={locale} title={en ? "Explore destinations" : "Explora destinos"}
        description={en ? "Plan a trip to Mexico, South America, Central America or the Caribbean with a travel advisor." : "Planea un viaje a México, Sudamérica, Centroamérica o el Caribe con un asesor de viajes."} />
      <section className="discover-wrap discover-section"><RegionCards locale={locale} /></section>
      <section className="discover-wrap discover-section" aria-labelledby="destinations-featured">
        <SectionHeading id="destinations-featured" title={en ? "Featured destinations" : "Destinos destacados"} />
        <PlaceCards locale={locale} items={featuredPlaces} />
      </section>
      <QuotePanel locale={locale} />
    </div>
  );
}

export function RegionLanding({ locale, id }: { locale: Locale; id: RegionId }) {
  const en = locale === "en";
  const region = regions[id];
  const all = places.filter((place) => place.region === id);
  const countries = all.filter((place) => !place.parents.length);
  const highlights = all.filter((place) => place.parents.length);
  const styles = experienceIds.filter((style) => all.some((place) => place.styles.includes(style)));
  const quote = planHref(locale, { region: id });
  return (
    <div className="discover-catalog">
      <BreadcrumbData locale={locale} name={region.name[locale]} path={href(locale, "destinations", id)} />
      <CatalogHeading locale={locale} title={region.name[locale]} description={region.summary[locale]} photo={region.photo} alt={region.photoAlt[locale]}
        quote={quote} parent={{ name: en ? "All destinations" : "Todos los destinos", url: href(locale, "destinations") }} />
      <section className="discover-wrap discover-section" aria-labelledby="region-destinations-title">
        <SectionHeading id="region-destinations-title" title={en ? (id === "caribbean" ? "Islands & destinations" : "Explore destinations") : (id === "caribbean" ? "Islas y destinos" : "Explora destinos")} />
        <PlaceCards locale={locale} items={countries} />
      </section>
      {highlights.length > 0 && <section className="discover-wrap discover-section" aria-labelledby="region-highlights-title">
        <SectionHeading id="region-highlights-title" title={en ? "Places to add to your trip" : "Lugares para agregar a tu viaje"} />
        <PlaceCards locale={locale} items={highlights} />
      </section>}
      <section className="discover-wrap discover-section" aria-labelledby="region-planning-title">
        <SectionHeading id="region-planning-title" title={en ? "Planning your trip" : "Cómo planear tu viaje"} description={region.guide[locale]} />
        <StyleCards locale={locale} items={styles} />
      </section>
      {id === "mexico" && (
        <>
          <MexicoGallery locale={locale} />
          <section className="wrap section listing-section" id="mexico-guides" aria-labelledby="mexico-guides-title">
            <SectionHeading id="mexico-guides-title" title={en ? "Filter Mexico’s travel guides" : "Filtra las guías de México"} />
            <DestinationExplorer locale={locale} />
          </section>
        </>
      )}
      <QuotePanel locale={locale} to={quote} />
    </div>
  );
}

export function PlaceLanding({ locale, place }: { locale: Locale; place: Place }) {
  const en = locale === "en";
  const region = regions[place.region];
  const parent = findPlace(place.parents[0]);
  const children = places.filter((candidate) => candidate.parents.includes(place.id));
  const related = children.length ? children : places.filter((candidate) =>
    candidate.id !== place.id && candidate.region === place.region &&
    candidate.styles.some((style) => place.styles.includes(style))).slice(0, 4);
  const quote = planHref(locale, { destination: place.id });
  return (
    <div className="discover-catalog">
      <BreadcrumbData locale={locale} name={place.name[locale]} path={href(locale, "destinations", place.id)} />
      <CatalogHeading locale={locale} title={place.name[locale]} description={place.summary[locale]} photo={place.photo} quote={quote}
        parent={{ name: parent?.name[locale] || region.name[locale], url: href(locale, "destinations", parent?.id || place.region) }} />
      <section className="discover-wrap discover-section" aria-labelledby="place-styles-title">
        <SectionHeading id="place-styles-title" title={en ? "Ways to travel here" : "Formas de viajar aquí"}
          description={en ? "Choose a style for your quote. We’ll carry this destination into your request." : "Elige un estilo para tu cotización. El destino se agregará a tu solicitud."} />
        <ul className="discover-style-grid">{place.styles.map((id) => (
          <li key={id}><Link href={planHref(locale, { destination: place.id, experience: id })}>
            <Compass size={23} aria-hidden="true" /><span>{experiences[id].name[locale]}</span><ArrowUpRight size={16} aria-hidden="true" />
          </Link></li>
        ))}</ul>
      </section>
      <section className="discover-wrap discover-section" aria-labelledby="place-related-title">
        <SectionHeading id="place-related-title" title={en ? "Explore more places" : "Explora más destinos"} />
        <PlaceCards locale={locale} items={related} />
      </section>
      <QuotePanel locale={locale} to={quote} />
    </div>
  );
}

export function ExperienceLanding({ locale, id }: { locale: Locale; id: ExperienceId }) {
  const en = locale === "en";
  const experience = experiences[id];
  const cover = findPlace(experience.cover);
  const matching = places.filter((place) => place.styles.includes(id));
  const recommendations = [...new Set([...featuredPlaces.filter((place) => matching.includes(place)), ...matching])].slice(0, 12);
  const quote = planHref(locale, { experience: id });
  return (
    <div className="discover-catalog">
      <CatalogHeading locale={locale} title={experience.name[locale]} description={experience.summary[locale]} photo={cover?.photo} quote={quote}
        parent={{ name: en ? "All experiences" : "Todas las experiencias", url: href(locale, "experiences") }} />
      <section className="discover-wrap discover-section" aria-labelledby="experience-places-title">
        <SectionHeading id="experience-places-title" title={en ? "Destinations for this kind of trip" : "Destinos para este tipo de viaje"} />
        <PlaceCards locale={locale} items={recommendations} />
      </section>
      <QuotePanel locale={locale} to={quote} />
    </div>
  );
}
