# A2OJ Sprint 1 P0-B.1 — Per-Route HTTP Authorization Verification

Date: 2026-12-25
Status: **PARTIAL** (18 routes HTTP-tested this pass; priority-domain authz now runtime-evidenced for representative routes. Release NOT READY.)

## Method
- Real HTTP against Next dev server (port 3199) + isolated temp DB (`tmp/sprint1-security.db`, deleted after run). No production DB, no `.env` harvesting.
- Harness: `scripts/sprint1-security-regression.mjs` (idempotent upsert seeding; deterministic fixtures: contest owned by teacher, unpublished problem owned by student, published problem owned by admin).
- For every denied case, DB state before/after was checked where a side effect was possible.
- Status semantics respected: 401 unauthenticated, 403 forbidden, 404 missing/not-found, 400/409 business rejection. No endpoint was forced to a single expected code where design differs.

## Results by domain (this pass: 54 checks, 54 PASS / 0 FAIL)

### Pre-existing coverage (retained, re-run PASS)
Logins; cross-origin blocked: admin achievements, profile PATCH, market convert, world research, study progress, admin rejudge; missing-origin blocked: study tracks; same-origin allowed: study progress + profile update (DB verified). Side effects: exactly 1 valid progress row, 0 achievements.

### admin
| Route | Cases | Result |
|---|---|---|
| POST `/api/admin/achievements` | unauthenticated → 403; student (wrong role) same-origin → 403 | PASS; achievement count stays 0 |
| POST `/api/admin/contests/[id]/rejudge` | cross-origin student → 403; student → 403; teacher → 403; admin passes authz (404 fake contest) | PASS (from P0-B) |

### problems
| Route | Cases | Result |
|---|---|---|
| PATCH `/api/problems/[id]` | unauthenticated → 401; student on published problem → 403 (title unchanged in DB); non-owner on unpublished → 403 (unchanged) | PASS |
| POST `/api/problems` | cross-origin → 403, nothing created; student same-origin with `published:true` in body → 201 and DB `published=false` (server-set via `canPublish(role)`, no mass assignment) | PASS |

### contests
| Route | Cases | Result |
|---|---|---|
| POST `/api/contests` | student wrong-role → 403; contest count unchanged | PASS |
| PATCH `/api/contests/[id]` | non-manager student on teacher's contest → 403; title unchanged | PASS |
| POST `/api/contests/[id]` (register) | body includes victim `userId`; response 200; DB has registration for session user only, none for victim | PASS |

### market
| Route | Cases | Result |
|---|---|---|
| POST `/api/market/convert` | unauthenticated → 401 | PASS |
| POST `/api/market/[id]/buy` | fake listing → 400; buyer coins unchanged | PASS |
| POST `/api/market/[id]/trade` | fake listing/card → 400; trade-offer count unchanged | PASS |

### chess
| Route | Cases | Result |
|---|---|---|
| POST `/api/chess/matches/[roomId]/action` | teacher (wrong role, STUDENT-only) → 403; non-participant student → 403; unauthenticated → 401; match count unchanged | PASS |

### world / alliance
| Route | Cases | Result |
|---|---|---|
| POST `/api/world/alliance` (kick) | non-leader member kick → 403; membership count unchanged | PASS |
| POST `/api/world/alliance` | unauthenticated → 401 | PASS |
| POST `/api/world/research` | cross-origin → 403 (retained) | PASS |

### gacha / battle
| Route | Cases | Result |
|---|---|---|
| POST `/api/gacha/pull` | unauthenticated → 401; fake banner → 409; tickets unchanged | PASS |
| PUT `/api/battle/deck` | unauthenticated → 401; unowned card → 400; no deck row created | PASS |

### submissions (authz surface only; judge untouched)
| Route | Cases | Result |
|---|---|---|
| POST `/api/submissions` | unauthenticated → 401; fake problem → 404; submission count unchanged. No judging executed (rejected before judge path). | PASS |

### profile
| Route | Cases | Result |
|---|---|---|
| PATCH `/api/profile` | unauthenticated → 401; body with `role:'ADMIN'`, `gachaTickets:999` → 200 but DB role stays STUDENT and tickets unchanged (zod whitelist strips extras) | PASS |

## Coverage accounting (75 mutation routes in inventory)
- **HTTP-tested this pass (unique routes): 18** — admin/achievements, admin/contests/[id]/rejudge, problems, problems/[id], contests, contests/[id], contests/[id]/password (not tested — see rate-limit doc), market/convert, market/[id]/buy, market/[id]/trade, world/research, world/alliance, study/progress, study/tracks, chess/matches/[roomId]/action, gacha/pull, battle/deck, submissions, profile.
- **Code-read verified (P0-B):** 44 priority-scope routes incl. remaining admin/*, world/*, problems/[id]/generate-tests, contests/generate-output, market create, chess create, study/*, wiki/news/lessons/ide/shop spot reads.
- **Prior runtime evidence (not re-run this pass):** Phase 15 study-route suite (18/18, `docs/A2OJ_PHASE15_SECURITY_REGRESSION_FINAL.md`).
- **Not yet runtime-verified:** most remaining admin/* subroutes, world build/actions/map/redeem happy+denied paths, wiki/news/lessons/shop/ide/profile-subroutes, study assignment/track mutations beyond progress/tracks-create. These are **not** PASS by this report.
- Tests PASS/FAIL/BLOCKED this run: 54 PASS / 0 FAIL / 0 BLOCKED (harness checks). tsc PASS; prisma validate PASS.

## Decision items (no policy change made)
1. **Contest-password rate limiting** — see `docs/A2OJ_SPRINT1_RATE_LIMIT_RECOMMENDATION.md` (P1 — DECISION REQUIRED).
2. **`lessons/generate`** allows any authenticated user (401 if anonymous; in-memory rate limit 6/min/user in `src/lib/lesson/service.ts`). No explicit product statement found in checkpoint docs confirming intent → DECISION REQUIRED (confirm intentional or restrict to teacher/admin).
3. **Admin audit log** — no audit trail found for sensitive mutations (user delete/ticket changes, rejudge, scoring-mode change, contest delete, redeem-code creation, gacha banner/card edits). Recommend P1 audit-log workstream; candidate event list in rate-limit doc companion note below.

## Safety
Judge pipeline/grading/queue/sandbox/webhooks untouched. No production DB. Temp DB/logs/results deleted. Independent QA: **UNAVAILABLE**.

## Next
P0-D (Study verification) and P0-E (Contest verification) remain; Phase 15 human-E2E/Postgres blockers unchanged.
