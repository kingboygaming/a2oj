import type { ImportedProblemPackage } from "@/lib/problem-package";

// ---------------------------------------------------------------------------
// Feature flag & approved constants
// ---------------------------------------------------------------------------

/**
 * Returns whether the multi-file batch import feature is enabled.
 * Enabled by default unless `NEXT_PUBLIC_ENABLE_BATCH_IMPORT` is explicitly `"false"`.
 */
export function isBatchImportEnabled(): boolean {
  const value =
    typeof process !== "undefined"
      ? process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT
      : undefined;
  return value !== "false";
}

export const MAX_BATCH_FILES = 20;
export const WARN_BATCH_FILES = 10;
export const MAX_BATCH_ZIP_BYTES = 4 * 1024 * 1024; // 4 MB Vercel-safe direct upload
export const MAX_BATCH_TEXT_BYTES = 2 * 1024 * 1024; // 2 MB text cap in batch mode
export const MAX_BATCH_TOTAL_BYTES = 40 * 1024 * 1024; // 40 MB total batch raw bytes
export const TEXT_IMPORT_TIMEOUT_MS = 30_000;
export const ZIP_IMPORT_TIMEOUT_MS = 60_000;
export const DEFAULT_BATCH_CONCURRENCY = 1;
export const MAX_BATCH_CONCURRENCY = 2;
export const MAX_PREFLIGHT_SLUGS = 100;
export const ACCEPTED_BATCH_EXTENSIONS = [".zip", ".json", ".md", ".txt"] as const;
export const SLUG_REGEX = /^[a-z0-9-]+$/;
export const SAFE_IO_FILENAME_RE = /^(?!.*\.\.)[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/;

const MAX_RATE_LIMIT_DELAY_MS = 15_000;
const TRANSIENT_BASE_BACKOFF_MS = 500;
const TRANSIENT_JITTER_MS = 250;
const MAX_TAGS = 10;
const MIN_TAG_LENGTH = 2;
const MAX_TAG_LENGTH = 32;
const MIN_TITLE_LENGTH = 2;
const MAX_TITLE_LENGTH = 120;
const MIN_SLUG_LENGTH = 2;
const MAX_SLUG_LENGTH = 64;
const MIN_TIME_LIMIT_MS = 100;
const MAX_TIME_LIMIT_MS = 15_000;
const MIN_MEMORY_LIMIT_MB = 16;
const MAX_MEMORY_LIMIT_MB = 1024;
const MAX_IO_FILENAME_LENGTH = 100;
const MIN_STATEMENT_LENGTH = 10;

// ---------------------------------------------------------------------------
// Exported types
// ---------------------------------------------------------------------------

export type AcceptedBatchExtension = (typeof ACCEPTED_BATCH_EXTENSIONS)[number];

export type ImportErrorCode =
  | "AUTH_REQUIRED"
  | "ORIGIN_FORBIDDEN"
  | "UNSUPPORTED_FORMAT"
  | "INVALID_PACKAGE"
  | "VALIDATION_FAILED"
  | "SLUG_CONFLICT"
  | "PAYLOAD_TOO_LARGE"
  | "RATE_LIMITED"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "CANCELLED"
  | "SERVER_ERROR";

export type BatchItemStatus =
  | "queued"
  | "parsing"
  | "ready"
  | "needs-attention"
  | "uploading"
  | "succeeded"
  | "failed"
  | "skipped"
  | "cancelled";

export type BatchItemOverrides = {
  title: string;
  slug: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  scoringMode: "ICPC" | "VNOI";
  timeLimitMs: number;
  memoryLimitMb: number;
  tagsInput: string;
  ioMode: "STDIO" | "FILE";
  inputFile: string;
  outputFile: string;
  useSamplesAsTests: boolean;
};

export type BatchItemOverrideField = keyof BatchItemOverrides;

export type BatchDefaults = Partial<BatchItemOverrides> & {
  fileNameTemplate?: "SLUG_UPPER" | "CUSTOM";
  applyScope: "fill-empty" | "overwrite";
};

/** Exact match to `POST /api/problems/import` 201 response. */
export type ImportItemSuccess = {
  id: string;
  slug: string;
  title: string;
  published: boolean;
  sourceFormat: ImportedProblemPackage["sourceFormat"];
  sampleCount: number;
  hiddenTestCount: number;
  totalTestCases: number;
  warnings: string[];
};

export type ImportItemError = {
  error: string;
  code: ImportErrorCode;
  status?: number;
  retryAfterSeconds?: number;
  fieldErrors?: Record<string, string>;
};

export type BatchImportItem = {
  clientId: string;
  filename: string;
  normalizedKey: string;
  fileSizeBytes: number;
  fileExt: string;
  fileRef?: File;
  sourceFormat?: ImportedProblemPackage["sourceFormat"];
  statementMarkdown?: string;
  sampleCount: number;
  hiddenTestCount: number;
  totalTestCases: number;
  warnings: string[];
  validationErrors: string[];
  dbSlugExists: boolean;
  /** 1-based index of the earlier item in the batch sharing this slug. */
  duplicateSlugOf?: number;
  overrides: BatchItemOverrides;
  touchedFields: Partial<Record<BatchItemOverrideField, boolean>>;
  status: BatchItemStatus;
  attempt: number;
  result?: ImportItemSuccess;
  error?: ImportItemError;
};

export type RejectedFileEntry = {
  filename: string;
  reason: string;
};

export type BatchState = {
  items: BatchImportItem[];
  rejectedFiles: RejectedFileEntry[];
  skippedDuplicates: string[];
  isRunning: boolean;
  isPreflighting: boolean;
  concurrency: 1 | 2;
  notice?: string;
  completedRunAt?: number;
};

export type BatchSummary = {
  total: number;
  ready: number;
  needsAttention: number;
  uploading: number;
  succeeded: number;
  failed: number;
  skipped: number;
  cancelled: number;
  publishedCount: number;
  pendingCount: number;
};

export type DedupeIncomingResult<T extends { name: string; size: number }> = {
  accepted: T[];
  skippedDuplicates: string[];
  rejectedUnsupported: RejectedFileEntry[];
  rejectedOversized: RejectedFileEntry[];
  rejectedTotalLimit: RejectedFileEntry[];
  rejectedBatchCap: RejectedFileEntry[];
};

// ---------------------------------------------------------------------------
// Constants for internal checks
// ---------------------------------------------------------------------------

const VALID_ERROR_CODES = new Set<ImportErrorCode>([
  "AUTH_REQUIRED",
  "ORIGIN_FORBIDDEN",
  "UNSUPPORTED_FORMAT",
  "INVALID_PACKAGE",
  "VALIDATION_FAILED",
  "SLUG_CONFLICT",
  "PAYLOAD_TOO_LARGE",
  "RATE_LIMITED",
  "TIMEOUT",
  "NETWORK_ERROR",
  "CANCELLED",
  "SERVER_ERROR",
]);

const BIDI_OVERRIDE_RE = /[\u202A-\u202E\u2066-\u2069]/g;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F-\u009F]/g;
const CONTROL_CHARS_KEEP_WS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

