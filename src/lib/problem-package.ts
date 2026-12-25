import { unzipSync } from "fflate";

export type ImportedProblemPackage = {
  title?: string;
  slug?: string;
  statement?: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
  timeLimitMs?: number;
  memoryLimitMb?: number;
  ioMode?: "STDIO" | "FILE";
  inputFile?: string;
  outputFile?: string;
  judgeType?: "STANDARD" | "HEURISTIC" | "INTERACTIVE";
  scoringMode?: "ICPC" | "VNOI";
  samples: { name: string; input: string; output: string }[];
  tests: { name: string; input: string; output: string }[];
  warnings: string[];
  sourceFormat: "A2OJ_ZIP" | "POLYGON_XML_ZIP";
};

export type PackageValidationError = { path?: string; message: string };

const MAX_ARCHIVE_BYTES = 50 * 1024 * 1024;
const MAX_ENTRY_BYTES = 30 * 1024 * 1024;
const MAX_TOTAL_BYTES = 200 * 1024 * 1024;
const MAX_CASES = 200;
const MAX_MANIFEST_BYTES = 1024 * 1024;
const MAX_STATEMENT_BYTES = 2 * 1024 * 1024;

const DIFFICULTIES = new Set(["EASY", "MEDIUM", "HARD"]);
const IOMODES = new Set(["STDIO", "FILE"]);
const JUDGES = new Set(["STANDARD", "HEURISTIC", "INTERACTIVE"]);
const SCORING = new Set(["ICPC", "VNOI"]);

