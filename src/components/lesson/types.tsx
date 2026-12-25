"use client";

import type { CSSProperties, ReactNode } from "react";

export type LessonLanguage = "CPP" | "PYTHON";
export type LessonDifficulty = "EASY" | "MEDIUM" | "HARD" | null;
export type ValidationStatus = "UNVERIFIED" | "FAILED" | "SAMPLE_VERIFIED" | "VERIFIED";
export type LessonStatus = "DRAFT" | "PUBLISHED" | "PENDING_REVIEW" | string;
export type SourceChoice = "auto" | "template" | "llm";
export type GenerateMode = "QUICK" | "GUIDED";
export type RegenerateSection = "statement" | "samples" | "hidden" | "solution" | "explanation";

export interface LessonConfig {
  aiConfigured: boolean;
  aiProvider: string | null;
  sandboxConfigured: boolean;
  sandboxMode: "docker" | "cloud" | null;
  fallbackAvailable: boolean;
  message: string;
}

export interface LessonSampleTest {
  input: string;
  output: string;
  explanation?: string;
}

export interface LessonHiddenTest {
  input: string;
  output: string;
  kind?: string;
}

export interface LessonReferenceSolution {
  language?: LessonLanguage;
  source?: string;
}

export interface LessonExample {
  title?: string;
  code?: string;
  explanation?: string;
}

/** Both snake_case (Prisma columns) and camelCase (API projections) are tolerated. */
export interface LessonContent {
  title?: string;
  description?: string;
  topic?: string;
  lessonContent?: string;
  lesson_content?: string;
  problemStatement?: string;
  problem_statement?: string;
  inputFormat?: string;
  input_format?: string;
  outputFormat?: string;
  output_format?: string;
  constraints?: string;
  learningObjectives?: string[];
  learning_objectives?: string[];
  topics?: string[];
  prerequisites?: string[];
  examples?: LessonExample[];
  referenceSolution?: LessonReferenceSolution;
  reference_solution?: LessonReferenceSolution;
  solutionExplanation?: string;
  solution_explanation?: string;
  timeLimit?: number;
  timeLimitMs?: number;
  memoryLimit?: number;
  memoryLimitMb?: number;
  [key: string]: unknown;
}

export interface ValidationCheck {
  name?: string;
  label?: string;
  check?: string;
  item?: string;
  status?: string;
  result?: string;
  verdict?: string;
  details?: string;
  detail?: string;
  message?: string;
  reason?: string;
  at?: string;
  timestamp?: string;
  [key: string]: unknown;
}

export interface ValidationReport {
  checks?: ValidationCheck[];
  reason?: string;
  summary?: string;
  message?: string;
  [key: string]: unknown;
}

export interface DraftSummary {
  id: string;
  topic: string;
  title?: string;
  language?: LessonLanguage | string;
  difficulty?: LessonDifficulty;
  status?: LessonStatus;
  validationStatus?: ValidationStatus | string;
  generationMethod?: string;
  createdAt?: string;
  updatedAt?: string;
  problemId?: string | null;
  sampleTestCount?: number;
  hiddenTestCount?: number;
  [key: string]: unknown;
}

