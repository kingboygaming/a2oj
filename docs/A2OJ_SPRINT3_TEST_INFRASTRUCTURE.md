# A2OJ Sprint 3 WS-D — Vitest Expansion

Date: 2026-12-25
Status: **PASS (unit scope expanded)** — script HTTP harness (153 checks) remains the integration baseline, untouched.

## Added this sprint
- `tests/unit/standings-scoring.test.ts` (7 tests): ICPC standings (solved-once semantics, penalty = elapsed minutes + 20 per prior attempt, sort order, `getContestPlace`), VNOI scaling/clamping via `getVnoiProblemScore`, `getTotalTestPoints` limit + fallback points, `getContestScoringProblems` mode resolution (override > problem default), ICPC comparator fallback.
- Existing pilot retained: `tests/unit/security-primitives.test.ts` (6 tests: same-origin, contest-password hashing).

## Results (runtime)
- `npx vitest run`: **13 PASS / 0 FAIL** (2 files, ~3s total; bcrypt round-trip dominates).
- `npx tsc --noEmit`: PASS (new test files included cleanly).
- No new dependencies added in Sprint 3 (vitest 2.1.9 from Sprint 2 pilot; latest major still blocked by peer resolution — revisit later).

## Strategy going forward
- Grow Vitest only for pure, deterministic logic (scoring/standings, slugify once exported, crypto helpers, ranking math).
- HTTP/SSR integration stays in `scripts/sprint1-security-regression.mjs` until a CI-oriented server-lifecycle fixture is worth building.
- Suggested next unit candidates: `src/lib/ranks.ts` summaries, `src/lib/battle-deck.ts` deck validation, chess rating delta (`getRatingDelta` inside chess action route — would need extraction to test purely).
- Add `"test": "vitest run"` to package scripts when the team wants a single entry point; intentionally not added yet to avoid implying broader coverage.
