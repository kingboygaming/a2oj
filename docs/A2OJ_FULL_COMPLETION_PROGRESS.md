# A2OJ Full Completion Progress

## 2026-12-25 - Coordinator baseline pass (this session)

### Scope
- Read Phase 15 blocker/handoff/stage 5.1 docs.
- Verified git status (dirty tree preserved).
- Sampled codebase structure (`src/app`, `prisma/schema.prisma`, mutation route same-origin usage, test presence).
- Created planning/audit docs.

### Files created
- `docs/A2OJ_FULL_COMPLETION_AUDIT.md`
- `docs/A2OJ_FULL_COMPLETION_ROADMAP.md`
- `docs/A2OJ_FEATURE_ACCEPTANCE_MATRIX.md`
- `docs/A2OJ_ARCHITECTURE_TARGET.md`
- `docs/A2OJ_FULL_COMPLETION_PROGRESS.md`
- `docs/A2OJ_FULL_COMPLETION_QA.md`
- `docs/A2OJ_FULL_COMPLETION_SECURITY.md`
- `docs/A2OJ_FULL_COMPLETION_RELEASE_READINESS.md`

### Status
- Discovery/audit: PARTIAL (real, sampled).
- Roadmap/matrix: DRAFT created.
- Implementation: NOT STARTED in this pass (no safe product code changes made).
- QA: existing Phase 5 evidence reused; no new automated/browser QA run.
- Independent QA: UNAVAILABLE.

### Blockers (unchanged)
- P15-BLK-001 Human login E2E (BLOCKED)
- P15-BLK-002 Real progress toggle click + reload persistence (BLOCKED)
- P15-BLK-003 Postgres non-prod migration dry-run/approval (BLOCKED)
- P15-BLK-004 Independent QA verdict (UNAVAILABLE)

### Baseline verification (re-run)
- `npx tsc --noEmit`: PASS (exit 0).
- `npx prisma validate --schema prisma/schema.prisma`: PASS.

#### Additional fix
- `src/app/api/problem-statement-uploads/route.ts`: added role guard (`canManageContests`) for upload URL creation; removed duplicate manual origin check (kept shared same-origin guard). `npx tsc --noEmit` PASS.

## Next actions
1. Project Lead: close BLK-001/002/003/004 via approvals/evidence.
2. Security pass: inventory all mutation routes missing same-origin/authz tests.
3. Add minimal app test harness for API regression.
4. Then execute P1 workflow fixes by file-owned workstreams.

## 2026-12-25 - Sprint 1 (Security Foundation + minimal test harness)

### Scope
- P0-A API security inventory (code scan).
- P0-B same-origin remediation on browser-session mutation routes.
- P0-C minimal runnable regression script (script-based harness).
- P0-D/P0-E not fully completed (blocked by lack of test framework and broad scope); study security rechecked.

### Files changed (code)
- `src/lib/same-origin.ts` (already existed; reused)
- 54 mutation route files under `src/app/api/admin/**`, `profile/**`, `market/**`, `world/**`, `battle/**`, `chess/**`, `gacha/**`, `shop/**`, `wiki/**`, `news/**`, `problems/**`, `lessons/**`, `problem-statement-uploads/**`, `ide/**`, `contests/generate-output/**` (same-origin guard added)
- `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/auth/logout/route.ts` (same-origin guard added)
- `scripts/sprint1-security-regression.mjs` (new)

### Docs created/updated
- `docs/A2OJ_SPRINT1_SECURITY_INVENTORY.md` (new)
- `docs/A2OJ_FULL_COMPLETION_SECURITY.md` (updated)
- `docs/A2OJ_FULL_COMPLETION_QA.md` (updated)
- `docs/A2OJ_FULL_COMPLETION_PROGRESS.md` (updated)

### Tests
- `npx tsc --noEmit` PASS
- `npx prisma validate --schema prisma/schema.prisma` PASS
- `scripts/sprint1-security-regression.mjs` PASS 12/12 (isolated temp DB)

