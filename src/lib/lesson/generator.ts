import type { Difficulty, Language, Role } from "@prisma/client";
import { generateFromTemplate } from "./templates";
import { generateLessonWithLlm, isAiConfigured, LessonProviderError } from "./provider";
import { lessonContentSchema } from "./schemas";
import type {
  GenerateLessonRequest,
  GeneratedLesson,
  LessonContent,
  LessonHiddenTestData,
  LessonSection,
} from "./types";

function dedupHiddenTests(tests: LessonHiddenTestData[]): LessonHiddenTestData[] {
  const seen = new Set<string>();
  const result: LessonHiddenTestData[] = [];
  for (const test of tests) {
    const key = test.input.trim().replace(/\s+/g, " ");
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ ...test, order: result.length });
  }
  return result;
}

export async function generateLesson(params: GenerateLessonRequest): Promise<GeneratedLesson> {
  if (params.source === "llm" && !isAiConfigured()) {
    throw new LessonProviderError(
      "NOT_CONFIGURED",
      503,
      "Chưa cấu hình khóa AI (GEMINI_API_KEY hoặc A2OJ_AI_API_KEY). Hãy dùng chế độ mẫu (Template) hoặc liên hệ quản trị viên.",
    );
  }

  const useLlm = isAiConfigured() && params.source !== "template";
  if (useLlm) {
    const result = await generateLessonWithLlm(params);
    const contentCheck = lessonContentSchema.safeParse(result.content);
    if (!contentCheck.success) {
      throw new LessonProviderError("INVALID_SCHEMA", 422, "Nội dung AI trả về không đúng schema bài học.");
    }
    return {
      content: contentCheck.data,
      hiddenTests: dedupHiddenTests(result.hiddenTests),
      generationMethod: "LLM",
      provider: result.provider,
    };
  }

  const template = generateFromTemplate({
    topic: params.topic,
    language: params.language,
    difficulty: params.difficulty,
    guidedNotes: params.guidedNotes,
  });
  const contentCheck = lessonContentSchema.safeParse(template.content);
  if (!contentCheck.success) {
    throw new LessonProviderError("INVALID_SCHEMA", 422, "Không thể tạo nội dung mẫu hợp lệ.");
  }
  return {
    content: contentCheck.data,
    hiddenTests: dedupHiddenTests(template.hiddenTests),
    generationMethod: "TEMPLATE",
    provider: null,
  };
}

/** Chỉ thay đúng phần được chọn khi regenerate, giữ nguyên các phần còn lại. */
export async function regenerateLessonSection(input: {
  section: LessonSection;
  topic: string;
  language: Language;
  difficulty: Difficulty | null;
  mode: string;
  guidedNotes: string;
  generationMethod: string;
  currentContent: LessonContent;
}): Promise<{ content: LessonContent; hiddenTests?: LessonHiddenTestData[]; generationMethod: "TEMPLATE" | "LLM"; provider: string | null }> {
  const wantsLlm = input.generationMethod === "LLM";
  if (wantsLlm && !isAiConfigured()) {
    throw new LessonProviderError("NOT_CONFIGURED", 503, "Chưa cấu hình khóa AI (GEMINI_API_KEY/A2OJ_AI_API_KEY), không thể tạo lại bằng LLM.");
  }

  const generated = wantsLlm
    ? await generateLesson({
        topic: input.topic,
        language: input.language,
        difficulty: input.difficulty,
        mode: input.mode === "GUIDED" ? "GUIDED" : "QUICK",
        guidedNotes: input.guidedNotes,
        source: "llm",
      })
    : (() => {
        const template = generateFromTemplate({
          topic: input.topic,
          language: input.language,
          difficulty: input.difficulty,
          guidedNotes: input.guidedNotes,
        });
        return {
          content: template.content,
          hiddenTests: template.hiddenTests,
          generationMethod: "TEMPLATE" as const,
          provider: null,
        };
      })();

  const current = input.currentContent;
  let nextContent: LessonContent = current;

  switch (input.section) {
    case "statement":
      nextContent = {
        ...current,
        title: generated.content.title,
        description: generated.content.description,
        problemStatement: generated.content.problemStatement,
        inputFormat: generated.content.inputFormat,
        outputFormat: generated.content.outputFormat,
        constraints: generated.content.constraints,
      };
      break;
    case "samples":
      nextContent = { ...current, sampleTests: generated.content.sampleTests };
      break;
    case "hidden":
      return {
        content: current,
        hiddenTests: dedupHiddenTests(generated.hiddenTests),
        generationMethod: generated.generationMethod,
        provider: generated.provider,
      };
    case "solution":
      nextContent = { ...current, referenceSolution: generated.content.referenceSolution };
      break;
    case "explanation":
      nextContent = {
        ...current,
        solutionExplanation: generated.content.solutionExplanation,
        examples: generated.content.examples,
      };
      break;
  }

  const checked = lessonContentSchema.safeParse(nextContent);
  if (!checked.success) {
    throw new LessonProviderError("INVALID_SCHEMA", 422, "Nội dung sau khi tạo lại không đúng schema.");
  }
  return {
    content: checked.data,
    generationMethod: generated.generationMethod,
    provider: generated.provider,
  };
}

export function isStaffRole(role: Role): boolean {
  return role === "TEACHER" || role === "ADMIN";
}
