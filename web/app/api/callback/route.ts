import { NextResponse } from "next/server";
import { sendCallbackRequestEmail } from "@/lib/graphMail";
import { saveEnquiry } from "@/lib/enquiries";
import { callbackClinics, callbackFunding, isValidPhone } from "@/lib/callback";

// Light in-memory throttle (per server instance): 5 requests per IP per 10 minutes.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const fail = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Honeypot: bots fill the hidden field; pretend success and send nothing.
    if (clean(body.website, 200)) return NextResponse.json({ success: true });

    const name = clean(body.name, 120);
    const phone = clean(body.phone, 40);
    const clinic = clean(body.clinic, 120);
    const funding = clean(body.funding, 60);

    if (!name) return fail("Please enter your name.", 400);
    if (!isValidPhone(phone)) return fail("Please enter a full phone number, including the area code.", 400);
    if (!callbackClinics.includes(clinic)) return fail("Please choose a clinic.", 400);
    if (!callbackFunding.includes(funding)) return fail("Please choose how you are paying.", 400);

    const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    if (tooMany(ip)) return fail("Too many requests. Please try again shortly, or call the clinic.", 429);

    const result = await sendCallbackRequestEmail({ name, phone, clinic, funding });
    if (!result.success) {
      console.error("Call-back request email failed:", result.error);
      return fail("We couldn't send your request just now. Please call the clinic instead.", 502);
    }

    await saveEnquiry({ kind: "callback", name, phone, clinic, funding });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Call-back request error:", error);
    return fail("Something went wrong. Please call the clinic instead.", 500);
  }
}
