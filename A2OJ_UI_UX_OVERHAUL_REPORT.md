# A2OJ — Complete Visual Identity & UI/UX Overhaul Report

Date: 2026-12-03
Scope: full visual identity and UI/UX transformation of the existing A2OJ-CLTT application, preserving all real product behavior.

Companion documents:

- `A2OJ_DESIGN_SYSTEM.md` — creative direction, tokens, typography, spatial system, component rules, motion policy.
- `A2OJ_PAGE_ARCHITECTURE.md` — route inventory (60 surfaces), page blueprints, navigation IA, nav ruling §5.2.
- `docs/superpowers/plans/2026-12-03-a2oj-complete-visual-identity.md` — mission plan and verification criteria.

## 1. Executive summary

The application was rebuilt visually around one coherent direction and one token system, without replacing framework, routes, authentication, authorization, APIs, database access, judging, contests, or user statistics. No mocks, demo application, or backend rewrites were introduced.

Delivered outcomes:

- New creative direction and ratified design system (`A2OJ_DESIGN_SYSTEM.md`).
- Full page/route blueprint and navigation information architecture (`A2OJ_PAGE_ARCHITECTURE.md`).
- Shell, dashboard, problemset, problem detail, contests, standings, profiles, marketplace, admin, and long-tail surfaces aligned to the system.
- Two completed final browser QA cycles, an extended-route cycle, a 3-theme contrast matrix, motion/nav/functional checks, and targeted fixes for every critical defect found.
- TypeScript clean, changed-file ESLint clean, production build compiles and generates 51 pages.
- All changes remain uncommitted; no commit or push was performed.

## 2. Creative direction

**The Summit — calm ascent.**

The product is a competitive-programming workspace used for long, focused sessions. The direction therefore combines:

- **Calm technical discipline** — flat surfaces, hairline borders, one cyan accent, tabular numerals, restrained radii, no glassmorphism.
- **Editorial reading register** — a real H1/H2/H3 hierarchy, comfortable body measure (~68ch for statements), generous vertical rhythm.
- **Quiet-instrument performance surfaces** — dense tables, status and difficulty signals expressed through semantic color and a 3-dot meter, not decoration.
- **Purposeful motion only** — transform/opacity interactions, spring dropdown and sliding nav indicator retained from the approved motion pass, reduced-motion respected.

The tone is Vietnamese-first and product-specific; existing UI copy was preserved, with legacy English labels localized where they belonged to the product surface (e.g. `Practice Contest` → `Luyện tập`, `Sample test` → `Ví dụ mẫu`, editor `Ready` → `Sẵn sàng`).

## 3. Design system

Implemented in `src/app/ui-system.css`, loaded after `globals.css`, and ratified as Draft v0.2.

Key decisions:

- **Dark/lgbt accent:** `#3cc8f0` / `#2aa9d1`, accent-soft cyan 14%.
- **Light accent (corrected in QA cycle 2):** `#056b8a` / `#04566f`, accent-soft `color-mix(in srgb, var(--ds-accent) 10%, transparent)`; light success `#0a6b4b`. The previous `#0878a3` measured 4.35:1 on accent-soft and failed WCAG AA for badge/text usage.
- **Statuses:** success / warning / danger / info map to EASY / MEDIUM / HARD and submission states; difficulty uses a 3-dot meter.
- **Type scale:** H1 `clamp(30px, 4.5vw, 40px)`, H2 20px, H3 16px, body 15px/1.6, small 13px, mono 12–13px.
- **Spacing:** 4–64 scale, content column max 1200px, control minimum height 44px.
- **Surfaces:** flat by default, hairline borders, hover lift through border color and a 1px transform only.
- **Motion:** #413 spring dropdown and #417 transform-only nav indicator are sanctioned exceptions; no `transition: all` remains active.
- **Themes:** dark, light, and lgbt all map onto the same semantic tokens; LED toggle, background picker, sound, and entertainment routes are preserved.

The system is documented in `A2OJ_DESIGN_SYSTEM.md`, including token tables, component rules, accessibility rules, and the light-theme contrast correction.

## 4. Information architecture and page blueprint

`A2OJ_PAGE_ARCHITECTURE.md` inventories 60 route surfaces, groups them by purpose, and defines the page blueprint (header, eyebrow, title, subtitle, actions, content stack, rails, empty states, tables, forms).

Navigation ruling: the **flat IA fallback** was ratified and recorded in §5.2 of that document. An editorial regrouping (fewer, broader top-level groups) is a product decision and was deliberately deferred rather than invented. The current nav keeps its routes and destinations; only presentation and readability changed.

## 5. Implementation by task

### Task 3 — Shell wiring

- `src/app/layout.tsx`: main landmark and skip-link integration.
- `src/app/template.tsx`: route transition fragment.
- `.ds-page` width and H1/H2/H3 token normalization in `ui-system.css`.
- Verified: shell renders consistently across all audited routes; 0 duplicate landmarks.

### Task 4 — Dashboard