### Notes / risks
- Same-origin guard may reject non-browser clients lacking Origin header (same as existing pattern).
- Judge webhook routes intentionally excluded.
- No full authz/IDOR remediation beyond prior study fix.
- No vitest/jest framework installed.
- Dirty working tree preserved; no commit/push.

## 2026-12-25 - Sprint 1 P0-B continuation (AuthZ/IDOR hardening)

### Scope
- Deep-read audit of 44 priority mutation routes (admin/world/market/gacha/battle/chess/problems/contests) + heuristic scan of all 75.
- Detail: `docs/A2OJ_SPRINT1_AUTHZ_IDOR_REMEDIATION.md`.

### Confirmed vulnerabilities fixed
- **V1 (P0):** `src/app/api/admin/contests/[id]/rejudge/route.ts` — missing ADMIN role guard; any authenticated user could trigger rejudge. Added ADMIN 403 check (route entry only; judge internals untouched). Runtime-tested.
- **V2 (P0):** `src/app/api/problem-statement-uploads/route.ts` — any logged-in user could create signed PDF upload URLs. Added `canManageContests` guard; removed duplicate manual origin check. Typecheck-verified.

### Verified-by-design (code-read, no change)
- problems publish/edit/generate-tests policies; contests create/PATCH owner-or-admin; market ownership + self-trade blocks; chess participant/color scoping; world session-scoped actions; alliance leader-only kick/transfer; profile whitelist (no mass assignment); gacha/battle/shop session scoping.

### Open risks (logged, not changed)
- Contest-password endpoint: no rate limiting (brute-force risk, P1 decision needed).
- `lessons/generate`: any authenticated user (rate-limited) — confirm intent.
- No audit log for sensitive admin mutations.

### Tests
- `npx tsc --noEmit` PASS; `npx prisma validate` PASS.
- `scripts/sprint1-security-regression.mjs`: **15/15 PASS** (idempotent seeding; isolated temp DB deleted after run). Includes new rejudge wrong-role checks + DB side-effect verification.

### Status
- P0-B: PARTIAL (priority domains audited; per-route HTTP suite still missing). Independent QA: UNAVAILABLE. Phase 15 human/Postgres blockers unchanged. Release NOT READY.

## 2026-12-25 - Sprint 1 P0-B.1 (per-route HTTP authorization verification)

### Scope
- Extended `scripts/sprint1-security-regression.mjs` with per-route HTTP cases + DB side-effect checks for admin/problems/contests/market/chess/world/gacha/battle/submissions/profile.
- Docs: `docs/A2OJ_SPRINT1_HTTP_AUTHZ_VERIFICATION.md`, `docs/A2OJ_SPRINT1_RATE_LIMIT_RECOMMENDATION.md`.

### Results
- **54 PASS / 0 FAIL / 0 BLOCKED** (isolated temp DB, deleted after run); `npx tsc --noEmit` PASS; `npx prisma validate` PASS.
- 18 unique routes HTTP-tested; denied requests proven side-effect-free (titles/coins/tickets/registrations/memberships/decks/submissions/offers unchanged).
- Proven: student problem-create cannot force `published=true`; contest register ignores client `userId`; profile PATCH cannot escalate role/tickets; alliance kick leader-only over HTTP; chess non-participant denied.

### Decisions required (no policy changed)
- Contest-password rate limiting — recommendation in `docs/A2OJ_SPRINT1_RATE_LIMIT_RECOMMENDATION.md` (failure-only windows proposal; IP-trust decision needed). P1.
- `lessons/generate` open to any authenticated user — confirm intent.
- Admin audit log — absent; candidate actions listed in verification doc.

### Status / next
- P0-B.1: PARTIAL. Independent QA: UNAVAILABLE. Next per roadmap: P0-D Study verification, P0-E Contest verification. Phase 15 human/Postgres blockers unchanged; release NOT READY.

## 2026-12-25 - Sprint 1 P0-D (Study Platform verification & hardening)

### Scope
- HTTP-verified StudyTrack/WeeklyAssignment/AssignmentProblem/StudentProgress, contest-link, AC reflection, report visibility (harness Section C). Docs: `docs/A2OJ_SPRINT1_STUDY_VERIFICATION.md`, `docs/A2OJ_SPRINT1_STUDY_HTTP_QA.md`, `docs/A2OJ_SPRINT1_STUDY_BROWSER_E2E.md`.

