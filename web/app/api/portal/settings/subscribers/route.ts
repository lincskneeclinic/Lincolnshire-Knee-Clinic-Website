import { NextResponse } from "next/server";
import { stopEmails } from "@/lib/stopEmails";
import { isSupabaseConfigured } from "@/lib/supabase";
import { isBrevoConfigured } from "@/lib/brevo";

// Staff only: proxy.ts asks for an admin sign-in on everything under /api/portal/settings.
export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    if (typeof email !== "string" || !email.trim()) return NextResponse.json({ success: false }, { status: 400 });

    const result = await stopEmails(email.trim().toLowerCase());
    // Newsletters are addressed from the website's list, so that change must have been saved
    if (isSupabaseConfigured() && !result.supabase) return NextResponse.json({ success: false }, { status: 502 });

    return NextResponse.json({ success: true, brevoUpdated: !isBrevoConfigured() || result.brevo });
  } catch (error) {
    console.error("Stop subscriber emails error:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
