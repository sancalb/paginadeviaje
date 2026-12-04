"use client";

import Script from "next/script";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { buildGtmBootstrap, trackContactLeadAccepted, trackInquiryResponse, trackLinkActivation, trackPageView, type Placement } from "../lib/analytics";

export function DiscoverMeasurement() {
  const pathname = usePathname();
  const search = useSearchParams();
  const packageId = search.get("package");
  const destination = search.get("destination");
  const journey = search.get("journey");

  useEffect(() => { trackPageView(); }, [pathname, packageId, destination, journey]);
  useEffect(() => {
    const contactAccepted = (event: Event) => {
      if (!(event instanceof CustomEvent) || typeof event.detail?.sourceUrl !== "string") return;
      const { requestId, sourceUrl, conversionId } = event.detail;
      // The email service accepted the message. Delivery to a mailbox is a separate state.
      trackInquiryResponse({ mode: "live", status: "queued", requestId }, 202, {}, sourceUrl);
      trackContactLeadAccepted(conversionId, sourceUrl);
    };
    const activated = (event: MouseEvent) => {
      if (event.type === "click" ? event.button !== 0 : event.button !== 1) return;
      const node = event.target instanceof Element ? event.target : null;
      const anchor = node?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hasAttribute("download")) return;
      const placement: Placement = anchor.closest(".planner-result") ? "planner_result" :
        anchor.closest(".whatsapp-float") ? "floating" :
        anchor.closest(".branch-feature") ? "office" :
        anchor.closest(".tour-card, .tour-quote-intro, .tour-hero") ? "package" : "other";
      // Next Link handles internal navigation with preventDefault. Skip canceled external clicks.
      if (event.defaultPrevented && anchor.origin !== window.location.origin) return;
      trackLinkActivation(anchor.href, placement, anchor.classList.contains("language"));
    };
    document.addEventListener("click", activated);
    document.addEventListener("auxclick", activated);
    document.addEventListener("contact:accepted", contactAccepted);
    return () => {
      document.removeEventListener("click", activated);
      document.removeEventListener("auxclick", activated);
      document.removeEventListener("contact:accepted", contactAccepted);
    };
  }, []);

  return <Script id="discover-gtm" strategy="afterInteractive">{buildGtmBootstrap(pathname)}</Script>;
}