export function normalizeFileKey(name: string, size: number): string {
  return `${name.normalize("NFC").toLowerCase()}::${size}`;
}

export function stripControlAndBidiChars(input: string, keepWhitespace = false): string {
  const controlRe = keepWhitespace ? CONTROL_CHARS_KEEP_WS_RE : CONTROL_CHARS_RE;
  return input.replace(BIDI_OVERRIDE_RE, "").replace(controlRe, "");
}

export function isSafeIoFilename(name: string): boolean {
  return SAFE_IO_FILENAME_RE.test(name);
}

export function parseTagsInput(tagsInput: string): { tags: string[]; errors: string[] } {
  const errors: string[] = [];
  const rawParts = tagsInput
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter((part) => part.length > 0);

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const tag of rawParts) {
    if (seen.has(tag)) continue;
    seen.add(tag);
    unique.push(tag);
  }

  const validTags: string[] = [];
  for (const tag of unique) {
    if (tag.length < MIN_TAG_LENGTH || tag.length > MAX_TAG_LENGTH) {
      errors.push(`Tag "${tag}" phải dài từ ${MIN_TAG_LENGTH} đến ${MAX_TAG_LENGTH} ký tự.`);
    } else {
      validTags.push(tag);
    }
  }

  if (unique.length > MAX_TAGS) {
    errors.push(`Tối đa ${MAX_TAGS} tag cho mỗi bài.`);
  }

  return { tags: validTags.slice(0, MAX_TAGS), errors };
}

function getLowerExtension(filename: string): string {
  const idx = filename.lastIndexOf(".");
  if (idx <= 0 && idx !== 0) return "";
  if (idx === -1) return "";
  return filename.slice(idx).toLowerCase();
}

function formatMb(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return Number.isInteger(mb) ? `${mb} MB` : `${mb.toFixed(1)} MB`;
}

function buildSlugUpperIoFilename(slug: string, ext: "INP" | "OUT"): string {
  const cleaned = slug
    .trim()
    .toUpperCase()
    .replace(/-/g, "")
    .replace(/[^A-Z0-9]/g, "");
  const stem = (cleaned || (ext === "INP" ? "INPUT" : "OUTPUT")).slice(0, MAX_IO_FILENAME_LENGTH - 4);
  return `${stem}.${ext}`;
}

export function validateItemOverrides(
  item: Pick<
    BatchImportItem,
    | "overrides"
    | "fileSizeBytes"
    | "fileExt"
    | "statementMarkdown"
    | "totalTestCases"
    | "dbSlugExists"
    | "duplicateSlugOf"
  >,
): string[] {
  const errors: string[] = [];
  const { overrides } = item;
  const ext = item.fileExt.toLowerCase();

  // Batch file size limits
  if (ext === ".zip") {
    if (item.fileSizeBytes > MAX_BATCH_ZIP_BYTES) {
      errors.push(`File ZIP vượt quá giới hạn ${formatMb(MAX_BATCH_ZIP_BYTES)} cho batch import.`);
    }
  } else if (item.fileSizeBytes > MAX_BATCH_TEXT_BYTES) {
    errors.push(`File text vượt quá giới hạn ${formatMb(MAX_BATCH_TEXT_BYTES)} cho batch import.`);
  }

  // Title (2..120)
  const title = overrides.title.trim();
  if (title.length < MIN_TITLE_LENGTH) {
    errors.push("Tiêu đề phải có ít nhất 2 ký tự.");
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.push("Tiêu đề tối đa 120 ký tự.");
  }

  // Slug (2..64, /^[a-z0-9-]+$/)
  const slug = overrides.slug.trim();
  if (slug.length < MIN_SLUG_LENGTH) {
    errors.push("Slug phải có ít nhất 2 ký tự.");
  } else if (slug.length > MAX_SLUG_LENGTH) {
    errors.push("Slug tối đa 64 ký tự.");
  } else if (!SLUG_REGEX.test(slug)) {
    errors.push("Slug chỉ được gồm chữ thường, số và dấu gạch nối.");
  }

  // Time limit (100..15000 integer)
  if (
    !Number.isInteger(overrides.timeLimitMs) ||
    overrides.timeLimitMs < MIN_TIME_LIMIT_MS ||
    overrides.timeLimitMs > MAX_TIME_LIMIT_MS
  ) {
    errors.push(`Giới hạn thời gian phải là số nguyên từ ${MIN_TIME_LIMIT_MS} đến ${MAX_TIME_LIMIT_MS} ms.`);
  }

  // Memory limit (16..1024 integer)
  if (
    !Number.isInteger(overrides.memoryLimitMb) ||
    overrides.memoryLimitMb < MIN_MEMORY_LIMIT_MB ||
    overrides.memoryLimitMb > MAX_MEMORY_LIMIT_MB
  ) {
    errors.push(`Giới hạn bộ nhớ phải là số nguyên từ ${MIN_MEMORY_LIMIT_MB} đến ${MAX_MEMORY_LIMIT_MB} MB.`);
  }

  // Tags
  const parsedTags = parseTagsInput(overrides.tagsInput);
  errors.push(...parsedTags.errors);

  // File I/O names
  if (overrides.ioMode === "FILE") {
    if (!isSafeIoFilename(overrides.inputFile)) {
      errors.push("Tên file input không hợp lệ.");
    }
    if (!isSafeIoFilename(overrides.outputFile)) {
      errors.push("Tên file output không hợp lệ.");
    }
  }

  // Statement (>= 10 chars)
  const statement = (item.statementMarkdown ?? "").trim();
  if (statement.length < MIN_STATEMENT_LENGTH) {
    errors.push("Đề bài (statement) phải có ít nhất 10 ký tự.");
  }

  // At least 1 test case
  if (item.totalTestCases < 1) {
    errors.push("Cần ít nhất 1 test case hoặc sample.");
  }

  // Conflicts
  if (item.dbSlugExists) {
    errors.push(`Slug "${slug || "(trống)"}" đã tồn tại trên hệ thống.`);
  }
  if (item.duplicateSlugOf !== undefined) {
    errors.push(`Slug "${slug || "(trống)"}" bị trùng với mục #${item.duplicateSlugOf} trong lô.`);
  }

  return errors;
}

