import type { Language } from "@prisma/client";
import { runCodeOnSamples } from "@/lib/ide-runner";
import { runReferenceCodeWithFallback } from "@/lib/judge";
import {
  lessonContentSchema,
  MAX_HIDDEN_TESTS,
  MAX_SAMPLES,
  MAX_SOURCE_BYTES,
  MAX_TEST_BYTES,
} from "./schemas";
import type {
  LessonContent,
  LessonHiddenTestData,
  LessonSandboxMode,
  ValidationCheck,
  ValidationReport,
  LessonValidationStatus as ValidationStatus,
} from "./types";

const RUN_BATCH_SIZE = 20;

/**
 * Bản sao của normalize/compareOutput trong src/lib/judge.ts (hai hàm đó không được export).
 * Giữ nguyên quy chuẩn so khớp của judge để báo cáo kiểm chứng không lệch với chấm thật.
 */
function normalize(s: string): string {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

function compareOutput(actual: string, expected: string): boolean {
  const normA = normalize(actual);
  const normE = normalize(expected);
  if (normA === normE) return true;
  const tokensA = normA.split(/\s+/).filter(Boolean);
  const tokensE = normE.split(/\s+/).filter(Boolean);
  if (tokensA.length !== tokensE.length) return false;
  return tokensA.every((token, index) => token === tokensE[index]);
}

function byteLength(value: string): number {
  return Buffer.byteLength(value, "utf8");
}

function normalizeInputKey(input: string): string {
  return normalize(input).replace(/\s+/g, " ");
}

export function getSandboxMode(): LessonSandboxMode {
  if (process.env.ENABLE_IDE_DOCKER_RUN === "true") return "docker";
  const cloudJudge = process.env.VERCEL === "1" ||
    /cloud|judge0|wandbox/i.test(process.env.JUDGE_MODE ?? "");
  return cloudJudge ? "cloud" : null;
}

export function isSandboxConfigured(): boolean {
  return getSandboxMode() !== null;
}

type RunnableTest = { id: string; input: string; output: string };

async function runBatch(
  mode: Exclude<LessonSandboxMode, null>,
  language: Language,
  source: string,
  tests: RunnableTest[],
  timeLimitMs: number,
): Promise<Map<string, { ok: boolean; output: string }>> {
  const outputs = new Map<string, { ok: boolean; output: string }>();
  if (mode === "docker") {
    const batch = tests.map((test) => ({ id: test.id, input: test.input }));
    const response = await runCodeOnSamples(language, source, batch, timeLimitMs);
    for (const item of response.results) {
      outputs.set(item.sampleId, {
        ok: item.result.verdict === "OK",
        output: item.result.output ?? "",
      });
    }
  } else {
    const results = await runReferenceCodeWithFallback(
      language,
      source,
      tests.map((test) => test.input),
      timeLimitMs,
      false,
    );
    tests.forEach((test, index) => {
      outputs.set(test.id, { ok: true, output: results[index] ?? "" });
    });
  }
  return outputs;
}

export async function validateLessonDraft(input: {
  content: LessonContent;
  hiddenTests: LessonHiddenTestData[];
}): Promise<{ status: ValidationStatus; report: ValidationReport }> {
  const checks: ValidationCheck[] = [];
  const checkedAt = new Date().toISOString();
  const sandboxMode = getSandboxMode();
  const contentCheck = lessonContentSchema.safeParse(input.content);
  if (!contentCheck.success) {
    checks.push({ name: "SCHEMA", status: "FAIL", detail: "Nội dung bài học không đúng schema bắt buộc." });
    return {
      status: "FAILED",
      report: { status: "FAILED", reason: "SCHEMA_INVALID", checks, checkedAt, sandboxMode },
    };
  }
  checks.push({ name: "SCHEMA", status: "PASS", detail: "Đủ các trường bắt buộc và đúng kiểu dữ liệu." });

  const content = contentCheck.data;
  const samples = content.sampleTests;
  const hidden = input.hiddenTests;

  const tooLarge = (value: string, limit: number) => byteLength(value) > limit;
  const limitProblems: string[] = [];
  if (content.referenceSolution && tooLarge(content.referenceSolution.source, MAX_SOURCE_BYTES)) {
    limitProblems.push("Mã lời giải vượt quá 64 KB.");
  }
  if (samples.length > MAX_SAMPLES) limitProblems.push(`Số sample vượt quá ${MAX_SAMPLES}.`);
  if (hidden.length > MAX_HIDDEN_TESTS) limitProblems.push(`Số hidden test vượt quá ${MAX_HIDDEN_TESTS}.`);
  for (const test of [...samples, ...hidden]) {
    if (tooLarge(test.input, MAX_TEST_BYTES) || tooLarge(test.output, MAX_TEST_BYTES)) {
      limitProblems.push("Có test vượt quá giới hạn 24 KB cho input hoặc output.");
      break;
    }
  }
  if (limitProblems.length > 0) {
    checks.push({ name: "LIMITS", status: "FAIL", detail: limitProblems[0] });
    return {
      status: "FAILED",
      report: { status: "FAILED", reason: "LIMIT_EXCEEDED", checks, checkedAt, sandboxMode },
    };
  }
  checks.push({ name: "LIMITS", status: "PASS", detail: "Kích thước nội dung và số lượng test nằm trong giới hạn." });

  const seen = new Set<string>();
  let duplicates = 0;
  for (const test of [...samples, ...hidden]) {
    const key = normalizeInputKey(test.input);
    if (seen.has(key)) duplicates += 1;
    else seen.add(key);
  }
  checks.push(duplicates > 0
    ? { name: "DEDUP", status: "WARN", detail: `Phát hiện ${duplicates} test trùng input sau khi chuẩn hóa; nên loại bỏ.` }
    : { name: "DEDUP", status: "PASS", detail: "Không có test nào trùng input." });

  const hasConstraints = content.constraints.trim().length > 0 &&
    !/chưa khai báo/i.test(content.constraints);
  checks.push(hasConstraints
    ? { name: "CONSTRAINTS", status: "PASS", detail: "Đã khai báo ràng buộc đầu vào." }
    : { name: "CONSTRAINTS", status: "WARN", detail: "Chưa khai báo ràng buộc rõ ràng." });

  const statementText = normalize(
    `${content.problemStatement}\n${content.inputFormat}\n${content.outputFormat}\n${content.constraints}`,
  ).replace(/\s+/g, " ");
  const missingSample = samples.find((sample) =>
    !statementText.includes(normalizeInputKey(sample.input)),
  );
  checks.push(samples.length === 0
    ? { name: "SAMPLE_IN_STATEMENT", status: "WARN", detail: "Chưa có sample test nào." }
    : missingSample
      ? { name: "SAMPLE_IN_STATEMENT", status: "WARN", detail: "Có sample chưa xuất hiện trong đề bài; hãy đối chiếu lại." }
      : { name: "SAMPLE_IN_STATEMENT", status: "PASS", detail: "Mọi sample đều xuất hiện trong đề bài." });

  const hasEdge = hidden.some((test) => test.kind === "edge");
  checks.push(hidden.length === 0
    ? { name: "EDGE_TESTS", status: "WARN", detail: "Chưa có hidden test." }
    : hasEdge
      ? { name: "EDGE_TESTS", status: "PASS", detail: "Bộ hidden test có ít nhất một test biên." }
      : { name: "EDGE_TESTS", status: "WARN", detail: "Bộ hidden test chưa có test biên (edge)." });

  const makeReport = (status: ValidationStatus, reason?: string): { status: ValidationStatus; report: ValidationReport } => ({
    status,
    report: { status, reason, checks, checkedAt, sandboxMode },
  });

  if (checks.some((check) => check.status === "FAIL")) {
    return makeReport("FAILED", "REQUIRED_STATIC_CHECK_FAILED");
  }

  if (!sandboxMode) {
    checks.push({ name: "SANDBOX", status: "SKIP", detail: "SANDBOX_NOT_CONFIGURED" });
    return makeReport("UNVERIFIED", "SANDBOX_NOT_CONFIGURED");
  }
  if (!content.referenceSolution) {
    checks.push({ name: "REFERENCE_SOLUTION", status: "SKIP", detail: "NO_REFERENCE_SOLUTION" });
    return makeReport("UNVERIFIED", "NO_REFERENCE_SOLUTION");
  }

  const language = content.referenceSolution.language;
  const source = content.referenceSolution.source;
  const timeLimitMs = Math.min(Math.max(content.timeLimitMs, 1), 3000);
  const sampleTests: RunnableTest[] = samples.map((test, index) => ({
    id: `s${index}`,
    input: test.input,
    output: test.output,
  }));
  const hiddenTests: RunnableTest[] = hidden.map((test, index) => ({
    id: `h${index}`,
    input: test.input,
    output: test.output,
  }));
  const allTests = [...sampleTests, ...hiddenTests];

  try {
    const actualOutputs = new Map<string, { ok: boolean; output: string }>();
    for (let offset = 0; offset < allTests.length; offset += RUN_BATCH_SIZE) {
      const batch = allTests.slice(offset, offset + RUN_BATCH_SIZE);
      const batchOutputs = await runBatch(sandboxMode, language, source, batch, timeLimitMs);
      for (const [id, result] of batchOutputs) actualOutputs.set(id, result);
    }

    const failuresFor = (tests: RunnableTest[]) => tests.filter((test) => {
      const actual = actualOutputs.get(test.id);
      return !actual || !actual.ok || !compareOutput(actual.output, test.output);
    }).length;

    const sampleFailures = failuresFor(sampleTests);
    const hiddenFailures = failuresFor(hiddenTests);

    checks.push(sampleFailures === 0
      ? { name: "SAMPLE_OUTPUTS", status: "PASS", detail: `Khớp toàn bộ ${sampleTests.length} sample.` }
      : { name: "SAMPLE_OUTPUTS", status: "FAIL", detail: `${sampleFailures}/${sampleTests.length} sample không khớp lời giải tham chiếu.` });
    checks.push(hiddenTests.length === 0
      ? { name: "HIDDEN_OUTPUTS", status: "SKIP", detail: "NO_HIDDEN_TESTS" }
      : hiddenFailures === 0
        ? { name: "HIDDEN_OUTPUTS", status: "PASS", detail: `Khớp toàn bộ ${hiddenTests.length} hidden test.` }
        : { name: "HIDDEN_OUTPUTS", status: "FAIL", detail: `${hiddenFailures}/${hiddenTests.length} hidden test không khớp lời giải tham chiếu.` });

    if (sampleFailures > 0) return makeReport("FAILED", "VALIDATION_FAILED");
    if (hiddenFailures > 0) return makeReport("FAILED", "VALIDATION_FAILED");
    if (hiddenTests.length === 0) return makeReport("SAMPLE_VERIFIED", "NO_HIDDEN_TESTS");
    return makeReport("VERIFIED");
  } catch {
    // Không log secret, mã nguồn hay nội dung hidden test; chỉ báo lỗi sandbox ở mức tổng quát.
    checks.push({ name: "SANDBOX_RUN", status: "FAIL", detail: "Sandbox không thể chạy lời giải tham chiếu." });
    return makeReport("FAILED", "RUNNER_ERROR");
  }
}
