# A2OJ — Visual Audit, Round 2

**Mission:** Radical Visual Reinterpretation & Product Experience Transformation
**Date:** 2026-12-03
**Repository:** `D:\a2clttoj` (source of truth)
**Reference product:** https://a2oj-cltt.vercel.app/
**Auditor roles:** Creative Director, UX Architect, Design System Engineer, Visual QA Engineer
**Evidence base:** live routes at `http://localhost:3000`, `ui-qa/round2-baseline/` (10 routes × 8 viewports), source inspection of `src/app`, `src/components`, `src/app/ui-system.css`, `src/app/globals.css`, and a read-only component inventory.

> Scope note: this audit assesses Round 1's shipped interface. It does not re-audit the product's functional correctness. Screenshots are saved in `artifacts/visual-redesign-round2/baseline/` for human visual review. No image was fabricated.

---

## 0. Verdict in one paragraph

Round 1 produced a **consistent, technically competent, accessible skin**. It did not produce a **distinctive product identity**. Every major route is assembled from the same three ingredients: a page header with an eyebrow, a 16px-radius panel, and a table or list inside another panel. The result reads as a well-organised generic SaaS dashboard — not as the record book of a competitive programming school. The problem is compositional, not decorative: changing colour, radius, or font alone cannot fix it.

The redesign must therefore change **page architecture, typographic voice, data presentation, and navigation composition**, while keeping the product's real workflows intact.

---

## 1. Method and coverage

### 1.1 Baseline capture

`ui-qa/audit.mjs` was run with `EXTENDED_ROUTES=1` and label `round2-baseline`, at eight required viewports:

| Class | Viewports |
|---|---|
| Desktop | 1920×1080, 1440×900, 1366×768 |
| Tablet | 1024×768, 768×1024 |
| Mobile | 430×932, 390×844, 360×800 |

Routes: dashboard `/`, problemset `/problems`, problem detail `/problems/a-cong-b`, contests `/contests`, contest detail, contest standings, user profile, marketplace `/market`, entertainment `/gacha`, admin `/admin`.

Per route/viewport the harness records: document overflow, h1 count, body/section geometry, computed typography, console errors, page errors, full-page screenshot, and axe results at 1440 and 390.

### 1.2 Limitations

- **The audit model cannot decode PNG pixels.** Visual judgement is therefore supported by DOM geometry, computed styles, source composition, and axe results; PNGs are preserved as the human-review artefact. This limitation is reported again in the final report.
- **No `ADMIN` account exists in the development database.** `/admin` is protected by role. Admin evidence is source-level plus shared-shell; it is marked *partially verified* wherever runtime data is required.
- **No authenticated fixture was used for submission/judging.** Baseline capture is public-route evidence. Destructive or fabricated production data was not created.

---

## 2. Measured system-level findings

