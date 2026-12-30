import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_BATCH_CONCURRENCY,
  MAX_BATCH_FILES,
  MAX_BATCH_TEXT_BYTES,
  MAX_BATCH_TOTAL_BYTES,
  MAX_BATCH_ZIP_BYTES,
  MAX_PREFLIGHT_SLUGS,
  applyBatchDefaults,
  batchImportReducer,
  classifyHttpError,
  createInitialBatchState,
  dedupeIncomingFiles,
  fetchPreflightExistingSlugs,
  formatBatchSummary,
  isBatchImportEnabled,
  isRetriableError,
  isSafeIoFilename,
  normalizeFileKey,
  parseTagsInput,
  recomputeBatchConflicts,
  runBatchQueue,
  stripControlAndBidiChars,
  validateItemOverrides,
  type BatchImportItem,
  type ImportItemError,
  type ImportItemSuccess,
} from "@/lib/batch-import";

function makeItem(
  overrides?: Partial<BatchImportItem> & { overridePatch?: Partial<BatchImportItem["overrides"]> },
): BatchImportItem {
  const { overridePatch, ...rest } = overrides ?? {};
  const id = rest.clientId ?? "item-1";
  const slug = overridePatch?.slug ?? "tong-hai-so";
  const filename = rest.filename ?? `${slug}.md`;
  const size = rest.fileSizeBytes ?? 512;
  const item: BatchImportItem = {
    clientId: id,
    filename,
    normalizedKey: normalizeFileKey(filename, size),
    fileSizeBytes: size,
    fileExt: filename.slice(filename.lastIndexOf(".")).toLowerCase(),
    sourceFormat: "A2OJ_MARKDOWN",
    statementMarkdown: "Cho hai số nguyên a và b. Hãy tính tổng a + b.",
    sampleCount: 1,
    hiddenTestCount: 1,
    totalTestCases: 2,
    warnings: [],
    validationErrors: [],
    dbSlugExists: false,
    overrides: {
      title: "Tổng hai số",
      slug,
      difficulty: "EASY",
      scoringMode: "ICPC",
      timeLimitMs: 1000,
      memoryLimitMb: 256,
      tagsInput: "math, implementation",
      ioMode: "STDIO",
      inputFile: "",
      outputFile: "",
      useSamplesAsTests: true,
      ...overridePatch,
    },
    touchedFields: {},
    status: "ready",
    attempt: 0,
    ...rest,
  };
  return item;
}

function makeSuccess(item: BatchImportItem, published = true): ImportItemSuccess {
  return {
    id: `db-${item.clientId}`,
    slug: item.overrides.slug,
    title: item.overrides.title,
    published,
    sourceFormat: item.sourceFormat ?? "A2OJ_MARKDOWN",
    sampleCount: item.sampleCount,
    hiddenTestCount: item.hiddenTestCount,
    totalTestCases: item.totalTestCases,
    warnings: [],
  };
}

describe("isBatchImportEnabled", () => {
  const original = process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT;
    } else {
      process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT = original;
    }
  });

  it("defaults to true when unset or not 'false'", () => {
    delete process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT;
    expect(isBatchImportEnabled()).toBe(true);
    process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT = "true";
    expect(isBatchImportEnabled()).toBe(true);
    process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT = "1";
    expect(isBatchImportEnabled()).toBe(true);
  });

  it("returns false when explicitly set to 'false'", () => {
    process.env.NEXT_PUBLIC_ENABLE_BATCH_IMPORT = "false";
    expect(isBatchImportEnabled()).toBe(false);
  });
});

describe("empty batch summary & runner", () => {
  it("returns zeroed summary for empty batch", () => {
    expect(formatBatchSummary([])).toEqual({
      total: 0,
      ready: 0,
      needsAttention: 0,
      uploading: 0,
      succeeded: 0,
      failed: 0,
      skipped: 0,
      cancelled: 0,
      publishedCount: 0,
      pendingCount: 0,
    });
  });

  it("runs zero calls for empty batch", async () => {
    const executeItem = vi.fn();
    const res = await runBatchQueue({
      items: [],
      concurrency: DEFAULT_BATCH_CONCURRENCY,
      signal: new AbortController().signal,
      executeItem,
    });
    expect(executeItem).not.toHaveBeenCalled();
    expect(res).toEqual({
      attempted: 0,
      succeeded: 0,
      failed: 0,
      cancelled: 0,
      authHalted: false,
    });
  });
});

