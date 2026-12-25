import { NextResponse } from "next/server";
import { blogArticles } from "@/data/articles";
import { isReadingReport } from "@/lib/articleReading";
import { recordReading } from "@/lib/articleReadingStore";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const report: unknown = await request.json().catch(() => null);
  if (!Object.hasOwn(blogArticles, slug) || !isReadingReport(report)) {
    return NextResponse.json({ success: false, error: "Invalid reading report." }, { status: 400 });
  }

  try {
    await recordReading(slug, report);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error recording article reading:", error);
    return NextResponse.json({ success: false, error: "Internal server error." }, { status: 500 });
  }
}
