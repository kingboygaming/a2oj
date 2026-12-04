# A2OJ — Design Diagnosis

**Deliverable:** 1 of 6 — diagnosis of the interface that this redesign started from
**Date:** 2026-12-04
**Repository:** `D:\a2clttoj`
**Evidence:** live routes at `http://localhost:3000`, `ui-qa/round2-after/` (80 screenshots + `results.json`), `ui-qa/ledger-full/` (152 screenshots + `results.json`), source inspection of `src/app/**`, `src/components/**`, `src/app/record.css`, `src/app/globals.css`, and `A2OJ_PAGE_ARCHITECTURE.md`.
**Baseline snapshots:** `artifacts/a2oj-design-redesign/baseline/` (80 PNGs copied from `ui-qa/round2-after/`).

> **Honest limitation.** The agent producing this report cannot decode PNG pixels. Visual claims below are grounded in DOM geometry, computed styles, source composition, contrast arithmetic, accessibility-tree structure, axe results, and saved screenshots for human review. They are not pixel-aesthetic assertions. This limitation is repeated in the visual QA report.

---

## 0. Verdict in one paragraph

A2OJ is not a generic SaaS dashboard. It is a **competitive-programming judge and school record book** — problems, verdicts, contests, standings, roadmaps, profiles, plus a large optional entertainment layer (world, chess, card battle, market, gacha). The immediate starting point, an uncommitted prior redesign called **"The Record"**, had already escaped the Round-1 "rounded panel SaaS" look and established a dark editorial voice. Its remaining weaknesses were **systemic, not cosmetic**: an editorial serif/display voice that fought the platform's monospaced data culture; a single loud orange accent used for both identity and state; a header carrying navigation, tools, identity, dateline and account at once; no persistent section rail on large screens; and surfaces that were styled by accretion rather than by one ruled system. The redesign therefore evolved the direction into **A2OJ Ledger / Instrument Panel** — one ruled ledger, one brass accent, JetBrains Mono as the interface voice, and a numbered left rail that makes the whole product legible as a single record.

---

## 1. Method and coverage

### 1.1 What was inspected

| Layer | Evidence |
|---|---|
| Route inventory | 59 `page.tsx` files under `src/app`, cross-checked with `A2OJ_PAGE_ARCHITECTURE.md` |
| Global shell | `src/app/layout.tsx`, `Header.tsx`, `PrimaryNav.tsx`, `MobileNav.tsx`, `UserMenu.tsx`, `ThemeToggle`, `LedToggle`, `SoundToggle`, `BackgroundPicker` |
| Surfaces | `record.css` (the active layer, loaded last), `globals.css`, `ui-system.css` legacy tokens |
| Representative pages | dashboard `/`, problems `/problems`, problem detail `/problems/a-cong-b`, contests, contest detail/leaderboard, submissions `/status`, standings `/leaderboard`, users, profile, settings, wiki, roadmap, world, chess, battle, market, gacha, admin |
| Baseline runtime | `ui-qa/round2-after/results.json`: 10 routes × 8 viewports = 80 runs |
| Post-redesign runtime | `ui-qa/ledger-full/results.json`: 19 routes × 8 viewports = 152 runs |

### 1.2 Baseline runtime facts (measured, not assumed)

From `ui-qa/round2-after/results.json` (the immediate pre-redesign build):

- **80 / 80** runs completed with a screenshot.
- **0** runs with horizontal overflow.
- **0** runs with console errors or page errors.
- **0** axe violations at 1440 and 390.
- Exactly **one `h1`** on every audited route.
- Audited routes: dashboard, problems, problem detail, contests, contest detail, contest leaderboard, profile, market, gacha, admin.

These are good foundations. The redesign treats them as **non-negotiable invariants**, not as things to trade away for visual novelty.

### 1.3 Coverage limits

- **No `ADMIN` fixture exists in the development database.** `/admin` returns the 404 surface; admin evidence is source-level plus shared-shell. It is marked *partially verified* wherever runtime data would be required.
- **No authenticated submission fixture** was used. Judging and verdict flows are verified structurally, not by creating fake production submissions.
- **No PNG pixel judgement.** See the limitation note above.
- The referenced "supplied dark portfolio template" was searched for and does not exist in this repository; no template was invented or copied.

