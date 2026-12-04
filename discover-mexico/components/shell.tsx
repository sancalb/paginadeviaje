"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "../data/content";
import { experiences, regions, regionIds } from "../data/discover-catalog";
import { marketingParams } from "../lib/ad-attribution";
import { contactTrip } from "../lib/contact-trip";
import { href, alternatePath } from "../lib/routes";
export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <span className="brand-lockup">
      <span className="brand">
        <img
          className={footer ? "" : "logo-on-dark"}
          src={`/media/logo-${footer ? "white" : "yellow"}.png`}
          alt="deviaje.mx"
        />
        {!footer && (
          <img
            className="logo-on-light"
            src="/media/logo-black.png"
            alt=""
            aria-hidden="true"
          />
        )}
      </span>
      <small>Discover by deviaje.mx</small>
    </span>
  );
}
export function Header({ locale }: { locale: Locale }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const en = locale === "en";
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="site-header is-scrolled discover-header">
      <Link href={href(locale)} aria-label="Discover by deviaje.mx">
        <Brand />
      </Link>
      <Link className="mobile-quote" href={href(locale, "plan")}>
        {en ? "Plan my trip" : "Mi viaje"}
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-label={en ? "Toggle navigation" : "Abrir navegación"}
        aria-controls="discover-nav"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span />
        <span />
        <span />
      </button>
      <nav
        id="discover-nav"
        className={`main-nav ${open ? "is-open" : ""}`}
        aria-label={en ? "Main navigation" : "Navegación principal"}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) setOpen(false);
        }}
      >
        <Link href={href(locale)}>{en ? "Home" : "Inicio"}</Link>
        <Link href={href(locale, "destinations")}>
          {en ? "Destinations" : "Destinos"}
        </Link>
        <Link href={href(locale, "experiences")}>{en ? "Experiences" : "Experiencias"}</Link>
        <Link href={href(locale, "packages")}>{en ? "Travel Packages" : "Paquetes de viaje"}</Link>
        <Link href={href(locale, "about")}>{en ? "About Us" : "Nosotros"}</Link>
        <Suspense fallback={<LanguageLink locale={locale} path={alternatePath(path)} />}>
          <LocalizedLanguageLink locale={locale} path={path} />
        </Suspense>
        <Link className="nav-cta" href={href(locale, "plan")}>
          {en ? "Plan My Trip" : "Planea mi viaje"}
        </Link>
      </nav>
    </header>
  );
}

function LanguageLink({ locale, path }: { locale: Locale; path: string }) {
  const en = locale === "en";
  return <Link className="language" href={path} lang={en ? "es" : "en"}>{en ? "EN / ES" : "ES / EN"}</Link>;
}

