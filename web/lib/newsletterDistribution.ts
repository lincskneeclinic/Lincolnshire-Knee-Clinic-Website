import fs from "fs";
import path from "path";
import { isSupabaseConfigured, fetchContactsFromSupabase } from "./supabase";
import { sendGraphMail } from "./graphMail";
import { sendBrevoMail } from "./brevo";
import { getStoreValue, readStoreValueStrict, setStoreValue } from "./dataStore";
import { convertNewsletterMarkdownToHtml } from "./newsletterMarkdown";

export interface NewsletterEdition {
  id: string;
  subject: string;
  topic: string;
  bodyMarkdown: string;
  bodyHtml: string;
  includeResearch: boolean;
  researchBrief?: any;
  status: "draft" | "sent";
  dateSent?: string;
  recipientsCount?: number;
  created_at: string;
  /** Set on a draft that is waiting to go out. The text is locked until this is cleared. */
  scheduledFor?: string;
  /** Login address of whoever scheduled it, who is told what happened. */
  scheduledBy?: string;
  /** Why the last scheduled send did not go out. */
  scheduleError?: string;
  /** "claude" marks a draft placed through the draft key. */
  source?: "claude";
}

const DATA_DIR = path.join(process.cwd(), "data");
const EDITIONS_FILE_PATH = path.join(DATA_DIR, "newsletters_editions.json");
const NEWSLETTER_SUBSCRIBERS_PATH = path.join(DATA_DIR, "newsletter-subscribers.json");

const NEWSLETTER_EDITIONS_STORE_KEY = "newsletter-editions";

/**
 * Rebuilds the email HTML of drafts, so a draft saved before a layout change
 * is previewed and sent in the current layout. Sent editions are the public
 * record and scheduled ones were checked as they are, so both stay unchanged.
 */
function withCurrentLayout(editions: NewsletterEdition[]): NewsletterEdition[] {
  return editions.map((edition) =>
    edition.status === "sent" || edition.scheduledFor || !edition.bodyMarkdown
      ? edition
      : { ...edition, bodyHtml: convertNewsletterMarkdownToHtml(edition.subject, edition.bodyMarkdown) }
  );
}

export async function getNewsletterEditions(): Promise<NewsletterEdition[]> {
  const stored = await getStoreValue<NewsletterEdition[]>(NEWSLETTER_EDITIONS_STORE_KEY, []);
  if (stored.length > 0) return withCurrentLayout(stored);

  // One-time migration path: this store used to be a local JSON file, which doesn't
  // persist reliably on Hostinger's filesystem. If Supabase has nothing yet but a
  // legacy local file does, adopt it into Supabase so existing drafts aren't lost.
  try {
    if (fs.existsSync(EDITIONS_FILE_PATH)) {
      const raw = fs.readFileSync(EDITIONS_FILE_PATH, "utf8");
      const legacy = JSON.parse(raw || "[]");
      if (Array.isArray(legacy) && legacy.length > 0) {
        await setStoreValue(NEWSLETTER_EDITIONS_STORE_KEY, legacy);
        return legacy;
      }
    }
  } catch (error) {
    console.error("Failed to read legacy newsletters_editions.json:", error);
  }
  return [];
}

export async function saveNewsletterEditions(editions: NewsletterEdition[]): Promise<void> {
  await setStoreValue(NEWSLETTER_EDITIONS_STORE_KEY, editions);
}

async function readEditionsForWriting(): Promise<NewsletterEdition[]> {
  const stored = await readStoreValueStrict<NewsletterEdition[]>(NEWSLETTER_EDITIONS_STORE_KEY);
  return stored && stored.length > 0 ? withCurrentLayout(stored) : getNewsletterEditions();
}

/** Adds a new draft at the top of the list. Throws if it could not be stored. */
export async function addNewsletterDraft(edition: NewsletterEdition): Promise<void> {
  const editions = await readEditionsForWriting();
  const saved = await setStoreValue(NEWSLETTER_EDITIONS_STORE_KEY, [edition, ...editions]);
  if (!saved) throw new Error("The draft could not be saved. Please try again.");
}

/** Changes one stored edition, starting from the latest stored list. */
export async function patchNewsletterEdition(
  id: string,
  change: (edition: NewsletterEdition) => NewsletterEdition
): Promise<NewsletterEdition | null> {
  const editions = await readEditionsForWriting();
  const index = editions.findIndex((e) => e.id === id);
  if (index === -1) return null;
  editions[index] = change(editions[index]);
  const saved = await setStoreValue(NEWSLETTER_EDITIONS_STORE_KEY, editions);
  return saved ? editions[index] : null;
}

