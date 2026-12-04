# A2OJ — Route & Link Completeness Audit

**Deliverable 3 of 5**
**Date:** 2026-12-04
**Scope:** every `src/app/**/page.tsx` route + every rendered internal link, cross-checked with `ui-qa/link-audit.mjs`, `ui-qa/audit.mjs`, browser rendering, and source.
**Evidence:** `ui-qa/restoration-links/links.json`, `ui-qa/restoration-links/links.md`, `ui-qa/restoration-final/results.json`, `artifacts/a2oj-uiux-restoration/final/`.
**Rule:** no working URL or destination was changed; no route was removed; no page left on old styling.

---

## 1. Link audit results

`ui-qa/link-audit.mjs` crawls each route, extracts `href`, resolves same-origin, requests each unique target.

- **44 seeded routes crawled.**
- **Unique internal links: 37.**
- **Failures (rendered links → 4xx/5xx): 0.**
- **Shared shell** (restored `Header` + `PrimaryNav` + `EntertainmentMenu` + `MobileNav` + `MobileTabBar` + `SiteFooter`) present on every route; every link re-rendered with restoration styling.
- **Active state:** longest-prefix on primary nav; exactly one active; `aria-current="page"`.

### Auth-gated links (not broken; verified redirect, not 4xx on rendered pages)

Unauthenticated raw fetch (no cookie) returns `307 → /login` for `/profile`, `/settings`, `/settings/profile`, `/settings/security`, `/settings/email`, `/settings/graphics`, `/submissions`, `/wiki/new`. In the restored footer, `/profile` + `/settings*` are **only rendered when signed in**, and `/wiki/new` + `/problems/new` require auth. Browser-rendered page after redirect returns exactly one `h1`, no overflow. **0 broken navigation.**

### Admin (role-protected; verified)

`/admin`, `/admin/*` exist as routes (`role==="ADMIN"`, else `notFound()`). Restoration footer `/admin` **only rendered for ADMIN**. `MobileNav` admin link `isAdmin`. Full 8-viewport sweep renders admin pages with **0 overflow / 1 h1 / 0 errors** in this environment; **no authenticated admin fixture**, so admin write-flows are partially verified at runtime (see limitations). No admin route was removed or made public.

### Pre-existing intentional 404s

- `/_not-found` renders restored shell + one `h1`.
- Unknown slugs (`/problems/:slug`, `/users/:username`, `/contests/:id`, `/wiki/:slug`, `/submissions/:id`) hit existing `notFound()`. Unchanged.

### Destination preservation

Only restyling + global shell + footer added. No `href`/`Link`/`router.push`/`redirect` target was altered. Only added *additional* footer/nav links to **existing** routes.

---

## 2. Status legend

- **Restored + verified:** restored shell + tokens + motion; rendered 8 viewports; no overflow/h1/errors/axe; function unchanged.
- **Restyled shell + verified:** lighter-touch (already `ds-*`/legacy); global shell + token retune; rendered + verified.
- **Admin (partial runtime):** restored shell; verified render; auth/permission unchanged; no admin fixture.
- **Auth-gated:** verified redirect + restored target; no change to gate.

---

## 3. Page routes (every `page.tsx`)

