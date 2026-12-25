import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { canPublish, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publishLessonRequestSchema, parseValidationReport } from "@/lib/lesson/schemas";
import {
  assembleStatement,
  asValidationStatus,
  checkRateLimit,
  isSameOrigin,
  makeSlug,
  readDraftContent,
} from "@/lib/lesson/service";
import { getSandboxMode } from "@/lib/lesson/validator";
import type { ValidationReport } from "@/lib/lesson/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu xuất bản phải đến từ cùng địa chỉ A2OJ.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để xuất bản bài học.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  if (!canPublish(user.role)) {
    return NextResponse.json(
      { error: "Chỉ giáo viên hoặc quản trị viên mới được xuất bản bài học.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }
  const rate = checkRateLimit(`lesson-publish:${user.id}`, 6);
  if (!rate.allowed) {
    return NextResponse.json({ error: "Quá nhiều yêu cầu xuất bản. Hãy đợi một phút.", code: "RATE_LIMITED" }, { status: 429 });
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
  if (!draft) {
    return NextResponse.json({ error: "Không tìm thấy bài học.", code: "NOT_FOUND" }, { status: 404 });
  }
  if (draft.status === "PUBLISHED" && draft.problemId) {
    const existing = await prisma.problem.findUnique({
      where: { id: draft.problemId },
      select: { slug: true },
    });
    return NextResponse.json({
      problemId: draft.problemId,
      slug: existing?.slug ?? null,
      validationStatus: asValidationStatus(draft.validationStatus),
      published: true,
    });
  }

  const json: unknown = await request.json().catch(() => ({}));
  const parsed = publishLessonRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu xuất bản không hợp lệ.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  const content = readDraftContent(draft);
  const validationStatus = asValidationStatus(draft.validationStatus);

  if (content.sampleTests.length < 1) {
    return NextResponse.json({ error: "Cần ít nhất một sample test trước khi xuất bản.", code: "NO_SAMPLES" }, { status: 422 });
  }
  if (draft.hiddenTests.length < 1) {
    return NextResponse.json({ error: "Cần ít nhất một hidden test trước khi xuất bản.", code: "NO_HIDDEN_TESTS" }, { status: 422 });
  }
  if (validationStatus === "FAILED") {
    return NextResponse.json(
      { error: "Bài học chưa đạt kiểm chứng (FAILED), không thể xuất bản.", code: "VALIDATION_FAILED" },
      { status: 422 },
    );
  }

  const now = new Date().toISOString();
  let report: ValidationReport = parseValidationReport(draft.validationReport) ?? {
    status: validationStatus,
    checks: [],
    checkedAt: now,
    sandboxMode: getSandboxMode(),
  };
  if (validationStatus !== "VERIFIED") {
    if (!parsed.data.confirmUnverified) {
      return NextResponse.json(
        { error: "Bài học chưa được kiểm chứng VERIFIED. Chỉ ADMIN mới có thể xác nhận xuất bản nội dung chưa kiểm chứng.", code: "UNVERIFIED" },
        { status: 422 },
      );
    }
    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Chỉ quản trị viên (ADMIN) được xuất bản bài chưa kiểm chứng.", code: "FORBIDDEN" },
        { status: 403 },
      );
    }
    const overrideReason = parsed.data.overrideReason?.trim() ?? "";
    if (overrideReason.length < 10) {
      return NextResponse.json(
        { error: "Cần nêu lý do xác nhận (ít nhất 10 ký tự) khi xuất bản bài chưa kiểm chứng.", code: "INVALID_REQUEST" },
        { status: 422 },
      );
    }
    report = {
      ...report,
      status: validationStatus,
      override: {
        confirmUnverified: true,
        overrideReason,
        adminId: user.id,
        publishedAt: now,
      },
    };
  }

  const slug = parsed.data.slug ?? makeSlug(content.title, draft.id);
  if (!/^[a-z0-9-]{2,64}$/.test(slug)) {
    return NextResponse.json({ error: "Slug không hợp lệ.", code: "INVALID_SLUG" }, { status: 400 });
  }
  const existingSlug = await prisma.problem.findUnique({ where: { slug }, select: { id: true } });
  if (existingSlug) {
    return NextResponse.json({ error: "Slug này đã tồn tại. Hãy chọn slug khác.", code: "SLUG_EXISTS" }, { status: 409 });
  }

  const tags = [...new Set(content.topics.map((topic) => topic.trim().toLowerCase().slice(0, 32)).filter((topic) => topic.length >= 2))].slice(0, 10);

  try {
    const result = await prisma.$transaction(async (tx) => {
      const problem = await tx.problem.create({
        data: {
          slug,
          title: content.title,
          statement: assembleStatement(content),
          published: true,
          authorId: user.id,
          difficulty: content.difficulty ?? draft.difficulty ?? "EASY",
          timeLimitMs: Math.min(Math.max(content.timeLimitMs, 100), 3000),
          memoryLimitMb: Math.min(Math.max(content.memoryLimitMb, 32), 1024),
          tags: tags.length > 0
            ? { connectOrCreate: tags.map((name) => ({ where: { name }, create: { name } })) }
            : undefined,
          testCases: {
            create: [
              ...content.sampleTests.map((test, index) => ({
                input: test.input,
                output: test.output,
                isSample: true,
                points: 0,
                order: index,
              })),
              ...draft.hiddenTests.map((test, index) => ({
                input: test.input,
                output: test.output,
                isSample: false,
                points: test.points,
                order: content.sampleTests.length + index,
              })),
            ],
          },
        },
        select: { id: true, slug: true },
      });
      await tx.lessonDraft.update({
        where: { id },
        data: {
          status: "PUBLISHED",
          problemId: problem.id,
          validationReport: JSON.stringify(report),
        },
      });
      return problem;
    });

    return NextResponse.json({
      problemId: result.id,
      slug: result.slug,
      validationStatus,
      published: true,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "Slug này đã tồn tại. Hãy chọn slug khác.", code: "SLUG_EXISTS" }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Không thể xuất bản bài học lúc này. Vui lòng thử lại.", code: "PUBLISH_FAILED" },
      { status: 500 },
    );
  }
}
