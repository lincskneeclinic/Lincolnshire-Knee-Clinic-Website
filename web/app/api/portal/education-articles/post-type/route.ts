import { NextResponse } from "next/server";
import { isPostType } from "@/lib/postTypes";
import { setPostType } from "@/lib/postTypeStore";
import { isArticleSlug } from "@/lib/readerStore";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (typeof body?.slug !== "string" || !isPostType(body.type) || !(await isArticleSlug(body.slug))) {
    return NextResponse.json({ success: false, error: "Unknown article or post type." }, { status: 400 });
  }

  try {
    await setPostType(body.slug, body.type);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error saving a post type:", error);
    return NextResponse.json({ success: false, error: "Could not save the post type." }, { status: 500 });
  }
}
