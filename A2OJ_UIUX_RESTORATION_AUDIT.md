# A2OJ — UI/UX Restoration Audit

**Date:** 2026-12-04  
**Scope:** Restore the recognisable A2OJ interface and modernise it, without changing routes, data, authentication, permissions, backend behaviour or user preferences.  
**Working tree:** `1bf1fa1` plus uncommitted redesign work (preserved). No commit or push was made.

---

## 1. Method and evidence

| Evidence | What it establishes |
|---|---|
| `git show HEAD:src/components/Header.tsx` | The pre-redesign shell: one horizontal header, gradient logo mark, icon + label navigation, entertainment dropdown, tool buttons, account menu. |
| `git show HEAD:src/app/page.tsx` | The pre-redesign dashboard composition: announcements + calendar + quick access, four statistics, ACM leaderboard, active coders, new problems, recent contests, recent submissions. |
| `git show HEAD:src/app/globals.css` + `src/app/ui-system.css` | The original token vocabulary (`--navy`, `--paper`, `--cream`, `--amber`, `--teal`), rounded cards, and the later "Summit" tokens (cyan `#3cc8f2`, 16px radius, Inter body). |
| `ui-qa/full-uiux-baseline/` (2026-11-30) | Pre-Record visual baseline at all eight viewports, including the announcement/calendar/quick-access dashboard. |
| `ui-qa/restoration-baseline/` (2026-12-04) | Current baseline captured for this restoration at 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800. |
| `ui-qa/probe-shell.mjs` computed-style probes | Measured shell geometry, fonts, colours, radii and visibility at 1440×900 and 390×844. |
| `src/app/record.css` | The current 4,638-line override layer that produced the Ledger direction. |

**Limitation:** this model can read source, DOM geometry and computed styles but cannot visually decode PNG pixels. Screenshots are archived for human review; every visual claim below is tied to source or measured DOM evidence.

---

## 2. Original A2OJ design characteristics (to preserve)

1. **Single, familiar top application bar.** Logo on the left, primary destinations in the middle, tools + account on the right. No fixed numbered sidebar.
2. **Clear product identity.** Gradient/rounded brand mark, the name `A2OJ`, the "Chuyên Tin" descriptor, and Vietnamese labels.
3. **Information-dense dashboard.** Announcements, today/contest context, quick access, four headline statistics, ACM standings, active coders, new problems, recent contests and recent submissions all coexist.
4. **Card/ledger hybrid language.** Bordered surfaces, subtle depth, tables with clear headers, badges for verdicts and difficulty, and a distinct accent for links and states.
5. **Technical character.** Monospace for slugs, scores, penalties and code-adjacent metadata; a readable sans face for prose and navigation.
6. **Familiar workflows.** Problems → detail → submissions; contests → problems/leaderboard/submissions; status; wiki; profile; settings; entertainment and admin areas.
7. **Theme and preference support.** Dark, light and `lgbt` themes; LED, sound, background and graphics preferences remain user-controlled.

---

## 3. What the current Ledger direction changed

| Area | Measured / observed current state | Why it conflicts with the brief |
|---|---|---|
| Desktop shell (≥1280px) | `.ds-rail` is fixed at 236px wide; `body > main` starts at `x=236` with `margin-left:236px`; `.ds-brand` and `.ds-primary-nav` are `display:none`; header shows only breadcrumb + actions. | The recognisable A2OJ logo and top navigation disappear on the most common desktop sizes. The page reads as a different product. |
| Visual language | Body font is JetBrains Mono at 13.5px; global radius is `2px`; h1 is 54px mono; surfaces are near-black flat planes. | Over-minimal, low hierarchy, harder to scan, and visually distant from the original colourful/rounded identity. |
| Dashboard | Current page foregrounds dateline, figures, "Mục lục", ledger tables and a register-like index. Original announcement/calendar/quick-access/active-coder blocks were de-emphasised or restructured. | Information density and the familiar "home" composition were reduced; links such as news and quick access lost prominence. |
| Component states | Many controls use uppercase 9–10px mono, 0–2px radii, inset rules and near-invisible hover changes. | Weak affordance, weak active state, and inconsistent perceived quality across pages. |
| Navigation coverage | Desktop top nav is hidden; the rail carries most destinations, so route discovery depends on a pattern that does not match A2OJ. | Users must relearn navigation; some destinations become visually secondary or absent from the header. |

### Measured baseline (1440×900)

- Header height: **83px**; header content width: **1440px**; masthead wire 28px + main row 54px.
- Brand: **`display:none`**, 0×0. Primary nav: **`display:none`**, 0×0.
- Rail: **236×818**, fixed at `x=0`, `y=82`.
- Main: **x=236, width=1204**, `margin-left:236px`, padding-left 51.84px.
- Body font: **JetBrains Mono**, 13.5px.
- Global corner radius: **2px**. H1: **54px**, mono, weight 500.
- No horizontal overflow, no console/page errors, one H1.

