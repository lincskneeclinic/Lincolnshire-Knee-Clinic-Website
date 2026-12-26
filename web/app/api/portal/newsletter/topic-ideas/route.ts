import { NextResponse } from "next/server";
import { NewsIdeasError } from "@/lib/newsIdeas";
import { suggestNewsletterTopics } from "@/lib/newsletterTopicIdeas";

export const maxDuration = 60;

// Admin-only — gated behind requireAdminSession via proxy.ts's isDashboardRoute allowlist.
export async function POST(request: Request) {
  try {
    const { subject } = await request.json();
    const topics = await suggestNewsletterTopics(typeof subject === "string" ? subject.trim().slice(0, 100) : "");
    return NextResponse.json({ success: true, topics });
  } catch (error) {
    console.error("Error suggesting newsletter topics:", error);
    const message = error instanceof NewsIdeasError ? error.message : "No topics this time. Please try again in a few minutes.";
    return NextResponse.json({ success: false, message }, { status: 502 });
  }
}
