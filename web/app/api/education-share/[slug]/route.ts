import { NextResponse } from "next/server";
import { isArticleSlug, recordShare } from "@/lib/readerStore";
import { isShareChannel } from "@/lib/shares";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const channel: unknown = (await request.json().catch(() => null))?.channel;
  if (!isShareChannel(channel) || !(await isArticleSlug(slug))) {
    return NextResponse.json({ success: false, error: "Invalid share." }, { status: 400 });
  }

  try {
    await recordShare(slug, channel);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error recording a share:", error);
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}
