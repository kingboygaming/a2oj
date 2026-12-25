# A2OJ Phase 15 Stage 5 - Final Acceptance

## Status
**NOT READY FOR RELEASE** (P0 security targeted PASS; browser E2E/Pg/independent QA remain PARTIAL/BLOCKED)

## Scope
Release-readiness verification and final hardening only. No new features. No judge changes.

## Baseline
- Read Stage 2-4 reports and current code.
- Dirty working tree preserved.

## Results

| Hạng mục | Verdict | Evidence |
|---|---|---|
| TypeScript | PASS | `npx tsc --noEmit` |
| Prisma validation | PASS | `npx prisma validate --schema prisma/schema.prisma` |
| Security regression | PASS (targeted) | `docs/A2OJ_PHASE15_SECURITY_REGRESSION_FINAL.md` (18/18) |
| Same-origin | PASS (study mutations) | `src/lib/same-origin.ts` + 7 study mutation routes; 403 + no DB side effects |
| Authorization / IDOR | PASS (targeted cases) | self-only progress; no cross-user mutation; student/creator report scope |
| DB side effects on rejected requests | PASS | verified by DB counts/content |
| Browser login form real submit | PARTIAL | real click attempted; no redirect; automation/input-state limitation suspected |
| Progress toggle real click + reload persistence | PARTIAL | button visible; physical click did not trigger handler; JS/API persistence previously confirmed |
| PostgreSQL dry-run | BLOCKED | no non-prod env/approval; static readiness only |
| Independent QA | BLOCKED/UNAVAILABLE | same-session review only |
| Judge | PASS (no impact) | no judge files changed |
| Working tree | PASS | dirty changes preserved |

## Files changed in Stage 4/5 (relevant)
- `src/lib/same-origin.ts`
- `src/app/api/study/tracks/route.ts`
- `src/app/api/study/tracks/[id]/route.ts`
- `src/app/api/study/assignments/route.ts`
- `src/app/api/study/assignments/[id]/route.ts`
- `src/app/api/study/assignments/[id]/problems/route.ts`
- `src/app/api/study/assignment-problems/[id]/route.ts`
- `src/app/api/study/progress/route.ts`
- `src/app/study/[slug]/page.tsx`
- Phase 15 docs/artifacts

## Blockers (must resolve before release-ready)
1. Human/manual browser E2E: login form submit + progress toggle real click + reload persistence.
2. Non-prod Postgres migration dry-run + approval.
3. Independent QA by separate reviewer/agent.

## Non-blocking follow-ups
- Class/cohort scope decision if teacher needs to manage student progress beyond self/owner-admin report.
- Rate limiting on mutations.

## Release recommendation
**NOT READY**.

## Temporary artifacts
Stage 5 temp DB/scripts/logs cleaned (`tmp/phase15-stage5*`).
