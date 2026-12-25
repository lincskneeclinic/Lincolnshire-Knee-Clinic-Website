const STORAGE_KEY = "lkc_cookie_consent";

/** Sent on window to open the cookie bar again (footer "Cookie settings"). */
export const OPEN_COOKIE_SETTINGS_EVENT = "lkc_open_cookie_settings";

export type CookieChoice = "accepted" | "declined";

export function getCookieChoice(): CookieChoice | null {
  const value = localStorage.getItem(STORAGE_KEY);
  return value === "accepted" || value === "declined" ? value : null;
}

/** Google Analytics (_ga, _ga_XXXX, _gid, _gat) and Microsoft Clarity (_clck, _clsk). */
const ANALYTICS_COOKIE = /^(_ga|_gid|_gat|_clck|_clsk)/;

/** Deletes the analytics cookies stored for this site, on this host and its parent domains. */
export function clearAnalyticsCookies() {
  const parts = window.location.hostname.split(".");
  const domains = parts.map((_, i) => `; domain=${parts.slice(i).join(".")}`);
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!ANALYTICS_COOKIE.test(name)) continue;
    for (const domain of ["", ...domains]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
}

export function saveCookieChoice(choice: CookieChoice) {
  localStorage.setItem(STORAGE_KEY, choice);
  // Tells ClarityAnalytics and GoogleAnalytics about the choice
  window.dispatchEvent(new Event("lkc_cookie_consent_change"));

  if (choice === "declined") {
    clearAnalyticsCookies();
    // Analytics scripts that are already running can't be unloaded, so start
    // the page afresh without them.
    if ("clarity" in window || "gtag" in window) window.location.reload();
  }
}
