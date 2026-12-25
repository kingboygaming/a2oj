# A2OJ Phase 15 Stage 3 - Final Acceptance

## Status
**PARTIAL / NOT RELEASE-READY**

## Objective
Verification, hardening, and release-readiness assessment for Stage 2 (contest calendar/dashboard + StudyTrack/WeeklyAssignment/StudentProgress + contest-study integration). No new product features added.

## Results by workstream

| Workstream | Status | Evidence |
|---|---|---|
| A. Study API HTTP verification | PARTIAL PASS | `docs/A2OJ_PHASE15_STUDY_API_HTTP_QA.md` |
| B. Study browser E2E | PARTIAL PASS | `docs/A2OJ_PHASE15_STUDY_BROWSER_E2E.md` |
| C. Authorization & security | PARTIAL PASS | `docs/A2OJ_PHASE15_AUTHORIZATION_SECURITY.md` |
| D. Contest calendar responsive/timezone | PARTIAL PASS | `docs/A2OJ_PHASE15_CONTEST_CALENDAR_RECHECK.md` |
| E. PostgreSQL migration strategy review | BLOCKED (live test) / static review PASS | `docs/A2OJ_PHASE15_POSTGRES_MIGRATION_REVIEW.md` |
| F. Integration regression & Independent QA | PARTIAL | this report; no independent subagent QA |

## Verified (real evidence)
- Prisma validate: PASS.
- `npx tsc --noEmit`: PASS.
- Prisma generate: PASS (Stage 2).
- Isolated SQLite db push: PASS.
- Study mutation API auth/role/ownership/IDOR checks: PASS on real HTTP server + temp DB (401/403/200 as expected).
- Student cannot create/edit others' track, cannot mark other user's progress: PASS.
- Duplicate problem attach rejected (409): PASS.
- Progress DB side effects/cascade delete: PASS.
- Study pages render real data in browser (teacher manage/list/detail, student detail): PASS.
- Student does not see manage/report UI: PASS.
- Progress persistence after reload: PASS (API+render). Browser-click automation was inconclusive but JS dispatch/HTTP confirmed handler works.
- Contest calendar desktop/mobile renders; month-boundary contest appears in April/May views: PASS.
- No judge pipeline/grading code touched: PASS (code diff scope).

## Bugs / risks found
1. **Medium:** Study mutation APIs lack same-origin/CSRF guard (existing contest/submission routes were hardened earlier).
2. **Medium (policy):** Teacher/admin can mark progress for any `userId` via API (role-gated but not class-scoped).
3. **Low/Medium:** No rate limiting on study mutations.
4. **Low:** `/study/manage` and unauthorized manage paths return Next 404 fallback with HTTP 200 in streaming render (no data leak, but status semantics imperfect).
5. **Low:** Progress report loads up to 200 students globally (no class scope).
6. **Low:** Browser E2E found login form submit via agent-browser click unreliable; endpoint works. Needs manual/real-user confirmation.

## Blockers
- No local Postgres test env/credentials; cannot verify Postgres migration.
- No independent QA subagent.
- No production migration approval/execution.

## Not tested
- Real Postgres migration/rollback.
- Full browser E2E with real manual clicks across all forms.
- Mobile study page screenshots/E2E.
- Contest registration/submission/leaderboard deep regression.
- CSRF exploit proof-of-concept.
- Load/perf.

## Release readiness decision
**NOT PRODUCTION READY.**

Ready for: continued staging/local verification and small hardening fixes (same-origin checks, scope decision).
Not ready for: production migration/deploy, claiming full acceptance, or unsupervised class rollout.

## Required next actions (priority)
1. Add same-origin guard to study POST/PATCH/DELETE routes (P0 hardening).
2. Decide/enforce class-scope for teacher progress marking/report (P0 policy).
3. Run manual browser E2E for login form + progress toggle on real browser (P0 confidence).
4. Run Postgres migration dry-run on isolated non-prod Postgres (P1).
5. Re-run Stage 3 acceptance after fixes.

## Safety statement
- No production DB touched.
- No judge pipeline changed.
- Temp Stage 3 DB/scripts/logs cleaned after verification.
- Dirty working tree preserved.
