# A2OJ Full Completion QA

## Status
**PARTIAL (Sprint 1 targeted security regression PASS; no full app test framework)**

## Prior evidence (reused)
- `npx tsc --noEmit`: PASS (Stage 5 record).
- `npx prisma validate --schema prisma/schema.prisma`: PASS (Stage 5 record).
- Study security HTTP regression: 18/18 PASS on isolated temp DB (`docs/A2OJ_PHASE15_SECURITY_REGRESSION_FINAL.md`).
- Browser E2E: PARTIAL (`docs/A2OJ_PHASE15_BROWSER_E2E_FINAL.md`, `docs/A2OJ_PHASE15_STAGE5_1_BROWSER_EVIDENCE.md`).

## Gaps
- No app-level automated test suite in repo (node_modules tests only).
- No full mutation-endpoint same-origin/AuthZ regression.
- No human real-click E2E evidence.
- No Postgres non-prod migration dry-run.
- No independent QA verdict.

## Required QA layers before release
- Static/type/prisma.
- API integration + authz + DB side-effect tests.
- Browser E2E (real human where required).
- Responsive/visual checks (390/768/1280/1440).
- Security review.
- Judge regression (read-only).

## Sprint 1 executed
- `npx tsc --noEmit` PASS (after same-origin patch; fixed param-name mismatches).
- `npx prisma validate --schema prisma/schema.prisma` PASS.
- `scripts/sprint1-security-regression.mjs` against isolated temp DB (`tmp/sprint1-security.db`, deleted) on Next dev :3199: **12/12 PASS**.
  - logins OK
  - cross-origin blocked: admin achievement create, profile PATCH, market convert, world research, study progress
  - missing-origin blocked: study track create
  - same-origin allowed: self progress, profile update (DB updated)
  - DB side effects: no achievement created by cross-origin; only valid progress row exists

## Still missing
- Automated test framework (vitest/jest) not installed; script-based harness only.
- Full authz/IDOR/API integration suite.
- Browser E2E (human) and Postgres dry-run remain BLOCKED.

## Sprint 1 P0-B continuation (2026-12-25)
- `npx tsc --noEmit` PASS; `npx prisma validate` PASS.
- `scripts/sprint1-security-regression.mjs` (idempotent upsert seeding; isolated temp DB; temp artifacts deleted): **15/15 PASS** — previous 12 checks plus 3 rejudge checks (cross-origin 403, student 403, teacher 403; admin passes authz → 404 on fake id).
- DB side-effect verification: exactly 1 valid progress row; 0 achievements from rejected requests.
- Detail: `docs/A2OJ_SPRINT1_AUTHZ_IDOR_REMEDIATION.md`. Domain authz conclusions beyond tested routes are code-read evidence only.
- Independent QA: UNAVAILABLE (no independent reviewer run).

## Sprint 1 P0-B.1 HTTP authorization verification (2026-12-25)
- Harness extended with Section B per-route cases (admin/problems/contests/market/chess/world-alliance/gacha/battle/submissions/profile): unauthenticated, wrong-role, non-owner/IDOR, cross-origin, invalid input, mass-assignment — each with DB before/after checks where side effects were possible.
- Result: **54 PASS / 0 FAIL / 0 BLOCKED**; `npx tsc --noEmit` PASS; `npx prisma validate` PASS. Temp DB/logs/results deleted.
- Coverage accounting: 18 unique routes HTTP-tested; 44 priority routes code-read (P0-B); remaining routes explicitly NOT runtime-verified (see `docs/A2OJ_SPRINT1_HTTP_AUTHZ_VERIFICATION.md`). PASS count does not substitute route coverage.
- No test framework installed (harness remains script-based; Vitest evaluation deferred — not needed for current script harness).
- Independent QA: UNAVAILABLE.

## Sprint 1 P0-D Study verification (2026-12-25)
- Section C added to harness: **89 PASS / 0 FAIL total** (35 study-specific); tsc PASS; prisma validate PASS; temp DB deleted.
- Detail: `docs/A2OJ_SPRINT1_STUDY_HTTP_QA.md`. Browser physical-click E2E: BLOCKED (`docs/A2OJ_SPRINT1_STUDY_BROWSER_E2E.md`).
- Independent QA: UNAVAILABLE.

## Sprint 1 P0-E Contest verification (2026-12-25)
- Section D: harness total **118 PASS / 0 FAIL**; tsc PASS; prisma validate PASS; temp DB deleted.
- Detail: `docs/A2OJ_SPRINT1_CONTEST_HTTP_QA.md`. Browser E2E BLOCKED (`docs/A2OJ_SPRINT1_CONTEST_BROWSER_E2E.md`).
- Sprint 1 (P0-A→P0-E) rollup recorded in `docs/A2OJ_FULL_COMPLETION_PROGRESS.md`. Independent QA: UNAVAILABLE.

## Sprint 2 (2026-12-25)
- WS-A: harness **153 PASS / 0 FAIL** (Section E: wiki/news/lessons/ide/shop/profile). Detail: `docs/A2OJ_SPRINT2_SECURITY_COVERAGE.md`.
- WS-D Vitest pilot: `tests/unit/security-primitives.test.ts` **6/6 PASS** (vitest 2.1.9). Decision: unit tests in Vitest, integration stays in script harness. Detail: `docs/A2OJ_SPRINT2_TEST_INFRASTRUCTURE.md`.
- WS-C browser E2E: BLOCKED, consolidated checklist (`docs/A2OJ_SPRINT2_BROWSER_E2E.md`).
- WS-E PostgreSQL: static PASS w/ stale-schema drift finding; runtime dry-run BLOCKED (`docs/A2OJ_SPRINT2_POSTGRES_READINESS.md`).
- Evidence types kept separate (runtime HTTP / unit / static / blocked). Independent QA: UNAVAILABLE.

## Sprint 3 (2026-12-25)
- Vitest: **13/13 PASS** (added standings/scoring unit tests). HTTP harness baseline 153 unchanged (not re-run; no route code changed).
- Browser **automation** E2E PASS for login/study-toggle+reload/contest-register (`docs/A2OJ_SPRINT3_BROWSER_E2E.md`); physical click still BLOCKED.
- PostgreSQL: schema regenerated + validate PASS; runtime dry-run BLOCKED.
- Independent QA: UNAVAILABLE.

## Sprint 4 (2026-12-25) — final regression
- HTTP harness **153/153 PASS**; Vitest **13/13 PASS**; tsc PASS; prisma validate ×2 PASS. Suites reported separately, not summed.
- Browser automation extended: password wrong/correct unlock + calendar toggle/month-nav PASS (automation). Physical human E2E BLOCKED.
- PG study migration authored statically; runtime BLOCKED.
- Independent QA: UNAVAILABLE. Detail: `docs/A2OJ_SPRINT4_REGRESSION.md`.
