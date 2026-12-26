// Staff only: proxy.ts requires an admin session for /api/portal/social-only*.
import { NextResponse } from "next/server";
import { keepPhoto, photosConfigured, photoSearchWords, suggestPhotos } from "@/lib/stockPhotos";

export const maxDuration = 60;

export async function GET(request: Request) {
  if (!photosConfigured()) return NextResponse.json({ success: true, connected: false, photos: [] });
  try {
    const params = new URL(request.url).searchParams;
    const words =
      params.get("words")?.slice(0, 100) ||
      (await photoSearchWords((params.get("description") || "").slice(0, 500), (params.get("topic") || "").slice(0, 200)));
    return NextResponse.json({ success: true, connected: true, words, photos: await suggestPhotos(words) });
  } catch (error: any) {
    console.error("Error in GET /api/portal/social-only/photos:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 502 });
  }
}

export async function POST(request: Request) {
  try {
    const { id } = await request.json();
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ success: false, error: "Choose a photo." }, { status: 400 });
    }
    return NextResponse.json({ success: true, url: await keepPhoto(id) });
  } catch (error: any) {
    console.error("Error in POST /api/portal/social-only/photos:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 502 });
  }
}
