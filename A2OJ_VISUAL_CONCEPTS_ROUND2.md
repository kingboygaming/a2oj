# A2OJ — Visual Concepts, Round 2

**Mission:** Radical Visual Reinterpretation & Product Experience Transformation
**Date:** 2026-12-03
**Status:** Three concepts developed, one selected. No user approval is required or awaited.
**Decision authority:** Main agent, after Creative Director proposal and UX/Design-System review.

---

## 0. How this document differs from a mood board

The three concepts below are **different products of composition**, not three palettes. Each one changes what a page is made of, how navigation reads, how data is presented, and how the interface moves. Each is judged against the mission's criteria rather than against personal taste.

The previous direction, **"The Summit — Calm Ascent"**, is assessed first. It is neither blindly preserved nor blindly rejected.

---

## 1. Reassessment of "The Summit — Calm Ascent"

### What Round 1 got right (keep)

- **Information honesty.** No fabricated metrics, real Prisma data, real contest state, real submission history.
- **Operational clarity.** Filters, pagination, contest access, submission controls, admin actions are reachable.
- **Theme discipline.** Dark/light/LGBT tokens exist, persistence works, contrast was treated seriously.
- **Accessible foundations.** Skip link, focus-visible rings, one `h1`, landmarks, reduced-motion handling, no horizontal overflow.
- **Quiet restraint.** No gratuitous glassmorphism, no rainbow borders in content, motion is short and purposeful.
- **Build integrity.** TypeScript and changed-file lint were clean; the production build compiled.

### Why it failed to transform the product

| Summit assumption | Consequence |
|---|---|
| "Calm" means low contrast in hierarchy | Everything is equally calm, therefore equally unimportant. No focal point. |
| "Ascent" is expressed by progress bars | The metaphor is not visible in composition; it lives in copy, not layout. |
| Consistency means one panel primitive | Every route becomes the same dashboard. Consistency collapses into sameness. |
| Technical quiet means all-sans neutrality | The product has no typographic voice and no recognisable front page. |
| Cards organise information | Ten rounded boxes per screen flatten hierarchy and read as generic SaaS. |
| A 1200px container suits every page | Prose and data share one measure; wide screens are wasted. |

**Ruling:** keep the *values* (honesty, restraint, accessibility, operational clarity) and discard the *composition*. The new direction must be bolder in hierarchy while remaining quiet in decoration.

---

## 2. Concept A — "THE RECORD" (Sổ đăng bộ đấu trường)

### Brand personality
An institutional record book for a serious programming school: **authored, dated, ruled, accountable**. Calm authority rather than startup friendliness. It should feel like the front page of a school's competition archive — something you would print, sign, and keep.

### Visual signature
- **Paper-and-ink** surfaces with **hairline rules** instead of floating cards.
- **Display serif** for names, titles, and chapter numbers; **Inter** for UI; **JetBrains Mono** for all figures, slugs, and timestamps.
- **Editorial asymmetry**: a wide primary record, a narrow marginal rail, with vertical rules separating them.
- **Numbered chapters** (`01 — BÀI TẬP`, `02 — KỲ THI`) as page identity.
- **One signal colour** (vermilion/ember) used for action and live state, never as decoration.
- Data shown as **ledgers**: aligned columns, tabular numerals, stamps, ticks, seals.

### Colour architecture
| Role | Dark | Light | LGBT |
|---|---|---|---|
| Canvas | ink `#0c0f14` | warm paper `#f4f1e8` | near-black `#0d0b12` |
| Raised | `#12161d` | `#fbf9f3` | `#15111d` |
| Text | warm off-white `#f1ede3` | `#171512` | `#f4efff` |
| Muted | `#8f8a7e` | `#6b655a` | `#a9a2ba` |
| Rule | `rgb(241 237 227 / 14%)` | `rgb(23 21 18 / 16%)` | `rgb(244 239 255 / 14%)` |
| Signal | ember `#ff7a45` | burnt orange `#b3400f` | magenta `#ff5c9e` |
| Success | `#57c98a` | `#1f6b46` | `#5fd39a` |
| Warning | `#e8b34a` | `#8a5a00` | `#ffd166` |

The LED toggle still drives the header's live rule and accent glow. Background picker layers continue to work under the canvas.

### Typography direction
- Display: `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif` — already present on most systems, no new dependency.
- UI: Inter (existing).
- Data: JetBrains Mono (existing).
- Scale contrast is deliberately large: chapter title `clamp(38px, 6vw, 72px)`, section title `clamp(22px, 3vw, 30px)`, eyebrow `11px` uppercase with `0.18em` tracking.
- Figures use `font-variant-numeric: tabular-nums` and serif numerals at display sizes.

### Navigation composition
- **Two-tier masthead.**
  - *Wire*: date, live-contest status, and the four preference tools, in 11px uppercase mono with hairline separators.
  - *Masthead*: large serif `A2OJ` wordmark + institutional line (`Sổ đăng bộ thuật toán · Chuyên Tin`), then a numbered horizontal index of sections; account at far right.
