// The news banner at the top of the homepage: its shape, its starting content
// and the checks applied before it is saved. Safe to import in the browser;
// reading and saving are in newsBannerStore.ts.
import { SITE_URL } from "@/lib/site";

export const NEWS_KINDS = ["Announcement", "News", "New article", "Newsletter"] as const;
export type NewsKind = (typeof NEWS_KINDS)[number];

export interface NewsItem {
  id: string;
  kind: NewsKind;
  title: string;
  text: string;
  /** A page on this site ("/clinics") or a full https address. */
  href: string;
  linkText: string;
  /** Untick to keep the item but leave it off the website. */
  visible: boolean;
  /** First and last day shown, as "YYYY-MM-DD" London dates. Empty means no limit. */
  showFrom: string;
  showUntil: string;
}

export interface NewsBannerSettings {
  enabled: boolean;
  /** Moves to the next item by itself. When off, visitors use the arrows. */
  moving: boolean;
  items: NewsItem[];
}

export const NEWS_LIMITS = { items: 5, title: 70, text: 160, linkText: 30 } as const;

/** Used until the banner is first saved from the staff portal. */
export const DEFAULT_NEWS_BANNER: NewsBannerSettings = {
  enabled: true,
  moving: true,
  items: [
    {
      id: "lincoln-opening",
      kind: "Announcement",
      title: "New Lincoln clinic from Saturday 23 January 2027",
      text: "Saturday mornings at Lincoln Private Hospital.",
      href: "/clinics/lincoln-private-hospital",
      linkText: "How to book in Lincoln",
      visible: true,
      showFrom: "",
      showUntil: "2027-01-23",
    },
    {
      id: "knee-replacement-timing",
      kind: "New article",
      title: "When is it time for a knee replacement?",
      text: "The signs, what to try first, and good reasons to wait.",
      href: "/education/knee-replacement/when-is-it-time-for-a-knee-replacement",
      linkText: "Read the article",
      visible: true,
      showFrom: "",
      showUntil: "",
    },
    {
      id: "newsletter-sign-up",
      kind: "Newsletter",
      title: "Knee advice by email, once a month",
      text: "Free practical tips to keep your knees moving.",
      href: "/newsletter",
      linkText: "Sign up free",
      visible: true,
      showFrom: "",
      showUntil: "",
    },
  ],
};

/** Today's date in London, as "YYYY-MM-DD". */
export function londonToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
}

export function isNewsItemShowing(item: NewsItem, today: string): boolean {
  return (
    item.visible && (!item.showFrom || item.showFrom <= today) && (!item.showUntil || today <= item.showUntil)
  );
}

function cleanDate(value: unknown): string | null {
  if (value === "" || value === undefined || value === null) return "";
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : null;
}

/** Turns the clinic's own full addresses into site paths. Returns null if the link is not safe to publish. */
export function cleanNewsLink(value: string): string | null {
  const link = value.trim();
  if (/^\/(?![/\\])\S*$/.test(link)) return link;
  try {
    const url = new URL(link);
    if (url.protocol !== "https:") return null;
    const siteHost = new URL(SITE_URL).hostname;
    if (url.hostname === siteHost || `www.${url.hostname}` === siteHost) {
      const path = `${url.pathname}${url.search}${url.hash}`;
      return path.startsWith("//") ? null : path;
    }
    return url.href;
  } catch {
    return null;
  }
}

/** Checks what the staff portal sent. Returns the settings to store, or a message for the person editing. */
export function parseNewsBanner(input: unknown): { settings: NewsBannerSettings } | { error: string } {
  const body = (input ?? {}) as Partial<Record<keyof NewsBannerSettings, unknown>>;
  if (typeof body.enabled !== "boolean" || typeof body.moving !== "boolean" || !Array.isArray(body.items)) {
    return { error: "The banner could not be read. Please reload the page and try again." };
  }
  if (body.items.length > NEWS_LIMITS.items) return { error: `The banner can hold up to ${NEWS_LIMITS.items} items.` };

  const items: NewsItem[] = [];
  for (const [index, raw] of body.items.entries()) {
    const item = (raw ?? {}) as Partial<Record<keyof NewsItem, unknown>>;
    const read = (key: keyof NewsItem) => (typeof item[key] === "string" ? (item[key] as string).trim() : "");
    const where = `Item ${index + 1}`;

    const kind = NEWS_KINDS.find((k) => k === item.kind);
    if (!kind) return { error: `${where} needs a label.` };
    const title = read("title");
    const text = read("text");
    const linkText = read("linkText");
    if (!title) return { error: `${where} needs a title.` };
    if (!linkText) return { error: `${where} needs words for its link.` };
    if (title.length > NEWS_LIMITS.title) return { error: `${where}: the title is over ${NEWS_LIMITS.title} characters.` };
    if (text.length > NEWS_LIMITS.text) return { error: `${where}: the explanation is over ${NEWS_LIMITS.text} characters.` };
    if (linkText.length > NEWS_LIMITS.linkText) {
      return { error: `${where}: the link words are over ${NEWS_LIMITS.linkText} characters.` };
    }
    const href = cleanNewsLink(read("href"));
    if (!href) return { error: `${where}: choose a page, or give a full address that starts with https://` };
    const showFrom = cleanDate(item.showFrom);
    const showUntil = cleanDate(item.showUntil);
    if (showFrom === null || showUntil === null) return { error: `${where}: one of the dates is not valid.` };
    if (showFrom && showUntil && showUntil < showFrom) return { error: `${where}: the last day is before the first day.` };

    items.push({
      id: read("id") || `item-${index + 1}`,
      kind,
      title,
      text,
      href,
      linkText,
      visible: item.visible !== false,
      showFrom,
      showUntil,
    });
  }
  if (new Set(items.map((item) => item.id)).size !== items.length) {
    return { error: "The banner could not be read. Please reload the page and try again." };
  }
  return { settings: { enabled: body.enabled, moving: body.moving, items } };
}
