import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { regenerateLessonSection } from "@/lib/lesson/generator";
import { LessonProviderError } from "@/lib/lesson/provider";
import { regenerateSectionRequestSchema } from "@/lib/lesson/schemas";
import { checkRateLimit, isSameOrigin, readDraftContent, replaceHiddenTests, serializeDraft } from "@/lib/lesson/service";
import { getSandboxMode } from "@/lib/lesson/validator";
import type { ValidationReport } from "@/lib/lesson/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu tạo lại phải đến từ cùng địa chỉ A2OJ.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để tạo lại nội dung.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  const rate = checkRateLimit(`lesson-regenerate:${user.id}`, 6);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Đã tạo lại quá nhiều lần. Hãy đợi một phút.", code: "RATE_LIMITED" }, { status: 429 });
  }
  const { id } = await context.params;
  const draft = await prisma.lessonDraft.findUnique({ where: { id } });
  const allowed = draft && (
    draft.authorId === user.id || user.role === "TEACHER" || user.role === "ADMIN"
  );
  if (!draft || !allowed) {
    return NextResponse.json({ error: "Không tìm thấy bài học hoặc bạn không có quyền chỉnh sửa.", code: "FORBIDDEN" }, { status: 403 });
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = regenerateSectionRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Phần cần tạo lại không hợp lệ.", code: "INVALID_REQUEST" }, { status: 400 });
  }
  const section = parsed.data.section;

  try {
    const result = await regenerateLessonSection({
      section,
      topic: draft.topic,
      language: draft.language,
      difficulty: draft.difficulty,
      mode: draft.mode,
      guidedNotes: "",
      generationMethod: draft.generationMethod,
      currentContent: readDraftContent(draft),
    });
    const now = new Date().toISOString();
    const report: ValidationReport = {
      status: "UNVERIFIED",
      reason: "REGENERATED_SECTION",
      checks: [],
      checkedAt: now,
      sandboxMode: getSandboxMode(),
      regeneratedSection: section,
      regeneratedAt: now,
    };

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.lessonDraft.update({
        where: { id },
        data: {
          content: JSON.stringify(result.content),
          title: result.content.title,
          difficulty: result.content.difficulty ?? draft.difficulty,
          validationStatus: "UNVERIFIED",
          validationReport: JSON.stringify(report),
        },
      });
      if (result.hiddenTests) await replaceHiddenTests(tx, id, result.hiddenTests);
      const hiddenTestCount = result.hiddenTests
        ? result.hiddenTests.length
        : await tx.lessonHiddenTest.count({ where: { draftId: id } });
      return { next, hiddenTestCount };
    });

    return NextResponse.json(serializeDraft(updated.next, updated.hiddenTestCount, report));
  } catch (error) {
    if (error instanceof LessonProviderError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Không thể tạo lại phần này lúc này.", code: "REGENERATION_FAILED" },
      { status: 500 },
    );
  }
}
