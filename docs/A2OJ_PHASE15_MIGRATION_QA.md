# A2OJ Phase 15 - Migration QA (Branch B)

## Status
**PARTIAL PASS (isolated temp DB) / NOT RUN on production**

## Schema changes
- Added: StudyTrack, WeeklyAssignment, AssignmentProblem, StudentProgress.
- Added additive back-relations: User.studyTracksCreated/weeklyAssignmentsCreated/studyProgress, Problem.assignmentProblems, Contest.weeklyAssignments.
- No existing fields removed/renamed.

## Checks
- `npx prisma validate --schema prisma/schema.prisma`: PASS.
- `npx prisma generate --schema prisma/schema.prisma`: PASS.
- `npx tsc --noEmit`: PASS after code added.
- `npx prisma db push --schema prisma/schema.prisma --skip-generate --accept-data-loss` with `DATABASE_URL=file:./tmp/phase15-migrate-test.db`: PASS (schema in sync).

## Data-model smoke (isolated temp DB)
Script: `tmp/phase15-smoke-b.js` (deleted after run) against `tmp/phase15-smoke-b4.db` (deleted).
Result:
```json
{"track":"lop-10-hk2","contestLinked":true,"studentDone":2,"total":2,"report":[{"username":"student","done":2,"total":2}],"orphans":{"orphanA":0,"orphanP":0,"orphanS":0}}
```
Verified:
- Track/assignment/problem creation.
- Contest link stored.
- Progress computed from AC submission + manual mark (no duplicate).
- Teacher-style report aggregation.
- Cascade delete leaves no orphan assignments/problems/progress.

## Safety notes
- No migration applied to production.
- No destructive migration.
- A temporary seed attempt earlier used a script that loaded .env; verified env DB had no inserted test records (admin/teacher/student/sum-a-b/hk2-contest not found). No cleanup needed.

## Not tested
- Real Postgres migration.
- Prisma migrate deploy workflow.
- Backup/restore drill.
