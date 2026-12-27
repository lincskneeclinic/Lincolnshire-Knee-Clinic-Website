"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { hasPersonalDetails, isAnalyticsFreePath } from "@/lib/analyticsRules";
import { isStaffPreview } from "@/lib/staffPreview";

export const ClarityAnalytics: React.FC = () => {
  const pathname = usePathname();

  useEffect(() => {
    if (isAnalyticsFreePath(pathname) || isStaffPreview()) return;

    const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
    if (!projectId) return;

    const initClarity = () => {
      const consent = localStorage.getItem("lkc_cookie_consent");
      if (consent !== "accepted") return;

      if (hasPersonalDetails(window.location.search)) return;

      // Prevent duplicate script injection
      if ((window as any).clarity) return;

      (function (c: any, l: any, a: any, r: any, i: any) {
        c[a] =
          c[a] ||
          function () {
            (c[a].q = c[a].q || []).push(arguments);
          };
        const t = l.createElement(r);
        t.async = 1;
        t.src = "https://www.clarity.ms/tag/" + i;
        const y = l.getElementsByTagName(r)[0];
        if (y && y.parentNode) {
          y.parentNode.insertBefore(t, y);
        }
      })(window, document, "clarity", "script", projectId);

      // Without this signal, Clarity treats UK visitors as not having agreed and
      // can't join the pages of one visit together. It is never used for adverts.
      (window as any).clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    };

    initClarity();

    window.addEventListener("lkc_cookie_consent_change", initClarity);
    return () => window.removeEventListener("lkc_cookie_consent_change", initClarity);
  }, [pathname]);

  return null;
};
