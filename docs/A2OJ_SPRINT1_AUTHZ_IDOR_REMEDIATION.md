# A2OJ Sprint 1 — P0-B Authorization & IDOR Remediation

Date: 2026-12-25
Status: **PARTIAL** (priority domains deep-read audited; 2 confirmed P0 gaps fixed; runtime tests cover representative + fixed routes only. Release remains NOT READY.)

## Scope & method

- Total mutation routes (Sprint 1 inventory): **75**.
- Deep code-read audit this pass (priority order): `admin/*` (21), `world/*` (6), `market/*` (5), `gacha/*` (2), `battle/*` (1), `chess/*` (2), `problems/*` (3), `contests/*` (4) = **44 routes**, plus heuristic scan of all 75 and spot reads of study/profile/wiki/news/lessons/submissions/ide/shop/auth.
- Per endpoint checked: authentication, role authorization, ownership/IDOR, mass assignment, input validation, same-origin, data leakage, DB side effects of rejected requests.
- Evidence types are labeled per finding: **runtime-tested** (HTTP against isolated temp DB) vs **code-read** (source inspection only).

## Confirmed vulnerabilities fixed

### V1 (P0, runtime-tested) — `POST /api/admin/contests/[id]/rejudge` missing ADMIN role guard
- Before: any authenticated user (student/teacher) with same-origin could trigger contest rejudge; only login + same-origin were checked.
- Fix (`src/app/api/admin/contests/[id]/rejudge/route.ts`): added `user.role !== "ADMIN"` → 403 after auth check, matching all other `admin/*` routes.
- Regression (runtime): cross-origin student → 403; same-origin student → 403; same-origin teacher → 403; same-origin admin passes authz (404 on fake contest id, proving rejection happens before judge execution). No judge pipeline code changed — guard is at route entry only.

### V2 (P0, code-read + typecheck) — `POST /api/problem-statement-uploads` missing role guard
- Before: any logged-in user could request a signed upload URL for problem-statement PDFs.
- Fix (`src/app/api/problem-statement-uploads/route.ts`): added `canManageContests(user.role)` guard (teacher/admin); removed duplicated manual origin check, keeping shared `isSameOrigin` guard.
- Evidence: `npx tsc --noEmit` PASS. No dedicated HTTP regression for this route in this pass — covered by typecheck + code read only. Follow-up test recommended.

## Verified-by-design (code-read; no change needed)

| Area | Policy observed |
|---|---|
| `admin/*` (other 20 routes) | ADMIN-only + same-origin on every mutation |
| `problems` POST | Any logged-in user may create; `published = canPublish(role)` (students create unpublished) |
| `problems/[id]` PATCH, `generate-tests` POST | ADMIN, or unpublished-problem author only |
| `contests` POST | `canManageContests` |
| `contests/[id]` PATCH | `canManageContests` + (ADMIN or contest author) |
| `contests/[id]` POST (register) | Session user only; upsert keyed by `user.id` (no client-supplied userId) |
| `market` buy/trade/create | Auth + same-origin; seller ≠ buyer enforced; offered card ownership verified in transaction; sellerId forced to session user |
| `gacha/pull`, `battle/deck`, `shop/purchase` | Session-scoped (`user.id`), ticket/card ownership checked in transactions |
| `chess/matches/[roomId]/action` | Participant-scoped query (`whiteUserId`/`blackUserId` = session user); resign/timeout/draw color must equal caller's color; move legality via chess.js server-side |
| `world/*` (actions/buildings/research/map/alliance/redeem) | Session user passed to lib functions; no client `userId`; zod schemas |
| `world-alliance` kick/transfer (lib) | Leader-only (`leaderUserId = userId`), target must be MEMBER of same alliance |
| `profile` PATCH | Whitelist zod schema (displayName/bio/school), update scoped to `user.id` — no mass assignment of role/counters |
| `submissions` POST | Auth + same-origin + published/contest-access checks (judge internals not modified) |
| `study/*` (Phase 15) | Self-only progress; track/assignment creator-or-admin policies (previously verified) |

No route was found accepting a client-supplied `userId` for another user's resources outside the already-hardened study progress route (which ignores/rejects cross-user ids).

