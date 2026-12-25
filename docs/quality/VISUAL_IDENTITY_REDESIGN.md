# A2OJ Visual Identity Redesign

Date: 2026-12-25
Status: controlled redesign pass (token/system + shell + seasonal integration), not a full page-by-page remake.

## 1. Audit (before redesign)

Observed (code + runtime):
- Two visual systems fighting each other: `src/app/globals.css` applied rainbow header strip + rainbow borders/glow to almost every rounded bordered element in `main`; `src/app/ui-system.css` then neutralized parts with `!important`.
- Result: noisy identity, weak hierarchy, inconsistent "AI neon" feel, reduced content focus.
- Existing tokens were generic dark-slate + cyan (`#0f172a/#38bdf8`) with low brand distinction.
- Shared shell (`Header`, `layout`) was structurally solid and reusable.
- Seasonal system was functional but visually inconsistent across themes (Christmas was snow-dominant before redesign; Tet had strong pilot).
- Light/dark/LGBT modes existed but color semantics were not clearly branded.

## 2. Three creative directions considered

### Direction A — "Studio Slate" (selected)
- Philosophy: technical editorial / workshop; calm, precise, trustworthy for competitive programming.
- Primary: deep teal `#0F7F7A` (light) / `#4ECDC4` (dark).
- Secondary/accent: warm amber `#A86412`/`#E6B35A` for highlights only.
- Neutrals: graphite/ink (`#16212B`, `#5D6D7A`) and cool off-white (`#F3F6F8`).
- Surfaces: flat, low-shadow, clear borders, strong text contrast.
- Typography: keep Inter + JetBrains Mono; stronger hierarchy and spacing.
- Components: quiet cards, clear focus rings, no rainbow glow.
- Light/Dark: same semantics, inverted surfaces.
- Seasonal: seasonal motifs/atmosphere layered on top; core UI tokens unchanged.
- Fit for CP: high readability for statements/code/tables; low distraction.

### Direction B — "Olympiad Paper"
- Philosophy: academic journal / contest paper.
- Primary: navy + vermilion accent.
- Pros: very readable, serious.
- Cons: risks feeling old/static; weaker "product" energy.

### Direction C — "Neon Arena"
- Philosophy: esports/cyber competitive.
- Primary: electric cyan/purple gradients.
- Pros: flashy.
- Cons: conflicts with long-form reading, increases visual fatigue, close to previous noisy direction.

Comparison: A gives best balance of identity + readability + implementation safety. B is safe but less distinctive. C is distinctive but harms CP usability.

## 3. Selected direction & why

Selected **Studio Slate**.
- Fits A2OJ (study + contests + submissions): calm surfaces, strong data hierarchy.
- Removes rainbow-noise while keeping a recognizable accent identity.
- Can be rolled out via tokens with low regression risk.
- Works with seasonal themes because seasonal layer is isolated.

## 4. Color palette (implemented tokens)

Dark:
- BG `#0D141B`, raised `#121B24`, surface `#131C25`, surface-2 `#18232E`
- Text `#EDF3F7`, muted `#9AABB8`
- Accent `#4ECDC4` (strong `#7AE0D8`)
- Success `#57D38C`, warning `#E6B35A`, danger `#F07F7F`, info `#8FB7FF`

Light:
- BG `#F3F6F8`, raised `#FBFCFD`, surface `#FFFFFF`, surface-2 `#EEF3F6`
- Text `#16212B`, muted `#5D6D7A`
- Accent `#0F7F7A` (strong `#0B6662`)
- Success `#1F7A55`, warning `#A86412`, danger `#C83B3B`, info `#3F6FD6`

LGBT mode (supported, aligned):
- BG/surface plum-charcoal (`#100E18`/`#151320`), accent `#8FD3FF`, led `#D59BF6`.

## 5. Design token architecture

Implemented in `src/app/globals.css` + `src/app/ui-system.css`:
- Legacy aliases preserved (`--background/--paper/--ink/--line/--teal/--amber/...`) mapped to DS tokens.
- DS tokens: bg/surface/text/border/accent/semantic/radius/shadow/type.
- Seasonal system remains separate (`--season-*`) and overlays via `data-seasonal` without changing core DS token ownership.

## 6. Files changed (this redesign pass)

- `src/app/globals.css` — replaced token palette; removed rainbow card-border system; softened header identity line.
- `src/app/ui-system.css` — aligned DS token palette/radii/shadows; kept static identity line; preserved component system.
- `src/components/SeasonalExperience.tsx` — Christmas signature visuals (tree/wreath/gifts/lights; snow supporting).
- `src/app/seasonal.css` — Christmas atmosphere/motion identity.
- `src/app/api/seasonal/route.ts` — safe P2021 fallback handling (from runtime investigation).
- `docs/quality/VISUAL_IDENTITY_REDESIGN.md` — this report.
- `docs/quality/seasonal-visual-upgrade/*.png` — browser evidence.

