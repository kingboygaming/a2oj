# A2OJ Sprint 2 WS-C — Browser E2E & Responsive QA

Date: 2026-12-25
Status: **BLOCKED** (owner: not yet assigned — Project Lead to name operator)

## Evidence produced in Sprint 2
None at browser level. No physical click and no browser-automation session was executed. All Sprint 1/2 HTTP evidence (`docs/A2OJ_SPRINT1_STUDY_HTTP_QA.md`, `docs/A2OJ_SPRINT1_CONTEST_HTTP_QA.md`, `docs/A2OJ_SPRINT2_SECURITY_COVERAGE.md`) is direct-API/SSR evidence and is **not** browser-click evidence.

## Consolidated human checklist (from Sprint 1 study + contest docs)
### Study
1. Teacher login → manage: create track, assignment, attach problem, publish.
2. Student opens track → **real click** progress toggle → state flips.
3. Reload → persisted; click again → reverts after reload. (AC'd problem shows "Tự động từ AC".)
4. Teacher report visible to creator/admin only; student sees no report.
5. Mobile 390px: toggle tappable, layout intact.

### Contest
6. Student: list renders; status tabs filter; calendar/list toggle; month navigation incl. multi-day contest across month boundary.
7. Student registers (real click) → state persists after reload.
8. Password contest: wrong password error → correct password unlocks → reload retains access; future contest problems hidden.
9. Teacher: own contest edit works; another teacher's contest edit denied.
10. Admin: management visible; publish-problems/rejudge gated.
11. Leaderboard + own submissions history render.
12. Responsive screenshots 390/768/1280/1440 for list, detail, manage, study pages.

## Recording requirements per step
Interaction type (physical click / automation click — labeled honestly), browser + version, viewport, screenshot or short recording. JS dispatch and direct API calls do not satisfy physical-click items.

## Classification
- Physical/automation browser E2E: **BLOCKED** (no operator assigned; needs human or approved automation environment with labeled methodology)
- Underlying API/SSR behavior: PASS (HTTP evidence, Sprint 1/2 docs)
- Independent QA: UNAVAILABLE
