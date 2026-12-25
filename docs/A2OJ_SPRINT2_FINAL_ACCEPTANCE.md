# A2OJ Sprint 2 — Final Acceptance Summary

Date: 2026-12-25
Overall: **PARTIAL** — A2OJ is **NOT release-ready**. No Judge changes; no production access.

## Workstream verdicts
| WS | Scope | Verdict | Evidence type |
|---|---|---|---|
| WS-A | Security coverage (wiki/news/lessons/ide/shop/profile) | PASS (runtime, prioritized routes) | HTTP harness Section E (153 total checks PASS) |
| WS-B | Decision package (rate-limit, rotation, audit log) | PARTIAL — awaiting Project Lead decisions | Documents only; nothing implemented |
| WS-C | Browser E2E & responsive | BLOCKED | Consolidated human checklist; no browser evidence |
| WS-D | Vitest evaluation/pilot | PASS (pilot) | `npx vitest run` 6/6 PASS; integration migration deferred by decision |
| WS-E | PostgreSQL readiness | PARTIAL (static) / BLOCKED (runtime) | Static review + schema validate; drift finding (stale generated schema) |

## Verification run this sprint
- `node scripts/sprint1-security-regression.mjs`: **153 PASS / 0 FAIL** (isolated temp DB, deleted)
- `npx vitest run`: **6 PASS / 0 FAIL**
- `npx tsc --noEmit`: PASS
- `npx prisma validate` (SQLite + PostgreSQL schemas): PASS

## Release blockers carried forward
1. Human browser E2E (study toggle, contest flows, responsive) — BLOCKED, owner unassigned.
2. PostgreSQL non-prod migration dry-run — BLOCKED (no approved env); stale checked-in PG schema to regenerate.
3. Contest-password rate-limit policy — DECISION REQUIRED (proposal ready).
4. Password rotation for contests exposed via historical standings leak — DECISION REQUIRED (plan ready).
5. Admin audit log — DECISION REQUIRED (schema proposal ready).
6. Independent QA verdict — UNAVAILABLE.
7. Remaining happy-path HTTP coverage (lessons generate/AI, email success, IDE execution with Docker, calendar UI) — PARTIAL.

## Changed files (Sprint 2)
- Tests/infra: `scripts/sprint1-security-regression.mjs` (Section E + fixtures), `vitest.config.ts`, `tests/unit/security-primitives.test.ts`, `package.json`/`package-lock.json` (vitest devDependency 2.1.9)
- Docs: `docs/A2OJ_SPRINT2_SECURITY_COVERAGE.md`, `docs/A2OJ_SPRINT2_SECURITY_DECISION_PACKAGE.md`, `docs/A2OJ_SPRINT2_BROWSER_E2E.md`, `docs/A2OJ_SPRINT2_TEST_INFRASTRUCTURE.md`, `docs/A2OJ_SPRINT2_POSTGRES_READINESS.md`, this file; updated progress/security/QA/matrix.
- No production route code changed in Sprint 2 (WS-A found no new P0s requiring fixes).

## Recommendation for Sprint 3 (in order)
1. Project Lead decisions on WS-B package (rate-limit thresholds + IP trust; rotation scope; audit-log retention).
2. Assign browser-E2E operator; execute consolidated checklist with screenshots/recordings.
3. Provision approved non-prod PostgreSQL; regenerate schema; run dry-run checklist.
4. Grow Vitest unit suite (standings/scoring math); consider CI gating.
5. Implement approved rate-limit + audit log with regression tests.
