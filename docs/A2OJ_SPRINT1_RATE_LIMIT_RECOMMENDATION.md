# A2OJ Sprint 1 — Contest-Password Rate Limit: Policy Review & Recommendation

Date: 2026-12-25
Status: **P1 — DECISION REQUIRED** (recommendation only; no threshold implemented, no behavior changed)

## Endpoint under review
`POST /api/contests/[id]/password` (`src/app/api/contests/[id]/password/route.ts`)

Current behavior (verified by code read):
- Same-origin check (local helper, origin host == host header) → 403.
- Zod: `password` string 1–128 chars → 400 on invalid.
- Contest lookup by id/slug → 404; no password set → 400; wrong password → 401; correct → sets contest-access cookie, 200.
- **No rate limiting, lockout, attempt counter, or delay.** Failed attempts are unlimited and unauthenticated by design (possession of the contest password is the credential).

## Brute-force exposure
- Because the endpoint is unauthenticated, an attacker needs no account: unlimited online guesses against `verifyContestPassword` from any client that can set a matching Origin/Host pair (trivial for non-browser clients).
- Impact is bounded by password strength chosen by contest creators (free-text, ≤128 chars, no strength policy observed). Short/common passwords (e.g. class codes, dates) are realistically guessable online at network speed; bcrypt verification cost slows each guess but does not prevent distributed guessing.
- A successful guess grants contest access (problems/registration flow), i.e. exam-integrity impact, not just nuisance load.

## Existing rate-limit infrastructure in repo
- `checkRateLimit(key, maxRequests, windowMs=60_000)` in `src/lib/lesson/service.ts`: in-memory sliding window per process instance, keyed by arbitrary string, returns `{allowed, retryAfterSeconds}`; used by lesson routes (e.g. generate 6/min/user, publish 6/min).
- Limitations for this use case:
  - **Per-instance memory only** — on serverless/multi-instance deployments the effective limit multiplies by instance count and resets on cold start (the helper's own comment acknowledges this).
  - Keys today are per-user; this endpoint has no user. **No client-IP helper exists in `src/`** (no `x-forwarded-for` handling found), so IP keying requires a new, deliberate decision about trusted proxy headers.
  - Importing from `lesson/service` couples contest auth to the lesson domain; if adopted, the helper should move to a neutral lib location.

## Options considered
| Option | Keying | Pros | Cons / false positives |
|---|---|---|---|
| A. Per-IP + contest sliding window (reuse pattern) | `contestPw:{contestId}:{ip}` | Stops naive single-source brute force; no account needed | Shared school NAT: many students behind one IP — a low threshold locks out a whole class during contest start rush. IP depends on trusted `x-forwarded-for` config; spoofable if header trusted unconditionally. |
| B. Per-contest global failure budget | `contestPwFail:{contestId}` (count failures, not successes) | Directly caps total guessing against one contest regardless of source | Attacker can exhaust budget to DoS legitimate entrants (lockout as weapon) near contest start — worst timing. |
| C. A + B combined, failure-only counting, short windows | both keys | Raises cost for both single-source and distributed guessing; legitimate successes unaffected | More tuning surface; shared-IP false positives remain for A. |
| D. Progressive delay instead of hard lockout | per-IP+contest delay after N failures | No hard lockout DoS; discourages automation | Browser UX needs handling; distributed attackers still benefit from parallelism. |

Keyed additionally by logged-in user when a session exists (`user:{id}:{contestId}`) narrows false positives for authenticated students but does nothing for anonymous attackers.

## Recommendation (for Project Lead decision — NOT implemented)
1. Adopt **Option C-lite**: failure-only sliding windows, two keys — `contestPwIp:{contestId}:{ip}` and, when authenticated, `contestPwUser:{userId}:{contestId}`. Suggested starting proposal to debate (not a decided threshold): **10 failed attempts / 10 minutes per key → HTTP 429 with `Retry-After`**, counting failures only so legitimate first-try or mistype-then-succeed flows are unaffected. Rationale: contest entry is low-frequency (once per student per contest), so 10 failures/10 min is far above legitimate fumbling (typos, caps-lock) yet cuts single-source guessing from unbounded to ~1,440/day/key.
2. Mitigate shared-NAT false positives: keep threshold at failure-only counting and window short (10 min); do not add a per-contest global hard lockout (Option B) because it is weaponizable at contest start.
3. Resolve IP trust before keying by IP: decide which proxy header is trusted in the deployment (platform-provided) and ignore client-supplied `x-forwarded-for` chains otherwise. Without this, IP keying is bypassable by header spoofing.
4. Accept/document the in-memory limiter's per-instance weakness, or move counting to the database (attempt log table) if multi-instance deployment is in scope. DB-backed counting also enables the audit log below.
5. Pair with password strengthening guidance for contest creators (minimum length / warning on weak passwords) — rate limiting alone does not fix `123456`-class passwords.
6. Log failed attempts (contestId, ip/user, timestamp) for incident review; never log the submitted password.

Trade-off summary: A/C reduce single-source brute force materially with low legitimate-user impact if thresholds stay failure-only and windows short; they do not stop slow distributed guessing against weak passwords — hence item 5 matters as much as the limiter.

## Related decision items (from P0-B.1)
- **`lessons/generate`**: currently any authenticated user (6/min in-memory limit). Confirm intent or restrict by role.
- **Admin audit log candidates**: user delete & ticket adjustment, rejudge trigger, problem scoring-mode change, contest delete, publish-problems, redeem-code creation/deletion, gacha banner/card create/update/delete, world event edits. Recommend an `AuditLog` table written in the same transaction as the mutation.

## Status
P1 — DECISION REQUIRED. No code changed in this pass. On approval, implement behind the existing `checkRateLimit` pattern (relocated to a neutral lib) + regression tests (threshold → 429, success after failures below threshold, cross-contest isolation, shared-IP behavior documented).
