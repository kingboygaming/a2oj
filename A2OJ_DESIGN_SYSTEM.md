# A2OJ — Design System

**Deliverable:** 3 of 6 — the implemented design system
**Direction:** A2OJ Ledger / Instrument Panel
**Status:** Implemented and browser-verified on 2026-12-04
**Source of truth:** `src/app/record.css` (loaded last), `src/app/layout.tsx`, `src/components/SectionRail.tsx`, `src/components/SectionContext.tsx`, `src/components/Header.tsx`, `src/components/MobileNav.tsx`
**Supersedes:** the earlier "The Summit" / cyan foundation draft in this filename. That draft described tokens (`--ds-bg: #0b1220`, accent `#3cc8f0`, radius 16px, Inter headings) that are **not** what shipped. This document records what is actually in the codebase.

> All values below were read from the implementation, not proposed. Runtime geometry and contrast figures are in `A2OJ_VISUAL_QA_REPORT.md`.

---

## 1. Foundations

### 1.1 Colour tokens

#### Dark (default, `:root`)

| Token | Value | Role |
|---|---|---|
| `--ds-bg` | `#08090b` | page ink |
| `--ds-bg-raised` | `#0c0d10` | rail, raised register |
| `--ds-surface` | `#0f1114` | ledger leaf |
| `--ds-surface-2` | `#14171b` | secondary leaf / hover base |
| `--ds-surface-hover` | `#1b1f24` | row/link hover |
| `--ds-border` | `rgb(232 226 210 / 9%)` | rule |
| `--ds-border-strong` | `rgb(232 226 210 / 21%)` | structural rule |
| `--ds-text` | `#c6c1b6` | body ink |
| `--ds-text-strong` | `#f2eee4` | headings, active |
| `--ds-muted` | `#918c81` | secondary text |
| `--ds-accent` | `#d6a24b` | brass identity / active |
| `--ds-accent-strong` | `#e6b964` | brass hover |
| `--ds-accent-soft` | `rgb(214 162 75 / 12%)` | active wash |
| `--ds-accent-glow` | `rgb(214 162 75 / 22%)` | focus ring |
| `--ds-success` | `#6fc48f` | accepted / success |
| `--ds-warning` | `#d9a441` | pending / warning |
| `--ds-danger` | `#e07263` | wrong answer / danger |
| `--ds-info` | `#98a6b8` | neutral info |

#### Light (`:root[data-theme="light"]`)

| Token | Value |
|---|---|
| `--ds-bg` | `#f1efe8` |
| `--ds-bg-raised` | `#f8f6ef` |
| `--ds-surface` | `#fbf9f2` |
| `--ds-surface-2` | `#e8e4d8` |
| `--ds-surface-hover` | `#ded9ca` |
| `--ds-border` | `rgb(24 22 18 / 15%)` |
| `--ds-border-strong` | `rgb(24 22 18 / 33%)` |
| `--ds-text` | `#2a2721` |
| `--ds-text-strong` | `#14120f` |
| `--ds-muted` | `#635e53` |
| `--ds-accent` | `#8a5c11` |
| `--ds-accent-strong` | `#6f4908` |
| `--ds-accent-soft` | `rgb(138 92 17 / 10%)` |
| `--ds-success` | `#1f6b46` |
| `--ds-warning` | `#7a5200` |
| `--ds-danger` | `#a52a1f` |
| `--ds-info` | `#445873` |

#### LGBT (`:root[data-theme="lgbt"]`)

| Token | Value |
|---|---|
| `--ds-bg` | `#0b0910` |
| `--ds-bg-raised` | `#100d17` |
| `--ds-surface` | `#14101d` |
| `--ds-surface-2` | `#1b1626` |
| `--ds-surface-hover` | `#241e32` |
| `--ds-border` | `rgb(244 239 255 / 13%)` |
| `--ds-border-strong` | `rgb(244 239 255 / 29%)` |
| `--ds-text` | `#d9d0ec` |
| `--ds-text-strong` | `#f5efff` |
| `--ds-muted` | `#9d95b1` |
| `--ds-accent` | `#ff6aa6` |
| `--ds-accent-strong` | `#ff8fbd` |
| `--ds-accent-soft` | `rgb(255 106 166 / 14%)` |
| `--ds-success` | `#5fd39a` |
| `--ds-warning` | `#ffd166` |
| `--ds-danger` | `#ff8b9e` |
| `--ds-info` | `#b9a8ff` |

**Rule:** brass/rose is identity and active state only. Never use the accent for success, error or warning.

### 1.2 Typography tokens

| Token | Value |
|---|---|
| `--ds-display` | JetBrains Mono → `ui-monospace, SFMono-Regular, Consolas, monospace` |
| `--ds-display-accent` | same family (kept as a separate token for future use) |
| `--ds-mono` | same family |
| Prose face | `var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif` |
| `--ds-h1` | `clamp(32px, 4.2vw, 54px)` |
| `--ds-h2` | `clamp(21px, 2.2vw, 28px)` |
| `--ds-h3` | `17px` |
| `--ds-body` | `13.5px` (13px ≤680px) |
| `--ds-small` | `12px` |