| # | Finding | Evidence | Why it matters |
|---|---|---|---|
| S1 | **One skeleton for almost every route.** `ds-page > ds-page-header (eyebrow, h1, subtitle, actions) > ds-panel(s)` is reused by problemset, contests, contest detail, leaderboard, profiles, gacha, and every admin page. | Component inventory; `src/app/problems/page.tsx:139`, `contests/page.tsx:48`, `users/[username]/page.tsx:58`, `admin/page.tsx:77`. | Pages are interchangeable. A user cannot tell from composition whether they are solving, competing, or administering. |
| S2 | **Panel monoculture.** Every surface is `ds-panel` with `--ds-radius: 16px`, 1px border, same header/body/footer padding. | `ui-system.css:611-656`. | Consistency has become sameness; hierarchy is expressed only by content length. |
| S3 | **Content canvas underuses the screen.** `body > main` is capped at `1200px` with `32px` padding at every width. | `ui-system.css:211-217`. | At 1920px the product occupies 62.5% of the viewport, leaving two large inert gutters. Competitive data wants width; prose wants a measure. The system applies one width to both. |
| S4 | **No display typographic voice.** Body/headings are all Inter; headings only vary by `clamp(30–40px)` and weight. | `layout.tsx:5-12`; `ui-system.css:233-255`. | A2OJ has no recognisable "front page" voice. Long problem statements and dense tables read at the same register as navigation. |
| S5 | **Cards are the default answer.** Dashboard, stats, podium, marketplace listings, profile sections, contest info, and samples are all rounded cards; the leaderboard even nests panels inside a panel. | `leaderboard/page.tsx:285-378`; `problems/[slug]/page.tsx:354-408`; `page.tsx:174-298`. | Repeated rounded boxes flatten hierarchy and produce the generic-dashboard impression the mission rejects. |
| S6 | **Data is presented as decoration, not as evidence.** Four `StatCard`s appear as large rounded tiles; numbers are large but carry little relational information. | `page.tsx:301-306`; `StatCard.tsx:17-36`. | There is no ledger, ranking rhythm, distribution, or historical comparison — the material of a judge platform is absent. |
| S7 | **Navigation is a single undifferentiated row.** 64px header: 36px brand tile, six text links, four icon tools, account. | `Header.tsx:47-68`; `ui-system.css:185-231`. | No sense of section, season, or live competition state. Tools and destinations compete at the same weight. |
| S8 | **Mixed legacy styling persists.** Marketplace and gacha still mix `--line/--navy/--paper/--teal` raw classes, `Card`, `Button`, and custom gradients with `ds-*` classes. | `MarketplaceHeader.tsx`, `MarketTab.tsx`, `GachaPageClient.tsx`. | The two most "product-character" areas are the least governed by the system. |
| S9 | **Admin has no shared shell.** Ten admin routes repeat headers and back-links; no admin sub-navigation or density mode. | `src/app/admin/**/page.tsx`. | Admin feels like a collection of pages rather than an operations console. |
| S10 | **Page composition is almost entirely one-column stacks.** Only the dashboard has a real rail; problem detail is a symmetrical 50/50. | Inventory §5.6. | Long pages become scroll inventories; there is no editorial hierarchy of primary/secondary/tertiary content. |

### 2.1 Baseline runtime signals (public routes)

- Horizontal overflow: **false** on all audited public routes/viewports.
- Exactly **one `h1`** per route.
- Console/page errors: **0** on the audited public routes.
- These are good foundations to preserve; the redesign must not regress them.

---

## 3. Route-by-route audit

### 3.1 Global shell (`layout.tsx`, `Header`, `PrimaryNav`, `MobileNav`, `UserMenu`)

**Observed**
- A single 64px bar: logo tile + "A2OJ / Chuyên Tin", six equal text links, four icon-only tools, account. On mobile the same links move into a dropdown plus a five-item fixed tab bar.
- The header is visually a rounded-surface app bar floating over the page; brand mark is a 36px rounded square.
- Theme tools (background, sound, LED, theme) are always visible on desktop and sit at the same weight as login/account.
- No global context beyond the logo: no current season, no live contest indicator, no section index.

**Why it harms the experience**
- The shell is the product's strongest identity carrier and currently carries none. It could belong to any analytics tool.
- Tool overload in the primary bar dilutes the action hierarchy.
- Mobile navigation is functional but generic: a full-screen-less dropdown plus a tab bar, with no sense of place.

**Proposed response (selected concept: The Record)**
- Replace the app bar with a **masthead**: a thin utility wire (date, live status, theme/audio/LED/background tools) above a primary masthead row carrying a large serif wordmark, a one-line institutional subtitle, and a numbered section index (`01 Bài tập`, `02 Kỳ thi`, …).
- Demote tools to the utility wire; promote destinations and current section.
- Keep `PrimaryNav`, `MobileNav`, all dropdowns, focus behaviour, and the 60px mobile tab bar, but restyle and re-order them as an index rather than pills.

### 3.2 Dashboard `/`

**Observed**
- Hero: greeting + subtitle + progress bar + two buttons.
- Announcements panel (left) and two panels in a 280px rail (calendar, quick links).
- Four large stat tiles.
- Highlight section containing a full-width leaderboard panel followed by three identical `DataCard` panels.
- A final recent-submissions panel.
- Roughly **10 bordered rounded surfaces** before the page ends; hierarchy is a stack of equal boxes.

**Why it harms the experience**
- The first viewport says "dashboard template": greeting, KPI tiles, announcement card, quick links.
- The most distinctive content A2OJ owns — solved ledger, judge activity, contest calendar, rank movement — is buried or reduced to a number tile.
- No focal point, no editorial rhythm, no reason to look left vs right.