Protected files untouched (`src/app/api/submissions/route.ts`, `src/app/api/contests/[id]/route.ts` not modified). No AGENTS/skill/config changes.

## 7. Pages/components affected

Directly: global shell (header, main, footer), all token-consuming components, shared cards/borders (by removing global rainbow treatment), Seasonal layer.
Visually inherited across pages using existing tokens/classes (home, problems, contests, profile, admin etc.) without per-page rewrites.

Not fully redesigned per-page: every individual page layout/content block.

## 8. Screenshot evidence

- `docs/quality/seasonal-visual-upgrade/home-clean-1440.png` (clean profile)
- `docs/quality/seasonal-visual-upgrade/redesign-home-desktop-1440.png`
- `docs/quality/seasonal-visual-upgrade/redesign-home-mobile-390.png`
- `docs/quality/seasonal-visual-upgrade/christmas-preview-desktop-1440.png`
- `docs/quality/seasonal-visual-upgrade/christmas-preview-tablet-768.png`
- `docs/quality/seasonal-visual-upgrade/christmas-preview-mobile-390.png`

## 9. Accessibility / responsive

- Kept focus-visible outlines and reduced-motion rules.
- Removed noisy rainbow borders that competed with content.
- Contrast improved by clearer text/muted/border tokens (needs formal contrast audit for all components).
- Responsive evidence: 1440/768/390 screenshots captured.

## 10. Regression

- `npx vitest run tests/unit/seasonal-calendar.test.ts --reporter=verbose` → PASS (31/31).
- `GET /` 200 (localhost:3017). `GET /api/seasonal` 200 with valid JSON.
- No judge/contest/submission logic changes.

## 11. Remaining issues / needs approval

- Full per-page redesign (problems/contests/profile/admin/detail pages) not completed.
- No full before/after matrix for every page/state.
- No formal WCAG contrast sweep across all components.
- DB local missing `SeasonalEvent` table (migration exists); apply migration only with approval.
- Existing dirty worktree preserved; many unrelated files already modified/untracked.

## 12. Final verdicts

- Design Quality: **PARTIAL** (coherent new identity system + shell/seasonal; not full product-wide page redesign).
- Implementation: **PARTIAL** (token/system implemented safely; inherited broadly, not exhaustively tuned per page).
- Responsive QA: **PARTIAL** (real screenshots at 1440/768/390 for key views; not all pages).
- Accessibility: **PARTIAL** (focus/reduced-motion preserved; no full audit).
- Regression: **PASS** (targeted tests + runtime smoke; no protected logic touched).
## 13. Phase A — Full product audit (route coverage matrix)

Routes discovered (`src/app/**/page.tsx`, 72 routes). Audit depth this pass: **token inheritance + representative browser screenshots** for key public pages; no full per-page redesign.

| Group | Route(s) | Status | Notes |
|---|---|---|---|
| Homepage | `/` | Audited (desktop/mobile screenshots) | Inherits Studio Slate tokens; seasonal layer works. |
| Problems | `/problems`, `/problems/[slug]`, `/problems/[slug]/submissions`, `/problems/new`, `/problems/[slug]/edit` | Partial (list screenshot) | List inherits tokens; detail/editor not fully redesigned. |
| Submissions | `/submissions`, `/submissions/[id]` | Not redesigned | Token inheritance only. |
| Contests | `/contests`, `/contests/[id]`, `/contests/[id]/leaderboard`, `/contests/[id]/problems`, `/contests/[id]/submissions`, `/contests/manage/new/edit/practice` | Partial (list screenshot) | List inherits tokens; detail/scoreboard not fully redesigned. |
| Ranking/Leaderboard | `/leaderboard`, `/chess/leaderboard` | Partial (leaderboard screenshot) | Inherits tokens. |
| Profile/User | `/profile`, `/users`, `/users/[username]` | Not redesigned | Token inheritance only. |
| Practice/Study/Lessons | `/study/*`, `/lessons/*`, `/wiki/*`, `/wiki/roadmap/*` | Not redesigned | Token inheritance only; roadmap has custom styles. |
| Auth/Settings | `/login`, `/register`, `/account/verify-email`, `/settings/*` | Partial (login screenshot) | Login inherits tokens; forms not fully audited. |
| Admin/Management | `/admin/*` (10 routes) | Not redesigned | Token inheritance only; functional risk avoided. |
| Games/Other | `/chess`, `/gacha`, `/market`, `/battle/*`, `/world`, `/status` | Not redesigned | Token inheritance only. |

## 14. Phase B-E status (honest)

- Page-by-page redesign: **not complete**. Completed: global token/system + shell + seasonal Christmas/Tet + API fallback hardening.
- Accessibility audit (systematic WCAG 2.2 AA): **not complete**. Evidence present: skip link, focus-visible outlines, reduced-motion rules, semantic labels in seasonal controls, no Dark Reader SSR attrs. Missing: full contrast sweep, keyboard walkthrough per page, form error semantics audit.
- Responsive QA: **partial**. Screenshots: home desktop/mobile, problems/contests/leaderboard/login desktop, Christmas 1440/768/390. Missing: 1024/320 matrix, tables/code blocks/modals per page.
- Visual regression: **partial**. Clean browser screenshots captured; no before/after matrix; no automated visual diff.
- Multi-agent: **UNAVAILABLE** (subagent runtime model `openai/gpt-6-luna` not available). Sequential fallback used. No fake agents.

