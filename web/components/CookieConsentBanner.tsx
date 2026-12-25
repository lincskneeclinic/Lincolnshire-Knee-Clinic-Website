"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  OPEN_COOKIE_SETTINGS_EVENT,
  clearAnalyticsCookies,
  getCookieChoice,
  saveCookieChoice,
  type CookieChoice,
} from "@/lib/cookieConsent";

// Height of this bar while it is open. The pop-up cards, and on wide screens the
// WhatsApp button, add it to their own offset so that the bar does not cover them.
const HEIGHT_VAR = "--cookie-bar-height";

export const CookieConsentBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  // The earlier choice, when the bar was reopened from the footer
  const [currentChoice, setCurrentChoice] = useState<CookieChoice | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const openedFromRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const choice = getCookieChoice();
    if (!choice) setShowBanner(true);
    // A script can still write a cookie while the page reloads after a refusal
    if (choice !== "accepted") clearAnalyticsCookies();

    const reopen = () => {
      openedFromRef.current = document.activeElement as HTMLElement | null;
      setCurrentChoice(getCookieChoice());
      setShowBanner(true);
      // If the bar is already open, the state change above does not move focus
      barRef.current?.focus();
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, reopen);
  }, []);

  useEffect(() => {
    if (showBanner && openedFromRef.current) barRef.current?.focus();
  }, [showBanner]);

  useEffect(() => {
    const bar = barRef.current;
    if (!showBanner || !bar) return;
    const root = document.documentElement;
    const observer = new ResizeObserver(() => {
      root.style.setProperty(HEIGHT_VAR, `${bar.offsetHeight}px`);
    });
    observer.observe(bar);
    return () => {
      observer.disconnect();
      root.style.removeProperty(HEIGHT_VAR);
    };
  }, [showBanner]);

  const handleConsent = (decision: CookieChoice) => {
    setShowBanner(false);
    openedFromRef.current?.focus({ preventScroll: true });
    openedFromRef.current = null;
    saveCookieChoice(decision);
  };

  if (!showBanner) return null;

  // Both choices look the same on purpose: refusing must be as easy as accepting.
  const buttonClass =
    "whitespace-nowrap min-h-[32px] !text-sm leading-snug font-medium px-3 rounded-md border border-white/45 text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:!outline-white cursor-pointer";

  return (
    <div
      ref={barRef}
      role="region"
      tabIndex={-1}
      aria-label="Cookie consent banner"
      className="fixed bottom-0 left-0 right-0 z-50 bg-deep-navy border-t border-white/20 text-white px-4 md:px-8 py-1.5 lg:py-2 shadow-2xl font-sans focus:outline-none"
    >
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-x-6 gap-y-1.5">
        <p className="!text-xs md:!text-sm text-[#D7E0E5] leading-snug">
          {currentChoice && (
            <strong className="!text-xs md:!text-sm text-white font-semibold">
              {currentChoice === "accepted"
                ? "You have accepted analytics cookies. "
                : "You have chosen essential cookies only. "}
            </strong>
          )}
          <span className="!text-xs md:hidden">Allow Google Analytics and Microsoft Clarity cookies to measure visits?</span>
          <span className="hidden md:inline !text-sm">May we use Google Analytics and Microsoft Clarity cookies to see how visitors use this website?</span>{" "}
          <Link href="/privacy-policy" className="!text-xs md:!text-sm text-white underline font-semibold whitespace-nowrap">
            Privacy Policy
          </Link>
        </p>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <button onClick={() => handleConsent("declined")} className={buttonClass}>
            Essential only
          </button>
          <button onClick={() => handleConsent("accepted")} className={buttonClass}>
            Accept analytics
          </button>
        </div>
      </div>
    </div>
  );
};
