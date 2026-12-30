import {
  strToU8,
  Unzip,
  UnzipInflate,
  zipSync,
  type AsyncFlateStreamHandler,
  type UnzipDecoder,
} from "fflate";

export type ImportedCase = {
  name: string;
  input: string;
  output: string;
  points?: number;
  isSample?: boolean;
};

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
  interactorSource?: string;
  heuristicTolerancePercent?: number;
  scoringMode?: "ICPC" | "VNOI";
  tags?: string[];
  samples: ImportedCase[];
  tests: ImportedCase[];
  warnings: string[];
  sourceFormat:
    | "A2OJ_ZIP"
    | "POLYGON_XML_ZIP"
    | "TEST_ARCHIVE_ZIP"
    | "A2OJ_JSON"
    | "A2OJ_MARKDOWN";
};

export type ExpandedTestCase = {
  name: string;
  input: string;
  output: string;
  isSample: boolean;
  points: number;
};

export type PackageValidationError = { path?: string; message: string };

const MAX_ARCHIVE_BYTES = 50 * 1024 * 1024;
const MAX_ENTRY_BYTES = 30 * 1024 * 1024;
const MAX_TOTAL_BYTES = 50 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 1000;
const MAX_COMPRESSION_RATIO = 50;
const RATIO_CHECK_MIN_BYTES = 4096;
const INFLATE_SLICE_BYTES = 4096;
const MAX_CASES = 200;
const MAX_MANIFEST_BYTES = 1024 * 1024;
const MAX_STATEMENT_BYTES = 2 * 1024 * 1024;
const MAX_SOURCE_BYTES = 5 * 1024 * 1024;

const CONTROL_OR_BIDI_RE = /[\u0000-\u001f\u007f\u202A-\u202E\u2066-\u2069]/;
const ENCODED_TRAVERSAL_RE = /%2e%2e|%2f|%5c/i;
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: false });

const DIFFICULTIES = new Set(["EASY", "MEDIUM", "HARD"]);
const IOMODES = new Set(["STDIO", "FILE"]);
const JUDGES = new Set(["STANDARD", "HEURISTIC", "INTERACTIVE"]);
const SCORING = new Set(["ICPC", "VNOI"]);

export function slugifyProblemTitle(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");
}

function normalizeTags(raw: unknown): string[] | undefined {
  if (raw === undefined || raw === null) return undefined;
  let list: string[];
  if (Array.isArray(raw)) {
    list = raw.filter((v): v is string => typeof v === "string");
  } else if (typeof raw === "string") {
    list = raw.split(",");
  } else {
    return undefined;
  }
  const cleaned = [...new Set(list.map((t) => t.trim().toLowerCase()).filter((t) => t.length >= 2 && t.length <= 32))].slice(0, 10);
  return cleaned.length > 0 ? cleaned : undefined;
}

