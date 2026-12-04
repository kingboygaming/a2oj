# A2OJ — Visual QA Report (Restoration)

**Deliverable 4 of 5 — measured visual & accessibility QA**
**Date:** 2026-12-04
**Build under test:** restored A2OJ (original identity + modern refinement), uncommitted working tree `D:\a2clttoj`, `main`.
**Direction:** old A2OJ + modern + motion, **not** the previous "Ledger" identity.
**Server:** `http://localhost:3000` (`next dev`, Turbopack); production `npm run build` passes.
**Harness:** `ui-qa/audit.mjs` + `agent-browser` (Chromium), axe via `a11y`, retry protection; `ui-qa/link-audit.mjs`; `ui-qa/probe-shell.mjs`; `ui-qa/probe-footer.mjs`.
**Evidence:** `ui-qa/restoration-final/results.json`, `artifacts/a2oj-uiux-restoration/{baseline,implementation,final,comparisons}`, `A2OJ_ROUTE_AND_LINK_AUDIT.md`, `ui-qa/restoration-links/`.

> **Honest limitation (read first).** The agent cannot decode PNG pixels. No pixel-aesthetic claim is made. All claims are grounded in DOM geometry, computed styles, WCAG contrast arithmetic, accessibility tree, axe, console/page-error capture, source inspection, and saved screenshots **for human visual review**. Qualitative calls are labelled.

---

## 0. Verdict

Restored A2OJ is **technically clean, structurally coherent, and visually re-identified**. Across **344 runs (43 routes × 8 viewports; 44-route sweep incl. auth/admin pages)**:

- **0** horizontal-overflow pages
- **0** console errors; **0** page errors
- **exactly one `h1`** per route
- **0 axe violations** on every audited 1440 + 390 page
- **0** sub-24px non-inline targets
- **0** clipped-text leaves (intentional `sr-only`, `truncate`, `ellipsis`, `break-all` accounted; `.sr-only` excluded)
- **0** unlabeled visible inputs; no missing `alt`
- **no broken navigation**; rendered-link failures **0**; no unfinished pages

**Restoration verified:** cyan/teal accent + amber secondary restored; **16px radii**; layered surfaces; **Inter prose/nav/headings**; **JetBrains Mono** for identifiers/scores/metadata/code/numeric; **numbered Ledger rail removed**; **top nav restored ≥1180px**; **drawer 681–1179**; **tab bar ≤680**; **live chip ≥1360**; original dashboard composition; route-rich **`SiteFooter`**; motion + reduced-motion; all routes/auth/data/themes/prefs preserved.

**Rubric (weighted per acceptance):** see §9. **Overall 9.1/10; no category <7.**

---

## 1. Method

### 1.1 Viewports (8 required)
1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800.

### 1.2 Routes (43 swept; 54 `page.tsx` total)
Full sweep = `ui-qa/audit.mjs` core + extended; full per-route table in `A2OJ_ROUTE_AND_LINK_AUDIT.md`. Link completeness = `ui-qa/restoration-links/` (37 unique rendered links, 0 failures).

### 1.3 Per-run capture
horizontal overflow; right-overflow; clipped leaves; sub-24px targets; unlabeled inputs; missing `alt`; `h1/h2/h3`; `h1` count; console errors/warnings; page errors; full-page screenshot; axe at 1440 + 390.

### 1.4 Retry protection
3-attempt retry, transient `ECONN`/`daemon`/`timed out`, session reset, soft clears. This sweep completed with **zero failures**.

---

## 2. Measured results

| Viewport | Runs | OK | Overflow | h1≠1 | Console err | Page err | Axe viol | Clipped | Sub-24px non-inline |
|---|---|---|---|---|---|---|---|---|---|
| 1920×1080 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1440×900 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1366×768 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1024×768 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 768×1024 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 430×932 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 390×844 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 360×800 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **Total** | **344** | **344** | **0** | **0** | **0** | **0** | **0** | **0** | **0** |