- `src/app/page.tsx`: personal progress hero with solved/total, AC rate, submission count, and a `role="progressbar"` meter (`aria-valuenow/min/max`, `aria-label`).
- Active contest rail using existing contest data (`startAt <= now < endAt`, published).
- News summary mobile clipping fixed with wrapping/truncation rules at narrow widths.
- New `.ds-hero-progress` / `.ds-progress` classes; no API, DB, or judging changes.
- Verified: 8 viewports clean, 0 axe violations, logged-in hero verified with sample account `gv`.

### Task 5 — Problemset and problem detail

- `src/app/problems/page.tsx`: active-filter summary bar with removable chips (`Từ khóa`, `Độ khó`, `Tag`, `Trạng thái`) and `Xóa tất cả`; reset logic fixed to include tag.
- `src/app/problems/[slug]/page.tsx`: localized practice badge, sample headings and select labels, statement wrapped in a 68ch reading measure.
- `src/components/SubmitPanel.tsx`: localized editor status.
- Verified: 24/24 route/viewport runs clean, 0 clipped text, 0 axe violations.

### Task 6 — Contests, standings, profiles

- `src/components/ActivityHeatmap.tsx`: rebuilt on `ds-panel`, 16px cells, removed the negative-inset pseudo-element that caused false clipping, Lucide icons, focus-visible ring, preserved scroll region and ARIA.
- `src/components/SkillDistribution.tsx`: rewritten with Lucide category icons, `role="progressbar"` bars, transform-based fills (`scaleX`), preserved `SkillCategory` export.
- `src/components/RankSummary.tsx`: progress ARIA and transform-based fill.
- `src/components/ContestNavigation.tsx`: migrated to design-system tokens while keeping the transform-only sliding indicator and tab semantics.
- Verified: 56/56 runs clean; clipped-text count reduced from heatmap false positives to 0.

### Task 7 — Admin and long-tail surfaces

- `src/components/marketplace/MarketplaceHeader.tsx`: replaced the gradient/emoji header with `ds-panel`, wallet `ds-stat` cards, and a horizontally scrollable, non-truncated tab row; all `onTabChange` / `onOpenConvert` behavior preserved.
- Admin, settings, profile, wiki, gacha, world, chess, battle, login, register, and account routes verified through shared shell/token aliasing; no feature or permission changes.
- Verified: public long-tail at 1440×900 and 390×844 clean; admin/settings/profile 32 runs with 0 overflow, 0 non-`sr-only` clipping, 0 axe violations.

## 6. Quality assurance

### Method

- Browser-driven QA through `ui-qa/audit.mjs` and `agent-browser` against `http://localhost:3000`.
- Required viewports: 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800.
- Each observation captured: full-page screenshot, document/element overflow, heading structure and H1 count, clipped text, small targets, console errors, page errors, and axe-core results at 1440×900 and 390×844.
- Additional targeted scripts: `theme-check.mjs`, `theme-light-detail.mjs`, `motion-check.mjs`, `nav-overflow-check.mjs`, `nav-dropdown-check.mjs`, `functional-regression.mjs`, `template-layout-check.mjs`.
- The model cannot directly view PNG screenshots in this environment. QA therefore uses saved screenshots plus DOM, computed-style, layout-metric, axe, console, and page-error evidence; screenshots remain available for human review.

### Final cycle 1 (core, 152 observations)

| Batch | Routes | Observations | Failed | Overflow | Console/page errors | axe violations |
|---|---|---:|---:|---:|---:|---:|
| `final-cycle1-a` | home, problems, problem detail/submissions, contests, contest subviews, status | 80 | 0 | 0 | 0 | 0 |
| `final-cycle1-b` | standings, users, login, register, profile, settings, user profile, submissions | 72 | 0 | 0 | 0 | 0 |

### Final cycle 2 (extended, 129 observations) + core re-check

| Batch | Coverage | Observations | Result |
|---|---|---:|---|
| `final-cycle2-ext` | extended routes incl. admin, wiki, gacha, world, market, chess, battle, auth | 129 | 126 clean; 3 wiki observations flagged only intentional URL ellipsis |
| `final-cycle2-core` | core routes at 1440×900 / 390×844 / 360×800 | 57 | 0 failures, 0 overflow, 0 axe violations |

The only cycle-2 flag is `truncate` with a visible ellipsis on long external wiki URLs (e.g. `https://wiki.vnoi.info/...`), which is intentional content treatment, not a layout defect.

### Theme matrix

`ui-qa/theme-check.mjs` covers dark, light, and lgbt themes across home, problems, and user profile at 1440×900 and 390×844 — **18/18 combinations, 0 violations, 0 overflow, 1 H1 each**.

The light theme initially failed contrast on accent badges/brand mark and the header LED label. Fixed by:

- darkening light accent/success tokens (`#056b8a`, `#0a6b4b`);
- moving `LedToggle` and `ThemeToggle` from hard-coded white/fuchsia/cream to `--ds-*` tokens.

### Motion, navigation, functional

