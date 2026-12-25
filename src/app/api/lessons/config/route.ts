import { NextResponse } from "next/server";
import { getLessonConfig } from "@/lib/lesson/service";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(getLessonConfig());
}
