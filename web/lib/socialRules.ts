// The clinic's rules for social posts, in one place. Safe to import in the
// browser and on the server.

export type SocialPlatformKey =
  | "instagram"
  | "facebook"
  | "linkedin"
  | "instagramStory"
  | "instagramCarousel"
  | "instagramReel";

export type BufferService = "facebook" | "instagram" | "linkedin";

export interface CaptionIssue {
  text: string;
  /** A blocking issue stops the post from being scheduled. */
  blocks: boolean;
}

/** Marks the summary slide at the end of a carousel, which has no photo. */
/** Pictures drawn in the clinic design are recognised by their file name. */
export const isClinicDesign = (url?: string | null) => !!url && /-clinic[-_]/.test(url);

export const CLOSING_SLIDE = "Closing summary";

/** No long dashes in clinic copy. */
export function tidyCaption(text: string): string {
  return text.replace(/[ \t]*—[ \t]*/g, ", ").replace(/ – /g, ", ");
}

const PRESCRIPTION_ONLY = /\b(botox|arthrosamid|depo-?medrone|kenalog|triamcinolone|methylprednisolone|codeine|tramadol|naproxen 500|celecoxib|etoricoxib|wegovy|ozempic|mounjaro)\b/i;

export function checkCaption(platform: SocialPlatformKey, caption: string): CaptionIssue[] {
  const issues: CaptionIssue[] = [];
  const hashtags = (caption.match(/(^|\s)#[\p{L}\p{N}_]+/gu) || []).length;

  if (/robot/i.test(caption)) {
    issues.push({ text: "Mentions robotic surgery, which the clinic does not offer yet.", blocks: true });
  }
  if (/[—]/.test(caption)) {
    issues.push({ text: "Has a long dash. Use a comma or a full stop.", blocks: false });
  }
  const medicine = caption.match(PRESCRIPTION_ONLY);
  if (medicine) {
    issues.push({ text: `Names "${medicine[0]}". Check it may be promoted: prescription-only medicines may not.`, blocks: false });
  }
  if ((platform === "instagram" || platform === "instagramCarousel" || platform === "instagramReel") && (hashtags < 3 || hashtags > 5)) {
    issues.push({ text: `Instagram posts use 3 to 5 hashtags. This has ${hashtags}.`, blocks: hashtags > 5 });
  }
  if (platform === "facebook" && hashtags > 3) {
    issues.push({ text: `Facebook posts use about 2 hashtags. This has ${hashtags}.`, blocks: false });
  }
  if (platform === "linkedin" && hashtags > 3) {
    issues.push({ text: `LinkedIn posts use no more than 3 hashtags. This has ${hashtags}.`, blocks: false });
  }
  return issues;
}

// The clinic's posting times, London time. Day 0 is Sunday.
const SLOTS: Record<BufferService, Array<{ day: number; hour: number }>> = {
  instagram: [{ day: 2, hour: 10 }, { day: 4, hour: 9 }],
  facebook: [{ day: 2, hour: 10 }, { day: 4, hour: 9 }],
  linkedin: [{ day: 3, hour: 16 }],
};

function londonOffsetMinutes(date: Date): number {
  const name = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value;
  const match = name?.match(/([+-])(\d\d):(\d\d)/);
  return match ? (match[1] === "-" ? -1 : 1) * (Number(match[2]) * 60 + Number(match[3])) : 0;
}

/** The instant at which London clocks show this date and time. `localValue` is "YYYY-MM-DDTHH:mm". */
export function londonToIso(localValue: string): string {
  const asUtc = new Date(`${localValue}:00Z`);
  return new Date(asUtc.getTime() - londonOffsetMinutes(asUtc) * 60_000).toISOString();
}

/** "YYYY-MM-DDTHH:mm" as London clocks show it, the value of a datetime-local input. */
export function isoToLondonInput(iso: string): string {
  const date = new Date(iso);
  return new Date(date.getTime() + londonOffsetMinutes(date) * 60_000).toISOString().slice(0, 16);
}

export function formatLondon(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** The next usual posting time that has no post on that day yet. */
export function nextFreeSlot(service: BufferService, takenIso: string[], now = new Date()): string {
  const takenDays = new Set(takenIso.map((iso) => isoToLondonInput(iso).slice(0, 10)));
  const today = new Date(`${isoToLondonInput(now.toISOString()).slice(0, 10)}T12:00:00Z`);
  for (let add = 0; add < 200; add++) {
    const day = new Date(today.getTime() + add * 86_400_000);
    const date = day.toISOString().slice(0, 10);
    const slot = SLOTS[service].find((s) => s.day === day.getUTCDay());
    if (!slot || takenDays.has(date)) continue;
    const iso = londonToIso(`${date}T${String(slot.hour).padStart(2, "0")}:00`);
    if (new Date(iso).getTime() > now.getTime() + 15 * 60_000) return iso;
  }
  return new Date(now.getTime() + 86_400_000).toISOString();
}
