import { NextResponse } from "next/server";
import { getPipelineRunDetail } from "@/lib/contentPipeline";
import { suggestNoteOptions } from "@/lib/blogWriterAgent";

export const maxDuration = 60;

// Offers wordings for one review note. Nothing is saved here.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ runId: string }> }
) {
  try {
    const { runId } = await params;
    const { isArticle, note, paragraph } = (await request.json()) as {
      isArticle?: boolean;
      note?: string;
      paragraph?: string;
    };

    if (!note?.trim() && !paragraph?.trim()) {
      return NextResponse.json({ success: false, error: "There is no text to suggest wording for." }, { status: 400 });
    }

    const { run } = await getPipelineRunDetail(runId);
    if (!run) {
      return NextResponse.json({ success: false, error: "Run not found." }, { status: 404 });
    }

    const draft = run.blog_drafts?.[0];
    const documentTitle = (isArticle ? draft?.article_title : draft?.title) || run.topic;
    const options = await suggestNoteOptions(run.topic, documentTitle, note || "", paragraph || "");

    return NextResponse.json({ success: true, options });
  } catch (error: any) {
    console.error("Error in POST /api/portal/content-pipeline/runs/:runId/resolve-flag:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to suggest wording" },
      { status: 500 }
    );
  }
}