export interface LessonDraftDetail {
  id: string;
  topic?: string;
  title?: string;
  language?: LessonLanguage | string;
  difficulty?: LessonDifficulty;
  status?: LessonStatus;
  validationStatus?: ValidationStatus | string;
  validationReport?: ValidationReport | null;
  generationMethod?: string;
  problemId?: string | null;
  content?: LessonContent | null;
  sampleTests?: LessonSampleTest[];
  hiddenTestCount?: number;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface CurrentUser {
  id?: string;
  username?: string;
  displayName?: string | null;
  role?: string;
}

export const VALIDATION_LABELS: Record<ValidationStatus, string> = {
  VERIFIED: "VERIFIED · Đã kiểm chứng",
  SAMPLE_VERIFIED: "SAMPLE_VERIFIED · Mới kiểm chứng mẫu",
  UNVERIFIED: "UNVERIFIED · Chưa kiểm chứng",
  FAILED: "FAILED · Kiểm chứng thất bại",
};

export const VALIDATION_SHORT: Record<ValidationStatus, string> = {
  VERIFIED: "ĐÃ KIỂM CHỨNG",
  SAMPLE_VERIFIED: "KIỂM CHỨNG MẪU",
  UNVERIFIED: "CHƯA KIỂM CHỨNG",
  FAILED: "KIỂM CHỨNG THẤT BẠI",
};

export const GENERATION_STEPS = [
  "Soạn đề mục",
  "Viết nội dung",
  "Sinh lời giải",
  "Kiểm tra ví dụ",
] as const;

export const SECTION_LABELS: Record<RegenerateSection, string> = {
  statement: "Đề bài & I/O",
  samples: "Ví dụ & test mẫu",
  hidden: "Bộ test ẩn",
  solution: "Lời giải tham khảo",
  explanation: "Giải thích & lý thuyết",
};

export const SCOPE_OPTIONS = [
  { value: "outline", label: "Chỉ mục lục", section: "statement" as RegenerateSection },
  { value: "content", label: "Chỉ nội dung", section: "explanation" as RegenerateSection },
  { value: "solution", label: "Chỉ lời giải", section: "solution" as RegenerateSection },
  { value: "examples", label: "Chỉ ví dụ & test", section: "samples" as RegenerateSection },
];

export function normalizeStatus(value: unknown): ValidationStatus {
  const raw = typeof value === "string" ? value.toUpperCase() : "";
  if (raw === "VERIFIED") return "VERIFIED";
  if (raw === "SAMPLE_VERIFIED") return "SAMPLE_VERIFIED";
  if (raw === "FAILED") return "FAILED";
  return "UNVERIFIED";
}

export function stampColor(status: ValidationStatus): string {
  switch (status) {
    case "VERIFIED":
      return "var(--ds-success)";
    case "SAMPLE_VERIFIED":
      return "var(--ds-info)";
    case "FAILED":
      return "var(--ds-danger)";
    default:
      return "var(--ds-warning)";
  }
}

export function statusStampClass(status: ValidationStatus): string {
  switch (status) {
    case "VERIFIED":
      return "ds-stamp ds-stamp-success";
    case "FAILED":
      return "ds-stamp ds-stamp-danger";
    case "UNVERIFIED":
      return "ds-stamp ds-stamp-warning";
    default:
      return "ds-stamp";
  }
}

export function StatusStamp({
  status,
  short = false,
}: {
  status: ValidationStatus | string | undefined;
  short?: boolean;
}) {
  const normalized = normalizeStatus(status);
  return (
    <span
      className={statusStampClass(normalized)}
      style={normalized === "SAMPLE_VERIFIED" ? { color: "var(--ds-info)" } : undefined}
      title={VALIDATION_LABELS[normalized]}
    >
      {short ? VALIDATION_SHORT[normalized] : VALIDATION_LABELS[normalized]}
    </span>
  );
}

export function pickString(content: LessonContent | null | undefined, ...keys: string[]): string {
  if (!content) return "";
  for (const key of keys) {
    const value = content[key];
    if (typeof value === "string") return value;
  }
  return "";
}

export function pickArray(content: LessonContent | null | undefined, ...keys: string[]): string[] {
  if (!content) return [];
  for (const key of keys) {
    const value = content[key];
    if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  }
  return [];
}

export function getReferenceSolution(content: LessonContent | null | undefined): LessonReferenceSolution {
  if (!content) return {};
  return content.referenceSolution ?? content.reference_solution ?? {};
}

export function getSampleTests(data: unknown): LessonSampleTest[] {
  if (Array.isArray(data)) {
    return data.filter(
      (item): item is LessonSampleTest =>
        Boolean(item) && typeof item === "object" && typeof (item as LessonSampleTest).input === "string",
    );
  }
  return [];
}

export function getDraftList(data: unknown): DraftSummary[] {
  if (Array.isArray(data)) return data as DraftSummary[];
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    for (const key of ["drafts", "items", "lessons", "data"]) {
      if (Array.isArray(record[key])) return record[key] as DraftSummary[];
    }
  }
  return [];
}