const FROZEN_STATUSES = new Set<BatchItemStatus>([
  "uploading",
  "succeeded",
  "failed",
  "skipped",
  "cancelled",
  "queued",
  "parsing",
]);

function stringArraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * Flags intra-batch duplicate slugs (`duplicateSlugOf` is 1-based index of the first
 * non-skipped item using the same slug) and transitions editable items between
 * `"ready"` and `"needs-attention"`. Never touches uploading, succeeded, failed,
 * skipped, cancelled, queued, or parsing statuses.
 */
export function recomputeBatchConflicts(items: BatchImportItem[]): BatchImportItem[] {
  const firstIndexBySlug = new Map<string, number>();

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (item.status === "skipped") continue;
    const slug = item.overrides.slug.trim().toLowerCase();
    if (!slug) continue;
    if (!firstIndexBySlug.has(slug)) {
      firstIndexBySlug.set(slug, i + 1);
    }
  }

  return items.map((item, i) => {
    const itemNumber = i + 1;
    const slug = item.overrides.slug.trim().toLowerCase();
    const firstIndex = slug ? firstIndexBySlug.get(slug) : undefined;
    const duplicateSlugOf =
      item.status !== "skipped" && firstIndex !== undefined && firstIndex < itemNumber
        ? firstIndex
        : undefined;

    if (FROZEN_STATUSES.has(item.status)) {
      if (item.duplicateSlugOf === duplicateSlugOf) return item;
      return { ...item, duplicateSlugOf };
    }

    const validationErrors = validateItemOverrides({
      ...item,
      duplicateSlugOf,
    });
    const nextStatus: BatchItemStatus = validationErrors.length === 0 ? "ready" : "needs-attention";

    if (
      item.duplicateSlugOf === duplicateSlugOf &&
      item.status === nextStatus &&
      stringArraysEqual(item.validationErrors, validationErrors)
    ) {
      return item;
    }

    return {
      ...item,
      duplicateSlugOf,
      validationErrors,
      status: nextStatus,
    };
  });
}

const DEFAULT_PROTECTED_STATUSES = new Set<BatchItemStatus>([
  "uploading",
  "succeeded",
  "skipped",
]);

const OVERRIDE_KEYS: BatchItemOverrideField[] = [
  "title",
  "slug",
  "difficulty",
  "scoringMode",
  "timeLimitMs",
  "memoryLimitMb",
  "tagsInput",
  "ioMode",
  "inputFile",
  "outputFile",
  "useSamplesAsTests",
];

const STRING_OVERRIDE_KEYS = new Set<BatchItemOverrideField>([
  "title",
  "slug",
  "tagsInput",
  "inputFile",
  "outputFile",
]);

export function applyBatchDefaults(
  items: BatchImportItem[],
  defaults: BatchDefaults,
): BatchImportItem[] {
  const { applyScope, fileNameTemplate } = defaults;

  const updated = items.map((item) => {
    if (DEFAULT_PROTECTED_STATUSES.has(item.status)) return item;

    const nextOverrides: BatchItemOverrides = { ...item.overrides };
    const nextTouched: Partial<Record<BatchItemOverrideField, boolean>> = { ...item.touchedFields };
    let changed = false;

    for (const key of OVERRIDE_KEYS) {
      const value = defaults[key];
      if (value === undefined) continue;

      if (applyScope === "fill-empty") {
        if (nextTouched[key]) continue;
        if (STRING_OVERRIDE_KEYS.has(key)) {
          const current = String(nextOverrides[key] ?? "");
          if (current.trim().length > 0) continue;
        }
        if (nextOverrides[key] !== value) {
          (nextOverrides as Record<string, unknown>)[key] = value;
          changed = true;
        }
      } else {
        if (nextOverrides[key] !== value) {
          (nextOverrides as Record<string, unknown>)[key] = value;
          changed = true;
        }
        if (nextTouched[key]) {
          delete nextTouched[key];
          changed = true;
        }
      }
    }

    if (fileNameTemplate === "SLUG_UPPER" && nextOverrides.ioMode === "FILE") {
      const inp = buildSlugUpperIoFilename(nextOverrides.slug, "INP");
      const out = buildSlugUpperIoFilename(nextOverrides.slug, "OUT");

      if (applyScope === "fill-empty") {
        if (!nextTouched.inputFile && !nextOverrides.inputFile.trim()) {
          nextOverrides.inputFile = inp;
          changed = true;
        }
        if (!nextTouched.outputFile && !nextOverrides.outputFile.trim()) {
          nextOverrides.outputFile = out;
          changed = true;
        }
      } else {
        if (nextOverrides.inputFile !== inp) {
          nextOverrides.inputFile = inp;
          changed = true;
        }
        if (nextOverrides.outputFile !== out) {
          nextOverrides.outputFile = out;
          changed = true;
        }
        if (nextTouched.inputFile) {
          delete nextTouched.inputFile;
          changed = true;
        }
        if (nextTouched.outputFile) {
          delete nextTouched.outputFile;
          changed = true;
        }
      }
    }

    if (!changed) return item;
    return {
      ...item,
      overrides: nextOverrides,
      touchedFields: nextTouched,
    };
  });

  return recomputeBatchConflicts(updated);
}

