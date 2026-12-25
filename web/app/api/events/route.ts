import { NextResponse } from "next/server";
import { clinicLocations } from "@/data/clinics";
import { readNewsBanner } from "@/lib/newsBannerStore";
import { CLINIC_MOBILE, isSiteAction, type SiteAction } from "@/lib/siteActions";
import { recordSiteAction } from "@/lib/siteActionsStore";

/** Only known clinics and banner items are kept, so nothing else can be stored through this public address. */
async function knownDetail(action: SiteAction, detail: unknown): Promise<string | undefined> {
  if (typeof detail !== "string") return undefined;
  let known: string[] = [];
  if (action === "call_now") known = [CLINIC_MOBILE, ...clinicLocations.map((clinic) => clinic.id)];
  if (action === "banner_click") known = (await readNewsBanner()).items.map((item) => item.id);
  return known.includes(detail) ? detail : undefined;
}

export async function POST(request: Request) {
  try {
    const { eventType, detail } = await request.json();
    if (!isSiteAction(eventType)) {
      return NextResponse.json({ success: false, message: "Invalid eventType specified." }, { status: 400 });
    }

    await recordSiteAction(eventType, await knownDetail(eventType, detail));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error recording visitor action:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
