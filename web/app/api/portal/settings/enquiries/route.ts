import { NextResponse } from "next/server";
import { deleteEnquiry, listEnquiries, setEnquiryStatus } from "@/lib/enquiries";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/enquiryTypes";

// Staff only: proxy.ts asks for an admin sign-in on everything under /api/portal/settings.
export const dynamic = "force-dynamic";

const failed = (error: unknown) => {
  console.error("Enquiries error:", error);
  return NextResponse.json({ success: false }, { status: 500 });
};

export async function GET() {
  try {
    return NextResponse.json({ success: true, enquiries: await listEnquiries() });
  } catch (error) {
    return failed(error);
  }
}

export async function POST(request: Request) {
  try {
    const { id, action, status } = await request.json();
    if (typeof id !== "string" || !id) return NextResponse.json({ success: false }, { status: 400 });
    if (action === "delete") await deleteEnquiry(id);
    else if (action === "status" && ENQUIRY_STATUSES.includes(status)) await setEnquiryStatus(id, status as EnquiryStatus);
    else return NextResponse.json({ success: false }, { status: 400 });
    return NextResponse.json({ success: true, enquiries: await listEnquiries() });
  } catch (error) {
    return failed(error);
  }
}