- Active section marked by a rule beneath the label and its chapter number in signal colour.
- Mobile keeps the existing dropdown and bottom tab bar, restyled as an index; the mobile masthead shows wordmark + menu + account only.

### Dashboard composition
1. **Dateline** — weekday/date, season, live contest, page chapter number.
2. **Front-page lead** — oversized serif greeting, one-sentence position, and a four-figure **ledger strip** (solved, submissions, AC rate, rank) separated by hairlines.
3. **Record body** — two columns divided by a vertical rule: left *Hoạt động gần đây* as a ruled submission ledger; right *Mục lục* (quick destinations) + live contest note.
4. **Honour roll + notices** — two columns, leaderboard ledger and announcement index.
5. **Closing indexes** — new problems, recent contests, in two compact ruled lists.

### Content layout
- Prose: max `68ch`, generous leading; samples as ruled specimen blocks.
- Data: full content width up to a wider `1440px` canvas with `clamp` gutters; prose nested in a narrower column.
- Every section opens with a rule, a chapter number, and a serif title — no repeated card headers.

### Data visualisation language
- Ledger columns, ordinal numerals, three-tick difficulty, solved stamps, delta arrows, thin progress rules.
- Heatmap stays but is framed as a calendar record with a ruled legend.
- Skill distribution becomes labelled horizontal rules rather than mini-cards.

### Interaction and motion
- Motion is **typographic and linear**: rules draw in, underlines extend, ledgers fade up 6px, the live dot pulses once. 150–240ms.
- No card lift, no glow, no scale on hover. Links underline; rows tint at 4% signal.
- Dropdowns keep their spring but reduce travel.

### Responsive behaviour
- Two-column record collapses to single column at 1024px; the rail moves below the lead.
- Chapter titles scale fluidly; ledgers scroll horizontally with a visible region label on mobile.
- Masthead collapses at 1100px to wordmark + menu; utility wire hides behind the menu; bottom tab bar remains at ≤680px.

---

## 3. Concept B — "ARENA GRID" (Đấu trường phát sóng)

### Brand personality
A broadcast esports arena: loud, temporal, high-stakes. Built around the moment a contest starts. Competitive programming as a live sport with a scoreboard.

### Visual signature
- Near-black stadium canvas with **diagonal cut blocks**, oversized condensed numerals, and a persistent **live ticker**.
- Panels replaced by **broadcast slabs** with corner cuts and dense metadata strips.
- Neon signal green/red used as state, with team/contest colour coding.

### Colour architecture
Stadium black, floodlight white, signal green `#7dff6a`, alert red, electric blue. Light theme is a "day session" variant (bone white, black slabs, same signal colours). LGBT retains a dark stage with rainbow ticker.

### Typography
Condensed grotesque display (system `"Arial Narrow", "Helvetica Neue Condensed"` fallback) + mono for all numbers. Very large scores, small labels.

### Navigation
A top broadcast bar with a **live ticker** (recent ACs scrolling), then a left **arena rail** with contest sections. Mobile becomes a scoreboard header plus a drawer.

### Dashboard
Full-width scoreboard hero: next/live contest, countdown as the largest element, then live submission feed, standings snapshot, and personal scoreboard. The page behaves like a broadcast control room.

### Content layout
Asymmetric slabs, overlapping edges, angled section dividers. Problem detail becomes a "match sheet" with statement and editor side by side under a scoreboard header.

### Data visualisation
Scoreboards, rank deltas, solve timelines, verdict streams. Strong emphasis on live state and comparison.

### Motion
Ticker scroll, score flips, pulse on new AC, countdown digit transitions. Higher energy; must be aggressively reduced-motion safe.

### Responsive
Scoreboard stacks; ticker becomes a single line; rail becomes a bottom sheet.

### Honest assessment
This would be the most *visually loud* option, and it fits contests. But applied to profiles, wiki, admin, and learning content it becomes costume: every page shouts, and the product is mostly not live. It also risks accessibility and performance (continuous ticker motion, dense neon contrast). **Rejected as the global direction.**

---

## 4. Concept C — "ATLAS" (Bản đồ tri thức)

### Brand personality
A learning expedition: curious, spatial, progressive. A2OJ as a map of algorithmic territory rather than a scoreboard.

### Visual signature
- A **map canvas** with connected topic nodes, contour lines, and routes.
- Soft paper cards with pinned labels, dashed paths, and stage markers.
- Progress shown as territory explored, not bars.

### Colour architecture
Warm cartographic paper, forest green, ochre, river blue. Dark theme is a night map. LGBT uses a prismatic route layer.

### Typography
Humanist sans for labels with a slab/display serif for place names; hand-written annotation accents (used sparingly).

### Navigation
A persistent **map legend** side rail on desktop; topics as spatial regions; a "you are here" marker. Mobile uses a bottom map sheet.

### Dashboard
A personal map: current region, next milestones, recently explored topics, and a route recommendation. Contests appear as timed expeditions.

### Content layout
Statement pages as "field notes"; problems as locations with difficulty terrain; profile as an explored-territory map.

### Data visualisation
Topic maps, route completion, terrain difficulty, streaks as trails.

### Motion
Paths draw, nodes settle, map pans. Slow and calm.

