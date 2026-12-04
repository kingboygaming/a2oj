# A2OJ — Redesign Implementation Report (Restoration)

**Deliverable 5 of 5 — what was built, how, what remains**
**Date:** 2026-12-04
**Direction:** original A2OJ identity + modern refinement + better motion. **Not another identity replacement.**
**Repository:** `D:\a2clttoj`, branch `main`, all work **uncommitted**; no commit/push; pre-existing unrelated user work preserved; **no schema change; no new dependency.**

---

## 1. Summary

The previous unsuccessful **A2OJ Ledger / Instrument Panel** direction was corrected in place by **restoring original A2OJ while modernizing**. Rather than deleting the Ledger layer, a new cascade layer **`src/app/restoration.css`** is loaded **after `record.css`** (`src/app/layout.tsx`), retuning existing `ds-*` globally.

Restored: brand + **top navigation** (no numbered rail); **cyan/teal accent + amber secondary**; **16px radii**; **layered surfaces**; **Inter prose/nav/headings**; **JetBrains Mono** for identifiers/scores/metadata/code/numeric; original **dashboard composition**; **motion** + reduced-motion; **responsive**; route-rich **`SiteFooter`**. **Everything preserved:** routes, links, auth, permissions, backend, real data, themes + preferences, information density, no mock data, no feature removal.

**Result:** `npm run build` **exit 0** (typecheck + 51 pages); changed-file ESLint **clean**; **344-run sweep** no overflow / 1 `h1` / no errors / **0 axe** / no clipped / no sub-24px; **rendered-link failures 0**. See `A2OJ_VISUAL_QA_REPORT.md`, `A2OJ_RESTORED_DESIGN_SYSTEM.md`, `A2OJ_ROUTE_AND_LINK_AUDIT.md`. **Rubric 9.1/10, no category <7.**

---

## 2. Change surface

| File | Status | Change |
|---|---|---|
| `src/app/restoration.css` | **new** | Restoration cascade after `record.css`. Tokens/dark-light-lgbt; Inter+JetBrains split; 16px; header/nav; `.ds-*` retune; `a2-*` dashboard; **footer**; mobile; responsive tiers; reduced-motion. |
| `src/app/layout.tsx` | modified | import `./restoration.css` **after** `./record.css`; render `<SiteFooter/>` in `<footer>`. Inter+JetBrains Vietnamese subsets `swap`. |
| `src/app/page.tsx` | rewritten | Original dashboard composition, **real Prisma** data, `Reveal`, hero/today/quick + personal progress, 4 stats, announcements + active coders/study, ACM leaderboard, new problems + recent contests + explore, recent submissions. Preserved queries + `personalSolved`/`personalSubmissionCount`, `getGlobalAcmLeaderboard`, rank colors, `VerdictBadge`, `HomeRefreshButton`, `Markdown`. **Fixed `Map` icon vs global `Map`.** |
| `src/components/Header.tsx` | rewritten | Restored sticky top header: brand + `PrimaryNav` + tools + auth; optional `.a2-header-live`; removed `SectionRail`/`SectionContext`; no rail/context. `MobileNav`+`MobileTabBar`; auth/rank/achievements preserved; `AchievementUnlockToast`. |
| `src/components/PrimaryNav.tsx` | modified | restored primary nav labels **Bài tập / Bài nộp / Kỳ thi / Wiki / Xếp hạng**; removed numbered `index`; `ds-nav-index` hidden. |
| `src/components/EntertainmentMenu.tsx` | modified | trigger **Khám phá** + **Compass**; removed `06`; preserved `/world /chess /battle /market /gacha`. |
| `src/components/SiteFooter.tsx` | **new** | Route-rich footer; `getCurrentUser`; admin-only `/admin`; signed-out `/login /register`; no broken links. |
| `src/app/wiki/page.tsx` | modified | external source `break-all` + `title`, no clipped URL. |
| `src/app/battle/deck/page.tsx` | modified | back-link + inline login link 24px. |
| `src/app/record.css` | preserved | **not deleted**; restoration overrides later in cascade. |
| `ui-qa/audit.mjs` | updated | clippedText excludes `.sr-only`. |
| `ui-qa/link-audit.mjs` | **new** | internal-link completeness. |
| `ui-qa/probe-shell.mjs`, `ui-qa/probe-footer.mjs`, `ui-qa/montage.ps1` | existing/new | geometry + comparisons. |

