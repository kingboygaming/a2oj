# A2OJ — Creative Direction

**Deliverable:** 2 of 6 — the approved creative direction for the redesign
**Date:** 2026-12-04
**Direction name:** **A2OJ Ledger / Instrument Panel**
**Implemented in:** `src/app/record.css`, `src/components/SectionRail.tsx`, `src/components/SectionContext.tsx`, `src/components/Header.tsx`, `src/components/MobileNav.tsx`, `src/app/layout.tsx`

---

## 1. Thesis

> **A2OJ is a record book that happens to run competitions — and an instrument panel that happens to be beautiful.**

The interface should feel like a **bound, ruled register** kept by a serious school: numbered sections, brass index tabs, monospaced evidence, sharp paper edges, and a spine you can always find. The entertainment layer is allowed to be playful, but it lives in the same book, under the same numbering, in the same ink.

This is deliberately **not** a "dark portfolio", **not** a neon gaming HUD, and **not** a rounded SaaS dashboard. It is an **editorial instrument**: calm at rest, precise under load, quietly ceremonial at moments of progress.

---

## 2. Why this direction fits A2OJ

| Product truth | Design consequence |
|---|---|
| The core material is **code, verdicts, ranks and tabular evidence** | Monospace is the native voice, not a decorative accent. Tables, stamps and indices carry hierarchy. |
| The product is **Vietnamese** | Type and spacing are chosen for dense diacritics; Vietnamese subset is mandatory, not optional. |
| It is a **school and a judge** | Ruled sections, chapter numbers and a persistent index create institutional memory. |
| It contains **serious and playful** areas | One surface grammar unifies judge, wiki, world, chess, market and gacha. Play is expressed through content and motion, not a second visual language. |
| Users return **daily, for years** | Low-noise surfaces, stable navigation and consistent state colours reward familiarity instead of demanding re-learning. |
| Progress is **measured, not celebrated loudly** | Brass ticks, chapter marks and restrained transitions mark progress without confetti. |

---

## 3. The three registers

1. **Ledger (structure).** Ruled surfaces, tabular numerals, numbered sections, stamps, index labels, sharp 2px corners. This is the default register for every page.
2. **Instrument (interaction).** Dense controls, clear focus rings, compact monospaced labels, semantic state colours, no gratuitous transforms. This is the register for contests, submissions, admin and settings.
3. **Register of play (entertainment).** The same ruled surfaces, but with warmer imagery, rarity colour, and slightly more expressive motion. The world, chess, battle, market and gacha remain recognisably part of the same book.

---

## 4. Principles

### P1 — One book, one ink
Every surface derives from the same background, surface, border, text and accent tokens. No page gets a private palette. Legacy `--paper`, `--navy`, `--teal` names are aliased to the system so old components inherit the book automatically.

### P2 — Brass is identity; colour is state
Brass (`#d6a24b` dark / `#8a5c11` light) marks **who we are** and **where you are**: brand mark, active rail item, chapter tick, primary action. Success, warning, danger and info are separate semantic tokens and are never replaced by brass.

### P3 — Monospace is the interface, not a costume
JetBrains Mono carries navigation, labels, headings, tables, buttons, inputs, stamps and figures. Inter is retained **only** for long-form prose — problem statements (`.problem-md`) and roadmap lesson bodies — where sustained reading benefits from a humanist sans. This is a documented exception, not a second identity.

### P4 — Rules over boxes
Hierarchy comes from horizontal rules, section marks, spacing and typographic weight. Panels are allowed, but they are **ledger leaves**, not floating cards: 2px radius, 1px border, restrained inset highlight, no decorative gradient.

### P5 — Number the world
Sections are numbered (`00` overview, `01` learn, `02` compete, `03` community, `04` play, `05` admin). Entries carry their index in the rail. The header breadcrumb shows `CH.01 / Kho đề / Đề bài`. Numbering is the map; it is not ornament.

### P6 — Evidence first
Where a number exists, show its relationships: table rows, figure strips, rank context, submission counts, timestamps. Avoid free-floating "stat cards" that cannot be read comparatively.

### P7 — Motion is a tick, not a show
Entrances are short (180–460ms), ease-out, and reduced-motion-safe. The rail slides in once; chapter rules draw once; rows warm on hover. Nothing loops, pulses or competes with reading.

---

## 5. Visual identity

### 5.1 Surface and ink

- **Dark (default):** near-black ink (`#08090b`), raised register (`#0c0d10`), ledger leaf (`#0f1114`), rule (`rgb(232 226 210 / 9%)`), body ink (`#c6c1b6`), strong ink (`#f2eee4`).
- **Light:** warm paper (`#f1efe8`), leaf (`#fbf9f2`), dark ink (`#2a2721`), rule (`rgb(24 22 18 / 15%)`), brass darkened to `#8a5c11` for contrast.
- **LGBT:** violet-black paper (`#0b0910`), rose accent (`#ff6aa6`), lilac ink (`#d9d0ec`), violet rules.
- **Corners:** 2px everywhere (`--ds-radius`, `--ds-radius-sm`, `--ds-radius-lg`, `--ds-radius-badge`, `--ds-radius-pill`). Pills and badges are squared by design.
- **Shadow:** a hairline inset highlight plus a deep, low-opacity lift. No glow except the accent ring on focus.

### 5.2 Typography

