import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json(sameOriginError(), { status: 403 });
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
