import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  // Database functionality removed - storing in memory only
  return NextResponse.json({ success: true, data: body });
}
