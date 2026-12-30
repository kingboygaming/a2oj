import { describe, expect, it } from "vitest";
import { zipSync, strToU8 } from "fflate";
import {
  SAMPLE_PROBLEM_JSON,
  SAMPLE_PROBLEM_MARKDOWN,
  createSamplePackageZip,
  expandImportedTestCases,
  parseBulkTestText,
  parseProblemJson,
  parseProblemMarkdown,
  parseProblemPackageZip,
  parseProblemSource,
  slugifyProblemTitle,
} from "@/lib/problem-package";

function makeZip(files: Record<string, Uint8Array | string>): Uint8Array {
  const entries: Record<string, Uint8Array> = {};
  for (const [k, v] of Object.entries(files)) entries[k] = typeof v === "string" ? strToU8(v) : v;
  return zipSync(entries);
}

describe("parseProblemPackageZip (A2OJ)", () => {
  it("imports A2OJ package with manifest, statement, samples and hidden tests", () => {
    const zip = makeZip({
      "problem.json": JSON.stringify({ title: "Sum A+B", slug: "sum-ab", difficulty: "EASY", timeLimitMs: 1000, memoryLimitMb: 256, ioMode: "STDIO" }),
      "statement.md": "# Sum\nTinh $a+b$.",
      "samples/01.in": "1 2\n",
      "samples/01.out": "3\n",
      "tests/01.in": "5 7\n",
      "tests/01.out": "12\n",
      "tests/02.in": "100 200\n",
      "tests/02.out": "300\n",
    });
    const pkg = parseProblemPackageZip(zip);
    expect(pkg.sourceFormat).toBe("A2OJ_ZIP");
    expect(pkg.title).toBe("Sum A+B");
    expect(pkg.slug).toBe("sum-ab");
    expect(pkg.statement).toContain("Sum");
    expect(pkg.samples).toHaveLength(1);
    expect(pkg.tests).toHaveLength(2);
  });

  it("rejects missing format", () => {
    expect(() => parseProblemPackageZip(makeZip({ "readme.txt": "hello" }))).toThrow();
  });

  it("warns and skips missing pair", () => {
    const pkg = parseProblemPackageZip(makeZip({
      "problem.json": JSON.stringify({ title: "X", statement: "desc" }),
      "samples/01.in": "1\n",
      "tests/01.in": "2\n",
      "tests/01.out": "2\n",
    }));
    expect(pkg.tests).toHaveLength(1);
    expect(pkg.samples).toHaveLength(0);
    expect(pkg.warnings.join(" ")).toMatch(/thiếu cặp/);
  });

  it("rejects unsafe path traversal", () => {
    const entries: Record<string, Uint8Array> = { "../evil.in": strToU8("x"), "../evil.out": strToU8("y"), "problem.json": strToU8('{"title":"t","statement":"s"}') };
    expect(() => parseProblemPackageZip(zipSync(entries))).toThrow();
  });
});

describe("parseProblemPackageZip (Polygon basic)", () => {
  it("imports minimal polygon tests as hidden tests", () => {
    const pkg = parseProblemPackageZip(makeZip({
      "problem.xml": '<problem><name value="A+B"/><judging><testset><time-limit>1000</time-limit><memory-limit>268435456</memory-limit></testset></judging></problem>',
      "statements/english/problem.txt": "Add two numbers",
      "tests/01": "1 2\n",
      "tests/01.a": "3\n",
    }));
    expect(pkg.sourceFormat).toBe("POLYGON_XML_ZIP");
    expect(pkg.title).toBe("A+B");
    expect(pkg.tests.length).toBeGreaterThanOrEqual(1);
  });
});