---

## 2. Product context the design must respect

A2OJ serves Vietnamese competitive-programming students. The product is unusual in breadth:

1. **Judge core** — problem archive, statement, live IDE, submissions, verdicts, standings.
2. **Competition** — contests, practice, contest problems, contest submissions, contest leaderboard.
3. **Learning** — wiki articles and a staged roadmap.
4. **Community** — member directory, profiles, ranks, achievements, heatmap.
5. **Administration** — 11 admin routes for problems, users, contests, news, cards, achievements, gacha, world, submissions.
6. **Entertainment** — 3D world, chess arena, PvP card battle, marketplace, gacha.
7. **Personalisation** — dark/light/lgbt themes, LED toggle, background picker, sound toggle.

A credible identity must therefore do two contradictory things at once: **feel like an official record** for the judge core, and **remain playful enough** for the entertainment layer — without the entertainment layer looking like a different product.

The Vietnamese language is part of the identity, not a localisation afterthought. Diacritics are dense and tall; the type system must render them correctly at small sizes and must not rely on a Latin-only font subset.

---

## 3. The starting point: "The Record" (immediate baseline)

The working tree already contained a prior uncommitted redesign, referred to here as **"The Record."** It was reviewed as the baseline and evolved in place; it was not reverted. Its recorded direction was a dark editorial treatment with a serif display face (Instrument Serif), an orange accent (`#ff7a45`), Inter for body copy, and `record.css` as the final cascade layer.

### 3.1 What it got right (and was preserved)

- **It rejected the Round-1 generic dashboard.** Pages had a front-page voice, ruled separators, and a visible editorial hierarchy.
- **It kept real product data.** No fake leaderboards, no invented problems, no mock contest standings.
- **It preserved theme, LED, background and sound preferences.**
- **It was technically clean.** The baseline audit found zero overflow, zero runtime errors, zero axe violations, and one `h1` per route.
- **It established useful primitives** — ledger tables, stamps, chapter marks, figure strips, index labels — that the new direction could keep and sharpen.
- **It did not break routes or workflows.**

### 3.2 Where it still failed

| # | Problem | Evidence | Consequence |
|---|---|---|---|
| D1 | **Editorial serif fought the data culture.** Instrument Serif carried headings and identity while the product's material is code, verdicts, ranks and tabular numbers. | Font stack in the prior `layout.tsx`; display roles across dashboard, problems, contests. | The product read like a magazine about programming rather than the judge itself. Serif also widened display lines unpredictably with Vietnamese diacritics. |
| D2 | **One accent did too many jobs.** Orange was brand, link, active state, warning and emphasis at once. | Prior token set (`#ff7a45`) applied to navigation, headings, buttons and highlights. | Nothing could be emphasized without everything shouting; state was not semantically separable. |
| D3 | **The header was overloaded.** Brand, primary nav, four personalisation tools, dateline, live-contest wire, and account competed in one band. | `Header.tsx` composition; baseline screenshots at 1024–1440. | Navigation was visually secondary to chrome, and at narrow desktop widths the row became dense. |
| D4 | **No persistent section rail on large screens.** Navigation lived only in the header and collapsed into a drawer below 1100px. | `PrimaryNav` visibility rules; baseline screenshots at 1440/1920. | On the widest screens the product lost its map; deep routes (contest tabs, settings, admin) had weak global context. |
| D5 | **Surfaces accumulated rather than cohered.** Rounded and sharp elements, shadows and rules, bespoke gradients and system panels coexisted. | Mixed `ds-*`, legacy `--paper/--navy/--teal` classes in market/gacha; `globals.css` overrides. | The entertainment layer still read as a separate product from the judge. |
| D6 | **Numbers were decorative.** Figure strips showed large values without relational context; tables were styled but not systematised. | Dashboard figure strip, `StatCard`, ledger tables. | The judge's strongest asset — evidence — was underused as a design material. |
| D7 | **Type scale was tuned for a serif.** Display sizes were sized for a narrow serif and became too wide or too airy in a mono context. | Prior display clamps vs. mono metrics measured after the change. | A direct font swap would have broken rhythm; the scale had to be rebalanced. |

### 3.3 What the diagnosis demanded