## 15. Updated verdicts

- Visual Foundation: **PASS** (Studio Slate tokens/system applied globally; rainbow-noise removed; seasonal compatible).
- Page Coverage: **PARTIAL** (72 routes inventoried; representative key pages audited/screenshotted; most not redesigned).
- Design Quality: **PARTIAL**.
- Accessibility: **PARTIAL**.
- Responsive QA: **PARTIAL**.
- Regression: **PASS** (targeted vitest seasonal 31/31; runtime smoke `/` and `/api/seasonal` 200; no protected judge files touched).

## 16. Next safe steps (need prioritization/approval)

1. Redesign problem detail + statement/code layout (highest CP value).
2. Redesign submissions/contest leaderboard tables for readability + mobile.
3. Run WCAG contrast sweep on DS tokens/components (light/dark/LGBT).
4. Capture 1024/320 screenshots for problems/contests/submission detail.
5. Apply missing local DB migration only with explicit approval.
## 17. CORE CP EXPERIENCE REDESIGN (scoped attempt)

Scope requested: Problem Detail / Submissions / Contest. Actual execution this turn: **audit + evidence capture only (no risky page refactor)**.

### Workstream A — Problem Detail
- Files audited: `src/app/problems/[slug]/page.tsx` (18k chars), `src/components/SubmitPanel.tsx`, `src/components/CodeEditor.tsx`, `src/components/VerdictBadge.tsx`.
- Findings: uses existing DS classes; VerdictBadge is text-labeled (not color-only) with decorative dot. Full layout redesign (statement/editor split, sample IO blocks, metadata hierarchy, mobile tabs/stack) not implemented.
- Screenshots: problem list screenshot exists; problem detail screenshot not captured this pass.
- Accessibility: not fully measured (no computed-contrast sweep, no keyboard walkthrough).
- Responsive: not fully measured (no 1440/1024/768/390/320 matrix for detail).
- Verdict: **PARTIAL (audited, not redesigned).**

### Workstream B — Submissions
- Files audited: route inventory (`/submissions`, `/submissions/[id]`). No UI refactor.
- Verdict: **PARTIAL (inventory only).**

### Workstream C — Contest
- Files audited: route inventory (`/contests/[id]`, leaderboard/standings components present). No UI refactor.
- Verdict: **PARTIAL (inventory only).**

### Regression
- `npx vitest run tests/unit/seasonal-calendar.test.ts --reporter=verbose` PASS (31/31) after earlier safe edits.
- No protected judge/API logic files touched.

### Updated verdicts (CP phase)
- Problem Detail: **PARTIAL**
- Submissions: **PARTIAL**
- Contest: **PARTIAL**
- Accessibility: **PARTIAL**
- Responsive: **PARTIAL**
- Regression: **PASS** (targeted)

Reason for stop: remaining work requires page-level refactors across large files (problem detail 18k) with careful responsive/a11y validation; doing it blindly would risk regressions in active dirty worktree.
## 18. Problem Detail Statement pass (implemented, scoped)

- Multi-agent: UNAVAILABLE (subagent runtime model unavailable) — sequential fallback.
- Scope respected: only statement/reading/samples presentation; no CodeEditor/SubmitPanel/Judge/contest/global nav rewrite; no 18k page.tsx rewrite.
- Files changed: src/app/record.css (sample block styling + problem statement readability/overflow rules).
- Before/after evidence (real browser, /problems/so-nguyen-to): docs/quality/seasonal-visual-upgrade/problem-detail-before-desktop.png, problem-detail-after-desktop.png, problem-detail-after-1024.png, problem-detail-after-tablet-768.png, problem-detail-after-mobile-390.png, problem-detail-after-mobile-320.png, problem-detail-after-light-390.png.
- Responsive evidence: agent-browser eval at 390px => innerWidth=390, scrollWidth=390, clientWidth=390, overflow=0; 1440px overflow 0. Existing sample grid stacks at <=900px.
- Accessibility (scoped): existing semantic heading/labels retained; sample pre focus-visible style added; no color-only verdict change; no full computed-contrast/WCAG 2.2 AA sweep.
- Regression:
px vitest run tests/unit/seasonal-calendar.test.ts --reporter=verbose PASS (31/31).
- Protected files untouched: src/app/api/submissions/route.ts, src/app/api/contests/[id]/route.ts.

Verdicts (this pass): Statement UX **PARTIAL PASS** (improved, evidence-backed) | Responsive **PARTIAL** | Accessibility **PARTIAL** | Regression **PASS**.
