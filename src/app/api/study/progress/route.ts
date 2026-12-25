import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageContests, getCurrentUser } from "@/lib/auth";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null) as { assignmentProblemId?: string; completed?: boolean; userId?: string } | null;
  const assignmentProblemId = String(body?.assignmentProblemId || "");
  if (!assignmentProblemId) return NextResponse.json({ error: "assignmentProblemId là bắt buộc" }, { status: 400 });

  // Policy (Stage 4): no class/cohort scope exists, so only self-progress mutation is allowed.
  // This prevents teacher/admin from impersonating or mutating arbitrary student progress.
  const targetUserId = body?.userId ? String(body.userId) : user.id;
  if (targetUserId !== user.id) {
    return NextResponse.json({ error: "Chỉ được cập nhật tiến độ của chính bạn." }, { status: 403 });
  }

  const item = await prisma.assignmentProblem.findUnique({ where: { id: assignmentProblemId }, select: { id: true } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const completed = body?.completed !== false;
  if (completed) {
    const progress = await prisma.studentProgress.upsert({
      where: { userId_assignmentProblemId: { userId: targetUserId, assignmentProblemId } },
      update: { status: "DONE", source: "MANUAL", completedAt: new Date() },
      create: { userId: targetUserId, assignmentProblemId, status: "DONE", source: "MANUAL", completedAt: new Date() },
    });
    return NextResponse.json({ progress, completed: true });
  }

  await prisma.studentProgress.deleteMany({ where: { userId: targetUserId, assignmentProblemId } });
  return NextResponse.json({ ok: true, completed: false });
}
