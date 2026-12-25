# A2OJ Full Completion Security

## Status
**PARTIAL (Sprint 1: same-origin hardening applied to 57 mutation routes; targeted regression PASS)**

## Confirmed (evidence)
- Same-origin guard added for study mutation APIs (7 routes) + existed in some contest/lesson/submission routes.
- Study progress policy: self-only mutation; cross-user mutation rejected; report limited to admin/track creator.
- Targeted HTTP regression showed rejected requests produced no DB side effects (isolated temp DB).

## Open risks
- Same-origin/CSRF coverage not verified across all mutation endpoints.
- AuthZ/IDOR not audited across all resources (contests/problems/submissions/admin/gacha/world/etc.).
- Input validation/error leakage review incomplete.
- Rate limiting not confirmed.
- Audit logging not confirmed.
- Session/cookie hardening review incomplete.

## Required actions
1. Inventory all POST/PATCH/PUT/DELETE route handlers; classify auth/authz/same-origin/validation.
2. Add regression tests for unauthorized/forbidden/cross-origin/no-side-effect cases.
3. Security review before release; independent QA signoff.

## Constraints
- No production DB. No `.env` secret harvesting. No judge changes.

## Sprint 1 (2026-12-25) remediation
- Inventory: `docs/A2OJ_SPRINT1_SECURITY_INVENTORY.md` (75 mutation routes scanned; 2 webhook routes intentionally excluded from same-origin).
- Added same-origin guard to 57 browser-session mutation routes (admin/profile/market/world/battle/chess/gacha/shop/wiki/news/problems/lessons/problem-statement-uploads/ide/contest-generate-output/auth login/register/logout).
- Did not modify judge webhook routes.
- Regression script: `scripts/sprint1-security-regression.mjs` (isolated temp DB, real Next dev server) — **12/12 PASS** (cross-origin blocked, missing-origin blocked, same-origin valid works, DB unchanged on rejected requests).

## Remaining
- Full authz/IDOR audit still needed for non-study domains.
- Rate limiting, audit log, session hardening not implemented.
- Same-origin is origin/host equality (no CSRF token); matches existing project pattern.

## Sprint 1 P0-B (2026-12-25, continuation) — see `docs/A2OJ_SPRINT1_AUTHZ_IDOR_REMEDIATION.md`
- Deep-read audit: 44 priority-scope mutation routes (admin/world/market/gacha/battle/chess/problems/contests); heuristic scan 75/75.
- **V1 fixed (runtime-tested):** `POST /api/admin/contests/[id]/rejudge` had no ADMIN guard — any logged-in student/teacher could trigger rejudge. Added ADMIN check; regression proves student/teacher 403, admin passes authz. Judge internals untouched.
- **V2 fixed (code-read + tsc):** `POST /api/problem-statement-uploads` allowed any logged-in user to create signed upload URLs. Added `canManageContests` guard; removed duplicate manual origin check.
- Verified-by-design (code-read): problems publish/edit policies, contests owner-or-admin PATCH, market self-trade/ownership checks, chess participant+color scoping, world-alliance leader-only kick/transfer, profile whitelist schema (no mass assignment), gacha/battle session-scoped.
- Open risks logged: contest-password endpoint has no rate limiting (by-design unauthenticated); `lessons/generate` open to any logged-in user (rate-limited); no audit log for admin mutations.
- Regression this pass: tsc PASS, prisma validate PASS, harness **15/15 PASS** (see QA doc).
- Independent QA: UNAVAILABLE. Status remains PARTIAL / release NOT READY.

