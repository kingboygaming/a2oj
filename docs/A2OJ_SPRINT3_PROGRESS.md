# A2OJ Sprint 3 — Progress

Date: 2026-12-25
Overall: **PARTIAL** (verification gates advanced; approvals + physical E2E + PG runtime still blocked). Release NOT READY.

## WS-A Security decisions (`docs/A2OJ_SPRINT3_SECURITY_DECISIONS.md`)
- Searched for approval records: **none found**. All three decisions remain **PENDING**: (1) contest-password rate limiting, (2) password rotation for historical hash exposure, (3) admin audit log. Packages refined (exposure clarified as hash-only, not plaintext). Nothing implemented under WS-A.

## WS-B Browser E2E (`docs/A2OJ_SPRINT3_BROWSER_E2E.md`)
- Browser **automation** executed against isolated temp DB: student login click PASS; study toggle click 0/1 → 1/1 PASS; reload persistence PASS (browser + DB row count = 1); contest registration click PASS (DB count = 1).
- Physical human click (P15-BLK-001/002 as specified): **still BLOCKED**. Responsive/calendar/password-flow browser items remain for the human checklist.

## WS-C PostgreSQL (`docs/A2OJ_SPRINT3_POSTGRES_READINESS.md`)
- Canonical schema = `prisma/schema.prisma`; PG schema is generated. Drift (59 vs 63 models, missing study models) **fixed by running the prepare script** — checked-in PG schema now byte-identical to generated, `prisma validate` PASS.
- Migration history (24 SQL files, PG-dialect) lacks study tables → new migration/baseline needed at provisioning. Runtime dry-run BLOCKED (no approved env).

## WS-D Vitest (`docs/A2OJ_SPRINT3_TEST_INFRASTRUCTURE.md`)
- Added `tests/unit/standings-scoring.test.ts`: **13/13 unit PASS** total. HTTP harness unchanged (153 checks baseline). tsc PASS.

## WS-E Coverage & release assessment
- Runtime HTTP coverage: ~34 unique routes with at least one behavioral HTTP test; code-read only for remaining happy paths/external-service flows. No regression in Sprint 3 (no route code changed except regenerated PG schema file).
- Release gates still open: physical-click E2E, PG runtime dry-run, three security decisions, Independent QA (UNAVAILABLE).

## Independent QA
UNAVAILABLE — no independent reviewer ran in Sprint 3; all verification is same-session (labeled as such).