| Role | Face | Size / treatment |
|---|---|---|
| Display / `h1` | JetBrains Mono | `clamp(32px, 4.2vw, 54px)`, tight tracking |
| Section `h2` | JetBrains Mono | `clamp(21px, 2.2vw, 28px)` |
| `h3` | JetBrains Mono | 17px |
| Body | JetBrains Mono | 13.5px (13px ≤680px) |
| Small / meta | JetBrains Mono | 12px |
| Long-form prose | Inter | inherited measure, `.problem-md` / roadmap lesson only |
| Stamps / labels | JetBrains Mono | 8.5–10px, uppercase, `0.12em` tracking |

Numerals are tabular in tables and figures (`font-variant-numeric: tabular-nums`). Vietnamese is loaded via the `vietnamese` subset for both faces.

### 5.3 The rail

A fixed **236px** spine at ≥1280px, starting exactly below the 82px header, ending at the viewport bottom. It contains:

- a brass `A2` mark and the brand line `A2OJ / Sổ đăng bộ · Chuyên Tin`;
- a live status dot;
- four to six numbered groups, each with a two-digit chapter index;
- entries with their own index, label, and a brass tick when active;
- an independent scroll region (`overscroll-behavior: contain`);
- a footer with the year and `A2`.

Active state uses **longest-prefix matching**, so `/wiki/roadmap/123` highlights Lộ trình rather than Wiki, and `/contests/practice` highlights Luyện tập rather than Kỳ thi. Exactly one link receives `aria-current="page"`.

### 5.4 Header

At ≥1280px the rail owns the brand and primary navigation. The header becomes a **thin instrument strip**: a 28px wire with live-contest state, dateline and season; a 54px main row with a route-aware breadcrumb (`CH.01 / Kho đề / Đề bài`) and account tools. Below 1280px the breadcrumb is hidden and the primary nav returns; below 1100px the rail and primary nav are replaced by a grouped drawer and the mobile tab bar.

### 5.5 Marks, stamps and ticks

- **Chapter tick:** a 72px brass rule above chapter/page headers, animating once from the left.
- **Stamp:** square, uppercase, tracked, 8.5px — used for verdicts, status and metadata.
- **Index label:** a small monospaced code (`01`, `CH.03`) used consistently in rail, breadcrumb and section headers.
- **Rule:** 1px ledger rule; strong rule for structural division.

---

## 6. Voice and microcopy

- **Institutional, not corporate.** `Sổ đăng bộ`, `Niên giám`, `Trực tuyến`, `Kỳ thi`, `Lộ trình`.
- **Specific, not cute.** State is named (`Đang diễn ra`, `Chưa duyệt`, `Đã AC`) rather than implied by colour alone.
- **Short labels.** Navigation is a register index, not a marketing menu.
- **No fake enthusiasm.** No "Let's go!", no exclamation marks in system chrome, no emoji as state.
- **Errors are plain.** Say what happened and what to do next; do not blame the user.

---

## 7. Motion

| Element | Motion | Duration / easing |
|---|---|---|
| Rail | fade + 8px slide from left, once | 340ms `cubic-bezier(.2,.8,.2,1)` |
| Chapter rule | scaleX from left, once | 460ms same ease |
| Rail links | background/colour/tick | 150ms |
| Ledger rows | accent-tinted hover | 140ms |
| Focus | 2px brass outline, 2px offset | immediate |
| Reduced motion | all of the above removed | `prefers-reduced-motion: reduce` |

No parallax, no infinite pulse, no scroll-jacking. The entertainment layer may use richer imagery but keeps the same timing discipline.

---

## 8. Themes

All three themes are first-class, not filters:

- **dark** — default, ink and brass.
- **light** — warm paper; brass darkened for text contrast; rail gets a paper gradient.
- **lgbt** — violet-black and rose, with lilac ink; still ruled, still monospaced.

Theme preference remains in `localStorage` under `a2oj:bg` (`themeMode: "dark" | "light" | "lgbt"`), and LED, background and sound preferences are untouched.

---

## 9. Rejected directions

| Direction | Why rejected |
|---|---|
| **Neon esports HUD** | Would make the judge feel like a game and date quickly; violates the institutional register. |
| **Minimal white SaaS** | Erases the record-book identity and the entertainment layer's character. |
| **Magazine serif (the starting point)** | Beautiful for prose, wrong for code/verdicts; widened Vietnamese display lines and competed with data. |
| **Brutalist terminal** | Monospace yes, but hostile to long-form learning and to non-technical community pages. |
| **Per-section themes** | Would fragment the product; the entertainment layer must belong to the same book. |
| **Heavy glassmorphism / glow** | Reduces contrast and legibility; decorative rather than evidential. |

---

## 10. What the direction changes on key pages

- **Dashboard:** chapter-numbered sections, a ruled figure strip, ledger tables for standings/submissions, brass ticks on progress.
- **Problems:** a register of problems with indexed rows, stamps for special judges, solved state expressed as a mark, not a coloured card.
- **Problem detail:** statement in Inter for reading; judge controls, samples and submissions in mono; a clear verdict ledger.
- **Contests:** chapter header, countdown as an instrument, problem and submission ledgers, standings as the primary evidence.
- **Wiki / roadmap:** editorial measure for reading, numbered stages, brass progress marks, sticky lesson index corrected below the header.
- **Profiles / leaderboard:** rank as a stamped figure, colour used semantically, heatmap and distribution as evidence.
- **Entertainment:** same ruled leaves, warmer imagery, rarity colour, no second design system.
- **Admin:** chapter `05`, dense ledger tables, shared shell; the rail exposes the admin group only to `ADMIN`.

---

## 11. Boundaries

This direction changes **presentation and navigation composition only**. It does not change routes, data, roles, permissions, backend contracts, judging, theming capability or personalisation. It does not introduce fake data or new dependencies. It does not commit or push.
