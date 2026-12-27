// Server-only. Runs the checks behind the staff "Website health" screen.
// Every check reports only what it actually looked at: anything else is "unknown".
import tls from "node:tls";
import { listChannels, bufferConfigured } from "./buffer";
import { getAllReviewablePages } from "./clinicalReview";
import { readStoreValueStrict, setStoreValue } from "./dataStore";
import { clinicInboxes } from "./graphMail";
import { formatLondonDateTime } from "./londonTime";
import { getNewsletterEditions } from "./newsletterDistribution";
import { SITE_URL } from "./site";
import { createAdminClient } from "./supabase/admin";
import { checkPublicSite } from "./websiteHealthSite";
import { expiryStatus, type HealthGroupId, type HealthItem, type HealthReport, type RenewalDates } from "./websiteHealthTypes";

const REPORT_KEY = "website-health";
const DATES_KEY = "website-health-dates";
const TIMEOUT_MS = 10_000;
/** How long a signed page goes before it is flagged to be looked at again. */
const REVIEW_AGAIN_DAYS = 365;

export async function readHealth(): Promise<{ report: HealthReport | null; dates: RenewalDates }> {
  const [report, dates] = await Promise.all([
    readStoreValueStrict<HealthReport>(REPORT_KEY),
    readStoreValueStrict<RenewalDates>(DATES_KEY),
  ]);
  return { report, dates: dates ?? {} };
}

export async function saveRenewalDates(dates: RenewalDates): Promise<boolean> {
  return setStoreValue(DATES_KEY, dates);
}

/** One check failing must not stop the others, and must not look like a pass. */
async function guard(group: HealthGroupId, id: string, label: string, check: () => Promise<HealthItem[]>): Promise<HealthItem[]> {
  try {
    return await check();
  } catch (error) {
    console.error(`[Website health] ${id} check failed:`, error);
    return [{ id, group, label, status: "unknown", detail: "This check could not be run just now." }];
  }
}

