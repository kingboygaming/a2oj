import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const body = await req.json().catch(() => null) as {
    trackId?: string; title?: string; weekNumber?: number | null; startsAt?: string | null; endsAt?: string | null; published?: boolean; contestId?: string | null;
  } | null;
  const trackId = String(body?.trackId || "");
  const title = String(body?.title || "").trim();
  if (!trackId || !title) return NextResponse.json({ error: "trackId và title là bắt buộc" }, { status: 400 });
  const track = await prisma.studyTrack.findUnique({ where: { id: trackId } });
  if (!track) return NextResponse.json({ error: "Track not found" }, { status: 404 });
  if (user.role !== "ADMIN" && track.createdById !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const contestId = body?.contestId ? String(body.contestId) : null;
  if (contestId) {
    const contest = await prisma.contest.findUnique({ where: { id: contestId }, select: { id: true } });
    if (!contest) return NextResponse.json({ error: "Contest not found" }, { status: 400 });
  }
  const assignment = await prisma.weeklyAssignment.create({
    data: {
      trackId,
      title,
      weekNumber: typeof body?.weekNumber === "number" ? body.weekNumber : null,
      startsAt: body?.startsAt ? new Date(body.startsAt) : null,
      endsAt: body?.endsAt ? new Date(body.endsAt) : null,
      published: !!body?.published,
      createdById: user.id,
      contestId,
    },
  });
  return NextResponse.json({ assignment });
}
