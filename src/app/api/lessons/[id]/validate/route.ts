import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, isSameOrigin, readDraftContent } from "@/lib/lesson/service";
import { validateLessonDraft } from "@/lib/lesson/validator";
import type { HiddenTestKind } from "@/lib/lesson/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const VALIDATE_LIMIT_PER_MINUTE = 4;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu kiểm chứng phải đến từ cùng địa chỉ A2OJ.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để kiểm chứng bài học.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  const rate = checkRateLimit(`lesson-validate:${user.id}`, VALIDATE_LIMIT_PER_MINUTE);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Đã kiểm chứng quá nhiều lần trong một phút. Hãy đợi trước khi thử lại.",
        code: "RATE_LIMITED",
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      { status: 429 },
    );
  }
  const { id } = await context.params;
  const draft = await prisma.lessonDraft.findUnique({
    where: { id },
    include: {
      hiddenTests: {
        orderBy: { order: "asc" },
        select: { input: true, output: true, kind: true, points: true, order: true },
      },
    },
  });
  const allowed = draft && (
    draft.authorId === user.id || user.role === "TEACHER" || user.role === "ADMIN"
  );
  if (!draft || !allowed) {
    return NextResponse.json({ error: "Không tìm thấy bài học hoặc bạn không có quyền kiểm chứng.", code: "FORBIDDEN" }, { status: 403 });
  }

  const content = readDraftContent(draft);
  const result = await validateLessonDraft({
    content,
    hiddenTests: draft.hiddenTests.map((test) => ({
      input: test.input,
      output: test.output,
      kind: test.kind as HiddenTestKind,
      points: test.points,
      order: test.order,
    })),
  });

  await prisma.lessonDraft.update({
    where: { id },
    data: {
      validationStatus: result.status,
      validationReport: JSON.stringify(result.report),
    },
  });

  return NextResponse.json({
    ...result.report,
    validationStatus: result.status,
  });
}
