import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import { parseProblemMarkdown, parseProblemPackageZip } from "@/lib/problem-package";

function makeZip(
  files: Record<string, Uint8Array | string>,
  opts?: Parameters<typeof zipSync>[1],
): Uint8Array {
  const entries: Record<string, Uint8Array> = {};
  for (const [k, v] of Object.entries(files)) {
    entries[k] = typeof v === "string" ? strToU8(v) : v;
  }
  return zipSync(entries, opts);
}

function findCentralDirEntryOffset(zip: Uint8Array, entryName: string): number {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  let pos = 0;
  const decoder = new TextDecoder("utf-8");
  while (pos + 4 <= zip.byteLength) {
    const sig = view.getUint32(pos, true);
    if (sig === 0x02014b50 && pos + 46 <= zip.byteLength) {
      const nameLen = view.getUint16(pos + 28, true);
      const extraLen = view.getUint16(pos + 30, true);
      const commentLen = view.getUint16(pos + 32, true);
      const name = decoder.decode(zip.subarray(pos + 46, pos + 46 + nameLen));
      if (name === entryName) return pos;
      pos += 46 + nameLen + extraLen + commentLen;
    } else {
      pos += 1;
    }
  }
  throw new Error(`Central directory entry not found: ${entryName}`);
}

function patchZipHeaderFields(
  zip: Uint8Array,
  entryName: string,
  patch: {
    compression?: number;
    originalSize?: number;
    externalAttrs?: number;
  },
): Uint8Array {
  const copy = new Uint8Array(zip);
  const view = new DataView(copy.buffer, copy.byteOffset, copy.byteLength);
  const cdOffset = findCentralDirEntryOffset(copy, entryName);
  const localOffset = view.getUint32(cdOffset + 42, true);

  if (patch.compression !== undefined) {
    view.setUint16(cdOffset + 10, patch.compression, true);
    view.setUint16(localOffset + 8, patch.compression, true);
  }
  if (patch.originalSize !== undefined) {
    view.setUint32(cdOffset + 24, patch.originalSize, true);
    view.setUint32(localOffset + 22, patch.originalSize, true);
  }
  if (patch.externalAttrs !== undefined) {
    view.setUint32(cdOffset + 38, patch.externalAttrs, true);
  }
  return copy;
}

function patchZipEntryNameBytes(
  zip: Uint8Array,
  oldName: string,
  newNameBytes: Uint8Array,
): Uint8Array {
  const oldBytes = strToU8(oldName);
  if (oldBytes.length !== newNameBytes.length) {
    throw new Error("Replacement entry name must have same byte length.");
  }
  const copy = new Uint8Array(zip);
  for (let i = 0; i <= copy.length - oldBytes.length; i++) {
    let match = true;
    for (let j = 0; j < oldBytes.length; j++) {
      if (copy[i + j] !== oldBytes[j]) {
        match = false;
        break;
      }
    }
    if (match) {
      copy.set(newNameBytes, i);
    }
  }
  return copy;
}