async function brevo(path: string): Promise<Response> {
  return fetch(`https://api.brevo.com/v3/${path}`, {
    headers: { accept: "application/json", "api-key": process.env.BREVO_API_KEY! },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function checkEmail(): Promise<HealthItem[]> {
  const base = { group: "enquiries" as const, id: "email-service", label: "Sending email" };
  if (!process.env.BREVO_API_KEY) {
    return [{ ...base, status: "bad", detail: "No email sending key is set, so website forms cannot reach you." }];
  }
  const account = await brevo("account");
  if (account.status === 401) {
    return [{ ...base, status: "bad", detail: "The email service (Brevo) refused the website's key. Website forms cannot reach you." }];
  }
  if (!account.ok) throw new Error(`Brevo account: ${account.status}`);
  const plans: { creditsType?: string; credits?: number }[] = (await account.json()).plan ?? [];
  const left = plans.find((p) => p.creditsType === "sendLimit")?.credits;
  const items: HealthItem[] = [
    {
      ...base,
      status: left === 0 ? "bad" : left !== undefined && left < 50 ? "warn" : "ok",
      detail: `The email service accepts the website's key.${left === undefined ? "" : ` ${left} emails left today.`}`,
    },
  ];

  items.push(
    ...(await guard("enquiries", "inboxes", "Clinic inboxes", async () => {
      const problems: string[] = [];
      let delayed = 0;
      let failed = 0;
      for (const inbox of clinicInboxes()) {
        const res = await brevo(`smtp/statistics/events?email=${encodeURIComponent(inbox)}&days=7&limit=500`);
        if (!res.ok) throw new Error(`Brevo events: ${res.status}`);
        const events: { event: string; date?: string; reason?: string }[] = (await res.json()).events ?? [];
        const refused = events.filter((e) => ["hardBounces", "blocked", "invalid", "error"].includes(e.event));
        const slow = events.filter((e) => ["softBounces", "deferred"].includes(e.event));
        const lost = refused.length;
        const late = slow.length;
        failed += lost;
        delayed += late;
        if (!lost && !late) continue;
        problems.push(`${inbox}: ${lost} refused, ${late} delayed or bounced back`);
        // When and why, as the receiving mail server told the email service
        for (const e of [...refused, ...slow].slice(0, 4)) {
          const when = e.date ? formatLondonDateTime(e.date) : "Date not given";
          problems.push(`${inbox}, ${when}: ${e.reason?.slice(0, 200) || "no reason given"}`);
        }
      }
      return [
        {
          id: "inboxes",
          group: "enquiries",
          label: "Email reaching the clinic",
          status: failed ? "bad" : delayed ? "warn" : "ok",
          detail: problems.length ? "Some emails to the clinic had problems in the last 7 days." : "No delivery problems reported in the last 7 days.",
          list: problems,
        },
      ];
    }))
  );
  return items;
}

async function checkNewsletters(): Promise<HealthItem[]> {
  const editions = await getNewsletterEditions();
  const problems = editions.flatMap((e) => {
    if (e.status !== "draft") return [];
    if (e.scheduleError) return [`"${e.subject}" was not sent. ${e.scheduleError}`];
    const overdue = e.scheduledFor && Date.now() - new Date(e.scheduledFor).getTime() > 15 * 60_000;
    return overdue ? [`"${e.subject}" is past its sending time`] : [];
  });
  return [
    {
      id: "newsletters",
      group: "enquiries",
      label: "Scheduled newsletters",
      status: problems.length ? "bad" : "ok",
      detail: problems.length ? "A newsletter did not go out." : "None has failed to send.",
      list: problems,
      tab: "newsletterCreator",
    },
  ];
}

async function checkDomain(host: string): Promise<HealthItem[]> {
  const domain = host.replace(/^www\./, "");
  // The .com registry's public record of the domain
  const res = await fetch(`https://rdap.verisign.com/com/v1/domain/${domain}`, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Domain record: ${res.status}`);
  const events: { eventAction: string; eventDate: string }[] = (await res.json()).events ?? [];
  const expiry = events.find((e) => e.eventAction === "expiration")?.eventDate;
  if (!expiry) throw new Error("No expiry date in the domain record");
  const result = expiryStatus(expiry, Date.now(), 60, 14);
  return [{ id: "domain", group: "renewals", label: `Web address (${domain})`, status: result.status, detail: `Registered until ${result.detail}` }];
}

function certificateEnd(host: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port: 443, servername: host }, () => {
      const end = socket.getPeerCertificate().valid_to;
      socket.end();
      resolve(end);
    });
    socket.setTimeout(TIMEOUT_MS, () => socket.destroy(new Error("timed out")));
    socket.on("error", reject);
  });
}

async function checkSecureConnection(host: string): Promise<HealthItem[]> {
  const items: HealthItem[] = [];
  items.push(
    ...(await guard("security", "certificate", "Security certificate", async () => {
      // Renewed automatically by the web host, so only a short notice period matters
      const result = expiryStatus(await certificateEnd(host), Date.now(), 14, 3);
      return [{ id: "certificate", group: "security", label: "Security certificate (padlock)", status: result.status, detail: `Valid until ${result.detail}` }];
    }))
  );
  items.push(
    ...(await guard("security", "https", "Secure address", async () => {
      const res = await fetch(`http://${host}/`, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
      const secure = res.status >= 300 && res.status < 400 && (res.headers.get("location") || "").startsWith("https://");
      return [
        {
          id: "https",
          group: "security",
          label: "Visitors are sent to the secure address",
          status: secure ? "ok" : "warn",
          detail: secure ? "Yes." : "An old-style http:// address was not redirected.",
        },
      ];
    }))
  );
  return items;
}

async function checkConnections(): Promise<HealthItem[]> {
  const gemini = guard("renewals", "gemini", "Article writer connection", async () => {
    const base = { id: "gemini", group: "renewals" as const, label: "Article writer connection (Gemini)" };
    const key = process.env.GEMINI_API_KEY;
    if (!key) return [{ ...base, status: "warn", detail: "No key is set, so the writer cannot be used." }];
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", {
      headers: { "x-goog-api-key": key },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if ([400, 401, 403].includes(res.status)) return [{ ...base, status: "bad", detail: "The key was refused." }];
    if (!res.ok) throw new Error(`Gemini: ${res.status}`);
    return [{ ...base, status: "ok", detail: "The key is accepted." }];
  });
  const buffer = guard("renewals", "buffer", "Social scheduling connection", async () => {
    const base = { id: "buffer", group: "renewals" as const, label: "Social scheduling connection (Buffer)", tab: "socialOnly" };
    if (!bufferConfigured()) return [{ ...base, status: "warn", detail: "No key is set, so posts cannot be scheduled from here." }];
    try {
      await listChannels();
    } catch (error) {
      return [{ ...base, status: "bad", detail: error instanceof Error ? error.message : "Buffer did not accept the connection." }];
    }
    return [{ ...base, status: "ok", detail: "Connected." }];
  });
  return (await Promise.all([gemini, buffer])).flat();
}

