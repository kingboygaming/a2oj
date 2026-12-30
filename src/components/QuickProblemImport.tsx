"use client";

import { useCallback, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Download,
  FileArchive,
  FileCode2,
  FileText,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { Markdown } from "@/components/Markdown";
import { BatchProblemImport } from "@/components/BatchProblemImport";
import {
  SLUG_REGEX,
  TEXT_IMPORT_TIMEOUT_MS,
  ZIP_IMPORT_TIMEOUT_MS,
  classifyHttpError,
  isBatchImportEnabled,
  isSafeIoFilename,
  parseTagsInput,
} from "@/lib/batch-import";
import {
  AI_PROBLEM_CONVERSION_PROMPT,
  SAMPLE_PROBLEM_JSON,
  SAMPLE_PROBLEM_MARKDOWN,
  createSamplePackageZip,
  expandImportedTestCases,
  parseProblemPackageZip,
  parseProblemSource,
  slugifyProblemTitle,
  type ImportedProblemPackage,
} from "@/lib/problem-package";

type QuickOverrideState = {
  title: string;
  slug: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  timeLimitMs: number;
  memoryLimitMb: number;
  scoringMode: "ICPC" | "VNOI";
  ioMode: "STDIO" | "FILE";
  inputFile: string;
  outputFile: string;
  tagsInput: string;
  useSamplesAsTests: boolean;
};

const VERCEL_SAFE_PAYLOAD_BYTES = 4 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function buildInitialOverrides(pkg: ImportedProblemPackage): QuickOverrideState {
  const title = pkg.title ?? "";
  return {
    title,
    slug: pkg.slug ?? (title ? slugifyProblemTitle(title) : ""),
    difficulty: pkg.difficulty ?? "EASY",
    timeLimitMs: pkg.timeLimitMs ?? 1000,
    memoryLimitMb: pkg.memoryLimitMb ?? 256,
    scoringMode: pkg.scoringMode ?? "ICPC",
    ioMode: pkg.ioMode ?? "STDIO",
    inputFile: pkg.inputFile ?? "",
    outputFile: pkg.outputFile ?? "",
    tagsInput: pkg.tags?.join(", ") ?? "",
    useSamplesAsTests: false,
  };
}

export function QuickProblemImport({
  onApplyToForm,
  canBatchImport = false,
}: {
  onApplyToForm: (pkg: ImportedProblemPackage, options: {
    title: string;
    slug: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    timeLimitMs: number;
    memoryLimitMb: number;
    scoringMode: "ICPC" | "VNOI";
    ioMode: "STDIO" | "FILE";
    inputFile: string;
    outputFile: string;
    tags: string[];
    useSamplesAsTests: boolean;
  }) => void;
  canBatchImport?: boolean;
}) {
  const router = useRouter();
  const batchFlagEnabled = isBatchImportEnabled();
  const batchAllowed = batchFlagEnabled && canBatchImport;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<"single" | "batch">("single");
  const [pendingBatchFiles, setPendingBatchFiles] = useState<File[] | undefined>(undefined);
  const [modeNotice, setModeNotice] = useState("");
  const [multiFileRestrictedNotice, setMultiFileRestrictedNotice] = useState("");
  const [dragging, setDragging] = useState(false);
  const [sourceText, setSourceText] = useState("");
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ImportedProblemPackage | null>(null);
  const [overrides, setOverrides] = useState<QuickOverrideState | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [parseError, setParseError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [pending, setPending] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [previewTab, setPreviewTab] = useState<"statement" | "samples">("statement");

  const handleConsumeInitialFiles = useCallback(() => {
    setPendingBatchFiles(undefined);
  }, []);

  function switchImportMode(nextMode: "single" | "batch") {
    if (nextMode === "batch" && !batchAllowed) return;
    setImportMode(nextMode);
    setMultiFileRestrictedNotice("");
    if (nextMode === "single") {
      setModeNotice("");
    }
  }

  function handleModeTabKeyDown(current: "single" | "batch", e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const next =
        e.key === "Home"
          ? "single"
          : e.key === "End"
            ? "batch"
            : current === "single"
              ? "batch"
              : "single";
      switchImportMode(next);
      document.getElementById(`quick-import-mode-tab-${next}`)?.focus();
    }
  }

  function handlePreviewTabKeyDown(current: "statement" | "samples", e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") {
      e.preventDefault();
      const next =
        e.key === "Home"
          ? "statement"
          : e.key === "End"
            ? "samples"
            : current === "statement"
              ? "samples"
              : "statement";
      setPreviewTab(next);
      document.getElementById(`quick-preview-tab-${next}`)?.focus();
    }
  }

  function handleIncomingFiles(files: File[]) {
    if (files.length === 0) return;
    setMultiFileRestrictedNotice("");

    if (files.length >= 2) {
      if (batchAllowed) {
        setPendingBatchFiles(files);
        setImportMode("batch");
        setModeNotice(`Đã chuyển sang chế độ hàng loạt (${files.length} file).`);
      } else if (!batchFlagEnabled) {
        setMultiFileRestrictedNotice(
          `Bạn đã chọn ${files.length} file. Chế độ nhập hàng loạt hiện đang tạm tắt — vui lòng chọn 1 file mỗi lần.`,
        );
      } else {
        setMultiFileRestrictedNotice(
          `Bạn đã chọn ${files.length} file. Chế độ nhập hàng loạt chỉ dành cho Giáo viên / Admin — vui lòng chọn 1 file mỗi lần.`,
        );
      }
      return;
    }

    void handleFile(files[0]);
  }

  function applyParsed(pkg: ImportedProblemPackage, file: File | null) {
    setParsed(pkg);
    setSourceFile(file);
    setOverrides(buildInitialOverrides(pkg));
    setSlugTouched(Boolean(pkg.slug));
    setParseError("");
    setSubmitError("");
  }

  async function handleFile(file?: File) {
    if (!file) return;
    setParseError("");
    setSubmitError("");
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".zip")) {
        const pkg = parseProblemPackageZip(new Uint8Array(await file.arrayBuffer()));
        setSourceText("");
        applyParsed(pkg, file);
      } else {
        const text = await file.text();
        setSourceText(text);
        const pkg = parseProblemSource(text, file.name);
        applyParsed(pkg, file);
      }
    } catch (err) {
      setParsed(null);
      setOverrides(null);
      setSourceFile(null);
      setParseError(err instanceof Error ? err.message : "Không thể đọc file.");
    }
  }

  function handleParseText(nextText?: string) {
    const raw = nextText ?? sourceText;
    setParseError("");
    setSubmitError("");
    if (!raw.trim()) {
      setParsed(null);
      setOverrides(null);
      return;
    }
    try {
      const pkg = parseProblemSource(raw);
      applyParsed(pkg, null);
    } catch (err) {
      setParsed(null);
      setOverrides(null);
      setParseError(err instanceof Error ? err.message : "Nội dung không hợp lệ.");
    }
  }

  function clearSource() {
    setSourceText("");
    setSourceFile(null);
    setParsed(null);
    setOverrides(null);
    setParseError("");
    setSubmitError("");
    setSlugTouched(false);
  }

  function downloadTemplateZip() {
    const bytes = createSamplePackageZip();
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const url = URL.createObjectURL(new Blob([copy], { type: "application/zip" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "a2oj-problem-template.zip";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copyAiPrompt() {
    try {
      await navigator.clipboard.writeText(AI_PROBLEM_CONVERSION_PROMPT);
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 2000);
    } catch {
      setParseError("Không thể copy tự động — hãy cấp quyền clipboard hoặc copy thủ công.");
    }
  }

  const expandedCases = useMemo(() => {
    if (!parsed || !overrides) return [];
    return expandImportedTestCases(parsed, { useSamplesAsTests: overrides.useSamplesAsTests });
  }, [parsed, overrides]);

  const stats = useMemo(() => {
    const sampleCount = expandedCases.filter((c) => c.isSample).length;
    const hiddenCount = expandedCases.filter((c) => !c.isSample).length;
    const totalPoints = expandedCases
      .filter((c) => (hiddenCount > 0 ? !c.isSample : true))
      .reduce((sum, c) => sum + c.points, 0);
    const estimatedBytes = sourceFile
      ? sourceFile.size
      : new TextEncoder().encode(sourceText).byteLength;
    return { sampleCount, hiddenCount, totalPoints, estimatedBytes };
  }, [expandedCases, sourceFile, sourceText]);

  function parsedTags(input: string): string[] {
    return [...new Set(input.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 10);
  }

  async function createImmediately() {
    if (!parsed || !overrides) return;
    setSubmitError("");
    const title = overrides.title.trim();
    const slug = overrides.slug.trim().toLowerCase();
    if (title.length < 2 || title.length > 120) {
      setSubmitError("Tiêu đề phải dài từ 2 đến 120 ký tự.");
      return;
    }
    if (slug.length < 2 || slug.length > 64 || !SLUG_REGEX.test(slug)) {
      setSubmitError("Slug phải dài từ 2 đến 64 ký tự và chỉ gồm chữ thường, số, dấu gạch nối.");
      return;
    }
    if (!Number.isInteger(overrides.timeLimitMs) || overrides.timeLimitMs < 100 || overrides.timeLimitMs > 15000) {
      setSubmitError("Time limit phải là số nguyên từ 100 đến 15000 ms.");
      return;
    }
    if (!Number.isInteger(overrides.memoryLimitMb) || overrides.memoryLimitMb < 16 || overrides.memoryLimitMb > 1024) {
      setSubmitError("Memory limit phải là số nguyên từ 16 đến 1024 MB.");
      return;
    }
    if (overrides.ioMode === "FILE") {
      if (overrides.inputFile.trim() && !isSafeIoFilename(overrides.inputFile.trim())) {
        setSubmitError("Tên file input không hợp lệ.");
        return;
      }
      if (overrides.outputFile.trim() && !isSafeIoFilename(overrides.outputFile.trim())) {
        setSubmitError("Tên file output không hợp lệ.");
        return;
      }
    }
    const tagCheck = parseTagsInput(overrides.tagsInput);
    if (tagCheck.errors.length > 0) {
      setSubmitError(tagCheck.errors.join(" "));
      return;
    }
    if (!parsed.statement?.trim() || parsed.statement.trim().length < 10) {
      setSubmitError("Đề bài (statement) cần ít nhất 10 ký tự. Hãy đưa vào form chi tiết để bổ sung hoặc cập nhật file.");
      return;
    }
    if (expandedCases.length === 0) {
      setSubmitError("Cần ít nhất 1 sample hoặc test case để tạo bài.");
      return;
    }

    const isZip = Boolean(sourceFile && sourceFile.name.toLowerCase().endsWith(".zip"));
    const timeoutMs = isZip ? ZIP_IMPORT_TIMEOUT_MS : TEXT_IMPORT_TIMEOUT_MS;
    const timeoutController = new AbortController();
    let didTimeout = false;
    const timer = window.setTimeout(() => {
      didTimeout = true;
      timeoutController.abort();
    }, timeoutMs);

    setPending(true);
    try {
      let res: Response;
      if (sourceFile) {
        const formData = new FormData();
        formData.set("file", sourceFile);
        formData.set("title", title);
        formData.set("slug", slug);
        formData.set("difficulty", overrides.difficulty);
        formData.set("timeLimitMs", String(overrides.timeLimitMs));
        formData.set("memoryLimitMb", String(overrides.memoryLimitMb));
        formData.set("scoringMode", overrides.scoringMode);
        formData.set("ioMode", overrides.ioMode);
        if (overrides.ioMode === "FILE") {
          if (overrides.inputFile.trim()) formData.set("inputFile", overrides.inputFile.trim());
          if (overrides.outputFile.trim()) formData.set("outputFile", overrides.outputFile.trim());
        }
        if (tagCheck.tags.length > 0) {
          formData.set("tags", tagCheck.tags.join(","));
        } else if (parsed.tags && parsed.tags.length > 0) {
          formData.set("tags", "[]");
        }
        formData.set("useSamplesAsTests", overrides.useSamplesAsTests ? "true" : "false");

        res = await fetch("/api/problems/import", {
          method: "POST",
          body: formData,
          signal: timeoutController.signal,
        });
      } else {
        res = await fetch("/api/problems/import", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: sourceText,
            useSamplesAsTests: overrides.useSamplesAsTests,
            overrides: {
              title,
              slug,
              difficulty: overrides.difficulty,
              timeLimitMs: overrides.timeLimitMs,
              memoryLimitMb: overrides.memoryLimitMb,
              scoringMode: overrides.scoringMode,
              ioMode: overrides.ioMode,
              inputFile: overrides.ioMode === "FILE" ? overrides.inputFile.trim() || null : null,
              outputFile: overrides.ioMode === "FILE" ? overrides.outputFile.trim() || null : null,
              tags: tagCheck.tags,
            },
          }),
          signal: timeoutController.signal,
        });
      }

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const classified = classifyHttpError(res.status, data, res.headers.get("retry-after"));
        if (classified.code === "RATE_LIMITED" && classified.retryAfterSeconds !== undefined) {
          setSubmitError(`${classified.error} (thử lại sau ${classified.retryAfterSeconds}s).`);
        } else {
          setSubmitError(classified.error);
        }
        return;
      }
      if (!data || typeof data.slug !== "string") {
        setSubmitError("Phản hồi từ máy chủ không hợp lệ.");
        return;
      }
      router.push(`/problems/${data.slug}`);
      router.refresh();
    } catch (err) {
      if (didTimeout || (err instanceof DOMException && err.name === "TimeoutError")) {
        setSubmitError(`Tạo bài quá thời gian chờ (${Math.round(timeoutMs / 1000)}s). Hãy giảm kích thước gói dữ liệu hoặc thử lại.`);
      } else {
        setSubmitError(err instanceof Error ? err.message : "Không thể kết nối máy chủ.");
      }
    } finally {
      window.clearTimeout(timer);
      setPending(false);
    }
  }

  function handleSendToForm() {
    if (!parsed || !overrides) return;
    onApplyToForm(parsed, {
      ...overrides,
      tags: parsedTags(overrides.tagsInput),
    });
  }

  const formatLabels: Record<ImportedProblemPackage["sourceFormat"], string> = {
    A2OJ_ZIP: "A2OJ ZIP Package",
    POLYGON_XML_ZIP: "Polygon ZIP",
    TEST_ARCHIVE_ZIP: "Themis / Test ZIP",
    A2OJ_JSON: "JSON 1 file",
    A2OJ_MARKDOWN: "Markdown 1 file",
  };

  return (
    <div className="mt-5 space-y-5">
      <div role="status" aria-live="polite" className="sr-only">
        {modeNotice}
      </div>

      {batchAllowed && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Chế độ import nhanh"
            className="inline-flex rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface)] p-1 text-xs"
          >
            <button
              id="quick-import-mode-tab-single"
              type="button"
              role="tab"
              aria-selected={importMode === "single"}
              aria-controls="quick-import-mode-panel-single"
              tabIndex={importMode === "single" ? 0 : -1}
              onClick={() => switchImportMode("single")}
              onKeyDown={(e) => handleModeTabKeyDown("single", e)}
              className={`min-h-9 rounded-md px-3 py-1.5 font-medium transition-colors ${
                importMode === "single"
                  ? "bg-[var(--ds-accent)] text-[#0d141b]"
                  : "text-[var(--ds-muted)] hover:text-[var(--ds-text-strong)]"
              }`}
            >
              1 bài
            </button>
            <button
              id="quick-import-mode-tab-batch"
              type="button"
              role="tab"
              aria-selected={importMode === "batch"}
              aria-controls="quick-import-mode-panel-batch"
              tabIndex={importMode === "batch" ? 0 : -1}
              onClick={() => switchImportMode("batch")}
              onKeyDown={(e) => handleModeTabKeyDown("batch", e)}
              className={`min-h-9 rounded-md px-3 py-1.5 font-medium transition-colors ${
                importMode === "batch"
                  ? "bg-[var(--ds-accent)] text-[#0d141b]"
                  : "text-[var(--ds-muted)] hover:text-[var(--ds-text-strong)]"
              }`}
            >
              Nhiều file (hàng loạt)
            </button>
          </div>
          {importMode === "batch" && sourceText.trim().length > 0 && (
            <p className="text-xs text-[var(--ds-muted)]">
              Nội dung bạn đã dán ở tab &ldquo;1 bài&rdquo; vẫn được giữ nguyên.
            </p>
          )}
        </div>
      )}

      {batchAllowed && importMode === "batch" ? (
        <div
          id="quick-import-mode-panel-batch"
          role="tabpanel"
          aria-labelledby="quick-import-mode-tab-batch"
          className="space-y-3"
        >
          {modeNotice && (
            <p className="rounded-lg border border-[var(--ds-accent)]/35 bg-[var(--ds-surface-2)] px-3 py-2 text-xs text-[var(--ds-text)]">
              {modeNotice}
            </p>
          )}
          <BatchProblemImport
            onApplyToForm={onApplyToForm}
            initialFiles={pendingBatchFiles}
            onConsumeInitialFiles={handleConsumeInitialFiles}
          />
        </div>
      ) : (
        <div
          id="quick-import-mode-panel-single"
          role={batchAllowed ? "tabpanel" : undefined}
          aria-labelledby={batchAllowed ? "quick-import-mode-tab-single" : undefined}
          className="space-y-5"
        >
      <div className="rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--navy)]">
              Nhập toàn bộ đề bài từ 1 nguồn duy nhất
            </h2>
            <p className="mt-1 text-xs leading-5 text-[var(--muted)]">
              Hỗ trợ <strong>Markdown + frontmatter</strong>, <strong>JSON</strong>,{" "}
              <strong>ZIP A2OJ</strong>, <strong>Polygon ZIP</strong>, và{" "}
              <strong>ZIP test Themis/VNOI</strong> (<code>.inp/.out</code> hoặc <code>.in/.out</code>).
              Không cần nhập trùng ví dụ và test chấm.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="ds-btn ds-btn-sm ds-btn-secondary"
              onClick={() => {
                setSourceText(SAMPLE_PROBLEM_MARKDOWN);
                handleParseText(SAMPLE_PROBLEM_MARKDOWN);
              }}
            >
              <FileText aria-hidden="true" className="size-3.5" />
              Mẫu Markdown
            </button>
            <button
              type="button"
              className="ds-btn ds-btn-sm ds-btn-secondary"
              onClick={() => {
                setSourceText(SAMPLE_PROBLEM_JSON);
                handleParseText(SAMPLE_PROBLEM_JSON);
              }}
            >
              <FileCode2 aria-hidden="true" className="size-3.5" />
              Mẫu JSON
            </button>
            <button
              type="button"
              className="ds-btn ds-btn-sm ds-btn-secondary"
              onClick={downloadTemplateZip}
            >
              <Download aria-hidden="true" className="size-3.5" />
              ZIP mẫu
            </button>
            <button
              type="button"
              className="ds-btn ds-btn-sm ds-btn-ghost"
              onClick={copyAiPrompt}
            >
              {copiedPrompt ? (
                <>
                  <Check aria-hidden="true" className="size-3.5 text-emerald-500" />
                  Đã copy prompt
                </>
              ) : (
                <>
                  <Sparkles aria-hidden="true" className="size-3.5" />
                  Copy prompt AI
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          {/* Dropzone */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleIncomingFiles(Array.from(e.dataTransfer.files ?? []));
              }}
              className={`flex h-full min-h-[190px] w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent)] ${
                dragging
                  ? "border-[var(--teal)] bg-[var(--teal)]/10"
                  : "border-[var(--line)] hover:border-[var(--teal)]/60 hover:bg-[var(--background)]/40"
              }`}
            >
              {sourceFile ? (
                <>
                  <FileArchive className="size-7 text-[var(--teal)]" aria-hidden="true" />
                  <p className="mt-2 break-all text-sm font-medium text-[var(--navy)]">
                    {sourceFile.name}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {formatBytes(sourceFile.size)} · nhấn để chọn file khác
                  </p>
                </>
              ) : (
                <>
                  <Upload className="size-7 text-[var(--muted)]" aria-hidden="true" />
                  <p className="mt-2 text-sm font-medium text-[var(--navy)]">
                    Kéo thả file vào đây
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {batchAllowed
                      ? ".zip, .json, .md, .txt (thả ≥ 2 file để tự chuyển hàng loạt)"
                      : ".zip, .json, .md hoặc .txt"}
                  </p>
                </>
              )}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              tabIndex={-1}
              accept=".zip,.json,.md,.txt,application/zip,application/json,text/markdown,text/plain"
              className="sr-only"
              onChange={(e) => {
                handleIncomingFiles(Array.from(e.target.files ?? []));
                e.currentTarget.value = "";
              }}
            />
          </div>

          {/* Paste editor */}
          <div className="flex flex-col lg:col-span-8">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
              <label htmlFor="quick-import-source" className="font-medium text-[var(--navy)]">
                Hoặc dán trực tiếp Markdown / JSON
              </label>
              <div className="flex items-center gap-2">
                {(sourceText || sourceFile) && (
                  <button
                    type="button"
                    onClick={clearSource}
                    className="inline-flex items-center gap-1 text-[var(--muted)] hover:text-[var(--navy)]"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    Xóa
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleParseText()}
                  className="ds-btn ds-btn-sm ds-btn-secondary"
                >
                  Đọc & xem trước
                </button>
              </div>
            </div>
            <textarea
              id="quick-import-source"
              value={sourceText}
              onChange={(e) => {
                setSourceText(e.target.value);
                if (sourceFile) setSourceFile(null);
              }}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text");
                if (pasted && (pasted.trim().startsWith("{") || /^---\n/.test(pasted) || /===\s*(sample|test)/i.test(pasted))) {
                  window.setTimeout(() => handleParseText(pasted), 0);
                }
              }}
              spellCheck={false}
              rows={9}
              placeholder={`---\ntitle: Tên bài\ndifficulty: EASY\ntimeLimitMs: 1000\n---\n\nMô tả đề bài với $LaTeX$...\n\n=== sample+test\n--- in\n1 2\n--- out\n3\n=== test points=100\n--- in\n5 7\n--- out\n12`}
              className="w-full flex-1 rounded-lg border border-[var(--line)] bg-[var(--background)] p-3 font-mono text-xs leading-5 text-[var(--ink)] focus:border-[var(--teal)] focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-[var(--muted)]">
              Mẹo: dùng <code>=== sample+test</code> để vừa hiển thị làm ví dụ vừa chấm điểm mà không phải nhập hai lần.
            </p>
          </div>
        </div>

        {multiFileRestrictedNotice && (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-lg border border-[var(--ds-warning)]/40 bg-[var(--ds-surface-2)] p-3 text-xs text-[var(--ds-warning)]"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{multiFileRestrictedNotice}</span>
          </div>
        )}

        {parseError && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{parseError}</span>
          </div>
        )}
      </div>

      {/* Live Preview & Quick Overrides */}
      {parsed && overrides && (
        <section className="space-y-4 rounded-xl border border-[var(--teal)]/40 bg-[var(--paper)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="ds-badge ds-badge-accent">{formatLabels[parsed.sourceFormat]}</span>
              <span className="ds-badge">{stats.sampleCount} ví dụ</span>
              <span className="ds-badge">{stats.hiddenCount} test ẩn</span>
              <span className="ds-badge ds-mono">{stats.totalPoints} điểm</span>
              <span className="text-xs text-[var(--muted)]">{formatBytes(stats.estimatedBytes)}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSendToForm}
                className="ds-btn ds-btn-sm ds-btn-secondary"
              >
                Đưa vào form chi tiết
                <ArrowRight aria-hidden="true" className="size-3.5" />
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => void createImmediately()}
                className="ds-btn ds-btn-sm ds-btn-primary"
              >
                {pending ? "Đang tạo bài..." : "Tạo bài ngay"}
              </button>
            </div>
          </div>

          {stats.estimatedBytes > VERCEL_SAFE_PAYLOAD_BYTES && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                Dung lượng gói dữ liệu ({formatBytes(stats.estimatedBytes)}) gần hoặc vượt giới hạn 4.5 MB của Vercel Serverless. Nếu lưu lỗi 413, hãy nén ZIP hoặc giảm kích thước test lớn.
              </span>
            </div>
          )}

          {parsed.warnings.length > 0 && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <ul className="list-disc space-y-1 pl-4">
                {parsed.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Quick Metadata Tweaks */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-xs font-medium text-[var(--muted)] sm:col-span-2">
              Tiêu đề
              <input
                type="text"
                value={overrides.title}
                onChange={(e) => {
                  const nextTitle = e.target.value;
                  setOverrides((prev) =>
                    prev
                      ? {
                          ...prev,
                          title: nextTitle,
                          slug: slugTouched ? prev.slug : slugifyProblemTitle(nextTitle),
                        }
                      : prev,
                  );
                }}
                placeholder="Ví dụ: Tổng hai số"
                className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--ink)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--muted)] sm:col-span-2">
              Slug
              <input
                type="text"
                value={overrides.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setOverrides((prev) =>
                    prev ? { ...prev, slug: e.target.value.toLowerCase() } : prev,
                  );
                }}
                placeholder="tong-hai-so"
                className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 font-mono text-sm text-[var(--ink)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--muted)]">
              Độ khó
              <select
                value={overrides.difficulty}
                onChange={(e) =>
                  setOverrides((prev) =>
                    prev
                      ? { ...prev, difficulty: e.target.value as "EASY" | "MEDIUM" | "HARD" }
                      : prev,
                  )
                }
                className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--ink)]"
              >
                <option value="EASY">Dễ</option>
                <option value="MEDIUM">Trung bình</option>
                <option value="HARD">Khó</option>
              </select>
            </label>
            <label className="text-xs font-medium text-[var(--muted)]">
              Kiểu chấm điểm
              <select
                value={overrides.scoringMode}
                onChange={(e) =>
                  setOverrides((prev) =>
                    prev ? { ...prev, scoringMode: e.target.value as "ICPC" | "VNOI" } : prev,
                  )
                }
                className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--ink)]"
              >
                <option value="ICPC">ICPC</option>
                <option value="VNOI">VNOI</option>
              </select>
            </label>
            <label className="text-xs font-medium text-[var(--muted)]">
              Time limit (ms)
              <input
                type="number"
                min={100}
                max={15000}
                value={overrides.timeLimitMs}
                onChange={(e) =>
                  setOverrides((prev) =>
                    prev ? { ...prev, timeLimitMs: Number(e.target.value) } : prev,
                  )
                }
                className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--ink)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--muted)]">
              Memory limit (MB)
              <input
                type="number"
                min={16}
                max={1024}
                value={overrides.memoryLimitMb}
                onChange={(e) =>
                  setOverrides((prev) =>
                    prev ? { ...prev, memoryLimitMb: Number(e.target.value) } : prev,
                  )
                }
                className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--ink)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--muted)] sm:col-span-2">
              Tags (phân cách bởi dấu phẩy)
              <input
                type="text"
                value={overrides.tagsInput}
                onChange={(e) =>
                  setOverrides((prev) =>
                    prev ? { ...prev, tagsInput: e.target.value } : prev,
                  )
                }
                placeholder="math, implementation"
                className="mt-1 w-full rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--ink)]"
              />
            </label>
            <label className="text-xs font-medium text-[var(--muted)] sm:col-span-2">
              I/O Mode
              <div className="mt-1 flex items-center gap-2">
                <select
                  value={overrides.ioMode}
                  onChange={(e) =>
                    setOverrides((prev) =>
                      prev ? { ...prev, ioMode: e.target.value as "STDIO" | "FILE" } : prev,
                    )
                  }
                  className="rounded-md border border-[var(--line)] bg-[var(--background)] px-2.5 py-1.5 text-sm text-[var(--ink)]"
                >
                  <option value="STDIO">stdin / stdout</option>
                  <option value="FILE">File (.INP / .OUT)</option>
                </select>
                {overrides.ioMode === "FILE" && (
                  <>
                    <input
                      type="text"
                      value={overrides.inputFile}
                      onChange={(e) =>
                        setOverrides((prev) =>
                          prev ? { ...prev, inputFile: e.target.value } : prev,
                        )
                      }
                      placeholder="BAI.INP"
                      className="w-28 rounded-md border border-[var(--line)] bg-[var(--background)] px-2 py-1.5 font-mono text-xs text-[var(--ink)]"
                    />
                    <input
                      type="text"
                      value={overrides.outputFile}
                      onChange={(e) =>
                        setOverrides((prev) =>
                          prev ? { ...prev, outputFile: e.target.value } : prev,
                        )
                      }
                      placeholder="BAI.OUT"
                      className="w-28 rounded-md border border-[var(--line)] bg-[var(--background)] px-2 py-1.5 font-mono text-xs text-[var(--ink)]"
                    />
                  </>
                )}
              </div>
            </label>
          </div>

          {parsed.samples.length > 0 && parsed.tests.length > 0 && (
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[var(--line)] bg-[var(--background)]/50 p-3 text-xs">
              <input
                type="checkbox"
                checked={overrides.useSamplesAsTests}
                onChange={(e) =>
                  setOverrides((prev) =>
                    prev ? { ...prev, useSamplesAsTests: e.target.checked } : prev,
                  )
                }
                className="mt-0.5 accent-[var(--teal)]"
              />
              <span>
                <strong className="text-[var(--navy)]">Dùng luôn ví dụ (sample) để chấm điểm</strong>
                <span className="mt-0.5 block text-[var(--muted)]">
                  Mặc định khi đã có test ẩn, hệ thống chỉ chấm trên test ẩn. Bật tùy chọn này để tự thêm bản sao chấm điểm cho các ví dụ chưa trùng lặp.
                </span>
              </span>
            </label>
          )}
          {parsed.samples.length > 0 && parsed.tests.length === 0 && (
            <p className="text-xs text-[var(--muted)]">
              Chỉ có ví dụ mẫu (chưa có test ẩn): A2OJ sẽ tự dùng luôn các ví dụ này để chấm bài (không cần nhân đôi).
            </p>
          )}

          {/* Statement / Samples Preview Tabs */}
          <div className="rounded-lg border border-[var(--line)] bg-[var(--background)]/40">
            <div
              role="tablist"
              aria-label="Xem trước nội dung bài"
              className="flex border-b border-[var(--line)] px-2 pt-2"
            >
              <button
                id="quick-preview-tab-statement"
                type="button"
                role="tab"
                aria-selected={previewTab === "statement"}
                aria-controls="quick-preview-panel"
                tabIndex={previewTab === "statement" ? 0 : -1}
                onClick={() => setPreviewTab("statement")}
                onKeyDown={(e) => handlePreviewTabKeyDown("statement", e)}
                className={`border-b-2 px-3 pb-2 text-xs font-medium transition-colors ${
                  previewTab === "statement"
                    ? "border-[var(--teal)] text-[var(--navy)]"
                    : "border-transparent text-[var(--muted)] hover:text-[var(--navy)]"
                }`}
              >
                Xem trước đề bài (Markdown + LaTeX)
              </button>
              <button
                id="quick-preview-tab-samples"
                type="button"
                role="tab"
                aria-selected={previewTab === "samples"}
                aria-controls="quick-preview-panel"
                tabIndex={previewTab === "samples" ? 0 : -1}
                onClick={() => setPreviewTab("samples")}
                onKeyDown={(e) => handlePreviewTabKeyDown("samples", e)}
                className={`border-b-2 px-3 pb-2 text-xs font-medium transition-colors ${
                  previewTab === "samples"
                    ? "border-[var(--teal)] text-[var(--navy)]"
                    : "border-transparent text-[var(--muted)] hover:text-[var(--navy)]"
                }`}
              >
                Ví dụ hiển thị ({parsed.samples.length})
              </button>
            </div>
            <div
              id="quick-preview-panel"
              role="tabpanel"
              aria-labelledby={`quick-preview-tab-${previewTab}`}
              className="max-h-[420px] overflow-y-auto p-4"
            >
              {previewTab === "statement" ? (
                parsed.statement?.trim() ? (
                  <Markdown source={parsed.statement} />
                ) : (
                  <p className="text-xs italic text-[var(--muted)]">
                    Chưa có nội dung đề bài. Bạn có thể bấm &ldquo;Đưa vào form chi tiết&rdquo; để viết đề hoặc đính kèm PDF.
                  </p>
                )
              ) : parsed.samples.length === 0 ? (
                <p className="text-xs italic text-[var(--muted)]">
                  Chưa có ví dụ mẫu. Tất cả {parsed.tests.length} test hiện được nhập như test ẩn.
                </p>
              ) : (
                <div className="space-y-3">
                  {parsed.samples.map((s, idx) => (
                    <div key={idx} className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-3">
                      <p className="mb-2 text-xs font-semibold text-[var(--muted)]">
                        Ví dụ {idx + 1} · {s.name}
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <span className="ds-label">Input</span>
                          <pre className="mt-1 overflow-x-auto rounded border border-[var(--line)] bg-[var(--background)] p-2 font-mono text-xs">
                            {s.input || "(Rỗng)"}
                          </pre>
                        </div>
                        <div>
                          <span className="ds-label">Output</span>
                          <pre className="mt-1 overflow-x-auto rounded border border-[var(--line)] bg-[var(--background)] p-2 font-mono text-xs">
                            {s.output || "(Rỗng)"}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}
        </section>
      )}
        </div>
      )}
    </div>
  );
}
