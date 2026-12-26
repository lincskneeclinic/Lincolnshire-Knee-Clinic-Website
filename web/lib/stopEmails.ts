// Server-only: stops all marketing email to one address. Used by the unsubscribe
// page and by the staff Subscribers screen. The contact record is kept.
import fs from "fs";
import path from "path";
import { isSupabaseConfigured, unsubscribeContactInSupabase } from "@/lib/supabase";
import { isBrevoConfigured, unsubscribeContactInBrevo } from "@/lib/brevo";
import { cancelWelcomeSeries } from "@/lib/welcomeSeries";

const NEWSLETTER_DB_PATH = path.join(process.cwd(), "data", "newsletter-subscribers.json");

function readSubscribers(): any[] {
  try {
    if (!fs.existsSync(NEWSLETTER_DB_PATH)) return [];
    const content = fs.readFileSync(NEWSLETTER_DB_PATH, "utf8");
    return JSON.parse(content || "[]");
  } catch {
    return [];
  }
}

function writeSubscribers(subscribers: any[]): boolean {
  try {
    const dir = path.dirname(NEWSLETTER_DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(NEWSLETTER_DB_PATH, JSON.stringify(subscribers, null, 2), "utf8");
    return true;
  } catch {
    return false;
  }
}

/** Says which services took the change. `cleanEmail` is trimmed and lower case. */
export async function stopEmails(cleanEmail: string): Promise<{ supabase: boolean; brevo: boolean }> {
  const supabase = isSupabaseConfigured() ? await unsubscribeContactInSupabase(cleanEmail) : false;
  const brevo = isBrevoConfigured() ? await unsubscribeContactInBrevo(cleanEmail) : false;

  // Fallback/local file
  const local = readSubscribers();
  const index = local.findIndex((sub: any) => sub.email && sub.email.toLowerCase() === cleanEmail);
  if (index >= 0) {
    local[index].marketingConsent = false;
    writeSubscribers(local);
  }

  // The welcome follow-ups are queued separately and would otherwise still go out
  await cancelWelcomeSeries(cleanEmail);

  return { supabase, brevo };
}