### Measured baseline (390×844)

- Header **61px**; bottom tab bar **61px** fixed; main width 390; no horizontal overflow.
- Brand visible (96×34), primary nav hidden, rail hidden.
- Body font 13px mono; H1 32px mono; surfaces square.

---

## 4. Restoration decisions

### 4.1 Restore structurally

- **Top navigation shell.** Brand, five primary destinations, an entertainment dropdown, tools, account and registration live in the header at every desktop size.
- **Original dashboard blocks.** Announcements, today/contest context, quick access, statistics, ACM leaderboard, active coders, new problems, recent contests, recent submissions.
- **Familiar destinations and Vietnamese labels.** `/problems`, `/status`, `/contests`, `/wiki`, `/leaderboard`, `/users`, `/profile`, `/settings`, `/problems/new`, `/gacha`, `/world`, `/chess`, `/battle`, `/market`, `/admin`.
- **Rounded, layered surfaces.** Cards, panels, inputs, buttons, badges, tables and dropdowns get a coherent radius and depth system.
- **Readable typography.** Inter for prose, navigation and headings; JetBrains Mono retained for identifiers, code, scores, metadata and numeric tables.

### 4.2 Modernise

- Header: live-contest strip, gradient brand mark, animated active indicator, focus-visible rings, compact tool controls.
- Dashboard: hero/greeting with personal progress, richer statistic cards, announcement accordion, quick-access grid, activity lists, recent-submission table.
- Components: hover lift, border/background transitions, button press feedback, dropdown reveal, mobile drawer/tab-bar polish.
- Responsive: one coherent header at ≥1024px, drawer + tab bar below, no rail offsets, no horizontal overflow.
- Motion: transform/opacity-led, 120–320ms, reduced-motion respected, no scroll hijacking.

### 4.3 Do not change

- Routes, link destinations, query parameters, auth checks, role checks, API endpoints, Prisma models, seed data or user preferences.
- Existing Vietnamese copy meaning; only presentation and grouping change.
- Information density: do not remove announcements, statistics, standings, activity, problem/contest lists or submission data.

---

## 5. Components: restore vs modernise

| Component | Action |
|---|---|
| Header / logo / primary nav | Restore top shell, keep Lucide icons, remove numbered rail from the rendered shell. |
| Section rail | Retire from the rendered shell; its destinations remain reachable from header, drawer, footer and existing page links. |
| Mobile drawer + tab bar | Keep, restyle, verify focus/Escape/scroll behaviour. |
| Entertainment menu | Keep all five destinations, restyle panel and items, retain keyboard support. |
| Dashboard | Restore original block composition, add personal progress and live contest context. |
| Cards / panels / buttons / inputs / badges | Modernise tokens and states; no new dependency. |
| Tables / ledgers | Keep dense data, add surface, header hierarchy, hover and scroll affordances. |
| Page headers / section heads | Restore accent eyebrows, readable heading scale, consistent spacing. |
| Footer | Upgrade from one line to a compact navigation footer that exposes community, settings and admin destinations. |
| Themes | Preserve dark/light/lgbt and all toggles; restoration tokens must cover all three. |

---

## 6. Features that must not be removed

- Authentication, registration, email verification, password/security settings.
- Problem browsing, filtering, detail, submissions, editing, contribution flow.
- Contests, contest problems/submissions/leaderboard, practice.
- Status, global ACM leaderboard, user profiles, wiki and roadmap.
- Gacha, market, world, chess, battle, achievements, cards, admin modules.
- Sound, LED, background, theme and graphics preferences.
- All real database-backed content and empty states.

---

## 7. Acceptance plan

- Overall ≥ 8.5/10, no category < 7/10 using the weighted rubric in the brief.
- No horizontal overflow; no sidebar overlap; no clipped primary text.
- One H1 per page; no console/page errors; no serious/critical axe violations.
- Every internal route opened and classified in `A2OJ_ROUTE_AND_LINK_AUDIT.md`.
- Eight-viewport screenshots in `artifacts/a2oj-uiux-restoration/`.
- Build, changed-file lint and accessibility verification recorded in `A2OJ_VISUAL_QA_REPORT.md`.

---

## 8. Implementation order

1. Add `src/app/restoration.css` after `record.css`; restore tokens, typography, surfaces, controls and shell.
2. Rebuild the header around the original top-navigation structure; remove the rendered rail.
3. Rebuild the dashboard in the original composition with modern styling.
4. Add a navigation footer; verify mobile drawer and tab bar.
5. Audit every route and link in the browser.
6. Capture implementation/final screenshots, compare, refine, document.