describe("parseProblemPackageZip security/validation", () => {
  it("rejects zip-slip and absolute paths", () => {
    expect(() => parseProblemPackageZip(makeZip({ "../a.in": "1", "../a.out": "1", "problem.json": "{\"title\":\"t\",\"statement\":\"s\"}" }))).toThrow();
    expect(() => parseProblemPackageZip(makeZip({ "/abs.in": "1", "/abs.out": "1", "problem.json": "{\"title\":\"t\",\"statement\":\"s\"}" }))).toThrow();
    expect(() => parseProblemPackageZip(makeZip({ "C:/win.in": "1", "C:/win.out": "1", "problem.json": "{\"title\":\"t\",\"statement\":\"s\"}" }))).toThrow();
  });
  it("rejects malformed manifest json and invalid numeric bounds", () => {
    expect(() => parseProblemPackageZip(makeZip({ "problem.json": "{bad", "tests/1.in": "1", "tests/1.out": "1" }))).toThrow();
    expect(() => parseProblemPackageZip(makeZip({ "problem.json": JSON.stringify({ title: "t", statement: "s", timeLimitMs: 999999 }), "tests/1.in": "1", "tests/1.out": "1" }))).toThrow();
    expect(() => parseProblemPackageZip(makeZip({ "problem.json": JSON.stringify({ title: "t", statement: "s", memoryLimitMb: 1 }), "tests/1.in": "1", "tests/1.out": "1" }))).toThrow();
  });
  it("rejects binary NUL content and unknown format", () => {
    expect(() => parseProblemPackageZip(makeZip({ "problem.json": "{\"title\":\"t\",\"statement\":\"s\"}", "tests/1.in": new Uint8Array([65,0,66]), "tests/1.out": "1" }))).toThrow();
    expect(() => parseProblemPackageZip(makeZip({ "readme.txt": "hello" }))).toThrow();
  });
  it("handles duplicate output extensions deterministically (no crash)", () => {
    const pkg = parseProblemPackageZip(makeZip({ "problem.json": JSON.stringify({ title: "T", statement: "S" }), "tests/01.in": "1", "tests/01.out": "1", "tests/01.ans": "1" }));
    expect(pkg.tests.length).toBe(1);
  });
  it("accepts statement-only package with no test pairs (zero cases)", () => {
    const pkg = parseProblemPackageZip(makeZip({ "problem.json": JSON.stringify({ title:"T", statement:"S" }) }));
    expect(pkg.samples.length + pkg.tests.length).toBe(0);
  });
});

describe("parseProblemPackageZip adversarial/edge", () => {
  it("handles unicode filenames and content", () => {
    const pkg = parseProblemPackageZip(makeZip({
      "problem.json": JSON.stringify({ title: "Tổng hai số", statement: "Cho hai số a,b. Tính tổng." }),
      "samples/01.in": "1 2\n",
      "samples/01.out": "3\n",
      "tests/01.in": "2 3\n",
      "tests/01.out": "5\n",
    }));
    expect(pkg.title).toContain("Tổng");
    expect(pkg.tests.length).toBe(1);
  });
  it("rejects malformed zip bytes (no crash)", () => {
    expect(() => parseProblemPackageZip(new Uint8Array([1,2,3,4,5]))).toThrow();
  });
  it("rejects invalid metadata types/values", () => {
    expect(() => parseProblemPackageZip(makeZip({ "problem.json": JSON.stringify({ title: "t", statement: "s", timeLimitMs: -1 }), "tests/1.in":"1","tests/1.out":"1" }))).toThrow();
    expect(() => parseProblemPackageZip(makeZip({ "problem.json": JSON.stringify({ title: "t", statement: "s", memoryLimitMb: 99999 }), "tests/1.in":"1","tests/1.out":"1" }))).toThrow();
  });
  it("skips missing pair but imports valid pairs", () => {
    const pkg = parseProblemPackageZip(makeZip({ "problem.json": JSON.stringify({title:"T",statement:"S"}), "tests/1.in":"1", "tests/2.in":"2", "tests/2.out":"2" }));
    expect(pkg.tests.map(t=>t.name)).toEqual(["2"]);
    expect(pkg.warnings.length).toBeGreaterThan(0);
  });
  it("rejects excessive entry count", () => {
    const files: Record<string,string> = { "problem.json": JSON.stringify({title:"T",statement:"S"}) };
    for (let i=0;i<850;i++) files[`junk/${i}.txt`] = "x";
    files["tests/1.in"]="1"; files["tests/1.out"]="1";
    expect(() => parseProblemPackageZip(makeZip(files))).toThrow();
  });
});

describe("slugifyProblemTitle", () => {
  it("normalizes Vietnamese titles into URL-safe slugs", () => {
    expect(slugifyProblemTitle("Tổng hai số nguyên!")).toBe("tong-hai-so-nguyen");
    expect(slugifyProblemTitle("Đếm đường đi ngắn nhất")).toBe("dem-duong-di-ngan-nhat");
    expect(slugifyProblemTitle("  A + B (Dễ)  ")).toBe("a-b-de");
  });
});

