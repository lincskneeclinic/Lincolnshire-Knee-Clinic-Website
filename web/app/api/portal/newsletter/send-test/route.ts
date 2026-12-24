import { NextResponse } from "next/server";
import { sendNewsletterTest } from "@/lib/newsletterDistribution";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { editionId } = await request.json();
    if (typeof editionId !== "string" || !editionId.trim()) {
      return NextResponse.json({ success: false, error: "Missing or invalid 'editionId' in request body." }, { status: 400 });
    }

    // The recipient always comes from the login session, never from the
    // request, so this route can't be used to email anyone else.
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ success: false, error: "Please log in again to send a test email." }, { status: 401 });
    }

    const result = await sendNewsletterTest(editionId.trim(), user.email);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error || "Failed to send the test email." }, { status: 400 });
    }

    return NextResponse.json({ success: true, sentTo: user.email });
  } catch (error) {
    console.error("Error in POST /api/portal/newsletter/send-test:", error);
    return NextResponse.json({ success: false, error: "Failed to send the test email." }, { status: 500 });
  }
}
