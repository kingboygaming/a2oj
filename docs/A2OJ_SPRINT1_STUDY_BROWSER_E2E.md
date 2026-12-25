# A2OJ Sprint 1 P0-D — Study Browser E2E

Date: 2026-12-25
Status: **BLOCKED** (physical real-click evidence requires a human operator; not faked)

## What was NOT done
No physical browser click, and no browser-automation click, was executed in this pass. Direct HTTP requests and SSR page fetches (used in `docs/A2OJ_SPRINT1_STUDY_HTTP_QA.md`) are **not** browser-click evidence and are not presented as such. No JavaScript dispatch was used.

## Code-read evidence (static only)
- Toggle component exists: `src/components/StudyProgressToggle.tsx` — client button, optimistic `useState`, POSTs to `/api/study/progress` with `{assignmentProblemId, completed}`, disables itself with "Tự động từ AC" when the problem is AC'd (`disabled` prop from page when `ac` is true).
- Track page (`src/app/study/[slug]/page.tsx`) wires `initialDone` from server-fetched manual progress; reload persistence follows from server state (same query path exercised over HTTP).

## Human E2E steps required to close (Project Lead / QA operator)
1. Start app against a **non-production** DB with seeded teacher + student accounts.
2. Teacher: login → open Study management → create track → add assignment → attach problem → publish track.
3. Student: login → open track → click the progress toggle **with a real mouse/touch click** → verify visual state flips.
4. Reload the page → verify done-state persisted; click again to untoggle → reload → verify reverted.
5. Teacher: reopen track → verify report shows the student's updated count; student view must not show the report.
6. Repeat toggle check at mobile width (~390px) for layout/tap usability.
7. Record: screenshots per step + browser/viewport, or a short screen recording. JS-dispatch/API-only evidence does not satisfy this item.

## Classification
- Physical click E2E: **BLOCKED** (needs human).
- API/SSR HTTP verification of identical server behavior: PASS (see `docs/A2OJ_SPRINT1_STUDY_HTTP_QA.md`).
- Independent QA verdict: UNAVAILABLE.