describe("dedupeIncomingFiles & normalizeFileKey", () => {
  it("dedupes NFC vs NFD and case-insensitive filenames with matching sizes", () => {
    const nfc = "bài1.zip";
    const nfd = "ba\u0300i1.zip";
    const upper = "BÀI1.ZIP";

    expect(normalizeFileKey(nfc, 100)).toBe(normalizeFileKey(nfd, 100));
    expect(normalizeFileKey(nfc, 100)).toBe(normalizeFileKey(upper, 100));

    const res = dedupeIncomingFiles(new Set<string>(), [
      { name: nfc, size: 100 },
      { name: nfd, size: 100 },
      { name: upper, size: 100 },
      { name: upper, size: 200 },
    ]);
    expect(res.accepted.map((f) => `${f.name}:${f.size}`)).toEqual([
      `${nfc}:100`,
      `${upper}:200`,
    ]);
    expect(res.skippedDuplicates).toEqual([nfd, upper]);
  });

  it("rejects unsupported extensions, oversized zip/text, total cap, and >20 files", () => {
    const res = dedupeIncomingFiles(new Set<string>(), [
      { name: "doc.pdf", size: 100 },
      { name: "spec.docx", size: 100 },
      { name: "big.zip", size: MAX_BATCH_ZIP_BYTES + 1 },
      { name: "big.md", size: MAX_BATCH_TEXT_BYTES + 1 },
      { name: "ok.json", size: 1024 },
    ]);
    expect(res.accepted.map((f) => f.name)).toEqual(["ok.json"]);
    expect(res.rejectedUnsupported.map((f) => f.filename)).toEqual(["doc.pdf", "spec.docx"]);
    expect(res.rejectedOversized.map((f) => f.filename)).toEqual(["big.zip", "big.md"]);

    // >20 files cap
    const many = Array.from({ length: MAX_BATCH_FILES + 3 }, (_, i) => ({
      name: `p${i + 1}.md`,
      size: 10,
    }));
    const capRes = dedupeIncomingFiles(new Set<string>(), many);
    expect(capRes.accepted).toHaveLength(MAX_BATCH_FILES);
    expect(capRes.rejectedBatchCap).toHaveLength(3);

    // >40 MB total cap
    const bigZips = Array.from({ length: 11 }, (_, i) => ({
      name: `pkg-${i + 1}.zip`,
      size: MAX_BATCH_ZIP_BYTES,
    }));
    expect(10 * MAX_BATCH_ZIP_BYTES).toBe(MAX_BATCH_TOTAL_BYTES);
    const totalRes = dedupeIncomingFiles(new Set<string>(), bigZips);
    expect(totalRes.accepted).toHaveLength(10);
    expect(totalRes.rejectedTotalLimit).toHaveLength(1);
    expect(totalRes.rejectedTotalLimit[0].filename).toBe("pkg-11.zip");
  });
});

