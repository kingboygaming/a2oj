# A2OJ Phase 15 Stage 4 - Security Regression

## Status
**PASS (targeted HTTP regression on isolated temp DB)**

## Environment
- Temp DB: `tmp/phase15-stage4.db` (deleted after run)
- Next dev: `localhost:3198`, `DATABASE_URL=file:./tmp/phase15-stage4.db`, `JUDGE_MODE=mock`
- Script: `tmp/phase15-stage4-security-test.js` (deleted after run)
- No .env DB writes.

## Results
| Check | Result |
|---|---|
| Missing Origin rejected (mutation) | PASS (403) |
| Cross-origin rejected (track create) | PASS (403) |
| Cross-origin rejected (progress) | PASS (403) |
| Cross-origin rejected (delete) | PASS (403) |
| Same-origin valid mutation works | PASS (200) |
| Unauthenticated mutation rejected | PASS (403) |
| Student cannot create track | PASS (403) |
| Student can mark own progress | PASS (200) |
| Student cannot mark other user's progress | PASS (403) |
| Teacher cannot mark other user's progress (new policy) | PASS (403) |
| Admin cannot mark other user's progress (current policy) | PASS (403) |
| DB unchanged after rejected cross-origin create/progress | PASS |
| DB unchanged after rejected cross-origin delete | PASS |
| Only self progress row exists after all attempts | PASS |
| Valid delete works | PASS |

## Additional checks
- `npx tsc --noEmit`: PASS after fixes.
- `npx prisma validate --schema prisma/schema.prisma`: PASS (unchanged schema).

## Not tested
- CSRF token mechanism (not used by project; same-origin guard used).
- Rate limiting.
- Full fuzz/input validation suite.
- Browser cookie-based CSRF proof-of-concept in real browser.
- Regression of non-study contest/problem APIs after no code changes.