1. **One voice, built for the material.** Make JetBrains Mono the primary interface *and* display face; keep a humanist sans only where long-form prose genuinely needs it.
2. **One accent with semantic separation.** Brass for identity and active state; distinct success/warning/danger/info roles.
3. **A real map.** A persistent, numbered left rail at large widths, with correct z-index, no overlap, independent scrolling, and longest-prefix active states.
4. **One surface grammar.** Ruled ledger surfaces, sharp corners, restrained shadow, no gradient decoration for its own sake.
5. **Evidence-first composition.** Tables, stamps, indices, figures and ruled sections over generic cards.
6. **Preserve the product.** All routes, data, roles, permissions, themes and personalisation remain intact.

---

## 4. Measured problems in the baseline that the redesign had to fix

These are the concrete, checkable defects that drove implementation. They were re-measured after the change (see `A2OJ_VISUAL_QA_REPORT.md`).

| ID | Baseline condition | Target after redesign | Verification method |
|---|---|---|---|
| G1 | Header + page content shared one band; no rail offset | Rail fixed at `top: 82px`, `width: 236px`; `main` offset by exactly the rail width | DOM geometry at 1280–1920 |
| G2 | Active navigation state ambiguous on nested routes | Longest-prefix match; `aria-current="page"` on exactly one link | Route-by-route active-state checks |
| G3 | Rail/scroll could overlap page or trap scroll | Rail flex column with `.ds-rail-scroll { overflow-y:auto; overscroll-behavior:contain }` | `scrollHeight` vs `clientHeight` at 1366×768 and 1440×900 |
| G4 | Font subsets could drop Vietnamese glyphs | Inter + JetBrains Mono loaded with `subsets: ["latin","vietnamese"]` and `display:"swap"` | `layout.tsx`; rendered Vietnamese headings |
| G5 | Display scale sized for serif | Mono-rebalanced clamps (`--ds-h1: clamp(32px,4.2vw,54px)`, etc.) | Computed font-size at 1440/1024/390 |
| G6 | Light and LGBT themes were secondary | Full token overrides for both; contrast re-measured | Contrast arithmetic; live theme capture |
| G7 | Mobile drawer lacked keyboard dismissal/focus return | Escape closes; focus returns to trigger | Keyboard interaction check |
| G8 | Mixed legacy surfaces in entertainment | Legacy `--paper/--navy/--teal` aliased to `--ds-*`; ledger resets applied | Source + screenshots |

---

## 5. What must not change (guardrails)

- **Routes:** all 59 page routes and their nested dynamic paths.
- **Workflows:** solve → run → submit → poll → verdict; contest entry/password; roadmap lessons; marketplace trades; gacha pulls; admin review.
- **Roles and permissions:** `ADMIN` visibility, auth-gated pages, ownership checks.
- **Backend contracts:** Prisma queries, server actions, auth, judging.
- **Themes:** dark (default), light, lgbt.
- **Preferences:** LED, background, sound.
- **Data:** no fake users, problems, contests, leaderboards or verdicts.
- **Unrelated user work:** the tree contains unrelated uncommitted work (kingdom/civilization docs, prisma change, etc.) that was not to be reverted.

---

## 6. Success criteria used for this redesign

| Criterion | Target |
|---|---|
| Visual identity | Distinctive, coherent, unmistakably A2OJ; not a template |
| Navigation | One approved colour/state system; no overlap; correct z-index; independent scroll |
| Typography | JetBrains Mono primary; Vietnamese correct; display only where it earns hierarchy |
| Responsiveness | 8 required viewports, no horizontal overflow |
| Accessibility | No axe violations on audited routes; one `h1`; keyboard-operable drawer; visible focus |
| Themes | dark/light/lgbt all legible; measured contrast ≥ WCAG AA for body text |
| Product integrity | Routes, data, roles, workflows and prefs preserved |
| Quality bar | Overall ≥ 8.5/10; no rubric criterion below 7/10 |

---

## 7. Opportunity

The redesign does not need to invent a new product. It needs to **make the existing record legible as one artefact**: a numbered ledger with a brass index, monospaced evidence, ruled sections, and a rail that behaves like the spine of a bound register. That is the thesis carried into `A2OJ_CREATIVE_DIRECTION.md` and implemented in `record.css`.
