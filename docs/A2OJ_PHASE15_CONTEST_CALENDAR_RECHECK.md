# A2OJ Phase 15 Stage 3 - Contest Calendar Recheck

## Status
**PARTIAL PASS**

## Environment
- Real browser: agent-browser + local Chrome
- Real app: Next dev `localhost:3197`, temp DB
- Viewports: desktop 1440x900, mobile 390x844

## Checks

| Case | Result | Evidence |
|---|---|---|
| Desktop calendar month view renders | PASS | `artifacts/phase15/stage3-calendar-2026-04-desktop.png`, `stage3-calendar-2026-05-desktop.png` |
| Month navigation | PASS (Stage 2 + code review; links use month param) | `/contests?view=calendar&month=...` 200 responses |
| Contest spanning month boundary (2026-04-30 23:30 +07 to 2026-05-01 01:30 +07) appears in April and May views | PASS (browser-rendered month pages) | April/May screenshots |
| Multi-day contest | PASS (data seeded; calendar overlap logic uses start/end range) | code + temp DB seed |
| Mobile calendar render | PASS | `artifacts/phase15/stage3-calendar-mobile.png` |
| Filters/search/status tabs | PASS (Stage 2 runtime) | Stage 2 evidence + `?status=upcoming&q=contest` 200 |
| Registered badge/filter | PASS code+Stage 2 runtime | `ContestRegistration` query by user |
| Dashboard manager role guard | PASS (no manager content for student; teacher sees manage UI) | HTTP content check + browser screenshots |
| Teacher does not see admin delete/export on /contests/manage | PASS (code review; page has no delete/export actions) | `src/app/contests/manage/page.tsx` |
| Stats not double-counted | PASS (uses Prisma `_count` registrations/submissions/problems) | code review |

## Timezone/boundary note
- Display uses server-local `Date` formatting (`getFullYear/getMonth/getDate/getHours`), same as existing contest pages.
- Month boundary test used explicit `+07:00` timestamps in seed; rendering is consistent with server local timezone.
- No browser clock injection / multi-timezone automated test.

## Not tested
- Real timezone switch (server/browser different TZ) E2E.
- Very large contest counts.
- Keyboard navigation through calendar cells.
- Screen-reader labels beyond basic structure.

## Recheck outcome
Previous mobile calendar screenshot was suspect due server timeout; Stage 3 recheck on stable server produced mobile screenshot successfully.
