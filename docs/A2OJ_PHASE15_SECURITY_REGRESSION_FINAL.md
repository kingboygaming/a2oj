# A2OJ Phase 15 Stage 5 - Security Regression (Final)

## Status
**PASS (targeted P0 regression on isolated temp DB; same-session, not independent QA)**

## Environment
- Temp SQLite DB: `tmp/phase15-stage5.db` (prisma db push, explicit DATABASE_URL; deleted after run)
- Next dev: `localhost:3199` (`DATABASE_URL=file:./tmp/phase15-stage5.db`, `JUDGE_MODE=mock`)
- Node fetch script: `tmp/phase15-stage5-security-test.js` (deleted after run)

## Cases (18 PASS / 0 FAIL)
| Case | Result |
|---|---|
| Missing Origin blocked (POST /api/study/tracks) | PASS 403 |
| Cross-origin blocked (POST /api/study/tracks) | PASS 403 |
| Cross-origin PATCH blocked | PASS 403 |
| Cross-origin DELETE blocked | PASS 403 |
| Cross-origin progress blocked | PASS 403 |
| Track unchanged after rejected requests | PASS |
| No progress rows created by rejected requests | PASS |
| Same-origin self progress works | PASS 200 |
| Student cannot mutate other user progress | PASS 403 |
| Teacher cannot mutate student progress (policy) | PASS 403 |
| Admin cannot mutate other user progress (policy) | PASS 403 |
| Student cannot PATCH track | PASS 403 |
| Student cannot create assignment | PASS 403 |
| Student page has no report heading | PASS |
| Track creator teacher sees report heading | PASS |
| Missing assignmentProblemId rejected | PASS 400 |
| DB has only self progress row after attempts | PASS |

## Also verified
- `npx tsc --noEmit`: PASS (post Stage 4 fixes)
- `npx prisma validate --schema prisma/schema.prisma`: PASS

## Not covered
- Full fuzz/payload abuse, rate limit, CSRF token (not project pattern).
- Non-study API regression (no code changed).
- Production/Postgres behavior.
