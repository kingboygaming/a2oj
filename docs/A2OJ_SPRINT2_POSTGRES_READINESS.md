# A2OJ Sprint 2 WS-E — PostgreSQL Non-production Readiness (static review)

Date: 2026-12-25
Status: **PARTIAL (static)** — runtime dry-run **BLOCKED** (no Project-Lead-approved non-production PostgreSQL environment available in this pass; nothing connected, no migration run)

## Findings (static, verified by inspection)
1. **Schema generation model:** `prisma/schema.postgresql.prisma` is *generated* from `prisma/schema.prisma` by `scripts/prepare-postgres-schema.mjs` (datasource swap to `postgresql` + `directUrl`), normally via `npm run db:generate:postgres` in the Vercel build. The **checked-in copy is stale**: 59 models vs 63 — missing Phase 15 study models (`StudyTrack`, `WeeklyAssignment`, `AssignmentProblem`, `StudentProgress`). Not a runtime defect if generation runs first (build does), but a drift hazard if anyone deploys from the checked-in file directly. Recommendation: regenerate and commit, or stop checking in the generated file.
2. **Validation:** `npx prisma validate --schema prisma/schema.postgresql.prisma` PASS.
3. **Migrations:** SQLite history has 24 migration dirs; `prisma/migrations-postgresql/` is effectively empty (lock file only). There is no tested PostgreSQL migration path/baseline — first PG deployment would need `migrate dev` baseline creation or `db push`, decided at provisioning time. `db:migrate:deploy` script exists but has no PG migration history to apply.
4. **Raw SQL:** no `$queryRaw`/`$executeRaw` usage in `src/` — good portability signal; all data access goes through Prisma Client.
5. **Enums/defaults/indexes/FKs:** declared identically in both schemas (single source = SQLite schema). PostgreSQL dialect differences to verify at dry-run: enum type creation, `Bytes` fields (avatar/card images), case-sensitive unique constraints (SQLite `LIKE`/collation vs PG), `contains` search semantics (case sensitivity differs — problem search uses `contains`), timestamp precision.
6. **Compose file exists** (`docker-compose.yml`) for a local PG service reference, but standing one up and running migrations was **not** done (no approval/need asserted this pass; runtime verification remains the blocker).

## Dry-run checklist (execute once a non-prod PG is approved)
1. Provision throwaway PG on D: (compose service or local install), database name e.g. `a2oj_test` — never a production-adjacent instance.
2. `npm run db:generate:postgres` (regenerates schema; review diff — expect study models added).
3. `DATABASE_URL=postgresql://.../a2oj_test npm run db:migrate:deploy` **or** `prisma db push` for throwaway verification; record which path production would use.
4. `prisma validate` both schemas; run app against PG (`next dev` with PG DATABASE_URL, separate port).
5. Smoke: login, problem list/search (check case-insensitive `contains`), contest register, study progress toggle via API, submission create (mock judge mode), standings render.
6. Cascade checks: delete a study track and a contest on PG; verify children removed.
7. Record: migration path used, any SQL errors, search-case behavior differences, timing.
8. Teardown: drop test DB; keep notes only.

## Classification
- Static compatibility review: **PASS with drift finding** (stale generated schema)
- Runtime PG dry-run: **BLOCKED** (environment/approval)
- No `.env` read, no connection attempted, no migration executed in Sprint 2.
