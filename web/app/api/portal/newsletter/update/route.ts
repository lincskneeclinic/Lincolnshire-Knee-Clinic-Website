import { NextResponse } from "next/server";
import { updateNewsletterDraft } from "@/lib/newsletterDistribution";

const FAILURES = {
  not_found: { status: 404, error: "Newsletter draft not found." },
  already_sent: { status: 409, error: "This newsletter has already been sent, so it can't be edited." },
  scheduled: { status: 409, error: "This newsletter is scheduled. Cancel the schedule to edit it." },
  save_failed: { status: 500, error: "Your changes were not saved. Please try again." },
} as const;

export async function POST(request: Request) {
  try {
    const { editionId, subject, bodyMarkdown } = await request.json();

    if (typeof editionId !== "string" || !editionId.trim()) {
      return NextResponse.json({ success: false, error: "Missing or invalid 'editionId' in request body." }, { status: 400 });
    }
    if (typeof subject !== "string" || !subject.trim() || typeof bodyMarkdown !== "string" || !bodyMarkdown.trim()) {
      return NextResponse.json({ success: false, error: "The newsletter needs a subject and some text." }, { status: 400 });
    }

    const result = await updateNewsletterDraft(editionId.trim(), subject.trim(), bodyMarkdown);
    if (!result.success) {
      const { status, error } = FAILURES[result.reason];
      return NextResponse.json({ success: false, error }, { status });
    }

    return NextResponse.json({ success: true, edition: result.edition });
  } catch (error) {
    console.error("Error in POST /api/portal/newsletter/update:", error);
    return NextResponse.json({ success: false, error: "Your changes were not saved. Please try again." }, { status: 500 });
  }
}
