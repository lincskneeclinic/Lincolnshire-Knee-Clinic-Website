import { NextResponse } from "next/server";
import { getStoreValue } from "@/lib/dataStore";

// This route is public. Stored topics can carry excerpts of patients' enquiries
// (latestQueries), and topics made from poll suggestions use the patient's own
// words as their label, so only named fields of clinic-defined topics go out.
export async function GET() {
  const topics = await getStoreValue<any[]>("dynamic-topics", []);
  const sorted = topics
    .filter((topic) => !String(topic.id).startsWith("poll-suggestion-"))
    .sort((a, b) => (b.enquiryCount || 0) - (a.enquiryCount || 0))
    .slice(0, 8)
    .map(({ id, label, category }) => ({ id, label, category }));
  return NextResponse.json({
    success: true,
    count: sorted.length,
    topics: sorted,
  });
}
