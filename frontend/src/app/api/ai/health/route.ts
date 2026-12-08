import { connection, NextResponse } from "next/server";
import { isAiEnabled } from "@/lib/ai/config";

export async function GET() {
  await connection();
  return NextResponse.json({ enabled: isAiEnabled() });
}
