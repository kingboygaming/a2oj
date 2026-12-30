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
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";
import { SCORING_MODES } from "@/lib/scoring";

export const maxDuration = 60;

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const MAX_TEXT_BYTES = 5 * 1024 * 1024;

const overridesSchema = z.object({
  slug: z.string().trim().toLowerCase().min(2).max(64).regex(/^[a-z0-9-]+$/).optional(),
  title: z.string().trim().min(2).max(120).optional(),
  statement: z.string().min(10).optional(),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]).optional(),
  timeLimitMs: z.number().int().min(100).max(15000).optional(),
  memoryLimitMb: z.number().int().min(16).max(1024).optional(),
  ioMode: z.enum(["STDIO", "FILE"]).optional(),
  inputFile: z.string().trim().max(100).nullable().optional(),
  outputFile: z.string().trim().max(100).nullable().optional(),
  judgeType: z.enum(["STANDARD", "HEURISTIC", "INTERACTIVE"]).optional(),
  interactorSource: z.string().max(64_000).nullable().optional(),
  heuristicTolerancePercent: z.number().int().min(0).max(100).optional(),
  scoringMode: z.enum(SCORING_MODES).optional(),
  tags: z.array(z.string().trim().toLowerCase().min(2).max(32)).max(10).optional(),
});

const jsonRequestSchema = z.object({
  content: z.string().max(MAX_TEXT_BYTES).optional(),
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
    inputFile: z.string().trim().max(100).nullable().optional(),
    outputFile: z.string().trim().max(100).nullable().optional(),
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

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return NextResponse.json(sameOriginError(), { status: 403 });
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Cần đăng nhập." }, { status: 401 });
  }

  let pkg: ImportedProblemPackage;
  let overrides: z.infer<typeof overridesSchema> = {};
  let useSamplesAsTests = false;
  let dryRun = false;

  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const content = formData.get("content");
      useSamplesAsTests = parseBool(formData.get("useSamplesAsTests"));
      dryRun = parseBool(formData.get("dryRun"));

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
        scoringMode: typeof formData.get("scoringMode") === "string" && String(formData.get("scoringMode")).trim() ? String(formData.get("scoringMode")).trim().toUpperCase() : undefined,
        tags: parseTagsField(formData.get("tags")),
      };
      const parsedOverrides = overridesSchema.safeParse(rawOverrides);
      if (!parsedOverrides.success) {
        return NextResponse.json(
          { error: "Thông tin ghi đè không hợp lệ.", details: parsedOverrides.error.flatten() },
          { status: 400 },
        );
      }
      overrides = parsedOverrides.data;

      if (file instanceof File && file.size > 0) {
        if (file.size > MAX_UPLOAD_BYTES) {
          return NextResponse.json({ error: "File vượt quá giới hạn 50 MB." }, { status: 413 });
        }
        const lower = file.name.toLowerCase();
        if (lower.endsWith(".zip")) {
          pkg = parseProblemPackageZip(new Uint8Array(await file.arrayBuffer()));
        } else {
          if (file.size > MAX_TEXT_BYTES) {
            return NextResponse.json({ error: "File JSON/Markdown vượt quá giới hạn 5 MB." }, { status: 413 });
          }
          pkg = parseProblemSource(await file.text(), file.name);
        }
      } else if (typeof content === "string" && content.trim()) {
        pkg = parseProblemSource(content);
      } else {
        return NextResponse.json(
          { error: "Hãy gửi file (.zip / .json / .md) hoặc nội dung text." },
          { status: 400 },
        );
      }
    } else {
      const json = await request.json().catch(() => null);
      const parsedReq = jsonRequestSchema.safeParse(json);
      if (!parsedReq.success || !parsedReq.data.content?.trim()) {
        return NextResponse.json(
          { error: "Payload import không hợp lệ. Cần trường content (JSON hoặc Markdown)." },
          { status: 400 },
        );
      }
      useSamplesAsTests = parsedReq.data.useSamplesAsTests;
      dryRun = parsedReq.data.dryRun;
      overrides = parsedReq.data.overrides ?? {};
      pkg = parseProblemSource(parsedReq.data.content, parsedReq.data.filename);
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Không thể đọc gói đề bài." },
      { status: 400 },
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
    judgeType: overrides.judgeType ?? pkg.judgeType ?? "STANDARD",
    interactorSource: overrides.interactorSource ?? pkg.interactorSource ?? null,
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
    return NextResponse.json(
      {
        error: `Dữ liệu đề bài chưa đủ hoặc không hợp lệ: ${messages.join(" ")}`,
        details: validated.error.flatten(),
        warnings: pkg.warnings,
      },
      { status: 400 },
    );
  }

  const sampleCount = validated.data.testCases.filter((tc) => tc.isSample).length;
  const hiddenTestCount = validated.data.testCases.filter((tc) => !tc.isSample).length;

  if (dryRun) {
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
    return NextResponse.json(
      { error: `Slug "${validated.data.slug}" đã tồn tại. Hãy đổi slug khác rồi thử lại.` },
      { status: 409 },
    );
  }

  const created = await prisma.problem.create({
    data: {
      slug: validated.data.slug,
      title: validated.data.title,
      statement: validated.data.statement,
      difficulty: validated.data.difficulty,
      timeLimitMs: validated.data.timeLimitMs,
      memoryLimitMb: validated.data.memoryLimitMb,
      ioMode: validated.data.ioMode,
      judgeType: validated.data.judgeType,
      interactorSource: validated.data.judgeType === "INTERACTIVE" ? validated.data.interactorSource?.trim() ?? null : null,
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
