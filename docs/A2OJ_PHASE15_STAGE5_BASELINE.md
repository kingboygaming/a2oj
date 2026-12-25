# A2OJ Phase 15 - Stage 5 Baseline

## Date
2026-12-25

## Scope
Stage 5 release-readiness verification only. No new features. No judge changes.

## Inputs read
- docs/A2OJ_PHASE15_STAGE4_FINAL_ACCEPTANCE.md
- docs/A2OJ_PHASE15_SECURITY_REGRESSION.md
- docs/A2OJ_PHASE15_MANUAL_BROWSER_E2E.md
- docs/A2OJ_PHASE15_POSTGRES_MIGRATION_REVIEW.md
- docs/A2OJ_PHASE15_TEACHER_PROGRESS_POLICY.md

## Git state
- Dirty working tree preserved (pre-existing + Phase 15 changes/untracked). No reset/checkout/stash/commit/push.
- Phase 15 code changes observed: `prisma/schema.prisma`, `src/app/contests/page.tsx`, study APIs/pages/components, `src/lib/same-origin.ts`, docs/artifacts.

## Remaining blockers (from Stage 4)
1. Browser E2E PARTIAL: login form submit and real progress-toggle click not confirmed.
2. PostgreSQL migration BLOCKED: no non-prod Postgres env/approval.
3. Independent QA unavailable (no separate agent/subagent).

## Stage 5 plan
- Re-run security regression on isolated temp DB (same-origin, authz, DB side effects).
- Attempt browser E2E with real browser interactions; diagnose login-form automation issue; do not use JS dispatch as PASS for click.
- Produce Postgres migration readiness doc (no prod DB).
- Produce independent-style review notes but label as same-session review (not independent QA).
- Final release decision.