export function dedupeIncomingFiles<T extends { name: string; size: number }>(
  existingKeys: Set<string>,
  files: T[],
  options?: { existingCount?: number; existingTotalBytes?: number },
): DedupeIncomingResult<T> {
  const seen = new Set<string>(existingKeys);
  const accepted: T[] = [];
  const skippedDuplicates: string[] = [];
  const rejectedUnsupported: RejectedFileEntry[] = [];
  const rejectedOversized: RejectedFileEntry[] = [];
  const rejectedTotalLimit: RejectedFileEntry[] = [];
  const rejectedBatchCap: RejectedFileEntry[] = [];

  let currentCount = options?.existingCount ?? existingKeys.size;
  let currentTotalBytes = options?.existingTotalBytes ?? 0;

  for (const file of files) {
    const key = normalizeFileKey(file.name, file.size);
    if (seen.has(key)) {
      skippedDuplicates.push(file.name);
      continue;
    }

    const ext = getLowerExtension(file.name);
    if (!(ACCEPTED_BATCH_EXTENSIONS as readonly string[]).includes(ext)) {
      rejectedUnsupported.push({
        filename: file.name,
        reason: `Định dạng không hỗ trợ. Chỉ chấp nhận: ${ACCEPTED_BATCH_EXTENSIONS.join(", ")}.`,
      });
      continue;
    }

    if (currentCount >= MAX_BATCH_FILES) {
      rejectedBatchCap.push({
        filename: file.name,
        reason: `Vượt quá giới hạn tối đa ${MAX_BATCH_FILES} file mỗi lô.`,
      });
      continue;
    }

    const maxBytes = ext === ".zip" ? MAX_BATCH_ZIP_BYTES : MAX_BATCH_TEXT_BYTES;
    if (file.size > maxBytes) {
      rejectedOversized.push({
        filename: file.name,
        reason:
          ext === ".zip"
            ? `File ZIP vượt quá giới hạn ${formatMb(MAX_BATCH_ZIP_BYTES)}.`
            : `File text vượt quá giới hạn ${formatMb(MAX_BATCH_TEXT_BYTES)}.`,
      });
      continue;
    }

    if (currentTotalBytes + file.size > MAX_BATCH_TOTAL_BYTES) {
      rejectedTotalLimit.push({
        filename: file.name,
        reason: `Tổng dung lượng lô vượt quá giới hạn ${formatMb(MAX_BATCH_TOTAL_BYTES)}.`,
      });
      continue;
    }

    seen.add(key);
    currentCount++;
    currentTotalBytes += file.size;
    accepted.push(file);
  }

  return {
    accepted,
    skippedDuplicates,
    rejectedUnsupported,
    rejectedOversized,
    rejectedTotalLimit,
    rejectedBatchCap,
  };
}

export function isRetriableError(error: ImportItemError): boolean {
  if (
    error.code === "RATE_LIMITED" ||
    error.code === "NETWORK_ERROR" ||
    error.code === "TIMEOUT"
  ) {
    return true;
  }
  if (
    error.code === "SERVER_ERROR" &&
    (error.status === 502 || error.status === 503 || error.status === 504)
  ) {
    return true;
  }
  return false;
}

function parseRetryAfterSeconds(header?: string | null): number | undefined {
  if (!header) return undefined;
  const trimmed = header.trim();
  if (!trimmed) return undefined;
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const secs = Number(trimmed);
    return Number.isFinite(secs) && secs >= 0 ? Math.ceil(secs) : undefined;
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, Math.ceil((dateMs - Date.now()) / 1000));
  }
  return undefined;
}