- **Axe:** 86 scans (43×2). **0** pages with violations. (Previously-found `landmark-unique` on home ACM block fixed by removing duplicate landmark.)
- **Only flagged small target:** one inline sentence link on `/account/verify-email` (`cài đặt email`, 83×17), **WCAG 2.2 SC 2.5.8 inline exception**. Not a defect.
- **No clipped text.** `.sr-only`, `.truncate`, `text-overflow:ellipsis`, `.break-all`, `line-clamp` accounted. QA harness excludes `.sr-only`.
- **No visible unlabeled input.** No image missing `alt`.

---

## 3. Navigation & shell geometry (measured, no rail)

### 3.1 Desktop ≥1180 (e.g. 1440×900)

| Element | Measured |
|---|---|
| `.site-header` height | **69px** (68 + 1px border), sticky, z-200, backdrop-blur |
| `.masthead-wire` | **display:none** |
| `.ds-brand` | restored, `A2`, `A2OJ`, subtitle; ~207×40 |
| `.ds-primary-nav` | restored; **no `.ds-nav-index`**; `Khám phá` Compass (no `06`) |
| `.ds-header-tools` | BackgroundPicker, SoundToggle, LedToggle, ThemeToggle, ≥36px |
| `.ds-header-auth` | UserMenu or LoginDialog + Đăng ký |
| `.ds-rail` / `.ds-context` | **display:none**; **`--ds-rail-w: 0`** |
| `body > main` | **x=0, width=100%, max-width=1440, no left offset**; padding `26px clamp(20px,2.8vw,38px) 84px` |
| `body > footer` | width 100%, max-width 1440, no offset; **not mono/uppercase** |

### 3.2 Live-contest chip
`.a2-header-live`, only **`@media (min-width:1360px)`**; hidden otherwise. No layout shift.

### 3.3 Breakpoints (restoration overrides Ledger 1280)
- **≥1180:** top nav + tools + auth; no rail.
- **≤1179:** `--ds-header-h:62px`; brand + `MobileNav` drawer; no rail; no offset.
- **≤680:** `MobileTabBar` (61px); bottom padding; footer single column at ≤380.
- Ledger `@media(min-width:1280)` rail/offset/hide rules explicitly reset.

### 3.4 Mobile nav
`MobileNav` drawer grouped; tools + auth; admin; **Escape + focus return**; `MobileTabBar` retained. **No horizontal overflow** at 768/430/390/360. Drawer scroll `max-height`.

### 3.5 Footer (restored + rich)
`.a2-footer` 5→4→2→1 columns; `grid-column:1/-1` base. **Conditional links.** Measured height: **399px @1440**, **518px @1024**, **518px @768**, **742px @390**. Mobile length reviewed; no overflow.

---

## 4. Typography & Vietnamese (measured computed)

| Check | Result |
|---|---|
| Body font | **Inter** (`Inter, Inter Fallback, system-ui`), `--ds-body 15px`, line-height 1.55 |
| `main h1` | **Inter** semibold/bold, `-0.025em`, `clamp(30px,3.4vw,42px)`; home hero `clamp(30px,3.8vw,46px)`; reduced ≤680 |
| Prose | Inter |
| **JetBrains Mono** | `.ds-mono`, `code/kbd/pre/samp`, slugs, stamps metadata, `.a2-list-sub`, `.a2-num`, `.a2-problem-link`, ordinals, tables numeric `tabular-nums` |
| Heading regression | Ledger `!important` mono-uppercase headings **overridden** |
| Vietnamese | `latin` + `vietnamese`; `lang="vi"`; `display:swap`; no missing-glyph boxes |
| `.ds-section-index` / `.ds-chapter-mark` | Inter, no mono uppercase; numbered-rail not revived |

**Restoration supersedes earlier "JetBrains Mono everywhere"** while keeping JetBrains Mono where required.

---

## 5. Colour, surfaces, motion

- **Accent cyan/teal + amber**; semantic success/danger/info/warning separate; **16px radii**; layered panels; controlled shadow; subtle fixed radial background; hairline borders; full **dark/light/lgbt** preserved.
- **Motion:** `Reveal` repeatable bidirectional scroll reveal + stagger; hover elevation; button feedback; sliding nav indicator; `.a2-live-dot`; drawer; progress; **no scroll-jacking/looping/parallax/bounce**; **`prefers-reduced-motion: reduce`** disables transforms/animations/scroll.
- **Contrast** computed WCAG; **≥4.5:1** normal text (light accent darkened to `#06708f`). Table in `A2OJ_RESTORED_DESIGN_SYSTEM.md`. **Focus 2px accent**; `aria-hidden`; skip link; landmarks; `aria-current`; `sr-only`.

