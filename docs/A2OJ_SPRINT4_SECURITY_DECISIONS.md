# A2OJ Sprint 4 WS-A — Project Lead Decision Gate

Date: 2026-12-25
Status: **PENDING ×3** (re-verified; no approval record exists, sprint continuation not treated as approval)

| # | Decision | State | Package |
|---|---|---|---|
| 1 | Contest-password rate-limit (failure-only, IP+contest & user+contest keys, suggested 10/10 min) | **PENDING** — also needs trusted-proxy/IP source decision before any IP keying | `docs/A2OJ_SPRINT2_SECURITY_DECISION_PACKAGE.md` §1 |
| 2 | Password rotation after historical `passwordHash` standings leak | **PENDING** — exposure was hash-only (bcrypt-12 over SHA-256), no plaintext evidence; rotation plan + comms draft ready, nothing rotated | Sprint 2 package §2; Sprint 3 decisions doc |
| 3 | Admin audit log (schema/event scope/retention) | **PENDING** — proposal only; no schema created, no logging added | Sprint 2 package §3 |

No code implemented under WS-A in Sprint 4. Production passwords/registrations untouched.
