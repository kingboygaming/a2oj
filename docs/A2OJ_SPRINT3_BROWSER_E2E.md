# A2OJ Sprint 3 WS-B — Browser E2E (automation-executed, physical still blocked)

Date: 2026-12-25
Interaction type: **Browser automation clicks** (headed in-app browser via automation tools) — **NOT** physical human clicks. JS dispatch was not used for the toggle/register actions (element click tool used); direct API was used only to seed/verify the database around the browser session.

## Environment
- Next dev server on `localhost:3199`, isolated temp DB on D: (`tmp/sprint3-e2e.db`, schema pushed, seeded: admin/teacher/student, published problem, published study track+assignment), `JUDGE_MODE=mock`. Server and DB artifacts deleted after the session; browser tab closed.

## Executed flows (automation)
1. **Login (student):** opened `/login`, filled username/password fields, clicked "Đăng nhập" via automation click → button changed to "Đã đăng nhập" (disabled), session established (account menu appeared in sidebar).
2. **Study progress toggle:** navigated to `/study/e2e-track` → progress badge `0/1`; clicked toggle button "Đánh dấu xong" (automation click) → pending state → settled at `1/1 hoàn thành`, label "ĐÃ ĐÁNH DẤU", toggle became "Bỏ đánh dấu".
3. **Reload persistence:** browser reload (ignoreCache) → still `1/1`, "ĐÃ ĐÁNH DẤU", "Bỏ đánh dấu" rendered from server state. Independent DB check afterwards: `studentProgress` count = **1** for the seeded student.
4. **Contest registration:** seeded a started password-less contest via DB; opened `/contests/e2e-contest`, clicked "Đăng ký thi" (automation) → pending "Đang đăng ký..." → success (button/state changed; server log `POST /api/contests/{id} 200`). DB check: `contestRegistration` count = **1**.

## Classification (honest)
- Browser **automation** click flows (login, study toggle + reload persistence, contest registration): **PASS (automation evidence)**.
- **Physical human click** (Phase 15 P15-BLK-001/002 acceptance as originally specified): **still BLOCKED** — automation evidence does not satisfy a physical-click criterion. The remaining human checklist (Sprint 2 doc) still applies for formal closure: responsive viewports (390/768/1280/1440 screenshots), calendar toggle/month navigation, password-contest unlock flow in browser, teacher manage flows.
- Independent QA: UNAVAILABLE.

## Notes
- First Dev-compile made register request slow (~6s) but completed 200 — dev-mode artifact, not a product defect.
- No console-error harvest was recorded; flows completed without visible error states in snapshots.
