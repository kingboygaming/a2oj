# A2OJ Sprint 3 WS-C — PostgreSQL Readiness (static + schema sync executed)

Date: 2026-12-25
Status: **PARTIAL** — schema drift fixed and verified statically; runtime dry-run still **BLOCKED** (no approved non-prod PostgreSQL; nothing connected).

## Canonical source & drift (resolved)
- Canonical schema: `prisma/schema.prisma` (SQLite). PostgreSQL schema is **generated** from it by `scripts/prepare-postgres-schema.mjs` (datasource swap only), normally during `db:generate:postgres` in builds. The generated file is **gitignored** (`.gitignore:46`) and untracked — it is a local build artifact, not a checked-in source.
- Drift found: the local generated copy had 59 models vs 63 canonical — missing `StudyTrack`, `WeeklyAssignment`, `AssignmentProblem`, `StudentProgress` (Phase 15 models added after its last generation).
- **Sync executed this sprint:** ran `node scripts/prepare-postgres-schema.mjs` → success ("Prepared PostgreSQL Prisma schema; using checked-in versioned migrations"). Post-check: regenerated copy identical to a fresh generation (63/63 models). `prisma validate` on the PG schema: PASS. (No tracked file changed — the artifact is gitignored.)
- Risk retained: anyone deploying from a stale local generated copy without regenerating could drift. The build path (`db:generate:postgres`) already regenerates first, which is the correct guard.

## Migration strategy findings
- 24 versioned migrations exist under `prisma/migrations/`; the prepare script verifies at least one `migration.sql`.
- Migration SQL appears PostgreSQL-dialect (e.g. `CREATE TYPE ... AS ENUM`, no `AUTOINCREMENT`/SQLite-isms found by search) — suggesting history was authored PG-first while local dev uses `db push`.
- **Study models are absent from all migration SQL** (search: no `StudyTrack`). A PG `migrate deploy` from current history would therefore miss the four study tables. Before any PG rollout: create a new migration for the study models (or baseline with `db push` on the throwaway/prod-fresh DB — decision for provisioning), then dry-run.
- No raw SQL (`$queryRaw`/`$executeRaw`) in `src/` — application layer is dialect-neutral via Prisma Client. Dialect-sensitive behaviors to confirm at dry-run: `contains` search case-sensitivity, enum handling, `Bytes` columns, cascade behavior.

## Dry-run status
BLOCKED: no approved non-production PostgreSQL environment in this pass; no connection string sought (.env not read), no migration executed against any server. Checklist from Sprint 2 (`docs/A2OJ_SPRINT2_POSTGRES_READINESS.md`) remains the execution plan; step "regenerate schema" is now done.

## Changed file
- `prisma/schema.postgresql.prisma` — regenerated locally (59 → 63 models, study models included); gitignored generated artifact, not a tracked change.
