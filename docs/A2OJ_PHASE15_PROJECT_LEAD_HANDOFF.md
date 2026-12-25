# A2OJ Phase 15 - Project Lead Handoff

## Status
**NOT READY** (release blocker handoff only; no code/migration/DB actions performed)

## 1. Executive summary
Phase 15 (Stage 1-5.1) delivered contest calendar/dashboard improvements and the StudyTrack/WeeklyAssignment/StudentProgress vertical slice, with P0 security remediation applied (same-origin guard on study mutations, self-only progress mutation policy, tightened report visibility). Targeted security regression passed on isolated temp DB. Release is **NOT READY** because three blockers remain unclosed: human browser E2E evidence, PostgreSQL non-prod dry-run with approval, and an independent QA verdict.

This handoff requests Project Lead decisions/resources only. No implementation is continuing.

## 2. What Phase 15 completed
- Stage 1: discovery/baseline docs (no code).
- Stage 2: contest calendar + teacher contest dashboard; StudyTrack/WeeklyAssignment/StudentProgress schema+APIs+pages; contest-study link.
- Stage 3: verification/hardening pass (partial).
- Stage 4: P0 remediation (same-origin guard + progress/report policy) and security regression.
- Stage 5: release-readiness verification (NOT READY).
- Stage 5.1: human-e2e guide, Postgres approval gate doc, independent-audit package, blocker handoff prep.

## 3. What has PASS evidence
| Area | Evidence |
|---|---|
| Security regression targeted 18/18 | `docs/A2OJ_PHASE15_SECURITY_REGRESSION_FINAL.md` (isolated temp DB, real HTTP; rejected requests caused no DB side effects) |
| Same-origin guard on 7 study mutation routes | `src/lib/same-origin.ts`; `src/app/api/study/tracks/route.ts`; `src/app/api/study/tracks/[id]/route.ts`; `src/app/api/study/assignments/route.ts`; `src/app/api/study/assignments/[id]/route.ts`; `src/app/api/study/assignments/[id]/problems/route.ts`; `src/app/api/study/assignment-problems/[id]/route.ts`; `src/app/api/study/progress/route.ts` |
| Authorization / DB side-effect checks (tested scope) | `docs/A2OJ_PHASE15_SECURITY_REGRESSION_FINAL.md`, `docs/A2OJ_PHASE15_TEACHER_PROGRESS_POLICY.md` |
| TypeScript | `npx tsc --noEmit` PASS (Stage 5 record) |
| Prisma validation | `npx prisma validate --schema prisma/schema.prisma` PASS (Stage 5 record) |
| Judge pipeline unchanged | No judge pipeline/queue/sandbox/grading/verdict/execution-flow files changed in Stage 4/5 fixes |
| Production DB not accessed/written | All Stage 4/5 tests used explicit isolated temp SQLite DBs on `D:`; no production DB connection |

## 4. Remaining blockers

### Blocker 1 — Human Browser E2E (BLOCKED)
Missing human-confirmed evidence:
- Login form submit by real human interaction (teacher + student).
- Progress toggle by real human click.
- Reload persistence after real click in same flow.

Reference: `docs/A2OJ_PHASE15_STAGE5_1_HUMAN_E2E_GUIDE.md`, `docs/A2OJ_PHASE15_STAGE5_1_BROWSER_EVIDENCE.md`.

### Blocker 2 — PostgreSQL Migration Dry-run (BLOCKED)
Missing:
- Confirmed non-production PostgreSQL environment.
- Explicit approval to connect/run dry-run/reset test data.
- Dry-run command/log/result evidence.

Reference: `docs/A2OJ_PHASE15_STAGE5_1_POSTGRES_DRY_RUN.md`, `docs/A2OJ_PHASE15_POSTGRES_MIGRATION_READINESS.md`.

### Blocker 3 — Independent QA (UNAVAILABLE)
Missing:
- Separate independent reviewer verdict (not same-session).
- Independent report covering Security, Authorization, Migration, Browser E2E evidence.

Reference: `docs/A2OJ_PHASE15_STAGE5_1_INDEPENDENT_REVIEW.md`, `docs/A2OJ_PHASE15_INDEPENDENT_QA.md`.

## 5. Human E2E handoff (A)

### Who performs
- Project Lead assigns a human tester (or performs personally). AI does not perform human clicks.

### Environment needed
- Local workspace: `D:\a2clttoj` (preserve dirty working tree).
- Isolated temp SQLite DB under `D:\a2clttoj\tmp\` (commands in guide). No production DB.
- Local browser (Chrome/Edge/Firefox) + local app on `http://localhost:3199`.
- Disposable local test accounts created by seed script in temp DB only.

