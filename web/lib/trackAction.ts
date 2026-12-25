import type { SiteAction } from "@/lib/siteActions";

/**
 * Adds one to the website's own anonymous total, and tells Google Analytics and
 * Microsoft Clarity. Those two are only loaded after the visitor accepts
 * analytics cookies, and only get the name of the action.
 */
export function trackAction(action: SiteAction, detail?: string) {
  fetch("/api/events", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ eventType: action, detail }),
    // The click may be leaving this page
    keepalive: true,
  }).catch(() => {});

  const { gtag, clarity } = window as unknown as Record<string, ((command: "event", name: string) => void) | undefined>;
  gtag?.("event", action);
  clarity?.("event", action);
}
