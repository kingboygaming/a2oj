# A2OJ Phase 15 Stage 3 - Authorization & Security Review

## Status
**PARTIAL PASS** (code review + real HTTP evidence for key cases)

## Scope reviewed
- `src/app/api/study/tracks/route.ts`
- `src/app/api/study/tracks/[id]/route.ts`
- `src/app/api/study/assignments/route.ts`
- `src/app/api/study/assignments/[id]/route.ts`
- `src/app/api/study/assignments/[id]/problems/route.ts`
- `src/app/api/study/assignment-problems/[id]/route.ts`
- `src/app/api/study/progress/route.ts`
- `src/app/study/manage/page.tsx`
- `src/app/study/[slug]/page.tsx`
- `src/lib/auth.ts` (session/canManageContests)

## Findings

### Confirmed OK
- **Auth on mutations:** all study mutation routes require `getCurrentUser()`; teacher/admin required for management routes. Evidence: unauth POST/PATCH/DELETE => 401/403.
- **Role check:** student cannot create track (403). `canManageContests` returns only TEACHER/ADMIN (unit-checked via tsx: STUDENT false).
- **Ownership:** teacher2 cannot PATCH another teacher's track (403). Admin can PATCH (200). Assignment/problem mutations check author/admin/track owner.
- **IDOR/cross-user progress:** student cannot mark another user's progress (`userId` override rejected, 403). DB side effect confirmed: only student row created.
- **Manage page access:** `/study/manage` calls `notFound()` when unauth/unauthorized. Controlled fetch as student showed Next 404 fallback body, no manager content.
- **Student report leakage:** track detail renders teacher report only when `canManage` is true. Student browser view showed no report/manage link.
- **Input validation:** required fields checked (title/trackId/problemId/assignmentProblemId). Duplicate assignment-problem rejected (409). Contest existence validated before linking.
- **Cascade integrity:** deleting assignment problem cascaded progress rows (DB verified 0 orphans).

### Risks / gaps
- **No CSRF/same-origin check on new study mutation routes.** Existing codebase has same-origin checks on some routes (Phase 11 hardened submissions/contests), but study routes do not. Risk: browser-based CSRF if session cookie is present (SameSite=lax gives partial mitigation). Severity: medium.
- **No rate limiting** on study mutations. Severity: low/medium.
- **No pagination/limit** on track/assignment fetch in manage page (can grow). Severity: low.
- **Mass assignment:** PATCH uses explicit field picks (good), not raw object spread.
- **Progress toggle allows teacher/admin to mark other users (`userId`)** by design in code path; no scope check beyond role. Could allow marking any student in system. Severity: medium (policy decision needed).
- **Public track detail exposes all STUDENT users in report only for managers** (ok) but report query loads up to 200 students with submissions/progress; potential data/ perf leak boundary should be class-scoped. Severity: low/medium.
- **No audit log** for study mutations.

## Bugs fixed in Stage 3
- None. No product code fix applied (issues found are policy/limitation-level; CSRF/rate-limit/scope need design decision).

## Required decisions
1. Add same-origin/CSRF guard to study mutation APIs (recommended, low-risk).
2. Decide whether teacher may mark progress for any student or only scoped students.
3. Decide class/cohort scope for progress report.
