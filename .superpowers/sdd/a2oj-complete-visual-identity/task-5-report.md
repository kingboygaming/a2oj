# Task 5 Report — Problemset + Problem Detail Redesign

## Scope
- `src/app/problems/page.tsx`
- `src/app/problems/[slug]/page.tsx`
- `src/components/SubmitPanel.tsx`
- `src/app/ui-system.css` (reading measure)
- Related already-styled surface checked: `src/app/problems/[slug]/submissions/page.tsx`

## Changes
- **Problemset discovery**: added an active-filter summary bar (“Đang lọc”) with individual removable filter chips (`Từ khóa`, `Độ khó`, `Tag`, `Trạng thái`) and “Xóa tất cả”. Fixed empty-state reset logic to use `hasFilters` (now includes `tag`). Localized eyebrow to `Kho bài tập`.
- **Problem detail**: localized practice badge (`Practice Contest` → `Luyện tập`), sample headings/select labels (`Sample test` → `Ví dụ mẫu`, `Sample N` → `Ví dụ N`, `Input / Output` → `Dữ liệu vào / Kết quả`), and wrapped the markdown statement in `.problem-statement` with a `.problem-md` reading measure.
- **Reading measure**: added `.problem-statement .problem-md { max-width: 68ch; line-height: 1.75; }` to `ui-system.css` so long statements stay editorial and readable on wide screens.
- **Editor**: localized `Ready` → `Sẵn sàng`; no behavior, Monaco integration, contest/practice submission logic, or API changes.

## Verification
- `npx tsc --noEmit` — exit 0.
- `npx eslint src/app/problems/page.tsx "src/app/problems/[slug]/page.tsx" src/components/SubmitPanel.tsx` — exit 0.
- Browser QA (`ROUTES=problems,problem-detail,problem-submissions`, `LABEL=task5-matrix`, 8 viewports 1920×1080→360×800): 24/24 runs `overflow=false`, `h1=1`, `consoleErrors=0`, `pageErrors=0`.
- Clipped-text check: `[]` for all 24 runs after excluding intentional `sr-only` labels.
- a11y (axe): `violations=0` on `problems` and `problem-detail` at 1440×900 and 390×844.
- Filter-chip behavior check (`ui-qa/task5-filter-check.mjs`): `/problems?difficulty=EASY&q=a` renders chips with correct removal hrefs; detail page statement width 520px with `max-width: 643px` measure; `overflow=false`.

## Notes
- Problem statement markdown styling lives in `globals.css` (`.problem-md`); Task 5 only adds the measure wrapper, keeping existing typography.
- No backend, schema, judge, or submission behavior changed.
