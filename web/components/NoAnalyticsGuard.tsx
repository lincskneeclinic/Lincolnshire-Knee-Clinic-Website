"use client";

import { useLayoutEffect } from "react";

/**
 * Analytics scripts started on another page keep running through in-app
 * navigation. If one is already loaded when a staff or forum page opens, reload
 * it before it is shown: the fresh page never loads analytics (see
 * isAnalyticsFreePath).
 */
export const NoAnalyticsGuard: React.FC = () => {
  useLayoutEffect(() => {
    if (!("clarity" in window || "gtag" in window)) return;
    // Google's own off switch, so that nothing is sent while the page reloads
    const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    if (measurementId) Object.assign(window, { [`ga-disable-${measurementId}`]: true });
    window.location.reload();
  }, []);

  return null;
};
