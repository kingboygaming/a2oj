# A2OJ Phase 15 Stage 4 - Manual Browser E2E

## Status
**PARTIAL (real browser used; login form submit and real toggle click not fully confirmed due automation limitations)**

## Environment
- agent-browser 0.45.0 + local Chrome
- Next dev `localhost:3198`, temp DB `tmp/phase15-stage4.db`

## Attempted flow
1. Opened `/login` in real browser: PASS.
2. Filled username/password and clicked "Đăng nhập" (real agent-browser click): click executed but page did not navigate. Likely React controlled-input state not updated by `fill` in this automation path; not confirmed as product bug.
3. Logged in via in-browser API fetch (session cookie set): PASS (200). This was used to continue session-dependent checks.
4. Opened `/study/ok-track` as student: page rendered, but progress toggle not shown in snapshot after navigation; direct browser-context API call confirmed session valid (`POST /api/study/progress` => 400 "assignmentProblemId required", not 401).
5. Real click on progress toggle: NOT CONFIRMED in this run (could not obtain toggle in rendered snapshot after API-login navigation). In Stage 3, ref click did not trigger handler but JS dispatch did and reload showed persisted state.

## What is verified
- Study page renders in browser.
- Authenticated API progress mutation works from browser context (same-origin).
- Stage 3 browser evidence still valid for teacher manage/list/detail and student no-report/no-manage view.

## Not PASS
- "Login bằng form" end-to-end in this run.
- "Click trực tiếp progress toggle" end-to-end in this run.

## Required manual confirmation
- Human/manual browser: login form submit, click "Đánh dấu xong", reload, confirm "Bỏ đánh dấu"/persisted state.
