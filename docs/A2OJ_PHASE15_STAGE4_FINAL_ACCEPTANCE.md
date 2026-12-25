# A2OJ Phase 15 Stage 4 - Final Acceptance

## Status
**PARTIAL (P0 security fixes verified by HTTP regression; browser manual E2E incomplete; Postgres blocked)**

## Objective
Security remediation and access-policy hardening after Stage 3. No new features (no cohort system, no notifications). No judge changes.

## Delivered

### P0 - CSRF / Same-origin remediation
- Added `src/lib/same-origin.ts`.
- Enforced same-origin guard on all study mutation routes:
  - `src/app/api/study/tracks/route.ts`
  - `src/app/api/study/tracks/[id]/route.ts`
  - `src/app/api/study/assignments/route.ts`
  - `src/app/api/study/assignments/[id]/route.ts`
  - `src/app/api/study/assignments/[id]/problems/route.ts`
  - `src/app/api/study/assignment-problems/[id]/route.ts`
  - `src/app/api/study/progress/route.ts`
- Evidence: missing/cross-origin mutations rejected (403) and DB unchanged; valid same-origin mutations succeeded. (`docs/A2OJ_PHASE15_CSRF_REMEDIATION.md`)

### P0 - Teacher progress authorization policy
- Audited: no class/cohort scope in schema; assignment/track have creator but no student-scope relation.
- Policy enforced: only self can mutate own progress (student/teacher/admin same for this endpoint). Prevents arbitrary cross-user progress mutation/impersonation.
- Report scope tightened: study track progress report visible only to ADMIN or track creator (not any teacher). (`src/app/api/study/progress/route.ts`, `src/app/study/[slug]/page.tsx`, `docs/A2OJ_PHASE15_TEACHER_PROGRESS_POLICY.md`)

### P0 - Security regression
- 18/18 PASS on isolated temp DB HTTP tests (`docs/A2OJ_PHASE15_SECURITY_REGRESSION.md`).

### P1 - Browser E2E
- PARTIAL. Real browser used; API-backed session/progress confirmed; form submit and real toggle click not fully confirmed due automation limitation. (`docs/A2OJ_PHASE15_MANUAL_BROWSER_E2E.md`)

### P1 - PostgreSQL migration
- BLOCKED. No non-prod Postgres env/credentials/approval used. Static review remains in `docs/A2OJ_PHASE15_POSTGRES_MIGRATION_REVIEW.md`.

## Verification
- `npx tsc --noEmit`: PASS
- `npx prisma validate --schema prisma/schema.prisma`: PASS
- Security HTTP regression (temp DB): 18 PASS / 0 FAIL

## Release readiness
**NOT RELEASE-READY** (but P0 security gaps addressed in code).

Remaining before release-ready:
1. Manual human browser confirmation of login form + progress toggle click.
2. Product decision for class/cohort scope if teacher must view/mutate student progress beyond self/owner-admin report.
3. Postgres migration dry-run on approved non-prod environment.
4. Independent QA pass.

## Safety / constraints
- No production DB touched.
- No judge pipeline touched.
- Dirty working tree preserved.
- Stage 4 temp files cleaned.
