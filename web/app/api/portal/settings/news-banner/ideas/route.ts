import { NextResponse } from "next/server";
import { readNewsBanner } from "@/lib/newsBannerStore";
import { NewsIdeasError, suggestNewsIdeas } from "@/lib/newsIdeas";
import { listNewsPages } from "@/lib/newsPages";

export const maxDuration = 60;

// Admin-only — gated behind requireAdminSession via proxy.ts's isDashboardRoute allowlist.
export async function POST(request: Request) {
  try {
    const { topic } = await request.json();
    const [settings, groups] = await Promise.all([readNewsBanner(), listNewsPages()]);
    const ideas = await suggestNewsIdeas(
      typeof topic === "string" ? topic.trim().slice(0, 100) : "",
      groups.flatMap((group) => group.pages),
      settings.items.map((item) => item.title)
    );
    return NextResponse.json({ success: true, ideas });
  } catch (error) {
    console.error("Error suggesting news banner ideas:", error);
    const message = error instanceof NewsIdeasError ? error.message : "No ideas this time. Please try again in a few minutes.";
    return NextResponse.json({ success: false, message }, { status: 502 });
  }
}
