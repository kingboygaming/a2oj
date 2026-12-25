import { z } from "zod";

export const MAX_TEST_BYTES = 24_000;
export const MAX_SOURCE_BYTES = 64_000;
export const MAX_HIDDEN_TESTS = 20;
export const MAX_SAMPLES = 20;

export const lessonLanguageSchema = z.enum(["CPP", "PYTHON"]);
export const lessonDifficultySchema = z.enum(["EASY", "MEDIUM", "HARD"]);
export const lessonValidationStatusSchema = z.enum(["UNVERIFIED", "FAILED", "SAMPLE_VERIFIED", "VERIFIED"]);
export const hiddenTestKindSchema = z.enum(["edge", "random", "stress"]);
export const lessonSectionSchema = z.enum(["statement", "samples", "hidden", "solution", "explanation"]);

export const sampleTestSchema = z.object({
  input: z.string().max(MAX_TEST_BYTES),
  output: z.string().max(MAX_TEST_BYTES),
  explanation: z.string().max(2_000).optional(),
});

export const lessonExampleSchema = z.object({
  title: z.string().trim().min(1).max(160),
  code: z.string().max(16_000),
  explanation: z.string().max(4_000),
});

export const referenceSolutionSchema = z.object({
  language: lessonLanguageSchema,
  source: z.string().min(1).max(MAX_SOURCE_BYTES),
});

export const lessonContentSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().max(4_000),
  learningObjectives: z.array(z.string().trim().min(1).max(300)).max(20),
  difficulty: lessonDifficultySchema.nullable(),
  topics: z.array(z.string().trim().min(1).max(48)).max(20),
  prerequisites: z.array(z.string().trim().min(1).max(300)).max(20),
  lessonContent: z.string().max(40_000),
  examples: z.array(lessonExampleSchema).max(10),
  problemStatement: z.string().min(1).max(32_000),
  inputFormat: z.string().max(8_000),
  outputFormat: z.string().max(8_000),
  constraints: z.string().max(8_000),
  sampleTests: z.array(sampleTestSchema).max(MAX_SAMPLES),
  referenceSolution: referenceSolutionSchema.nullable(),
  solutionExplanation: z.string().max(32_000),
  timeLimitMs: z.number().int().min(100).max(3_000),
  memoryLimitMb: z.number().int().min(32).max(1024),
});

export const hiddenTestSchema = z.object({
  input: z.string().max(MAX_TEST_BYTES),
  output: z.string().max(MAX_TEST_BYTES),
  kind: hiddenTestKindSchema,
  points: z.number().int().min(0).max(10_000),
  order: z.number().int().min(0).max(1_000),
});

/** Output có cấu trúc mà LLM phải trả về (bao gồm hidden tests, chỉ lưu ở server). */
export const llmLessonOutputSchema = lessonContentSchema.extend({
  hiddenTests: z.array(hiddenTestSchema).min(1).max(MAX_HIDDEN_TESTS),
});

export const validationCheckSchema = z.object({
  name: z.string().max(120),
  status: z.enum(["PASS", "WARN", "FAIL", "SKIP"]),
  detail: z.string().max(1_000),
});

export const validationReportSchema = z.object({
  status: lessonValidationStatusSchema,
  reason: z.string().max(120).optional(),
  checks: z.array(validationCheckSchema).max(40),
  checkedAt: z.string().max(64),
  sandboxMode: z.enum(["docker", "cloud"]).nullable(),
  regeneratedSection: lessonSectionSchema.optional(),
  regeneratedAt: z.string().max(64).optional(),
  editedAt: z.string().max(64).optional(),
  override: z.object({
    confirmUnverified: z.literal(true),
    overrideReason: z.string().max(1_000),
    adminId: z.string().max(64),
    publishedAt: z.string().max(64),
  }).optional(),
});

export const generateLessonRequestSchema = z.object({
  topic: z.string().trim().min(6, "Chủ đề cần ít nhất 6 ký tự.").max(160, "Chủ đề không được vượt quá 160 ký tự."),
  language: lessonLanguageSchema,
  difficulty: lessonDifficultySchema.nullable().optional().default(null),
  mode: z.enum(["QUICK", "GUIDED"]).optional().default("QUICK"),
  guidedNotes: z.string().trim().max(4_000).optional().default(""),
  source: z.enum(["auto", "template", "llm"]).optional().default("auto"),
});

export const patchLessonRequestSchema = z.object({
  content: lessonContentSchema.optional(),
  sampleTests: z.array(sampleTestSchema).max(MAX_SAMPLES).optional(),
  hiddenTests: z.array(hiddenTestSchema).max(MAX_HIDDEN_TESTS).optional(),
  language: lessonLanguageSchema.optional(),
  difficulty: lessonDifficultySchema.nullable().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "Cần ít nhất một trường để cập nhật." },
);

export const regenerateSectionRequestSchema = z.object({
  section: lessonSectionSchema,
});

export const publishLessonRequestSchema = z.object({
  slug: z.string().trim().toLowerCase().min(2).max(64).regex(/^[a-z0-9-]+$/, "Slug chỉ được dùng chữ thường, số và dấu gạch ngang.").optional(),
  confirmUnverified: z.boolean().optional(),
  overrideReason: z.string().trim().max(1_000).optional(),
});

export function parseLessonContent(raw: string) {
  return lessonContentSchema.safeParse(safeJsonParse(raw));
}

export function parseValidationReport(raw: string | null | undefined) {
  if (!raw) return null;
  const parsed = validationReportSchema.safeParse(safeJsonParse(raw));
  return parsed.success ? parsed.data : null;
}

function safeJsonParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
