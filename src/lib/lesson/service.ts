import type { Difficulty, Language, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAiProviderLabel, isAiConfigured } from "./provider";
import { parseLessonContent, parseValidationReport, hiddenTestSchema } from "./schemas";
import { buildSkeletonDraft } from "./templates";
import { getSandboxMode } from "./validator";
import type {
  LessonConfig,
  LessonContent,
  LessonDraftResponse,
  LessonHiddenTestData,
  LessonValidationStatus,
  ValidationReport,
} from "./types";

/** Rate limit in-memory theo từng instance (không phải quota toàn cục trên serverless). */
const rateWindows = new Map<string, number[]>();
const MAX_TRACKED_KEYS = 5_000;

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs = 60_000,
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  if (rateWindows.size > MAX_TRACKED_KEYS) {
    for (const [entryKey, timestamps] of rateWindows) {
      if (timestamps.every((timestamp) => now - timestamp >= windowMs)) {
        rateWindows.delete(entryKey);
      }
    }
    if (rateWindows.size > MAX_TRACKED_KEYS) {
      const oldest = rateWindows.keys().next().value;
      if (oldest !== undefined) rateWindows.delete(oldest);
    }
  }
  const recent = (rateWindows.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs);
  if (recent.length >= maxRequests) {
    rateWindows.set(key, recent);
    const oldest = recent[0] ?? now;
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1_000)),
    };
  }
  recent.push(now);
  rateWindows.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? "";
  let originHost = "";
  try {
    originHost = origin ? new URL(origin).host.toLowerCase() : "";
  } catch {
    originHost = "";
  }
  return Boolean(originHost && host && originHost === host.toLowerCase());
}

export function getLessonConfig(): LessonConfig {
  const aiConfigured = isAiConfigured();
  const aiProvider = getAiProviderLabel();
  const sandboxMode = getSandboxMode();
  const sandboxConfigured = sandboxMode !== null;

  let message: string;
  if (!aiConfigured && !sandboxConfigured) {
    message = "Chưa cấu hình AI/sandbox — có thể tạo bài theo chế độ mẫu (Template); trạng thái kiểm chứng là UNVERIFIED. (Gemini: đặt GEMINI_API_KEY server-side)";
  } else if (!aiConfigured) {
    message = "Chưa cấu hình khóa AI — dùng chế độ mẫu (Template); sandbox đã sẵn sàng để kiểm chứng. (Gemini: đặt GEMINI_API_KEY server-side)";
  } else if (!sandboxConfigured) {
    message = `Đã cấu hình AI${aiProvider ? ` (${aiProvider})` : ""} nhưng sandbox chưa bật — bài sinh ra có trạng thái UNVERIFIED cho tới khi kiểm chứng.`;
  } else {
    message = `Đã cấu hình AI${aiProvider ? ` (${aiProvider})` : ""} và sandbox — nội dung sinh ra vẫn cần kiểm chứng trước khi xuất bản.`;
  }

  return {
    aiConfigured,
    aiProvider,
    sandboxConfigured,
    sandboxMode,
    fallbackAvailable: true,
    message,
  };
}

export function asValidationStatus(value: string): LessonValidationStatus {
  if (value === "FAILED" || value === "SAMPLE_VERIFIED" || value === "VERIFIED") return value;
  return "UNVERIFIED";
}

export type DraftRecord = {
  id: string;
  authorId: string;
  topic: string;
  title: string;
  language: Language;
  difficulty: Difficulty | null;
  mode: string;
  generationMethod: string;
  provider: string | null;
  status: string;
  validationStatus: string;
  content: string;
  validationReport: string | null;
  problemId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export function readDraftContent(draft: Pick<DraftRecord, "topic" | "language" | "difficulty" | "content">): LessonContent {
  const parsed = parseLessonContent(draft.content);
  if (parsed.success) return parsed.data;
  return buildSkeletonDraft(draft.topic, draft.language, draft.difficulty, "").content;
}

export function serializeDraft(
  draft: DraftRecord,
  hiddenTestCount: number,
  reportOverride?: ValidationReport | null,
): LessonDraftResponse {
  const content = readDraftContent(draft);
  return {
    id: draft.id,
    topic: draft.topic,
    title: draft.title,
    language: draft.language,
    difficulty: draft.difficulty,
    mode: draft.mode,
    generationMethod: draft.generationMethod,
    provider: draft.provider,
    status: draft.status,
    validationStatus: asValidationStatus(draft.validationStatus),
    content,
    sampleTests: content.sampleTests,
    hiddenTestCount,
    validationReport: reportOverride ?? parseValidationReport(draft.validationReport),
    problemId: draft.problemId,
    createdAt: draft.createdAt.toISOString(),
    updatedAt: draft.updatedAt.toISOString(),
  };
}

export function assembleStatement(content: LessonContent): string {
  return [
    content.problemStatement,
    "## Định dạng đầu vào",
    content.inputFormat,
    "## Định dạng đầu ra",
    content.outputFormat,
    "## Ràng buộc",
    content.constraints,
  ].filter((part) => part.trim().length > 0).join("\n\n");
}

export function makeSlug(title: string, draftId: string): string {
  const base = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "bai-hoc";
  const suffix = draftId.replace(/[^a-z0-9]/gi, "").slice(-6).toLowerCase();
  return `${base}-${suffix}`.slice(0, 64).replace(/-+$/, "");
}

export function normalizeHiddenTests(tests: unknown): LessonHiddenTestData[] {
  const parsed = hiddenTestSchema.array().max(20).safeParse(tests);
  if (!parsed.success) return [];
  return parsed.data.map((test, index) => ({ ...test, order: index }));
}

export async function replaceHiddenTests(
  tx: Prisma.TransactionClient,
  draftId: string,
  tests: LessonHiddenTestData[],
): Promise<void> {
  await tx.lessonHiddenTest.deleteMany({ where: { draftId } });
  if (tests.length === 0) return;
  await tx.lessonHiddenTest.createMany({
    data: tests.map((test, index) => ({
      draftId,
      input: test.input,
      output: test.output,
      kind: test.kind,
      points: test.points,
      order: index,
    })),
  });
}

export async function getDraftWithHiddenCount(id: string) {
  return prisma.lessonDraft.findUnique({
    where: { id },
    include: { _count: { select: { hiddenTests: true } } },
  });
}
