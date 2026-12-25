# A2OJ Sprint 3 WS-A — Security Decision Resolution

Date: 2026-12-25
Status: **ALL THREE DECISIONS PENDING** — no Project Lead approval was found recorded (repo docs, sprint briefs). Continuing the sprint was **not** treated as approval. Nothing was implemented under WS-A.

## Decision 1 — Contest-password rate limiting: PENDING
- Proposal stands as in `docs/A2OJ_SPRINT2_SECURITY_DECISION_PACKAGE.md`: failure-only counting; keys `contestPwIp:{contestId}:{ip}` and `contestPwUser:{userId}:{contestId}`; suggested 10 failures/10 min → 429 + Retry-After; successes never count.
- Prerequisites unresolved: (a) trusted proxy/IP source for deployment (no IP helper exists in `src/`); (b) store choice (in-memory per-instance helper exists in `src/lib/lesson/service.ts` vs DB-backed counters for multi-instance).
- No code changed. Brute-force exposure remains as previously assessed.

## Decision 2 — Contest-password exposure (standings leak): impact refined, rotation PENDING
- **Exposure was of `passwordHash`, not plaintext passwords.** No evidence any plaintext contest password was ever returned by an API. The hash is bcrypt(cost 12) over SHA-256(password); recovery requires offline guessing, expensive for strong passwords, feasible for weak ones (short/common).
- Hash knowledge alone does not forge access cookies: tokens are signed with server-side material and verified against the stored hash (`src/lib/auth.ts`).
- Affected set = contests with a password set at any time the standings route served the unsanitized payload. Rotation plan (inventory → prioritize upcoming → rotate via contest edit → old cookies invalidate → rollback window → comms draft) is in the Sprint 2 package. **No rotation performed; production data untouched.**
- Decision needed: rotate all / upcoming-only / accept risk.

## Decision 3 — Admin audit log: PENDING
- Scope stays proposal-only: sensitive admin mutations (user delete/ticket adjust, contest delete, rejudge, scoring-mode change, publish-problems, redeem-code CRUD, gacha banner/card CRUD, world events), schema as drafted in Sprint 2 package (`AuditLog` with actor/action/resource/outcome/metadata/timestamp; no secrets).
- Retention, actor identity source, and read-access policy still need approval. No schema created, no log writing added.

## Evidence for "pending"
Sprint 3 brief instructs not to infer approval from continuation; no approval record exists in `docs/A2OJ_SPRINT2_SECURITY_DECISION_PACKAGE.md` or the sprint briefs. All three items therefore remain **PENDING — DECISION REQUIRED**, with complete packages ready for sign-off.