### Remediation (evidence-backed)
- **Visibility leak fixed:** `src/app/study/[slug]/page.tsx` showed unpublished attached problems to students. Server-side filter added (non-managers see only published/own problems); HTTP regression proves student page clean, creator view unchanged.
- **Slugify fixed:** `src/app/api/study/tracks/route.ts` regexes had lost `\s` (slug `sprint1-track2` became `print1-track2`). Restored; regression passes.
- Observed only: draft-track student GET returns 200 + not-found UI (streaming), no content leak.

### Results
- Harness **89 PASS / 0 FAIL** (35 study-specific incl. cascade delete, cross-user progress 403, duplicate slug/attach 409, AC+manual no double-count, report visibility by role). `tsc` PASS; `prisma validate` PASS. Temp DB deleted.
- Browser E2E (physical click): **BLOCKED** — human steps documented; toggle component verified by code-read only.

### Status / next
- P0-D: PARTIAL (API/SSR verified; physical-click + independent QA outstanding). Next: P0-E Contest Platform verification. Release NOT READY.

## 2026-12-25 - Sprint 1 P0-E (Contest Platform verification) + Sprint 1 rollup

### P0-E scope & results
- Section D contest HTTP tests: discovery/leakage, future/password detail gating, password endpoint behavior, registration identity/idempotency, submission contest gates (rejected pre-judge), management ownership, publish-problems, export permissions, generate-output gate, standings + study non-duplication.
- **Vulnerability fixed:** `GET /api/contests/[id]/standings` leaked `passwordHash` unauthenticated (reproduced `hasHash:true` before fix). Stripped like sibling routes; regression PASS.
- Docs: `docs/A2OJ_SPRINT1_CONTEST_VERIFICATION.md`, `docs/A2OJ_SPRINT1_CONTEST_HTTP_QA.md`, `docs/A2OJ_SPRINT1_CONTEST_BROWSER_E2E.md` (BLOCKED).
- Harness total: **118 PASS / 0 FAIL**; tsc PASS; prisma validate PASS; temp DB deleted.

### Sprint 1 rollup (P0-A → P0-E)
- P0-A inventory (75 routes) ✅ documented. P0-B same-origin on 57 routes + authz fixes (rejudge ADMIN, problem-upload role, study visibility leak, slugify, standings hash strip) with HTTP regressions.
- P0-B.1 per-route HTTP authz: 18 routes runtime-tested initially, extended by P0-D/P0-E sections.
- P0-C minimal harness ✅ (script-based; no vitest/jest installed).
- P0-D Study ✅ API/SSR verified (browser physical-click BLOCKED). P0-E Contest ✅ API verified (browser BLOCKED).
- Confirmed vulnerabilities fixed in Sprint 1: rejudge missing ADMIN guard; problem-statement-upload role guard; unpublished-problem leak in study page; standings `passwordHash` disclosure; slugify corruption.
- Open P1 decisions: contest-password rate limiting (recommendation written); `lessons/generate` openness; admin audit log.
- Open blockers: human real-click E2E (study + contest), PostgreSQL non-prod migration dry-run, Independent QA (UNAVAILABLE), test framework adoption, remaining routes without HTTP tests (wiki/news/lessons/shop/ide/profile-subroutes happy paths, calendar UI).

### Proposed next sprint
1. P1 decision package: contest-password rate limit + IP-trust decision; audit-log schema/workstream.
2. Browser E2E with human operator (study toggle + contest flows, responsive viewports).
3. Remaining-route HTTP coverage (wiki/news/lessons/ide/shop/profile subroutes).
4. Test framework evaluation (Vitest) once harness-as-script limit reached.
5. PostgreSQL non-prod dry-run upon explicit approval/environment.

### Status
- Sprint 1: PARTIAL (security foundation + study/contest API verification done; release blockers remain). Release NOT READY. Judge untouched throughout.

## 2026-12-25 - Sprint 2 (WS-A coverage, WS-B decisions, WS-C/D/E)

