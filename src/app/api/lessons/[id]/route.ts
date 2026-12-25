import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { patchLessonRequestSchema } from "@/lib/lesson/schemas";
import {
  checkRateLimit,
  getDraftWithHiddenCount,
  isSameOrigin,
  normalizeHiddenTests,
  readDraftContent,
  replaceHiddenTests,
  serializeDraft,
} from "@/lib/lesson/service";
import { getSandboxMode } from "@/lib/lesson/validator";
import type { ValidationReport } from "@/lib/lesson/types";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

function canAccessDraft(role: string, authorId: string, userId: string): boolean {
  return authorId === userId || role === "TEACHER" || role === "ADMIN";
}

export async function GET(request: Request, context: Context) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để xem bài học.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  const rate = checkRateLimit(`lesson-get:${user.id}`, 60);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Quá nhiều yêu cầu. Hãy đợi một phút.", code: "RATE_LIMITED" }, { status: 429 });
  }
  const { id } = await context.params;
  const draft = await getDraftWithHiddenCount(id);
  if (!draft || !canAccessDraft(user.role, draft.authorId, user.id)) {
    return NextResponse.json({ error: "Không tìm thấy bài học hoặc bạn không có quyền truy cập.", code: "FORBIDDEN" }, { status: 403 });
  }
  return NextResponse.json(serializeDraft(draft, draft._count.hiddenTests));
}

export async function PATCH(request: Request, context: Context) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu chỉnh sửa phải đến từ cùng địa chỉ A2OJ.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để chỉnh sửa bài học.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  const rate = checkRateLimit(`lesson-patch:${user.id}`, 30);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Quá nhiều yêu cầu chỉnh sửa. Hãy đợi một phút.", code: "RATE_LIMITED" }, { status: 429 });
  }
  const { id } = await context.params;
  const existing = await prisma.lessonDraft.findUnique({ where: { id } });
  if (!existing || !canAccessDraft(user.role, existing.authorId, user.id)) {
    return NextResponse.json({ error: "Không tìm thấy bài học hoặc bạn không có quyền chỉnh sửa.", code: "FORBIDDEN" }, { status: 403 });
  }

  const json: unknown = await request.json().catch(() => null);
  const parsed = patchLessonRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu chỉnh sửa không hợp lệ.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }
  const data = parsed.data;
  const nextContent = data.content
    ? { ...data.content, ...(data.sampleTests ? { sampleTests: data.sampleTests } : {}) }
    : data.sampleTests !== undefined
      ? { ...readDraftContent(existing), sampleTests: data.sampleTests }
      : null;
  const nextHidden = data.hiddenTests !== undefined ? normalizeHiddenTests(data.hiddenTests) : null;

  const report: ValidationReport = {
    status: "UNVERIFIED",
    reason: "MANUAL_EDIT",
    checks: [],
    checkedAt: new Date().toISOString(),
    sandboxMode: getSandboxMode(),
    editedAt: new Date().toISOString(),
  };

  const updated = await prisma.$transaction(async (tx) => {
    const draft = await tx.lessonDraft.update({
      where: { id },
      data: {
        ...(nextContent ? {
          content: JSON.stringify(nextContent),
          title: nextContent.title,
        } : {}),
        ...(data.language ? { language: data.language } : {}),
        ...(data.difficulty !== undefined ? { difficulty: data.difficulty } : {}),
        validationStatus: "UNVERIFIED",
        validationReport: JSON.stringify(report),
      },
    });
    if (nextHidden) await replaceHiddenTests(tx, id, nextHidden);
    const hiddenTestCount = nextHidden
      ? nextHidden.length
      : await tx.lessonHiddenTest.count({ where: { draftId: id } });
    return { draft, hiddenTestCount };
  });

  return NextResponse.json(serializeDraft(updated.draft, updated.hiddenTestCount, report));
}