function normalizeName(name: string): string {
  return name.normalize("NFC").replace(/\\/g, "/").replace(/^\.?\//, "").trim();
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
  if (!name || name.includes("\\") || CONTROL_OR_BIDI_RE.test(name) || ENCODED_TRAVERSAL_RE.test(name)) {
    return true;
  }
  if (name.startsWith("/") || /^[A-Za-z]:/.test(name)) return true;
  return name.split("/").some((p) => p === ".." || p === "");
}

function isUnsafeZipEntryName(rawName: string): boolean {
  const target = rawName.endsWith("/") ? rawName.slice(0, -1) : rawName;
  return isUnsafePath(target);
}

function decodeZipEntryName(bytes: Uint8Array, isUtf8: boolean): string {
  if (isUtf8) return UTF8_DECODER.decode(bytes);
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
  return out;
}

function hasValidZipMagic(data: Uint8Array): boolean {
  if (data.byteLength < 4) return false;
  if (data[0] !== 0x50 || data[1] !== 0x4b) return false;
  return (data[2] === 0x03 && data[3] === 0x04) || (data[2] === 0x05 && data[3] === 0x06);
}

type ZipCentralEntry = {
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
};

function inspectZipCentralDirectory(data: Uint8Array): {
  totalEntries: number;
  entriesByName: Map<string, ZipCentralEntry[]>;
} {
  const minEocdSize = 22;
  if (data.byteLength < minEocdSize) {
    throw new Error("File ZIP bị lỗi hoặc không đúng định dạng.");
  }

  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const searchStart = Math.max(0, data.byteLength - minEocdSize - 65535);
  let eocdOffset = -1;
  for (let i = data.byteLength - minEocdSize; i >= searchStart; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error("File ZIP bị lỗi hoặc thiếu Central Directory.");
  }

  const totalEntriesDisk = view.getUint16(eocdOffset + 8, true);
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdSize = view.getUint32(eocdOffset + 12, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);

  if (totalEntries === 0xffff || cdOffset === 0xffffffff || cdSize === 0xffffffff) {
    throw new Error("Định dạng ZIP64 không được hỗ trợ.");
  }
  if (totalEntries > MAX_ZIP_ENTRIES || totalEntriesDisk > MAX_ZIP_ENTRIES) {
    throw new Error(`ZIP chứa quá nhiều entry (tối đa ${MAX_ZIP_ENTRIES}).`);
  }
  if (cdOffset + cdSize > eocdOffset) {
    throw new Error("File ZIP bị lỗi (Central Directory vượt quá kích thước file).");
  }

  const entriesByName = new Map<string, ZipCentralEntry[]>();
  let pos = cdOffset;
  for (let i = 0; i < totalEntries; i++) {
    if (pos + 46 > cdOffset + cdSize || view.getUint32(pos, true) !== 0x02014b50) {
      throw new Error("File ZIP bị lỗi (Central Directory entry không hợp lệ).");
    }
    const flags = view.getUint16(pos + 8, true);
    const compressionMethod = view.getUint16(pos + 10, true);
    const compressedSize = view.getUint32(pos + 20, true);
    const uncompressedSize = view.getUint32(pos + 24, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const externalAttrs = view.getUint32(pos + 38, true);

    const nextPos = pos + 46 + nameLen + extraLen + commentLen;
    if (nextPos > cdOffset + cdSize) {
      throw new Error("File ZIP bị lỗi (Central Directory entry bị cắt ngắn).");
    }

    const posixMode = (externalAttrs >>> 16) & 0o170000;
    if (posixMode === 0o120000) {
      throw new Error("ZIP chứa symlink không được phép.");
    }

    if (compressionMethod !== 0 && compressionMethod !== 8) {
      throw new Error("ZIP chỉ hỗ trợ file không nén hoặc nén Deflate.");
    }

    const isUtf8 = (flags & 0x800) !== 0;
    const rawName = decodeZipEntryName(data.subarray(pos + 46, pos + 46 + nameLen), isUtf8);
    if (isUnsafeZipEntryName(rawName)) {
      throw new Error("ZIP chứa đường dẫn không an toàn.");
    }

    const bucket = entriesByName.get(rawName);
    const meta: ZipCentralEntry = { compressionMethod, compressedSize, uncompressedSize };
    if (bucket) bucket.push(meta);
    else entriesByName.set(rawName, [meta]);

    pos = nextPos;
  }

  return { totalEntries, entriesByName };
}

function concatChunks(chunks: Uint8Array[], totalBytes: number): Uint8Array {
  if (chunks.length === 0) return new Uint8Array(0);
  if (chunks.length === 1) return chunks[0];
  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

function textOf(bytes: Uint8Array, maxBytes = MAX_ENTRY_BYTES, label = "file"): string {
  if (bytes.byteLength > maxBytes) throw new Error(`${label} vượt quá giới hạn ${Math.round(maxBytes / (1024 * 1024))} MB.`);
  // Reject obvious binary (NUL bytes anywhere in buffer) to avoid garbage import.
  if (bytes.includes(0)) throw new Error(`${label} có nội dung nhị phân không hợp lệ.`);
  return UTF8_DECODER.decode(bytes).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
}

function parseIntField(v: unknown, min: number, max: number): number | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  const n = typeof v === "number" ? v : Number(String(v).trim());
  if (!Number.isFinite(n) || !Number.isInteger(n) || n < min || n > max) return NaN;
  return n;
}

function parseManifest(raw: string): Record<string, unknown> {
  let obj: unknown;
  try { obj = JSON.parse(raw); } catch { throw new Error("problem.json không phải JSON hợp lệ."); }
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw new Error("problem.json phải là object JSON.");
  return obj as Record<string, unknown>;
}

function parseInlineCases(
  list: unknown,
  defaultSample: boolean,
  labelPrefix: string,
): ImportedCase[] {
  if (!Array.isArray(list)) return [];
  const out: ImportedCase[] = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`${labelPrefix}[${i}] phải là object có input/output.`);
    }
    const rec = item as Record<string, unknown>;
    if (typeof rec.input !== "string" || typeof rec.output !== "string") {
      throw new Error(`${labelPrefix}[${i}] cần trường input và output dạng chuỗi.`);
    }
    const points = parseIntField(rec.points, 0, 10000);
    if (Number.isNaN(points as number)) {
      throw new Error(`${labelPrefix}[${i}].points không hợp lệ (0-10000).`);
    }
    const name = typeof rec.name === "string" && rec.name.trim()
      ? rec.name.trim()
      : `${defaultSample ? "sample" : "test"}-${String(i + 1).padStart(2, "0")}`;
    out.push({
      name,
      input: rec.input.replace(/\r\n/g, "\n"),
      output: rec.output.replace(/\r\n/g, "\n"),
      isSample: typeof rec.isSample === "boolean" ? rec.isSample : defaultSample,
      ...(typeof points === "number" ? { points } : {}),
    });
  }
  return out;
}

