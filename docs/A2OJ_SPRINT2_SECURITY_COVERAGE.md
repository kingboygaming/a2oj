# A2OJ Sprint 2 WS-A — Security Coverage Completion

Date: 2026-12-25
Status: **PARTIAL → substantially complete for prioritized routes** (runtime HTTP evidence added for wiki/news/lessons/ide/shop/profile-subroutes; happy-path coverage remains partial for some profile flows)

## Method
Harness Section E (real HTTP, isolated temp DB, DB side-effect checks on denied requests). Total harness: **153 PASS / 0 FAIL**. `tsc` PASS; `prisma validate` PASS.

## Newly runtime-verified (Section E)
| Domain | Route | Evidence |
|---|---|---|
| wiki | POST /api/wiki | student 403, unauth 403, cross-origin 403 (no row), teacher 201, duplicate slug 409 |
| wiki | PATCH /api/wiki/[id] | student 403 (title unchanged), non-author teacher 404-hidden (unchanged), author 200 |
| wiki roadmap | POST /api/wiki/roadmap | non-admin (teacher) 403 |
| news | POST /api/news | student 403, unauth 401, admin invalid body 400 (no row), admin 201 (row +1) |
| ide | POST /api/ide/run | cross-origin 403; feature-off (runner env forced false in harness) 503 pre-auth for unauth/student — no code executed. NOTE: with `.env` enabling the runner, unauthenticated gets 401 before execution (observed in an earlier run) and student execution requires Docker on host (500 in sandbox = environment, not app bug) |
| shop | POST /api/shop/purchase | unauth 401; invalid pack 400 (tickets unchanged); insufficient balance 400 (tickets unchanged) |
| profile | PATCH /api/profile/password | unauth 401; wrong current 400 (hash unchanged); same-as-current 400; valid change 200 + new password logs in; old cookie invalidated by sessionVersion bump (observed: restore required fresh login) — good session hygiene evidence |
| profile | POST /api/profile/email | unauth 401; wrong current password 400, `pendingEmail` unchanged. Success path NOT tested (sends verification email — external side effect) |
| profile | PATCH /api/profile/name-color | unauth 401; unearned badge 400 (mode unchanged); RANK self-update 200 |
| profile | POST/DELETE /api/profile/avatar | unauth POST 401; student DELETE own avatar 200 (no valid avatar seeded; allowed-path reaches handler) |
| lessons | GET /api/lessons/[id] | unauth 401; student on missing draft 403 (no draft created) |
| lessons | POST /api/lessons/[id]/publish | student 403 (role), unauth 401 |

## Coverage accounting (75 inventory routes)
- **HTTP-tested at least one behavior:** ~34 unique routes (Sprint 1 sections A–D + Section E).
- **Code-read verified only:** remaining admin subroutes' happy paths, world build/actions/map/redeem happy paths, lessons generate/regenerate/validate/hidden happy paths, contest create/delete happy paths, calendar UI.
- **Not tested:** success paths requiring external services (email sending, Docker IDE execution, AI lesson generation), physical browser flows.

## Findings
- No new P0 vulnerabilities in WS-A scope. Policies enforced server-side as designed (wiki author-or-admin with 404-hiding for non-authors; news admin-only; roadmap admin-only; lessons publish teacher/admin; profile self-scoped with current-password proof + session revocation on password change).
- IDE runner gating is environment-driven: when `ENABLE_IDE_DOCKER_RUN=true` (as in local `.env`), any authenticated user may attempt runs (rate-limited 5/min in code); execution depends on host Docker. This is a deployment-configuration decision, recorded not changed.
- Password-change session invalidation verified behaviorally (old cookie rejected after change) — positive finding.

Independent QA: UNAVAILABLE. Judge untouched.
