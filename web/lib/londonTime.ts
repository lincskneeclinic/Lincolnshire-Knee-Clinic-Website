const LONDON = "Europe/London";

/** Minutes that London is ahead of UTC at the given moment. */
function londonOffsetMinutes(at: Date): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: LONDON,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
      .formatToParts(at)
      .map((part) => [part.type, part.value])
  );
  const wallClock = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return Math.round((wallClock - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}

/**
 * Reads a date and time as London clock time, whatever time zone the browser
 * is in. Returns null for an incomplete value or a time that does not exist
 * because the clocks go forward.
 */
export function londonTimeToDate(date: string, time: string): Date | null {
  const match = `${date}T${time}`.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) return null;
  const [, year, month, day, hour, minute] = match.map(Number);
  const asUtc = Date.UTC(year, month - 1, day, hour, minute);
  for (const offset of [londonOffsetMinutes(new Date(asUtc)), 0, 60]) {
    const candidate = new Date(asUtc - offset * 60000);
    if (londonOffsetMinutes(candidate) === offset) return candidate;
  }
  return null;
}

/** For example "5 January 2027". */
export function formatLondonDate(value: string | Date): string {
  return new Date(value).toLocaleDateString("en-GB", { timeZone: LONDON, day: "numeric", month: "long", year: "numeric" });
}

/** For example "Tuesday 5 January 2027 at 09:00". */
export function formatLondonDateTime(value: string | Date): string {
  const date = new Date(value);
  const day = date.toLocaleDateString("en-GB", { timeZone: LONDON, weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const time = date.toLocaleTimeString("en-GB", { timeZone: LONDON, hour: "2-digit", minute: "2-digit" });
  return `${day.replace(",", "")} at ${time}`;
}
