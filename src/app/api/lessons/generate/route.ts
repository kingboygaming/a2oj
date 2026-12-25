import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateLesson } from "@/lib/lesson/generator";
import { LessonProviderError } from "@/lib/lesson/provider";
import { generateLessonRequestSchema } from "@/lib/lesson/schemas";
import { checkRateLimit, isSameOrigin } from "@/lib/lesson/service";
import { validateLessonDraft } from "@/lib/lesson/validator";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BODY_BYTES = 32_000;
const GENERATE_LIMIT_PER_MINUTE = 6;

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: "Yêu cầu tạo bài học phải đến từ cùng địa chỉ A2OJ.", code: "FORBIDDEN" },
      { status: 403 },
    );
  }
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập để tạo bài học.", code: "UNAUTHORIZED" }, { status: 401 });
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Yêu cầu vượt quá giới hạn 32 KB.", code: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  }
  const rate = checkRateLimit(`lesson-generate:${user.id}`, GENERATE_LIMIT_PER_MINUTE);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: "Đã tạo bài học quá nhiều lần trong một phút. Hãy đợi trước khi thử lại.",
        code: "RATE_LIMITED",
        retryAfterSeconds: rate.retryAfterSeconds,
      },
      { status: 429 },
    );
  }

  const json: unknown = await request.json().catch(() => null);
  if (Buffer.byteLength(JSON.stringify(json ?? ""), "utf8") > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Yêu cầu vượt quá giới hạn 32 KB.", code: "PAYLOAD_TOO_LARGE" }, { status: 413 });
  }
  const parsed = generateLessonRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dữ liệu tạo bài học không hợp lệ.", code: "INVALID_REQUEST" },
      { status: 400 },
    );
  }

  try {
    const generated = await generateLesson(parsed.data);
    const validation = await validateLessonDraft({
      content: generated.content,
      hiddenTests: generated.hiddenTests,
    });

    const draft = await prisma.$transaction(async (tx) => {
      const created = await tx.lessonDraft.create({
        data: {
          authorId: user.id,
          topic: parsed.data.topic,
          title: generated.content.title,
          language: parsed.data.language,
          difficulty: generated.content.difficulty ?? parsed.data.difficulty,
          mode: parsed.data.mode,
          generationMethod: generated.generationMethod,
          provider: generated.provider,
          status: "DRAFT",
          validationStatus: validation.status,
          content: JSON.stringify(generated.content),
          validationReport: JSON.stringify(validation.report),
        },
      });
      if (generated.hiddenTests.length > 0) {
        await tx.lessonHiddenTest.createMany({
          data: generated.hiddenTests.map((test, index) => ({
            draftId: created.id,
            input: test.input,
            output: test.output,
            kind: test.kind,
            points: test.points,
            order: index,
          })),
        });
      }
      return created;
    });

    return NextResponse.json({
      id: draft.id,
      content: generated.content,
      sampleTests: generated.content.sampleTests,
      hiddenTestCount: generated.hiddenTests.length,
      validationStatus: validation.status,
      validationReport: validation.report,
      generationMethod: generated.generationMethod,
    }, { status: 201 });
  } catch (error) {
    if (error instanceof LessonProviderError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { error: "Không thể tạo bài học lúc này. Vui lòng thử lại.", code: "GENERATION_FAILED" },
      { status: 500 },
    );
  }
}
