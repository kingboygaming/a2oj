# A2OJ Sprint 2 WS-B — Security Decision Package (for Project Lead)

Date: 2026-12-25
Status: **DECISIONS REQUIRED** — nothing below is implemented; no production data touched.

---

## 1. Contest-password rate limiting

### Current state (verified)
`POST /api/contests/[id]/password`: same-origin + zod + bcrypt verify; unlimited unauthenticated attempts; wrong → 401, correct → access cookie. No counter/delay/lockout anywhere in the handler. Repo has an in-memory `checkRateLimit` helper (`src/lib/lesson/service.ts`, per-instance, sliding window), but **no client-IP helper exists** in `src/`.

### Proposal (Option C-lite from Sprint 1 recommendation)
- **Failure-only counting** (successes never count): two keys —
  - `contestPwIp:{contestId}:{ip}` — catches anonymous guessing from one source.
  - `contestPwUser:{userId}:{contestId}` — when a session cookie is present, tracks per-account.
- **Suggested starting threshold for approval:** 10 failures / 10 minutes per key → HTTP 429 + `Retry-After`. Legitimate entry is once per student per contest; 10 failures is far above typo tolerance and cuts single-source guessing to ~1.4k/day/key.
- **IP trust prerequisite:** decide the trusted proxy header for the deployment (e.g. platform-set header) and ignore client-supplied `x-forwarded-for` otherwise. Without this, IP keying is spoofable.
- **Decay:** sliding window naturally decays; no permanent lockout, no global per-contest budget (a global budget is weaponizable as entry-DoS at contest start).
- **Store:** in-memory helper is per-instance (multi-instance/serverless multiplies limits and resets on cold start). If deployment is multi-instance, DB-backed attempt log is preferable and doubles as audit trail.
- **Logging:** record failures (contestId, ip/user, timestamp) — never the submitted password.
- **Companion control:** minimum-strength guidance/warning when teachers set contest passwords (rate limiting does not save `123456`).

### Trade-offs
| Concern | Impact |
|---|---|
| Shared school NAT IP | Failure-only counting + short window keeps false positives rare; whole-class lockout only after 10 *failed* attempts from that IP in 10 min |
| Distributed guessing | Per-IP limits raise cost but don't stop slow distributed attacks on weak passwords → strength guidance matters equally |
| Bypass via header spoofing | Mitigated only by trusted-proxy decision (above) |
| Multi-instance | In-memory counters undercount; DB log fixes at some complexity cost |

**Decision needed:** approve threshold/keying/store, or accept current risk explicitly.

---

## 2. Contest-password rotation (impact of Sprint 1 standings leak)

### What happened
Until the Sprint 1 P0-E fix, `GET /api/contests/[id]/standings` returned each contest's `passwordHash` (bcrypt of SHA-256(password), cost 12) to unauthenticated callers. Anyone who fetched standings for a password contest during the exposure window could attempt offline dictionary/brute-force against weak contest passwords without rate limits.

### Impact assessment
- **Affected data:** all contests that ever had a password set and were listed via standings while the route existed in that form. Password hashes are not usable directly as credentials (cookie token is signed with the hash as key material — `signContestAccessToken(contestId, expiry, passwordHash)`; knowing the hash alone does not let an attacker forge a token without the server secret... note: token verification recomputes using stored hash, so hash knowledge + signing secret would be needed; offline password recovery is the realistic vector, strongest against short/guessable passwords).
- **Not affected:** user account passwords (separate hashes, never exposed by this route); registrations data (no evidence of exposure).
- **Residual risk:** moderate for contests with weak passwords that are still upcoming/reused; low for strong passwords (bcrypt-12 + sha256 pre-hash makes offline search expensive).

### Rotation plan (requires approval; NOT executed)
1. Inventory: list contests with `passwordHash != null` (query provided to ops at approval time; no data extracted in this pass).
2. Prioritize: upcoming contests first; ended contests lowest (rotate if password reused elsewhere — passwords are per-contest in schema, reuse is a human habit).
3. For each in-scope contest: set new password via existing contest edit flow → old access cookies invalidate automatically (verification is against current hash) — **side effect: students who already unlocked must re-enter**, and in-flight exams would be disrupted. Schedule outside exam windows, communicate beforehand.
4. Rollback: keep the previous hash privately during the change window to restore if entry failures spike; destroy after verification.
5. Communication draft (short): "Để tăng cường bảo mật kỳ thi, một số mật khẩu phòng thi đã được thay đổi. Học sinh truy cập lại contest bằng mật khẩu mới do giáo viên cung cấp. Không cần làm gì thêm ngoài việc nhập lại mật khẩu khi được yêu cầu."

**Decision needed:** rotate all / upcoming-only / risk-accept. No action taken in this sprint.

---

## 3. Admin audit log proposal (not implemented)

### Actions warranting audit (sensitive mutations)
User delete & ticket adjustment · contest delete · rejudge trigger · problem scoring-mode change · publish-problems · redeem-code create/delete · gacha banner/card create/update/delete · world event edits · achievement/card admin CRUD (lower priority).

### Minimal schema proposal
```
model AuditLog {
  id        String   @id @default(cuid())
  actorId   String
  actorRole Role
  action    String   // e.g. "user.delete", "contest.rejudge"
  resourceType String // "User" | "Contest" | ...
  resourceId String?
  outcome   String   // "SUCCESS" | "DENIED"
  metadata  Json?    // non-sensitive context only (counts, slugs) — NEVER passwords/tokens/hashes/secrets
  createdAt DateTime @default(now())
  @@index([actorId, createdAt])
  @@index([resourceType, resourceId])
}
```
- Write within the same transaction as the mutation where feasible; for denied privileged attempts, log outcome=DENIED (best-effort, non-transactional).
- Retention/privacy: retain ≥1 year proposed; actor ids are staff accounts; no student PII beyond resource ids. Review under school data policy before enabling.
- API: internal read (admin-only list endpoint) later; proposal only here.

### Other decision items carried over
- `lessons/generate`: open to any authenticated user (rate-limited 6/min). Confirm intent or restrict to teacher/admin.
- IDE runner enablement is env-driven; ensure production sets `ENABLE_IDE_DOCKER_RUN` deliberately.

**Independent QA: UNAVAILABLE.** No rate-limit, rotation, or audit-log code was implemented in Sprint 2 WS-B.
