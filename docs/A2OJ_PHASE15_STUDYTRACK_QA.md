# A2OJ Phase 15 - StudyTrack QA (Branch B)

## Status
**PARTIAL (code+typecheck+isolated DB smoke PASS; HTTP/browser E2E NOT RUN)**

## Scope implemented
- Study track list page: `/study`
- Study track detail page: `/study/[slug]` (assignments, problems, contest link, student progress, teacher report)
- Management page: `/study/manage` (create track/assignment, attach problem, publish/delete)
- APIs: tracks CRUD, assignments CRUD, assignment problem add/remove, progress toggle.
- Client components: `StudyManager`, `StudyProgressToggle`.

## Checks
- `npx prisma validate`: PASS
- `npx prisma generate`: PASS
- `npx tsc --noEmit`: PASS
- Isolated Prisma smoke: PASS (see Migration QA)

## Functional evidence (data layer)
- Create track/assignment/problem link: PASS (smoke script).
- Attach existing problem: PASS.
- Contest linked to assignment: PASS.
- Student completion auto-detected from AC submission: PASS.
- Manual completion record: PASS.
- Progress report aggregate: PASS.
- Cascade delete integrity: PASS.

## Not tested / blocked
- Browser E2E for /study, /study/manage, /study/[slug]: NOT RUN.
- HTTP API auth tests (401/403/200) via running server: NOT RUN (would require temp server + careful env isolation; time-limited after env-safety concern).
- Teacher-role UI flow: NOT RUN.
- Student-role "cannot edit" UI/API negative test in browser: NOT RUN (server-side checks exist in code).
- Responsive QA: NOT RUN.
- Real judge regression: NOT RUN (no judge code touched).

## Security notes (code review)
- All mutating study APIs require `getCurrentUser()` and `canManageContests()` (teacher/admin) except progress toggle which requires login and only self unless teacher/admin.
- Track/assignment mutations check ownership or ADMIN.
- No secrets exposed.

## Known issues / gaps
- No pagination for tracks/assignments/report.
- Progress report shows up to 200 students.
- No weekly calendar/reminder notifications.
- No class/cohort scoping; teacher can see all students in report (role STUDENT).
- No dedicated "weekly assignment" student dashboard beyond track detail.
