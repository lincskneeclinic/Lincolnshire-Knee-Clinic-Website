import { NextResponse } from "next/server";
import { deleteReaderIdea, readReaderIdeas } from "@/lib/readerStore";

export async function GET() {
  return NextResponse.json({ success: true, ideas: await readReaderIdeas() });
}

export async function DELETE(request: Request) {
  const id: unknown = (await request.json().catch(() => null))?.id;
  if (typeof id !== "string") {
    return NextResponse.json({ success: false, error: "Which suggestion?" }, { status: 400 });
  }
  await deleteReaderIdea(id);
  return NextResponse.json({ success: true });
}
