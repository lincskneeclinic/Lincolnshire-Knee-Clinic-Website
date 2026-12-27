"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hasPersonalDetails, isAnalyticsFreePath } from "@/lib/analyticsRules";
import { isStaffPreview } from "@/lib/staffPreview";

// Mirrors ClarityAnalytics.tsx's pattern exactly (same env-var-gated,
// cookie-consent-gated, duplicate-injection-guarded approach) — the two are
// complementary, not competing: GA4 answers "how many people, which pages,
// where from, did they convert" with aggregate reports, Clarity answers "why"
// with session recordings and heatmaps of actual visitor behavior.
export const GoogleAnalytics: React.FC = () => {
  const pathname = usePathname();

  useEffect(() => {
    if (isAnalyticsFreePath(pathname) || isStaffPreview()) return;

    const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    if (!measurementId) return;

    const initGA = () => {
      const consent = localStorage.getItem("lkc_cookie_consent");
      if (consent !== "accepted") return;

      if (hasPersonalDetails(window.location.search)) return;

      // Prevent duplicate script injection
      if ((window as any).gtag) return;

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.appendChild(script);

      (window as any).dataLayer = (window as any).dataLayer || [];
      // Must push the `arguments` object itself, as in Google's own snippet:
      // Google's script ignores plain arrays, so nothing would be recorded.
      function gtag(..._args: unknown[]) {
        // eslint-disable-next-line prefer-rest-params
        (window as any).dataLayer.push(arguments);
      }
      (window as any).gtag = gtag;
      // Visitors agree to statistics, not adverts, and Google does not allow
      // health interests to be used for personalised adverts.
      gtag("consent", "default", {
        analytics_storage: "granted",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      gtag("js", new Date());
      gtag("config", measurementId, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    };

    initGA();

    window.addEventListener("lkc_cookie_consent_change", initGA);
    return () => window.removeEventListener("lkc_cookie_consent_change", initGA);
  }, [pathname]);

  return null;
};
