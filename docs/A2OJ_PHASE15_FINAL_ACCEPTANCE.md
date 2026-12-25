# A2OJ Phase 15 - Final Acceptance

## Status
**PARTIAL (Branch A implemented + browser smoke; Branch B/C implemented as minimal vertical slice + isolated DB smoke; no independent subagent QA; judge untouched)**

## What was implemented

### Branch A - Contest Calendar & Operations Dashboard (no schema)
- `/contests`: added search/filter (`q`, status all/ongoing/upcoming/ended/registered), list/calendar toggle, month navigation, calendar grid showing contests by start/end overlap, registered badge/count for logged-in users, direct links to contest detail. Existing featured contest/practice link preserved.
- `/contests/manage`: new teacher/admin operations dashboard (server-side role guard). Shows real counts (ongoing/upcoming/ended/registrations), search/filter/mine-only, contest table with status/schedule/registrations/submissions/author, quick links (view, leaderboard, edit when author/admin). No admin delete/export exposed.

### Branch B - StudyTrack / WeeklyAssignment / Progress (additive schema)
- Additive Prisma models: `StudyTrack`, `WeeklyAssignment`, `AssignmentProblem`, `StudentProgress`.
- APIs: create/update/delete tracks; create/update/delete assignments; attach/remove assignment problems; manual progress toggle.
- UI: `/study` list, `/study/[slug]` detail with assignments/problems/progress/report, `/study/manage` teacher/admin manager.
- Progress model: effective completion = manual progress OR existing AC submission for same user/problem. No submission duplication.

### Branch C - Contest/Study Integration
- `WeeklyAssignment.contestId` optional link to existing Contest.
- Study manager can attach contest to assignment.
- Track detail shows linked contest.
- Contest AC counts naturally via existing AC submissions.

## Files changed (Phase 15)
- `src/app/contests/page.tsx` (modified)
- `src/app/contests/manage/page.tsx` (new)
- `prisma/schema.prisma` (additive models/relations; file was already dirty before Phase 15)
- `src/app/api/study/tracks/route.ts` (new)
- `src/app/api/study/tracks/[id]/route.ts` (new)
- `src/app/api/study/assignments/route.ts` (new)
- `src/app/api/study/assignments/[id]/route.ts` (new)
- `src/app/api/study/assignments/[id]/problems/route.ts` (new)
- `src/app/api/study/assignment-problems/[id]/route.ts` (new)
- `src/app/api/study/progress/route.ts` (new)
- `src/app/study/page.tsx` (new)
- `src/app/study/[slug]/page.tsx` (new)
- `src/app/study/manage/page.tsx` (new)
- `src/components/StudyManager.tsx` (new)
- `src/components/StudyProgressToggle.tsx` (new)
- Reports: `docs/A2OJ_PHASE15_*`

## Tests and results
- `npx prisma validate --schema prisma/schema.prisma`: PASS
- `npx prisma generate --schema prisma/schema.prisma`: PASS
- `npx tsc --noEmit`: PASS
- `prisma db push` on isolated temp SQLite DB: PASS
- Isolated data-model smoke (temp DB, script): PASS
  - `{"track":"lop-10-hk2","contestLinked":true,"studentDone":2,"total":2,"report":[{"username":"student","done":2,"total":2}],"orphans":{"orphanA":0,"orphanP":0,"orphanS":0}}`

## Browser/runtime evidence
- Branch A local dev server (`localhost:3196`, temp DB `tmp/phase15-branchA.db`, `JUDGE_MODE=mock`):
  - `GET /contests 200`
  - `GET /contests?view=calendar 200`
  - `GET /contests?status=upcoming&q=contest 200`
  - `POST /api/auth/login 200` (admin)
  - `GET /contests/manage 200`
- Screenshots:
  - `artifacts/phase15/contests-list-desktop.png`
  - `artifacts/phase15/contests-calendar-desktop.png`
  - `artifacts/phase15/contests-filter-desktop.png`
  - `artifacts/phase15/contests-manage-desktop.png`
  - `artifacts/phase15/contests-calendar-mobile.png` (saved, but server timed out during mobile navigation; recheck needed)

## Known issues / risks
- No independent subagent QA (`improve-agent` unavailable; no separate QA subagent run). QA executed in same session.
- Branch B/C have no browser E2E; only typecheck + Prisma + isolated data smoke.
- Study manager UI is minimal (no edit forms for assignment details beyond publish/delete, no drag reorder).
- Progress report lists up to 200 students and has no class/cohort scoping.
- No notifications/calendar reminders for study assignments.
- Contest detail does not link back to related study tracks.
- A temporary seed attempt earlier used a script that loaded `.env`; verified env DB had no inserted test records (admin/teacher/student/sum-a-b/hk2-contest not found). Final smoke used explicit datasource URL.

## Blockers
- Secure judge execution E2E remains historical blocker (unchanged, not touched).
- No production DB migration performed/verified.
- No independent QA agent.

## Not tested
- Real Postgres migration/deploy.
- Full browser E2E for `/study` flows.
- HTTP API 401/403/200 smoke for study endpoints on running server.
- Mobile responsive QA for study pages.
- Contest registration/submission/leaderboard regression under new code (read-only contest pages unchanged except `/contests` and new `/contests/manage`).
- Dirty-worktree integration with other in-progress modified files.

## Judge system
- **NOT touched.** No changes to judge pipeline, grading, queue, sandbox, or submission verdict logic.