## Risks noted, not changed (need product/security decision)

1. `POST /api/contests/[id]/password` is intentionally unauthenticated: possession of the contest password sets the access cookie. No rate limiting was observed in the handler → brute-force risk. Recommend rate-limit/lockout as P1 follow-up; not changed here because it alters contest-access behavior.
2. `POST /api/lessons/generate` allows any authenticated user (rate-limited per user). Confirm this is intended product behavior.
3. No audit log found for sensitive admin mutations (user delete, role-relevant changes, rejudge). Recommend P1.
4. Broad rate limiting / session hardening still absent (known from Sprint 1 inventory).

## Regression results (runtime, this pass)

- `npx tsc --noEmit` — **PASS**
- `npx prisma validate --schema prisma/schema.prisma` — **PASS**
- `node scripts/sprint1-security-regression.mjs` (`SPRINT1_SKIP_DB_PUSH=1`, isolated `tmp/sprint1-security.db`, Next dev :3199, `JUDGE_MODE=mock`) — **15/15 PASS**:
  - logins (admin/teacher/student) 200
  - cross-origin blocked: admin achievement create, profile PATCH, market convert, world research, study progress, admin rejudge
  - missing-origin blocked: study track create
  - wrong-role blocked: student & teacher → admin rejudge (403)
  - same-origin allowed: self progress (200), profile update (200, DB verified)
  - DB side effects: exactly 1 valid progress row; 0 achievements created by rejected requests
- Harness made idempotent (upsert seeding + scoped cleanup) so reruns are stable; temp DB/log/results deleted after run.

## Coverage & remaining

- Audited deep: 44/75 priority-scope routes. Heuristic-scanned: 75/75 for auth/same-origin presence.
- Runtime-tested: representative cross-origin/DB-side-effect cases + rejudge wrong-role. Remaining domains' authz conclusions are **code-read evidence**, not per-route HTTP tests.
- Not done: full per-route HTTP authz suite; vitest/jest framework; human browser E2E; Postgres non-prod dry-run (Phase 15 blockers unchanged).
- Independent QA: **UNAVAILABLE** (no independent reviewer ran; same-session verification only).

## Files changed (this pass)

- `src/app/api/admin/contests/[id]/rejudge/route.ts` — ADMIN guard (V1)
- `src/app/api/problem-statement-uploads/route.ts` — role guard + dedup origin check (V2)
- `scripts/sprint1-security-regression.mjs` — rejudge tests + idempotent seeding
- Docs: this file; `docs/A2OJ_FULL_COMPLETION_SECURITY.md`, `docs/A2OJ_FULL_COMPLETION_QA.md`, `docs/A2OJ_FULL_COMPLETION_PROGRESS.md`, `docs/A2OJ_FEATURE_ACCEPTANCE_MATRIX.md`

Safety: judge pipeline/grading/queue/sandbox/webhooks untouched; no production DB; no `.env` harvesting; no commit/push/reset; dirty tree preserved.

## P0-B.1 update (2026-12-25)
Per-route HTTP verification executed — see `docs/A2OJ_SPRINT1_HTTP_AUTHZ_VERIFICATION.md`.
- Harness extended to **54 checks, 54 PASS / 0 FAIL** on isolated temp DB (deleted after run); tsc + prisma validate PASS.
- 18 unique mutation routes now have runtime HTTP evidence (admin achievements/rejudge, problems, contests, market convert/buy/trade, world research/alliance, chess action, gacha pull, battle deck, submissions authz surface, profile incl. mass-assignment probe, study progress/tracks).
- Every denied case that could side-effect was DB-checked (titles, coins, tickets, registrations, memberships, decks, submissions, offers — all unchanged).
- Contest-password rate limiting: **recommendation only, P1 — DECISION REQUIRED** (`docs/A2OJ_SPRINT1_RATE_LIMIT_RECOMMENDATION.md`); no threshold implemented.
- `lessons/generate` openness and admin audit log: decision items logged, no policy change.
- Coverage honesty: remaining routes are code-read or prior-evidence only — not marked PASS. Independent QA: UNAVAILABLE. P0-B.1 status: PARTIAL (framework-level per-route suite + remaining routes still open).
