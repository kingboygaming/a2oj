# A2OJ Phase 15 - Contest Dashboard QA (Branch A)

## Status
**PARTIAL PASS (runtime smoke + browser evidence; no independent subagent QA)**

## Scope
- Teacher/Admin contest operations dashboard.
- Real-data overview counts.
- Search/filter/mine-only.
- Quick management links with permission checks.

## Changes
- `src/app/contests/manage/page.tsx` (new): dashboard for `canManageContests` (ADMIN/TEACHER). Shows total/ongoing/upcoming/ended/registrations counts, contest table with status, schedule, problems/registrations/submissions counts, author, and actions (View, Leaderboard, Edit when author/admin).
- `src/app/contests/page.tsx`: added "Bảng điều hành" link for managers.
- No schema changes. No admin-only delete/export actions exposed to teachers. No judge/submission/grading code changes.

## Checks
- `npx tsc --noEmit`: PASS.

## Runtime smoke (temp local DB only)
- Temp DB: `tmp/phase15-branchA.db` seeded with admin+teacher users and 3 contests.
- Login as admin (`POST /api/auth/login 200`) then `GET /contests/manage 200`.

## Browser evidence
- Desktop dashboard: `artifacts/phase15/contests-manage-desktop.png`

## What was verified
- Page requires canManageContests (unauthenticated/unauthorized gets access message).
- Real contest data renders (counts, statuses, registrations/submissions counts).
- Filters/search/mine-only query params supported.
- Edit link shown only when admin or contest author.

## Not tested / gaps
- No independent subagent QA.
- No teacher-role browser login test (admin login verified; teacher permission logic code-reviewed only).
- No create/edit action end-to-end from dashboard beyond link presence.
- No mobile screenshot for dashboard.

## Security/permission notes
- Server-side role check via `getCurrentUser()` + `canManageContests()`.
- No admin delete/export endpoints exposed on this page.
