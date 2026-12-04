# A2OJ Design Redesign — Evidence Pack

This directory holds the visual evidence for the **A2OJ Ledger / Instrument Panel** redesign (2026-12-04). It is the human-review counterpart to the six markdown reports at the repository root.

## Directory map

| Directory | What it contains |
|---|---|
| `baseline/` | 80 full-page screenshots of the **pre-redesign** build ("The Record"), 10 routes × 8 viewports. Copied from `ui-qa/round2-after/` (unchanged evidence). |
| `design-exploration/` | 33 screenshots of the direction in progress: dark/light/lgbt themes, rail at 1920/1280, breakpoints 1279/1150/1100, tablet/mobile widths, mobile drawer, rail active states, and representative pages. Includes `evidence.json` with measured geometry. |
| `implementation/` | 31 component-level evidence images: rail active states (full page and 236px crops), breadcrumb strips, 1100/1150/1279 header tiers, mobile drawer and tab bar, roadmap sticky layout, representative pages, and three themes. |
| `final/` | 152 full-page screenshots of the **post-redesign** build, 19 routes × 8 viewports, organised into `desktop/`, `tablet/`, `mobile/`. Includes the audit `results.json` summary alongside. |
| `comparisons/` | Before/after sheets composed from `baseline/` and `final/`, cropped to the above-the-fold viewport. |

## Capture method

- Engine: `agent-browser` CLI driven by `ui-qa/audit.mjs` (full sweep) and `ui-qa/evidence.mjs` (exploration).
- Viewports: 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800.
- Each audit run records: document width/scroll width, horizontal overflow, overflow-right elements, clipped text, small targets, unlabeled inputs, missing image alt text, heading count, console errors, page errors, and axe results at 1440 and 390.
- Screenshots are full-page PNGs unless noted.
- Preferred viewport coordinates are in `A2OJ_VISUAL_QA_REPORT.md`.

## Honest limitations

- **The agent cannot decode PNG pixels.** These images exist for human visual review; the reports' claims are grounded in DOM geometry, computed styles, contrast arithmetic, the accessibility tree, axe results, and source inspection.
- **No authenticated admin fixture** exists in the development database. `/admin` returns the 404 surface; admin evidence is source-level plus shared shell and is marked *partially verified*.
- **No authenticated submission fixture** was created; judging flows are verified structurally.

## Naming

- Baseline: `<route>-<width>x<height>.png` (e.g. `home-1440x900.png`).
- Final: same convention under `final/desktop|tablet|mobile/`.
- Exploration: descriptive names (e.g. `theme-light-home-1440.png`, `mobile-drawer-390-home.png`).
- Comparisons: `before-after-<route>-<width>x<height>.png`.

## Reproduce

```
npm run dev                 # run twice if the Next.js security-advisory gate stops the first run
node ui-qa/audit.mjs 3      # LABEL=ledger-full
node ui-qa/evidence.mjs     # exploration + theme/drawer evidence
node ui-qa/summarize.mjs ui-qa/ledger-full/results.json
```
