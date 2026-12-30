import { beforeEach, describe, expect, it, vi } from "vitest";
import { strToU8, zipSync } from "fflate";

vi.mock("server-only", () => ({}));

const mockGetCurrentUser = vi.fn();
const mockIsSameOrigin = vi.fn();
const mockFindUnique = vi.fn();
const mockFindMany = vi.fn();
const mockCreate = vi.fn();

vi.mock("@/lib/auth", () => ({
  getCurrentUser: () => mockGetCurrentUser(),
  canPublish: (role: string) => role === "TEACHER" || role === "ADMIN",
  canManageContests: (role: string) => role === "TEACHER" || role === "ADMIN",
}));

vi.mock("@/lib/same-origin", () => ({
  isSameOrigin: (req: Request) => mockIsSameOrigin(req),
  sameOriginError: () => ({ error: "Yêu cầu không hợp lệ (same-origin)." }),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    problem: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args),
      findMany: (...args: unknown[]) => mockFindMany(...args),
      create: (...args: unknown[]) => mockCreate(...args),
    },
  },
}));

import { POST as importPost } from "@/app/api/problems/import/route";
import { POST as preflightPost } from "@/app/api/problems/import/preflight/route";
import { hasPdfHeader } from "@/lib/problem-statement-pdf";

const BASE_MD = `---
title: Tong hai so
slug: tong-hai-so
difficulty: EASY
---
Cho hai so nguyen a va b. Tinh tong a + b.

=== sample+test
--- in
1 2
--- out
3
`;

function jsonRequest(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost:3000",
      host: "localhost:3000",
    },
    body: JSON.stringify(body),
  });
}

function makeTeacher(id = "teacher-default") {
  return { id, username: "gv", displayName: "GV", role: "TEACHER" as const, avatarMimeType: null };
}

function makeStudent(id = "student-default") {
  return { id, username: "hs", displayName: "HS", role: "STUDENT" as const, avatarMimeType: null };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockIsSameOrigin.mockReturnValue(true);
  mockGetCurrentUser.mockResolvedValue(makeTeacher(`teacher-${Math.random()}`));
  mockFindUnique.mockResolvedValue(null);
  mockFindMany.mockResolvedValue([]);
  mockCreate.mockImplementation(async ({ data }) => ({
    id: "prob-1",
    slug: data.slug,
    title: data.title,
    published: data.published,
  }));
});

