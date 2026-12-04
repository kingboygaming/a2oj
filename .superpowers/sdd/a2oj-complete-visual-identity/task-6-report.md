# Task 6 Report — Contests + Profile Redesign

## Scope
- `src/app/contests/**` (list, detail, problems, submissions, leaderboard)
- `src/app/leaderboard/**`
- `src/app/users/**` (public profile)
- `src/components/ActivityHeatmap.tsx`, `src/components/SkillDistribution.tsx`, `src/components/RankSummary.tsx`, `src/components/ContestNavigation.tsx`

## Changes
- **Contest navigation**: replaced legacy tokens with design-system tokens (`--ds-border`, `--ds-accent`, `--ds-muted`, `--ds-surface-2`, `--ds-text-strong`) while keeping the sliding indicator (transform-only) and tab semantics.
- **Activity heatmap** (`ActivityHeatmap.tsx`): rebuilt to the design system — `ds-panel`/`ds-panel-header`/`ds-panel-body`, Lucide icons instead of emoji, token-based success ramp, 16px cells (no negative-inset pseudo-element), smoother month-label spacing, focus-visible ring, and `motion-reduce` untouched behavior. Scroll region + `aria-label` preserved.
- **Skill distribution** (`SkillDistribution.tsx`): rewritten on `ds-panel` with Lucide category icons, token progress bars (`role="progressbar"` with `aria-valuemin/max/now/label`), transform-based fill (`scaleX`) instead of width animation, and preserved `SkillCategory` export used by `src/lib/user-stats.ts`.
- **Rank summary** (`RankSummary.tsx`): progress bar now has `role="progressbar"` + ARIA values; fill is transform-based (`scaleX`) with reduced-motion-safe transition.
- **Contest & profile pages**: already used `ds-page`/`ds-panel`/`ds-stat`/`ds-table`; verified consistency and localized labels. No contest logic, registration, password access, standings computation, or profile data changed.

## Verification
- `npx tsc --noEmit` — exit 0 (re-run after all component edits).
- `npx eslint src/components/ContestNavigation.tsx src/components/ActivityHeatmap.tsx src/components/SkillDistribution.tsx src/components/RankSummary.tsx` — exit 0.
- Browser QA (`ROUTES=contests,contest-detail,contest-problems,contest-leaderboard,standings,user-profile,users`, `LABEL=task6-final`, 8 viewports 1920×1080→360×800): **56/56 runs** `overflow=false`, `h1=1`, `consoleErrors=0`, `pageErrors=0`.
- Clipped text: **0** non-`sr-only` clips across 56 runs (heatmap false-positive clipping eliminated by removing the negative-inset pseudo-element and sizing cells to 16px).
- a11y (axe): `violations=0` on sampled routes at 1440×900 and 390×844.

## Notes / Residuals
- Heatmap uses a horizontally scrollable region at narrow widths (by design); document-level overflow stays false.
- No backend, schema, contest, or ranking behavior changed.
