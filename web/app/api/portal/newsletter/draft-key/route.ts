import { NextResponse } from "next/server";
import { createDraftKey, getDraftKeyStatus, removeDraftKey } from "@/lib/newsletterDraftKey";

export const dynamic = "force-dynamic";

const failed = (error: unknown) => {
  console.error("Error in /api/portal/newsletter/draft-key:", error);
  return NextResponse.json({ success: false, error: "That did not work. Please try again." }, { status: 500 });
};

export async function GET() {
  try {
    return NextResponse.json({ success: true, ...(await getDraftKeyStatus()) });
  } catch (error) {
    return failed(error);
  }
}

export async function POST() {
  try {
    return NextResponse.json({ success: true, key: await createDraftKey() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return failed(error);
  }
}

export async function DELETE() {
  try {
    if (!(await removeDraftKey())) throw new Error("not saved");
    return NextResponse.json({ success: true });
  } catch (error) {
    return failed(error);
  }
}
