# A2OJ Phase 15 Stage 5 - Browser E2E (Final)

## Status
**PARTIAL** (real browser evidence; login-form submit and real toggle click not fully confirmed)

## Environment
- agent-browser 0.45.0 + local Chrome
- Next dev `localhost:3199`, temp DB `tmp/phase15-stage5.db`
- Seed: admin/teacher/student/student2, problem, contest, track `t1`, assignment, assignment problem

## Evidence

### Student
- Student session established in browser (API login 200; browser-context POST /api/study/progress returned 400 "assignmentProblemId required", proving authenticated session).
- Opened `/study/t1` as student: page rendered with assignment/problem and "Đánh dấu xong" button. Screenshot: `artifacts/phase15/stage5-progress-before-click.png`.
- Real click attempted on "Đánh dấu xong" (`agent-browser click @ref`): no POST /api/study/progress observed in server logs; no UI state change. Screenshot: `artifacts/phase15/stage5-progress-after-click.png`.
- Diagnosis: React handlers appear attached (JS `element.click()` previously triggered POST in Stage 4 run; Stage 5 observed same symptom). agent-browser physical click did not trigger React handler; not claimed as product PASS.
- Direct access to `/study/manage` as student: denied (404 page). Screenshot: `artifacts/phase15/stage5-student-manage-denied.png`.

### Teacher
- Teacher session established (API login 200).
- Opened `/study/manage`: accessible, management UI rendered. Screenshot: `artifacts/phase15/stage5-teacher-manage.png`.
- Teacher track detail/report access: HTTP evidence PASS in security script (creator sees report heading); browser navigation to `/study/t1` returned 200 in logs but browser daemon lost connection before screenshot.

### Login form
- Real click on "Đăng nhập" performed after keyboard typing into fields; page remained on `/login` (no redirect). Likely React controlled-input state not updated by automation typing/fill; product bug not proven. API login works.

## PASS/FAIL summary
| Case | Verdict |
|---|---|
| Student denied from /study/manage | PASS |
| Teacher can open study manage | PASS |
| Student sees assignment page | PASS |
| Login form real click submits | PARTIAL (not confirmed) |
| Progress toggle real click mutates/persists | PARTIAL (not confirmed via physical click; API+JS+reload persistence confirmed earlier) |
| Reload persistence after real click | NOT TESTED (mutation not triggered by physical click) |

## Required for PASS
- Human/manual browser run: login form submit, click toggle, reload confirm persistence.
