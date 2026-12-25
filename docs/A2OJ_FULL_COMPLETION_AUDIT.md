# A2OJ Full Completion Audit

## Status
**PARTIAL / DISCOVERY-BASED (code + docs sampled; no full E2E/production verification)**

## Baseline
- Repo: `D:\a2clttoj` (Next.js 16.1.6, React 19, Prisma 6.19, SQLite schema default; Postgres scripts present).
- Dirty working tree preserved (many pre-existing modified/untracked files). No reset/commit/push.
- Docs reviewed: Phase 15 handoff/blocker tracker/stage 5-5.1 reports + existing A2OJ docs.
- Code sampled: `src/app` routes, `prisma/schema.prisma`, API route guards, package scripts.

## Capability inventory (high level)

| Area | Status | Evidence / notes |
|---|---|---|
| Auth (login/register/session) | PARTIAL | Routes/pages exist (`/login`, `/register`, `api/auth/*`); needs full security/E2E review. |
| Contest list/detail/register/password/time gate | PARTIAL | Contest pages/APIs exist; Phase 15 calendar/dashboard added; full regression not complete. |
| Contest operations dashboard | PARTIAL | `/contests/manage` exists (Phase 15). |
| Problem bank / detail / submit | PARTIAL | Routes exist; judge pipeline historically used in real contests; **judge must not be changed**. |
| Submissions / leaderboard / status | PARTIAL | Routes exist; no automated app test suite found. |
| StudyTrack/WeeklyAssignment/StudentProgress | PARTIAL | Implemented Phase 15; P0 same-origin + self-progress policy fixed; E2E/Postgres/independent QA blockers remain. |
| Wiki/Roadmap/Lessons | PARTIAL | Routes exist; not fully audited. |
| Gacha/Market/Battle/Chess/World | NEEDS_REVIEW | Large schema/routes exist; product completeness/quality unknown. |
| Admin/Teacher/Student dashboards | PARTIAL | `/admin`, role-based pages exist; needs role/UX audit. |
| Notifications/announcements | MISSING/NEEDS_REVIEW | No dedicated notification system confirmed. |
| Audit log | MISSING/NEEDS_REVIEW | No clear audit-log model/flow confirmed. |
| Automated tests (app) | MISSING | No app `*.test.*`/`*.spec.*` outside node_modules found. |
| Observability/monitoring | PARTIAL/MISSING | Basic logs exist; no full operational monitoring confirmed. |

## Key gaps / risks

### P0 (correctness/security/release blockers)
- Phase 15 blockers open: human login E2E, real progress toggle click+reload persistence, Postgres non-prod dry-run+approval, independent QA verdict.
- Same-origin/CSRF guard not consistently applied across all mutation APIs (study routes + some contest/lesson/submission routes have checks; many others not confirmed).
- No app automated test suite; regression risk high.
- AuthZ/IDOR coverage unverified across full API surface.
- Production DB access/migration safety unresolved (Postgres target/approval missing).

### P1 (core workflows)
- End-to-end student/teacher/admin workflows not fully verified.
- UI consistency/responsive/a11y not fully audited across all major pages.
- Error/loading/empty/success states inconsistent (needs page-by-page pass).
- StudyTrack teacher scope for student progress is intentionally restricted (no cohort model) — product decision needed.

### P2 (quality/advanced)
- Notifications, audit log, analytics/operational dashboards, performance budgets, visual regression.

## Judge
- **Do not touch judge pipeline/grading/verdict/queue/sandbox/execution.** Regression only if needed.

## Discovery limits
- No full browser E2E, no Postgres non-prod dry-run, no independent QA, no production checks. Findings are partial and evidence-bound.
