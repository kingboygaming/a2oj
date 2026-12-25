# A2OJ Sprint 2 WS-D — Test Infrastructure Evaluation (Vitest Pilot)

Date: 2026-12-25
Decision: **Adopt Vitest incrementally for unit tests; keep the script HTTP harness as the integration baseline.** Pilot executed and passing.

## What was tried (real experiment)
- `npm i -D vitest@2.1.9` — latest (v3 line) failed peer-dependency resolution against the current tree; **v2.1.9 installed cleanly**. Newer major can be revisited when the tree's peer constraints change; do not use `--force`.
- Added `vitest.config.ts` (Node environment, `@` → `src` alias mirroring tsconfig paths) and one pilot suite `tests/unit/security-primitives.test.ts` (6 tests): `isSameOrigin` accept/reject/missing/malformed cases + contest-password hash/verify round-trip.
- Result: **6/6 PASS in ~2.3s** (`npx vitest run`). Alias imports work; no production code changed. `npx tsc --noEmit` still PASS with pilot files present.
- bcrypt cost-12 hashing dominates pilot runtime (~1.2s of 2.3s) — acceptable for unit scope; avoid hashing in larger suites or mock where appropriate.

## Fit assessment
| Criterion | Assessment |
|---|---|
| Next.js compatibility | Unit-level only so far; no SSR/component rendering tested. Route-handler tests would need `next/server` request mocks — feasible but unproven here. |
| Prisma test isolation | Not part of pilot. HTTP integration still needs DB lifecycle (current harness: isolated SQLite file + `db push` + idempotent upsert seeding). Vitest `globalSetup` could own this later. |
| HTTP integration | Existing script harness remains better suited today (real server + cookies + SSR HTML assertions, 153 checks). Vitest + fetch against a spawned server is possible but duplicates that machinery. |
| Cookie/session testing | Doable via fetch in either harness; script harness already demonstrates it (incl. password-cookie flow). |
| Parallel execution | Vitest parallelizes test files; DB-backed suites must shard by DB file or stay serial — SQLite file locking bit us repeatedly in script runs, so plan per-worker DBs if parallelizing integration tests. |
| CI compatibility | `npx vitest run` is CI-friendly; script harness needs the PowerShell runner generalized (port kill, DB push, server lifecycle) — portable enough but bespoke. |
| Cost | One devDependency (vitest 2.1.9 pinned by peer resolution). Maintenance: minor. |

## Migration strategy (adopted)
1. Keep `scripts/sprint1-security-regression.mjs` as integration baseline (153 checks) — do not delete or replace.
2. Grow Vitest for pure unit tests (crypto helpers, slugify, scoring/standings math in `src/lib/contest-standings.ts` / `src/lib/scoring.ts` are good next candidates — no DB/server needed).
3. Only consider moving HTTP integration into Vitest if a future need (CI gating per-PR) justifies building server-lifecycle fixtures; re-evaluate then with a second pilot.
4. Add `"test": "vitest run"` script when the suite grows beyond the pilot; not added yet to avoid implying broader coverage than exists.

## Classification
- Pilot unit tests: **PASS (runtime evidence)**
- Integration migration: **DEFERRED** (decision above, based on pilot + harness evidence)
- Independent QA: UNAVAILABLE
