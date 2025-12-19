import { NextResponse } from "next/server";
import { calculateSpringRate } from "@/lib/springMath";

export async function POST(req: Request) {
  const body = await req.json();
  const rate = calculateSpringRate(
    body.wireDiameter,
    body.meanDiameter,
    body.coils
  );

  return NextResponse.json({ springRate: rate });
}
