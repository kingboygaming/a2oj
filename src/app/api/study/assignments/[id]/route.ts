import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

async function canEditAssignment(userId: string, role: string, assignmentId: string) {
  const assignment = await prisma.weeklyAssignment.findUnique({ where: { id: assignmentId }, include: { track: { select: { createdById: true } } } });
  if (!assignment) return { assignment: null, allowed: false };
  const allowed = role === "ADMIN" || assignment.createdById === userId || assignment.track.createdById === userId;
  return { assignment, allowed };
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const { id } = await params;
  const { assignment, allowed } = await canEditAssignment(user.id, user.role, id);
  if (!assignment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  const data: Record<string, unknown> = {};
  if (typeof body?.title === "string") data.title = body.title.trim();
  if (typeof body?.weekNumber === "number" || body?.weekNumber === null) data.weekNumber = body?.weekNumber ?? null;
  if (typeof body?.published === "boolean") data.published = body.published;
  if (typeof body?.startsAt === "string" || body?.startsAt === null) data.startsAt = body?.startsAt ? new Date(String(body.startsAt)) : null;
  if (typeof body?.endsAt === "string" || body?.endsAt === null) data.endsAt = body?.endsAt ? new Date(String(body.endsAt)) : null;
  if (typeof body?.contestId === "string" || body?.contestId === null) {
    const contestId = body?.contestId ? String(body.contestId) : null;
    if (contestId) {
      const contest = await prisma.contest.findUnique({ where: { id: contestId }, select: { id: true } });
      if (!contest) return NextResponse.json({ error: "Contest not found" }, { status: 400 });
    }
    data.contestId = contestId;
  }
  const updated = await prisma.weeklyAssignment.update({ where: { id }, data });
  return NextResponse.json({ assignment: updated });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const { id } = await params;
  const { assignment, allowed } = await canEditAssignment(user.id, user.role, id);
  if (!assignment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await prisma.weeklyAssignment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
