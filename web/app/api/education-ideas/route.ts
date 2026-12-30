import { NextResponse } from "next/server";
import { addReaderIdea, isArticleSlug, MAX_IDEA_LENGTH } from "@/lib/readerStore";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, MAX_IDEA_LENGTH) : "";
  const slug = typeof body?.slug === "string" ? body.slug : "";

  // "website" is a field people can't see, so only automated form fillers use it
  if (body?.website) return NextResponse.json({ success: true });
  if (!text || !(await isArticleSlug(slug))) {
    return NextResponse.json({ success: false, error: "Please write your suggestion first." }, { status: 400 });
  }

  try {
    if (!(await addReaderIdea(slug, text))) {
      return NextResponse.json({ success: false, error: "Too many suggestions today. Please try tomorrow." }, { status: 429 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving a reader suggestion:", error);
    return NextResponse.json({ success: false, error: "Sorry, that did not send. Please try again." }, { status: 500 });
  }
}