**Font loading** (`layout.tsx`):

```ts
Inter({ variable: "--font-inter", subsets: ["latin", "vietnamese"], display: "swap" })
JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin", "vietnamese"], display: "swap" })
```

**Prose exception:** `.problem-md` and roadmap lesson bodies use Inter. Everything else — navigation, headings, tables, buttons, inputs, labels, stamps, figures — is JetBrains Mono.

**Numerals:** tabular in `.ds-table .num`, figures and rankings.

### 1.3 Geometry, radius and shadow

| Token | Value | Notes |
|---|---|---|
| `--ds-radius`, `--ds-radius-sm`, `--ds-radius-lg`, `--ds-radius-badge`, `--ds-radius-pill` | `2px` | one corner language |
| `--ds-header-h` | `82px` | actual measured header is 83px incl. border |
| `--ds-rail-w` | `236px` | fixed rail width |
| `--ds-canvas` | `1480px` | wide content canvas |
| `--ds-rule` | `1px solid var(--ds-border)` | standard rule |
| `--ds-shadow` | `0 1px 0 rgb(255 255 255 / 3%) inset, 0 18px 40px -28px rgb(0 0 0 / 55%)` | leaf |
| `--ds-shadow-lift` | inset 4% + `0 24px 48px -28px rgb(0 0 0 / 65%)` | raised leaf |

**Spacing:** the system uses a compact 4px-derived rhythm; main content padding is `30px clamp(24px,3.6vw,64px) 96px` at ≥1280px, with the existing page-level spacing preserved elsewhere. Controls keep a ≥44px target where the original component set did; compact rail/table controls are ≥24px and audited for small targets.

### 1.4 Motion tokens

| Token | Value |
|---|---|
| `--ds-ease` | `cubic-bezier(.2, .8, .2, 1)` |
| `--ds-duration` | `180ms` |

Named motion: `ledger-rail-in` (340ms), `ledger-tick-in` (460ms). All are disabled under `prefers-reduced-motion: reduce`.

---

## 2. Navigation system

The navigation is the most important structural decision in this redesign. It has **three tiers**, each with one job.

### 2.1 Tier 1 — persistent section rail (≥1280px)

- Fixed, `top: var(--ds-header-h)`, `bottom: 0`, `left: 0`, `z-index: 100`, width `236px`.
- Flex column: brand/status → scrollable nav → footer.
- Groups (rendered in order): `00 Tổng quan`, `01 Học`, `02 Thi đấu`, `03 Cộng đồng`, `04 Giải trí`, and `05 Quản trị` (only for `ADMIN`).
- Each entry: two-digit index, label, brass tick when active.
- Active state: **longest-prefix match**; exactly one `aria-current="page"`.
- Scroll: `.ds-rail-scroll { overflow-y: auto; overscroll-behavior: contain }`.
- Brand moves here from the header at this breakpoint.

### 2.2 Tier 2 — header instrument strip (≥1280px)

- 28px wire: live contest / dateline / season / tools.
- 54px main row: route-aware breadcrumb + account actions.
- Breadcrumb: `CH.{index}` + section link + `/` + leaf label. Leaves are mapped in `SectionContext.tsx` (e.g. `Kho đề / Đề bài`, `Đấu trường / Bảng xếp hạng`, `Lộ trình / Bài học`).
- The old `PrimaryNav` and desktop brand are hidden at this breakpoint.

### 2.3 Tier 3 — drawer + tab bar (<1100px)

- `MobileNav` drawer mirrors the rail groups, includes the admin link for admins, closes on Escape, and returns focus to its trigger.
- `MobileTabBar` remains the five-item bottom bar.
- At 1100–1279px the header still shows `PrimaryNav`; the rail and breadcrumb are hidden.

### 2.4 Breakpoint matrix

| Width | Rail | Breadcrumb | Primary nav | Drawer/tab bar |
|---|---|---|---|---|
| ≥1280px | visible | visible | hidden | hidden |
| 1100–1279px | hidden | hidden | visible | hidden |
| <1100px | hidden | hidden | hidden | drawer + tab bar |
| <680px | hidden | hidden | hidden | compact drawer + tab bar |

### 2.5 Colour and state contract

| State | Treatment |
|---|---|
| Rest | muted text; transparent background |
| Hover | `--ds-surface-2`; strong ink |
| Active | brass-tinted left wash + 2px inset brass bar + brass index + brass tick |
| Focus-visible | 2px brass outline, offset 2px (inset -2px inside rail) |
| Disabled | reduced opacity; no brass |

No other colour is permitted for navigation state.

---

## 3. Surfaces and components

### 3.1 Ledger leaf (`ds-panel`, `ds-note`, `ds-find`, `ds-empty`, `ds-auth-card`, `ds-notice`)

- Background `--ds-surface`; 1px `--ds-border`; 2px radius; `--ds-shadow`.
- Header row uses a strong rule; body uses standard rules.
- No decorative gradients except a 1.5% top wash on figure strips.

### 3.2 Tables (`ds-ledger`, `ds-table`)