**Proposed response**
- Rebuild the first viewport as a **record front page**: oversized serif greeting, today's date and live contest in a ruled dateline, then a horizontal **ledger strip** of four figures separated by hairlines (no tiles).
- Second band: **activity ledger** (recent submissions as ruled rows with verdict stamps) as the main column; **index + live contest** as a narrow editorial rail.
- Third band: two columns — **honour roll** (leaderboard) and **notices** (announcements) — separated by a vertical rule, not boxes.
- Move "new problems" and "recent contests" into compact ruled indexes at the bottom.

### 3.3 Problemset `/problems`

**Observed**
- Header, then a full filter **panel** (labels + search + three selects + button), then a **results panel** whose header repeats a count, then a table.
- Each row stacks title, up to five badges, slug, tags, and edit link in one cell; row height is driven by metadata, not by scanning needs.
- There are effectively two "containers" between the user and the first problem.
- Pagination is a toolbar of two large buttons and a badge.

**Why it harms the experience**
- This is the most-used page, and it behaves like an admin CRUD table with a form on top.
- Scannability is low: the eye must cross badges and tags before comparing difficulty or solved state.
- Filters are hidden behind a submit action, so exploration feels heavy.

**Proposed response**
- Turn the page into a **finding aid + ledger**: integrate search into the chapter header, expose difficulty as an inline text index (Tất cả / Dễ / Trung bình / Khó), keep tag/solved as compact selects, and apply filters on submit exactly as today.
- Render results as a **ruled ledger**: leading ordinal, title + slug, difficulty as three ticks, solved as a stamp, submissions as a right-aligned figure. No panel around the table.
- Keep pagination and all query semantics unchanged.

### 3.4 Problem detail `/problems/[slug]`

**Observed**
- Reading and operating surfaces are visually identical rounded panels in a 50/50 split.
- Metadata is a wall of eight badges (limits, I/O, author, scoring, gacha reward, judge type) inside the statement panel header.
- Samples are nested panels inside the statement panel; PDF is a panel inside a panel.
- Submission history is another section with a panel-based list.

**Why it harms the experience**
- The statement — the thing a contestant reads for an hour — has the same visual weight as controls and chrome.
- A 50/50 split gives equal width to prose and editor at large screens; prose measure becomes either too wide or cramped depending on viewport.
- Metadata is unskimmable and mixes contractual facts (time/memory) with rewards.

**Proposed response**
- A **workspace**: a narrow, ruled **specification band** across the top (limits, I/O, judge, scoring, author) using definition-list rhythm; then an asymmetric grid with a generous statement column (editorial measure) and a narrower sticky **submission desk** rail separated by a vertical rule.
- Samples become two-column ruled specimen blocks, not nested cards.
- Keep `SubmitPanel`, `ProblemSubmissionsList`, PDF handling, contest/practice logic unchanged.

### 3.5 Contests `/contests` and standings

**Observed**
- Contest list: header, a practice banner in a panel, then a panel containing a 9-column table at 13px.
- Every state is a badge; every action is a ghost button; the page is dense without being dramatic.
- Standings: header stats in tiles, a podium of panels inside a panel, search toolbar, then another table.
- No visual distinction between "live now", "upcoming", and "archive" beyond badge colour.

**Why it harms the experience**
- A contest is the product's most theatrical moment; the interface treats it as a database listing.
- Live timing is a badge rather than a focal instrument.
- The podium is boxed three times, weakening the sense of rank.

**Proposed response**
- Contest list becomes a **seasonal fixture list**: a live/next fixture band with oversized countdown typography, then a ruled ledger grouped by state.
- Standings becomes a **ranking table** with a clear hierarchy: top three as an unboxed honour row, then a continuous table with rank, competitor, solved, and score aligned in tabular numerals.
- Keep countdown, registration, password, and navigation components.

### 3.6 User profile `/users/[username]`

**Observed**
- Identity inside a panel; then a vertical stack of five stat tiles, a heatmap panel, a skill panel, and a rank panel.
- Each block is equally weighted; the person is less prominent than the dashboard furniture.
- Own profile `/profile` repeats the same panel stack plus more panels.

**Why it harms the experience**
- A profile should read as a **dossier**: who this person is, what they have done, how they are improving. Instead it reads as another settings dashboard.
- No connection between identity, activity, skill, and rank.

**Proposed response**
- **Dossier layout**: a ruled identity band with large initials/avatar, name in serif, role/school/joined metadata, and a five-figure record ledger; then a two-column body — activity heatmap and skill distribution as the main record, rank and featured card as a marginal note.
- Keep all statistics and components; change their framing and reading order. No invented data.

