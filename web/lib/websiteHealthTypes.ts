/** Shared by the Website health screen and the checks behind it. */

/** "unknown" means nothing checked it. It is never shown as green. */
export type HealthStatus = "ok" | "warn" | "bad" | "unknown";

export type HealthGroupId = "working" | "enquiries" | "renewals" | "medical" | "security" | "google";

export const HEALTH_GROUPS: { id: HealthGroupId; label: string }[] = [
  { id: "working", label: "Website working" },
  { id: "enquiries", label: "Enquiries and email" },
  { id: "renewals", label: "Renewals and connections" },
  { id: "medical", label: "Medical pages" },
  { id: "security", label: "Security and backups" },
  { id: "google", label: "Google" },
];

export interface HealthItem {
  id: string;
  group: HealthGroupId;
  label: string;
  status: HealthStatus;
  detail: string;
  /** Page addresses or other specifics behind the result. */
  list?: string[];
  /** Another staff screen where this can be dealt with. */
  tab?: string;
  link?: { href: string; label: string };
}

export interface HealthReport {
  checkedAt: string;
  items: HealthItem[];
}

/** Dates the website cannot look up itself, typed in on the screen. */
export const RENEWAL_DATES = [
  { id: "emailPlan", label: "Clinic email plan" },
  { id: "hosting", label: "Website hosting" },
  { id: "brevoKey", label: "Email sending key (Brevo)" },
  { id: "bufferKey", label: "Social scheduling key (Buffer)" },
] as const;

export type RenewalDates = Partial<Record<(typeof RENEWAL_DATES)[number]["id"], string>>;

const DAY_MS = 24 * 60 * 60 * 1000;

/** A signature this old is due for another look. An unreadable date falls back to when it was saved. */
export function signedOverAYearAgo(lastReviewedDate: string | undefined, updatedAt: string | undefined, now: number): boolean {
  const written = new Date(lastReviewedDate || "").getTime();
  const at = Number.isNaN(written) ? new Date(updatedAt || "").getTime() : written;
  return now - at > 365 * DAY_MS;
}

/** Amber inside `warnDays` of the date, red inside `badDays` or once it has passed. */
export function expiryStatus(date: string, now: number, warnDays: number, badDays: number): { status: HealthStatus; detail: string } {
  const at = new Date(date);
  if (Number.isNaN(at.getTime())) return { status: "unknown", detail: "The date could not be read." };
  const days = Math.floor((at.getTime() - now) / DAY_MS);
  const day = at.toLocaleDateString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "long", year: "numeric" });
  if (days < 0) return { status: "bad", detail: `Ran out on ${day}.` };
  return {
    status: days <= badDays ? "bad" : days <= warnDays ? "warn" : "ok",
    detail: `${day}, ${days} ${days === 1 ? "day" : "days"} from now.`,
  };
}

/** Recalculated on every view, so a typed date stays right between full checks. */
export function renewalItems(dates: RenewalDates, now: number): HealthItem[] {
  return RENEWAL_DATES.map(({ id, label }) => {
    const date = dates[id];
    return {
      id: `date-${id}`,
      group: "renewals" as const,
      label,
      ...(date
        ? expiryStatus(date, now, 45, 14)
        : { status: "unknown" as const, detail: "No date saved. Add it under Renewal dates below." }),
    };
  });
}
