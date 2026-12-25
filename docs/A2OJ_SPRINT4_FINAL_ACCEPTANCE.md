# A2OJ Sprint 4 — Final Acceptance

Date: 2026-12-25
Verdict: **RELEASE NOT READY** (PARTIAL progress; criteria below unmet). Judge/production untouched.

## Gate checklist
| Gate | Status | Evidence |
|---|---|---|
| Security decisions resolved (rate-limit / rotation / audit log) | **PENDING ×3** | `docs/A2OJ_SPRINT4_SECURITY_DECISIONS.md` |
| Browser E2E physical acceptance | **BLOCKED** | Automation PASS ≠ physical; `docs/A2OJ_SPRINT4_HUMAN_E2E.md` |
| PostgreSQL migration verified on suitable env | **BLOCKED** (static migration authored) | `docs/A2OJ_SPRINT4_POSTGRES_MIGRATION.md` |
| Regression PASS (available suites) | PASS | Harness 153/153, Vitest 13/13, tsc, prisma validate ×2 (`docs/A2OJ_SPRINT4_REGRESSION.md`) |
| Independent QA verdict | **UNAVAILABLE** | No independent reviewer ran |

## Changed files (Sprint 4)
- `prisma/migrations/2026-12-25T1200_study_models/migration.sql` (new, static — not applied anywhere)
- Docs: this file + `docs/A2OJ_SPRINT4_PROGRESS.md`, `docs/A2OJ_SPRINT4_HUMAN_E2E.md`, `docs/A2OJ_SPRINT4_POSTGRES_MIGRATION.md`, `docs/A2OJ_SPRINT4_SECURITY_DECISIONS.md`, `docs/A2OJ_SPRINT4_REGRESSION.md`; updated full-completion progress/security/QA/matrix/release-readiness.
- No application route code changed in Sprint 4.

## Exact Project Lead actions to unblock
1. Decide the 3 WS-B security items (approve thresholds/IP-trust/store for rate-limit; rotation scope; audit-log retention/access).
2. Name a human E2E operator and provide/approve a non-prod environment with seeded accounts; execute the Sprint 2 checklist with screenshots (physical clicks + responsive viewports).
3. Approve a non-production PostgreSQL instance; run the dry-run checklist (apply 25 migrations incl. new study migration, smoke flows, cascade checks).
4. Commission Independent QA review of Sprint 1–4 evidence.
Until 1–4 land, release remains NOT READY regardless of green local suites.