### WS-A Security coverage (Section E)
- HTTP evidence added for wiki (create/PATCH author-or-admin, 404-hiding), roadmap (admin-only), news (admin-only), IDE gating (feature-flag dependent; no execution in sandbox), shop purchase (balance checks), profile password (wrong/same rejected, change + session revocation verified), profile email (rejection paths; success not tested — sends mail), name-color (eligibility), avatar (auth), lessons GET/publish role gates.
- Harness total: **153 PASS / 0 FAIL**; tsc PASS; prisma validate PASS. No new P0 vulnerabilities found. Detail: `docs/A2OJ_SPRINT2_SECURITY_COVERAGE.md`.

### WS-B Decision package (`docs/A2OJ_SPRINT2_SECURITY_DECISION_PACKAGE.md`)
- Contest-password rate-limit proposal (failure-only IP+contest & user+contest, suggested 10/10min — for approval; IP-trust prerequisite). Not implemented.
- Password-rotation impact assessment + plan + comms draft for the historical standings hash leak. No passwords rotated.
- Admin audit-log schema/API proposal. Not implemented.
- All items: **DECISION REQUIRED** from Project Lead.

### WS-C Browser E2E (`docs/A2OJ_SPRINT2_BROWSER_E2E.md`)
- Consolidated study+contest human checklist; status **BLOCKED**, owner unassigned. No browser evidence fabricated.

### WS-D Test infrastructure (`docs/A2OJ_SPRINT2_TEST_INFRASTRUCTURE.md`)
- Vitest pilot executed: `vitest@2.1.9` (latest major fails peer resolution), config with `@` alias, `tests/unit/security-primitives.test.ts` **6/6 PASS**. Decision: grow Vitest for unit tests; keep script harness as integration baseline.

### WS-E PostgreSQL readiness (`docs/A2OJ_SPRINT2_POSTGRES_READINESS.md`)
- Static review PASS with drift finding: checked-in PG schema stale (59 vs 63 models; generated at build by prepare script). No raw SQL in src. Runtime dry-run **BLOCKED** (no approved non-prod PG); checklist provided.

### Sprint 2 status
- PARTIAL: WS-A done (runtime), WS-D pilot done, WS-B/C/E are decision/blocker packages. Independent QA: UNAVAILABLE. Release NOT READY. Judge untouched; package.json gained vitest devDependency only.

## 2026-12-25 - Sprint 3 (decision resolution & verification gates)
- WS-A: searched for approvals — none recorded; rate-limit / password-rotation / audit-log all remain **PENDING** (packages refined, exposure clarified hash-only). Nothing implemented.
- WS-B: browser **automation** E2E executed (login, study toggle 0/1→1/1, reload persistence DB-verified, contest registration) — PASS as automation; physical click still BLOCKED.
- WS-C: PG schema drift **fixed** (regenerated via prepare script; 63/63 models, validate PASS). Migrations lack study tables → baseline needed at provisioning. Runtime dry-run BLOCKED.
- WS-D: Vitest expanded to **13/13 PASS** (standings/scoring unit tests). Harness baseline 153 unchanged.
- Detail: `docs/A2OJ_SPRINT3_PROGRESS.md` + companion docs. Independent QA: UNAVAILABLE. Release NOT READY.

## 2026-12-25 - Sprint 4 (release gate closure)
- WS-A: decisions re-verified **PENDING ×3** (no approvals on record; nothing implemented).
- WS-B: physical E2E still BLOCKED (no operator); automation extended PASS — contest password wrong→error/correct→unlocked, calendar toggle + month nav (2027-01).
- WS-C: study migration authored statically (`prisma/migrations/2026-12-25T1200_study_models/migration.sql`, 4 tables/FKs/indexes reviewed, not applied). PG runtime BLOCKED.
- WS-D: final regression — HTTP harness **153/153**, Vitest **13/13**, tsc PASS, prisma validate ×2 PASS.
- WS-E: **INDEPENDENT QA: UNAVAILABLE**. Release: **NOT READY**. Detail: `docs/A2OJ_SPRINT4_FINAL_ACCEPTANCE.md`.
