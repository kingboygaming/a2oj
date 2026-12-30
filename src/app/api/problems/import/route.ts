import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { canPublish, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  expandImportedTestCases,
  parseProblemPackageZip,
  parseProblemSource,
  slugifyProblemTitle,
  type ImportedProblemPackage,
} from "@/lib/problem-package";
import { createTokenBucketLimiter } from "@/lib/rate-limit";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";
import { SCORING_MODES } from "@/lib/scoring";

export const maxDuration = 60;

export type ImportErrorCode =
  | "AUTH_REQUIRED"
  | "ORIGIN_FORBIDDEN"
  | "UNSUPPORTED_FORMAT"
  | "INVALID_PACKAGE"
  | "VALIDATION_FAILED"
  | "SLUG_CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "SERVER_ERROR";

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const MAX_TEXT_BYTES = 5 * 1024 * 1024;
const ALLOWED_UPLOAD_EXTENSIONS = [".zip", ".json", ".md", ".txt"] as const;
const ALLOWED_TEXT_EXTENSIONS = [".json", ".md", ".txt"] as const;
const SAFE_IO_FILENAME_RE = /^(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;

const staffImportLimiter = createTokenBucketLimiter({ capacity: 20, refillPerSecond: 0.5 });
const studentImportLimiter = createTokenBucketLimiter({ capacity: 5, refillPerSecond: 5 / 60 });
const dryRunLimiter = createTokenBucketLimiter({ capacity: 40, refillPerSecond: 1 });

const safeIoFilenameSchema = z
  .string()
  .trim()
  .max(100)
  .regex(SAFE_IO_FILENAME_RE, "Tên file I/O không hợp lệ (chỉ gồm chữ, số, '.', '_', '-', không chứa '/' hoặc '..').");

const overridesSchema = z.object({
  slug: z.string().trim().toLowerCase().min(2).max(64).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(2).max(120).optional(),
  statement: z.string().min(10).optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  timeLimitMs: z.number().int().min(100).max(15000).optional(),
  memoryLimitMb: z.number().int().min(16).max(1024).optional(),
  ioMode: z.enum(["STDIO", "FILE"]).optional(),
  inputFile: safeIoFilenameSchema.nullable().optional(),
  outputFile: safeIoFilenameSchema.nullable().optional(),
  judgeType: z.enum(["STANDARD", "HEURISTIC", "INTERACTIVE"]).optional(),
  interactorSource: z.string().max(64_000).nullable().optional(),
  heuristicTolerancePercent: z.number().int().min(0).max(100).optional(),
  scoringMode: z.enum(SCORING_MODES).optional(),
  tags: z.array(z.string().trim().toLowerCase().min(2).max(32)).max(10).optional(),
});

const jsonRequestSchema = z.object({
  content: z.string().optional(),
  filename: z.string().max(255).optional(),
  useSamplesAsTests: z.boolean().optional().default(false),
  dryRun: z.boolean().optional().default(false),
  overrides: overridesSchema.optional(),
});

const finalProblemSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Slug phải có ít nhất 2 ký tự.")
      .max(64, "Slug tối đa 64 ký tự.")
      .regex(/^[a-z0-9-]+$/, "Slug chỉ được gồm chữ thường, số và dấu gạch nối."),
    title: z.string().trim().min(2, "Tiêu đề phải có ít nhất 2 ký tự.").max(120, "Tiêu đề tối đa 120 ký tự."),
    statement: z.string().trim().min(10, "Đề bài (statement) phải có ít nhất 10 ký tự."),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).default("EASY"),
    timeLimitMs: z.number().int().min(100).max(15000).default(1000),
    memoryLimitMb: z.number().int().min(16).max(1024).default(256),
    ioMode: z.enum(["STDIO", "FILE"]).default("STDIO"),
    judgeType: z.enum(["STANDARD", "HEURISTIC", "INTERACTIVE"]).default("STANDARD"),
    interactorSource: z.string().max(64_000).nullable().optional(),
    heuristicTolerancePercent: z.number().int().min(0).max(100).default(5),
    scoringMode: z.enum(SCORING_MODES).default("ICPC"),
    inputFile: safeIoFilenameSchema.nullable().optional(),
    outputFile: safeIoFilenameSchema.nullable().optional(),
    tags: z
      .array(z.string().trim().toLowerCase().min(2).max(32))
      .max(10)
      .default([])
      .transform((tags) => [...new Set(tags)]),
    testCases: z
      .array(
        z.object({
          input: z.string(),
          output: z.string(),
          isSample: z.boolean().default(false),
          points: z.number().int().min(0).default(100),
        }),
      )
      .min(1, "Cần ít nhất 1 test case hoặc sample."),
  })
  .superRefine((data, context) => {
    if (data.judgeType === "INTERACTIVE" && !data.interactorSource?.trim()) {
      context.addIssue({
        code: "custom",
        path: ["interactorSource"],
        message: "Bộ chấm Interactive cần mã interactor C++.",
      });
    }
    if (data.judgeType === "INTERACTIVE" && data.ioMode !== "STDIO") {
      context.addIssue({
        code: "custom",
        path: ["ioMode"],
        message: "Bài Interactive chỉ hỗ trợ stdin/stdout.",
      });
    }
    if (data.judgeType === "INTERACTIVE" && data.testCases.length > 20) {
      context.addIssue({
        code: "custom",
        path: ["testCases"],
        message: "Bài Interactive hỗ trợ tối đa 20 test.",
      });
    }
  });