### Steps (per guide)
1. Prepare temp DB + seed + start app using `docs/A2OJ_PHASE15_STAGE5_1_HUMAN_E2E_GUIDE.md`.
2. Test 1: Teacher real login (manual typing + real click/Enter) => redirected/session valid.
3. Test 2: Teacher opens `/study/manage` and track/report in allowed scope.
4. Test 3: Student real login; open `/study/track-s51`; confirm no manage/report; direct `/study/manage` denied.
5. Test 4: Student real click `Đánh dấu xong` => UI changes; reload => state persists; optional temp-DB/read-only check.

### Evidence to save
- Tester name/role, timestamp, browser version, URL.
- Screenshots: after login, manage page, track/report, denied manage, before click, after click, after reload.
- Network/log note showing POST `/api/study/progress` 200 on real click (if available).
- Any console/server errors and reproduction steps if failing.

### PASS conditions
- Human login E2E: PASS only when real human submit succeeds for required account(s) and session/redirect is observed.
- Progress toggle: PASS only when real human click changes UI and triggers expected mutation.
- Reload persistence: PASS only when post-click state remains after browser reload in same flow.
- Any JS dispatch/API-call substitution = NOT PASS for real-click criteria.

Do not share real passwords or production credentials in chat.

## 6. PostgreSQL approval handoff (B)

Project Lead must explicitly confirm before any connection/migration:
- Non-production PostgreSQL environment/URL (provided through approved secure channel, not by asking AI to read `.env`).
- Database contains no production data.
- Permission to run migration dry-run.
- Permission to reset test data if needed.
- Backup/snapshot availability and rollback expectation (restore snapshot preferred).

Until all confirmed: **BLOCKED**. No `.env` read, no DB connection, no migration.

## 7. Independent QA handoff (C)

### Reviewer requirements
- Read-only access to source and reports; no code edits during audit.
- Must issue own verdict (PASS/FAIL/BLOCKED) with evidence.

### Audit scope
- Security: same-origin guard coverage on all study mutations; rejected requests have no DB side effects.
- Authorization: role/ownership/IDOR/cross-user progress/report scope.
- Migration: additive schema review, FK/cascade/index/nullability/backward-compat, dry-run evidence when available.
- Browser E2E evidence: real human click/submit only; no JS dispatch/API substitution.

### Deliverable
- Save independent report as a separate doc (recommended: `docs/A2OJ_PHASE15_STAGE5_2_INDEPENDENT_REVIEW.md` or reviewer-chosen path) with verdict and evidence references.

## 8. Release blocker matrix

| Blocker | Trạng thái | Người cần hành động | Điều kiện đóng |
|---|---|---|---|
| Human login E2E | BLOCKED | Project Lead / Tester | Có bằng chứng login thật (manual submit) cho flow yêu cầu |
| Progress toggle | BLOCKED | Tester | Click thật + UI đổi trạng thái + reload persistence có bằng chứng |
| PostgreSQL dry-run | BLOCKED | Project Lead / DB owner | Approval + non-prod env + migration dry-run log/result/rollback note |
| Independent QA | UNAVAILABLE | Project Lead / Reviewer | Báo cáo độc lập với verdict riêng |

## 9. Process after approvals/evidence received
1. Receive human E2E evidence and record in Stage 5.1 browser evidence/final acceptance.
2. Receive explicit Postgres approval + non-prod target details; run dry-run only on approved non-prod; record logs/results.
3. Receive independent reviewer report.
4. Re-evaluate release criteria. If any P0/security/required evidence fails or is missing, remain NOT READY.
5. Only after all required blockers closed and evidenced: Project Lead may request next release decision step (not Stage 6 feature work).

## 10. Release criteria (all required for READY)
- Human login E2E PASS with real interaction evidence.
- Real progress toggle click PASS.
- Reload persistence PASS in same flow.
- PostgreSQL dry-run PASS on approved non-prod (or explicitly accepted alternative with approval).
- Independent QA verdict received with no unresolved severe blocker.
- Security regression has no P0 regression.
- Judge unchanged.
- No production DB impact.

## 11. Absolutely do not do
- Do not mark PASS without evidence.
- Do not modify production code as part of this handoff.
- Do not add features or start Stage 6.
- Do not run migrations or connect any DB.
- Do not read `.env` to find DB credentials.
- Do not access/write production DB.
- Do not modify judge pipeline/queue/sandbox/grading/verdict/execution flow.
- Do not reset/checkout/stash/commit/push.
- Do not overwrite dirty working tree changes.
- Do not claim release-ready.

## Release recommendation
**NOT READY**. Waiting for Project Lead decisions and required evidence.
