import { NextResponse } from "next/server";
import { sendMedicoLegalEnquiryEmail } from "@/lib/graphMail";
import { saveMedicoLegalContact } from "@/lib/medicoLegalContacts";
import { emptyEnquiry, enquiryMaxLength, enquiryProblem, type MedicoLegalEnquiry } from "@/lib/medicoLegalEnquiry";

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

    const enquiry = Object.fromEntries(
      (Object.keys(emptyEnquiry) as (keyof MedicoLegalEnquiry)[]).map((key) => [key, clean(body[key], enquiryMaxLength[key])])
    ) as unknown as MedicoLegalEnquiry;

    const termsOnly = body.termsOnly === true;
    const problem = enquiryProblem(enquiry, termsOnly);
    if (problem) return fail(problem, 400);

    const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
    if (tooMany(ip)) return fail("Too many requests. Please try again shortly, or email us instead.", 429);

    const wantsNews = body.wantsNews === true;
    const result = await sendMedicoLegalEnquiryEmail(enquiry, wantsNews, termsOnly);
    if (!result.success) {
      console.error("Medico-legal enquiry email failed:", result.error);
      return fail("We couldn't send your enquiry just now. Please email us instead.", 502);
    }

    // The enquiry has arrived, so a problem here must not look like a failure to the solicitor
    await saveMedicoLegalContact(enquiry, wantsNews).catch((error) =>
      console.error("Medico-legal contact not saved:", error)
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Medico-legal enquiry error:", error);
    return fail("Something went wrong. Please email us instead.", 500);
  }
}
