"use client";

import { useEffect } from "react";
import { clinicLocations } from "@/data/clinics";
import { CLINIC_MOBILE } from "@/lib/siteActions";
import { trackAction } from "@/lib/trackAction";
import { isStaffPreview } from "@/lib/staffPreview";

const digits = (phone: string) => phone.replace(/\D/g, "");

function recordLinkClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.("a");
  if (!link) return;

  const newsItem = link.closest<HTMLElement>("[data-news-item]");
  if (newsItem) trackAction("banner_click", newsItem.dataset.newsItem);

  if (link.protocol === "tel:") {
    const clinic = clinicLocations.find((c) => digits(c.phone) === digits(link.pathname));
    trackAction("call_now", clinic?.id ?? CLINIC_MOBILE);
  } else if (link.protocol === "mailto:") {
    trackAction("email_click");
  } else if (link.hostname === "wa.me") {
    trackAction("whatsapp_click");
  } else if (
    link.origin === window.location.origin &&
    link.pathname === "/book-appointment" &&
    window.location.pathname !== "/book-appointment"
  ) {
    trackAction("book_appointment");
  }
}

/** Counts clicks on every phone, WhatsApp, email, booking and news banner link, wherever it is on the site. */
export const ActionClickTracker: React.FC = () => {
  useEffect(() => {
    if (isStaffPreview()) return;
    // Capture, so the click is seen before the page starts to change
    document.addEventListener("click", recordLinkClick, true);
    return () => document.removeEventListener("click", recordLinkClick, true);
  }, []);

  return null;
};
