import { NextResponse } from "next/server";
import { performResearchProcess } from "@/lib/researchAgent";
import { writeNewsletterEdition } from "@/lib/newsletterWriterAgent";
import { addNewsletterDraft, NewsletterEdition } from "@/lib/newsletterDistribution";
import crypto from "crypto";
import { MAX_TICKED, type TickedTopic } from "@/lib/newsletterTopicGroups";

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

/** The topics ticked under Trending Topics, cut down to what the writer needs. */
function readTicked(value: unknown): TickedTopic[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_TICKED)
    .map((item) => ({
      topic: text(item?.topic, 160),
      why: text(item?.why, 300),
      sources: (Array.isArray(item?.sources) ? item.sources : [])
        .slice(0, 3)
        .map((s: Record<string, unknown>) => ({
          title: text(s?.title, 200),
          url: text(s?.url, 500),
          site: text(s?.site, 100),
          date: text(s?.date, 40),
        }))
        .filter((s: { url: string }) => s.url.startsWith("https://")),
    }))
    .filter((item) => item.topic);
}

export const maxDuration = 60; // Allow 60s for PubMed and Gemini AI synthesis

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { includeResearch } = body;
    const ticked = readTicked(body.ticked);
    // With ticked topics, the first one is the main story.
    const topic = ticked[0]?.topic ?? body.topic;

    if (!topic || typeof topic !== "string" || !topic.trim()) {
      return NextResponse.json(
        { success: false, error: "Missing or invalid 'topic' in request body." },
        { status: 400 }
      );
    }

    const cleanTopic = topic.trim();
    let researchBrief: any = undefined;

    if (includeResearch) {
      try {
        console.log(`[Newsletter API] Running PubMed research search for: "${cleanTopic}"`);
        researchBrief = await performResearchProcess(cleanTopic);
      } catch (err) {
        console.error("Failed to run PubMed research process for newsletter:", err);
      }
    }

    console.log(`[Newsletter API] Generating draft for topic: "${cleanTopic}"`);
    const generated = await writeNewsletterEdition(cleanTopic, researchBrief, ticked);

    const now = new Date().toISOString();
    const newEdition: NewsletterEdition = {
      id: `EDITION-${crypto.randomUUID()}`,
      subject: generated.subject,
      topic: cleanTopic,
      bodyMarkdown: generated.body_markdown,
      bodyHtml: generated.body_html,
      includeResearch: !!includeResearch,
      researchBrief: researchBrief || null,
      status: "draft",
      created_at: now,
    };

    await addNewsletterDraft(newEdition);

    return NextResponse.json({
      success: true,
      message: "Newsletter edition draft generated successfully.",
      edition: newEdition,
    });
  } catch (error: any) {
    console.error("Error in POST /api/portal/newsletter/generate:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate newsletter draft" },
      { status: 500 }
    );
  }
}
