# A2OJ Sprint 4 WS-B — Human E2E Status & Automation Evidence

Date: 2026-12-25
Physical human E2E: **BLOCKED** (no operator assigned/provided). Browser **automation** additional flows PASS (labeled automation, not physical).

## Automation executed this sprint (isolated temp DB, server on D:, artifacts deleted)
Environment: Next dev :3199, seeded student/teacher/admin, started password contest (`secret123`), `JUDGE_MODE=mock`.
1. **Login:** filled form + automation click "Đăng nhập" → session established (sidebar showed account section).
2. **Password gate (wrong):** opened `/contests/e2e-pw-contest` as student → locked view with password form; filled wrong password + clicked "Mở contest" → alert "Mật khẩu contest không đúng.", still locked.
3. **Password gate (correct):** filled correct password + click → unlocked: content region shows problem list "A / P1".
4. **Calendar:** `/contests` → clicked "Lịch" → calendar month view ("Tháng 12/2026", contest chip present); clicked "Tháng sau" → URL `month=2027-01`, heading "Tháng 1 / 2027".
Note: seed-side registration insert errored (Prisma `createMany` at seed line 21) so the contest showed 0 participants; password-gate browser evidence is unaffected. Recorded for honesty; not a product finding.

Prior automation (Sprint 3): study toggle click + reload persistence (DB-verified), contest registration click. Combined automation coverage: login, study toggle+persist, contest register, password wrong/correct, calendar toggle + month navigation.

## Still BLOCKED (needs human operator)
- Physical mouse/touch clicks for the same flows (Phase 15 acceptance wording).
- Responsive visual QA: 390/768/1280/1440 screenshots (list, detail, manage, study).
- Teacher manage-flow clicks (create/edit own contest), admin flows in browser.

## Handover checklist (short form for operator)
Use Sprint 2 consolidated checklist (`docs/A2OJ_SPRINT2_BROWSER_E2E.md`) on a non-prod DB; record interaction type (physical), browser/viewport, screenshots or recording per step. JS dispatch / API calls do not close physical items.