export type CheckLevel = "PASS" | "WARN" | "FAIL" | "INFO";

export function checkLevel(status: unknown): CheckLevel {
  const raw = typeof status === "string" ? status.toUpperCase() : "";
  if (["FAIL", "FAILED", "ERROR", "BAD"].includes(raw)) return "FAIL";
  if (["WARN", "WARNING", "SKIP", "SKIPPED", "UNVERIFIED"].includes(raw)) return "WARN";
  if (["PASS", "PASSED", "OK", "SUCCESS", "TRUE"].includes(raw)) return "PASS";
  return "INFO";
}

export function checkLabel(check: ValidationCheck): string {
  return check.name ?? check.label ?? check.check ?? check.item ?? "Kiểm tra";
}

export function checkDetail(check: ValidationCheck): string {
  return check.details ?? check.detail ?? check.message ?? check.reason ?? "—";
}

export function checkVerdict(check: ValidationCheck): string {
  const raw = check.status ?? check.result ?? check.verdict ?? "INFO";
  return typeof raw === "string" ? raw.toUpperCase() : "INFO";
}

/** Aggregate check ledger to the weakest status; never rounds a verdict up. */
export function aggregateChecks(
  checks: ValidationCheck[],
  backendStatus: ValidationStatus,
): ValidationStatus {
  const levels = checks.map((check) => checkLevel(check.status ?? check.result ?? check.verdict));
  let weakest: ValidationStatus = backendStatus;
  if (levels.includes("FAIL")) weakest = "FAILED";
  else if (levels.includes("WARN")) weakest = backendStatus === "SAMPLE_VERIFIED" ? "SAMPLE_VERIFIED" : "UNVERIFIED";
  const rank: Record<ValidationStatus, number> = {
    VERIFIED: 0,
    SAMPLE_VERIFIED: 1,
    UNVERIFIED: 2,
    FAILED: 3,
  };
  return rank[weakest] >= rank[backendStatus] ? weakest : backendStatus;
}

export function checkColor(level: CheckLevel): string {
  switch (level) {
    case "PASS":
      return "var(--ds-success)";
    case "WARN":
      return "var(--ds-warning)";
    case "FAIL":
      return "var(--ds-danger)";
    default:
      return "var(--ds-info)";
  }
}

export interface ApiFailure {
  code: string;
  message?: string;
  status: number;
}

const CODE_MESSAGES: Record<string, string> = {
  UNAUTHORIZED: "Bạn cần đăng nhập để tiếp tục (UNAUTHORIZED).",
  FORBIDDEN: "Bạn không có quyền thực hiện thao tác này hoặc nguồn yêu cầu không hợp lệ (FORBIDDEN).",
  NOT_CONFIGURED:
    "Chưa cấu hình nhà cung cấp AI (NOT_CONFIGURED). Hãy dùng chế độ mẫu Template hoặc nhập tay; hệ thống không tự đổi nguồn sinh.",
  SANDBOX_NOT_CONFIGURED:
    "Chưa cấu hình sandbox để thực thi code (SANDBOX_NOT_CONFIGURED). Trạng thái kiểm chứng vẫn là CHƯA KIỂM CHỨNG.",
  TIMEOUT: "Nhà cung cấp vượt quá thời gian chờ (TIMEOUT). Vui lòng thử lại hoặc dùng chế độ mẫu.",
  PROVIDER_ERROR: "Nhà cung cấp AI báo lỗi (PROVIDER_ERROR). Vui lòng thử lại hoặc dùng chế độ mẫu.",
  INVALID_SCHEMA: "Kết quả sinh ra không đúng cấu trúc dữ liệu (INVALID_SCHEMA). Hãy thử lại.",
  RATE_LIMITED: "Đã vượt giới hạn số yêu cầu (RATE_LIMITED). Vui lòng đợi một lát rồi thử lại.",
  VALIDATION_FAILED: "Có kiểm tra bắt buộc thất bại (VALIDATION_FAILED). Xem bảng chi tiết kiểm chứng.",
};

