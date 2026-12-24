"use client";

import { useLayoutEffect } from "react";

/**
 * Analytics scripts started on a public page keep running through in-app
 * navigation. If one is already loaded when a staff page opens, reload it
 * before it is shown: the fresh page never loads analytics (see isPortalPath).
 */
export const PortalAnalyticsGuard: React.FC = () => {
  useLayoutEffect(() => {
    if ("clarity" in window || "gtag" in window) window.location.reload();
  }, []);

  return null;
};
