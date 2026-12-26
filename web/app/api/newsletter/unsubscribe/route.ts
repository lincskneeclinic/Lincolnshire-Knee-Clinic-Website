import { NextResponse } from "next/server";
import { stopEmails } from "@/lib/stopEmails";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== "string" || !email.trim()) {
      return NextResponse.json(
        { success: false, message: "Email address is required." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const { supabase: unsubscribedInSupabase, brevo: unsubscribedInBrevo } = await stopEmails(cleanEmail);

    return NextResponse.json({
      success: true,
      message: "You have been successfully unsubscribed from Lincolnshire Knee Clinic newsletter updates.",
      supabaseUnsubscribed: unsubscribedInSupabase,
      brevoUnsubscribed: unsubscribedInBrevo,
    });
  } catch (error) {
    console.error("Error processing unsubscribe request:", error);
    return NextResponse.json(
      { success: false, message: "An error occurred while processing your request." },
      { status: 500 }
    );
  }
}
