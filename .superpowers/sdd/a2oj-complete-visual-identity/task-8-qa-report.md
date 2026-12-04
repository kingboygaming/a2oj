# Task 8 Report — Visual QA Cycle 1 → Critical Fixes

## Scope
Browser QA of the redesigned surfaces at the eight required viewports, followed by fixes for critical visual defects found.

## Method
- `ui-qa/audit.mjs` + `agent-browser` against the dev server at `http://localhost:3000`.
- Viewports: 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800.
- Per run: full-page screenshot, document/element overflow, H1 count, clipped text, small targets, console errors, page errors, axe-core at 1440×900 and 390×844.
- Evidence: `ui-qa/final-cycle1-a` (80 observations), `ui-qa/final-cycle1-b` (72 observations).

## Result
- **152/152 core route/viewport observations clean**: 0 route failures, 0 horizontal overflow, 0 console errors, 0 page errors, 0 axe violations.
- Extended surfaces were covered in the cycle-2 pass (`final-cycle2-ext`).

## Critical fixes landed during/after cycle 1
- **Marketplace mobile tabs**: removed equal-width sliding tabs that collapsed labels to ~14px; replaced with a horizontally scrollable, non-truncated 44px tab row in `MarketplaceHeader.tsx`. Recheck: `market` at 1440×900 / 390×844 / 360×800 → 0 clipped text, 0 overflow, 0 violations.
- **Heatmap clipping**: removed the negative-inset pseudo-element that made every heatmap cell report clipped; rebuilt cells at 16px. Recheck: `user-profile` at 8 viewports → 0 clips.
- **News summary clipping** on narrow widths: wrapping/truncation rules applied in the dashboard.
- **Contest navigation tokens**: migrated to `--ds-*` so contrast and borders match the shell in all themes.
- **Light-theme contrast**: discovered after the theme matrix pass, fixed in Task 9 (see task-9 report).

## Residuals
- Intentional `truncate` ellipsis on long external wiki URLs is retained and excluded from defect counting.
- Two minor motion cleanups remain deferred (nav underline `box-shadow`, account menu `max-height`); neither uses `transition: all` and neither affects layout.