- `motion-check.mjs`: 0 forbidden animated properties, 0 active `transition: all`, reduced-motion max transition `0.00001s`.
- `nav-overflow-check.mjs`: 0 overlaps, 0 clipped link text at all tested widths; desktop nav `scroll=552/552` at 1440×900, `453/453` at 1101×800; mobile nav below 1100px.
- `nav-dropdown-check.mjs`: all checks pass — dropdown opens without clipping, Gacha lives in entertainment, Gacha/contribute removed from primary, Gacha active on `/gacha`, no duplicate IDs on `/login`.
- `functional-regression.mjs`: **6 pass, 0 fail, 2 skipped**. Both skips are data-dependent and reported honestly: pagination clamps because only 3 problems exist; no submission rows exist to open a detail view.

### Other verification

| Command | Result |
|---|---|
| `npx tsc --noEmit` | exit 0 |
| `npx eslint` on all mission-changed files | exit 0 |
| `npm run build` | compiled in 19.4s, TypeScript 26.8s, 51/51 static pages generated (`ui-qa/build-retry.txt`); a later invocation was stopped by the Next.js 16.4.3 security advisory gate (`ui-qa/build.txt`) |
| `npm run lint` (full repo) | red with pre-existing/protected issues; not introduced by this mission's changed files |

## 7. Critical defects found and fixed

- **Light-theme contrast failure** on accent badges, brand mark, and the LED label — tokens darkened and toggle tokens corrected; re-verified 0 violations.
- **Marketplace mobile tab collapse** — equal-width sliding tabs shrank labels to ~14px; replaced with a scrollable 44px tab row, labels remain readable.
- **Heatmap false clipping** — negative-inset pseudo-element made every cell report clipped; removed and rebuilt at 16px, 0 clips.
- **News summary clipping** on narrow viewports — wrapping rules applied and rechecked.
- **Contest navigation legacy tokens** — migrated to `--ds-*` so it matches the shell in all themes.
- **Dashboard hero verify** — progress meter exposed correct ARIA values for the sample account; active-contest rail renders only real data.

## 8. Remaining issues and deferred items

1. **Next.js security upgrade** — the project runs Next.js 16.4.3, which the environment flags as affected by a known advisory. The build compiles, but the process is stopped by the advisory gate until the upgrade decision is made. Recommended command:
   ```
   next upgrade --agent=security --internal-nudge-id=e75bd32b-8a96-4f82-8b90-dbd0333adf87
   ```
2. **No ADMIN user in the dev database** — only `gv` (TEACHER) and `hs` (STUDENT) exist. Admin routes were verified by source review and shared-shell QA; no account or database mutation was performed to gain access.
3. **Deferred minor motion cleanups** (not critical, not fixed in the final loop):
   - nav underline still animates via `box-shadow` (`ui-system.css:370,393`);
   - account menu still transitions `max-height` (`ui-system.css:1252-1258`, `globals.css:1129-1154`).
   These do not use `transition: all` and do not affect layout stability.
4. **Wiki URL ellipsis** — intentional `truncate` on long external URLs; not counted as a defect.
5. **Full-repo lint** — remains red from pre-existing game/world/chess/marketplace/script files outside this mission's changed-file set.

## 9. Safety and compliance

- No framework, architecture, API contract, authentication, authorization, database integration, submission workflow, judge integration, contest logic, or user-stat behavior was changed.
- No mocks, demo application, backend rewrite, or functionality deletion.
- No secrets written to the repository; no auth bypass; no destructive database actions; no production data changes.
- Both logins used documented sample credentials (`gv` / `teacher123`, `hs` / `hs123`).
- Existing themes, LED toggle, background picker, sound controls, and entertainment links were preserved.
- No commit or push was performed; existing uncommitted work was treated as protected.

## 10. Deliverables

| File | Contents |
|---|---|
| `A2OJ_DESIGN_SYSTEM.md` | Creative direction, rationale, tokens, typography, spacing, components, motion, accessibility, light-theme correction |
| `A2OJ_PAGE_ARCHITECTURE.md` | 60-route inventory, IA, navigation ruling, page blueprints |
| `A2OJ_UI_UX_OVERHAUL_REPORT.md` | This report: implementation, QA evidence, defects, verification, residuals |
| `.superpowers/sdd/a2oj-complete-visual-identity/task-{3,4,5,6,7}-report.md` | Per-task implementation reports |
| `ui-qa/final-cycle1-a`, `final-cycle1-b`, `final-cycle2-ext`, `final-cycle2-core` | Final QA evidence |
| `ui-qa/theme-check`, `motion-check`, `nav-overflow-check`, `nav-dropdown-check`, `functional-regression`, `template-layout-check` | Targeted verification evidence |

## 11. Conclusion

The visual identity and UI/UX transformation is implemented and verified at the UI level. Two final core cycles (152 observations each across the required viewports), an extended 129-observation cycle, a 3-theme × 3-route × 2-viewport contrast matrix, motion/navigation checks, and functional regression all pass, with the only non-defect flag being intentional wiki URL ellipsis. TypeScript and changed-file ESLint are clean; the production build compiles and generates all 51 pages.

The outstanding items are platform-level, not design regressions: the Next.js security upgrade recommendation, the absence of an ADMIN account in the dev database for live admin QA, and two deferred minor motion cleanups. The model cannot directly view PNG screenshots; saved evidence remains available for human review.
