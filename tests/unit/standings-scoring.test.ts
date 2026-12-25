import { describe, expect, it } from "vitest";
import { calculateContestStandings, compareContestStandings, getContestPlace } from "@/lib/contest-standings";
import { getTotalTestPoints, getVnoiProblemScore, getContestScoringProblems } from "@/lib/scoring";

const startAt = new Date("2026-01-01T00:00:00Z");
const at = (min: number) => new Date(startAt.getTime() + min * 60_000);

function sub(partial: Record<string, unknown>) {
  return {
    id: partial.id as string,
    userId: partial.userId as string,
    problemId: (partial.problemId as string) ?? "p1",
    verdict: (partial.verdict as string) ?? "WA",
    score: (partial.score as number) ?? 0,
    createdAt: (partial.createdAt as Date) ?? startAt,
  };
}

describe("calculateContestStandings (ICPC)", () => {
  const contest = {
    startAt,
    scoringMode: "ICPC" as const,
    problems: [{ problemId: "p1", points: 100, maxTestPoints: 100, scoringMode: "ICPC" as const }],
  };

  it("counts solved once and applies 20-min retry penalty", () => {
    const rows = calculateContestStandings(contest, [
      sub({ id: "1", userId: "u1", verdict: "WA", createdAt: at(5) }),
      sub({ id: "2", userId: "u1", verdict: "AC", createdAt: at(35) }),
      sub({ id: "3", userId: "u1", verdict: "AC", createdAt: at(50) }),
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0].solved).toBe(1);
    // penalty = 35 elapsed minutes + (2 attempts - 1) * 20
    expect(rows[0].penalty).toBe(55);
    expect(rows[0].cells.p1.attempts).toBe(2);
  });

  it("sorts by solved desc then penalty asc", () => {
    const rows = calculateContestStandings(contest, [
      sub({ id: "1", userId: "slow", verdict: "AC", createdAt: at(90) }),
      sub({ id: "2", userId: "fast", verdict: "AC", createdAt: at(10) }),
      sub({ id: "3", userId: "none", verdict: "WA", createdAt: at(1) }),
    ]);
    expect(rows.map((r) => r.userId)).toEqual(["fast", "slow", "none"]);
    expect(getContestPlace(rows, "fast", "ICPC")).toBe(1);
    expect(getContestPlace(rows, "ghost", "ICPC")).toBeNull();
  });
});

describe("calculateContestStandings (VNOI)", () => {
  it("scales partial score to problem points and clamps input", () => {
    expect(getVnoiProblemScore(50, 100, 200)).toBe(100);
    expect(getVnoiProblemScore(150, 100, 200)).toBe(200);
    expect(getVnoiProblemScore(10, 0, 200)).toBe(0);
    expect(getVnoiProblemScore(10, 100, 0)).toBe(0);
  });

  it("orders by totalScore then earliest achievement", () => {
    const contest = {
      startAt,
      scoringMode: "VNOI" as const,
      problems: [{ problemId: "p1", points: 200, maxTestPoints: 100, scoringMode: "VNOI" as const }],
    };
    const rows = calculateContestStandings(contest, [
      sub({ id: "1", userId: "late", verdict: "WA", score: 50, createdAt: at(60) }),
      sub({ id: "2", userId: "early", verdict: "WA", score: 50, createdAt: at(10) }),
    ]);
    expect(rows.map((r) => r.userId)).toEqual(["early", "late"]);
    expect(rows[0].totalScore).toBe(100);
  });
});

describe("scoring helpers", () => {
  it("getTotalTestPoints honors limit and per-test fallback", () => {
    expect(getTotalTestPoints([{ points: 30 }, { points: 70 }])).toBe(100);
    expect(getTotalTestPoints([{ points: 30 }, { points: 70 }], 1)).toBe(30);
    // points<=0 falls back to max(10, floor(100/n))
    expect(getTotalTestPoints([{ points: 0 }, { points: 0 }])).toBe(100);
  });

  it("getContestScoringProblems resolves mode override then problem default", () => {
    const problems = [
      { problemId: "a", points: 100, scoringMode: "ICPC", problem: { scoringMode: "VNOI", testCases: [{ points: 100 }] } },
      { problemId: "b", points: 100, scoringMode: null, problem: { scoringMode: "VNOI", testCases: [{ points: 100 }] } },
      { problemId: "c", points: 100, scoringMode: null, problem: { scoringMode: "ICPC", testCases: [{ points: 100 }] } },
    ] as never[];
    const out = getContestScoringProblems(problems, 0);
    expect(out.map((p) => p.scoringMode)).toEqual(["ICPC", "VNOI", "ICPC"]);
    expect(out.map((p) => p.maxTestPoints)).toEqual([100, 100, 100]);
  });

  it("compareContestStandings ICPC falls back to penalty", () => {
    const base = { userId: "x", cells: {}, solved: 1, totalScore: 0, scoreAchievedAt: null };
    expect(compareContestStandings({ ...base, penalty: 10 }, { ...base, penalty: 30 }, "ICPC")).toBeLessThan(0);
    expect(compareContestStandings({ ...base, penalty: 30 }, { ...base, penalty: 10 }, "ICPC")).toBeGreaterThan(0);
  });
});