function normalizeName(name: string): string {
  return name.replace(/\\/g, "/").replace(/^\.?\//, "").trim();
}

function basename(path: string): string {
  const n = normalizeName(path);
  return n.split("/").pop() ?? n;
}

function dirname(path: string): string {
  const n = normalizeName(path);
  const parts = n.split("/");
  parts.pop();
  return parts.join("/");
}

function isUnsafePath(name: string): boolean {
  const n = name.replace(/\\/g, "/");
  if (!n || n.includes("\0")) return true;
  if (n.startsWith("/") || /^[A-Za-z]:/.test(n)) return true;
  return n.split("/").some((p) => p === ".." || p === "");
}

function textOf(bytes: Uint8Array, maxBytes = MAX_ENTRY_BYTES, label = "file"): string {
  if (bytes.byteLength > maxBytes) throw new Error(`${label} vượt quá giới hạn ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  // Reject obvious binary (NUL bytes) to avoid garbage import.
  const sample = bytes.subarray(0, Math.min(bytes.length, 4096));
  for (let i = 0; i < sample.length; i++) if (sample[i] === 0) throw new Error(`${label} có nội dung nhị phân không hợp lệ.`);
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

function parseIntField(v: unknown, min: number, max: number): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const n = typeof v === "number" ? v : Number(String(v));
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < min || n > max) return NaN;
  return n;
}

function parseManifest(raw: string): Record<string, unknown> {
  let obj: unknown;
  try { obj = JSON.parse(raw); } catch { throw new Error("problem.json không phải JSON hợp lệ."); }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw new Error("problem.json phải là object JSON.");
  return obj as Record<string, unknown>;
}

function pickCasePairs(files: Map<string, Uint8Array>, dirFilter: (dir: string, base: string) => "sample" | "test" | null) {
  const byKey = new Map<string, { name: string; dir: string; kind: "sample" | "test"; inPath?: string; outPath?: string; inBytes?: Uint8Array; outBytes?: Uint8Array }>();
  for (const [path, bytes] of files) {
    const base = basename(path);
    const m = base.match(/^(.*)\.(in|out|ans)$/i);
    if (!m) continue;
    const dir = dirname(path);
    const kind = dirFilter(dir, base);
    if (!kind) continue;
    const stem = m[1];
    const key = `${kind}::${dir}::${stem}`.toLowerCase();
    const row = byKey.get(key) ?? { name: stem || base, dir, kind };
    const ext = m[2].toLowerCase();
    if (ext === "in") { row.inPath = path; row.inBytes = bytes; }
    else { row.outPath = path; row.outBytes = bytes; }
    byKey.set(key, row);
  }
  const rows = [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }) || a.dir.localeCompare(b.dir));
  const missing: string[] = [];
  const pairs: { kind: "sample" | "test"; name: string; input: Uint8Array; output: Uint8Array }[] = [];
  for (const row of rows) {
    if (!row.inBytes || !row.outBytes) {
      missing.push(row.name);
      continue;
    }
    pairs.push({ kind: row.kind, name: row.name, input: row.inBytes, output: row.outBytes });
  }
  return { pairs, missing };
}

function decodeCases(pairs: { kind: "sample" | "test"; name: string; input: Uint8Array; output: Uint8Array }[]) {
  const samples: ImportedProblemPackage["samples"] = [];
  const tests: ImportedProblemPackage["tests"] = [];
  for (const p of pairs) {
    const input = textOf(p.input, MAX_ENTRY_BYTES, `Input ${p.name}`);
    const output = textOf(p.output, MAX_ENTRY_BYTES, `Output ${p.name}`);
    const target = p.kind === "sample" ? samples : tests;
    target.push({ name: p.name, input, output });
  }
  return { samples, tests };
}

function detectA2oj(files: Map<string, Uint8Array>): { manifestPath: string; manifest: Record<string, unknown> } | null {
  const candidates = ["problem.json", "a2oj-problem.json", "problem/problem.json", "metadata.json"];
  for (const c of candidates) {
    const found = [...files.keys()].find((k) => normalizeName(k).toLowerCase() === c);
    if (found) return { manifestPath: found, manifest: parseManifest(textOf(files.get(found)!, MAX_MANIFEST_BYTES, "problem.json")) };
  }
  // also accept any top-level problem.json
  for (const [k, v] of files) {
    if (basename(k).toLowerCase() === "problem.json") return { manifestPath: k, manifest: parseManifest(textOf(v, MAX_MANIFEST_BYTES, "problem.json")) };
  }
  return null;
}

function detectPolygon(files: Map<string, Uint8Array>): boolean {
  return [...files.keys()].some((k) => basename(k).toLowerCase() === "problem.xml");
}

function parsePolygonBasic(files: Map<string, Uint8Array>): ImportedProblemPackage {
  // Minimal, safe Polygon extraction: statement from statements/*/problem.tex (as plain text fallback) or problem-properties; tests from tests/.
  const warnings: string[] = [];
  let title: string | undefined;
  let timeLimitMs: number | undefined;
  let memoryLimitMb: number | undefined;
  let statement: string | undefined;

  // problem.xml metadata (best-effort, regex-based to avoid new XML dep; content is trusted only as text fields).
  const xmlPath = [...files.keys()].find((k) => basename(k).toLowerCase() === "problem.xml");
  if (xmlPath) {
    const xml = textOf(files.get(xmlPath)!, MAX_MANIFEST_BYTES, "problem.xml");
    const nameMatch = xml.match(/<name[^>]*\bvalue="([^"]+)"/i) || xml.match(/<problem[^>]*\bshort-name="([^"]+)"/i);
    if (nameMatch?.[1]) title = nameMatch[1].trim();
    const tl = xml.match(/<time-limit>\s*(\d+)\s*<\/time-limit>/i);
    if (tl) timeLimitMs = Number(tl[1]);
    const ml = xml.match(/<memory-limit>\s*(\d+)\s*<\/memory-limit>/i);
    if (ml) {
      const bytes = Number(ml[1]);
      if (Number.isFinite(bytes) && bytes > 0) memoryLimitMb = Math.max(1, Math.round(bytes / (1024 * 1024)));
    }
  }

  // Statement: prefer statements/.html or problem.txt; .tex is imported as raw text with warning.
  const statementCandidates = [...files.keys()]
    .filter((k) => /(^|\/)statements\/.*\/(problem\.(html|txt|md)|problem\.tex)$/i.test(normalizeName(k)))
    .sort((a, b) => a.length - b.length);
  const pickedStatement = statementCandidates.find((k) => /\.(md|txt|html)$/i.test(k)) ?? statementCandidates[0];
  if (pickedStatement) {
    const raw = textOf(files.get(pickedStatement)!, MAX_STATEMENT_BYTES, "statement");
    if (/\.tex$/i.test(pickedStatement)) {
      warnings.push("Statement Polygon (.tex) được nhập dưới dạng thô; cần rà soát/chuyển sang Markdown.");
      statement = raw;
    } else if (/\.html$/i.test(pickedStatement)) {
      // Very small HTML-to-text fallback (no dep). Keep readable.
      statement = raw.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+\n/g, "\n").trim();
      warnings.push("Statement HTML đã được chuyển tạm sang text; nên kiểm tra định dạng.");
    } else {
      statement = raw;
    }
  } else {
    warnings.push("Không tìm thấy statement trong package Polygon.");
  }

  // Tests: Polygon uses tests/01, tests/01.a (answer). Sometimes samples are in statements or marked; we treat all as hidden unless in samples dir.
  const byKey = new Map<string, { name: string; inPath?: string; outPath?: string; inBytes?: Uint8Array; outBytes?: Uint8Array; sample: boolean }>();
  for (const [path, bytes] of files) {
    const n = normalizeName(path);
    const base = basename(n);
    const dir = dirname(n).toLowerCase();
    if (!/(^|\/)tests(\/|$)/i.test(n) && !/(^|\/)samples?(\/|$)/i.test(n)) continue;
    if (base.endsWith("/")) continue;
    // Polygon: "01" input, "01.a" output; also .in/.out
    let stem: string | null = null;
    let side: "in" | "out" | null = null;
    let m = base.match(/^(.*)\.(in)$/i);
    if (m) { stem = m[1]; side = "in"; }
    m = base.match(/^(.*)\.(out|ans|a)$/i);
    if (m) { stem = m[1]; side = "out"; }
    if (!stem || !side) {
      // Polygon plain files: tests/01 is input, tests/01.a is output
      if (/\.(a|ans|out)$/i.test(base)) { stem = base.replace(/\.(a|ans|out)$/i, ""); side = "out"; }
      else if (/^[^.]+$/.test(base) && /(^|\/)tests(\/|$)/i.test(n)) { stem = base; side = "in"; }
    }
    if (!stem || !side) continue;
    const sample = /(^|\/)samples?(\/|$)/i.test(n);
    const key = `${sample ? "s" : "t"}::${stem}`.toLowerCase();
    const row = byKey.get(key) ?? { name: stem, sample };
    if (side === "in") { row.inBytes = bytes; row.inPath = path; } else { row.outBytes = bytes; row.outPath = path; }
    byKey.set(key, row);
  }
  const rows = [...byKey.values()].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));
  const pairs: { kind: "sample" | "test"; name: string; input: Uint8Array; output: Uint8Array }[] = [];
  const missing: string[] = [];
  for (const row of rows) {
    if (!row.inBytes || !row.outBytes) { missing.push(row.name); continue; }
    pairs.push({ kind: row.sample ? "sample" : "test", name: row.name, input: row.inBytes, output: row.outBytes });
  }
  if (missing.length) warnings.push(`Một số test thiếu cặp in/out và đã bị bỏ qua: ${missing.slice(0, 8).join(", ")}${missing.length > 8 ? "…" : ""}`);
  const { samples, tests } = decodeCases(pairs);
  if (samples.length === 0 && tests.length > 0) warnings.push("Package Polygon không phân biệt sample rõ ràng; tất cả test đang được nhập như hidden test.");

  return {
    title,
    statement,
    timeLimitMs,
    memoryLimitMb,
    samples,
    tests,
    warnings,
    sourceFormat: "POLYGON_XML_ZIP",
  };
}

export function parseProblemPackageZip(data: Uint8Array): ImportedProblemPackage {
  if (data.byteLength > MAX_ARCHIVE_BYTES) throw new Error("File ZIP vượt quá giới hạn 50 MB.");

  let totalUncompressedBytes = 0;
  let relevantFileCount = 0;
  const files = new Map<string, Uint8Array>();
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let unzipped: Record<string, Uint8Array>;
  try {
    unzipped = unzipSync(data, {
      filter(file) {
        if (file.name.endsWith("/")) return false;
        const name = file.name;
        if (isUnsafePath(name)) throw new Error("ZIP chứa đường dẫn không an toàn.");
        // allow known text/data files only
        const base = basename(name).toLowerCase();
        const allowed = /\.(in|out|ans|a|txt|md|json|xml|tex|html)$/i.test(base) || /^[^.]+$/.test(base);
        if (!allowed) return false;
        if (file.originalSize != null && file.originalSize > MAX_ENTRY_BYTES) {
          throw new Error(`File \"${base}\" vượt quá giới hạn 30 MB.`);
        }
        totalUncompressedBytes += file.originalSize ?? 0;
        if (totalUncompressedBytes > MAX_TOTAL_BYTES) throw new Error("Tổng dung lượng test giải nén vượt quá 200 MB.");
        relevantFileCount++;
        if (relevantFileCount > MAX_CASES * 4) throw new Error("ZIP chứa quá nhiều file.");
        return true;
      },
    });
  } catch (e) {
    if (e instanceof Error) throw e;
    throw new Error("Không thể đọc file ZIP.");
  }

  for (const [name, bytes] of Object.entries(unzipped)) {
    const norm = normalizeName(name);
    if (isUnsafePath(norm)) throw new Error("ZIP chứa đường dẫn không an toàn.");
    files.set(norm, bytes);
  }

  const a2oj = detectA2oj(files);
  if (a2oj) {
    const m = a2oj.manifest;
    const warnings: string[] = [];
    const title = typeof m.title === "string" ? m.title.trim() : undefined;
    const slug = typeof m.slug === "string" ? m.slug.trim() : undefined;
    const difficulty = typeof m.difficulty === "string" && DIFFICULTIES.has(m.difficulty.toUpperCase()) ? (m.difficulty.toUpperCase() as ImportedProblemPackage["difficulty"]) : undefined;
    const timeLimitMs = parseIntField(m.timeLimitMs ?? m.time_limit_ms, 100, 15000);
    const memoryLimitMb = parseIntField(m.memoryLimitMb ?? m.memory_limit_mb, 16, 1024);
    const ioMode = typeof m.ioMode === "string" && IOMODES.has(m.ioMode.toUpperCase()) ? (m.ioMode.toUpperCase() as "STDIO" | "FILE") : undefined;
    const judgeType = typeof m.judgeType === "string" && JUDGES.has(m.judgeType.toUpperCase()) ? (m.judgeType.toUpperCase() as ImportedProblemPackage["judgeType"]) : undefined;
    const scoringMode = typeof m.scoringMode === "string" && SCORING.has(m.scoringMode.toUpperCase()) ? (m.scoringMode.toUpperCase() as ImportedProblemPackage["scoringMode"]) : undefined;
    if (Number.isNaN(timeLimitMs as number)) throw new Error("timeLimitMs không hợp lệ (100-15000).");
    if (Number.isNaN(memoryLimitMb as number)) throw new Error("memoryLimitMb không hợp lệ (16-1024).");
    const inputFile = typeof m.inputFile === "string" ? m.inputFile.trim() : undefined;
    const outputFile = typeof m.outputFile === "string" ? m.outputFile.trim() : undefined;

    let statement = typeof m.statement === "string" ? m.statement : undefined;
    const statementFile = typeof m.statementFile === "string" ? m.statementFile : "statement.md";
    if (!statement) {
      const stPath = [...files.keys()].find((k) => normalizeName(k).toLowerCase() === normalizeName(statementFile).toLowerCase())
        ?? [...files.keys()].find((k) => /^statement\.(md|txt)$/i.test(basename(k)));
      if (stPath) statement = textOf(files.get(stPath)!, MAX_STATEMENT_BYTES, "statement");
    }
    if (!statement) warnings.push("Không tìm thấy statement (statement.md hoặc field statement)." );

    const { pairs, missing } = pickCasePairs(files, (dir) => {
      const d = dir.toLowerCase();
      if (d === "samples" || d.endsWith("/samples") || d.includes("/samples/") || d.startsWith("samples/")) return "sample";
      if (d === "tests" || d.endsWith("/tests") || d.includes("/tests/") || d.startsWith("tests/")) return "test";
      // root-level pairs: if manifest declares samples/tests folders not used, treat as tests
      if (d === "" || d === ".") return "test";
      return null;
    });
    if (missing.length) warnings.push(`Một số test thiếu cặp in/out và đã bị bỏ qua: ${missing.slice(0, 8).join(", ")}${missing.length > 8 ? "…" : ""}`);
    const { samples, tests } = decodeCases(pairs);

    if (samples.length + tests.length === 0) {
      // fallback: try parse test case zip format as hidden tests
      const flat = pickCasePairs(files, () => "test");
      const decoded = decodeCases(flat.pairs);
      if (decoded.tests.length > 0) {
        warnings.push("Không có thư mục samples/tests rõ ràng; các cặp .in/.out được nhập như hidden test.");
        return { title, slug, statement, difficulty, timeLimitMs, memoryLimitMb, ioMode, inputFile, outputFile, judgeType, scoringMode, samples: [], tests: decoded.tests, warnings, sourceFormat: "A2OJ_ZIP" };
      }
    }

    if (samples.length + tests.length > MAX_CASES) throw new Error(`Package vượt quá ${MAX_CASES} test cases.`);

    return { title, slug, statement, difficulty, timeLimitMs, memoryLimitMb, ioMode, inputFile, outputFile, judgeType, scoringMode, samples, tests, warnings, sourceFormat: "A2OJ_ZIP" };
  }

  if (detectPolygon(files)) {
    const pkg = parsePolygonBasic(files);
    if (pkg.samples.length + pkg.tests.length > MAX_CASES) throw new Error(`Package vượt quá ${MAX_CASES} test cases.`);
    return pkg;
  }

  throw new Error("Không nhận diện được định dạng package. Cần problem.json (A2OJ) hoặc problem.xml (Polygon).");
}
