# A2OJ Phase 15 - Contest Calendar QA (Branch A)

## Status
**PARTIAL PASS (runtime smoke + browser evidence; no independent subagent QA)**

## Scope
- Contest calendar view on `/contests` (no schema change).
- Status/search filters.
- Registered filter for logged-in users.
- Responsive calendar layout.

## Changes
- `src/app/contests/page.tsx` (rewritten): added query filters (`q`, `status`, `view`, `month`), status tabs, month calendar grid (Mon-first), month navigation, contest-day mapping by start/end overlap, registered badge/filter (from existing `ContestRegistration`), direct links to contest detail.
- No schema changes. No judge/submission/grading code changes.

## Checks
- `npx tsc --noEmit`: PASS.
- `npx prisma validate --schema prisma/schema.prisma`: NOT RUN in Branch A (no schema change; previously PASS in Phase 13/14 baseline).

## Runtime smoke (temp local DB only)
- Temp DB: `tmp/phase15-branchA.db` (SQLite, prisma db push). Seeded 3 contests (ongoing/upcoming/ended) + 2 users + 1 registration.
- Dev server: `http://localhost:3196` with `DATABASE_URL=file:./tmp/phase15-branchA.db`, `JUDGE_MODE=mock`.
- HTTP/runtime logs:
  - `GET /contests 200`
  - `GET /contests?view=calendar 200`
  - `GET /contests?status=upcoming&q=contest 200`
  - `GET /contests/manage 200` (after login)

## Browser evidence (agent-browser + local Chrome)
- Desktop list: `artifacts/phase15/contests-list-desktop.png`
- Desktop calendar: `artifacts/phase15/contests-calendar-desktop.png`
- Desktop filtered (status=upcoming, q=contest): `artifacts/phase15/contests-filter-desktop.png`
- Mobile calendar attempt: `artifacts/phase15/contests-calendar-mobile.png` (screenshot command saved file but dev server timed out during mobile navigation; mobile result should be rechecked).

## What was verified
- Calendar renders real contest data grouped by day.
- Month navigation links generated (prev/next/today).
- Status/search filters work via query params and server-side filtering.
- Registered status shown/counted when logged in.
- Links go to contest detail.

## Not tested / gaps
- No independent subagent QA.
- No timezone edge-case browser test (logic uses same local server time formatting as existing contests list).
- No long multi-month dataset test.
- Mobile calendar not fully re-verified after server timeout.
- No production DB used.

## Risks / notes
- Calendar day matching uses local server date boundaries (consistent with existing display). If deployment timezone differs from expected user timezone, display semantics remain same as existing contest pages.
- No schema migration.
