import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user || !canManageContests(user.role)) return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  const { id } = await params;
  const assignment = await prisma.weeklyAssignment.findUnique({ where: { id }, include: { track: { select: { createdById: true } } } });
  if (!assignment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const allowed = user.role === "ADMIN" || assignment.createdById === user.id || assignment.track.createdById === user.id;
  if (!allowed) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json().catch(() => null) as { problemId?: string; order?: number; required?: boolean; note?: string } | null;
  const problemId = String(body?.problemId || "");
  if (!problemId) return NextResponse.json({ error: "problemId là bắt buộc" }, { status: 400 });
  const problem = await prisma.problem.findUnique({ where: { id: problemId }, select: { id: true } });
  if (!problem) return NextResponse.json({ error: "Problem not found" }, { status: 404 });
  const existing = await prisma.assignmentProblem.findUnique({ where: { assignmentId_problemId: { assignmentId: id, problemId } } });
  if (existing) return NextResponse.json({ error: "Problem đã có trong assignment" }, { status: 409 });
  const created = await prisma.assignmentProblem.create({
    data: {
      assignmentId: id,
      problemId,
      order: typeof body?.order === "number" ? body.order : 0,
      required: body?.required !== false,
      note: String(body?.note || "").trim(),
    },
    include: { problem: { select: { id: true, slug: true, title: true, difficulty: true } } },
  });
  return NextResponse.json({ item: created });
}