function pickManifestMetadata(m: Record<string, unknown>) {
  const title = typeof m.title === "string" && m.title.trim() ? m.title.trim() : undefined;
  const slug = typeof m.slug === "string" && m.slug.trim() ? m.slug.trim().toLowerCase() : undefined;
  const difficulty = typeof m.difficulty === "string" && DIFFICULTIES.has(m.difficulty.toUpperCase())
    ? (m.difficulty.toUpperCase() as ImportedProblemPackage["difficulty"])
    : undefined;
  const timeLimitMs = parseIntField(m.timeLimitMs ?? m.time_limit_ms ?? m.timeLimit, 100, 15000);
  const memoryLimitMb = parseIntField(m.memoryLimitMb ?? m.memory_limit_mb ?? m.memoryLimit, 16, 1024);
  if (Number.isNaN(timeLimitMs as number)) throw new Error("timeLimitMs không hợp lệ (100-15000).");
  if (Number.isNaN(memoryLimitMb as number)) throw new Error("memoryLimitMb không hợp lệ (16-1024).");
  const ioMode = typeof m.ioMode === "string" && IOMODES.has(m.ioMode.toUpperCase())
    ? (m.ioMode.toUpperCase() as "STDIO" | "FILE")
    : undefined;
  const judgeType = typeof m.judgeType === "string" && JUDGES.has(m.judgeType.toUpperCase())
    ? (m.judgeType.toUpperCase() as ImportedProblemPackage["judgeType"])
    : undefined;
  const scoringMode = typeof m.scoringMode === "string" && SCORING.has(m.scoringMode.toUpperCase())
    ? (m.scoringMode.toUpperCase() as ImportedProblemPackage["scoringMode"])
    : undefined;
  const inputFile = typeof m.inputFile === "string" && m.inputFile.trim() ? m.inputFile.trim() : undefined;
  const outputFile = typeof m.outputFile === "string" && m.outputFile.trim() ? m.outputFile.trim() : undefined;
  const interactorSource = typeof m.interactorSource === "string" && m.interactorSource.trim() ? m.interactorSource : undefined;
  const heuristicTolerancePercent = parseIntField(m.heuristicTolerancePercent, 0, 100);
  if (Number.isNaN(heuristicTolerancePercent as number)) throw new Error("heuristicTolerancePercent không hợp lệ (0-100).");
  const tags = normalizeTags(m.tags);
  return {
    title,
    slug,
    difficulty,
    timeLimitMs,
    memoryLimitMb,
    ioMode,
    inputFile,
    outputFile,
    judgeType,
    interactorSource,
    heuristicTolerancePercent,
    scoringMode,
    tags,
  };
}

function appendUniqueSampleGradingCopies(samples: ImportedCase[], tests: ImportedCase[]): ImportedCase[] {
  if (samples.length === 0) return tests;
  const existing = new Set(tests.map((t) => `${t.input.trim()}\0${t.output.trim()}`));
  const copies: ImportedCase[] = [];
  for (const s of samples) {
    const key = `${s.input.trim()}\0${s.output.trim()}`;
    if (!existing.has(key)) {
      copies.push({
        name: `${s.name} (grade)`,
        input: s.input,
        output: s.output,
        points: s.points && s.points > 0 ? s.points : 100,
        isSample: false,
      });
      existing.add(key);
    }
  }
  return [...copies, ...tests];
}

export function expandImportedTestCases(
  pkg: Pick<ImportedProblemPackage, "samples" | "tests">,
  options?: { useSamplesAsTests?: boolean },
): ExpandedTestCase[] {
  const sampleRows: ExpandedTestCase[] = pkg.samples.map((s) => ({
    name: s.name,
    input: s.input,
    output: s.output,
    isSample: true,
    points: s.points ?? 0,
  }));

  const gradingSource =
    options?.useSamplesAsTests && pkg.tests.length > 0
      ? appendUniqueSampleGradingCopies(pkg.samples, pkg.tests)
      : pkg.tests;

  const testRows: ExpandedTestCase[] = gradingSource.map((t) => ({
    name: t.name,
    input: t.input,
    output: t.output,
    isSample: false,
    points: t.points ?? 100,
  }));

  return [...sampleRows, ...testRows];
}

function pickCasePairs(files: Map<string, Uint8Array>, dirFilter: (dir: string, base: string) => "sample" | "test" | null) {
  const byKey = new Map<string, { name: string; dir: string; kind: "sample" | "test"; inPath?: string; outPath?: string; inBytes?: Uint8Array; outBytes?: Uint8Array; inBase?: string; outBase?: string }>();
  for (const [path, bytes] of files) {
    const base = basename(path);
    const m = base.match(/^(.*)\.(in|inp|out|ans)$/i);
    if (!m) continue;
    const dir = dirname(path);
    const kind = dirFilter(dir, base);
    if (!kind) continue;
    const stem = m[1];
    const key = `${kind}::${dir}::${stem}`.toLowerCase();
    const row = byKey.get(key) ?? { name: stem || base, dir, kind };
    const ext = m[2].toLowerCase();
    if (ext === "in" || ext === "inp") { row.inPath = path; row.inBytes = bytes; row.inBase = base; }
    else { row.outPath = path; row.outBytes = bytes; row.outBase = base; }
    byKey.set(key, row);
  }
  const rows = [...byKey.values()].sort((a, b) =>
    a.dir.localeCompare(b.dir, undefined, { numeric: true, sensitivity: "base" }) ||
    a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }),
  );
  const missing: string[] = [];
  const pairs: { kind: "sample" | "test"; name: string; dir: string; inBase?: string; outBase?: string; input: Uint8Array; output: Uint8Array }[] = [];
  for (const row of rows) {
    if (!row.inBytes || !row.outBytes) {
      missing.push(row.dir ? `${row.dir}/${row.name}` : row.name);
      continue;
    }
    // Use folder name as test name for Themis layouts like Test01/SUM.INP + Test01/SUM.OUT
    const folderLabel = row.dir && /(^|\/)(test\d*|sample\d*)$/i.test(row.dir)
      ? basename(row.dir)
      : row.name;
    const displayName = folderLabel && row.inBase && /\.inp$/i.test(row.inBase) && row.dir
      ? `${basename(row.dir)} (${row.name})`
      : row.name;
    pairs.push({ kind: row.kind, name: displayName, dir: row.dir, inBase: row.inBase, outBase: row.outBase, input: row.inBytes, output: row.outBytes });
  }
  return { pairs, missing };
}

