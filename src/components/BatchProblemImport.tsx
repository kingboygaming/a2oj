"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  EyeOff,
  FileArchive,
  FileCode2,
  FileText,
  Layers,
  Loader2,
  Pencil,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Markdown } from "@/components/Markdown";
import {
  DEFAULT_BATCH_CONCURRENCY,
  MAX_BATCH_FILES,
  MAX_BATCH_TEXT_BYTES,
  MAX_BATCH_TOTAL_BYTES,
  MAX_BATCH_ZIP_BYTES,
  SLUG_REGEX,
  TEXT_IMPORT_TIMEOUT_MS,
  WARN_BATCH_FILES,
  ZIP_IMPORT_TIMEOUT_MS,
  batchImportReducer,
  classifyHttpError,
  createInitialBatchState,
  dedupeIncomingFiles,
  fetchPreflightExistingSlugs,
  formatBatchSummary,
  isSafeIoFilename,
  normalizeFileKey,
  parseTagsInput,
  runBatchQueue,
  stripControlAndBidiChars,
  type BatchDefaults,
  type BatchImportItem,
  type BatchItemStatus,
  type ImportItemError,
  type ImportItemSuccess,
  type RejectedFileEntry,
} from "@/lib/batch-import";
import {
  expandImportedTestCases,
  parseProblemPackageZip,
  parseProblemSource,
  slugifyProblemTitle,
  type ImportedProblemPackage,
} from "@/lib/problem-package";

export type BatchApplyToFormOptions = {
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
};

type BatchProblemImportProps = {
  onApplyToForm: (pkg: ImportedProblemPackage, options: BatchApplyToFormOptions) => void;
  initialFiles?: File[];
  onConsumeInitialFiles?: () => void;
};

const FORMAT_SHORT_LABELS: Record<ImportedProblemPackage["sourceFormat"], string> = {
  A2OJ_ZIP: "A2OJ ZIP",
  POLYGON_XML_ZIP: "Polygon ZIP",
  TEST_ARCHIVE_ZIP: "Themis ZIP",
  A2OJ_JSON: "JSON",
  A2OJ_MARKDOWN: "Markdown",
};

const STATUS_META: Record<
  BatchItemStatus,
  { label: string; badgeClass: string }