export async function deleteNewsletterEdition(id: string): Promise<boolean> {
  const editions = await getNewsletterEditions();
  const filtered = editions.filter(e => e.id !== id);
  if (filtered.length === editions.length) return false;
  await saveNewsletterEditions(filtered);
  return true;
}

export type UpdateNewsletterDraftResult =
  | { success: true; edition: NewsletterEdition }
  | { success: false; reason: "not_found" | "already_sent" | "scheduled" | "save_failed" };

/**
 * Saves the text a reviewer edited in the portal. The email HTML is rebuilt
 * here from the markdown, so what gets sent always matches the saved text.
 * Editions that were already sent are the public record and stay unchanged.
 */
export async function updateNewsletterDraft(
  id: string,
  subject: string,
  bodyMarkdown: string
): Promise<UpdateNewsletterDraftResult> {
  const editions = await getNewsletterEditions();
  const index = editions.findIndex(e => e.id === id);
  if (index === -1) return { success: false, reason: "not_found" };
  if (editions[index].status === "sent") return { success: false, reason: "already_sent" };
  if (editions[index].scheduledFor) return { success: false, reason: "scheduled" };

  const edition: NewsletterEdition = {
    ...editions[index],
    subject,
    bodyMarkdown,
    bodyHtml: convertNewsletterMarkdownToHtml(subject, bodyMarkdown),
  };
  editions[index] = edition;

  const saved = await setStoreValue(NEWSLETTER_EDITIONS_STORE_KEY, editions);
  return saved ? { success: true, edition } : { success: false, reason: "save_failed" };
}

/**
 * Emails one copy of an edition for checking. Never touches the stored
 * edition, so a draft stays a draft and does not appear in the public archive.
 */
export async function sendNewsletterTest(
  id: string,
  toEmail: string
): Promise<{ success: boolean; error?: string }> {
  const editions = await getNewsletterEditions();
  const edition = editions.find(e => e.id === id);
  if (!edition) return { success: false, error: "Newsletter edition not found." };

  const subject = `[TEST] ${edition.subject}`;
  const htmlBody = edition.bodyHtml.replace(/\{\{RECIPIENT_EMAIL\}\}/g, encodeURIComponent(toEmail));

  if (process.env.BREVO_API_KEY) return sendBrevoMail(subject, htmlBody, toEmail);

  const sent = await sendGraphMail(subject, htmlBody, toEmail);
  return sent ? { success: true } : { success: false, error: "The test email could not be sent. Check the email settings." };
}

export interface Subscriber {
  name: string;
  email: string;
  primary_interest?: string;
}

export async function getNewsletterSubscribers(): Promise<Subscriber[]> {
  let subscribers: Subscriber[] = [];

  if (isSupabaseConfigured()) {
    const supabaseContacts = await fetchContactsFromSupabase();
    if (supabaseContacts && supabaseContacts.length > 0) {
      subscribers = supabaseContacts
        .filter(c => c.marketing_consent === true)
        .map(c => ({
          name: c.name || "Patient",
          email: c.email,
          primary_interest: c.primary_interest || "General Knee Health"
        }));
    }
  }

  if (subscribers.length === 0 && fs.existsSync(NEWSLETTER_SUBSCRIBERS_PATH)) {
    try {
      const raw = fs.readFileSync(NEWSLETTER_SUBSCRIBERS_PATH, "utf8");
      const list = JSON.parse(raw || "[]");
      subscribers = list
        .filter((c: any) => c.marketingConsent === true || c.marketing_consent === true)
        .map((c: any) => ({
          name: c.name || "Patient",
          email: c.email,
          primary_interest: c.primaryInterest || c.primary_interest || "General Knee Health"
        }));
    } catch (err) {
      console.error("Error reading local subscribers JSON:", err);
    }
  }

  return subscribers;
}

