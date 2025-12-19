import { NextResponse } from "next/server";
import { calculatePrice } from "@/lib/pricing";

export async function POST(req: Request) {
  const body = await req.json();
  return NextResponse.json({
    price: calculatePrice(body.wireDiameter, body.coils),
  });
}
