/** Shared by the server and the staff screen. */
export const ENQUIRY_STATUSES = ["new", "called", "booked", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type EnquiryKind = "callback" | "contact" | "scan";

/** How long an enquiry stays on the list before it is deleted. */
export const ENQUIRY_KEEP_DAYS = 90;

export interface Enquiry {
  id: string;
  kind: EnquiryKind;
  name: string;
  phone: string;
  email: string;
  clinic: string;
  funding: string;
  status: EnquiryStatus;
  /** ISO time the form was sent. */
  received: string;
  updated: string;
}

const londonDay = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(date);

/**
 * True when nobody has acted on an enquiry and two working days have passed
 * since the day it arrived. Weekends are skipped; bank holidays are not.
 */
export function isOverdue(enquiry: Pick<Enquiry, "status" | "received">, now = new Date()): boolean {
  if (enquiry.status !== "new") return false;
  const today = londonDay(now);
  const day = new Date(`${londonDay(new Date(enquiry.received))}T12:00:00Z`);
  let workingDays = 0;
  while (workingDays < 2) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (day.getUTCDay() !== 0 && day.getUTCDay() !== 6) workingDays += 1;
  }
  return today > day.toISOString().slice(0, 10);
}