describe("sanitization & client validation parity", () => {
  it("strips control and bidi override characters", () => {
    const dirty = "abc\u202Edef\u0007\u2066ghi\n\tjkl";
    expect(stripControlAndBidiChars(dirty)).toBe("abcdefghijkl");
    expect(stripControlAndBidiChars(dirty, true)).toBe("abcdefghi\n\tjkl");
  });

  it("validates IO filenames strictly against server SAFE_IO_FILENAME_RE", () => {
    expect(isSafeIoFilename("SUM.INP")).toBe(true);
    expect(isSafeIoFilename("bai_01-test.out")).toBe(true);
    expect(isSafeIoFilename("A".repeat(100))).toBe(true);
    expect(isSafeIoFilename("")).toBe(false);
    expect(isSafeIoFilename("   ")).toBe(false);
    expect(isSafeIoFilename("SUM 1.INP")).toBe(false);
    expect(isSafeIoFilename(" SUM.INP")).toBe(false);
    expect(isSafeIoFilename("bài1.INP")).toBe(false);
    expect(isSafeIoFilename(".hidden.INP")).toBe(false);
    expect(isSafeIoFilename("_sum.INP")).toBe(false);
    expect(isSafeIoFilename("-sum.INP")).toBe(false);
    expect(isSafeIoFilename("sum..INP")).toBe(false);
    expect(isSafeIoFilename("../SUM.INP")).toBe(false);
    expect(isSafeIoFilename("dir/SUM.INP")).toBe(false);
    expect(isSafeIoFilename("dir\\SUM.INP")).toBe(false);
    expect(isSafeIoFilename("SUM\0.INP")).toBe(false);
    expect(isSafeIoFilename("SUM\u0007.INP")).toBe(false);
    expect(isSafeIoFilename("A".repeat(101))).toBe(false);
  });

  it("validates tags count, dedupe, and lengths", () => {
    expect(parseTagsInput("dp, Graph, dp, math")).toEqual({
      tags: ["dp", "graph", "math"],
      errors: [],
    });
    expect(parseTagsInput("a").errors.length).toBeGreaterThan(0);
    expect(parseTagsInput("x".repeat(33)).errors.length).toBeGreaterThan(0);
    const eleven = Array.from({ length: 11 }, (_, i) => `tag-${i + 1}`).join(",");
    expect(parseTagsInput(eleven).errors.length).toBeGreaterThan(0);
  });

  it("mirrors server Zod validation rules", () => {
    expect(validateItemOverrides(makeItem())).toEqual([]);

    expect(
      validateItemOverrides(makeItem({ overridePatch: { title: "A" } })).length,
    ).toBeGreaterThan(0);
    expect(
      validateItemOverrides(makeItem({ overridePatch: { title: "A".repeat(121) } })).length,
    ).toBeGreaterThan(0);
    expect(
      validateItemOverrides(makeItem({ overridePatch: { slug: "BadSlug" } })).length,
    ).toBeGreaterThan(0);
    expect(
      validateItemOverrides(makeItem({ overridePatch: { slug: "bad_slug" } })).length,
    ).toBeGreaterThan(0);
    expect(
      validateItemOverrides(makeItem({ overridePatch: { slug: "a" } })).length,
    ).toBeGreaterThan(0);
    expect(
      validateItemOverrides(
        makeItem({ overridePatch: { ioMode: "FILE", inputFile: "../a.inp", outputFile: "b\\c.out" } }),
      ).length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      validateItemOverrides(makeItem({ overridePatch: { tagsInput: "x" } })).length,
    ).toBeGreaterThan(0);
    expect(
      validateItemOverrides(makeItem({ overridePatch: { tagsInput: "t".repeat(33) } })).length,
    ).toBeGreaterThan(0);
    expect(
      validateItemOverrides(
        makeItem({
          overridePatch: {
            tagsInput: Array.from({ length: 11 }, (_, i) => `t${i}`).join(","),
          },
        }),
      ).length,
    ).toBeGreaterThan(0);
  });
});

describe("intra-batch slug collision detection", () => {
  it("flags duplicate slugs with 1-based index and resolves when edited", () => {
    const a = makeItem({ clientId: "a", overridePatch: { slug: "same-slug" } });
    const b = makeItem({ clientId: "b", overridePatch: { slug: "same-slug" } });
    const flagged = recomputeBatchConflicts([a, b]);
    expect(flagged[0].status).toBe("ready");
    expect(flagged[0].duplicateSlugOf).toBeUndefined();
    expect(flagged[1].status).toBe("needs-attention");
    expect(flagged[1].duplicateSlugOf).toBe(1);

    const state = { ...createInitialBatchState(), items: flagged };
    const resolved = batchImportReducer(state, {
      type: "UPDATE_OVERRIDE",
      clientId: "b",
      patch: { slug: "unique-slug" },
    });
    expect(resolved.items[1].status).toBe("ready");
    expect(resolved.items[1].duplicateSlugOf).toBeUndefined();
    expect(resolved.items[1].validationErrors).toEqual([]);
  });
});

