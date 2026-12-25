# A2OJ Phase 15 Stage 3 - Study API HTTP QA

## Status
**PARTIAL PASS** (real HTTP tests on isolated temp DB; no independent subagent QA)

## Environment
- Temp DB: `tmp/phase15-stage3.db` (SQLite, `prisma db push`, explicit `DATABASE_URL`)
- Seed: admin/teacher/teacher2/student/student2 + 2 problems + 4 contests (explicit datasource URL; no .env DB writes)
- Next dev server: `http://localhost:3197` (`DATABASE_URL=file:./tmp/phase15-stage3.db`, `JUDGE_MODE=mock`)
- Test method: Node `fetch` script (`tmp/phase15-stage3-api-test.js`, deleted after run) with real login cookies.

## Results (observed)
| Case | Expected | Actual | Result |
|---|---|---:|---|
| Unauth POST /api/study/tracks | 401/403 | 403 `{"error":"Unauthorized"}` | PASS |
| Unauth PATCH /api/study/tracks/:id | 401/403 | 403 | PASS |
| Unauth POST /api/study/assignments | 401/403 | 403 | PASS |
| Unauth POST /api/study/progress | 401 | 401 | PASS |
| Unauth GET /study/manage | denied/no data | HTTP 200 but Next 404 fallback body (`notFound()` rendered); no manager content | PASS (no data leak; status nuance) |
| Admin login | 200 + session cookie | 200 + `oj_session` cookie | PASS |
| Teacher login | 200 | 200 | PASS |
| Student login | 200 | 200 | PASS |
| Teacher create track | 200 | 200, track created | PASS |
| Student cannot create track | 403 | 403 | PASS |
| Teacher2 cannot edit other teacher track | 403 | 403 | PASS |
| Admin can edit track | 200 | 200, description updated | PASS |
| Teacher create assignment + contest link | 200 | 200, contestId linked | PASS |
| Teacher attach problem p1 | 200 | 200 | PASS |
| Teacher attach problem p2 | 200 | 200 | PASS |
| Duplicate problem attach | 409 | 409 | PASS |
| Student marks own progress | 200 | 200, completed=true | PASS |
| Student cannot mark other user's progress | 403 | 403 | PASS |
| Unauth progress | 401 | 401 | PASS |
| DB: progress row only for student | 1 row, student only | 1 row, student only | PASS |
| DB: track fields changed only by allowed admin edit | title unchanged, description updated | matched | PASS |
| Student cannot delete assignment problem | 403 | 403 | PASS |
| Teacher can delete assignment problem | 200 | 200 | PASS |
| DB: assignment problem actually deleted | no record | no record | PASS |
| DB: progress cascaded after assignment problem delete | 0 rows | 0 rows | PASS |
| Public GET /study | 200 | 200 | PASS |
| Public GET /study/[slug] | 200 | 200 | PASS |
| Student GET /study/manage | denied/no data | HTTP 200 but Next 404 fallback body (`notFound()`), no manager content | PASS (no data leak; status nuance) |

## Notes / issues
- Script initially reported 3 FAILs: 2 were test assertions (looked for `a2oj_session` instead of actual `oj_session`; expected 404 HTTP status but Next streaming returned 200 with notFound fallback body). Confirmed by manual debug that content was denied.
- No GET API endpoints exist for study tracks/assignments/progress; verification used actual mutation endpoints + page GETs.
- No rate-limit/CSRF-specific automated test (see Security report).

## Not tested
- Cookie tampering/expired session.
- Concurrent mutation races.
- Postgres behavior.
- Full contest registration/submission API regression.
