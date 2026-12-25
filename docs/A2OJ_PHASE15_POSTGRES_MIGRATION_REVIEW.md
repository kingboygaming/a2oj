# A2OJ Phase 15 Stage 3 - PostgreSQL Migration Review

## Status
**BLOCKED for live Postgres test / REVIEW PASS (static)**

## Scope
Review additive schema changes for StudyTrack/WeeklyAssignment/AssignmentProblem/StudentProgress.

## Static review
- **Additive only:** new models + new back-relations. No existing column/type/constraint removal or rename.
- **Foreign keys:** all relations use valid refs to existing User/Problem/Contest IDs.
- **Cascade behavior:**
  - StudyTrack deleted -> WeeklyAssignment cascade (intentional). WeeklyAssignment -> AssignmentProblem cascade. AssignmentProblem -> StudentProgress cascade. Track/assignment delete will remove progress (acceptable for teacher-managed content; needs UI warning).
  - User deleted -> cascades study tracks/assignments/progress created/owned (consistent with other user-owned content patterns; verify product intent).
  - Problem/Contest deleted -> AssignmentProblem cascade / WeeklyAssignment.contestId set null (safe).
- **Indexes:** present on published/createdAt, trackId+startsAt, contestId, problemId, userId+completedAt, plus unique(slug) and unique composites.
- **Nullability/defaults:** sensible defaults (published false, required true, status DONE, source MANUAL). Optional dates/contestId nullable.
- **Data duplication:** progress does not duplicate submissions; manual progress stored separately.

## Postgres-specific risks
- Schema currently declares `provider = "sqlite"` in datasource (project default). Production may use Postgres per comment; migration/deploy path must confirm provider/DATABASE_URL target.
- No migration SQL files generated in this phase; only `prisma db push` tested on SQLite temp DB.
- `DateTime`/timezone behavior differs across SQLite/Postgres; app stores DateTime but display logic is server-local.

## Recommended safe migration path
1. Generate migration SQL in isolated environment (`prisma migrate diff` from current Postgres schema to new schema) after confirming provider target.
2. Run on local Postgres test DB with production-like snapshot (no prod).
3. Verify FK/cascade/index creation and app queries.
4. Back up before deploy; rollback by restoring backup / dropping new tables only if no dependent data required (forward fix preferred).

## Blockers
- No local Postgres test environment/credentials available in this session.
- Production DB not to be touched.

## Not tested
- Real Postgres migration apply.
- Backward/forward rollback drill.
- Performance on large datasets.