| Route | Entry link(s) | Status | Required changes | Browser verification |
|---|---|---|---|---|
| `/` | Brand, Home tab, footer | Restored + verified | Rebuilt dashboard (original composition, real data); restored shell | 8 viewports; no overflow/1 h1/no errors/0 axe |
| `/account/verify-email` | settings email | Restyled shell + verified | Restoration layer | extended sweep |
| `/admin` | footer/mobile (ADMIN) | Admin (partial runtime) | shell; permission untouched | 8 viewports render |
| `/admin/achievements` | admin nav | Admin | shell | 8 viewports render |
| `/admin/cards` | admin nav | Admin | shell | 8 viewports render |
| `/admin/cards/[id]/edit` | admin cards | Admin | shell | render |
| `/admin/cards/new` | admin cards | Admin | shell | render |
| `/admin/contests` | admin nav | Admin | shell | 8 viewports render |
| `/admin/gacha` | admin nav | Admin | shell | 8 viewports render |
| `/admin/news` | admin nav | Admin | shell | 8 viewports render |
| `/admin/problems` | admin nav | Admin | shell | 8 viewports render |
| `/admin/problems/[id]/edit` | admin problems | Admin | shell | render |
| `/admin/submissions` | admin nav | Admin | shell | 8 viewports render |
| `/admin/users` | admin nav | Admin | shell | 8 viewports render |
| `/admin/world` | admin nav | Admin | shell | 8 viewports render |
| `/battle` | Khám phá, footer | Restyled shell + verified | restoration; `min-h` back link | 8 viewports render |
| `/battle/[roomId]` | battle | Restyled shell + verified | shell | render |
| `/battle/deck` | battle | Restyled shell + verified | shell; link sizing | 8 viewports render |
| `/chess` | Khám phá, footer | Restyled shell + verified | restoration; `sr-only` not false-clip | 8 viewports render; 0 clip |
| `/chess/leaderboard` | chess | Restyled shell + verified | shell | 8 viewports render; 0 clip |
| `/contests` | Kỳ thi, footer | Restored + verified | restoration; no changes to data | 8 viewports |
| `/contests/[id]` | contests, header chip, dashboard | Restored + verified | shell; live chip ≥1360 | 8 viewports |
| `/contests/[id]/edit` | contest admin | Admin | shell | render |
| `/contests/[id]/leaderboard` | contest tabs | Restored + verified | shell; active tab | 8 viewports |
| `/contests/[id]/problems` | contest tabs | Restored + verified | shell | 8 viewports |
| `/contests/[id]/submissions` | contest tabs | Restored + verified | shell | 8 viewports |
| `/contests/new` | contests | Admin/auth | shell | render |
| `/contests/practice` | footer, dashboard | Restyled shell + verified | shell | 8 viewports render |
| `/gacha` | Khám phá, footer | Restyled shell + verified | shell | 8 viewports render |
| `/leaderboard` | Xếp hạng, footer | Restored + verified | shell; removed duplicate landmark | 8 viewports; 0 axe |
| `/login` | header/footer | Restyled shell + verified | `.ds-auth-card` link sizing | 8 viewports; 0 axe |
| `/market` | Khám phá, footer | Restyled shell + verified | shell | 8 viewports render |
| `/problems` | Bài tập, footer | Restored + verified | shell | 8 viewports |
| `/problems/[slug]` | problemset, dashboard | Restored + verified | shell; density; `h1` | 8 viewports |
| `/problems/[slug]/edit` | problem | Admin/auth | shell | render |
| `/problems/[slug]/submissions` | problem | Restored + verified | shell | 8 viewports |
| `/problems/new` | footer, dashboard | Auth-gated | shell; gate unchanged | render |
| `/profile` | footer, dashboard, mobile | Auth-gated | shell; `/login` redirect | 307→/login; rendered 1 h1 |
| `/register` | header/footer | Restyled shell + verified | shell | 8 viewports; 0 axe |
| `/settings` | footer, mobile | Auth-gated | shell | 307→/login; rendered |
| `/settings/email` | settings nav | Auth-gated | shell | 307→/login; rendered |
| `/settings/graphics` | settings nav | Auth-gated | shell; themes preserved | 307→/login; rendered |
| `/settings/profile` | settings nav | Auth-gated | shell | 307→/login; rendered |
| `/settings/security` | settings nav | Auth-gated | shell | 307→/login; rendered |
| `/status` | Bài nộp, footer | Restored + verified | shell | 8 viewports |
| `/submissions` | dashboard | Auth-gated | shell | 307→/login; rendered |
| `/submissions/[id]` | status | Restyled shell + verified | shell | render |
| `/users` | Cộng đồng, footer | Restored + verified | shell | 8 viewports |
| `/users/[username]` | members, submissions | Restored + verified | shell | 8 viewports |
| `/wiki` | Wiki, footer | Restyled shell + verified | external links `break-all` (no clip) | 8 viewports; 0 clip |
| `/wiki/[slug]` | wiki | Restyled shell + verified | shell | render |
| `/wiki/[slug]/edit` | wiki | Auth/admin | shell | render |
| `/wiki/new` | wiki | Auth-gated | shell; `min-h` | 307→/login; rendered |
| `/wiki/roadmap` | footer, dashboard | Restyled shell + verified | shell; `roadmap-start-lesson` 24px | 8 viewports; 0 small |
| `/wiki/roadmap/[id]` | roadmap | Restyled shell + verified | shell | render |
| `/wiki/roadmap/[id]/edit` | roadmap | Auth | shell | render |
| `/wiki/roadmap/manage` | roadmap | Auth | shell | render |
| `/wiki/roadmap/new` | roadmap | Auth | shell | render |
| `/world` | Khám phá, footer | Restyled shell + verified | shell | 8 viewports render |
| `/_not-found` | unknown | Restyled shell + verified | restored shell + 1 h1 | rendered |

---

## 4. Rendered-link inventory (unique, 37) — verification

All `200`, none `4xx/5xx`. Sources = pages where rendered. Full list in `ui-qa/restoration-links/links.md`. Categories:

- **Primary nav:** `/problems /status /contests /wiki /leaderboard`
- **Explore:** `/world /chess /battle /market /gacha`
- **Dashboard:** `/problems/new /contests/:slug /status /leaderboard /wiki /wiki/roadmap /contests/practice /users /users/:u /problems/:slug /login /profile`
- **Contest tabs:** `/contests/:id/problems /submissions /leaderboard`
- **Footer (Học tập):** `/problems /status /contests /contests/practice /wiki /wiki/roadmap`
- **Footer (Cộng đồng):** `/leaderboard /users /gacha /market /world /chess /battle`
- **Footer (Tài khoản, signed-in):** `/profile /settings /settings/profile /settings/security /settings/email /settings/graphics`
- **Footer (Đóng góp):** `/problems/new` (+ `/admin` ADMIN; `/login /register` signed-out)
- **Auth:** `/login /register`
- **Breadcrumb/page-specific:** existing routes; nothing rewritten.

---

## 5. Visual-status consistency

Single shared shell + `restoration.css` + retained `record.css`/`ui-system.css`/`globals.css`. Legacy pages still using Tailwind/legacy classes inherit `--ds-*`; no page left unstyled; no old Ledger numbered rail on any route; no sidebar overlap. Admin/entertainment/settings re-use `ds-*`.

---

## 6. Limitations

- No **authenticated admin** or **submission** fixture; admin write paths + judge flows verified structurally + render, not by mutation. Unchanged code.
- PNG pixels not machine-read; verification via DOM/geometry/computed-style/axe/console + saved shots for human review.
- Page `h1` counts verified; deeper heading-order not fully re-architected on legacy pages (axe clean).
