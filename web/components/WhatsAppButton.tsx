"use client";

import React from "react";
import { WhatsAppIcon } from "@/components/icons";

/**
 * WhatsAppButton
 *
 * Floating WhatsApp Business contact button displayed globally.
 * WCAG 2.1 AA compliant — keyboard accessible with visible focus state.
 *
 * Administrative enquiries only. Do NOT encourage patients to send
 * confidential medical information via WhatsApp.
 */

// Replace this number with the verified WhatsApp Business number.
// Format: international dialling code with no spaces, dashes or +
// e.g. "447700900000" for UK +44 7700 900000
const WHATSAPP_NUMBER = "447770473437";

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=Hello%20I%20would%20like%20to%20enquire%20about%20a%20consultation.`;

export const WhatsAppButton: React.FC = () => {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp — administrative enquiries only"
      title="Contact us on WhatsApp (administrative enquiries only)"
      className={[
        // Positioning — bottom-right. On wide screens it sits above the cookie bar
        // while that is open. Phones use the MobileActionBar instead.
        "hidden md:flex fixed bottom-6 lg:bottom-[calc(1.5rem+var(--cookie-bar-height,0px))] right-5 z-50",
        // Shape and size
        "w-14 h-14 rounded-full",
        // WhatsApp green colour with accessible contrast
        "bg-whatsapp",
        // Flex layout to centre icon
        "items-center justify-center",
        // White ring keeps the button distinct over the navy banners and footer
        "ring-2 ring-white",
        // Elevation
        "shadow-[0_4px_18px_rgba(8,47,73,0.35)]",
        // Hover animation — scale only, no colour change needed
        "transition-transform duration-200 ease-out",
        "hover:scale-110",
        // Visible focus ring — WCAG 2.1 AA
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-whatsapp",
      ].join(" ")}
    >
      <WhatsAppIcon className="w-7 h-7 fill-white" />

      {/* Screen reader text — provides full context for assistive technology */}
      <span className="sr-only">
        Contact us on WhatsApp — for administrative enquiries only. Please do not send confidential medical information.
      </span>
    </a>
  );
};
