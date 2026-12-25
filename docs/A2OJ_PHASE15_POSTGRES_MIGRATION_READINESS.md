# A2OJ Phase 15 Stage 5 - PostgreSQL Migration Readiness

## Status
**BLOCKED (no non-prod Postgres env/approval). Static readiness review only.**

## Additive Phase 15 schema changes
- New models: `StudyTrack`, `WeeklyAssignment`, `AssignmentProblem`, `StudentProgress`.
- New relations/back-relations on existing models: User (studyTracksCreated, weeklyAssignmentsCreated, studyProgress), Problem (assignmentProblems), Contest (weeklyAssignments).
- No existing column/type/constraint removal or rename.

## Migration safety review
- Additive only; backward compatible.
- FKs reference existing User/Problem/Contest.
- Cascades: Track->Assignments->AssignmentProblems->StudentProgress cascade; User delete cascades owned study records; Contest delete sets WeeklyAssignment.contestId null.
- Indexes/uniques present for expected lookups.
- SQLite `prisma db push` validated.

## Risks
- Project datasource currently configured as `sqlite` in `prisma/schema.prisma` (comment notes Postgres for prod). Provider/URL must be confirmed before Postgres migration.
- No generated SQL migration artifact for Postgres in this phase.
- Need non-prod Postgres dry-run for type/cascade/index behavior.

## Rollback/forward plan (document only)
1. Backup DB before apply.
2. Apply additive migration on non-prod first.
3. Verify app CRUD + cascade.
4. If failure: stop deploy; restore backup (preferred) or drop only new tables if no data dependency.
5. Do not run on production without explicit approval.

## Blocker
No approved non-prod PostgreSQL connection available. Did not connect to `.env` DB/prod.
