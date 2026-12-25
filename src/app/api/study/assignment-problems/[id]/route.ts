import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(_req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const { id } = await params;
  const item = await prisma.assignmentProblem.findUnique({ where: { id }, include: { assignment: { include: { track: { select: { createdById: true } } } } } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const allowed = user.role === "ADMIN" || item.assignment.createdById === user.id || item.assignment.track.createdById === user.id;
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await prisma.assignmentProblem.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