function extractFieldErrors(body: Record<string, unknown>): Record<string, string> | undefined {
  const raw =
    body.fieldErrors && typeof body.fieldErrors === "object"
      ? (body.fieldErrors as Record<string, unknown>)
      : body.details &&
          typeof body.details === "object" &&
          (body.details as Record<string, unknown>).fieldErrors &&
          typeof (body.details as Record<string, unknown>).fieldErrors === "object"
        ? ((body.details as Record<string, unknown>).fieldErrors as Record<string, unknown>)
        : undefined;

  if (!raw) return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === "string" && v.trim()) {
      out[k] = v;
    } else if (Array.isArray(v) && typeof v[0] === "string" && v[0].trim()) {
      out[k] = v[0];
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function defaultErrorMessageForStatus(status: number, code: ImportErrorCode): string {
  switch (code) {
    case "AUTH_REQUIRED":
      return "Cần đăng nhập để tiếp tục import.";
    case "ORIGIN_FORBIDDEN":
      return "Yêu cầu bị từ chối do nguồn truy cập không hợp lệ.";
    case "UNSUPPORTED_FORMAT":
      return "Định dạng file không được hỗ trợ.";
    case "INVALID_PACKAGE":
      return "Gói đề bài không hợp lệ hoặc bị hỏng.";
    case "VALIDATION_FAILED":
      return "Dữ liệu đề bài chưa hợp lệ.";
    case "SLUG_CONFLICT":
      return "Slug đã tồn tại trên hệ thống.";
    case "PAYLOAD_TOO_LARGE":
      return "File vượt quá giới hạn dung lượng máy chủ.";
    case "RATE_LIMITED":
      return "Quá nhiều yêu cầu. Vui lòng thử lại sau.";
    case "TIMEOUT":
      return "Yêu cầu import quá thời gian chờ.";
    case "NETWORK_ERROR":
      return "Lỗi kết nối mạng.";
    case "CANCELLED":
      return "Đã hủy import.";
    case "SERVER_ERROR":
      return `Lỗi máy chủ (${status}).`;
  }
}

export function classifyHttpError(
  status: number,
  body: unknown,
  retryAfterHeader?: string | null,
): ImportItemError {
  const rec =
    body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : undefined;

  const bodyCode =
    typeof rec?.code === "string" && VALID_ERROR_CODES.has(rec.code as ImportErrorCode)
      ? (rec.code as ImportErrorCode)
      : undefined;

  let code: ImportErrorCode;
  if (bodyCode) {
    code = bodyCode;
  } else if (status === 401) {
    code = "AUTH_REQUIRED";
  } else if (status === 403) {
    code = "ORIGIN_FORBIDDEN";
  } else if (status === 408) {
    code = "TIMEOUT";
  } else if (status === 409) {
    code = "SLUG_CONFLICT";
  } else if (status === 413) {
    code = "PAYLOAD_TOO_LARGE";
  } else if (status === 415) {
    code = "UNSUPPORTED_FORMAT";
  } else if (status === 429) {
    code = "RATE_LIMITED";
  } else if (status === 400 || status === 422) {
    code = "VALIDATION_FAILED";
  } else {
    code = "SERVER_ERROR";
  }

  const message =
    typeof rec?.error === "string" && rec.error.trim().length > 0
      ? rec.error.trim()
      : defaultErrorMessageForStatus(status, code);

  const retryAfterFromBody =
    typeof rec?.retryAfterSeconds === "number" &&
    Number.isFinite(rec.retryAfterSeconds) &&
    rec.retryAfterSeconds >= 0
      ? Math.ceil(rec.retryAfterSeconds)
      : undefined;

  const retryAfterSeconds = parseRetryAfterSeconds(retryAfterHeader) ?? retryAfterFromBody;
  const fieldErrors = rec ? extractFieldErrors(rec) : undefined;

  return {
    error: message,
    code,
    status,
    ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
    ...(fieldErrors ? { fieldErrors } : {}),
  };
}

export function formatBatchSummary(items: BatchImportItem[]): BatchSummary {
  let ready = 0;
  let needsAttention = 0;
  let uploading = 0;
  let succeeded = 0;
  let failed = 0;
  let skipped = 0;
  let cancelled = 0;
  let publishedCount = 0;
  let pendingCount = 0;

  for (const item of items) {
    switch (item.status) {
      case "queued":
      case "parsing":
        pendingCount++;
        break;
      case "ready":
        ready++;
        pendingCount++;
        break;
      case "needs-attention":
        needsAttention++;
        pendingCount++;
        break;
      case "uploading":
        uploading++;
        pendingCount++;
        break;
      case "succeeded":
        succeeded++;
        if (item.result?.published) publishedCount++;
        break;
      case "failed":
        failed++;
        break;
      case "skipped":
        skipped++;
        break;
      case "cancelled":
        cancelled++;
        break;
    }
  }

  return {
    total: items.length,
    ready,
    needsAttention,
    uploading,
    succeeded,
    failed,
    skipped,
    cancelled,
    publishedCount,
    pendingCount,
  };
}

// ---------------------------------------------------------------------------
// Queue reducer
// ---------------------------------------------------------------------------

export function createInitialBatchState(concurrency: 1 | 2 = DEFAULT_BATCH_CONCURRENCY): BatchState {
  return {
    items: [],
    rejectedFiles: [],
    skippedDuplicates: [],
    isRunning: false,
    isPreflighting: false,
    concurrency,
  };
}

export type BatchAction =
  | {
      type: "ADD_ITEMS";
      items: BatchImportItem[];
      rejectedFiles?: RejectedFileEntry[];
      skippedDuplicates?: string[];
      notice?: string;
    }
  | {
      type: "SET_PARSED_ITEM";
      clientId: string;
      sourceFormat: ImportedProblemPackage["sourceFormat"];
      statementMarkdown?: string;
      sampleCount: number;
      hiddenTestCount: number;
      totalTestCases: number;
      warnings: string[];
      overrides?: Partial<BatchItemOverrides>;
    }
  | {
      type: "SET_PARSE_ERROR";
      clientId: string;
      error: ImportItemError;
    }
  | {
      type: "UPDATE_OVERRIDE";
      clientId: string;
      patch: Partial<BatchItemOverrides>;
    }
  | {
      type: "APPLY_DEFAULTS";
      defaults: BatchDefaults;
    }
  | {
      type: "SET_PREFLIGHTING";
      isPreflighting: boolean;
    }
  | {
      type: "APPLY_PREFLIGHT_SLUGS";
      existingSlugs: string[];
    }
  | {
      type: "TOGGLE_SKIP";
      clientId: string;
    }
  | {
      type: "REORDER_ITEM";
      clientId: string;
      direction: "up" | "down";
    }
  | {
      type: "REMOVE_ITEM";
      clientId: string;
    }
  | {
      type: "CLEAR_FAILED_SKIPPED";
    }
  | {
      type: "CLEAR_ALL";
    }
  | {
      type: "START_RUN";
    }
  | {
      type: "MARK_UPLOADING";
      clientId: string;
      attempt: number;
    }
  | {
      type: "MARK_SUCCEEDED";
      clientId: string;
      result: ImportItemSuccess;
    }
  | {
      type: "MARK_FAILED";
      clientId: string;
      error: ImportItemError;
    }
  | {
      type: "MARK_CANCELLED";
      clientId: string;
      error?: ImportItemError;
    }
  | {
      type: "HALT_AUTH";
      clientId?: string;
      notice?: string;
    }
  | {
      type: "CANCEL_REMAINING";
      notice?: string;
    }
  | {
      type: "PREPARE_RETRY_FAILED";
    }
  | {
      type: "FINISH_RUN";
      completedRunAt?: number;
      notice?: string;
    }
  | {
      type: "SET_CONCURRENCY";
      concurrency: 1 | 2;
    }
  | {
      type: "SET_NOTICE";
      notice?: string;
    }
  | {
      type: "DISMISS_REJECTIONS";
    };

export function batchImportReducer(state: BatchState, action: BatchAction): BatchState {
  switch (action.type) {
    case "ADD_ITEMS": {
      const nextItems =
        action.items.length > 0
          ? recomputeBatchConflicts([...state.items, ...action.items])
          : state.items;
      return {
        ...state,
        items: nextItems,
        rejectedFiles: action.rejectedFiles
          ? [...state.rejectedFiles, ...action.rejectedFiles]
          : state.rejectedFiles,
        skippedDuplicates: action.skippedDuplicates
          ? [...state.skippedDuplicates, ...action.skippedDuplicates]
          : state.skippedDuplicates,
        ...(action.notice !== undefined ? { notice: action.notice } : {}),
      };
    }

    case "SET_PARSED_ITEM": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        if (item.status === "succeeded" || item.status === "uploading") return item;
        const nextOverrides: BatchItemOverrides = {
          ...item.overrides,
          ...(action.overrides ?? {}),
        };
        const nextStatus: BatchItemStatus =
          item.status === "skipped" ? "skipped" : "needs-attention";
        return {
          ...item,
          sourceFormat: action.sourceFormat,
          statementMarkdown: action.statementMarkdown,
          sampleCount: action.sampleCount,
          hiddenTestCount: action.hiddenTestCount,
          totalTestCases: action.totalTestCases,
          warnings: action.warnings,
          overrides: nextOverrides,
          error: undefined,
          status: nextStatus,
        };
      });
      return { ...state, items: recomputeBatchConflicts(items) };
    }

    case "SET_PARSE_ERROR": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        if (item.status === "succeeded" || item.status === "uploading") return item;
        return {
          ...item,
          status: "failed" as const,
          error: action.error,
          validationErrors: [action.error.error],
        };
      });
      return { ...state, items: recomputeBatchConflicts(items) };
    }

    case "UPDATE_OVERRIDE": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        if (item.status === "uploading" || item.status === "succeeded") return item;

        const nextOverrides: BatchItemOverrides = { ...item.overrides, ...action.patch };
        const nextTouched: Partial<Record<BatchItemOverrideField, boolean>> = {
          ...item.touchedFields,
        };
        for (const key of Object.keys(action.patch) as BatchItemOverrideField[]) {
          if (action.patch[key] !== undefined) {
            nextTouched[key] = true;
          }
        }

        const slugChanged =
          action.patch.slug !== undefined &&
          action.patch.slug.trim().toLowerCase() !== item.overrides.slug.trim().toLowerCase();

        const nextStatus: BatchItemStatus =
          item.status === "failed" || item.status === "cancelled"
            ? "needs-attention"
            : item.status;

        return {
          ...item,
          overrides: nextOverrides,
          touchedFields: nextTouched,
          dbSlugExists: slugChanged ? false : item.dbSlugExists,
          error: item.status === "failed" || item.status === "cancelled" ? undefined : item.error,
          status: nextStatus,
        };
      });
      return { ...state, items: recomputeBatchConflicts(items) };
    }

    case "APPLY_DEFAULTS": {
      return {
        ...state,
        items: applyBatchDefaults(state.items, action.defaults),
      };
    }

    case "SET_PREFLIGHTING": {
      return { ...state, isPreflighting: action.isPreflighting };
    }

    case "APPLY_PREFLIGHT_SLUGS": {
      const existing = new Set(action.existingSlugs.map((s) => s.trim().toLowerCase()));
      const items = state.items.map((item) => {
        if (item.status === "succeeded") return item;
        const slug = item.overrides.slug.trim().toLowerCase();
        const dbSlugExists = Boolean(slug && existing.has(slug));
        if (item.dbSlugExists === dbSlugExists) return item;
        return { ...item, dbSlugExists };
      });
      return {
        ...state,
        isPreflighting: false,
        items: recomputeBatchConflicts(items),
      };
    }

    case "TOGGLE_SKIP": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        if (item.status === "uploading" || item.status === "succeeded") return item;
        if (item.status === "skipped") {
          return { ...item, status: "needs-attention" as const, error: undefined };
        }
        return { ...item, status: "skipped" as const };
      });
      return { ...state, items: recomputeBatchConflicts(items) };
    }

    case "REORDER_ITEM": {
      const idx = state.items.findIndex((item) => item.clientId === action.clientId);
      if (idx === -1) return state;
      const targetIdx = action.direction === "up" ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= state.items.length) return state;
      const next = [...state.items];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return { ...state, items: recomputeBatchConflicts(next) };
    }

    case "REMOVE_ITEM": {
      const target = state.items.find((item) => item.clientId === action.clientId);
      if (!target || target.status === "uploading") return state;
      const next = state.items.filter((item) => item.clientId !== action.clientId);
      return { ...state, items: recomputeBatchConflicts(next) };
    }

    case "CLEAR_FAILED_SKIPPED": {
      const next = state.items.filter(
        (item) => item.status !== "failed" && item.status !== "skipped",
      );
      return { ...state, items: recomputeBatchConflicts(next) };
    }

    case "CLEAR_ALL": {
      return createInitialBatchState(state.concurrency);
    }

    case "START_RUN": {
      return {
        ...state,
        isRunning: true,
        notice: undefined,
        completedRunAt: undefined,
      };
    }

    case "MARK_UPLOADING": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        return {
          ...item,
          status: "uploading" as const,
          attempt: action.attempt,
          error: undefined,
        };
      });
      return { ...state, items };
    }

    case "MARK_SUCCEEDED": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        return {
          ...item,
          status: "succeeded" as const,
          result: action.result,
          error: undefined,
          validationErrors: [],
        };
      });
      return { ...state, items: recomputeBatchConflicts(items) };
    }

    case "MARK_FAILED": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        return {
          ...item,
          status: "failed" as const,
          error: action.error,
          dbSlugExists:
            action.error.code === "SLUG_CONFLICT" ? true : item.dbSlugExists,
        };
      });
      return { ...state, items: recomputeBatchConflicts(items) };
    }

    case "MARK_CANCELLED": {
      const items = state.items.map((item) => {
        if (item.clientId !== action.clientId) return item;
        if (item.status === "succeeded") return item;
        return {
          ...item,
          status: "cancelled" as const,
          error: action.error ?? {
            error: "Đã hủy import.",
            code: "CANCELLED",
          },
        };
      });
      return { ...state, items };
    }

    case "HALT_AUTH": {
      const authError: ImportItemError = {
        error: action.notice ?? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
        code: "AUTH_REQUIRED",
        status: 401,
      };
      const items = state.items.map((item) => {
        if (action.clientId && item.clientId === action.clientId) {
          return {
            ...item,
            status: "failed" as const,
            error: authError,
          };
        }
        if (item.status === "ready" || item.status === "queued") {
          return {
            ...item,
            status: "cancelled" as const,
            error: authError,
          };
        }
        return item;
      });
      return {
        ...state,
        isRunning: false,
        notice: authError.error,
        completedRunAt: Date.now(),
        items,
      };
    }

    case "CANCEL_REMAINING": {
      const cancelError: ImportItemError = {
        error: "Đã hủy import.",
        code: "CANCELLED",
      };
      const items = state.items.map((item) => {
        if (item.status === "ready" || item.status === "queued") {
          return {
            ...item,
            status: "cancelled" as const,
            error: cancelError,
          };
        }
        return item;
      });
      return {
        ...state,
        items,
        ...(action.notice !== undefined ? { notice: action.notice } : {}),
      };
    }

    case "PREPARE_RETRY_FAILED": {
      const items = state.items.map((item) => {
        if (item.status !== "failed") return item;
        return {
          ...item,
          status: "needs-attention" as const,
          error: undefined,
        };
      });
      return {
        ...state,
        notice: undefined,
        items: recomputeBatchConflicts(items),
      };
    }

    case "FINISH_RUN": {
      return {
        ...state,
        isRunning: false,
        completedRunAt: action.completedRunAt ?? Date.now(),
        ...(action.notice !== undefined ? { notice: action.notice } : {}),
      };
    }

    case "SET_CONCURRENCY": {
      return {
        ...state,
        concurrency: action.concurrency === 2 ? 2 : 1,
      };
    }

    case "SET_NOTICE": {
      return { ...state, notice: action.notice };
    }

    case "DISMISS_REJECTIONS": {
      return { ...state, rejectedFiles: [], skippedDuplicates: [] };
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Bounded-concurrency queue runner
// ---------------------------------------------------------------------------

export type RunBatchQueueOptions = {
  items: BatchImportItem[];
  concurrency: 1 | 2;
  signal: AbortSignal;
  executeItem: (item: BatchImportItem, signal: AbortSignal) => Promise<ImportItemSuccess>;
  onItemStart?: (clientId: string, attempt: number) => void;
  onItemSuccess?: (clientId: string, result: ImportItemSuccess) => void;
  onItemError?: (clientId: string, error: ImportItemError) => void;
  onItemCancelled?: (clientId: string, error: ImportItemError) => void;
  onAuthHalted?: (clientId: string, error: ImportItemError) => void;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
  maxTransientRetries?: number;
};

export type RunBatchQueueResult = {
  attempted: number;
  succeeded: number;
  failed: number;
  cancelled: number;
  authHalted: boolean;
};

function defaultSleep(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    if (signal?.aborted) {
      resolve();
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function isImportItemError(value: unknown): value is ImportItemError {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const rec = value as Record<string, unknown>;
  return (
    typeof rec.error === "string" &&
    typeof rec.code === "string" &&
    VALID_ERROR_CODES.has(rec.code as ImportErrorCode)
  );
}

function normalizeThrownError(err: unknown, aborted: boolean): ImportItemError {
  if (isImportItemError(err)) return err;
  if (aborted) {
    return { error: "Đã hủy import.", code: "CANCELLED" };
  }
  if (err && typeof err === "object" && "name" in err) {
    const name = String((err as { name?: unknown }).name);
    if (name === "AbortError") {
      return { error: "Đã hủy import.", code: "CANCELLED" };
    }
    if (name === "TimeoutError") {
      return { error: "Yêu cầu import quá thời gian chờ.", code: "TIMEOUT" };
    }
  }
  const message =
    err instanceof Error && err.message.trim().length > 0
      ? err.message
      : "Lỗi kết nối mạng khi import.";
  return { error: message, code: "NETWORK_ERROR" };
}

export async function runBatchQueue(
  options: RunBatchQueueOptions,
): Promise<RunBatchQueueResult> {
  const {
    items,
    concurrency,
    signal,
    executeItem,
    onItemStart,
    onItemSuccess,
    onItemError,
    onItemCancelled,
    onAuthHalted,
    sleep = defaultSleep,
    maxTransientRetries = 1,
  } = options;

  const readyItems = items.filter((item) => item.status === "ready");
  if (readyItems.length === 0) {
    return {
      attempted: 0,
      succeeded: 0,
      failed: 0,
      cancelled: 0,
      authHalted: false,
    };
  }

  const maxWorkers = Math.max(1, Math.min(MAX_BATCH_CONCURRENCY, Math.floor(concurrency)));
  const workerCount = Math.min(maxWorkers, readyItems.length);
  const maxRateLimitRetries = maxTransientRetries <= 0 ? 0 : 2;

  const internalController = new AbortController();
  const onExternalAbort = () => {
    internalController.abort();
  };
  if (signal.aborted) {
    internalController.abort();
  } else {
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  let nextIndex = 0;
  let authHalted = false;
  let authError: ImportItemError | undefined;
  let attempted = 0;
  let succeeded = 0;
  let failed = 0;
  let cancelled = 0;

  const cancelError: ImportItemError = { error: "Đã hủy import.", code: "CANCELLED" };

  async function worker(): Promise<void> {
    while (nextIndex < readyItems.length) {
      const item = readyItems[nextIndex++];

      if (authHalted) {
        cancelled++;
        onItemCancelled?.(item.clientId, authError ?? {
          error: "Phiên đăng nhập đã hết hạn.",
          code: "AUTH_REQUIRED",
          status: 401,
        });
        continue;
      }

      if (signal.aborted) {
        cancelled++;
        onItemCancelled?.(item.clientId, cancelError);
        continue;
      }

      let transientRetries = 0;
      let rateLimitRetries = 0;
      let attemptOffset = 0;

      while (true) {
        attemptOffset++;
        const attemptNumber = item.attempt + attemptOffset;
        attempted++;
        onItemStart?.(item.clientId, attemptNumber);

        try {
          const result = await executeItem(item, internalController.signal);
          succeeded++;
          onItemSuccess?.(item.clientId, result);
          break;
        } catch (rawErr) {
          const err = normalizeThrownError(rawErr, internalController.signal.aborted);

          if (err.code === "AUTH_REQUIRED") {
            failed++;
            onItemError?.(item.clientId, err);
            if (!authHalted) {
              authHalted = true;
              authError = err;
              internalController.abort();
              onAuthHalted?.(item.clientId, err);
            }
            break;
          }

          if (err.code === "CANCELLED" || internalController.signal.aborted) {
            cancelled++;
            onItemCancelled?.(item.clientId, authHalted && authError ? authError : cancelError);
            break;
          }

          if (isRetriableError(err)) {
            if (err.code === "RATE_LIMITED" && rateLimitRetries < maxRateLimitRetries) {
              rateLimitRetries++;
              const rawDelayMs = (err.retryAfterSeconds ?? 1) * 1000;
              const delayMs = Math.min(MAX_RATE_LIMIT_DELAY_MS, Math.max(0, rawDelayMs));
              await sleep(delayMs, internalController.signal);
              if (authHalted || internalController.signal.aborted) {
                cancelled++;
                onItemCancelled?.(
                  item.clientId,
                  authHalted && authError ? authError : cancelError,
                );
                break;
              }
              continue;
            }

            if (err.code !== "RATE_LIMITED" && transientRetries < maxTransientRetries) {
              transientRetries++;
              const baseDelay = TRANSIENT_BASE_BACKOFF_MS * 2 ** (transientRetries - 1);
              const jitter = Math.floor(Math.random() * TRANSIENT_JITTER_MS);
              await sleep(baseDelay + jitter, internalController.signal);
              if (authHalted || internalController.signal.aborted) {
                cancelled++;
                onItemCancelled?.(
                  item.clientId,
                  authHalted && authError ? authError : cancelError,
                );
                break;
              }
              continue;
            }
          }

          failed++;
          onItemError?.(item.clientId, err);
          break;
        }
      }
    }
  }

  try {
    await Promise.all(Array.from({ length: workerCount }, () => worker()));
  } finally {
    signal.removeEventListener("abort", onExternalAbort);
  }

  return {
    attempted,
    succeeded,
    failed,
    cancelled,
    authHalted,
  };
}

// ---------------------------------------------------------------------------
// Preflight helper
// ---------------------------------------------------------------------------

export async function fetchPreflightExistingSlugs(
  slugs: string[],
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<string[]> {
  const uniqueSlugs: string[] = [];
  const seen = new Set<string>();
  for (const raw of slugs) {
    const slug = raw.trim().toLowerCase();
    if (!slug || seen.has(slug)) continue;
    if (slug.length < MIN_SLUG_LENGTH || slug.length > MAX_SLUG_LENGTH || !SLUG_REGEX.test(slug)) {
      continue;
    }
    seen.add(slug);
    uniqueSlugs.push(slug);
  }

  if (uniqueSlugs.length === 0) return [];

  const existing = new Set<string>();
  for (let i = 0; i < uniqueSlugs.length; i += MAX_PREFLIGHT_SLUGS) {
    const chunk = uniqueSlugs.slice(i, i + MAX_PREFLIGHT_SLUGS);
    const response = await fetchImpl("/api/problems/import/preflight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ slugs: chunk }),
      signal,
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      throw classifyHttpError(response.status, body, response.headers.get("retry-after"));
    }

    const found =
      body &&
      typeof body === "object" &&
      Array.isArray((body as { existingSlugs?: unknown }).existingSlugs)
        ? ((body as { existingSlugs: unknown[] }).existingSlugs)
        : [];
    for (const s of found) {
      if (typeof s === "string" && s.trim()) {
        existing.add(s.trim().toLowerCase());
      }
    }
  }

  return [...existing];
}
