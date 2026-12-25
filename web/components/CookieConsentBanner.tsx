"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Height of this bar while it is open. The pop-up cards, and on wide screens the
// WhatsApp button, add it to their own offset so that the bar does not cover them.
const HEIGHT_VAR = "--cookie-bar-height";

export const CookieConsentBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const consent = localStorage.getItem("lkc_cookie_consent");
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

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

  const handleConsent = (decision: "accepted" | "declined") => {
    localStorage.setItem("lkc_cookie_consent", decision);
    setShowBanner(false);
    // Tells ClarityAnalytics and GoogleAnalytics about the choice
    window.dispatchEvent(new Event("lkc_cookie_consent_change"));
  };

  if (!showBanner) return null;

  // Both choices look the same on purpose: refusing must be as easy as accepting.
  const buttonClass =
    "whitespace-nowrap min-h-[44px] lg:min-h-[40px] text-base leading-snug font-semibold px-4 rounded-lg bg-white text-deep-navy hover:bg-pale-clinical-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:!outline-white cursor-pointer";

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Cookie consent banner"
      className="fixed bottom-0 left-0 right-0 z-50 bg-deep-navy border-t border-white/20 text-white px-4 md:px-8 py-2.5 lg:py-2 shadow-2xl font-sans"
    >
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-x-6 gap-y-2.5">
        <p className="!text-sm text-[#D7E0E5] leading-snug">
          May we use Google Analytics and Microsoft Clarity cookies to see how visitors use this website?{" "}
          <Link href="/privacy-policy" className="!text-sm text-white underline font-semibold whitespace-nowrap">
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