## Sprint 1 P0-B.1 (2026-12-25) — per-route HTTP verification
- Detail: `docs/A2OJ_SPRINT1_HTTP_AUTHZ_VERIFICATION.md`; rate-limit policy review: `docs/A2OJ_SPRINT1_RATE_LIMIT_RECOMMENDATION.md`.
- Runtime HTTP evidence now covers 18 unique mutation routes across admin/problems/contests/market/chess/world/gacha/battle/submissions/profile/study: unauthenticated, wrong-role, non-owner/IDOR, cross-origin, invalid-input and mass-assignment probes — **54/54 PASS**, denied requests verified to have no DB side effects.
- Notable proven properties: student-created problems stay unpublished despite `published:true` in body; contest registration binds to session user despite victim `userId` in body; profile PATCH cannot escalate role/tickets; alliance kick is leader-only over HTTP; chess action is participant-scoped (non-participant 403).
- Contest-password endpoint: brute-force exposure confirmed (unauthenticated, unlimited attempts). Recommendation written (failure-only per-IP+contest and per-user+contest windows; IP-trust decision required). **No threshold implemented — P1 DECISION REQUIRED.**
- Decision items: `lessons/generate` open to any authenticated user (confirm intent); admin audit log absent (candidate actions listed).
- Independent QA: UNAVAILABLE. Status PARTIAL; release NOT READY.

## Sprint 1 P0-D Study (2026-12-25)
- Detail: `docs/A2OJ_SPRINT1_STUDY_VERIFICATION.md`.
- Fixed: unpublished-problem title leak to students via track page (server-side filter in `src/app/study/[slug]/page.tsx`); broken slugify regex in track creation.
- HTTP-proven: self-only progress (cross-user and teacher→student mutations 403, no rows), owner-only track/assignment management, duplicate slug/attach 409, report creator/admin-only server-side, cascade delete.
- Observed: draft-track student response is 200 + not-found UI under streaming (no content leak).
- Independent QA: UNAVAILABLE. Status PARTIAL; release NOT READY.

## Sprint 1 P0-E Contest (2026-12-25)
- Detail: `docs/A2OJ_SPRINT1_CONTEST_VERIFICATION.md`.
- **Fixed (P0):** standings endpoint leaked contest `passwordHash` to unauthenticated users (reproduced, then stripped; regression PASS). Note: historical exposure means past contest passwords should be treated as potentially compromised — rotation is an operational decision for Project Lead.
- HTTP-proven: owner-only contest PATCH, admin-only publish-problems/delete/rejudge, author-only export, session-bound registration (victim userId ignored, duplicates idempotent), submission gates (time/registration/password) with zero DB side effects.
- Contest-password endpoint: behavior verified, **rate limiting still P1 — DECISION REQUIRED** (no change).
- Independent QA: UNAVAILABLE. Status PARTIAL; release NOT READY.

## Sprint 2 (2026-12-25) — WS-A coverage + WS-B decision package
- WS-A HTTP evidence (Section E, harness now 153 PASS / 0 FAIL): wiki/news/roadmap/lessons/shop/profile-subroutes authorization proven; no new P0s. Password change revokes prior sessions (verified). IDE execution gating is env-driven. Detail: `docs/A2OJ_SPRINT2_SECURITY_COVERAGE.md`.
- WS-B package (`docs/A2OJ_SPRINT2_SECURITY_DECISION_PACKAGE.md`): rate-limit proposal (failure-only, IP+contest & user+contest keys; trusted-proxy decision prerequisite), password-rotation impact/plan/comms draft for the historical standings leak, admin audit-log schema proposal. **None implemented — DECISION REQUIRED.**
- Independent QA: UNAVAILABLE. Status PARTIAL; release NOT READY.

## Sprint 3 (2026-12-25) — decision status check
- No Project Lead approval found for any of the three WS-B decisions; all remain **PENDING** (`docs/A2OJ_SPRINT3_SECURITY_DECISIONS.md`). Exposure refined: hash-only (bcrypt/sha256), no plaintext evidence; hash alone cannot forge access cookies.
- Browser automation verified study toggle persistence + contest registration end-to-end (automation, not physical).
- PG schema drift fixed (regenerated; validate PASS). Independent QA: UNAVAILABLE. Status PARTIAL; release NOT READY.

## Sprint 4 (2026-12-25)
- WS-A gate re-checked: rate-limit / rotation / audit-log remain **PENDING** (no approval records; continuation ≠ approval). No policy implemented, no passwords rotated.
- Automation added password-flow evidence (wrong → error alert; correct → unlocked) — behavior only; brute-force exposure unchanged pending decision.
- PG study migration authored (static, unapplied). Independent QA: UNAVAILABLE. Status PARTIAL; release NOT READY.
