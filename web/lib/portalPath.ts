/** True for staff pages under /portal, where third-party analytics must never run. */
export function isPortalPath(pathname: string): boolean {
  return pathname === "/portal" || pathname.startsWith("/portal/");
}
