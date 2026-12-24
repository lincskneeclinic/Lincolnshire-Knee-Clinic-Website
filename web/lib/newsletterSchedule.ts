import { sendBrevoMail } from "./brevo";
import { claimStoreKey } from "./dataStore";
import { formatLondonDateTime } from "./londonTime";
import { getNewsletterEditions, NewsletterEdition, patchNewsletterEdition, sendNewsletterCampaign } from "./newsletterDistribution";

const CHECK_INTERVAL_MS = 60 * 1000;
/** Later than this, a newsletter stays unsent and the person is told instead. */
const MAX_LATE_MS = 3 * 60 * 60 * 1000;
const MIN_NOTICE_MS = 2 * 60 * 1000;
const MAX_AHEAD_MS = 366 * 24 * 60 * 60 * 1000;

export type ScheduleResult = { success: true; edition: NewsletterEdition } | { success: false; status: number; error: string };

export async function scheduleNewsletter(id: string, sendAt: string, scheduledBy: string): Promise<ScheduleResult> {
  const time = new Date(sendAt).getTime();
  if (Number.isNaN(time)) return { success: false, status: 400, error: "Choose a date and time." };
  if (time < Date.now() + MIN_NOTICE_MS) return { success: false, status: 400, error: "Choose a time at least a few minutes from now." };
  if (time > Date.now() + MAX_AHEAD_MS) return { success: false, status: 400, error: "Choose a date within the next year." };

  const edition = (await getNewsletterEditions()).find((e) => e.id === id);
  if (!edition) return { success: false, status: 404, error: "Newsletter draft not found." };
  if (edition.status === "sent") return { success: false, status: 409, error: "This newsletter has already been sent." };

  const updated = await patchNewsletterEdition(id, (current) => ({
    ...current,
    scheduledFor: new Date(time).toISOString(),
    scheduledBy,
    scheduleError: undefined,
  }));
  return updated ? { success: true, edition: updated } : { success: false, status: 500, error: "The schedule was not saved. Please try again." };
}

export async function cancelNewsletterSchedule(id: string): Promise<ScheduleResult> {
  const updated = await patchNewsletterEdition(id, (current) => ({ ...current, scheduledFor: undefined, scheduleError: undefined }));
  if (!updated) return { success: false, status: 500, error: "The schedule was not cancelled. Please try again." };
  if (updated.status === "sent") return { success: false, status: 409, error: "This newsletter has already been sent." };
  return { success: true, edition: updated };
}

async function tellScheduler(edition: NewsletterEdition, message: string): Promise<void> {
  if (!edition.scheduledBy) return;
  const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  await sendBrevoMail(
    `Your scheduled newsletter: ${edition.subject}`,
    `<p>${escape(message)}</p><p>Newsletter: ${escape(edition.subject)}</p>`,
    edition.scheduledBy
  );
}

/** Sends any newsletter whose time has come. Safe to run in several processes at once. */
export async function sendDueNewsletters(now: number = Date.now()): Promise<void> {
  const due = (await getNewsletterEditions()).filter(
    (e) => e.status === "draft" && e.scheduledFor && new Date(e.scheduledFor).getTime() <= now
  );

  for (const edition of due) {
    const scheduledFor = edition.scheduledFor!;
    // One process wins this claim. It is never released, so if the server
    // stops part-way through, nobody is emailed a second time.
    if (!(await claimStoreKey(`newsletter-schedule-claim:${edition.id}:${scheduledFor}`, { claimedAt: new Date().toISOString() }))) continue;

    let error: string | undefined;
    if (now - new Date(scheduledFor).getTime() > MAX_LATE_MS) {
      error = `The website was not running at ${formatLondonDateTime(scheduledFor)}, so the newsletter was not sent.`;
    } else {
      const result = await sendNewsletterCampaign(edition.id, "all", undefined, { isScheduledSend: true });
      if (result.success) {
        const people = `${result.sentCount} ${result.sentCount === 1 ? "person" : "people"}`;
        await tellScheduler(edition, `It was sent to ${people}.${result.error ? ` ${result.error}` : ""}`);
        continue;
      }
      error = result.error || "The emails could not be sent.";
    }

    console.error(`[Newsletter Schedule] ${edition.id} not sent: ${error}`);
    await patchNewsletterEdition(edition.id, (current) => ({ ...current, scheduledFor: undefined, scheduleError: error }));
    await tellScheduler(edition, `It was not sent. ${error} It is still a draft in the Newsletter Creator.`);
  }
}

declare global {
  var __newsletterSchedulerStarted: boolean | undefined;
}

/** Checks every minute. Production only, so local development never emails real subscribers. */
export function startNewsletterScheduler(): void {
  if (process.env.NODE_ENV !== "production" || globalThis.__newsletterSchedulerStarted) return;
  globalThis.__newsletterSchedulerStarted = true;

  let isRunning = false;
  const check = async () => {
    if (isRunning) return;
    isRunning = true;
    try {
      await sendDueNewsletters();
    } catch (error) {
      console.error("[Newsletter Schedule] Check failed:", error);
    } finally {
      isRunning = false;
    }
  };
  void check();
  setInterval(check, CHECK_INTERVAL_MS);
}