async function checkMedicalPages(): Promise<HealthItem[]> {
  // Read directly so a database fault is reported, not counted as "nothing signed"
  const { data, error } = await createAdminClient().from("clinical_review_status").select("page_id, reviewed, last_reviewed_date, reviewed_content_hash, updated_at");
  if (error) throw new Error(error.message);
  const rows = new Map((data ?? []).map((row) => [row.page_id as string, row]));

  const unsigned: string[] = [];
  const changed: string[] = [];
  const old: string[] = [];
  const pages = getAllReviewablePages();
  for (const page of pages) {
    const row = rows.get(page.pageId);
    if (!row?.reviewed) unsigned.push(page.name);
    else if (page.contentHash !== null && page.contentHash !== row.reviewed_content_hash) changed.push(page.name);
    else {
      const signed = new Date(row.last_reviewed_date || row.updated_at).getTime();
      const at = Number.isNaN(signed) ? new Date(row.updated_at).getTime() : signed;
      if (Date.now() - at > REVIEW_AGAIN_DAYS * 24 * 60 * 60 * 1000) old.push(page.name);
    }
  }

  const item = (id: string, label: string, list: string[], status: "warn" | "bad", bad: string, good: string): HealthItem => ({
    id,
    group: "medical",
    label,
    status: list.length ? status : "ok",
    detail: list.length ? `${list.length} of ${pages.length} pages ${bad}` : good,
    list,
    tab: "clinicalReview",
  });
  return [
    item("changed", "Changed since you signed", changed, "bad", "changed after sign-off and show as draft again.", "No signed page has changed."),
    item("unsigned", "Waiting for your sign-off", unsigned, "warn", "are not signed.", "Every page is signed."),
    item("old", "Due for another look", old, "warn", "were signed more than a year ago.", "No signature is more than a year old."),
  ];
}

/** Things only a person can look at. Listed so that their absence is not read as a pass. */
function notChecked(): HealthItem[] {
  const ref = process.env.NEXT_PUBLIC_SUPABASE_URL?.match(/^https:\/\/([a-z0-9]+)\./)?.[1];
  const database = (page: string, label: string) =>
    ref ? { href: `https://supabase.com/dashboard/project/${ref}/${page}`, label } : undefined;
  return [
    { id: "test-forms", group: "enquiries", status: "unknown", label: "Forms filled in from start to finish", detail: "Not test-filled, because each test would email the clinic." },
    { id: "backups", group: "security", status: "unknown", label: "Database backups", detail: "The website cannot see whether a copy of the database is being kept.", link: database("database/backups/scheduled", "Look in Supabase") },
    { id: "packages", group: "security", status: "unknown", label: "Software security updates", detail: "The website cannot scan itself. Hostinger emails you when it finds problems.", link: { href: "https://hpanel.hostinger.com/", label: "Open Hostinger" } },
    { id: "database-advice", group: "security", status: "unknown", label: "Database security warnings", detail: "The website cannot read them.", link: database("advisors/security", "Look in Supabase") },
    { id: "visitors", group: "google", status: "unknown", label: "Visitors from Google", detail: "The website has no access to your Google figures.", link: { href: "https://analytics.google.com/", label: "Open Google Analytics" } },
    { id: "search-console", group: "google", status: "unknown", label: "Problems Google has reported", detail: "The website has no access to Search Console.", link: { href: "https://search.google.com/search-console", label: "Open Search Console" } },
  ];
}

export async function runHealthChecks(): Promise<HealthReport> {
  const host = new URL(SITE_URL).hostname;
  const signIn: HealthItem = {
    id: "second-step",
    group: "security",
    label: "Second step at staff sign-in",
    ...(process.env.REQUIRE_ADMIN_MFA?.toLowerCase() === "true"
      ? { status: "ok" as const, detail: "A code is asked for as well as the password." }
      : { status: "warn" as const, detail: "Staff sign-in does not require a code as well as the password." }),
  };
  const results = await Promise.all([
    guard("working", "site", "Website", () => checkPublicSite(SITE_URL)),
    guard("enquiries", "email-service", "Sending email", checkEmail),
    guard("enquiries", "newsletters", "Scheduled newsletters", checkNewsletters),
    guard("renewals", "domain", "Web address", () => checkDomain(host)),
    checkSecureConnection(host),
    checkConnections(),
    guard("medical", "medical", "Page sign-off", checkMedicalPages),
  ]);
  const report: HealthReport = { checkedAt: new Date().toISOString(), items: [...results.flat(), signIn, ...notChecked()] };
  await setStoreValue(REPORT_KEY, report);
  return report;
}
