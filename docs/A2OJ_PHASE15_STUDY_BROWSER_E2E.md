# A2OJ Phase 15 Stage 3 - Study Browser E2E

## Status
**PARTIAL PASS** (real browser + real local server; some steps API-assisted; no independent subagent QA)

## Environment
- Browser: `agent-browser 0.45.0` + local Chrome
- App: `http://localhost:3197` (Next dev, temp DB `tmp/phase15-stage3.db`)
- Accounts: teacher/student (seeded)

## Flows executed

### Teacher (browser)
1. Login as teacher via `/login` UI form: **PASS** (redirected to home).
2. Open `/study/manage`: **PASS** (page rendered, existing track visible).
3. View existing StudyTrack/WeeklyAssignment/problem/contest link: **PASS** (data created earlier via HTTP API visible in UI).
4. Attach problem via UI ("Gắn bài" for Max Two): **PASS** (UI action completed; later API re-attach also confirmed HTTP 200).
5. View `/study` list: **PASS**.
6. View `/study/on-tap-hk2` detail with teacher report: **PASS** (report table visible).

Screenshots:
- `artifacts/phase15/stage3-study-manage-desktop.png`
- `artifacts/phase15/stage3-study-list-desktop.png`
- `artifacts/phase15/stage3-study-detail-teacher-desktop.png`

### Student (browser)
1. Login as student: **PARTIAL**. Initial form click did not redirect; login succeeded via in-browser `fetch('/api/auth/login')` (200, cookie set). Likely form submit interaction issue during automation; auth endpoint itself PASS.
2. Open `/study/on-tap-hk2`: **PASS**.
3. Confirm no "Quản lý" link / no teacher report section: **PASS** (student view shows only own progress controls/content).
4. Confirm AC problem shows no manual toggle (Sum A+B has AC): **PASS**.
5. Confirm non-AC problem shows toggle: **PASS** ("Đánh dấu xong").
6. Mark progress: **PARTIAL**. `agent-browser` ref click did not trigger React handler (no POST in logs). JS dispatch and direct browser-context fetch to `/api/study/progress` returned 200; page reload showed "Bỏ đánh dấu" persisted. Product API+render PASS; browser-click automation path inconclusive.
7. Reload persistence: **PASS** ("Bỏ đánh dấu" shown after reload).
8. Toggle off via JS dispatch: **PASS** (POST /api/study/progress 200 observed in logs).

Screenshots:
- `artifacts/phase15/stage3-study-detail-student-actual.png`
- `artifacts/phase15/stage3-study-progress-marked.png`

## Not tested
- Full create-track/create-assignment form submission via UI (track/assignment were pre-created by HTTP API; UI displayed them).
- Mobile study pages.
- Teacher report after student marks progress (report was visible in teacher view earlier; not rechecked post-toggle in same browser session).
- Empty/error/loading states.
- Keyboard-only flow.