function parseBool(value: FormDataEntryValue | null): boolean {
  if (typeof value !== "string") return false;
  return value === "true" || value === "1" || value === "on";
}

function parseOptionalInt(value: FormDataEntryValue | null): number | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const n = Number(value.trim());
  return Number.isInteger(n) ? n : undefined;
}

function parseTagsField(value: FormDataEntryValue | null): string[] | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const trimmed = value.trim();
  if (trimmed.startsWith("[")) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        return arr.filter((v): v is string => typeof v === "string").map((t) => t.trim().toLowerCase()).filter(Boolean);
      }
    } catch {
      // fall through to comma-separated parsing
    }
  }
  return trimmed
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

function hasAllowedExtension(filename: string, allowed: readonly string[]): boolean {
  const lower = filename.toLowerCase();
  return allowed.some((ext) => lower.endsWith(ext));
}

function getPrismaP2002Target(error: unknown): string | null {
  if (!error || typeof error !== "object") return null;
  const rec = error as { code?: unknown; message?: unknown; meta?: { target?: unknown } };
  if (rec.code !== "P2002") return null;
  const target = rec.meta?.target;
  if (Array.isArray(target)) return target.map(String).join(",").toLowerCase();
  if (typeof target === "string") return target.toLowerCase();
  if (typeof rec.message === "string") return rec.message.toLowerCase();
  return "";
}

type ImportLogPayload = {
  requestId: string;
  sourceFormat: string | null;
  outcome: "ok" | "error";
  httpStatus: number;
  errorCode: ImportErrorCode | null;
  durationMs: number;
  fileSizeBytes: number | null;
  sampleCount: number | null;
  hiddenTestCount: number | null;
  dryRun: boolean;
  role: string | null;
};

function logImportEvent(payload: ImportLogPayload) {
  const line = JSON.stringify({ event: "problem_import", ...payload });
  if (payload.httpStatus >= 500) console.error(line);
  else console.info(line);
}