describe("parseProblemPackageZip security hardening", () => {
  it("rejects ZIP magic bytes mismatch", () => {
    const fakeZip = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0x01, 0x00]);
    expect(() => parseProblemPackageZip(fakeZip)).toThrow(/ZIP/);
  });

  it("rejects empty ZIP cleanly (PK\\x05\\x06 magic accepted, format missing)", () => {
    const emptyZip = makeZip({});
    expect(emptyZip[0]).toBe(0x50);
    expect(emptyZip[1]).toBe(0x4b);
    expect(emptyZip[2]).toBe(0x05);
    expect(emptyZip[3]).toBe(0x06);
    expect(() => parseProblemPackageZip(emptyZip)).toThrow(/Không nhận diện/);
  });

  it("rejects compression ratio > 50:1 (ZIP bomb) even when originalSize header is forged small", () => {
    const payload = "A".repeat(250 * 1024); // compresses > 200:1
    const rawZip = makeZip(
      {
        "problem.json": JSON.stringify({ title: "Bomb", statement: "Valid statement." }),
        "tests/01.in": payload,
        "tests/01.out": "ok\n",
      },
      { level: 9 },
    );
    const forged = patchZipHeaderFields(rawZip, "tests/01.in", { originalSize: 100 });
    expect(() => parseProblemPackageZip(forged)).toThrow(/tỷ lệ nén|50:1/);
  });

  it("rejects forged originalSize header that expands beyond MAX_ENTRY_BYTES (30 MB)", () => {
    // Use stored or high-compression data > 30 MB would be slow; verify >50:1 ratio OR streaming cap stops early
    const payload = "0".repeat(512 * 1024);
    const rawZip = makeZip(
      {
        "problem.json": JSON.stringify({ title: "Bomb", statement: "Valid statement." }),
        "tests/01.in": payload,
        "tests/01.out": "1\n",
      },
      { level: 9 },
    );
    const forged = patchZipHeaderFields(rawZip, "tests/01.in", { originalSize: 50 });
    expect(() => parseProblemPackageZip(forged)).toThrow(/tỷ lệ nén|30 MB/);
  });

  it("allows small compressible files under 4096 bytes regardless of ratio", () => {
    const zip = makeZip(
      {
        "problem.json": JSON.stringify({ title: "Small", statement: "Valid statement text." }),
        "samples/01.in": "0".repeat(3000),
        "samples/01.out": "0\n",
      },
      { level: 9 },
    );
    const pkg = parseProblemPackageZip(zip);
    expect(pkg.samples).toHaveLength(1);
    expect(pkg.samples[0].input.length).toBe(3000);
  });

  it("rejects archives exceeding MAX_ZIP_ENTRIES (1000) including ignored files and dirs", () => {
    const files: Record<string, string> = {
      "problem.json": JSON.stringify({ title: "Many", statement: "Valid statement." }),
    };
    for (let i = 0; i < 1005; i++) {
      files[`ignored/f${i}.bin`] = "x";
    }
    expect(() => parseProblemPackageZip(makeZip(files, { level: 0 }))).toThrow(/1000|entry/);
  });

  it("rejects unsupported compression methods (only 0 and 8 allowed)", () => {
    const rawZip = makeZip({
      "problem.json": JSON.stringify({ title: "Method", statement: "Valid statement." }),
      "tests/01.in": "1\n",
      "tests/01.out": "1\n",
    });
    const patched = patchZipHeaderFields(rawZip, "tests/01.in", { compression: 14 });
    expect(() => parseProblemPackageZip(patched)).toThrow(/Deflate|không nén/);
  });

  it("rejects Unix symlink entries via central directory external attributes", () => {
    const rawZip = makeZip({
      "problem.json": JSON.stringify({ title: "Link", statement: "Valid statement." }),
      "tests/01.in": "1\n",
      "tests/01.out": "1\n",
    });
    // S_IFLNK = 0o120000 in upper 16 bits
    const symlinkAttrs = (0o120777 << 16) >>> 0;
    const patched = patchZipHeaderFields(rawZip, "tests/01.in", { externalAttrs: symlinkAttrs });
    expect(() => parseProblemPackageZip(patched)).toThrow(/symlink/i);
  });

  it("rejects backslash, encoded traversal, control chars, and bidi overrides in entry names", () => {
    expect(() =>
      parseProblemPackageZip(
        makeZip({
          "problem.json": JSON.stringify({ title: "T", statement: "Valid statement." }),
          "tests\\..\\evil.in": "1",
          "tests\\..\\evil.out": "1",
        }),
      ),
    ).toThrow(/không an toàn/);

    expect(() =>
      parseProblemPackageZip(
        makeZip({
          "problem.json": JSON.stringify({ title: "T", statement: "Valid statement." }),
          "tests/%2e%2e/evil.in": "1",
          "tests/%2e%2e/evil.out": "1",
        }),
      ),
    ).toThrow(/không an toàn/);

    expect(() =>
      parseProblemPackageZip(
        makeZip({
          "problem.json": JSON.stringify({ title: "T", statement: "Valid statement." }),
          "tests/\u202E.in": "1",
          "tests/01.out": "1",
        }),
      ),
    ).toThrow(/không an toàn/);

    const baseZip = makeZip({
      "problem.json": JSON.stringify({ title: "T", statement: "Valid statement." }),
      "tests/AAA.in": "1",
      "tests/01.out": "1",
    });
    const ctrlZip = patchZipEntryNameBytes(
      baseZip,
      "tests/AAA.in",
      new Uint8Array([...strToU8("tests/a"), 0x07, ...strToU8("b.in")]),
    );
    expect(() => parseProblemPackageZip(ctrlZip)).toThrow(/không an toàn/);
  });

  it("rejects NUL byte appearing past offset 4096 inside textOf", () => {
    const data = new Uint8Array(6000);
    data.fill(0x31); // '1'
    data[5500] = 0x00;
    const zip = makeZip(
      {
        "problem.json": JSON.stringify({ title: "Nul", statement: "Valid statement." }),
        "tests/01.in": data,
        "tests/01.out": "1\n",
      },
      { level: 0 },
    );
    expect(() => parseProblemPackageZip(zip)).toThrow(/nhị phân/);
  });

  it("normalizes Vietnamese NFC/NFD entry filenames when pairing tests", () => {
    const nfdDir = "ba\u0300i01"; // NFD
    const nfcDir = "bài01"; // NFC
    const zip = makeZip({
      "problem.json": JSON.stringify({ title: "Bài tiếng Việt", statement: "Đề bài hợp lệ." }),
      [`samples/${nfdDir}.in`]: "1 2\n",
      [`samples/${nfcDir}.out`]: "3\n",
      [`tests/${nfcDir}.in`]: "5 6\n",
      [`tests/${nfdDir}.out`]: "11\n",
    });
    const pkg = parseProblemPackageZip(zip);
    expect(pkg.samples).toHaveLength(1);
    expect(pkg.tests).toHaveLength(1);
    expect(pkg.samples[0].output).toBe("3\n");
    expect(pkg.tests[0].output).toBe("11\n");
  });
});

describe("parseProblemMarkdown MAX_CASES after sample grading copies", () => {
  it("rejects markdown exceeding MAX_CASES after appendUniqueSampleGradingCopies", () => {
    const blocks: string[] = [];
    // 1 sample (unique) + 199 tests = 200 raw blocks (passes parseBulkTestText),
    // then useSamplesAsTests appends 1 sample grading copy => 201 > 200!
    blocks.push("=== sample\n--- in\nsample-unique\n--- out\nsample-out");
    for (let i = 1; i <= 199; i++) {
      blocks.push(`=== test\n--- in\n${i}\n--- out\n${i}`);
    }
    const md = [
      "---",
      "title: Overflow Test",
      "useSamplesAsTests: true",
      "---",
      "Valid statement for markdown overflow check.",
      "",
      ...blocks,
    ].join("\n");

    expect(() => parseProblemMarkdown(md)).toThrow(/200/);
  });
});
