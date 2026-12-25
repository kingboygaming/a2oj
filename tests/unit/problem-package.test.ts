import { describe, expect, it } from "vitest";
import { zipSync, strToU8 } from "fflate";
import { parseProblemPackageZip } from "@/lib/problem-package";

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
