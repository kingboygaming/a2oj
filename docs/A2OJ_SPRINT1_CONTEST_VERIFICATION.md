# A2OJ Sprint 1 P0-E — Contest Platform Verification Summary

Date: 2026-12-25
Status: **PARTIAL** (contest API authorization/integrity HTTP-verified; calendar/list UI interactions not browser-tested). Release NOT READY.

## Scope verified (HTTP, harness Section D — 29 contest-specific checks within 118 total PASS)
Discovery list, contest detail gating (future/password), password endpoint behavior, registration identity/idempotency, submission contest gates (registration/password/time — all rejected before judge), management ownership (PATCH own vs non-owner teacher), admin publish-problems on ended contest, admin delete boundary, rejudge admin-only (prior), themis export permissions, generate-output role gate, standings content + passwordHash leak regression, contest↔study AC non-duplication.

## Confirmed vulnerability (fixed, regression-tested)
**`GET /api/contests/[id]/standings` leaked `passwordHash` to unauthenticated callers.**
- Reproduction (before fix): unauthenticated GET on a password contest's standings returned `contest.passwordHash` (bcrypt+sha256 verifier) — `hasHash:true` in test output. This enables offline brute-force of contest passwords. The sibling routes (`GET /api/contests`, `GET /api/contests/[id]`) already stripped the field; standings spread the full contest row.
- Fix (`src/app/api/contests/[id]/standings/route.ts`): destructure `passwordHash` out of the summary, matching sibling routes.
- Regression: same test now PASS (`hasHash:false`); list endpoint also asserted hash-free.

## Verified behavior (HTTP evidence, DB side-effect checked)
- Future contest: student detail 403; author 200.
- Password contest: detail 403 without cookie; wrong password 401 with **no cookie issued**; cross-origin 403; correct password 200 + cookie; detail then 200 with no `passwordHash` in payload; no-password contest → password endpoint 400.
- Registration: unauthenticated 401; duplicate register idempotent (exactly 1 row); client-supplied victim `userId` ignored (0 rows for victim).
- Submission gates (judge never invoked): not-yet-open contest (registered) → 400 time gate; unregistered → 403; registered but password-locked → 403; submission count unchanged after all gated attempts.
- Management: non-owner teacher PATCH → 403 with title unchanged; owner PATCH → 200; teacher publish-problems → 403 (admin-only); admin publish-problems on ended contest → 200 and DB `published=true, contestOnly=false`; teacher admin-route DELETE → 403, contest kept.
- Export-themis: unauthenticated 401; non-author student 403; contest author 200.
- generate-output: student 403, unauthenticated 401 (role gate before any code execution).
- Standings includes seeded AC user; contest-linked AC does not duplicate study progress rows.

## Observations (no change made)
- Contest list/detail/standings GETs are public by design (standings is now hash-free). Detail problems remain gated server-side (organizer or unlocked + started).
- Discovery search/filter/calendar-toggle/month-navigation are UI behaviors in `src/app/contests/page.tsx`; not exercised by HTTP tests in this pass (no browser automation run) — classified code-read only.
- Contest-password endpoint remains **without rate limiting — P1 DECISION REQUIRED** (see `docs/A2OJ_SPRINT1_RATE_LIMIT_RECOMMENDATION.md`). Behavior verified unchanged; brute-force risk stands, now compounded historically by the hash leak (fixed). Rotating passwords of past contests is an operational consideration for Project Lead, since hashes were previously exposed via standings.

## Evidence map
- `docs/A2OJ_SPRINT1_CONTEST_HTTP_QA.md` (check list), `docs/A2OJ_SPRINT1_CONTEST_BROWSER_E2E.md` (BLOCKED checklist).
- Files changed: `src/app/api/contests/[id]/standings/route.ts` (hash strip), `scripts/sprint1-security-regression.mjs` (Section D + fixtures).

Independent QA: **UNAVAILABLE**. Judge pipeline/queue/sandbox/grading/webhooks untouched (all judge-adjacent tests reject before execution). No production DB.