### Honest assessment
This is the strongest *learning* metaphor and would differentiate the profile/problem-discovery experience. But the map is a heavy metaphor to maintain: it demands real topic taxonomy and risks becoming decorative fake geography; it fits discovery and roadmap, not judging, admin, or standings. It is also the hardest to keep accessible and fast. **Not selected globally; its best ideas (topic progression, "next milestone") are absorbed selectively into The Record.**

---

## 5. Comparison

| Criterion (priority) | A — The Record | B — Arena Grid | C — Atlas |
|---|---|---|---|
| Visual distinctiveness (very high) | **High** — editorial identity no competitor clone shares | Very high, but loud and generic-esports | Very high, but map-genre familiar |
| Competitive-programming usability (very high) | **Very high** — ledgers, stamps, tabular figures | High for contests, poor elsewhere | Medium — less direct for judging |
| Learning experience (very high) | High — chapters, progression, records | Low — spectacle over learning | **Very high** conceptually |
| Information hierarchy (very high) | **Very high** — rules and measure encode hierarchy | Medium — everything shouts | Medium — spatial hierarchy obscures text |
| Product identity (very high) | **Very high** — "the record book" is ownable | High but borrowed from esports | High but borrowed from map apps |
| Responsive design (high) | **High** — rules and columns collapse cleanly | Medium — slabs and ticker fight small screens | Low–medium — maps are hard on mobile |
| Accessibility (high) | **High** — AA contrast, linear reading order | Medium — motion/neon risk | Medium — spatial reading order risk |
| Implementation feasibility (high) | **High** — CSS + markup, existing components retained | Medium — many custom surfaces | Low — taxonomy/data not present |

### Decision

**Selected: Concept A — "THE RECORD".**

Why it is stronger:
1. It changes **composition** (masthead, chapters, ledgers, asymmetric record) rather than merely styling boxes.
2. It is **ownable**: an editorial record book is specific to a school judge; esports and map metaphors belong to other products.
3. It serves **all** product areas — reading, competing, learning, trading, administering — without costume.
4. It preserves the Round 1 values that worked (restraint, honesty, accessibility) while discarding the panel monoculture.
5. It is feasible without new dependencies, fake data, or backend changes.
6. Its hierarchy is **typographic and linear**, which is inherently responsive and accessible.

Two ideas are borrowed deliberately:
- From Arena Grid: a **live contest dateline/ticker** in the masthead and dashboard, as a single line of real state — energy without noise.
- From Atlas: **chapter numbers and progression framing** ("record", "milestone") that make learning legible without inventing geography.

---

## 6. Shared Design Decision Record (binding for implementation)

| Decision | Value | Rationale |
|---|---|---|
| Direction | The Record | Selected above |
| Display face | System serif stack (Iowan/Palatino/Georgia) | Distinct voice, zero dependency risk |
| UI face | Inter (existing) | Preserve readability and licensing |
| Data face | JetBrains Mono (existing) | Figures, slugs, timestamps |
| Canvas | `clamp` gutters, max `1480px`; prose `68ch` | Separate data width from reading measure |
| Radius | `0` for structural surfaces, `2px` for controls/badges | Remove the rounded-card signature |
| Surfaces | Paper + hairline rules; panels only where containment is functional | Kill panel monoculture |
| Accent | Ember/vermilion signal; theme-specific values | One meaningful signal colour |
| Chapters | Numbered section rules on every major page | Navigation and identity |
| Data | Ledgers, ordinals, tabular numerals, ticks/stamps | Present evidence, not decoration |
| Motion | 150–240ms, opacity/transform of rules and rows only | Performance and reduced-motion safety |
| Themes | Preserve dark/light/LGBT, LED, background, sound | Mission constraint |
| Accessibility | AA contrast, visible focus, one `h1`, semantic tables, no colour-only meaning | Mission constraint |
| Non-goals | No new deps, no API/schema/auth changes, no mock data, no commit | Mission constraint |

### Implementation guardrails
- Keep all existing data fetching, server actions, props, and client component contracts.
- Keep existing `ds-*` class names working where consumed elsewhere; evolve their styles rather than deleting the vocabulary.
- Add new `ds-*` primitives only where they encode a repeated composition (chapter head, ledger, rail, record strip).
- Verify each vertical slice in the browser before moving on.

---

## 7. Expected before/after signature

| Surface | Before (Round 1) | After (The Record) |
|---|---|---|
| Shell | one 64px app bar, tile logo, six equal links | two-tier masthead, serif wordmark, numbered index, utility wire |
| Dashboard | greeting + 4 KPI tiles + 9 panels | dateline + serif lead + figure ledger + record columns |
| Problemset | filter panel over table panel | chapter head + inline finding aid + ruled ledger |
| Problem detail | 50/50 panels; badges wall | spec band + editorial statement + sticky desk |
| Contests | 9-column table in a panel | live fixture band + seasonal ledger |
| Profile | five stat tiles + stacked panels | dossier identity + record ledger + marginal notes |
| Marketplace | panel header + card grid | bourse quote strip + catalogue sheet |
| Admin | repeated page headers | console frame + dense ruled tables |