export async function sendNewsletterCampaign(
  id: string,
  targetTopic?: string,
  targetEmail?: string,
  options: { expectedCount?: number; isScheduledSend?: boolean } = {}
): Promise<{ success: boolean; sentCount: number; mode: string; error?: string }> {
  const editions = await getNewsletterEditions();
  const index = editions.findIndex(e => e.id === id);
  if (index === -1) {
    return { success: false, sentCount: 0, mode: "error", error: "Newsletter edition not found." };
  }

  const edition = editions[index];
  if (edition.scheduledFor && !options.isScheduledSend) {
    return { success: false, sentCount: 0, mode: "error", error: "This newsletter is scheduled. Cancel the schedule before sending it now." };
  }
  let subscribers = await getNewsletterSubscribers();

  if (targetEmail) {
    subscribers = subscribers.filter(sub => sub.email.trim().toLowerCase() === targetEmail.trim().toLowerCase());
    if (subscribers.length === 0) {
      return { success: false, sentCount: 0, mode: "error", error: `No active subscriber found with email: ${targetEmail}` };
    }
  } else if (targetTopic && targetTopic !== "all") {
    subscribers = subscribers.filter(sub => sub.primary_interest === targetTopic);
    if (subscribers.length === 0) {
      return { success: false, sentCount: 0, mode: "error", error: `No active subscribers found interested in: ${targetTopic}` };
    }
  }

  if (subscribers.length === 0) {
    return { success: false, sentCount: 0, mode: "error", error: "No active subscribed contacts found to distribute to." };
  }

  // The person confirmed a number on screen. If the list has changed since,
  // stop and let them look again.
  if (options.expectedCount !== undefined && options.expectedCount !== subscribers.length) {
    return {
      success: false,
      sentCount: 0,
      mode: "error",
      error: `Nothing was sent. The list now has ${subscribers.length}, not ${options.expectedCount}. Please check it and confirm again.`,
    };
  }

  const hasMSGraph = Boolean(
    process.env.MS_GRAPH_TENANT_ID &&
    process.env.MS_GRAPH_CLIENT_ID &&
    process.env.MS_GRAPH_CLIENT_SECRET
  );
  const hasBrevo = Boolean(process.env.BREVO_API_KEY);

  let sentCount = 0;
  let mode = "simulation";
  const failures: string[] = [];
  let lastError = "";

  if (hasBrevo) {
    mode = "brevo";
    for (const sub of subscribers) {
      const recipientEmail = sub.email;
      const htmlBody = edition.bodyHtml.replace(/\{\{RECIPIENT_EMAIL\}\}/g, encodeURIComponent(recipientEmail));
      const result = await sendBrevoMail(edition.subject, htmlBody, recipientEmail, sub.name);
      if (result.success) {
        sentCount++;
      } else {
        failures.push(recipientEmail);
        lastError = result.error || lastError;
      }
    }
  } else if (hasMSGraph) {
    mode = "ms-graph";
    for (const sub of subscribers) {
      const recipientEmail = sub.email;
      const htmlBody = edition.bodyHtml.replace(/\{\{RECIPIENT_EMAIL\}\}/g, encodeURIComponent(recipientEmail));
      const success = await sendGraphMail(edition.subject, htmlBody, recipientEmail);
      if (success) {
        sentCount++;
      } else {
        failures.push(recipientEmail);
      }
    }
  } else {
    mode = "simulation";
    console.warn(`[Newsletter Campaign Simulation] Sending "${edition.subject}" to ${subscribers.length} recipients:`);
    subscribers.forEach((sub, i) => {
      console.log(`[Simulation] #${i + 1} Recipient: ${sub.name} <${sub.email}>`);
    });
    sentCount = subscribers.length;
  }

  // Only mark as sent if at least one recipient actually received it — a
  // total failure (e.g. bad sender config) should stay "draft" so it can be
  // retried, instead of silently looking like a successful send.
  if (sentCount === 0) {
    return {
      success: false,
      sentCount: 0,
      mode,
      error: lastError || `All ${subscribers.length} send attempts failed via ${mode}.`,
    };
  }

  // Sending can take a while, so this starts from the latest stored list.
  const markSent = (current: NewsletterEdition): NewsletterEdition => ({
    ...current,
    status: "sent",
    dateSent: new Date().toISOString(),
    recipientsCount: (current.recipientsCount || 0) + sentCount,
    scheduledFor: undefined,
    scheduleError: undefined,
  });
  try {
    if (!(await patchNewsletterEdition(id, markSent))) throw new Error("not saved");
  } catch (error) {
    console.error(`[Newsletter] ${id} was sent to ${sentCount} but could not be marked as sent:`, error);
    return {
      success: true,
      sentCount,
      mode,
      error: "The emails went out, but the newsletter could not be marked as sent. Do not send it again.",
    };
  }

  return {
    success: true,
    sentCount,
    mode,
    ...(failures.length > 0 ? { error: `${failures.length} of ${subscribers.length} recipients failed: ${failures.join(", ")}` } : {}),
  };
}