### 3.7 Marketplace `/market`

**Observed**
- The header is a panel with two wallet stat blocks and a custom tab strip.
- Listings are a 4-column grid of `Card`-based tiles.
- Legacy tokens and raw classes still mix with `ds-*`.
- Tabs are client-state, not routes (preserve).

**Why it harms the experience**
- The marketplace has the most potential for its own character, but currently looks like the dashboard with different labels.
- Mixed tokens make theme behaviour fragile.

**Proposed response**
- Give the marketplace a **bourse** identity: a compact ruled header with the wallet as a quote strip, tabs as an index, listings as a **catalogue grid** with price and rarity aligned like a market sheet. Consistent typography and tokens, distinct composition.
- Do not change buying/selling/inventory logic.

### 3.8 Entertainment `/gacha`

**Observed**
- A large banner panel with a split hero, then pull stage and collection; collection tiles are custom raw surfaces.
- Gradient/glow language from the legacy layer partially survives.

**Why it harms the experience**
- It is the one place where a more theatrical visual language is justified, but it currently mixes residual gradients with the flat system.
- It does not feel like a deliberate "other mode" of A2OJ.

**Proposed response**
- Treat it as the **night edition** of the record: same type and rules, but a darker stage, larger display type, and controlled accent. Keep pull animations, rarities, and modals; normalise tokens.

### 3.9 Admin `/admin` and subroutes

**Observed**
- No admin layout or sub-navigation. Each page re-declares header, back link, stats, and table.
- Dashboard is a grid of module cards; subpages are form/table panels.
- No density mode or consistent destructive-action hierarchy.

**Why it harms the experience**
- Operational work is slower: navigation between modules requires going back to the hub.
- The interface does not communicate "console"; it communicates "more pages".

**Proposed response**
- Add a shared **admin console frame** (visually, not a new route architecture): an operations strip with module index, a dense ruled table treatment, and a clear danger zone. Preserve all existing routes and actions.
- Because no ADMIN account exists locally, runtime verification is limited and will be reported as such.

### 3.10 Leaderboard `/leaderboard`

**Observed**
- Header stats as three tiles; podium as panels inside a panel; search toolbar; large table; footer pagination.
- Rank movement, score, and solved counts are present but typographically flat.

**Why it harms the experience**
- The honour roll should be the most legible data surface in the product; here it is another table.

**Proposed response**
- Unbox the podium into a **record podium** with large ordinals and names; then a single continuous ranking ledger with tabular numerals and clear delta/stamp columns.

---

## 4. Cross-cutting design defects

1. **Compositional monoculture** — one header + panel stack for all routes (S1, S2, S10).
2. **No display voice** — all-sans hierarchy with no editorial register (S4).
3. **Underused canvas** — one 1200px measure for prose and data (S3).
4. **Decorated data** — numbers in tiles instead of ledgers and aligned tables (S6).
5. **Tool-first chrome** — utility controls share the primary bar with navigation (S7).
6. **Legacy drift** — marketplace/gacha/account menu bypass the system (S8).
7. **Admin fragmentation** — no console frame or density treatment (S9).
8. **Surface inflation** — panels nested in panels; cards used where rules would do (S5).

---

## 5. Constraints the redesign must preserve

- Framework, route structure, Prisma schema, API contracts, auth/authz, judging, submissions, contests, stats.
- Dark / light / LGBT themes; LED toggle; background picker; sound preferences; persistence.
- Vietnamese copy and diacritics.
- WCAG AA text/interactive contrast; semantic landmarks; keyboard operation; visible focus; reduced motion.
- No new dependencies, no fabricated data, no destructive testing, no commit/push, no Next.js upgrade in this mission.

---

## 6. Acceptance tests derived from this audit

The redesign passes only if:

1. A side-by-side screenshot shows a **different first viewport** on the dashboard (not a recolour).
2. The global shell is recognisably a masthead with section index and utility wire.
3. Problemset, problem detail, contests/standings, and profile each have **different compositions**, not the same panel stack.
4. Data is presented with rules, alignment, and tabular numerals rather than card repetition.
5. No horizontal overflow at 360/390/430/768/1024/1366/1440/1920.
6. One `h1` per route; no new console errors; axe violations do not increase.
7. All filters, pagination, navigation, theme controls, and submission entry points still work.
