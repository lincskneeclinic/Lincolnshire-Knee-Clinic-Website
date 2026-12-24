import { NextResponse } from "next/server";
import { cancelNewsletterSchedule, scheduleNewsletter } from "@/lib/newsletterSchedule";
import { createClient } from "@/lib/supabase/server";

/** Schedules a draft for `sendAt`, or cancels its schedule when `sendAt` is null. */
export async function POST(request: Request) {
  try {
    const { editionId, sendAt } = await request.json();
    if (typeof editionId !== "string" || !editionId.trim() || (sendAt !== null && typeof sendAt !== "string")) {
      return NextResponse.json({ success: false, error: "Choose a newsletter and a time." }, { status: 400 });
    }

    if (sendAt === null) {
      const result = await cancelNewsletterSchedule(editionId.trim());
      return result.success
        ? NextResponse.json({ success: true, edition: result.edition })
        : NextResponse.json({ success: false, error: result.error }, { status: result.status });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ success: false, error: "Please log in again to schedule this." }, { status: 401 });
    }

    const result = await scheduleNewsletter(editionId.trim(), sendAt, user.email);
    return result.success
      ? NextResponse.json({ success: true, edition: result.edition })
      : NextResponse.json({ success: false, error: result.error }, { status: result.status });
  } catch (error) {
    console.error("Error in POST /api/portal/newsletter/schedule:", error);
    return NextResponse.json({ success: false, error: "The schedule was not changed. Please try again." }, { status: 500 });
  }
}
