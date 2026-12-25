import type { Difficulty, Language } from "@prisma/client";

export type LessonLanguage = Language;
export type LessonDifficulty = Difficulty;
export type LessonValidationStatus = "UNVERIFIED" | "FAILED" | "SAMPLE_VERIFIED" | "VERIFIED";
export type LessonSandboxMode = "docker" | "cloud" | null;
export type LessonSource = "auto" | "template" | "llm";
export type LessonGenerationMethod = "TEMPLATE" | "LLM";
export type LessonMode = "QUICK" | "GUIDED";
export type LessonSection = "statement" | "samples" | "hidden" | "solution" | "explanation";
export type HiddenTestKind = "edge" | "random" | "stress";
export type ValidationCheckStatus = "PASS" | "WARN" | "FAIL" | "SKIP";

export type LessonSampleTest = {
  input: string;
  output: string;
  explanation?: string;
};

export type LessonExample = {
  title: string;
  code: string;
  explanation: string;
};

export type LessonReferenceSolution = {
  language: LessonLanguage;
  source: string;
};

/** JSON lưu trong LessonDraft.content — KHÔNG BAO GIỜ chứa hidden tests. */
export type LessonContent = {
  title: string;
  description: string;
  learningObjectives: string[];
  difficulty: LessonDifficulty | null;
  topics: string[];
  prerequisites: string[];
  lessonContent: string;
  examples: LessonExample[];
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleTests: LessonSampleTest[];
  referenceSolution: LessonReferenceSolution | null;
  solutionExplanation: string;
  timeLimitMs: number;
  memoryLimitMb: number;
};

/** Dữ liệu hidden test trước khi ghi vào bảng LessonHiddenTest (server-only). */
export type LessonHiddenTestData = {
  input: string;
  output: string;
  kind: HiddenTestKind;
  points: number;
  order: number;
};

export type StoredLessonHiddenTest = LessonHiddenTestData & { id: string };

export type ValidationCheck = {
  name: string;
  status: ValidationCheckStatus;
  detail: string;
};

export type ValidationOverride = {
  confirmUnverified: true;
  overrideReason: string;
  adminId: string;
  publishedAt: string;
};

export type ValidationReport = {
  status: LessonValidationStatus;
  reason?: string;
  checks: ValidationCheck[];
  checkedAt: string;
  sandboxMode: LessonSandboxMode;
  regeneratedSection?: LessonSection;
  regeneratedAt?: string;
  editedAt?: string;
  override?: ValidationOverride;
};

export type LessonConfig = {
  aiConfigured: boolean;
  aiProvider: string | null;
  sandboxConfigured: boolean;
  sandboxMode: LessonSandboxMode;
  fallbackAvailable: true;
  message: string;
};

export type GenerateLessonRequest = {
  topic: string;
  language: LessonLanguage;
  difficulty: LessonDifficulty | null;
  mode: LessonMode;
  guidedNotes: string;
  source: LessonSource;
};

export type GeneratedLesson = {
  content: LessonContent;
  hiddenTests: LessonHiddenTestData[];
  generationMethod: LessonGenerationMethod;
  provider: string | null;
};

export type LessonDraftResponse = {
  id: string;
  topic: string;
  title: string;
  language: LessonLanguage;
  difficulty: LessonDifficulty | null;
  mode: string;
  generationMethod: string;
  provider: string | null;
  status: string;
  validationStatus: LessonValidationStatus;
  content: LessonContent;
  sampleTests: LessonSampleTest[];
  hiddenTestCount: number;
  validationReport: ValidationReport | null;
  problemId: string | null;
  createdAt: string;
  updatedAt: string;
};