describe("parseProblemMarkdown & parseBulkTestText", () => {
  it("parses sample markdown template with frontmatter, LaTeX, sample+test and hidden tests", () => {
    const pkg = parseProblemMarkdown(SAMPLE_PROBLEM_MARKDOWN);
    expect(pkg.sourceFormat).toBe("A2OJ_MARKDOWN");
    expect(pkg.title).toBe("Tổng hai số");
    expect(pkg.slug).toBe("tong-hai-so");
    expect(pkg.difficulty).toBe("EASY");
    expect(pkg.timeLimitMs).toBe(1000);
    expect(pkg.memoryLimitMb).toBe(256);
    expect(pkg.tags).toEqual(["math", "implementation"]);
    expect(pkg.statement).toContain("$a + b$");
    expect(pkg.samples).toHaveLength(1);
    expect(pkg.samples[0].input).toBe("1 2");
    expect(pkg.samples[0].output).toBe("3");
    // sample+test adds 1 grading copy + 2 hidden tests
    expect(pkg.tests).toHaveLength(3);
    expect(pkg.tests[0].input).toBe("1 2");
    expect(pkg.tests[1].points).toBe(100);
    expect(pkg.tests[2].input).toBe("-5 12");
  });

  it("handles CRLF, empty input, and rejects missing markers", () => {
    const parsed = parseBulkTestText("=== sample\r\n--- in\r\n--- out\r\n42\r\n");
    expect(parsed.samples).toHaveLength(1);
    expect(parsed.samples[0].input).toBe("");
    expect(parsed.samples[0].output).toBe("42");

    expect(() => parseBulkTestText("no blocks here")).toThrow();
    expect(() => parseBulkTestText("=== test\n--- in\n1 2\n")).toThrow();
    expect(() => parseBulkTestText("=== test\n--- out\n3\n--- in\n1 2\n")).toThrow();
  });

  it("supports markdown without frontmatter and warns when no test blocks", () => {
    const pkg = parseProblemMarkdown("Cho $n$, in $n^2$.");
    expect(pkg.statement).toBe("Cho $n$, in $n^2$.");
    expect(pkg.samples).toHaveLength(0);
    expect(pkg.tests).toHaveLength(0);
    expect(pkg.warnings.length).toBeGreaterThan(0);
  });
});

describe("parseProblemJson & parseProblemSource", () => {
  it("parses sample JSON with useSamplesAsTests deduplication", () => {
    const pkg = parseProblemJson(SAMPLE_PROBLEM_JSON);
    expect(pkg.sourceFormat).toBe("A2OJ_JSON");
    expect(pkg.title).toBe("Tổng hai số");
    expect(pkg.samples).toHaveLength(1);
    expect(pkg.tests).toHaveLength(3);
    const expanded = expandImportedTestCases(pkg, { useSamplesAsTests: true });
    // Should not duplicate the sample grading copy already added by parseProblemJson
    expect(expanded.filter((c) => c.isSample)).toHaveLength(1);
    expect(expanded.filter((c) => !c.isSample)).toHaveLength(3);
  });

  it("auto-detects JSON vs Markdown via parseProblemSource", () => {
    expect(parseProblemSource(SAMPLE_PROBLEM_JSON).sourceFormat).toBe("A2OJ_JSON");
    expect(parseProblemSource(SAMPLE_PROBLEM_MARKDOWN).sourceFormat).toBe("A2OJ_MARKDOWN");
    expect(() => parseProblemSource("   ")).toThrow();
  });

  it("supports unified testCases array inside JSON", () => {
    const pkg = parseProblemJson(JSON.stringify({
      title: "Demo",
      statement: "In ra so 1.",
      testCases: [
        { input: "1", output: "1", isSample: true, points: 0 },
        { input: "2", output: "2", isSample: false, points: 50 },
      ],
    }));
    expect(pkg.samples).toHaveLength(1);
    expect(pkg.tests).toHaveLength(1);
    expect(pkg.tests[0].points).toBe(50);
  });
});

describe("Themis/VNOI archive & template ZIP round-trip", () => {
  it("imports plain Themis Test01/SUM.INP + SUM.OUT archive and detects FILE I/O", () => {
    const zip = makeZip({
      "Test01/SUM.INP": "1 2\n",
      "Test01/SUM.OUT": "3\n",
      "Test02/SUM.INP": "10 20\n",
      "Test02/SUM.OUT": "30\n",
    });
    const pkg = parseProblemPackageZip(zip);
    expect(pkg.sourceFormat).toBe("TEST_ARCHIVE_ZIP");
    expect(pkg.ioMode).toBe("FILE");
    expect(pkg.inputFile).toBe("SUM.INP");
    expect(pkg.outputFile).toBe("SUM.OUT");
    expect(pkg.tests).toHaveLength(2);
    expect(pkg.samples).toHaveLength(0);
    expect(pkg.tests[0].input).toBe("1 2\n");
  });

  it("round-trips createSamplePackageZip cleanly", () => {
    const pkg = parseProblemPackageZip(createSamplePackageZip());
    expect(pkg.sourceFormat).toBe("A2OJ_ZIP");
    expect(pkg.title).toBe("Tổng hai số");
    expect(pkg.slug).toBe("tong-hai-so");
    expect(pkg.statement).toContain("$a + b$");
    expect(pkg.samples).toHaveLength(1);
    expect(pkg.tests).toHaveLength(3);
  });
});
