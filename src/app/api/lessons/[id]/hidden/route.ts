import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit } from "@/lib/lesson/service";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để xem hidden test.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  const rate = checkRateLimit(`lesson-hidden:${user.id}`, 30);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Quá nhiều yêu cầu. Hãy đợi một phút.", code: "RATE_LIMITED" }, { status: 429 });
  }
  const { id } = await context.params;
  const draft = await prisma.lessonDraft.findUnique({
    where: { id },
    select: { authorId: true },
  });
  const allowed = draft && (
    draft.authorId === user.id || user.role === "TEACHER" || user.role === "ADMIN"
  );
  if (!allowed) {
    return NextResponse.json(
      { error: "Không tìm thấy bài học hoặc bạn không có quyền xem hidden test.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }
  const hiddenTests = await prisma.lessonHiddenTest.findMany({
    where: { draftId: id },
    orderBy: { order: "asc" },
    select: { id: true, input: true, output: true, kind: true, points: true, order: true },
  });
  return NextResponse.json({ hiddenTests });
}