describe("applyBatchDefaults", () => {
  it("preserves touched overrides on fill-empty, replaces on overwrite, and never mutates succeeded", () => {
    const readyUntouched = makeItem({
      clientId: "u",
      overridePatch: { slug: "bai-a", tagsInput: "", ioMode: "STDIO", difficulty: "EASY" },
    });
    const readyTouched = makeItem({
      clientId: "t",
      overridePatch: { slug: "bai-b", tagsInput: "dp", ioMode: "STDIO", difficulty: "EASY" },
      touchedFields: { difficulty: true, tagsInput: true },
    });
    const succeededItem = makeItem({
      clientId: "s",
      status: "succeeded",
      overridePatch: { slug: "bai-c", tagsInput: "", difficulty: "EASY" },
    });

    const filled = applyBatchDefaults([readyUntouched, readyTouched, succeededItem], {
      applyScope: "fill-empty",
      difficulty: "HARD",
      tagsInput: "math",
      ioMode: "FILE",
      fileNameTemplate: "SLUG_UPPER",
    });

    expect(filled[0].overrides.difficulty).toBe("HARD");
    expect(filled[0].overrides.tagsInput).toBe("math");
    expect(filled[0].overrides.ioMode).toBe("FILE");
    expect(filled[0].overrides.inputFile).toBe("BAIA.INP");
    expect(filled[0].overrides.outputFile).toBe("BAIA.OUT");

    expect(filled[1].overrides.difficulty).toBe("EASY");
    expect(filled[1].overrides.tagsInput).toBe("dp");
    expect(filled[1].overrides.ioMode).toBe("FILE");
    expect(filled[1].overrides.inputFile).toBe("BAIB.INP");

    expect(filled[2].overrides.difficulty).toBe("EASY");
    expect(filled[2].overrides.tagsInput).toBe("");
    expect(filled[2].status).toBe("succeeded");

    const overwritten = applyBatchDefaults(filled, {
      applyScope: "overwrite",
      difficulty: "MEDIUM",
      tagsInput: "greedy",
      ioMode: "FILE",
      fileNameTemplate: "SLUG_UPPER",
    });

    expect(overwritten[1].overrides.difficulty).toBe("MEDIUM");
    expect(overwritten[1].overrides.tagsInput).toBe("greedy");
    expect(overwritten[1].touchedFields.difficulty).toBeUndefined();
    expect(overwritten[1].touchedFields.tagsInput).toBeUndefined();
    expect(overwritten[2].overrides.difficulty).toBe("EASY");
    expect(overwritten[2].overrides.tagsInput).toBe("");
  });
});

describe("batchImportReducer", () => {
  it("retry-only-failed never touches succeeded items", () => {
    const s = makeItem({ clientId: "s", status: "succeeded", overridePatch: { slug: "ok-1" } });
    s.result = makeSuccess(s);
    const f = makeItem({
      clientId: "f",
      status: "failed",
      overridePatch: { slug: "bad-1" },
      error: { error: "boom", code: "NETWORK_ERROR" },
    });
    const k = makeItem({ clientId: "k", status: "skipped", overridePatch: { slug: "skip-1" } });

    const next = batchImportReducer(
      { ...createInitialBatchState(), items: [s, f, k] },
      { type: "PREPARE_RETRY_FAILED" },
    );
    expect(next.items[0].status).toBe("succeeded");
    expect(next.items[0].result?.id).toBe("db-s");
    expect(next.items[1].status).toBe("ready");
    expect(next.items[1].error).toBeUndefined();
    expect(next.items[2].status).toBe("skipped");
  });

  it("supports skip/restore, reorder, and remove", () => {
    const a = makeItem({ clientId: "a", overridePatch: { slug: "one" } });
    const b = makeItem({ clientId: "b", overridePatch: { slug: "two" } });
    let state = { ...createInitialBatchState(), items: [a, b] };

    state = batchImportReducer(state, { type: "TOGGLE_SKIP", clientId: "a" });
    expect(state.items[0].status).toBe("skipped");

    state = batchImportReducer(state, { type: "TOGGLE_SKIP", clientId: "a" });
    expect(state.items[0].status).toBe("ready");

    state = batchImportReducer(state, { type: "REORDER_ITEM", clientId: "b", direction: "up" });
    expect(state.items.map((i) => i.clientId)).toEqual(["b", "a"]);

    state = batchImportReducer(state, { type: "REMOVE_ITEM", clientId: "b" });
    expect(state.items.map((i) => i.clientId)).toEqual(["a"]);
  });
});

