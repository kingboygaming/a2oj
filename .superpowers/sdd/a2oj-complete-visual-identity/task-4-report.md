# Task 4 Report — Dashboard Redesign

## Scope
- `src/app/page.tsx`
- `src/app/ui-system.css`

## Changes
- **Information hierarchy / hero**: kept one clear overview. Logged-in hero now shows personal progress (`Tiến độ của bạn`) with solved/total count, AC rate, submission count, and a transform-only progress meter (`role="progressbar"`, `aria-valuenow/min/max`, `aria-label`). Progress uses existing `personalSolvedGroups` data; no new API/DB changes.
- **Active contest signal**: added `activeContest` query (`startAt <= now < endAt`, published) and show a compact “Contest đang diễn ra” card in the right rail with link to contest detail.
- **News summary mobile fix**: news `<summary>` title changed to `basis-full min-w-0 break-words ... sm:basis-0 sm:truncate` so long titles wrap on narrow viewports instead of clipping.
- **UI system tokens**: added `.ds-hero-progress`, `.ds-progress`, `.ds-progress-bar` (flat, accent fill, transform/opacity-friendly via width style only on bar element; no `transition: all`).

## Verification
- `npx tsc --noEmit` — exit 0.
- `npx eslint src/app/page.tsx` — exit 0.
- Browser QA (`ui-qa/audit.mjs`, `ROUTES=home`, `LABEL=task4-matrix`, 8 viewports 1920×1080→360×800): `overflow=false`, `h1=1`, `consoleErrors=0`, `pageErrors=0` on all viewports. `clipped=[]` after news summary fix (1024×768 initially clipped news title; fixed and rechecked).
- a11y (axe): 1440×900 `violations=0`, 390×844 `violations=0`.
- Logged-in check (`ui-qa/debug-login.mjs`, user `gv`): hero progress present with `role="progressbar"`, `aria-valuenow="0"`, `aria-valuemax="3"`, `aria-label="Đã giải 0 trên 3 bài tập"`, active contest link present, `overflow=false`, `clipped=[]` at 1440×900 and 390×844.

## Notes / Residuals
- Progress bar width is `0px` in the logged-in test account because that account has 0 solved problems; ARIA and layout verified. No visual regression observed.
- Pre-existing small tap-target audit warnings remain (4 targets reported by audit script) — not introduced by Task 4; to be addressed in QA/fix pass if critical.
- Task 4 does not address legacy game/admin axe violations tracked separately.
