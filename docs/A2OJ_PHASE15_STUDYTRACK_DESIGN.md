# A2OJ Phase 15 - StudyTrack Design (Branch B)

## Status
**IMPLEMENTED (minimal vertical slice) / PARTIAL QA**

## Entities (additive Prisma)
- `StudyTrack`: slug/title/description/audience/published/createdBy. Owns WeeklyAssignments.
- `WeeklyAssignment`: belongs to track; weekNumber/startsAt/endsAt/published; optional `contestId` (Branch C integration); createdBy.
- `AssignmentProblem`: links WeeklyAssignment -> existing Problem (required/note/order). Unique per assignment+problem.
- `StudentProgress`: manual completion record per user+assignmentProblem (source MANUAL). Unique per user+assignmentProblem.

## Progress calculation (no duplication)
- Effective completion = **manual StudentProgress exists** OR **any Submission with verdict=AC exists for same user+problem**.
- This reuses existing Submission data (no duplicate submission storage).
- Contest AC counts automatically because contest submissions are normal AC submissions.
- No submission is auto-converted into "task completed" except the AC condition above (explicit rule).

## Permissions
- Manage (create/update/delete track/assignment/problem link): ADMIN or TEACHER (`canManageContests`), and author/admin for mutation on specific records.
- Student: view published tracks/assignments, toggle own manual progress only.
- Teacher/Admin: view progress report (aggregate).

## Migration safety
- Additive models/relations only; no existing columns removed/renamed.
- Prisma validate PASS.
- `prisma db push` PASS on isolated temp SQLite DB (`tmp/phase15-migrate-test.db`, then deleted).
- No migration applied to production/.env DB.

## Files
- `prisma/schema.prisma` (additive models + back-relations)
- `src/app/api/study/tracks/route.ts`
- `src/app/api/study/tracks/[id]/route.ts`
- `src/app/api/study/assignments/route.ts`
- `src/app/api/study/assignments/[id]/route.ts`
- `src/app/api/study/assignments/[id]/problems/route.ts`
- `src/app/api/study/assignment-problems/[id]/route.ts`
- `src/app/api/study/progress/route.ts`
- `src/app/study/page.tsx`
- `src/app/study/[slug]/page.tsx`
- `src/app/study/manage/page.tsx`
- `src/components/StudyManager.tsx`
- `src/components/StudyProgressToggle.tsx`