export async function POST(request: Request) {
  const startedAt = Date.now();
  const requestId = randomUUID();
  let sourceFormat: string | null = null;
  let fileSizeBytes: number | null = null;
  let sampleCount: number | null = null;
  let hiddenTestCount: number | null = null;
  let dryRun = false;
  let role: string | null = null;

  const fail = (
    status: number,
    code: ImportErrorCode,
    error: string,
    extra?: Record<string, unknown>,
    headers?: Record<string, string>,
  ) => {
    logImportEvent({
      requestId,
      sourceFormat,
      outcome: "error",
      httpStatus: status,
      errorCode: code,
      durationMs: Date.now() - startedAt,
      fileSizeBytes,
      sampleCount,
      hiddenTestCount,
      dryRun,
      role,
    });
    return NextResponse.json({ error, code, ...extra }, { status, headers });
  };

  if (!isSameOrigin(request)) {
    return fail(403, "ORIGIN_FORBIDDEN", sameOriginError().error);
  }
  const user = await getCurrentUser();
  if (!user) {
    return fail(401, "AUTH_REQUIRED", "Cần đăng nhập.");
  }
  role = user.role;

  const enforceRateLimit = (isDryRun: boolean) => {
    const limiter = isDryRun
      ? dryRunLimiter
      : canPublish(user.role)
        ? staffImportLimiter
        : studentImportLimiter;
    const decision = limiter(user.id);
    if (!decision.allowed) {
      return fail(
        429,
        "RATE_LIMITED",
        "Bạn đang gửi quá nhiều yêu cầu import. Vui lòng thử lại sau.",
        undefined,
        { "Retry-After": String(decision.retryAfterSeconds) },
      );
    }
    return null;
  };

  let pkg: ImportedProblemPackage;
  let overrides: z.infer<typeof overridesSchema> = {};
  let useSamplesAsTests = false;

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const content = formData.get("content");
      useSamplesAsTests = parseBool(formData.get("useSamplesAsTests"));
      dryRun = parseBool(formData.get("dryRun"));

      const limited = enforceRateLimit(dryRun);
      if (limited) return limited;

      const rawOverrides = {
        slug: typeof formData.get("slug") === "string" && String(formData.get("slug")).trim() ? String(formData.get("slug")).trim() : undefined,
        title: typeof formData.get("title") === "string" && String(formData.get("title")).trim() ? String(formData.get("title")).trim() : undefined,
        statement: typeof formData.get("statement") === "string" && String(formData.get("statement")).trim() ? String(formData.get("statement")) : undefined,
        difficulty: typeof formData.get("difficulty") === "string" && String(formData.get("difficulty")).trim() ? String(formData.get("difficulty")).trim().toUpperCase() : undefined,
        timeLimitMs: parseOptionalInt(formData.get("timeLimitMs")),
        memoryLimitMb: parseOptionalInt(formData.get("memoryLimitMb")),
        ioMode: typeof formData.get("ioMode") === "string" && String(formData.get("ioMode")).trim() ? String(formData.get("ioMode")).trim().toUpperCase() : undefined,
        inputFile: typeof formData.get("inputFile") === "string" ? String(formData.get("inputFile")).trim() || null : undefined,
        outputFile: typeof formData.get("outputFile") === "string" ? String(formData.get("outputFile")).trim() || null : undefined,
        judgeType: typeof formData.get("judgeType") === "string" && String(formData.get("judgeType")).trim() ? String(formData.get("judgeType")).trim().toUpperCase() : undefined,
        interactorSource: typeof formData.get("interactorSource") === "string" && String(formData.get("interactorSource")).trim() ? String(formData.get("interactorSource")) : undefined,
        heuristicTolerancePercent: parseOptionalInt(formData.get("heuristicTolerancePercent")),
        scoringMode: typeof formData.get("scoringMode") === "string" && String(formData.get("scoringMode")).trim() ? String(formData.get("scoringMode")).trim().toUpperCase() : undefined,
        tags: parseTagsField(formData.get("tags")),
      };
      const parsedOverrides = overridesSchema.safeParse(rawOverrides);
      if (!parsedOverrides.success) {
        return fail(400, "VALIDATION_FAILED", "Thông tin ghi đè không hợp lệ.", {
          details: parsedOverrides.error.flatten(),
        });
      }
      overrides = parsedOverrides.data;

      if (file instanceof File && file.size > 0) {
        fileSizeBytes = file.size;
        if (!hasAllowedExtension(file.name, ALLOWED_UPLOAD_EXTENSIONS)) {
          return fail(
            400,
            "UNSUPPORTED_FORMAT",
            "Định dạng file không được hỗ trợ. Chỉ chấp nhận .zip, .json, .md hoặc .txt.",
          );
        }
        if (file.size > MAX_UPLOAD_BYTES) {
          return fail(413, "PAYLOAD_TOO_LARGE", "File vượt quá giới hạn 50 MB.");
        }
        const lower = file.name.toLowerCase();
        if (lower.endsWith(".zip")) {
          pkg = parseProblemPackageZip(new Uint8Array(await file.arrayBuffer()));
        } else {
          if (file.size > MAX_TEXT_BYTES) {
            return fail(413, "PAYLOAD_TOO_LARGE", "File JSON/Markdown vượt quá giới hạn 5 MB.");
          }
          pkg = parseProblemSource(await file.text(), file.name);
        }
      } else if (typeof content === "string" && content.trim()) {
        const contentBytes = Buffer.byteLength(content, "utf8");
        fileSizeBytes = contentBytes;
        if (contentBytes > MAX_TEXT_BYTES) {
          return fail(413, "PAYLOAD_TOO_LARGE", "Nội dung JSON/Markdown vượt quá giới hạn 5 MB.");
        }
        pkg = parseProblemSource(content);
      } else {
        return fail(400, "VALIDATION_FAILED", "Hãy gửi file (.zip / .json / .md) hoặc nội dung text.");
      }
    } else {
      const json = await request.json().catch(() => null);
      const parsedReq = jsonRequestSchema.safeParse(json);
      if (!parsedReq.success || !parsedReq.data.content?.trim()) {
        return fail(
          400,
          "VALIDATION_FAILED",
          "Payload import không hợp lệ. Cần trường content (JSON hoặc Markdown).",
        );
      }
      dryRun = parsedReq.data.dryRun;

      const limited = enforceRateLimit(dryRun);
      if (limited) return limited;

      const contentBytes = Buffer.byteLength(parsedReq.data.content, "utf8");
      fileSizeBytes = contentBytes;
      if (contentBytes > MAX_TEXT_BYTES) {
        return fail(413, "PAYLOAD_TOO_LARGE", "Nội dung JSON/Markdown vượt quá giới hạn 5 MB.");
      }
      if (
        parsedReq.data.filename &&
        parsedReq.data.filename.includes(".") &&
        !hasAllowedExtension(parsedReq.data.filename, ALLOWED_TEXT_EXTENSIONS)
      ) {
        return fail(
          400,
          "UNSUPPORTED_FORMAT",
          "Định dạng file không được hỗ trợ. Chỉ chấp nhận .json, .md hoặc .txt.",
        );
      }

      useSamplesAsTests = parsedReq.data.useSamplesAsTests;
      overrides = parsedReq.data.overrides ?? {};
      pkg = parseProblemSource(parsedReq.data.content, parsedReq.data.filename);
    }
  } catch (error) {
    return fail(
      400,
      "INVALID_PACKAGE",
      error instanceof Error ? error.message : "Không thể đọc gói đề bài.",
    );
  }

  sourceFormat = pkg.sourceFormat;

  const effectiveJudgeType = overrides.judgeType ?? pkg.judgeType ?? "STANDARD";
  const effectiveInteractorSource = overrides.interactorSource ?? pkg.interactorSource ?? null;
  if (
    (effectiveJudgeType === "INTERACTIVE" || Boolean(effectiveInteractorSource?.trim())) &&
    !canPublish(user.role)
  ) {
    return fail(
      403,
      "ORIGIN_FORBIDDEN",
      "Chỉ giáo viên hoặc quản trị viên mới được nhập bài Interactive hoặc mã interactor.",
    );
  }

  const title = overrides.title ?? pkg.title ?? "";
  const slug = overrides.slug ?? pkg.slug ?? (title ? slugifyProblemTitle(title) : "");
  const expandedCases = expandImportedTestCases(pkg, { useSamplesAsTests });
  const ioMode = overrides.ioMode ?? pkg.ioMode ?? "STDIO";

  const candidate = {
    slug,
    title,
    statement: overrides.statement ?? pkg.statement ?? "",
    difficulty: overrides.difficulty ?? pkg.difficulty ?? "EASY",
    timeLimitMs: overrides.timeLimitMs ?? pkg.timeLimitMs ?? 1000,
    memoryLimitMb: overrides.memoryLimitMb ?? pkg.memoryLimitMb ?? 256,
    ioMode,
    judgeType: effectiveJudgeType,
    interactorSource: effectiveInteractorSource,
    heuristicTolerancePercent: overrides.heuristicTolerancePercent ?? pkg.heuristicTolerancePercent ?? 5,
    scoringMode: overrides.scoringMode ?? pkg.scoringMode ?? "ICPC",
    inputFile:
      ioMode === "FILE"
        ? overrides.inputFile ?? pkg.inputFile ?? (slug ? `${slug.toUpperCase()}.INP` : "INPUT.INP")
        : null,
    outputFile:
      ioMode === "FILE"
        ? overrides.outputFile ?? pkg.outputFile ?? (slug ? `${slug.toUpperCase()}.OUT` : "OUTPUT.OUT")
        : null,
    tags: overrides.tags ?? pkg.tags ?? [],
    testCases: expandedCases.map(({ input, output, isSample, points }) => ({
      input,
      output,
      isSample,
      points,
    })),
  };

  const validated = finalProblemSchema.safeParse(candidate);
  if (!validated.success) {
    const messages = validated.error.issues.map((issue) => issue.message);
    return fail(
      400,
      "VALIDATION_FAILED",
      `Dữ liệu đề bài chưa đủ hoặc không hợp lệ: ${messages.join(" ")}`,
      {
        details: validated.error.flatten(),
        warnings: pkg.warnings,
      },
    );
  }

  sampleCount = validated.data.testCases.filter((tc) => tc.isSample).length;
  hiddenTestCount = validated.data.testCases.filter((tc) => !tc.isSample).length;

  if (dryRun) {
    logImportEvent({
      requestId,
      sourceFormat,
      outcome: "ok",
      httpStatus: 200,
      errorCode: null,
      durationMs: Date.now() - startedAt,
      fileSizeBytes,
      sampleCount,
      hiddenTestCount,
      dryRun: true,
      role,
    });
    return NextResponse.json({
      valid: true,
      sourceFormat: pkg.sourceFormat,
      slug: validated.data.slug,
      title: validated.data.title,
      difficulty: validated.data.difficulty,
      timeLimitMs: validated.data.timeLimitMs,
      memoryLimitMb: validated.data.memoryLimitMb,
      ioMode: validated.data.ioMode,
      scoringMode: validated.data.scoringMode,
      tags: validated.data.tags,
      sampleCount,
      hiddenTestCount,
      totalTestCases: validated.data.testCases.length,
      warnings: pkg.warnings,
    });
  }

  const exists = await prisma.problem.findUnique({
    where: { slug: validated.data.slug },
    select: { id: true },
  });
  if (exists) {
    return fail(
      409,
      "SLUG_CONFLICT",
      `Slug "${validated.data.slug}" đã tồn tại. Hãy đổi slug khác rồi thử lại.`,
    );
  }

  let created: { id: string; slug: string; title: string; published: boolean } | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      created = await prisma.problem.create({
        data: {
          slug: validated.data.slug,
          title: validated.data.title,
          statement: validated.data.statement,
          difficulty: validated.data.difficulty,
          timeLimitMs: validated.data.timeLimitMs,
          memoryLimitMb: validated.data.memoryLimitMb,
          ioMode: validated.data.ioMode,
          judgeType: validated.data.judgeType,
          interactorSource:
            validated.data.judgeType === "INTERACTIVE"
              ? validated.data.interactorSource?.trim() ?? null
              : null,
          heuristicTolerancePercent: validated.data.heuristicTolerancePercent,
          scoringMode: validated.data.scoringMode,
          inputFile: validated.data.ioMode === "FILE" ? validated.data.inputFile : null,
          outputFile: validated.data.ioMode === "FILE" ? validated.data.outputFile : null,
          published: canPublish(user.role),
          authorId: user.id,
          tags: {
            connectOrCreate: validated.data.tags.map((name) => ({
              where: { name },
              create: { name },
            })),
          },
          testCases: {
            create: validated.data.testCases.map((tc, order) => ({
              input: tc.input,
              output: tc.output,
              isSample: tc.isSample,
              points: tc.points,
              order,
            })),
          },
        },
        select: {
          id: true,
          slug: true,
          title: true,
          published: true,
        },
      });
      break;
    } catch (error) {
      const target = getPrismaP2002Target(error);
      if (target !== null) {
        if (target.includes("slug")) {
          return fail(
            409,
            "SLUG_CONFLICT",
            `Slug "${validated.data.slug}" đã tồn tại. Hãy đổi slug khác rồi thử lại.`,
          );
        }
        if ((target.includes("name") || target.includes("tag")) && attempt === 0) {
          continue;
        }
      }
      return fail(500, "SERVER_ERROR", "Không thể lưu đề bài. Vui lòng thử lại.");
    }
  }

  if (!created) {
    return fail(500, "SERVER_ERROR", "Không thể lưu đề bài. Vui lòng thử lại.");
  }

  logImportEvent({
    requestId,
    sourceFormat,
    outcome: "ok",
    httpStatus: 201,
    errorCode: null,
    durationMs: Date.now() - startedAt,
    fileSizeBytes,
    sampleCount,
    hiddenTestCount,
    dryRun: false,
    role,
  });

  return NextResponse.json(
    {
      ...created,
      sourceFormat: pkg.sourceFormat,
      sampleCount,
      hiddenTestCount,
      totalTestCases: validated.data.testCases.length,
      warnings: pkg.warnings,
    },
    { status: 201 },
  );
}