function LocalizedLanguageLink({ locale, path }: { locale: Locale; path: string }) {
  const current = useSearchParams();
  const params = marketingParams(new URLSearchParams(current.toString()));
  if (path === href(locale, "plan")) {
    for (const [key, value] of Object.entries(contactTrip(Object.fromEntries(current)))) {
      if (value) params.set(key, value);
    }
  }
  return <LanguageLink locale={locale} path={alternatePath(path) + (params.size ? `?${params}` : "")} />;
}
export function Footer({
  locale,
  whatsappNumber,
}: {
  locale: Locale;
  whatsappNumber?: string;
}) {
  const en = locale === "en";
  return (
    <>
      <footer className="site-footer discover-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href={href(locale)}>
              <Brand footer />
            </Link>
            <p>
              {en
                ? "Personal journeys. Real travel experts."
                : "Viajes personalizados. Asesores reales."}
            </p>
            <div className="footer-social">
              <a
                href="https://www.instagram.com/agenciadeviaje.mx/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span
                  className="footer-social-icon footer-social-instagram"
                  aria-hidden="true"
                />
                Instagram
              </a>
              <a
                href="https://www.facebook.com/agenciadeviaje.mx"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span
                  className="footer-social-icon footer-social-facebook"
                  aria-hidden="true"
                />
                Facebook
              </a>
            </div>
          </div>
          <nav className="footer-links" aria-label={en ? "Regions" : "Regiones"}>
            <p>{en ? "Destinations" : "Destinos"}</p>
            {regionIds.map((id) => <Link key={id} href={href(locale, "destinations", id)}>{regions[id].name[locale]}</Link>)}
            <Link href={href(locale, "destinations")}>{en ? "All destinations" : "Todos los destinos"}</Link>
          </nav>
          <nav className="footer-links" aria-label={en ? "Experiences" : "Experiencias"}>
            <p>{en ? "Experiences" : "Experiencias"}</p>
            {(["all-inclusive", "private-tours", "adventure", "multi-country"] as const).map((id) => (
              <Link key={id} href={href(locale, "experiences", id)}>{experiences[id].name[locale]}</Link>
            ))}
            <Link href={href(locale, "experiences")}>
              {en ? "All experiences" : "Todas las experiencias"}
            </Link>
            <Link href={href(locale, "packages")}>{en ? "Travel packages" : "Paquetes de viaje"}</Link>
            <Link href={href(locale, "tours")}>
              {en ? "Mexico Journeys" : "Circuitos por México"}
            </Link>
            <Link href={`${href(locale)}#personajes`}>
              {en ? "Travel companions" : "Equipo viajero"}
            </Link>
            <Link href={href(locale, "travel")}>
              {en ? "Travel information" : "Información para viajar"}
            </Link>
          </nav>
          <nav
            className="footer-links"
            aria-label={en ? "Confidence" : "Confianza"}
          >
            <p>{en ? "Confidence" : "Confianza"}</p>
            <Link href={`${href(locale)}#expertos`}>
              {en ? "Our Travel Experts" : "Nuestros asesores"}
            </Link>
            <Link href={`${href(locale)}#resenas`}>
              {en ? "Reviews" : "Reseñas"}
            </Link>
            <Link href={href(locale, "about")}>
              {en ? "About Us" : "Nosotros"}
            </Link>
            {[
              ["Monterrey", "tX8O89KmEiMsLPtea"],
              ["Guadalajara", "ctm8ggcWMxuWFL2av"],
            ].map(([name, id]) => (
              <a
                key={id}
                href={`https://share.google/${id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span
                  className="footer-social-icon footer-social-google"
                  aria-hidden="true"
                />
                Google · {name}
              </a>
            ))}
          </nav>
          <nav
            className="footer-links footer-contact"
            aria-label={en ? "Contact" : "Contacto"}
          >
            <p>{en ? "Let’s talk" : "Hablemos"}</p>
            <Link className="footer-cta" href={href(locale, "plan")}>
              {en ? "Plan Your Trip" : "Planea tu viaje"}
              <ArrowUpRight size={17} />
            </Link>
            <Link href={href(locale, "contact")}>
              {en ? "Contact" : "Contacto"}
            </Link>
            <a href="mailto:info@deviaje.mx">{en ? "Email" : "Correo electrónico"}</a>
            {whatsappNumber && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
            <a href="tel:+528135294738">Monterrey · 81 3529 4738</a>
            <a href="tel:+523334855963">Guadalajara · 33 3485 5963</a>
            <a className="parent-site-link" href="https://deviaje.mx" hrefLang="es-MX">
              {en
                ? "Visit deviaje.mx (Spanish)"
                : "Visita deviaje.mx"}
            </a>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Discover by deviaje.mx</span>
          <span>
            <Link href={href(locale, "privacy")}>
              {en ? "Privacy Policy" : "Aviso de privacidad"}
            </Link>
            <span aria-hidden="true">·</span>
            <Link href={href(locale, "terms")}>
              {en ? "Terms & Conditions" : "Términos y condiciones"}
            </Link>
          </span>
        </div>
      </footer>
      <WhatsappFloat locale={locale} number={whatsappNumber} />
    </>
  );
}
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            observer.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    document
      .querySelectorAll(".reveal:not(.is-visible)")
      .forEach((e) => observer.observe(e));
    return () => observer.disconnect();
  }, [path]);
  return null;
}
function WhatsappFloat({
  locale,
  number,
}: {
  locale: Locale;
  number?: string;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 520);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <Link
      className={`whatsapp-float ${visible ? "is-visible" : ""}`}
      href={
        number
          ? `https://wa.me/${number}?text=${encodeURIComponent(locale === "en" ? "Hello! I’m interested in planning a trip with Discover. Could you help me?" : "Hola, me gustaría planear un viaje con Discover. ¿Me ayudan?")}`
          : href(locale, "plan")
      }
      target={number ? "_blank" : undefined}
      rel={number ? "noopener noreferrer" : undefined}
    >
      <span className="button-icon icon-whatsapp" aria-hidden="true" />
      <span>
        <small>
          {locale === "en"
            ? "Planning your trip?"
            : "¿Planeamos tu viaje?"}
        </small>
        {locale === "en" ? "Plan My Trip" : "Escríbenos"}
      </span>
    </Link>
  );
}