> = {
  queued: { label: "Chờ xử lý", badgeClass: "ds-badge" },
  parsing: { label: "Đang đọc", badgeClass: "ds-badge ds-badge-info" },
  ready: { label: "Sẵn sàng", badgeClass: "ds-badge ds-badge-success" },
  "needs-attention": { label: "Cần kiểm tra", badgeClass: "ds-badge ds-badge-warning" },
  uploading: { label: "Đang tạo...", badgeClass: "ds-badge ds-badge-info" },
  succeeded: { label: "Thành công", badgeClass: "ds-badge ds-badge-success" },
  failed: { label: "Thất bại", badgeClass: "ds-badge ds-badge-danger" },
  skipped: { label: "Bỏ qua", badgeClass: "ds-badge" },
  cancelled: { label: "Đã hủy", badgeClass: "ds-badge ds-badge-warning" },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExt(name: string): string {
  const idx = name.lastIndexOf(".");
  if (idx === -1) return "";
  return name.slice(idx).toLowerCase();
}

function makeClientId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `batch-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function combineAbortSignals(
  parentSignal: AbortSignal,
  timeoutMs: number,
): { signal: AbortSignal; didTimeout: () => boolean; cleanup: () => void } {
  const controller = new AbortController();
  let timedOut = false;

  const onParentAbort = () => {
    if (!controller.signal.aborted) {
      controller.abort();
    }
  };

  if (parentSignal.aborted) {
    controller.abort();
  } else {
    parentSignal.addEventListener("abort", onParentAbort, { once: true });
  }

  const timer = window.setTimeout(() => {
    timedOut = true;
    if (!controller.signal.aborted) {
      controller.abort();
    }
  }, timeoutMs);

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      window.clearTimeout(timer);
      parentSignal.removeEventListener("abort", onParentAbort);
    },
  };
}

function customizeRejections(rejected: RejectedFileEntry[]): RejectedFileEntry[] {
  return rejected.map((entry) => {
    const ext = getFileExt(entry.filename);
    if (ext === ".pdf") {
      return {
        filename: entry.filename,
        reason: "Chưa hỗ trợ .pdf ở chế độ hàng loạt — sẽ bổ sung ở Phase 2.",
      };
    }
    return entry;
  });
}

function renderFormatIcon(ext: string) {
  if (ext === ".zip") return <FileArchive className="size-3.5 shrink-0" aria-hidden="true" />;
  if (ext === ".json") return <FileCode2 className="size-3.5 shrink-0" aria-hidden="true" />;
  return <FileText className="size-3.5 shrink-0" aria-hidden="true" />;
}

export function BatchProblemImport({
  onApplyToForm,
  initialFiles,
  onConsumeInitialFiles,
}: BatchProblemImportProps) {
  const [state, dispatch] = useReducer(
    batchImportReducer,
    undefined,
    () => createInitialBatchState(DEFAULT_BATCH_CONCURRENCY),
  );

  const [dragging, setDragging] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [previewTabs, setPreviewTabs] = useState<Record<string, "statement" | "samples">>({});
  const [defaultsOpen, setDefaultsOpen] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");
  const [urgentAlert, setUrgentAlert] = useState<string | null>(null);
  const [authExpired, setAuthExpired] = useState(false);
  const [preflightError, setPreflightError] = useState<string | null>(null);
  const [runTargetCount, setRunTargetCount] = useState(0);
  const [parsedPkgMap, setParsedPkgMap] = useState<Record<string, ImportedProblemPackage>>({});

  // Batch defaults form state
  const [defDifficulty, setDefDifficulty] = useState<"" | "EASY" | "MEDIUM" | "HARD">("");
  const [defScoringMode, setDefScoringMode] = useState<"" | "ICPC" | "VNOI">("");
  const [defTimeLimitMs, setDefTimeLimitMs] = useState("");
  const [defMemoryLimitMb, setDefMemoryLimitMb] = useState("");
  const [defIoMode, setDefIoMode] = useState<"" | "STDIO" | "FILE">("");
  const [defFileNameTemplate, setDefFileNameTemplate] = useState<"SLUG_UPPER" | "CUSTOM">("SLUG_UPPER");
  const [defInputFile, setDefInputFile] = useState("");
  const [defOutputFile, setDefOutputFile] = useState("");
  const [defTagsInput, setDefTagsInput] = useState("");
  const [defUseSamplesAsTests, setDefUseSamplesAsTests] = useState<"" | "true" | "false">("");
  const [defApplyScope, setDefApplyScope] = useState<"fill-empty" | "overwrite">("fill-empty");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dropzoneRef = useRef<HTMLButtonElement | null>(null);
  const summaryHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const rowRemoveRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const parsedPkgMapRef = useRef<Map<string, ImportedProblemPackage>>(new Map());
  const stateRef = useRef(state);
  const isRunningRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const preflightAbortRef = useRef<AbortController | null>(null);
  const consumedInitialRef = useRef<File[] | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
      preflightAbortRef.current?.abort();
    };
  }, []);

  const summary = useMemo(() => formatBatchSummary(state.items), [state.items]);

  const totalBytes = useMemo(
    () => state.items.reduce((sum, item) => sum + item.fileSizeBytes, 0),
    [state.items],
  );

  // Navigation guard when running or when unsubmitted items exist
  useEffect(() => {
    const hasUnsaved =
      state.isRunning ||
      state.items.some(
        (item) => item.status === "ready" || item.status === "needs-attention" || item.status === "parsing",
      );
    if (!hasUnsaved) return;

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [state.isRunning, state.items]);

  const runPreflightCheck = useCallback(async (itemsOverride?: BatchImportItem[]) => {
    const sourceItems = itemsOverride ?? stateRef.current.items;
    const slugs = sourceItems
      .filter((item) => item.status !== "succeeded" && item.status !== "skipped")
      .map((item) => item.overrides.slug.trim().toLowerCase())
      .filter((slug) => slug.length >= 2 && slug.length <= 64 && SLUG_REGEX.test(slug));

    if (slugs.length === 0) {
      setPreflightError(null);
      dispatch({ type: "APPLY_PREFLIGHT_SLUGS", existingSlugs: [] });
      return;
    }

    preflightAbortRef.current?.abort();
    const controller = new AbortController();
    preflightAbortRef.current = controller;

    dispatch({ type: "SET_PREFLIGHTING", isPreflighting: true });
    setPreflightError(null);

    try {
      const existingSlugs = await fetchPreflightExistingSlugs(slugs, controller.signal);
      if (!isMountedRef.current || controller.signal.aborted) return;
      dispatch({ type: "APPLY_PREFLIGHT_SLUGS", existingSlugs });
      setLiveMessage(
        existingSlugs.length > 0
          ? `Kiểm tra hoàn tất: phát hiện ${existingSlugs.length} slug đã tồn tại trong kho đề.`
          : "Kiểm tra hoàn tất: chưa có slug nào bị trùng trong kho đề.",
      );
    } catch (err) {
      if (!isMountedRef.current || controller.signal.aborted) return;
      dispatch({ type: "SET_PREFLIGHTING", isPreflighting: false });
      const msg =
        err && typeof err === "object" && "error" in err && typeof err.error === "string"
          ? err.error
          : "Không thể kiểm tra trùng slug lúc này. Bạn vẫn có thể tiếp tục và hệ thống sẽ kiểm tra khi tạo bài.";
      setPreflightError(msg);
    }
  }, []);

  const ingestFiles = useCallback(
    async (incoming: File[]) => {
      if (incoming.length === 0) return;

      const currentItems = stateRef.current.items;
      const existingKeys = new Set(currentItems.map((it) => it.normalizedKey));
      const existingTotalBytes = currentItems.reduce((sum, it) => sum + it.fileSizeBytes, 0);

      const deduped = dedupeIncomingFiles(existingKeys, incoming, {
        existingCount: currentItems.length,
        existingTotalBytes,
      });

      const rejectedFiles: RejectedFileEntry[] = [
        ...customizeRejections(deduped.rejectedUnsupported),
        ...deduped.rejectedOversized,
        ...deduped.rejectedTotalLimit,
        ...deduped.rejectedBatchCap,
      ];

      const newItems: BatchImportItem[] = deduped.accepted.map((file) => {
        const ext = getFileExt(file.name);
        return {
          clientId: makeClientId(),
          filename: file.name,
          normalizedKey: normalizeFileKey(file.name, file.size),
          fileSizeBytes: file.size,
          fileExt: ext,
          fileRef: file,
          sampleCount: 0,
          hiddenTestCount: 0,
          totalTestCases: 0,
          warnings: [],
          validationErrors: [],
          dbSlugExists: false,
          overrides: {
            title: "",
            slug: "",
            difficulty: "EASY",
            scoringMode: "ICPC",
            timeLimitMs: 1000,
            memoryLimitMb: 256,
            tagsInput: "",
            ioMode: "STDIO",
            inputFile: "",
            outputFile: "",
            useSamplesAsTests: false,
          },
          touchedFields: {},
          status: "parsing",
          attempt: 0,
        };
      });

      const nextCount = currentItems.length + newItems.length;
      const noticeParts: string[] = [];
      if (newItems.length > 0) noticeParts.push(`Đã thêm ${newItems.length} file vào hàng đợi.`);
      if (deduped.skippedDuplicates.length > 0) {
        noticeParts.push(`Bỏ qua ${deduped.skippedDuplicates.length} file trùng.`);
      }
      if (rejectedFiles.length > 0) {
        noticeParts.push(`Từ chối ${rejectedFiles.length} file không hợp lệ.`);
      }
      if (nextCount >= WARN_BATCH_FILES && currentItems.length < WARN_BATCH_FILES) {
        noticeParts.push(`Lô hiện có ${nextCount} file — nên kiểm tra kỹ trước khi tạo.`);
      }

      dispatch({
        type: "ADD_ITEMS",
        items: newItems,
        rejectedFiles: rejectedFiles.length > 0 ? rejectedFiles : undefined,
        skippedDuplicates:
          deduped.skippedDuplicates.length > 0 ? deduped.skippedDuplicates : undefined,
        notice: noticeParts.length > 0 ? noticeParts.join(" ") : undefined,
      });

      if (noticeParts.length > 0) {
        setLiveMessage(noticeParts.join(" "));
      }

      if (newItems.length === 0) return;

      // Parse accepted files client-side
      const parsedSnapshots: BatchImportItem[] = [];
      for (const item of newItems) {
        const file = item.fileRef;
        if (!file) continue;
        // Yield a macrotask so parsing large ZIPs doesn't freeze the UI completely
        await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
        if (!isMountedRef.current) return;

        try {
          let pkg: ImportedProblemPackage;
          if (item.fileExt === ".zip") {
            const bytes = new Uint8Array(await file.arrayBuffer());
            pkg = parseProblemPackageZip(bytes);
          } else {
            const text = await file.text();
            pkg = parseProblemSource(text, file.name);
          }

          parsedPkgMapRef.current.set(item.clientId, pkg);
          setParsedPkgMap((prev) => ({ ...prev, [item.clientId]: pkg }));
          const expanded = expandImportedTestCases(pkg, { useSamplesAsTests: false });
          const sampleCount = expanded.filter((c) => c.isSample).length;
          const hiddenTestCount = expanded.filter((c) => !c.isSample).length;
          const title = pkg.title ?? "";
          const slug = pkg.slug ?? (title ? slugifyProblemTitle(title) : "");

          const nextOverrides = {
            title,
            slug,
            difficulty: pkg.difficulty ?? "EASY",
            scoringMode: pkg.scoringMode ?? "ICPC",
            timeLimitMs: pkg.timeLimitMs ?? 1000,
            memoryLimitMb: pkg.memoryLimitMb ?? 256,
            tagsInput: pkg.tags?.join(", ") ?? "",
            ioMode: pkg.ioMode ?? "STDIO",
            inputFile: pkg.inputFile ?? "",
            outputFile: pkg.outputFile ?? "",
            useSamplesAsTests: false,
          };

          dispatch({
            type: "SET_PARSED_ITEM",
            clientId: item.clientId,
            sourceFormat: pkg.sourceFormat,
            statementMarkdown: pkg.statement,
            sampleCount,
            hiddenTestCount,
            totalTestCases: expanded.length,
            warnings: pkg.warnings,
            overrides: nextOverrides,
          });

          parsedSnapshots.push({
            ...item,
            sourceFormat: pkg.sourceFormat,
            statementMarkdown: pkg.statement,
            sampleCount,
            hiddenTestCount,
            totalTestCases: expanded.length,
            warnings: pkg.warnings,
            overrides: nextOverrides,
            status: "needs-attention",
          });
        } catch (err) {
          dispatch({
            type: "SET_PARSE_ERROR",
            clientId: item.clientId,
            error: {
              error: err instanceof Error ? err.message : "Không thể đọc gói đề bài.",
              code: "INVALID_PACKAGE",
            },
          });
        }
      }

      if (!isMountedRef.current) return;
      if (parsedSnapshots.length > 0) {
        const merged = [
          ...stateRef.current.items.filter(
            (existing) => !parsedSnapshots.some((snap) => snap.clientId === existing.clientId),
          ),
          ...parsedSnapshots,
        ];
        void runPreflightCheck(merged);
      }
    },
    [runPreflightCheck],
  );

  // Consume initial files passed from single-file auto-switch exactly once
  useEffect(() => {
    if (!initialFiles || initialFiles.length === 0) return;
    if (consumedInitialRef.current === initialFiles) return;
    consumedInitialRef.current = initialFiles;
    void ingestFiles(initialFiles);
    onConsumeInitialFiles?.();
  }, [initialFiles, ingestFiles, onConsumeInitialFiles]);

  async function executeSingleItem(
    item: BatchImportItem,
    parentSignal: AbortSignal,
  ): Promise<ImportItemSuccess> {
    if (!item.fileRef) {
      throw {
        error: "Không tìm thấy tệp gốc để tải lên. Vui lòng chọn lại file.",
        code: "INVALID_PACKAGE",
      } satisfies ImportItemError;
    }

    const formData = new FormData();
    formData.set("file", item.fileRef);
    formData.set("title", item.overrides.title.trim());
    formData.set("slug", item.overrides.slug.trim().toLowerCase());
    formData.set("difficulty", item.overrides.difficulty);
    formData.set("scoringMode", item.overrides.scoringMode);
    formData.set("timeLimitMs", String(item.overrides.timeLimitMs));
    formData.set("memoryLimitMb", String(item.overrides.memoryLimitMb));
    formData.set("ioMode", item.overrides.ioMode);
    formData.set("useSamplesAsTests", item.overrides.useSamplesAsTests ? "true" : "false");

    if (item.overrides.ioMode === "FILE") {
      if (item.overrides.inputFile.trim()) {
        formData.set("inputFile", item.overrides.inputFile.trim());
      }
      if (item.overrides.outputFile.trim()) {
        formData.set("outputFile", item.overrides.outputFile.trim());
      }
    }

    const parsedTags = parseTagsInput(item.overrides.tagsInput);
    if (parsedTags.tags.length > 0) {
      formData.set("tags", parsedTags.tags.join(","));
    } else if (item.touchedFields.tagsInput || (parsedPkgMapRef.current.get(item.clientId)?.tags?.length ?? 0) > 0) {
      formData.set("tags", "[]");
    }

    const timeoutMs =
      item.fileExt === ".zip" ? ZIP_IMPORT_TIMEOUT_MS : TEXT_IMPORT_TIMEOUT_MS;
    const { signal, didTimeout, cleanup } = combineAbortSignals(parentSignal, timeoutMs);

    try {
      const response = await fetch("/api/problems/import", {
        method: "POST",
        credentials: "same-origin",
        body: formData,
        signal,
      });

      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw classifyHttpError(
          response.status,
          body,
          response.headers.get("retry-after"),
        );
      }

      if (!body || typeof body !== "object" || typeof (body as { slug?: unknown }).slug !== "string") {
        throw {
          error: "Phản hồi từ máy chủ không hợp lệ.",
          code: "SERVER_ERROR",
          status: response.status,
        } satisfies ImportItemError;
      }

      return body as ImportItemSuccess;
    } catch (err) {
      if (err && typeof err === "object" && "code" in err && "error" in err) {
        throw err;
      }
      if (didTimeout()) {
        throw {
          error: `Quá thời gian chờ (${Math.round(timeoutMs / 1000)}s). Hãy thử lại hoặc giảm kích thước test.`,
          code: "TIMEOUT",
        } satisfies ImportItemError;
      }
      if (parentSignal.aborted) {
        throw {
          error: "Đã hủy import.",
          code: "CANCELLED",
        } satisfies ImportItemError;
      }
      throw {
        error: err instanceof Error ? err.message : "Lỗi kết nối mạng khi tạo bài.",
        code: "NETWORK_ERROR",
      } satisfies ImportItemError;
    } finally {
      cleanup();
    }
  }

  async function runQueueForItems(targetItems: BatchImportItem[], isRetry = false) {
    if (isRunningRef.current) return;
    const readyCount = targetItems.filter((it) => it.status === "ready").length;
    if (readyCount === 0) return;

    isRunningRef.current = true;
    setUrgentAlert(null);
    setAuthExpired(false);
    setRunTargetCount(readyCount);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    dispatch({ type: "START_RUN" });
    setLiveMessage(
      isRetry
        ? `Bắt đầu thử lại ${readyCount} bài lỗi...`
        : `Bắt đầu tạo ${readyCount} bài...`,
    );

    let completedMilestones = 0;

    try {
      const result = await runBatchQueue({
        items: targetItems,
        concurrency: stateRef.current.concurrency,
        signal: controller.signal,
        executeItem: executeSingleItem,
        onItemStart: (clientId, attempt) => {
          dispatch({ type: "MARK_UPLOADING", clientId, attempt });
        },
        onItemSuccess: (clientId, res) => {
          completedMilestones++;
          dispatch({ type: "MARK_SUCCEEDED", clientId, result: res });
          if (completedMilestones % 2 === 0 || completedMilestones === readyCount) {
            setLiveMessage(`Đã hoàn tất ${completedMilestones}/${readyCount} bài.`);
          }
        },
        onItemError: (clientId, error) => {
          completedMilestones++;
          dispatch({ type: "MARK_FAILED", clientId, error });
        },
        onItemCancelled: (clientId, error) => {
          dispatch({ type: "MARK_CANCELLED", clientId, error });
        },
        onAuthHalted: (clientId, error) => {
          setAuthExpired(true);
          setUrgentAlert(
            error.error || "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để tiếp tục.",
          );
          dispatch({
            type: "HALT_AUTH",
            clientId,
            notice: "Phiên đăng nhập đã hết hạn. Đã tạm dừng các mục còn lại.",
          });
        },
      });

      if (!isMountedRef.current) return;

      const summaryNotice = result.authHalted
        ? "Đã dừng do phiên đăng nhập hết hạn."
        : `Hoàn tất: ${result.succeeded} thành công, ${result.failed} lỗi, ${result.cancelled} đã hủy.`;

      dispatch({
        type: "FINISH_RUN",
        completedRunAt: Date.now(),
        notice: summaryNotice,
      });
      setLiveMessage(summaryNotice);

      if (controller.signal.aborted && !result.authHalted) {
        setUrgentAlert("Đã hủy các mục chưa chạy. Các bài đã tạo thành công vẫn được giữ nguyên.");
      }

      window.requestAnimationFrame(() => {
        summaryHeadingRef.current?.focus();
      });
    } finally {
      isRunningRef.current = false;
      abortControllerRef.current = null;
    }
  }

  function handleCancelRemaining() {
    abortControllerRef.current?.abort();
    dispatch({
      type: "CANCEL_REMAINING",
      notice: "Đang hủy các mục còn lại...",
    });
    setUrgentAlert("Đã yêu cầu hủy phần còn lại của lô import.");
  }

  function handleRetryFailed() {
    if (isRunningRef.current) return;
    const failedIds = new Set(
      stateRef.current.items.filter((it) => it.status === "failed").map((it) => it.clientId),
    );
    const prepared = batchImportReducer(stateRef.current, { type: "PREPARE_RETRY_FAILED" });
    dispatch({ type: "PREPARE_RETRY_FAILED" });
    const retryOnlyItems = prepared.items.filter(
      (it) => failedIds.has(it.clientId) && it.status === "ready",
    );
    if (retryOnlyItems.length === 0) {
      setLiveMessage(
        "Chưa có mục lỗi nào sẵn sàng để thử lại. Hãy sửa slug hoặc thông tin bị lỗi trước.",
      );
      return;
    }
    void runQueueForItems(retryOnlyItems, true);
  }

  function handleApplyDefaults() {
    const defaults: BatchDefaults = {
      applyScope: defApplyScope,
      ...(defDifficulty ? { difficulty: defDifficulty } : {}),
      ...(defScoringMode ? { scoringMode: defScoringMode } : {}),
      ...(defTimeLimitMs.trim() && Number.isInteger(Number(defTimeLimitMs))
        ? { timeLimitMs: Number(defTimeLimitMs) }
        : {}),
      ...(defMemoryLimitMb.trim() && Number.isInteger(Number(defMemoryLimitMb))
        ? { memoryLimitMb: Number(defMemoryLimitMb) }
        : {}),
      ...(defIoMode ? { ioMode: defIoMode } : {}),
      ...(defIoMode === "FILE"
        ? {
            fileNameTemplate: defFileNameTemplate,
            ...(defFileNameTemplate === "CUSTOM" && defInputFile.trim()
              ? { inputFile: defInputFile.trim() }
              : {}),
            ...(defFileNameTemplate === "CUSTOM" && defOutputFile.trim()
              ? { outputFile: defOutputFile.trim() }
              : {}),
          }
        : {}),
      ...(defTagsInput.trim() ? { tagsInput: defTagsInput.trim() } : {}),
      ...(defUseSamplesAsTests !== ""
        ? { useSamplesAsTests: defUseSamplesAsTests === "true" }
        : {}),
    };

    const prevItemsById = new Map(stateRef.current.items.map((it) => [it.clientId, it]));
    const nextState = batchImportReducer(stateRef.current, { type: "APPLY_DEFAULTS", defaults });
    dispatch({ type: "APPLY_DEFAULTS", defaults });

    // Refresh sample/test counts only for editable items whose useSamplesAsTests actually changed
    if (defUseSamplesAsTests !== "") {
      for (const item of nextState.items) {
        if (
          item.status !== "ready" &&
          item.status !== "needs-attention" &&
          item.status !== "queued"
        ) {
          continue;
        }
        const prev = prevItemsById.get(item.clientId);
        if (!prev || item.overrides.useSamplesAsTests === prev.overrides.useSamplesAsTests) {
          continue;
        }
        const pkg = parsedPkgMapRef.current.get(item.clientId);
        if (!pkg) continue;
        const expanded = expandImportedTestCases(pkg, {
          useSamplesAsTests: item.overrides.useSamplesAsTests,
        });
        dispatch({
          type: "SET_PARSED_ITEM",
          clientId: item.clientId,
          sourceFormat: pkg.sourceFormat,
          statementMarkdown: pkg.statement,
          sampleCount: expanded.filter((c) => c.isSample).length,
          hiddenTestCount: expanded.filter((c) => !c.isSample).length,
          totalTestCases: expanded.length,
          warnings: pkg.warnings,
          overrides: { useSamplesAsTests: item.overrides.useSamplesAsTests },
        });
      }
    }

    setLiveMessage(
      defApplyScope === "overwrite"
        ? "Đã áp dụng mặc định (ghi đè tất cả) cho các mục chưa tải lên."
        : "Đã điền mặc định vào các ô còn trống.",
    );
  }

  function toggleExpand(clientId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(clientId)) next.delete(clientId);
      else next.add(clientId);
      return next;
    });
  }

  function handleRemoveItem(clientId: string, index: number) {
    const items = stateRef.current.items;
    const nextFocusItem = items[index + 1] ?? items[index - 1];
    parsedPkgMapRef.current.delete(clientId);
    setParsedPkgMap((prev) => {
      if (!(clientId in prev)) return prev;
      const next = { ...prev };
      delete next[clientId];
      return next;
    });
    rowRemoveRefs.current.delete(clientId);
    setExpandedIds((prev) => {
      if (!prev.has(clientId)) return prev;
      const next = new Set(prev);
      next.delete(clientId);
      return next;
    });
    dispatch({ type: "REMOVE_ITEM", clientId });

    window.requestAnimationFrame(() => {
      if (nextFocusItem) {
        rowRemoveRefs.current.get(nextFocusItem.clientId)?.focus();
      } else {
        dropzoneRef.current?.focus();
      }
    });
  }

  function handleToggleUseSamples(item: BatchImportItem, checked: boolean) {
    dispatch({
      type: "UPDATE_OVERRIDE",
      clientId: item.clientId,
      patch: { useSamplesAsTests: checked },
    });
    const pkg = parsedPkgMapRef.current.get(item.clientId);
    if (!pkg) return;
    const expanded = expandImportedTestCases(pkg, { useSamplesAsTests: checked });
    dispatch({
      type: "SET_PARSED_ITEM",
      clientId: item.clientId,
      sourceFormat: pkg.sourceFormat,
      statementMarkdown: pkg.statement,
      sampleCount: expanded.filter((c) => c.isSample).length,
      hiddenTestCount: expanded.filter((c) => !c.isSample).length,
      totalTestCases: expanded.length,
      warnings: pkg.warnings,
      overrides: { useSamplesAsTests: checked },
    });
  }

  async function handleOpenInDetailForm(item: BatchImportItem) {
    if (stateRef.current.items.length > 1) {
      const ok = window.confirm(
        `Chuyển mục "${stripControlAndBidiChars(item.filename)}" sang form chi tiết sẽ rời khỏi danh sách hàng loạt hiện tại (${stateRef.current.items.length - 1} mục khác). Tiếp tục?`,
      );
      if (!ok) return;
    }

    let pkg = parsedPkgMapRef.current.get(item.clientId);
    if (!pkg && item.fileRef) {
      try {
        if (item.fileExt === ".zip") {
          pkg = parseProblemPackageZip(new Uint8Array(await item.fileRef.arrayBuffer()));
        } else {
          pkg = parseProblemSource(await item.fileRef.text(), item.fileRef.name);
        }
      } catch (err) {
        setUrgentAlert(err instanceof Error ? err.message : "Không thể đọc gói đề bài để mở form chi tiết.");
        return;
      }
    }
    if (!pkg) return;

    const parsedTags = parseTagsInput(item.overrides.tagsInput);
    onApplyToForm(pkg, {
      title: item.overrides.title.trim(),
      slug: item.overrides.slug.trim().toLowerCase(),
      difficulty: item.overrides.difficulty,
      timeLimitMs: item.overrides.timeLimitMs,
      memoryLimitMb: item.overrides.memoryLimitMb,
      scoringMode: item.overrides.scoringMode,
      ioMode: item.overrides.ioMode,
      inputFile: item.overrides.inputFile.trim(),
      outputFile: item.overrides.outputFile.trim(),
      tags: parsedTags.tags,
      useSamplesAsTests: item.overrides.useSamplesAsTests,
    });
  }

  function handleClearFailedSkipped() {
    const idsToDelete: string[] = [];
    for (const item of stateRef.current.items) {
      if (item.status === "failed" || item.status === "skipped") {
        parsedPkgMapRef.current.delete(item.clientId);
        idsToDelete.push(item.clientId);
      }
    }
    if (idsToDelete.length > 0) {
      setParsedPkgMap((prev) => {
        const next = { ...prev };
        for (const id of idsToDelete) delete next[id];
        return next;
      });
    }
    dispatch({ type: "CLEAR_FAILED_SKIPPED" });
    setLiveMessage("Đã xóa các mục lỗi và bỏ qua.");
  }

  function handleClearAll() {
    if (isRunningRef.current) return;
    parsedPkgMapRef.current.clear();
    setParsedPkgMap({});
    rowRemoveRefs.current.clear();
    setExpandedIds(new Set());
    setPreviewTabs({});
    setUrgentAlert(null);
    setAuthExpired(false);
    setPreflightError(null);
    setRunTargetCount(0);
    dispatch({ type: "CLEAR_ALL" });
    setLiveMessage("Đã xóa toàn bộ lô import.");
  }

  function handlePreviewTabKeyDown(
    clientId: string,
    current: "statement" | "samples",
    e: KeyboardEvent<HTMLButtonElement>,
  ) {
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
      setPreviewTabs((prev) => ({ ...prev, [clientId]: next }));
      const nextBtn = document.getElementById(`batch-preview-tab-${clientId}-${next}`);
      nextBtn?.focus();
    }
  }

  const succeededItems = useMemo(
    () => state.items.filter((item) => item.status === "succeeded" && item.result),
    [state.items],
  );

  const showSummary =
    state.completedRunAt !== undefined ||
    (!state.isRunning && (summary.succeeded > 0 || summary.failed > 0 || summary.cancelled > 0) && runTargetCount > 0);

  const progressDone = summary.succeeded + summary.failed + summary.cancelled;
  const progressMax = Math.max(1, runTargetCount || progressDone + summary.uploading + summary.ready);

  const hasRejections = state.rejectedFiles.length > 0 || state.skippedDuplicates.length > 0;

  return (
    <div className="space-y-4">
      {/* Live region for screen readers */}
      <div role="status" aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {/* Role notice + Dropzone panel */}
      <section className="ds-panel">
        <div className="ds-panel-header">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[var(--ds-text-strong)]">
              <Layers className="size-4 shrink-0 text-[var(--ds-accent)]" aria-hidden="true" />
              Import hàng loạt nhiều file
            </h2>
            <p className="mt-1 text-xs leading-5 text-[var(--ds-muted)]">
              Chọn tối đa {MAX_BATCH_FILES} file (<code>.zip</code> ≤ {formatBytes(MAX_BATCH_ZIP_BYTES)},{" "}
              <code>.json/.md/.txt</code> ≤ {formatBytes(MAX_BATCH_TEXT_BYTES)}, tổng ≤{" "}
              {formatBytes(MAX_BATCH_TOTAL_BYTES)}). Hệ thống đọc và kiểm tra ngay trên trình duyệt trước khi tạo.
            </p>
          </div>
          <span className="ds-badge ds-badge-accent inline-flex items-center gap-1.5 whitespace-normal text-left">
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
            Quyền hiện tại: Tự đăng công khai (Giáo viên / Admin)
          </span>
        </div>

        <div className="ds-panel-body space-y-3">
          <button
            ref={dropzoneRef}
            type="button"
            disabled={state.isRunning}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              if (!state.isRunning) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              if (state.isRunning) return;
              const dropped = Array.from(e.dataTransfer.files ?? []);
              void ingestFiles(dropped);
            }}
            className={`flex min-h-[140px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-accent)] disabled:cursor-not-allowed disabled:opacity-60 ${
              dragging
                ? "border-[var(--ds-accent)] bg-[var(--ds-accent-soft)]"
                : "border-[var(--ds-border-strong)] bg-[var(--ds-surface-2)]/40 hover:border-[var(--ds-accent)]"
            }`}
          >
            <Upload className="size-7 text-[var(--ds-accent)]" aria-hidden="true" />
            <span className="mt-2 text-sm font-semibold text-[var(--ds-text-strong)]">
              Kéo thả nhiều file vào đây hoặc nhấn để chọn
            </span>
            <span className="mt-1 text-xs text-[var(--ds-muted)]">
              Chấp nhận: .zip (A2OJ / Polygon / Themis), .json, .md, .txt
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            tabIndex={-1}
            accept=".zip,.json,.md,.txt,application/zip,application/json,text/markdown,text/plain"
            className="sr-only"
            onChange={(e) => {
              const selected = Array.from(e.target.files ?? []);
              void ingestFiles(selected);
              e.currentTarget.value = "";
            }}
          />

          {state.items.length >= WARN_BATCH_FILES && (
            <div className="flex items-start gap-2 rounded-lg border border-[var(--ds-warning)]/40 bg-[var(--ds-surface-2)] px-3 py-2 text-xs text-[var(--ds-warning)]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                Lô đang có {state.items.length}/{MAX_BATCH_FILES} file ({formatBytes(totalBytes)} /{" "}
                {formatBytes(MAX_BATCH_TOTAL_BYTES)}). Nên rà soát slug và dùng độ đồng thời 1 khi chạy trên SQLite.
              </span>
            </div>
          )}

          {/* Warning tray for rejected / duplicate files */}
          {hasRejections && (
            <div
              role="alert"
              className="rounded-lg border border-[var(--ds-warning)]/40 bg-[var(--ds-surface-2)] p-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-[var(--ds-warning)]">
                  Một số file không được thêm vào lô
                </p>
                <button
                  type="button"
                  onClick={() => dispatch({ type: "DISMISS_REJECTIONS" })}
                  className="inline-flex min-h-8 min-w-8 items-center justify-center rounded-md text-[var(--ds-muted)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-text-strong)]"
                  aria-label="Đóng thông báo file bị bỏ qua"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              {state.rejectedFiles.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-[var(--ds-text)]">
                  {state.rejectedFiles.map((entry, idx) => (
                    <li key={`${entry.filename}-${idx}`} className="break-all">
                      <span className="font-mono font-medium">
                        {stripControlAndBidiChars(entry.filename)}
                      </span>
                      : {entry.reason}
                    </li>
                  ))}
                </ul>
              )}
              {state.skippedDuplicates.length > 0 && (
                <p className="mt-2 break-all text-[var(--ds-muted)]">
                  Đã bỏ qua {state.skippedDuplicates.length} file trùng tên &amp; dung lượng:{" "}
                  {state.skippedDuplicates.map((name) => stripControlAndBidiChars(name)).join(", ")}
                </p>
              )}
            </div>
          )}

          {preflightError && (
            <div className="flex items-start gap-2 rounded-lg border border-[var(--ds-warning)]/40 bg-[var(--ds-surface-2)] px-3 py-2 text-xs text-[var(--ds-warning)]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{preflightError}</span>
            </div>
          )}

          {urgentAlert && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--ds-danger)]/50 bg-[var(--ds-surface-2)] px-3 py-2.5 text-xs text-[var(--ds-danger)]"
            >
              <span className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{urgentAlert}</span>
              </span>
              {authExpired && (
                <Link href="/login" className="ds-btn ds-btn-sm ds-btn-danger">
                  Đăng nhập lại
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Collapsible Batch Defaults Panel */}
      {state.items.length > 0 && (
        <section className="ds-panel">
          <button
            type="button"
            aria-expanded={defaultsOpen}
            aria-controls="batch-defaults-body"
            onClick={() => setDefaultsOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--ds-surface-2)]/50"
          >
            <span className="flex items-center gap-2 text-xs font-semibold text-[var(--ds-text-strong)]">
              <SlidersHorizontal className="size-4 text-[var(--ds-accent)]" aria-hidden="true" />
              Mặc định cho toàn bộ lô
            </span>
            {defaultsOpen ? (
              <ChevronUp className="size-4 text-[var(--ds-muted)]" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-4 text-[var(--ds-muted)]" aria-hidden="true" />
            )}
          </button>

          {defaultsOpen && (
            <div id="batch-defaults-body" className="space-y-4 border-t border-[var(--ds-border)] p-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="text-xs text-[var(--ds-muted)]">
                  Độ khó
                  <select
                    value={defDifficulty}
                    onChange={(e) => setDefDifficulty(e.target.value as "" | "EASY" | "MEDIUM" | "HARD")}
                    className="ds-select mt-1"
                  >
                    <option value="">Giữ nguyên</option>
                    <option value="EASY">Dễ</option>
                    <option value="MEDIUM">Trung bình</option>
                    <option value="HARD">Khó</option>
                  </select>
                </label>

                <label className="text-xs text-[var(--ds-muted)]">
                  Kiểu chấm điểm
                  <select
                    value={defScoringMode}
                    onChange={(e) => setDefScoringMode(e.target.value as "" | "ICPC" | "VNOI")}
                    className="ds-select mt-1"
                  >
                    <option value="">Giữ nguyên</option>
                    <option value="ICPC">ICPC</option>
                    <option value="VNOI">VNOI</option>
                  </select>
                </label>

                <label className="text-xs text-[var(--ds-muted)]">
                  Time limit (ms)
                  <input
                    type="number"
                    min={100}
                    max={15000}
                    value={defTimeLimitMs}
                    onChange={(e) => setDefTimeLimitMs(e.target.value)}
                    placeholder="1000"
                    className="ds-input mt-1"
                  />
                </label>

                <label className="text-xs text-[var(--ds-muted)]">
                  Memory limit (MB)
                  <input
                    type="number"
                    min={16}
                    max={1024}
                    value={defMemoryLimitMb}
                    onChange={(e) => setDefMemoryLimitMb(e.target.value)}
                    placeholder="256"
                    className="ds-input mt-1"
                  />
                </label>

                <label className="text-xs text-[var(--ds-muted)]">
                  I/O Mode
                  <select
                    value={defIoMode}
                    onChange={(e) => setDefIoMode(e.target.value as "" | "STDIO" | "FILE")}
                    className="ds-select mt-1"
                  >
                    <option value="">Giữ nguyên</option>
                    <option value="STDIO">stdin / stdout</option>
                    <option value="FILE">File (.INP / .OUT)</option>
                  </select>
                </label>

                {defIoMode === "FILE" && (
                  <>
                    <label className="text-xs text-[var(--ds-muted)]">
                      Mẫu tên file
                      <select
                        value={defFileNameTemplate}
                        onChange={(e) => setDefFileNameTemplate(e.target.value as "SLUG_UPPER" | "CUSTOM")}
                        className="ds-select mt-1"
                      >
                        <option value="SLUG_UPPER">{"{SLUG}.INP / {SLUG}.OUT"}</option>
                        <option value="CUSTOM">Tùy chỉnh cố định</option>
                      </select>
                    </label>
                    {defFileNameTemplate === "CUSTOM" && (
                      <>
                        <label className="text-xs text-[var(--ds-muted)]">
                          Input file
                          <input
                            type="text"
                            value={defInputFile}
                            onChange={(e) => setDefInputFile(e.target.value)}
                            placeholder="BAI.INP"
                            className="ds-input mt-1 font-mono"
                          />
                        </label>
                        <label className="text-xs text-[var(--ds-muted)]">
                          Output file
                          <input
                            type="text"
                            value={defOutputFile}
                            onChange={(e) => setDefOutputFile(e.target.value)}
                            placeholder="BAI.OUT"
                            className="ds-input mt-1 font-mono"
                          />
                        </label>
                      </>
                    )}
                  </>
                )}

                <label className="text-xs text-[var(--ds-muted)] sm:col-span-2">
                  Tags (phân cách bởi dấu phẩy)
                  <input
                    type="text"
                    value={defTagsInput}
                    onChange={(e) => setDefTagsInput(e.target.value)}
                    placeholder="math, implementation"
                    className="ds-input mt-1"
                  />
                </label>

                <label className="text-xs text-[var(--ds-muted)] sm:col-span-2">
                  Dùng sample làm test chấm
                  <select
                    value={defUseSamplesAsTests}
                    onChange={(e) => setDefUseSamplesAsTests(e.target.value as "" | "true" | "false")}
                    className="ds-select mt-1"
                  >
                    <option value="">Giữ nguyên</option>
                    <option value="true">Bật (thêm bản sao sample để chấm)</option>
                    <option value="false">Tắt (chỉ chấm test ẩn nếu đã có)</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ds-border)] pt-3">
                <fieldset className="flex flex-wrap items-center gap-4 text-xs text-[var(--ds-text)]">
                  <legend className="sr-only">Phạm vi áp dụng mặc định</legend>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="batch-apply-scope"
                      value="fill-empty"
                      checked={defApplyScope === "fill-empty"}
                      onChange={() => setDefApplyScope("fill-empty")}
                      className="accent-[var(--ds-accent)]"
                    />
                    <span>Chỉ điền ô đang trống</span>
                  </label>
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="batch-apply-scope"
                      value="overwrite"
                      checked={defApplyScope === "overwrite"}
                      onChange={() => setDefApplyScope("overwrite")}
                      className="accent-[var(--ds-accent)]"
                    />
                    <span>Ghi đè tất cả</span>
                  </label>
                </fieldset>
                <button
                  type="button"
                  disabled={state.isRunning}
                  onClick={handleApplyDefaults}
                  className="ds-btn ds-btn-sm ds-btn-secondary min-h-10 sm:min-h-8"
                >
                  Áp dụng cho tất cả
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Queue List */}
      {state.items.length > 0 && (
        <section className="space-y-2.5" aria-label="Danh sách file trong lô import">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ds-muted)]">
            <span>
              Tổng: <strong className="text-[var(--ds-text-strong)]">{state.items.length}</strong>/{MAX_BATCH_FILES} file ·{" "}
              {formatBytes(totalBytes)} ·{" "}
              <strong className="text-[var(--ds-success)]">{summary.ready}</strong> sẵn sàng ·{" "}
              <strong className="text-[var(--ds-warning)]">{summary.needsAttention}</strong> cần kiểm tra
            </span>
            <button
              type="button"
              disabled={state.isRunning || state.isPreflighting}
              onClick={() => void runPreflightCheck()}
              className="ds-btn ds-btn-sm ds-btn-ghost min-h-10 sm:min-h-8"
            >
              <RefreshCw
                className={`size-3.5 ${state.isPreflighting ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {state.isPreflighting ? "Đang kiểm tra..." : "Kiểm tra trùng slug"}
            </button>
          </div>

          <div className="space-y-2">
            {state.items.map((item, idx) => {
              const isExpanded = expandedIds.has(item.clientId);
              const isLocked = item.status === "uploading" || item.status === "succeeded";
              const safeFilename = stripControlAndBidiChars(item.filename);
              const statusMeta = STATUS_META[item.status];
              const isLargeFile = item.fileSizeBytes > MAX_BATCH_ZIP_BYTES;
              const drawerId = `batch-drawer-${item.clientId}`;
              const currentPreviewTab = previewTabs[item.clientId] ?? "statement";
              const pkg = parsedPkgMap[item.clientId];

              const titleInvalid =
                item.status !== "parsing" &&
                item.status !== "skipped" &&
                item.status !== "succeeded" &&
                (item.overrides.title.trim().length < 2 || item.overrides.title.trim().length > 120);
              const slugVal = item.overrides.slug.trim();
              const slugInvalid =
                item.status !== "parsing" &&
                item.status !== "skipped" &&
                item.status !== "succeeded" &&
                (slugVal.length < 2 ||
                  slugVal.length > 64 ||
                  !SLUG_REGEX.test(slugVal) ||
                  item.dbSlugExists ||
                  item.duplicateSlugOf !== undefined);
              const ioInputInvalid =
                item.overrides.ioMode === "FILE" && !isSafeIoFilename(item.overrides.inputFile);
              const ioOutputInvalid =
                item.overrides.ioMode === "FILE" && !isSafeIoFilename(item.overrides.outputFile);
              const errorRegionId = `batch-err-${item.clientId}`;

              return (
                <article
                  key={item.clientId}
                  className={`ds-panel min-w-0 ${
                    item.status === "skipped" ? "opacity-70" : ""
                  }`}
                >
                  {/* Collapsed row */}
                  <div className="flex flex-col gap-3 p-3 sm:p-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        <span className="ds-mono mt-0.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border border-[var(--ds-border)] bg-[var(--ds-surface-2)] px-1.5 text-[11px] font-semibold text-[var(--ds-muted)]">
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {renderFormatIcon(item.fileExt)}
                            <span className="break-all text-xs font-semibold text-[var(--ds-text-strong)]">
                              {safeFilename}
                            </span>
                            {item.sourceFormat && (
                              <span className="ds-badge ds-badge-sm">
                                {FORMAT_SHORT_LABELS[item.sourceFormat]}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--ds-muted)]">
                              {isLargeFile && (
                                <span
                                  className="inline-block size-2 rounded-full bg-[var(--ds-warning)]"
                                  title="File lớn hơn 4 MB"
                                  aria-label="Cảnh báo file lớn hơn 4 MB"
                                />
                              )}
                              {formatBytes(item.fileSizeBytes)}
                            </span>
                            {item.sourceFormat && (
                              <span className="text-[11px] text-[var(--ds-muted)]">
                                · {item.sampleCount} ví dụ · {item.hiddenTestCount} test ẩn
                              </span>
                            )}
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className={`${statusMeta.badgeClass} ds-badge-sm`}>
                              {item.status === "uploading" || item.status === "parsing" ? (
                                <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                              ) : null}
                              {statusMeta.label}
                            </span>
                            {item.dbSlugExists && (
                              <span className="ds-badge ds-badge-sm ds-badge-danger whitespace-normal">
                                Slug đã tồn tại trong kho đề.
                              </span>
                            )}
                            {item.duplicateSlugOf !== undefined && (
                              <span className="ds-badge ds-badge-sm ds-badge-warning whitespace-normal">
                                Trùng slug với mục #{item.duplicateSlugOf} trong lô.
                              </span>
                            )}
                            {item.warnings.length > 0 && (
                              <span className="ds-badge ds-badge-sm ds-badge-warning">
                                {item.warnings.length} cảnh báo
                              </span>
                            )}
                            {item.result && (
                              <Link
                                href={`/problems/${item.result.slug}`}
                                className="text-[11px] font-medium text-[var(--ds-accent)] hover:underline"
                              >
                                /problems/{item.result.slug}
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Row actions */}
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={state.isRunning || idx === 0}
                          aria-label={`Di chuyển mục #${idx + 1} lên`}
                          onClick={() =>
                            dispatch({ type: "REORDER_ITEM", clientId: item.clientId, direction: "up" })
                          }
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-[var(--ds-border)] text-[var(--ds-muted)] hover:bg-[var(--ds-surface-2)] hover:text-[var(--ds-text-strong)] disabled:opacity-40 sm:min-h-8 sm:min-w-8"
                        >
                          <ArrowUp className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={state.isRunning || idx === state.items.length - 1}
                          aria-label={`Di chuyển mục #${idx + 1} xuống`}
                          onClick={() =>
                            dispatch({ type: "REORDER_ITEM", clientId: item.clientId, direction: "down" })
                          }
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-[var(--ds-border)] text-[var(--ds-muted)] hover:bg-[var(--ds-surface-2)] hover:text-[var(--ds-text-strong)] disabled:opacity-40 sm:min-h-8 sm:min-w-8"
                        >
                          <ArrowDown className="size-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={isLocked || state.isRunning}
                          aria-label={
                            item.status === "skipped"
                              ? `Khôi phục mục #${idx + 1}`
                              : `Bỏ qua mục #${idx + 1}`
                          }
                          title={item.status === "skipped" ? "Khôi phục" : "Bỏ qua"}
                          onClick={() => dispatch({ type: "TOGGLE_SKIP", clientId: item.clientId })}
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-[var(--ds-border)] text-[var(--ds-muted)] hover:bg-[var(--ds-surface-2)] hover:text-[var(--ds-text-strong)] disabled:opacity-40 sm:min-h-8 sm:min-w-8"
                        >
                          {item.status === "skipped" ? (
                            <RotateCcw className="size-3.5" aria-hidden="true" />
                          ) : (
                            <EyeOff className="size-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={drawerId}
                          aria-label={`${isExpanded ? "Thu gọn" : "Mở rộng"} chi tiết mục #${idx + 1}`}
                          onClick={() => toggleExpand(item.clientId)}
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-[var(--ds-border)] text-[var(--ds-text)] hover:bg-[var(--ds-surface-2)] sm:min-h-8 sm:min-w-8"
                        >
                          {isExpanded ? (
                            <ChevronUp className="size-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="size-4" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          ref={(el) => {
                            if (el) rowRemoveRefs.current.set(item.clientId, el);
                            else rowRemoveRefs.current.delete(item.clientId);
                          }}
                          type="button"
                          disabled={item.status === "uploading"}
                          aria-label={`Xóa mục #${idx + 1}`}
                          onClick={() => handleRemoveItem(item.clientId, idx)}
                          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-md border border-[var(--ds-border)] text-[var(--ds-danger)] hover:bg-[var(--ds-surface-2)] disabled:opacity-40 sm:min-h-8 sm:min-w-8"
                        >
                          <X className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Inline quick Title & Slug edits */}
                    {item.status !== "parsing" && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        <label className="min-w-0 text-[11px] text-[var(--ds-muted)]">
                          Tiêu đề
                          <input
                            type="text"
                            disabled={isLocked}
                            aria-invalid={titleInvalid}
                            aria-describedby={item.validationErrors.length > 0 ? errorRegionId : undefined}
                            value={item.overrides.title}
                            onChange={(e) => {
                              const nextTitle = e.target.value;
                              const patch: { title: string; slug?: string } = { title: nextTitle };
                              if (!item.touchedFields.slug && !item.overrides.slug) {
                                patch.slug = slugifyProblemTitle(nextTitle);
                              }
                              dispatch({ type: "UPDATE_OVERRIDE", clientId: item.clientId, patch });
                            }}
                            placeholder="Nhập tiêu đề (2–120 ký tự)"
                            className="ds-input mt-1 min-h-10 text-xs disabled:opacity-60 sm:min-h-9"
                          />
                        </label>
                        <label className="min-w-0 text-[11px] text-[var(--ds-muted)]">
                          Slug
                          <input
                            type="text"
                            disabled={isLocked}
                            aria-invalid={slugInvalid}
                            aria-describedby={item.validationErrors.length > 0 || item.error ? errorRegionId : undefined}
                            value={item.overrides.slug}
                            onChange={(e) =>
                              dispatch({
                                type: "UPDATE_OVERRIDE",
                                clientId: item.clientId,
                                patch: { slug: e.target.value.toLowerCase() },
                              })
                            }
                            placeholder="ten-bai-tap"
                            className="ds-input mt-1 min-h-10 font-mono text-xs disabled:opacity-60 sm:min-h-9"
                          />
                        </label>
                      </div>
                    )}

                    {/* Inline error preview on collapsed row */}
                    {(item.error || item.validationErrors.length > 0) && item.status !== "skipped" && (
                      <div
                        id={errorRegionId}
                        className="rounded-md border border-[var(--ds-danger)]/35 bg-[var(--ds-surface-2)] px-2.5 py-2 text-xs text-[var(--ds-danger)]"
                      >
                        {item.error ? (
                          <div className="space-y-1">
                            <p>{item.error.error}</p>
                            {item.error.code === "SLUG_CONFLICT" && item.overrides.slug.trim() && (
                              <p className="text-[11px] text-[var(--ds-muted)]">
                                Kiểm tra bài đang tồn tại tại{" "}
                                <Link
                                  href={`/problems/${item.overrides.slug.trim().toLowerCase()}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-[var(--ds-accent)] hover:underline"
                                >
                                  /problems/{item.overrides.slug.trim().toLowerCase()}
                                  <ExternalLink className="size-3" aria-hidden="true" />
                                </Link>
                                {" "}— sửa slug ở trên để tự chuyển lại về &ldquo;Sẵn sàng&rdquo;.
                              </p>
                            )}
                            {item.error.code === "RATE_LIMITED" && item.error.retryAfterSeconds !== undefined && (
                              <p className="text-[11px] text-[var(--ds-muted)]">
                                Gợi ý thử lại sau {item.error.retryAfterSeconds}s.
                              </p>
                            )}
                          </div>
                        ) : (
                          <ul className="list-disc space-y-0.5 pl-4">
                            {item.validationErrors.map((err, i) => (
                              <li key={i}>{err}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Expanded Accordion Drawer */}
                  {isExpanded && (
                    <div
                      id={drawerId}
                      className="space-y-4 border-t border-[var(--ds-border)] bg-[var(--ds-bg)]/40 p-3.5 sm:p-4"
                    >
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        <label className="text-xs text-[var(--ds-muted)]">
                          Độ khó
                          <select
                            disabled={isLocked}
                            value={item.overrides.difficulty}
                            onChange={(e) =>
                              dispatch({
                                type: "UPDATE_OVERRIDE",
                                clientId: item.clientId,
                                patch: { difficulty: e.target.value as "EASY" | "MEDIUM" | "HARD" },
                              })
                            }
                            className="ds-select mt-1 min-h-10 text-xs sm:min-h-9"
                          >
                            <option value="EASY">Dễ</option>
                            <option value="MEDIUM">Trung bình</option>
                            <option value="HARD">Khó</option>
                          </select>
                        </label>
                        <label className="text-xs text-[var(--ds-muted)]">
                          Kiểu chấm điểm
                          <select
                            disabled={isLocked}
                            value={item.overrides.scoringMode}
                            onChange={(e) =>
                              dispatch({
                                type: "UPDATE_OVERRIDE",
                                clientId: item.clientId,
                                patch: { scoringMode: e.target.value as "ICPC" | "VNOI" },
                              })
                            }
                            className="ds-select mt-1 min-h-10 text-xs sm:min-h-9"
                          >
                            <option value="ICPC">ICPC</option>
                            <option value="VNOI">VNOI</option>
                          </select>
                        </label>
                        <label className="text-xs text-[var(--ds-muted)]">
                          Time limit (ms)
                          <input
                            type="number"
                            disabled={isLocked}
                            min={100}
                            max={15000}
                            value={item.overrides.timeLimitMs}
                            onChange={(e) =>
                              dispatch({
                                type: "UPDATE_OVERRIDE",
                                clientId: item.clientId,
                                patch: { timeLimitMs: Number(e.target.value) },
                              })
                            }
                            className="ds-input mt-1 min-h-10 text-xs sm:min-h-9"
                          />
                        </label>
                        <label className="text-xs text-[var(--ds-muted)]">
                          Memory limit (MB)
                          <input
                            type="number"
                            disabled={isLocked}
                            min={16}
                            max={1024}
                            value={item.overrides.memoryLimitMb}
                            onChange={(e) =>
                              dispatch({
                                type: "UPDATE_OVERRIDE",
                                clientId: item.clientId,
                                patch: { memoryLimitMb: Number(e.target.value) },
                              })
                            }
                            className="ds-input mt-1 min-h-10 text-xs sm:min-h-9"
                          />
                        </label>
                        <label className="text-xs text-[var(--ds-muted)] sm:col-span-2">
                          Tags (tối đa 10, phân cách bằng dấu phẩy)
                          <input
                            type="text"
                            disabled={isLocked}
                            value={item.overrides.tagsInput}
                            onChange={(e) =>
                              dispatch({
                                type: "UPDATE_OVERRIDE",
                                clientId: item.clientId,
                                patch: { tagsInput: e.target.value },
                              })
                            }
                            placeholder="math, implementation"
                            className="ds-input mt-1 min-h-10 text-xs sm:min-h-9"
                          />
                        </label>
                        <label className="text-xs text-[var(--ds-muted)] sm:col-span-2">
                          I/O Mode
                          <div className="mt-1 flex flex-wrap items-center gap-2">
                            <select
                              disabled={isLocked}
                              value={item.overrides.ioMode}
                              onChange={(e) =>
                                dispatch({
                                  type: "UPDATE_OVERRIDE",
                                  clientId: item.clientId,
                                  patch: { ioMode: e.target.value as "STDIO" | "FILE" },
                                })
                              }
                              className="ds-select min-h-10 w-auto flex-1 text-xs sm:min-h-9"
                            >
                              <option value="STDIO">stdin / stdout</option>
                              <option value="FILE">File (.INP / .OUT)</option>
                            </select>
                            {item.overrides.ioMode === "FILE" && (
                              <>
                                <input
                                  type="text"
                                  disabled={isLocked}
                                  aria-invalid={ioInputInvalid}
                                  value={item.overrides.inputFile}
                                  onChange={(e) =>
                                    dispatch({
                                      type: "UPDATE_OVERRIDE",
                                      clientId: item.clientId,
                                      patch: { inputFile: e.target.value },
                                    })
                                  }
                                  placeholder="BAI.INP"
                                  className="ds-input min-h-10 w-28 font-mono text-xs sm:min-h-9"
                                />
                                <input
                                  type="text"
                                  disabled={isLocked}
                                  aria-invalid={ioOutputInvalid}
                                  value={item.overrides.outputFile}
                                  onChange={(e) =>
                                    dispatch({
                                      type: "UPDATE_OVERRIDE",
                                      clientId: item.clientId,
                                      patch: { outputFile: e.target.value },
                                    })
                                  }
                                  placeholder="BAI.OUT"
                                  className="ds-input min-h-10 w-28 font-mono text-xs sm:min-h-9"
                                />
                              </>
                            )}
                          </div>
                        </label>
                      </div>

                      {pkg && pkg.samples.length > 0 && pkg.tests.length > 0 && (
                        <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface)] p-2.5 text-xs">
                          <input
                            type="checkbox"
                            disabled={isLocked}
                            checked={item.overrides.useSamplesAsTests}
                            onChange={(e) => handleToggleUseSamples(item, e.target.checked)}
                            className="mt-0.5 accent-[var(--ds-accent)]"
                          />
                          <span>
                            <strong className="text-[var(--ds-text-strong)]">
                              Dùng luôn ví dụ (sample) để chấm điểm
                            </strong>
                            <span className="mt-0.5 block text-[var(--ds-muted)]">
                              Khi tắt, hệ thống chỉ chấm trên các test ẩn.
                            </span>
                          </span>
                        </label>
                      )}

                      {item.warnings.length > 0 && (
                        <div className="rounded-lg border border-[var(--ds-warning)]/35 bg-[var(--ds-surface-2)] p-2.5 text-xs text-[var(--ds-warning)]">
                          <p className="mb-1 font-semibold">Cảnh báo khi đọc file:</p>
                          <ul className="list-disc space-y-0.5 pl-4">
                            {item.warnings.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {item.error?.fieldErrors && (
                        <div className="rounded-lg border border-[var(--ds-danger)]/35 bg-[var(--ds-surface-2)] p-2.5 text-xs text-[var(--ds-danger)]">
                          <ul className="list-disc space-y-0.5 pl-4">
                            {Object.entries(item.error.fieldErrors).map(([k, v]) => (
                              <li key={k}>
                                <span className="font-mono">{k}</span>: {v}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Preview tabs */}
                      <div className="rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface)]">
                        <div
                          role="tablist"
                          aria-label={`Xem trước mục #${idx + 1}`}
                          className="flex border-b border-[var(--ds-border)] px-2 pt-2"
                        >
                          <button
                            id={`batch-preview-tab-${item.clientId}-statement`}
                            type="button"
                            role="tab"
                            aria-selected={currentPreviewTab === "statement"}
                            aria-controls={`batch-preview-panel-${item.clientId}`}
                            tabIndex={currentPreviewTab === "statement" ? 0 : -1}
                            onClick={() =>
                              setPreviewTabs((prev) => ({ ...prev, [item.clientId]: "statement" }))
                            }
                            onKeyDown={(e) =>
                              handlePreviewTabKeyDown(item.clientId, "statement", e)
                            }
                            className={`border-b-2 px-3 pb-2 text-xs font-medium transition-colors ${
                              currentPreviewTab === "statement"
                                ? "border-[var(--ds-accent)] text-[var(--ds-text-strong)]"
                                : "border-transparent text-[var(--ds-muted)] hover:text-[var(--ds-text-strong)]"
                            }`}
                          >
                            Xem trước đề bài
                          </button>
                          <button
                            id={`batch-preview-tab-${item.clientId}-samples`}
                            type="button"
                            role="tab"
                            aria-selected={currentPreviewTab === "samples"}
                            aria-controls={`batch-preview-panel-${item.clientId}`}
                            tabIndex={currentPreviewTab === "samples" ? 0 : -1}
                            onClick={() =>
                              setPreviewTabs((prev) => ({ ...prev, [item.clientId]: "samples" }))
                            }
                            onKeyDown={(e) =>
                              handlePreviewTabKeyDown(item.clientId, "samples", e)
                            }
                            className={`border-b-2 px-3 pb-2 text-xs font-medium transition-colors ${
                              currentPreviewTab === "samples"
                                ? "border-[var(--ds-accent)] text-[var(--ds-text-strong)]"
                                : "border-transparent text-[var(--ds-muted)] hover:text-[var(--ds-text-strong)]"
                            }`}
                          >
                            Ví dụ ({pkg?.samples.length ?? item.sampleCount})
                          </button>
                        </div>

                        <div
                          id={`batch-preview-panel-${item.clientId}`}
                          role="tabpanel"
                          aria-labelledby={`batch-preview-tab-${item.clientId}-${currentPreviewTab}`}
                          className="max-h-[360px] overflow-y-auto p-3.5"
                        >
                          {currentPreviewTab === "statement" ? (
                            item.statementMarkdown?.trim() ? (
                              <Markdown source={item.statementMarkdown} />
                            ) : (
                              <p className="text-xs italic text-[var(--ds-muted)]">
                                Chưa có nội dung đề bài. Bạn có thể mở trong form chi tiết để bổ sung.
                              </p>
                            )
                          ) : !pkg || pkg.samples.length === 0 ? (
                            <p className="text-xs italic text-[var(--ds-muted)]">
                              Không có ví dụ mẫu riêng.
                            </p>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full border-collapse text-left text-xs">
                                <thead>
                                  <tr className="border-b border-[var(--ds-border)] text-[var(--ds-muted)]">
                                    <th className="py-1.5 pr-3 font-medium">#</th>
                                    <th className="py-1.5 pr-3 font-medium">Input</th>
                                    <th className="py-1.5 font-medium">Output</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {pkg.samples.map((s, sIdx) => (
                                    <tr key={sIdx} className="border-b border-[var(--ds-border)]/60 align-top">
                                      <td className="py-2 pr-3 font-mono text-[var(--ds-muted)]">
                                        {sIdx + 1}
                                      </td>
                                      <td className="py-2 pr-3">
                                        <pre className="max-w-xs overflow-x-auto rounded border border-[var(--ds-border)] bg-[var(--ds-bg)] p-1.5 font-mono text-[11px]">
                                          {s.input || "(Rỗng)"}
                                        </pre>
                                      </td>
                                      <td className="py-2">
                                        <pre className="max-w-xs overflow-x-auto rounded border border-[var(--ds-border)] bg-[var(--ds-bg)] p-1.5 font-mono text-[11px]">
                                          {s.output || "(Rỗng)"}
                                        </pre>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={state.isRunning}
                          onClick={() => void handleOpenInDetailForm(item)}
                          className="ds-btn ds-btn-sm ds-btn-secondary min-h-10 sm:min-h-8"
                        >
                          Mở trong form chi tiết
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Execution Bar (sticky on mobile) */}
      {state.items.length > 0 && (
        <section className="ds-panel sticky bottom-2 z-20 p-3 sm:static sm:p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--ds-muted)]">
                <span>Số luồng:</span>
                <select
                  disabled={state.isRunning}
                  value={state.concurrency}
                  onChange={(e) =>
                    dispatch({
                      type: "SET_CONCURRENCY",
                      concurrency: Number(e.target.value) === 2 ? 2 : 1,
                    })
                  }
                  className="ds-select min-h-10 w-auto py-1 text-xs sm:min-h-9"
                >
                  <option value={1}>1 (Mặc định an toàn SQLite)</option>
                  <option value={2}>2 (Song song Postgres)</option>
                </select>
              </label>
              {state.isRunning && (
                <span className="text-xs text-[var(--ds-text)]">
                  Đã xong {summary.succeeded + summary.failed + summary.cancelled}/{runTargetCount} · Đang chạy {summary.uploading} · Lỗi {summary.failed} · Bỏ qua {summary.skipped}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {state.isRunning ? (
                <button
                  type="button"
                  onClick={handleCancelRemaining}
                  className="ds-btn ds-btn-danger min-h-10 flex-1 sm:min-h-9 sm:flex-none"
                >
                  <Square className="size-3.5" aria-hidden="true" />
                  Hủy phần còn lại
                </button>
              ) : (
                <button
                  type="button"
                  disabled={summary.ready === 0 || state.isRunning}
                  onClick={() => void runQueueForItems(stateRef.current.items, false)}
                  className="ds-btn ds-btn-primary min-h-10 flex-1 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-9 sm:flex-none"
                >
                  <Play className="size-3.5" aria-hidden="true" />
                  Tạo {summary.ready} bài sẵn sàng
                </button>
              )}
            </div>
          </div>

          {state.isRunning && (
            <div className="mt-3">
              <div
                role="progressbar"
                aria-label="Tiến độ import hàng loạt"
                aria-valuemin={0}
                aria-valuemax={progressMax}
                aria-valuenow={progressDone}
                className="h-2 w-full overflow-hidden rounded-full bg-[var(--ds-surface-2)]"
              >
                <div
                  className="h-full bg-[var(--ds-accent)] transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.round((progressDone / progressMax) * 100))}%` }}
                />
              </div>
            </div>
          )}
        </section>
      )}

      {/* Summary Report Panel */}
      {showSummary && (
        <section className="ds-panel border-[var(--ds-accent)]/40">
          <div className="ds-panel-header">
            <h3
              ref={summaryHeadingRef}
              tabIndex={-1}
              className="flex items-center gap-2 text-sm font-semibold text-[var(--ds-text-strong)] outline-none focus-visible:underline"
            >
              <CheckCircle2 className="size-4 text-[var(--ds-success)]" aria-hidden="true" />
              Báo cáo kết quả import hàng loạt
            </h3>
            {state.notice && (
              <span className="text-xs text-[var(--ds-muted)]">{state.notice}</span>
            )}
          </div>

          <div className="ds-panel-body space-y-4">
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface-2)]/60 p-3">
                <p className="ds-label">Thành công</p>
                <p className="ds-mono mt-1 text-xl font-bold text-[var(--ds-success)]">
                  {summary.succeeded}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface-2)]/60 p-3">
                <p className="ds-label">Thất bại</p>
                <p className="ds-mono mt-1 text-xl font-bold text-[var(--ds-danger)]">
                  {summary.failed}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--ds-border)] bg-[var(--ds-surface-2)]/60 p-3">
                <p className="ds-label">Bỏ qua / Đã hủy</p>
                <p className="ds-mono mt-1 text-xl font-bold text-[var(--ds-warning)]">
                  {summary.skipped + summary.cancelled}
                </p>
              </div>
            </div>

            {succeededItems.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--ds-text-strong)]">
                  Bài đã tạo ({succeededItems.length})
                </p>
                <div className="divide-y divide-[var(--ds-border)] rounded-lg border border-[var(--ds-border)]">
                  {succeededItems.map((item) => {
                    const res = item.result!;
                    return (
                      <div
                        key={item.clientId}
                        className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/problems/${res.slug}`}
                              className="break-all text-xs font-semibold text-[var(--ds-text-strong)] hover:text-[var(--ds-accent)] hover:underline"
                            >
                              {res.title}
                            </Link>
                            <Link
                              href={`/problems/${res.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Mở bài ${res.title} trong tab mới`}
                              className="text-[var(--ds-muted)] hover:text-[var(--ds-accent)]"
                            >
                              <ExternalLink className="size-3.5" aria-hidden="true" />
                            </Link>
                            <span
                              className={`ds-badge ds-badge-sm ${
                                res.published ? "ds-badge-success" : "ds-badge-warning"
                              }`}
                            >
                              {res.published ? "Đã đăng" : "Chờ duyệt"}
                            </span>
                          </div>
                          <p className="ds-mono mt-0.5 break-all text-[11px] text-[var(--ds-muted)]">
                            {res.slug} · {res.sampleCount} ví dụ · {res.hiddenTestCount} test ẩn
                          </p>
                        </div>
                        <Link
                          href={`/problems/${res.slug}/edit`}
                          className="ds-btn ds-btn-sm ds-btn-secondary min-h-10 sm:min-h-8"
                        >
                          <Pencil className="size-3" aria-hidden="true" />
                          Sửa
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 border-t border-[var(--ds-border)] pt-3">
              {summary.failed > 0 && (
                <button
                  type="button"
                  disabled={state.isRunning}
                  onClick={handleRetryFailed}
                  className="ds-btn ds-btn-sm ds-btn-primary min-h-10 sm:min-h-8"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  Thử lại mục lỗi
                </button>
              )}
              {(summary.failed > 0 || summary.skipped > 0) && (
                <button
                  type="button"
                  disabled={state.isRunning}
                  onClick={handleClearFailedSkipped}
                  className="ds-btn ds-btn-sm ds-btn-secondary min-h-10 sm:min-h-8"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Xóa mục lỗi/bỏ qua
                </button>
              )}
              <button
                type="button"
                disabled={state.isRunning}
                onClick={handleClearAll}
                className="ds-btn ds-btn-sm ds-btn-ghost min-h-10 sm:min-h-8"
              >
                Nhập lô mới
              </button>
              <Link href="/problems" className="ds-btn ds-btn-sm ds-btn-secondary ml-auto min-h-10 sm:min-h-8">
                Về danh sách bài
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
