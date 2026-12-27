/**
 * True when this page is being shown inside the staff area's page preview.
 * Previews must not count as visits, and have no use for visitor pop-ups.
 */
export function isStaffPreview(): boolean {
  if (typeof window === "undefined" || window.parent === window) return false;
  try {
    return window.parent.location.pathname.startsWith("/portal/");
  } catch {
    // Framed by another website, which may not be read: not a staff preview
    return false;
  }
}
