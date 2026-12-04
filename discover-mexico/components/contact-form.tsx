import Link from "next/link";
import Script from "next/script";
import type { Locale } from "../data/content";
import { contactTrip, contactTripLabels } from "../lib/contact-trip";
import { href } from "../lib/routes";

export function ContactForm({ locale, titleId, trip }: {
  locale: Locale;
  titleId: string;
  trip?: Record<string, unknown>;
}) {
  const en = locale === "en";
  const selection = contactTrip(trip);
  const context = contactTripLabels(trip, locale);
  return (
    <>
      <link rel="stylesheet" href="/contact-form.css" precedence="default" />
      <Script src="/contact-form.js" strategy="afterInteractive" />
      <form className="contact-form" action="/api/contact" method="post" data-contact-form aria-labelledby={titleId}>
        <fieldset className="contact-fields">
          <input type="hidden" name="locale" value={locale} />
          {Object.entries(selection).map(([name, value]) =>
            value ? <input type="hidden" key={name} name={name} value={value} data-contact-trip /> : null
          )}
          {context && <p className="discover-trip-context"><strong>{en ? "Trip interest" : "Interés de viaje"}</strong> <span>{context}</span></p>}
          <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
          <label className="contact-field">
            {en ? "Full name" : "Nombre completo"}
            <input type="text" name="name" autoComplete="name" maxLength={120} required />
          </label>
          <p className="contact-help" id="contact-method-help">
            {en ? "Leave an email address or a phone number with country code." : "Deja un correo electrónico o un teléfono con código de país."}
          </p>
          <div className="contact-methods">
            <label className="contact-field">
              {en ? "Email address" : "Correo electrónico"}
              <input type="email" name="email" autoComplete="email" maxLength={254} aria-describedby="contact-method-help" />
            </label>
            <label className="contact-field">
              {en ? "Phone or WhatsApp" : "Teléfono o WhatsApp"}
              <input type="tel" name="phone" autoComplete="tel" maxLength={32} aria-describedby="contact-method-help" placeholder="+1 202 555 0123" />
            </label>
          </div>
          <label className="contact-field">
            {en ? "Trip details (optional)" : "Detalles del viaje (opcional)"}
            <textarea name="details" rows={4} maxLength={2000} placeholder={en
              ? "Destinations, approximate dates or how many people are traveling."
              : "Destinos, fechas aproximadas o cuántas personas viajan."} />
          </label>
          <label className="contact-permission">
            <input type="checkbox" name="consent" required />
            <span>
              {en ? "I agree to be contacted about this trip. " : "Acepto que me contacten sobre este viaje. "}
              <Link href={href(locale, "privacy")}>{en ? "Privacy policy" : "Aviso de privacidad"}</Link>
            </span>
          </label>
          <button className="button primary" type="submit">{en ? "Send request" : "Enviar solicitud"}</button>
        </fieldset>
        <p className="contact-status" data-contact-status role="status" />
      </form>
    </>
  );
}