- Header: uppercase, tracked, muted, strong bottom rule.
- Rows: 1px rules; hover `color-mix(in srgb, var(--ds-accent) 4%, transparent)`.
- Numeric cells: tabular, right-aligned.
- Verdicts use semantic stamps/tokens, never brass.

### 3.3 Stamps (`ds-stamp`)

- Square (`border-radius: 0`), mono, 8.5px, uppercase, `0.12em` tracking.
- Used for verdict, status, role, special judge, contest phase.

### 3.4 Buttons (`ds-btn`)

- Square, mono, 11.5px, weight 500.
- Primary: brass fill with dark ink (`#1a1206`), weight 700; light theme uses `#fffdf7` ink.
- Small: `min-height: 36px`, 10.5px.
- Hover does **not** translate; state is colour/rule only.

### 3.5 Inputs (`ds-input`, `ds-select`)

- Square, mono, 12.5px.
- Focus: `box-shadow: 0 0 0 2px var(--ds-accent-soft)` plus the global outline.
- Labels: mono, 9px, uppercase, `0.13em`.

### 3.6 Figures and chapters

- `.ds-chapter::before`, `.ds-page-header::before`, `.ds-hero::before`: 72px brass rule above the section (48px ≤680px), animating `scaleX` once.
- Figure strips: strong top rule, large tabular figures, labels in mono.
- Index labels and ledger titles rebalanced for mono widths (15px where a serif previously allowed 18–20px).

### 3.7 Roadmap

- Roadmap palette remapped: accent → brass, "cyan" → warning, "green" → success.
- Lesson sidebar sticky offset corrected to sit below the 82px header.
- Lesson prose uses Inter; stage metadata and controls use mono.

### 3.8 Legacy compatibility

Legacy aliases are mapped to the system so older components inherit the book without rewrites:

| Legacy | Maps to |
|---|---|
| `--paper` | `--ds-surface` |
| `--navy` | `--ds-text-strong` |
| `--navy-2` | `--ds-text` |
| `--teal` | `--ds-accent` |
| `--line` | `--ds-border` |
| `--ink` | `--ds-text` |
| `--cream` | `--ds-text` |
| `--amber` | `--ds-warning` |
| `--roadmap-accent` | `--ds-accent` |
| `--roadmap-cyan` | `--ds-warning` |
| `--roadmap-green` | `--ds-success` |

---

## 4. Accessibility contract

| Requirement | Implementation |
|---|---|
| Skip link | `.ds-skip-link` → `#main-content` |
| Landmarks | `<header>`, `<main id="main-content">`, `<aside aria-label="Điều hướng khu vực">`, `<nav aria-label>` |
| Active page | `aria-current="page"` on rail and breadcrumb |
| One `h1` per route | Audited on 19 routes |
| Focus visible | Global 2px brass outline, 2px offset |
| Drawer keyboard | Escape closes; focus returns to trigger |
| Reduced motion | Rail/tick/row transitions disabled |
| Contrast | Light muted 5.60:1, light accent 5.04:1; LGBT accent 7.41:1, muted 6.95:1 (measured) |
| Vietnamese | `vietnamese` subset loaded for both faces |
| Decorative marks | `aria-hidden="true"` on index/tick/dot |

---

## 5. Do / Don't

| Do | Don't |
|---|---|
| Use brass for identity, active nav, primary action | Use brass for success, error or warning |
| Use 2px corners everywhere | Mix rounded cards with sharp ledger leaves |
| Use JetBrains Mono for interface text | Use mono for long problem statements |
| Number sections and entries | Number things that have no order |
| Use rules to divide content | Nest panels inside panels |
| Keep motion short and once-only | Loop, pulse, parallax or scroll-jack |
| Show evidence in tables and figures | Use free-floating stat cards with no comparison |
| Load Vietnamese subsets | Rely on a Latin-only subset |
| Preserve legacy aliases | Rewrite working components for style only |

---

## 6. Governance

- `record.css` is the final cascade layer and the authoritative visual layer. Add new system rules there; do not fork a second stylesheet.
- New components must consume `--ds-*` tokens. Raw hex values in components are a bug unless they are data (e.g. rank colours from `lib/ranks.ts`).
- New routes must be added to `SectionRail` and `SectionContext` with a real label and index; do not invent routes.
- Any new navigation surface must reuse the active/focus/disabled contract above.
- Run `node ui-qa/audit.mjs` and targeted `eslint` before claiming a visual change is complete.

---

## 7. File map

| Concern | File |
|---|---|
| Tokens, shell, components, motion, themes | `src/app/record.css` |
| Fonts and document shell | `src/app/layout.tsx` |
| Persistent rail | `src/components/SectionRail.tsx` |
| Breadcrumb | `src/components/SectionContext.tsx` |
| Header composition | `src/components/Header.tsx` |
| Mobile drawer + tab bar | `src/components/MobileNav.tsx` |
| Primary nav (1100–1279px) | `src/components/PrimaryNav.tsx` |
| Theme persistence | `src/components/ThemeToggle.tsx` / background picker (`a2oj:bg`) |
| Audit harness | `ui-qa/audit.mjs` |