describe("POST /api/problems/import", () => {
  it("rejects cross-origin requests with 403 ORIGIN_FORBIDDEN", async () => {
    mockIsSameOrigin.mockReturnValue(false);
    const res = await importPost(jsonRequest("http://localhost:3000/api/problems/import", { content: BASE_MD }));
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.code).toBe("ORIGIN_FORBIDDEN");
  });

  it("rejects unauthenticated requests with 401 AUTH_REQUIRED", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const res = await importPost(jsonRequest("http://localhost:3000/api/problems/import", { content: BASE_MD }));
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.code).toBe("AUTH_REQUIRED");
  });

  it("blocks STUDENT from importing INTERACTIVE or interactorSource with 403", async () => {
    mockGetCurrentUser.mockResolvedValue(makeStudent(`student-int-${Math.random()}`));
    const res = await importPost(
      jsonRequest("http://localhost:3000/api/problems/import", {
        content: BASE_MD,
        overrides: {
          judgeType: "INTERACTIVE",
          interactorSource: "int main() { return 0; }",
        },
      }),
    );
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.code).toBe("ORIGIN_FORBIDDEN");
    expect(mockCreate).not.toHaveBeenCalled();

    // Also block non-empty interactorSource even when judgeType defaults to STANDARD
    const res2 = await importPost(
      jsonRequest("http://localhost:3000/api/problems/import", {
        content: BASE_MD,
        overrides: { interactorSource: "int main() {}" },
      }),
    );
    expect(res2.status).toBe(403);
  });

  it("allows STUDENT to import standard problem as unpublished (published: false)", async () => {
    mockGetCurrentUser.mockResolvedValue(makeStudent(`student-std-${Math.random()}`));
    const res = await importPost(
      jsonRequest("http://localhost:3000/api/problems/import", { content: BASE_MD }),
    );
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.published).toBe(false);
    expect(data.sourceFormat).toBe("A2OJ_MARKDOWN");
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockCreate.mock.calls[0][0].data.published).toBe(false);
  });

  it("preserves judgeType, interactorSource, and heuristicTolerancePercent in multipart overrides", async () => {
    const zipBytes = zipSync({
      "problem.json": strToU8(
        JSON.stringify({
          title: "Interactive Demo",
          slug: "interactive-demo",
          statement: "Interactive statement long enough.",
        }),
      ),
      "tests/01.in": strToU8("1\n"),
      "tests/01.out": strToU8("1\n"),
    });
    const form = new FormData();
    form.append("file", new File([new Uint8Array(zipBytes)], "demo.zip", { type: "application/zip" }));
    form.append("judgeType", "INTERACTIVE");
    form.append("interactorSource", "int main() { return 0; }");
    form.append("heuristicTolerancePercent", "12");

    const req = new Request("http://localhost:3000/api/problems/import", {
      method: "POST",
      body: form,
    });
    const res = await importPost(req);
    expect(res.status).toBe(201);
    const createData = mockCreate.mock.calls[0][0].data;
    expect(createData.judgeType).toBe("INTERACTIVE");
    expect(createData.interactorSource).toBe("int main() { return 0; }");
    expect(createData.heuristicTolerancePercent).toBe(12);
  });

  it("rejects JSON and FormData content exceeding 5 MB in UTF-8 bytes with 413", async () => {
    // 2.65M Vietnamese 2-byte chars => ~2.65M UTF-16 length (< 5M) but > 5 MiB UTF-8 bytes (5,300,000 > 5,242,880)
    const bigUnicode = "ă".repeat(2_650_000);
    const jsonRes = await importPost(
      jsonRequest("http://localhost:3000/api/problems/import", { content: bigUnicode }),
    );
    expect(jsonRes.status).toBe(413);
    expect((await jsonRes.json()).code).toBe("PAYLOAD_TOO_LARGE");

    const form = new FormData();
    form.append("content", bigUnicode);
    const formRes = await importPost(
      new Request("http://localhost:3000/api/problems/import", { method: "POST", body: form }),
    );
    expect(formRes.status).toBe(413);
    expect((await formRes.json()).code).toBe("PAYLOAD_TOO_LARGE");
  });

  it("rejects unknown file extensions with 400 UNSUPPORTED_FORMAT", async () => {
    const form = new FormData();
    form.append("file", new File([new Uint8Array([1, 2, 3])], "statement.pdf", { type: "application/pdf" }));
    const res = await importPost(
      new Request("http://localhost:3000/api/problems/import", { method: "POST", body: form }),
    );
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("UNSUPPORTED_FORMAT");
  });

  it("rejects unsafe inputFile/outputFile with 400 VALIDATION_FAILED", async () => {
    for (const badName of ["../evil.inp", "dir/a.inp", "a\\b.inp", "bad name.inp"]) {
      const res = await importPost(
        jsonRequest("http://localhost:3000/api/problems/import", {
          content: BASE_MD,
          overrides: { ioMode: "FILE", inputFile: badName, outputFile: "OUT.OUT" },
        }),
      );
      expect(res.status).toBe(400);
      expect((await res.json()).code).toBe("VALIDATION_FAILED");
    }
  });

  it("handles Prisma P2002 slug race as 409 SLUG_CONFLICT", async () => {
    mockCreate.mockRejectedValueOnce({
      code: "P2002",
      meta: { target: ["slug"] },
      message: "Unique constraint failed on the fields: (`slug`)",
    });
    const res = await importPost(
      jsonRequest("http://localhost:3000/api/problems/import", { content: BASE_MD }),
    );
    expect(res.status).toBe(409);
    const data = await res.json();
    expect(data.code).toBe("SLUG_CONFLICT");
  });

  it("retries once on Prisma P2002 Tag name race and succeeds with 201", async () => {
    mockCreate
      .mockRejectedValueOnce({
        code: "P2002",
        meta: { target: ["name"] },
        message: "Unique constraint failed on Tag.name",
      })
      .mockResolvedValueOnce({
        id: "prob-retried",
        slug: "tong-hai-so",
        title: "Tong hai so",
        published: true,
      });

    const res = await importPost(
      jsonRequest("http://localhost:3000/api/problems/import", {
        content: BASE_MD,
        overrides: { tags: ["math"] },
      }),
    );
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.id).toBe("prob-retried");
    expect(mockCreate).toHaveBeenCalledTimes(2);
  });

  it("rate limits excessive STUDENT requests with 429 and Retry-After header", async () => {
    mockGetCurrentUser.mockResolvedValue(makeStudent("student-ratelimit-test"));
    let limitedRes: Response | null = null;
    for (let i = 0; i < 7; i++) {
      const res = await importPost(
        jsonRequest("http://localhost:3000/api/problems/import", { content: BASE_MD }),
      );
      if (res.status === 429) {
        limitedRes = res;
        break;
      }
    }
    expect(limitedRes).not.toBeNull();
    expect(limitedRes!.headers.get("Retry-After")).toBeTruthy();
    const data = await limitedRes!.json();
    expect(data.code).toBe("RATE_LIMITED");
  });

  it("preserves dryRun response shape", async () => {
    const res = await importPost(
      jsonRequest("http://localhost:3000/api/problems/import", {
        content: BASE_MD,
        dryRun: true,
      }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toMatchObject({
      valid: true,
      sourceFormat: "A2OJ_MARKDOWN",
      slug: "tong-hai-so",
      sampleCount: 1,
      hiddenTestCount: 1,
      totalTestCases: 2,
    });
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe("POST /api/problems/import/preflight", () => {
  it("returns only { existingSlugs } for TEACHER/ADMIN and deduplicates query", async () => {
    mockFindMany.mockResolvedValueOnce([{ slug: "alpha" }]);
    const res = await preflightPost(
      jsonRequest("http://localhost:3000/api/problems/import/preflight", {
        slugs: ["alpha", "beta", "alpha"],
      }),
    );
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual({ existingSlugs: ["alpha"] });
    expect(Object.keys(data)).toEqual(["existingSlugs"]);
    expect(mockFindMany).toHaveBeenCalledWith({
      where: { slug: { in: ["alpha", "beta"] } },
      select: { slug: true },
    });
  });

  it("rejects STUDENT with 403", async () => {
    mockGetCurrentUser.mockResolvedValue(makeStudent("student-preflight"));
    const res = await preflightPost(
      jsonRequest("http://localhost:3000/api/problems/import/preflight", {
        slugs: ["alpha"],
      }),
    );
    expect(res.status).toBe(403);
    expect(mockFindMany).not.toHaveBeenCalled();
  });

  it("rejects >100 slugs or invalid slug format with 400", async () => {
    const tooMany = Array.from({ length: 101 }, (_, i) => `prob-${i}`);
    const res1 = await preflightPost(
      jsonRequest("http://localhost:3000/api/problems/import/preflight", { slugs: tooMany }),
    );
    expect(res1.status).toBe(400);

    const res2 = await preflightPost(
      jsonRequest("http://localhost:3000/api/problems/import/preflight", { slugs: ["BAD_SLUG"] }),
    );
    expect(res2.status).toBe(400);
  });

  it("rejects unauthenticated and cross-origin requests", async () => {
    mockIsSameOrigin.mockReturnValue(false);
    expect(
      (await preflightPost(jsonRequest("http://localhost:3000/api/problems/import/preflight", { slugs: ["a1"] }))).status,
    ).toBe(403);

    mockIsSameOrigin.mockReturnValue(true);
    mockGetCurrentUser.mockResolvedValue(null);
    expect(
      (await preflightPost(jsonRequest("http://localhost:3000/api/problems/import/preflight", { slugs: ["a1"] }))).status,
    ).toBe(401);
  });
});

describe("hasPdfHeader offset-0 hardening", () => {
  it("requires %PDF- at byte offset 0", () => {
    expect(hasPdfHeader(new TextEncoder().encode("%PDF-1.7\n"))).toBe(true);
    expect(hasPdfHeader(new TextEncoder().encode("GARBAGE%PDF-1.7\n"))).toBe(false);
    expect(hasPdfHeader(new TextEncoder().encode("%PDF"))).toBe(false);
  });
});
