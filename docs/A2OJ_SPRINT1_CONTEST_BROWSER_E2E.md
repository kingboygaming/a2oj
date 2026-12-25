# A2OJ Sprint 1 P0-E — Contest Browser E2E

Date: 2026-12-25
Status: **BLOCKED** (no physical or automation click evidence produced; HTTP/API evidence is not presented as browser evidence)

## Not executed
No browser session was driven in this pass (no physical click, no automation click, no JS dispatch). The server behavior behind every step below was verified over HTTP in `docs/A2OJ_SPRINT1_CONTEST_HTTP_QA.md`; UI interaction (calendar toggle, month navigation, buttons, responsive layout) remains unverified visually.

## Human/automation checklist to close
1. Student opens contest list (desktop 1440 + mobile 390): contests render, status tabs filter correctly.
2. Student toggles calendar view; navigates months; multi-day contest appears on correct days at month boundary.
3. Student registers for a contest (real click) → registration state persists after reload.
4. Student opens a password contest → enters wrong password (error shown), then correct password → detail unlocks; reload keeps access per cookie policy.
5. Student opens future contest → problems hidden; opens started unlocked contest → problems visible.
6. Teacher opens management dashboard → creates/edits **own** contest; attempts to open edit for another teacher's contest → denied/not-found UX.
7. Admin opens contest management → sees all contests; publish/rejudge actions gated as expected.
8. Leaderboard page renders standings for a contest with submissions; student submissions history shows own rows only.
9. Responsive: 390/768/1280/1440 screenshots of list, detail, manage pages.

Record per step: interaction type (physical/automation), browser, viewport, screenshot or short recording. JS dispatch or direct API calls do not satisfy physical-click criteria.

## Classification
- Browser E2E: BLOCKED (needs operator)
- HTTP API verification: PASS (see HTTP QA doc)
- Independent QA: UNAVAILABLE