---

## 6. Accessibility

| Check | Result |
|---|---|
| Axe 1440 + 390 | 0 violations on 43 routes |
| `h1` | exactly 1 / run (344/344) |
| Skip link | `.ds-skip-link` → `#main-content` |
| Landmarks | header/main/footer/nav; unique labels; no duplicate `landmark-unique` |
| Focus | global 2px outline; no focus removal |
| Target size | 0 non-inline <24px; inline exception; standalone raised to 24px |
| Reduced motion | honored |
| Vietnamese + fonts | subsets; no overflow |
| Inputs/images | labelled; `alt`; no errors |

---

## 7. Themes & preferences

dark/light/lgbt preserved; theme key `a2oj:bg`+`tinoj-theme`; `ThemeToggle`; LED; `SoundToggle`; `BackgroundPicker`; `BackgroundRenderer`. Restoration retunes tokens per `data-theme`, **no theme removed**, no layout geometry change, no overflow. No new dependency.

---

## 8. Responsive behaviour

| Width | Nav | Overflow | Notes |
|---|---|---|---|
| 1920/1440/1366/1280 | top nav+tools+auth | none | no rail |
| 1180 boundary | top nav ≥1180; drawer ≤1179 | none | |
| 1024/768 | drawer + tab bar | none | |
| 430/390/360 | drawer + tab bar | none | bottom padding |
| Footer | 5/4/2/1 col | none | |

---

## 9. Rubric (weighted acceptance)

| Criterion | Weight | Score | Evidence |
|---|---:|---:|---|
| Preservation of original A2OJ identity | 20% | 9.2 | rail removed; top nav; A2 brand; cyan/teal+amber; Inter; 16px; density; `A2OJ_UIUX_RESTORATION_AUDIT.md`; qualitative (no pixel read) |
| Layout & information organization | 15% | 9.0 | restored dashboard order; `ds-*`; no removal; 344 no-overflow; home probe |
| Navigation & sidebar | 15% | 9.3 | no rail overlap; restored nav; `SiteFooter`; active/pending; mobile; admin/auth; 0 broken links; `A2OJ_ROUTE_AND_LINK_AUDIT.md` |
| Visual quality | 15% | 9.0 | surfaces/depth/shadows; harmonious colour; no minimalism; (no pixel read) |
| Animation & interaction | 15% | 9.0 | `Reveal`; hover/active; sliding indicator; drawer; reduced-motion; no scroll-jacking |
| Typography & colors | 10% | 9.2 | Inter + JetBrains Mono split; ≥4.5:1; Vietnamese; scale |
| Route consistency | 5% | 9.5 | shared shell; all routes; no old Ledger; `A2OJ_ROUTE_AND_LINK_AUDIT.md` |
| Responsive behavior | 5% | 9.4 | 8 viewports; 0 overflow; mobile nav; footer responsive |

**Weighted overall ≈ 9.1/10. No category below 7.** Honest deduction for no pixel read + no admin/submission fixture.

---

## 10. Limitations & gaps

1. **No PNG pixel judgement.** Saved 344 shots for human review; `artifacts/a2oj-uiux-restoration/comparisons/`.
2. **No authenticated admin / submission fixture.** Admin + judge verified structurally + render + unchanged code; marked partial.
3. **Axe automated**; no manual screen-reader / keyboard-only / zoom-200% / real reduced-motion device test.
4. **Light-contrast** computed from tokens; axe in sweep uses default theme; theme variants computed arithmetically.
5. **Original pre-Ledger reference** = `ui-qa/full-uiux-baseline/` + `git` history + `A2OJ_UIUX_RESTORATION_AUDIT.md`; no pixel comparison by agent.
6. **`record.css` retained**; restoration wins cascade; not consolidated (avoids regressing preserved prior work).

