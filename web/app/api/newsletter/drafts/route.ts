import crypto from "crypto";
import { NextResponse } from "next/server";
import { addNewsletterDraft, getNewsletterEditions, NewsletterEdition } from "@/lib/newsletterDistribution";
import { isValidDraftKey } from "@/lib/newsletterDraftKey";
import { convertNewsletterMarkdownToHtml, normalizeNewsletterMarkdown } from "@/lib/newsletterMarkdown";

const MAX_WAITING_DRAFTS = 10;
const MAX_BODY_LENGTH = 40_000;

const refuse = (error: string, status: number) => NextResponse.json({ success: false, error }, { status });

/** Drafts are shown as HTML in the portal, so no HTML or broken-out link may come in this way. */
function hasUnsafeMarkup(text: string): boolean {
  return /<[a-z!/?]/i.test(text) || /!\[[^\]]*"[^\]]*\]/.test(text) || /\]\((?!https:\/\/|\/)[^)]*\)|\]\([^)]*["'<>\s\\][^)]*\)/i.test(text);
}

/**
 * Places a finished draft in the Newsletter Creator, using the key made there.
 * It can only add drafts: nothing here reads, changes, sends or publishes.
 */
export async function POST(request: Request) {
  try {
    const key = request.headers.get("authorization")?.match(/^Bearer (\S+)$/)?.[1] ?? "";
    if (!(await isValidDraftKey(key))) return refuse("Not authorised.", 401);

    const { subject, topic, bodyMarkdown } = await request.json();
    if (typeof subject !== "string" || !subject.trim() || subject.length > 200) return refuse("A subject of up to 200 characters is needed.", 400);
    if (typeof bodyMarkdown !== "string" || !bodyMarkdown.trim() || bodyMarkdown.length > MAX_BODY_LENGTH) return refuse("The newsletter text is missing or too long.", 400);
    if (topic !== undefined && (typeof topic !== "string" || topic.length > 200)) return refuse("The topic is too long.", 400);
    if ([subject, topic ?? "", bodyMarkdown].some(hasUnsafeMarkup)) return refuse("The text can't contain HTML or unusual links.", 400);

    const waiting = (await getNewsletterEditions()).filter((e) => e.source === "claude" && e.status === "draft");
    if (waiting.length >= MAX_WAITING_DRAFTS) return refuse("There are already ten drafts waiting for review.", 429);

    const body = normalizeNewsletterMarkdown(bodyMarkdown).trim();
    const edition: NewsletterEdition = {
      id: `EDITION-${crypto.randomUUID()}`,
      subject: subject.trim(),
      topic: topic?.trim() || subject.trim(),
      bodyMarkdown: body,
      bodyHtml: convertNewsletterMarkdownToHtml(subject.trim(), body),
      includeResearch: false,
      researchBrief: null,
      status: "draft",
      created_at: new Date().toISOString(),
      source: "claude",
    };
    await addNewsletterDraft(edition);
    return NextResponse.json({ success: true, id: edition.id }, { status: 201 });
  } catch (error) {
    console.error("Error in POST /api/newsletter/drafts:", error);
    return refuse("The draft was not saved.", 500);
  }
}
