# A2OJ Phase 15 Stage 4 - Teacher Progress Authorization Policy

## Status
**PASS (policy chosen + enforced + tested)**

## Audit
- No class/cohort/student-group entity exists in schema.
- `StudyTrack` has `createdById`; `WeeklyAssignment` has `createdById`; no ownership/scope relation to students.
- Before Stage 4, `/api/study/progress` allowed teacher/admin to mark progress for any `userId` (role check only).
- Before Stage 4, track detail report loaded all `STUDENT` users (up to 200) for any `canManageContests` user.

## Policy chosen (minimal, provable)
- **STUDENT:** can view own progress; can create/update/delete own manual progress only for valid assignment problems. Cannot set/mutate another `userId`.
- **TEACHER:** cannot mutate other students' progress (no cohort scope to prove authority). Can manage own tracks/assignments as before.
- **ADMIN:** same as teacher for this endpoint in Stage 4 (self only). Admin can still manage tracks/assignments per existing policy.
- **Report visibility:** only ADMIN or the track creator (`track.createdById`) can view aggregate student progress report. Other teachers/managers do not see global student report.

## Rationale
- No class/cohort scope exists; cannot prove a teacher owns/manages a specific student.
- Avoids IDOR/mass unauthorized mutation.
- Keeps existing self-toggle UI working.
- Minimal change; no data model change.

## Code changes
- `src/app/api/study/progress/route.ts`: reject when `targetUserId !== user.id` with 403.
- `src/app/study/[slug]/page.tsx`: report data/query gated by `canViewReport = ADMIN or track creator`.

## Evidence
- Student self progress (same-origin): 200. PASS.
- Student marking other userId: 403. PASS.
- Teacher marking other userId: 403. PASS.
- Admin marking other userId: 403 under current minimal policy. PASS.
- DB contained only student's own progress row after all attempts. PASS.

## Follow-up (needs product decision)
- If teachers must mark progress for students, introduce class/cohort scope + explicit membership/ownership checks before allowing cross-user mutation.
- Consider separate admin-only repair endpoint with audit log if needed.