function detectFileIoFromPairs(pairs: { inBase?: string; outBase?: string }[]): { ioMode?: "FILE"; inputFile?: string; outputFile?: string } {
  const inpPairs = pairs.filter((p) => p.inBase && p.outBase && /\.inp$/i.test(p.inBase) && /\.out$/i.test(p.outBase));
  if (inpPairs.length === 0) return {};
  const uniqueNames = new Set(inpPairs.map((p) => `${p.inBase!.toUpperCase()}|${p.outBase!.toUpperCase()}`));
  if (uniqueNames.size === 1) {
    return {
      ioMode: "FILE",
      inputFile: inpPairs[0].inBase!.toUpperCase(),
      outputFile: inpPairs[0].outBase!.toUpperCase(),
    };
  }
  return {};
}

function decodeCases(pairs: { kind: "sample" | "test"; name: string; input: Uint8Array; output: Uint8Array }[]) {
  const samples: ImportedCase[] = [];
  const tests: ImportedCase[] = [];
  for (const p of pairs) {
    const input = textOf(p.input, MAX_ENTRY_BYTES, `Input ${p.name}`);
    const output = textOf(p.output, MAX_ENTRY_BYTES, `Output ${p.name}`);
    const target = p.kind === "sample" ? samples : tests;
    target.push({ name: p.name, input, output, isSample: p.kind === "sample" });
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
    if (!/(^|\/)tests(\/|$)/i.test(n) && !/(^|\/)samples?(\/|$)/i.test(n)) continue;
    if (base.endsWith("/")) continue;
    // Polygon: "01" input, "01.a" output; also .in/.out/.inp
    let stem: string | null = null;
    let side: "in" | "out" | null = null;
    let m = base.match(/^(.*)\.(in|inp)$/i);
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

function classifyTestDir(dir: string): "sample" | "test" | null {
  const d = dir.toLowerCase();
  if (d === "samples" || d === "sample" || d.endsWith("/samples") || d.endsWith("/sample") || d.includes("/samples/") || d.startsWith("samples/") || d.startsWith("sample/")) {
    return "sample";
  }
  if (d === "tests" || d === "test" || d.endsWith("/tests") || d.endsWith("/test") || d.includes("/tests/") || d.startsWith("tests/") || d.startsWith("test/")) {
    return "test";
  }
  if (d === "" || d === ".") return "test";
  // Themis folder convention: Test01/BAI.INP, test_01/a.inp, Sample01/a.inp
  const segments = d.split("/");
  if (segments.some((seg) => /^samples?[-_]?\d*$/i.test(seg))) return "sample";
  if (segments.some((seg) => /^tests?[-_]?\d*$/i.test(seg))) return "test";
  return null;
}

export function parseProblemPackageZip(data: Uint8Array): ImportedProblemPackage {
  if (data.byteLength > MAX_ARCHIVE_BYTES) throw new Error("File ZIP vượt quá giới hạn 50 MB.");
  if (!hasValidZipMagic(data)) {
    throw new Error("File không phải định dạng ZIP hợp lệ.");
  }

  const { entriesByName } = inspectZipCentralDirectory(data);

  let totalUncompressedBytes = 0;
  let totalSeenEntries = 0;
  let relevantFileCount = 0;
  let abortError: Error | null = null;
  const setAbort = (err: Error) => {
    if (!abortError) abortError = err;
  };

  class BoundedUnzipInflate implements UnzipDecoder {
    static compression = 8;
    ondata!: AsyncFlateStreamHandler;
    private inner = new UnzipInflate();
    constructor() {
      this.inner.ondata = (err, dat, final) => {
        if (abortError) return;
        this.ondata(err, dat, final);
      };
    }
    push(chunk: Uint8Array, final: boolean) {
      if (abortError) throw abortError;
      if (chunk.length <= INFLATE_SLICE_BYTES) {
        this.inner.push(chunk, final);
      } else {
        for (let offset = 0; offset < chunk.length; offset += INFLATE_SLICE_BYTES) {
          if (abortError) throw abortError;
          const end = Math.min(offset + INFLATE_SLICE_BYTES, chunk.length);
          this.inner.push(chunk.subarray(offset, end), final && end === chunk.length);
        }
      }
      if (abortError) throw abortError;
    }
  }

  const files = new Map<string, Uint8Array>();

  try {
    const unzipper = new Unzip((file) => {
      if (abortError) throw abortError;
      totalSeenEntries += 1;
      if (totalSeenEntries > MAX_ZIP_ENTRIES) {
        throw new Error(`ZIP chứa quá nhiều entry (tối đa ${MAX_ZIP_ENTRIES}).`);
      }

      const name = file.name;
      if (isUnsafeZipEntryName(name)) {
        throw new Error("ZIP chứa đường dẫn không an toàn.");
      }

      const cdQueue = entriesByName.get(name);
      const cdEntry = cdQueue?.shift();
      if (!cdEntry) {
        throw new Error("File ZIP bị lỗi (entry không khớp Central Directory).");
      }

      if (file.compression !== 0 && file.compression !== 8) {
        throw new Error("ZIP chỉ hỗ trợ file không nén hoặc nén Deflate.");
      }

      if (name.endsWith("/")) return;

      // allow known text/data files only (including .inp for Themis/VNOI)
      const base = basename(name).toLowerCase();
      if (base === ".ds_store" || base === "thumbs.db") return;
      const allowed = /\.(in|inp|out|ans|a|txt|md|json|xml|tex|html)$/i.test(base) || /^[^.]+$/.test(base);
      if (!allowed) return;

      relevantFileCount += 1;
      if (relevantFileCount > MAX_CASES * 4) {
        throw new Error("ZIP chứa quá nhiều file.");
      }

      const compressedSize = cdEntry.compressedSize > 0 ? cdEntry.compressedSize : (file.size ?? 0);
      if (file.originalSize !== undefined && file.originalSize > MAX_ENTRY_BYTES) {
        throw new Error(`File "${base}" vượt quá giới hạn 30 MB.`);
      }

      const norm = normalizeName(name);
      if (isUnsafePath(norm)) {
        throw new Error("ZIP chứa đường dẫn không an toàn.");
      }

      const chunks: Uint8Array[] = [];
      let entryBytes = 0;

      file.ondata = (err, chunk, final) => {
        if (abortError) return;
        if (err) {
          setAbort(new Error("File ZIP bị lỗi hoặc chứa dữ liệu không thể giải nén."));
          return;
        }
        if (chunk && chunk.byteLength > 0) {
          entryBytes += chunk.byteLength;
          totalUncompressedBytes += chunk.byteLength;

          if (entryBytes > MAX_ENTRY_BYTES) {
            setAbort(new Error(`File "${base}" vượt quá giới hạn 30 MB.`));
            file.terminate();
            return;
          }
          if (totalUncompressedBytes > MAX_TOTAL_BYTES) {
            setAbort(new Error("Tổng dung lượng test giải nén vượt quá 50 MB."));
            file.terminate();
            return;
          }
          if (
            entryBytes >= RATIO_CHECK_MIN_BYTES &&
            (compressedSize <= 0 || entryBytes / compressedSize > MAX_COMPRESSION_RATIO)
          ) {
            setAbort(new Error(`File "${base}" có tỷ lệ nén vượt quá ${MAX_COMPRESSION_RATIO}:1.`));
            file.terminate();
            return;
          }
          chunks.push(chunk);
        }
        if (final) {
          if (
            entryBytes >= RATIO_CHECK_MIN_BYTES &&
            (compressedSize <= 0 || entryBytes / compressedSize > MAX_COMPRESSION_RATIO)
          ) {
            setAbort(new Error(`File "${base}" có tỷ lệ nén vượt quá ${MAX_COMPRESSION_RATIO}:1.`));
            return;
          }
          files.set(norm, concatChunks(chunks, entryBytes));
        }
      };

      file.start();
      if (abortError) throw abortError;
    });
    unzipper.register(BoundedUnzipInflate);
    unzipper.push(data, true);
    if (abortError) throw abortError;
  } catch (e) {
    if (abortError) throw abortError;
    if (e instanceof Error) throw e;
    throw new Error("Không thể đọc file ZIP.");
  }

  const a2oj = detectA2oj(files);
  if (a2oj) {
    const m = a2oj.manifest;
    const warnings: string[] = [];
    const meta = pickManifestMetadata(m);

    let statement = typeof m.statement === "string" ? m.statement.replace(/\r\n/g, "\n") : undefined;
    const statementFile = typeof m.statementFile === "string" ? m.statementFile : "statement.md";
    if (!statement) {
      const stPath = [...files.keys()].find((k) => normalizeName(k).toLowerCase() === normalizeName(statementFile).toLowerCase())
        ?? [...files.keys()].find((k) => /^statement\.(md|txt)$/i.test(basename(k)));
      if (stPath) statement = textOf(files.get(stPath)!, MAX_STATEMENT_BYTES, "statement");
    }
    if (!statement) warnings.push("Không tìm thấy statement (statement.md hoặc field statement).");

    const { pairs, missing } = pickCasePairs(files, (dir) => classifyTestDir(dir));
    if (missing.length) warnings.push(`Một số test thiếu cặp in/out và đã bị bỏ qua: ${missing.slice(0, 8).join(", ")}${missing.length > 8 ? "…" : ""}`);
    const decoded = decodeCases(pairs);
    let samples = decoded.samples;
    let tests = decoded.tests;

    // Also accept inline samples/tests/testCases inside problem.json (zero extra files needed)
    if (Array.isArray(m.testCases)) {
      const unified = parseInlineCases(m.testCases, false, "testCases");
      samples = [...samples, ...unified.filter((c) => c.isSample)];
      tests = [...tests, ...unified.filter((c) => !c.isSample)];
    }
    if (Array.isArray(m.samples)) {
      samples = [...samples, ...parseInlineCases(m.samples, true, "samples")];
    }
    if (Array.isArray(m.tests)) {
      tests = [...tests, ...parseInlineCases(m.tests, false, "tests")];
    }

    if (samples.length + tests.length === 0) {
      // fallback: try parse flat test case zip format as hidden tests
      const flat = pickCasePairs(files, () => "test");
      const flatDecoded = decodeCases(flat.pairs);
      if (flatDecoded.tests.length > 0) {
        if (flatDecoded.tests.length > MAX_CASES) throw new Error(`Package vượt quá ${MAX_CASES} test cases.`);
        warnings.push("Không có thư mục samples/tests rõ ràng; các cặp .in/.inp/.out được nhập như hidden test.");
        const detectedIo = detectFileIoFromPairs(flat.pairs);
        return {
          ...meta,
          ioMode: meta.ioMode ?? detectedIo.ioMode,
          inputFile: meta.inputFile ?? detectedIo.inputFile,
          outputFile: meta.outputFile ?? detectedIo.outputFile,
          statement,
          samples: [],
          tests: flatDecoded.tests,
          warnings,
          sourceFormat: "A2OJ_ZIP",
        };
      }
    }

    const detectedIo = detectFileIoFromPairs(pairs);
    if (m.useSamplesAsTests === true || m.includeSamplesInTests === true) {
      tests = appendUniqueSampleGradingCopies(samples, tests);
    }

    if (samples.length + tests.length > MAX_CASES) throw new Error(`Package vượt quá ${MAX_CASES} test cases.`);

    return {
      ...meta,
      ioMode: meta.ioMode ?? detectedIo.ioMode,
      inputFile: meta.inputFile ?? detectedIo.inputFile,
      outputFile: meta.outputFile ?? detectedIo.outputFile,
      statement,
      samples,
      tests,
      warnings,
      sourceFormat: "A2OJ_ZIP",
    };
  }

  if (detectPolygon(files)) {
    const pkg = parsePolygonBasic(files);
    if (pkg.samples.length + pkg.tests.length > MAX_CASES) throw new Error(`Package vượt quá ${MAX_CASES} test cases.`);
    return pkg;
  }

  // Fallback: plain Themis/VNOI/flat test archive (no problem.json/xml needed)
  const classified = pickCasePairs(files, (dir) => classifyTestDir(dir));
  const useFallbackPairs = classified.pairs.length > 0
    ? classified
    : pickCasePairs(files, () => "test");

  if (useFallbackPairs.pairs.length > 0) {
    const warnings: string[] = [];
    if (useFallbackPairs.missing.length) {
      warnings.push(`Một số test thiếu cặp in/out và đã bị bỏ qua: ${useFallbackPairs.missing.slice(0, 8).join(", ")}${useFallbackPairs.missing.length > 8 ? "…" : ""}`);
    }
    const { samples, tests } = decodeCases(useFallbackPairs.pairs);
    if (samples.length + tests.length > MAX_CASES) throw new Error(`Package vượt quá ${MAX_CASES} test cases.`);

    const stPath = [...files.keys()].find((k) => /^(statement|readme|de|prob)\.(md|txt)$/i.test(basename(k)));
    const statement = stPath ? textOf(files.get(stPath)!, MAX_STATEMENT_BYTES, "statement") : undefined;
    const detectedIo = detectFileIoFromPairs(useFallbackPairs.pairs);
    if (detectedIo.ioMode === "FILE") {
      warnings.push(`Đã tự nhận diện File I/O (${detectedIo.inputFile} / ${detectedIo.outputFile}) từ cấu trúc bộ test.`);
    }
    if (samples.length === 0) {
      warnings.push("Không có thư mục samples/; hãy đánh dấu ví dụ mẫu hoặc thêm sample trước khi lưu.");
    }
    return {
      statement,
      ioMode: detectedIo.ioMode,
      inputFile: detectedIo.inputFile,
      outputFile: detectedIo.outputFile,
      samples,
      tests,
      warnings,
      sourceFormat: "TEST_ARCHIVE_ZIP",
    };
  }

  throw new Error("Không nhận diện được định dạng package. Cần problem.json (A2OJ), problem.xml (Polygon), file JSON/Markdown, hoặc bộ test (.in/.inp + .out/.ans).");
}

function parseFrontmatter(block: string): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  const lines = block.split("\n");
  let currentListKey: string | null = null;
  let currentList: string[] = [];

  const flushList = () => {
    if (currentListKey) {
      result[currentListKey] = currentList;
      currentListKey = null;
      currentList = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (currentListKey && line.startsWith("- ")) {
      currentList.push(stripQuotes(line.slice(2).trim()));
      continue;
    }
    flushList();
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    const value = line.slice(colon + 1).trim();
    if (!value) {
      currentListKey = key;
      currentList = [];
      continue;
    }
    if (value.startsWith("[") && value.endsWith("]")) {
      const inner = value.slice(1, -1).trim();
      result[key] = inner ? inner.split(",").map((v) => stripQuotes(v.trim())).filter(Boolean) : [];
    } else if (/^(true|false)$/i.test(value)) {
      result[key] = value.toLowerCase() === "true";
    } else if (/^-?\d+$/.test(value)) {
      result[key] = Number(value);
    } else {
      result[key] = stripQuotes(value);
    }
  }
  flushList();
  return result;
}

function stripQuotes(s: string): string {
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

/**
 * Parses bulk test/sample blocks in the compact A2OJ format:
 *
 * === sample
 * --- in
 * 1 2
 * --- out
 * 3
 * === test points=100
 * --- in
 * 5 7
 * --- out
 * 12
 */
export function parseBulkTestText(raw: string): {
  samples: ImportedCase[];
  tests: ImportedCase[];
  warnings: string[];
} {
  const normalized = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const headerRe = /^===\s*(sample\+test|sample|test)\b(.*)$/gim;
  const matches = [...normalized.matchAll(headerRe)];
  if (matches.length === 0) {
    throw new Error("Không tìm thấy khối test nào. Dùng định dạng: === sample hoặc === test, kèm --- in và --- out.");
  }

  const samples: ImportedCase[] = [];
  const tests: ImportedCase[] = [];
  const warnings: string[] = [];

  for (let i = 0; i < matches.length; i++) {
    const match = matches[i];
    const kindToken = match[1].toLowerCase();
    const attrs = match[2]?.trim() ?? "";
    const bodyStart = (match.index ?? 0) + match[0].length;
    const bodyEnd = i + 1 < matches.length ? (matches[i + 1].index ?? normalized.length) : normalized.length;
    const body = normalized.slice(bodyStart, bodyEnd).replace(/^\n/, "");

    const pointsMatch = attrs.match(/\bpoints\s*=\s*(\d+)/i);
    const points = pointsMatch ? Number(pointsMatch[1]) : undefined;
    const nameMatch = attrs.match(/\bname\s*=\s*(?:"([^"]+)"|'([^']+)'|(\S+))/i);
    const customName = nameMatch ? (nameMatch[1] ?? nameMatch[2] ?? nameMatch[3]) : undefined;

    const inMarker = body.match(/^---\s*(?:in|input)\s*$/im);
    const outMarker = body.match(/^---\s*(?:out|output|ans)\s*$/im);
    if (!inMarker || !outMarker || inMarker.index === undefined || outMarker.index === undefined) {
      throw new Error(`Khối #${i + 1} (${kindToken}) thiếu "--- in" hoặc "--- out".`);
    }
    if (outMarker.index < inMarker.index) {
      throw new Error(`Khối #${i + 1} (${kindToken}) cần đặt "--- in" trước "--- out".`);
    }

    const inStart = inMarker.index + inMarker[0].length;
    let input = body.slice(inStart, outMarker.index).replace(/^\n/, "");
    // Trim only the single structural newline before the next marker
    if (input.endsWith("\n")) input = input.slice(0, -1);

    const outStart = outMarker.index + outMarker[0].length;
    let output = body.slice(outStart).replace(/^\n/, "");
    if (output.endsWith("\n")) output = output.slice(0, -1);

    if (kindToken === "sample" || kindToken === "sample+test") {
      const sName = customName ?? `sample-${String(samples.length + 1).padStart(2, "0")}`;
      samples.push({ name: sName, input, output, isSample: true, points: 0 });
      if (kindToken === "sample+test") {
        tests.push({
          name: customName ?? `test-${String(tests.length + 1).padStart(2, "0")}`,
          input,
          output,
          isSample: false,
          points: points ?? 100,
        });
      }
    } else {
      const tName = customName ?? `test-${String(tests.length + 1).padStart(2, "0")}`;
      tests.push({ name: tName, input, output, isSample: false, points: points ?? 100 });
    }
  }

  if (samples.length + tests.length > MAX_CASES) {
    throw new Error(`Số lượng test vượt quá giới hạn ${MAX_CASES}.`);
  }
  if (samples.length === 0) {
    warnings.push("Chưa có khối === sample nào (ví dụ hiển thị trên trang đề).");
  }
  return { samples, tests, warnings };
}

export function parseProblemJson(raw: string): ImportedProblemPackage {
  if (raw.length > MAX_SOURCE_BYTES) throw new Error("Nội dung JSON vượt quá giới hạn 5 MB.");
  const manifest = parseManifest(raw.replace(/^\uFEFF/, ""));
  const meta = pickManifestMetadata(manifest);
  const warnings: string[] = [];

  const statement = typeof manifest.statement === "string"
    ? manifest.statement.replace(/\r\n/g, "\n")
    : undefined;
  if (!statement?.trim()) warnings.push("JSON chưa có trường statement.");

  let samples: ImportedCase[] = [];
  let tests: ImportedCase[] = [];
  if (Array.isArray(manifest.testCases)) {
    const unified = parseInlineCases(manifest.testCases, false, "testCases");
    samples = unified.filter((c) => c.isSample);
    tests = unified.filter((c) => !c.isSample);
  }
  if (Array.isArray(manifest.samples)) {
    samples = [...samples, ...parseInlineCases(manifest.samples, true, "samples")];
  }
  if (Array.isArray(manifest.tests)) {
    tests = [...tests, ...parseInlineCases(manifest.tests, false, "tests")];
  }
  if (manifest.useSamplesAsTests === true || manifest.includeSamplesInTests === true) {
    tests = appendUniqueSampleGradingCopies(samples, tests);
  }

  if (samples.length + tests.length > MAX_CASES) {
    throw new Error(`Số lượng test vượt quá giới hạn ${MAX_CASES}.`);
  }
  if (samples.length + tests.length === 0) {
    warnings.push("JSON chưa có samples hoặc tests.");
  }

  return {
    ...meta,
    statement,
    samples,
    tests,
    warnings,
    sourceFormat: "A2OJ_JSON",
  };
}

export function parseProblemMarkdown(raw: string): ImportedProblemPackage {
  if (raw.length > MAX_SOURCE_BYTES) throw new Error("Nội dung Markdown vượt quá giới hạn 5 MB.");
  const normalized = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  let metaObj: Record<string, unknown> = {};
  let body = normalized;

  const fmMatch = normalized.match(/^---\n([\s\S]*?)\n---\s*(?:\n|$)/);
  if (fmMatch) {
    metaObj = parseFrontmatter(fmMatch[1]);
    body = normalized.slice(fmMatch[0].length);
  }

  const meta = pickManifestMetadata(metaObj);
  const warnings: string[] = [];

  const firstTestMatch = body.match(/^===\s*(?:sample\+test|sample|test)\b/im);
  const statementRaw = firstTestMatch && firstTestMatch.index !== undefined
    ? body.slice(0, firstTestMatch.index)
    : body;
  const statement = statementRaw.trim() || undefined;

  let samples: ImportedCase[] = [];
  let tests: ImportedCase[] = [];
  if (firstTestMatch && firstTestMatch.index !== undefined) {
    const parsedTests = parseBulkTestText(body.slice(firstTestMatch.index));
    samples = parsedTests.samples;
    tests = parsedTests.tests;
    warnings.push(...parsedTests.warnings);
  } else {
    warnings.push("Không tìm thấy khối test (=== sample / === test) trong Markdown.");
  }

  if (metaObj.useSamplesAsTests === true || metaObj.includeSamplesInTests === true) {
    tests = appendUniqueSampleGradingCopies(samples, tests);
  }

  if (samples.length + tests.length > MAX_CASES) {
    throw new Error(`Số lượng test vượt quá giới hạn ${MAX_CASES}.`);
  }

  return {
    ...meta,
    statement,
    samples,
    tests,
    warnings,
    sourceFormat: "A2OJ_MARKDOWN",
  };
}

export function parseProblemSource(raw: string, filename?: string): ImportedProblemPackage {
  const trimmed = raw.replace(/^\uFEFF/, "").trim();
  if (!trimmed) throw new Error("Nội dung import đang trống.");
  const lowerName = filename?.toLowerCase() ?? "";
  if (lowerName.endsWith(".json") || (!lowerName.endsWith(".md") && !lowerName.endsWith(".txt") && trimmed.startsWith("{"))) {
    return parseProblemJson(raw);
  }
  return parseProblemMarkdown(raw);
}

export const SAMPLE_PROBLEM_MARKDOWN = `---
title: Tổng hai số
slug: tong-hai-so
difficulty: EASY
timeLimitMs: 1000
memoryLimitMb: 256
tags: [math, implementation]
scoringMode: ICPC
ioMode: STDIO
---

Cho hai số nguyên $a$ và $b$. Hãy tính tổng $a + b$.

## Input
Một dòng duy nhất chứa hai số nguyên $a, b$ ($|a|, |b| \\le 10^9$).

## Output
In ra một số nguyên là giá trị của $a + b$.

=== sample+test
--- in
1 2
--- out
3
=== test points=100
--- in
1000000000 1000000000
--- out
2000000000
=== test points=100
--- in
-5 12
--- out
7
`;

export const SAMPLE_PROBLEM_JSON = JSON.stringify(
  {
    title: "Tổng hai số",
    slug: "tong-hai-so",
    difficulty: "EASY",
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    tags: ["math", "implementation"],
    scoringMode: "ICPC",
    ioMode: "STDIO",
    useSamplesAsTests: true,
    statement:
      "Cho hai số nguyên $a$ và $b$. Hãy tính tổng $a + b$.\n\n## Input\nMột dòng duy nhất chứa hai số nguyên $a, b$ ($|a|, |b| \\le 10^9$).\n\n## Output\nIn ra một số nguyên là giá trị của $a + b$.",
    samples: [{ input: "1 2\n", output: "3\n" }],
    tests: [
      { input: "1000000000 1000000000\n", output: "2000000000\n", points: 100 },
      { input: "-5 12\n", output: "7\n", points: 100 },
    ],
  },
  null,
  2,
);

export const AI_PROBLEM_CONVERSION_PROMPT = `Chuyển đề bài lập trình dưới đây sang ĐÚNG định dạng A2OJ Markdown để tôi dán trực tiếp vào trang Import nhanh (chỉ trả về nội dung Markdown trong một code block, không giải thích thêm):

---
title: <Tên bài ngắn gọn>
slug: <chu-thuong-khong-dau-cach-bang-gach-noi>
difficulty: EASY | MEDIUM | HARD
timeLimitMs: 1000
memoryLimitMb: 256
tags: [tag1, tag2]
scoringMode: ICPC
ioMode: STDIO
---

<Nội dung đề bài bằng Markdown, công thức toán dùng $...$ và $$...$$>

## Input
<Mô tả input>

## Output
<Mô tả output>

## Giới hạn
<Ràng buộc>

=== sample+test
--- in
<input ví dụ 1>
--- out
<output ví dụ 1>
=== test points=100
--- in
<input test ẩn 1>
--- out
<output test ẩn 1>

Lưu ý: Dùng "=== sample+test" cho ví dụ muốn vừa hiển thị vừa chấm điểm (không phải nhập lặp). Dùng "=== sample" nếu chỉ muốn hiển thị. Dùng "=== test points=100" cho các test ẩn.`;

export function createSamplePackageZip(): Uint8Array {
  return zipSync({
    "problem.json": strToU8(
      JSON.stringify(
        {
          title: "Tổng hai số",
          slug: "tong-hai-so",
          difficulty: "EASY",
          timeLimitMs: 1000,
          memoryLimitMb: 256,
          tags: ["math", "implementation"],
          scoringMode: "ICPC",
          ioMode: "STDIO",
          useSamplesAsTests: true,
        },
        null,
        2,
      ),
    ),
    "statement.md": strToU8(
      "Cho hai số nguyên $a$ và $b$. Hãy tính tổng $a + b$.\n\n## Input\nMột dòng chứa $a, b$ ($|a|, |b| \\le 10^9$).\n\n## Output\nIn ra $a + b$.\n",
    ),
    "samples/01.in": strToU8("1 2\n"),
    "samples/01.out": strToU8("3\n"),
    "tests/01.in": strToU8("1000000000 1000000000\n"),
    "tests/01.out": strToU8("2000000000\n"),
    "tests/02.in": strToU8("-5 12\n"),
    "tests/02.out": strToU8("7\n"),
  });
}
