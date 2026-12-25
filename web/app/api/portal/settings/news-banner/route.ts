import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { parseNewsBanner } from "@/lib/newsBanner";
import { readNewsBanner, saveNewsBanner } from "@/lib/newsBannerStore";
import { listNewsPages } from "@/lib/newsPages";

// Admin-only — gated behind requireAdminSession via proxy.ts's isDashboardRoute allowlist.

export async function GET() {
  try {
    const [settings, pageGroups] = await Promise.all([readNewsBanner(), listNewsPages()]);
    return NextResponse.json({ success: true, settings, pageGroups });
  } catch (error) {
    console.error("Error loading the news banner:", error);
    return NextResponse.json({ success: false, message: "The banner could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const parsed = parseNewsBanner(await request.json());
    if ("error" in parsed) return NextResponse.json({ success: false, message: parsed.error }, { status: 400 });

    if (!(await saveNewsBanner(parsed.settings))) {
      return NextResponse.json({ success: false, message: "Your changes were not saved. Please try again." }, { status: 500 });
    }
    revalidatePath("/");
    return NextResponse.json({ success: true, settings: parsed.settings });
  } catch (error) {
    console.error("Error saving the news banner:", error);
    return NextResponse.json({ success: false, message: "Your changes were not saved. Please try again." }, { status: 500 });
  }
}
