import { NextResponse } from "next/server";
import { deleteMedicoLegalContact, listMedicoLegalContacts, stopMedicoLegalNews } from "@/lib/medicoLegalContacts";

// Staff only: proxy.ts asks for an admin sign-in on everything under /api/portal/settings.
export const dynamic = "force-dynamic";

const failed = (error: unknown) => {
  console.error("Medico-legal contacts error:", error);
  return NextResponse.json({ success: false }, { status: 500 });
};

export async function GET() {
  try {
    return NextResponse.json({ success: true, contacts: await listMedicoLegalContacts() });
  } catch (error) {
    return failed(error);
  }
}

export async function POST(request: Request) {
  try {
    const { action, email } = await request.json();
    if (typeof email !== "string" || !email) return NextResponse.json({ success: false }, { status: 400 });
    if (action === "delete") await deleteMedicoLegalContact(email);
    else if (action === "stop-news") await stopMedicoLegalNews(email);
    else return NextResponse.json({ success: false }, { status: 400 });
    return NextResponse.json({ success: true, contacts: await listMedicoLegalContacts() });
  } catch (error) {
    return failed(error);
  }
}
