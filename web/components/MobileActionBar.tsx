"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clinicLocations } from "@/data/clinics";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { WHATSAPP_URL } from "@/components/WhatsAppButton";

const itemClass =
  "flex-auto flex items-center justify-center gap-1.5 px-2.5 min-h-[48px] rounded-lg font-sans text-base font-semibold whitespace-nowrap cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clinical-teal";

/**
 * Call, WhatsApp and Book, fixed to the bottom of the screen on phones, where
 * the header scrolls away. Takes the place of the floating WhatsApp button
 * there. It sits under the cookie bar until the visitor has chosen.
 */
export const MobileActionBar: React.FC = () => {
  // The page the clinic list was opened on, so that moving to another page closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const barRef = useRef<HTMLElement>(null);
  const callRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const open = openOn === pathname;

  useEffect(() => {
    if (!open) return;
    const closeIfOutside = (e: Event) => {
      if (!barRef.current?.contains(e.target as Node)) setOpenOn(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      callRef.current?.focus();
      setOpenOn(null);
    };
    document.addEventListener("pointerdown", closeIfOutside);
    document.addEventListener("focusin", closeIfOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", closeIfOutside);
      document.removeEventListener("focusin", closeIfOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <nav
      ref={barRef}
      aria-label="Call, message or book"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-border-clinical shadow-[0_-4px_18px_rgba(8,47,73,0.12)]"
    >
      {/* Dims the page, so the list does not look squeezed against what is behind it */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpenOn(null)}
          className="fixed inset-x-0 top-0 bottom-[65px] bg-deep-navy/50"
        />
      )}
      <div
        id="action-bar-clinics"
        hidden={!open}
        className="absolute bottom-full inset-x-3 mb-2 max-h-[70dvh] overflow-y-auto bg-white border border-border-clinical rounded-xl shadow-xl p-2"
      >
        <p className="px-2 pb-1 !text-sm leading-tight font-sans font-bold text-deep-navy">Call your nearest clinic to book</p>
        <ul className="space-y-1">
          {clinicLocations.map((clinic) => (
            <li key={clinic.id}>
              <a
                href={`tel:${clinic.phone.replace(/\s/g, "")}`}
                className="flex items-center justify-between gap-3 min-h-[44px] px-3 py-1 rounded-lg bg-soft-blue text-deep-navy"
              >
                <span className="leading-tight">
                  <span className="block !text-[15px] leading-tight font-bold">{clinic.town}</span>
                  <span className="block !text-xs leading-tight text-text-secondary">{clinic.name}</span>
                  {clinic.clinicDays && (
                    <span className="block !text-xs leading-tight text-text-secondary">{clinic.clinicDays}</span>
                  )}
                </span>
                <span className="!text-[15px] font-bold text-clinical-teal whitespace-nowrap">{clinic.phone}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex gap-2 px-3 py-2">
        <button
          ref={callRef}
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="action-bar-clinics"
          className={`${itemClass} border border-clinical-teal text-clinical-teal`}
        >
          <PhoneIcon />
          Call
        </button>
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp us, for administrative enquiries only"
          className={`${itemClass} bg-whatsapp text-white`}
        >
          <WhatsAppIcon className="w-5 h-5 fill-white shrink-0" />
          WhatsApp
        </a>
        {pathname !== "/book-appointment" && (
          <Link href="/book-appointment" className={`${itemClass} bg-clinical-teal text-white`}>
            Book
          </Link>
        )}
      </div>
    </nav>
  );
};