export function describeApiError(code: string, apiMessage: string | undefined, status: number): string {
  const base = CODE_MESSAGES[code.toUpperCase()] ?? "Yêu cầu không thành công.";
  const detail = apiMessage && apiMessage !== code ? apiMessage : "";
  const suffix = status ? ` [HTTP ${status}${code ? ` · ${code}` : ""}]` : code ? ` [${code}]` : "";
  return detail ? `${base} Chi tiết máy chủ: ${detail}${suffix}` : `${base}${suffix}`;
}

export async function readApiJson(res: Response): Promise<Record<string, unknown>> {
  try {
    const body = await res.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function toApiFailure(res: Response, body: Record<string, unknown>): ApiFailure {
  const code = typeof body.code === "string" ? body.code : res.status ? `HTTP_${res.status}` : "UNKNOWN";
  const message =
    typeof body.error === "string"
      ? body.error
      : typeof body.message === "string"
        ? body.message
        : undefined;
  return { code, message, status: res.status };
}

export function recoveryKey(id: string): string {
  return `a2oj:lesson-draft:${id}`;
}

export interface RecoveryPayload {
  content?: LessonContent;
  sampleTests?: LessonSampleTest[];
  savedAt?: string;
}

export function readRecovery(id: string): RecoveryPayload | null {
  if (typeof window === "undefined" || !id) return null;
  try {
    const raw = window.localStorage.getItem(recoveryKey(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RecoveryPayload;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeRecovery(id: string, payload: RecoveryPayload): void {
  if (typeof window === "undefined" || !id) return;
  try {
    window.localStorage.setItem(recoveryKey(id), JSON.stringify({ ...payload, savedAt: new Date().toISOString() }));
  } catch {
    // Bộ nhớ trình duyệt đầy hoặc bị chặn — bỏ qua, không mất dữ liệu phía máy chủ.
  }
}

export function clearRecovery(id: string): void {
  if (typeof window === "undefined" || !id) return;
  try {
    window.localStorage.removeItem(recoveryKey(id));
  } catch {
    // Bỏ qua lỗi truy cập localStorage.
  }
}

export const PANEL_STYLE: CSSProperties = {
  transition: `border-color var(--ds-duration) var(--ds-ease), background-color var(--ds-duration) var(--ds-ease)`,
};

export function NoticeBanner({
  tone = "warning",
  title,
  children,
  action,
  testId,
}: {
  tone?: "warning" | "danger" | "info" | "success";
  title: string;
  children: ReactNode;
  action?: ReactNode;
  testId?: string;
}) {
  const color =
    tone === "danger"
      ? "var(--ds-danger)"
      : tone === "success"
        ? "var(--ds-success)"
        : tone === "info"
          ? "var(--ds-info)"
          : "var(--ds-warning)";
  return (
    <details className="ds-notice" open data-testid={testId}>
      <summary>
        <span className="ds-notice-title" style={{ color }}>
          {title}
        </span>
      </summary>
      <div className="ds-notice-body flex flex-wrap items-center gap-3">
        <span className="min-w-0 flex-1">{children}</span>
        {action}
      </div>
    </details>
  );
}

export function LoadingBlocks({ label = "Đang tải nội dung bài học" }: { label?: string }) {
  return (
    <div aria-busy="true" aria-live="polite" role="status" className="ds-panel-header flex-col items-start gap-3">
      <span className="sr-only">{label}</span>
      <div className="a2-skeleton a2-skeleton-title" />
      <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="a2-skeleton-panel">
          <div className="a2-skeleton a2-skeleton-title" />
          <div className="a2-skeleton a2-skeleton-line" />
          <div className="a2-skeleton a2-skeleton-line" style={{ width: "82%" }} />
          <div className="a2-skeleton a2-skeleton-line" style={{ width: "65%" }} />
        </div>
        <div className="a2-skeleton-panel">
          <div className="a2-skeleton a2-skeleton-block" />
        </div>
      </div>
    </div>
  );
}
