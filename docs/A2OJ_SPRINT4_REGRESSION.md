# A2OJ Sprint 4 WS-D — Regression Results (final full run)

Date: 2026-12-25
Counts are reported per suite, not summed (suites overlap in intent but measure different layers).

| Suite | Command | Result | Evidence type |
|---|---|---|---|
| HTTP harness | `node scripts/sprint1-security-regression.mjs` (isolated temp DB, Next dev :3199) | **153 PASS / 0 FAIL** | Runtime HTTP + DB side-effect checks |
| Vitest unit | `npx vitest run` | **13 PASS / 0 FAIL** (2 files) | Runtime unit |
| TypeScript | `npx tsc --noEmit` | PASS | Static |
| Prisma validate (SQLite) | `npx prisma validate --schema prisma/schema.prisma` | PASS | Static |
| Prisma validate (PostgreSQL) | `npx prisma validate --schema prisma/schema.postgresql.prisma` | PASS | Static |
| Browser automation | login, study toggle+reload, contest register, password wrong/correct, calendar+month nav | PASS (automation) | Automation click + DB verify |
| Physical human E2E | — | BLOCKED | No operator |
| PostgreSQL runtime | — | BLOCKED | No approved env; migration static only |

Stability note: harness/seed idempotency fixes from earlier sprints held; one seed-side Prisma `createMany` error in the Sprint 4 *browser* seed (not the harness) was observed and recorded — harness itself passed clean.
No tests were deleted or weakened in Sprint 4.