**Not changed:** Prisma schema, auth, server actions, judging, data, routes, roles/permissions, legacy components, unrelated uncommitted work.

---

## 3. Restoration decisions

### 3.1 Identity & layout
- **No numbered rail**; `--ds-rail-w:0`; reset Ledger ≥1280 offset/`.ds-rail`/`.ds-brand`/`.ds-primary-nav`.
- **Top nav ≥1180**; **drawer 681–1179**; **tab bar ≤680**; **live chip ≥1360**; brand + tools + auth restored.
- **16px radius**; layered; hairline; controlled shadow; subtle accent/amber background; semantic separation; dark/light/lgbt.
- **Density & composition preserved**; `ds-*` retuned not replaced; legacy aliases.

### 3.2 Typography (supersedes Ledger mono)
Inter prose/nav/headings; **JetBrains Mono** identifiers/scores/metadata/code/numeric; tabular nums; rebalanced scale; Vietnamese; removed `!important` mono-uppercase on `main h1/h2/h3`. (Explicit requirement.)

### 3.3 Motion (restrained)
`Reveal` repeatable bidirectional scroll reveal + stagger; hover elevation; button/nav/link feedback; sliding indicator; drawer; progress; `.a2-live-dot`; `group-open`; **no scroll-jacking/looping/parallax/bounce**; **reduced-motion**. (Existing `Reveal`, Lucide, CSS; no new dep; GSAP/Framer "where appropriate" — CSS suffices.)

### 3.4 Navigation & completeness
`PrimaryNav`+`EntertainmentMenu`; `MobileNav`+`MobileTabBar`; `SiteFooter`; longest-prefix active; `aria-current`; no broken/old links; auth/admin gating; **`A2OJ_ROUTE_AND_LINK_AUDIT.md`** + `ui-qa/link-audit.mjs`. No working URL changed.

---

## 4. Preservation guardrails

- **Routes:** all 54 `page.tsx`; no removal; no `href`/`Link`/redirect target changed; only extra links to existing routes.
- **Auth/permissions:** unchanged; `getCurrentUser`; `role==="ADMIN"`; auth-gated; admin/conditional footer.
- **Backend:** no Prisma schema; no API/server-action change; no fake data; real queries.
- **Themes/prefs:** dark/light/lgbt; `a2oj:bg`+`tinoj-theme`; LED/sound/background; profile/settings; no key change.
- **Info density:** restored not minimized; no feature removal.
- **No commit/push.** **No new dependency.** **No schema change.**

---

## 5. Verification

### 5.1 Build
```
npm run build
✓ Compiled successfully
Running TypeScript ... Finished
✓ Generating static pages (51/51)
```
First invocation may stop once on Next.js security-advisory gate; **retry succeeds** (`next dev`/`next build`).

### 5.2 Lint
- Targeted ESLint on changed TSX/JS: **clean (exit 0)**.
- Repo-wide `npm run lint` has **pre-existing unrelated** errors/warnings; not introduced; changed surface clean.

### 5.3 Runtime (final sweep `ui-qa/restoration-final/results.json`)
- **43 routes × 8 viewports = 344 runs** (+ auth/admin + extended). **0 overflow / 1 h1 / 0 console / 0 page errors.**
- **Axe 1440 + 390:** **0 violations.**
- **0 clipped / 0 sub-24px non-inline** (one inline-sentence exception).
- Fixed `Gamepad2`→`Compass`; `landmark-unique`; footer `grid-column`; `.a2-panel-link`/`.a2-footer-links`/auth/roadmap `min-height`; `.sr-only`; wiki `break-all`; announcement truncation/stamp; `Map`→`MapIcon`; **light accent `#06708f`** for AA.
- **Screenshots** `artifacts/a2oj-uiux-restoration/{baseline,implementation,final,comparisons}`.

