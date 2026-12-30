// The visitor actions that the website counts. Safe to import in the browser;
// saving and reading the counts is in siteActionsStore.ts.
// These are plain totals: never add anything about the visitor, or the page
// they were reading, because that could hint at a named enquirer's health.

export const SITE_ACTIONS = {
  callback_request: "“Call me back” requests",
  contact_message: "Contact form messages",
  scan_enquiry: "Scan enquiries",
  newsletter_signup: "Newsletter sign-ups",
  call_now: "Phone number clicks",
  whatsapp_click: "WhatsApp clicks",
  email_click: "Email address clicks",
  book_appointment: "“Book appointment” clicks",
  banner_click: "News banner clicks",
  article_share: "Article share button clicks",
} as const;

export type SiteAction = keyof typeof SITE_ACTIONS;

/** Detail of a call to a number that is not one of the hospital receptions. */
export const CLINIC_MOBILE = "clinic-mobile";

export interface MonthlyActions {
  /** "YYYY-MM", London time. */
  month: string;
  /** Totals by action, and by "action:detail" for clinics and banner items. */
  counts: Record<string, number>;
}

export function isSiteAction(value: unknown): value is SiteAction {
  return typeof value === "string" && Object.hasOwn(SITE_ACTIONS, value);
}
