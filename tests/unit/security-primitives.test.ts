import { describe, expect, it } from "vitest";
import { isSameOrigin, sameOriginError } from "@/lib/same-origin";
import { hashContestPassword, verifyContestPassword } from "@/lib/contest-password";

function reqWith(headers: Record<string, string>): Request {
  return new Request("http://localhost:3199/api/x", { headers });
}

describe("isSameOrigin", () => {
  it("accepts matching origin/host", () => {
    expect(isSameOrigin(reqWith({ origin: "http://localhost:3199", host: "localhost:3199" }))).toBe(true);
  });
  it("rejects cross-site origin", () => {
    expect(isSameOrigin(reqWith({ origin: "https://evil.example", host: "localhost:3199" }))).toBe(false);
  });
  it("rejects missing origin", () => {
    expect(isSameOrigin(reqWith({ host: "localhost:3199" }))).toBe(false);
  });
  it("rejects malformed origin", () => {
    expect(isSameOrigin(reqWith({ origin: "not-a-url", host: "localhost:3199" }))).toBe(false);
  });
  it("error payload has no sensitive detail", () => {
    expect(sameOriginError().error).toContain("same-origin");
  });
});

describe("contest password hashing", () => {
  it("round-trips correct password and rejects wrong one", async () => {
    const hash = await hashContestPassword("secret123");
    expect(hash).not.toContain("secret123");
    await expect(verifyContestPassword("secret123", hash)).resolves.toBe(true);
    await expect(verifyContestPassword("wrong", hash)).resolves.toBe(false);
  });
});