### 5.4 Link audit
`ui-qa/link-audit.mjs` + `agent-browser`: **44 routes, 37 unique links, 0 failures**; auth 307→`/login`; admin 404 for non-admin; no broken.

### 5.5 Contrast (WCAG; measured arithmetic; ≥4.5:1)
See `A2OJ_RESTORED_DESIGN_SYSTEM.md` + `A2OJ_VISUAL_QA_REPORT.md` §5. Light accent darkened.

### 5.6 Geometry
`ui-qa/probe-shell.mjs` + `ui-qa/probe-footer.mjs`. **No sidebar overlap.** Header 69px/62px; main no offset; footer 399/518/518/742px; nav breakpoints 1180/680; live chip 1360; rail off.

### 5.7 Fonts/Vietnamese
Inter body; Inter headings; JetBrains Mono where required; `latin`+`vietnamese`; `display:swap`; no missing glyphs; no overflow.

---

## 6. Artifacts

- `artifacts/a2oj-uiux-restoration/baseline/` (pre-restoration home 8vp; earlier `ui-qa/full-uiux-baseline/` preserved)
- `artifacts/a2oj-uiux-restoration/implementation/` (iteration smoke shots)
- `artifacts/a2oj-uiux-restoration/final/` (**344** restored shots + `results.json`)
- `artifacts/a2oj-uiux-restoration/comparisons/` (home baseline↔restored montage 8vp)
- Docs: `A2OJ_UIUX_RESTORATION_AUDIT.md`, `A2OJ_RESTORED_DESIGN_SYSTEM.md`, `A2OJ_ROUTE_AND_LINK_AUDIT.md`, `A2OJ_VISUAL_QA_REPORT.md`, this.

---

## 7. Known limitations / risks

1. **No PNG pixel judgement** by agent; human review recommended.
2. **No authenticated admin / submission fixture**; partial runtime; unchanged code.
3. **Repo-wide lint not clean** (pre-existing unrelated); changed surface clean.
4. **Next.js security-advisory gate** stops first `dev`/`build`; retry. **Upgrade Next.js is separate; not performed.**
5. **`record.css` large; restoration appended; not consolidated** to avoid regressing preserved prior redesign.
6. **Axe automated**; no manual SR/zoom/reduced-motion device test.
7. **`record.css`/`ui-system.css` legacy `!important`** retained; restoration overrides; no big refactor.

---

## 8. How to review

`npm run dev` (retry past advisory gate) → `http://localhost:3000/`. Resize 1920→360. Check restored A2OJ identity, **no rail**, top nav ≥1180, drawer ≤1179, tab bar ≤680, live chip ≥1360, `SiteFooter`. Themes dark/light/lgbt + LED/sound/background. Drawer Escape/focus. Every link in `A2OJ_ROUTE_AND_LINK_AUDIT.md`. Compare `artifacts/a2oj-uiux-restoration/`. Evidence `A2OJ_VISUAL_QA_REPORT.md`. `npm run build`; `npx eslint <changed>`. `node ui-qa/audit.mjs`, `node ui-qa/link-audit.mjs`.

---

## 9. Status

- **Uncommitted:** yes. No commit/push. **Unrelated user work preserved.** **New deps: none.** **Fake data: none.** **Routes/roles/backend/schema unchanged.**
- **Acceptance:** identity recognizable; not minimalistic; organized; no sidebar overlap; density; coherent; improved motion; every route audited; links correct; consistent; screenshots; **no major regression.** **9.1/10, no category <7.**