describe("classifyHttpError & isRetriableError", () => {
  it("classifies status codes and retryability accurately", () => {
    const e429 = classifyHttpError(429, { error: "Too many" }, "3");
    expect(e429.code).toBe("RATE_LIMITED");
    expect(e429.retryAfterSeconds).toBe(3);
    expect(isRetriableError(e429)).toBe(true);

    const e503 = classifyHttpError(503, { error: "Unavailable" });
    expect(e503.code).toBe("SERVER_ERROR");
    expect(isRetriableError(e503)).toBe(true);

    const e409 = classifyHttpError(409, { error: "Exists" });
    expect(e409.code).toBe("SLUG_CONFLICT");
    expect(isRetriableError(e409)).toBe(false);

    expect(isRetriableError(classifyHttpError(400, null))).toBe(false);
    expect(isRetriableError(classifyHttpError(401, null))).toBe(false);
    expect(isRetriableError(classifyHttpError(403, null))).toBe(false);
    expect(isRetriableError(classifyHttpError(413, null))).toBe(false);
    expect(isRetriableError({ error: "cancel", code: "CANCELLED" })).toBe(false);
  });
});

describe("runBatchQueue", () => {
  it("honors concurrency cap", async () => {
    const items = [
      makeItem({ clientId: "1", overridePatch: { slug: "p1" } }),
      makeItem({ clientId: "2", overridePatch: { slug: "p2" } }),
      makeItem({ clientId: "3", overridePatch: { slug: "p3" } }),
      makeItem({ clientId: "4", overridePatch: { slug: "p4" } }),
    ];

    let active = 0;
    let peak = 0;
    const res = await runBatchQueue({
      items,
      concurrency: 2,
      signal: new AbortController().signal,
      executeItem: async (item) => {
        active++;
        peak = Math.max(peak, active);
        await new Promise((r) => setTimeout(r, 15));
        active--;
        return makeSuccess(item);
      },
    });

    expect(peak).toBeLessThanOrEqual(2);
    expect(peak).toBe(2);
    expect(res.succeeded).toBe(4);
    expect(res.failed).toBe(0);
  });

  it("isolates partial failures and does NOT auto-retry 409", async () => {
    const items = [
      makeItem({ clientId: "ok-1", overridePatch: { slug: "ok-1" } }),
      makeItem({ clientId: "conflict", overridePatch: { slug: "dup-db" } }),
      makeItem({ clientId: "ok-2", overridePatch: { slug: "ok-2" } }),
    ];
    const attempts: Record<string, number> = {};
    const succeeded: string[] = [];
    const failed: string[] = [];

    const res = await runBatchQueue({
      items,
      concurrency: 1,
      signal: new AbortController().signal,
      sleep: async () => {},
      executeItem: async (item) => {
        attempts[item.clientId] = (attempts[item.clientId] ?? 0) + 1;
        if (item.clientId === "conflict") {
          throw { error: "Conflict", code: "SLUG_CONFLICT", status: 409 } satisfies ImportItemError;
        }
        return makeSuccess(item);
      },
      onItemSuccess: (id) => succeeded.push(id),
      onItemError: (id) => failed.push(id),
    });

    expect(attempts.conflict).toBe(1);
    expect(succeeded).toEqual(["ok-1", "ok-2"]);
    expect(failed).toEqual(["conflict"]);
    expect(res.succeeded).toBe(2);
    expect(res.failed).toBe(1);
  });

  it("stops remaining queued items when AbortController aborts", async () => {
    const items = [
      makeItem({ clientId: "1", overridePatch: { slug: "p1" } }),
      makeItem({ clientId: "2", overridePatch: { slug: "p2" } }),
      makeItem({ clientId: "3", overridePatch: { slug: "p3" } }),
    ];
    const controller = new AbortController();
    const cancelled: string[] = [];

    const res = await runBatchQueue({
      items,
      concurrency: 1,
      signal: controller.signal,
      executeItem: async (item) => {
        if (item.clientId === "1") {
          controller.abort();
        }
        return makeSuccess(item);
      },
      onItemCancelled: (id) => cancelled.push(id),
    });

    expect(res.succeeded).toBe(1);
    expect(res.cancelled).toBe(2);
    expect(cancelled).toEqual(["2", "3"]);
  });

  it("halts remaining items on 401 AUTH_REQUIRED", async () => {
    const items = [
      makeItem({ clientId: "1", overridePatch: { slug: "p1" } }),
      makeItem({ clientId: "2", overridePatch: { slug: "p2" } }),
      makeItem({ clientId: "3", overridePatch: { slug: "p3" } }),
    ];
    const authHaltedSpy = vi.fn();
    const cancelled: string[] = [];
    const executeItem = vi.fn(async () => {
      throw { error: "Unauthorized", code: "AUTH_REQUIRED", status: 401 } satisfies ImportItemError;
    });

    const res = await runBatchQueue({
      items,
      concurrency: 1,
      signal: new AbortController().signal,
      executeItem,
      onAuthHalted: authHaltedSpy,
      onItemCancelled: (id) => cancelled.push(id),
    });

    expect(executeItem).toHaveBeenCalledTimes(1);
    expect(authHaltedSpy).toHaveBeenCalledTimes(1);
    expect(res.authHalted).toBe(true);
    expect(res.failed).toBe(1);
    expect(res.cancelled).toBe(2);
    expect(cancelled).toEqual(["2", "3"]);
  });

  it("retries 429 with Retry-After and succeeds, and retries 503 once", async () => {
    const item429 = makeItem({ clientId: "rl", overridePatch: { slug: "rl" } });
    const item503 = makeItem({ clientId: "s503", overridePatch: { slug: "s503" } });
    const sleeps: number[] = [];
    const counts: Record<string, number> = {};

    const res = await runBatchQueue({
      items: [item429, item503],
      concurrency: 1,
      signal: new AbortController().signal,
      sleep: async (ms) => {
        sleeps.push(ms);
      },
      executeItem: async (item) => {
        counts[item.clientId] = (counts[item.clientId] ?? 0) + 1;
        if (item.clientId === "rl" && counts.rl === 1) {
          throw {
            error: "Rate limited",
            code: "RATE_LIMITED",
            status: 429,
            retryAfterSeconds: 2,
          } satisfies ImportItemError;
        }
        if (item.clientId === "s503" && counts.s503 === 1) {
          throw {
            error: "Service unavailable",
            code: "SERVER_ERROR",
            status: 503,
          } satisfies ImportItemError;
        }
        return makeSuccess(item);
      },
    });

    expect(res.succeeded).toBe(2);
    expect(res.failed).toBe(0);
    expect(counts.rl).toBe(2);
    expect(counts.s503).toBe(2);
    expect(sleeps[0]).toBe(2000);
    expect(sleeps[1]).toBeGreaterThanOrEqual(500);
  });
});

describe("fetchPreflightExistingSlugs", () => {
  it("chunks more than 100 slugs across requests and unions results", async () => {
    const slugs = Array.from({ length: MAX_PREFLIGHT_SLUGS + 35 }, (_, i) => `prob-${i + 1}`);
    const sentChunks: string[][] = [];

    const mockFetch = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const parsed = JSON.parse(String(init?.body)) as { slugs: string[] };
      sentChunks.push(parsed.slugs);
      const found = sentChunks.length === 1 ? ["prob-1", "prob-50"] : ["prob-50", "prob-120"];
      return new Response(JSON.stringify({ existingSlugs: found }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as unknown as typeof fetch;

    const existing = await fetchPreflightExistingSlugs(slugs, undefined, mockFetch);
    expect(sentChunks).toHaveLength(2);
    expect(sentChunks[0]).toHaveLength(100);
    expect(sentChunks[1]).toHaveLength(35);
    expect(existing.sort()).toEqual(["prob-1", "prob-120", "prob-50"]);
  });
});
