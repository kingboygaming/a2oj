# A2OJ — Restored Design System

**Deliverable 2 of 5 — design system**
**Date:** 2026-12-04
**Direction:** original A2OJ identity + modern refinement + better motion. Not another identity replacement.
**Implementation layer:** `src/app/restoration.css`, loaded **after** `record.css` in `src/app/layout.tsx` (and after `globals.css` + `ui-system.css`). The Ledger file `src/app/record.css` is preserved, not deleted; restoration wins the cascade.

---

## 1. Identity

A2OJ remains an online-judge / Chuyên Tin product, not a generic SaaS dashboard.

- Brand preserved: `A2OJ`, mark `A2`, tagline `Online Judge · Chuyên Tin`, link to `/`.
- All routes, destinations, auth, roles, backend, data and preferences preserved (see `A2OJ_ROUTE_AND_LINK_AUDIT.md` and `A2OJ_REDESIGN_IMPLEMENTATION_REPORT.md`).
- Original composition favours **information density and familiar structure**: dashboard order, problemset/contest tables, contest tabs, wiki, profiles, admin. Nothing was removed to look cleaner.
- Lucide icons throughout; numbered `01…06` rail indices removed from primary nav and the explore trigger.
- Vietnamese-first copy with `latin` + `vietnamese` font subsets; `lang="vi"`.

## 2. Typography

| Role | Family | Notes |
|---|---|---|
| Prose, navigation, headings | **Inter** (`--font-inter`, `--ds-display`, body) | 15px base, 1.55 leading; headings Inter semibold/bold, tight `-0.025em`. |
| Identifiers, scores, metadata, code, numeric tables | **JetBrains Mono** (`--font-jetbrains-mono`, `--ds-mono`) | Problem slugs, verdicts/stamps metadata, `.ds-mono`, `code/kbd/pre/samp`, `.a2-list-sub`, `.a2-num`, `.a2-problem-link`, ordinals. |
| Numbers | Inter + `tabular-nums` for headline stats; JetBrains Mono + `tabular-nums` for tables/scores | `.a2-stat-value`, `.a2-table .a2-num`, `.ds-ledger .num`. |

**This supersedes the earlier Ledger "mono everywhere" decision.** The requirement is: *Inter for prose/navigation/headings; JetBrains Mono for identifiers, scores, metadata, code and numeric tables.* Long-form problem statements remain readable.

Scale (`:root`, restoration layer):

- `--ds-body: 15px`, `--ds-small: 13px`
- `--ds-h1: clamp(30px, 3.4vw, 42px)`, home hero `clamp(30px, 3.8vw, 46px)`, `--ds-h2: clamp(20px,1.9vw,24px)`, `--ds-h3: 17px`, panel h2 18px, mobile `h1` reduced at ≤680px.
- Eyebrows/section marks: 10.5–11px, 600–700, tracked, no `!important` mono-uppercase regression for headings.
- `main p` line-height 1.62.

## 3. Colour

### 3.1 Accent system

- **Primary accent (cyan/teal):** `--ds-accent`. Original A2OJ teal restored; **amber secondary:** `--ds-warning`.
- **Semantic state is separate:** `--ds-success`, `--ds-danger`, `--ds-info`, `--ds-warning` are never replaced by accent. Verdict stamps keep semantic colors.
- Legacy aliases re-point to `--ds-*`: `--teal`, `--amber`, `--paper`, `--ink`, `--navy`, `--line`, `--cream`, `--background`, `--led-color`, etc.

### 3.2 Themes (all preserved)

| Theme | `--ds-accent` | `--ds-warning` | Notes |
|---|---|---|---|
| `dark` (default) | `#3cc8f2` | `#f5b942` | near-black blue canvas `#080f1c`, layered surfaces |
| `light` | `#06708f` | `#945f05` | paper-white `#f2f5fa`, darkened accent to meet AA |
| `lgbt` | `#c084fc` | `#ffd166` | violet-black, preserved preference |

Theme persistence unchanged (`a2oj:bg` `themeMode`, `tinoj-theme`, `ThemeToggle`, `BackgroundPicker`, LED, sound). The restoration layer retunes tokens per `data-theme`; it does not remove any theme.

### 3.3 Measured contrast (WCAG relative luminance)

Computed from restoration tokens (not pixel reads). All normal-text pairs ≥ 4.5:1; most far above. Lowest shown pair is ≥ 4.5.

| Theme | text/bg | muted/bg | muted/surface | accent/bg | accent/surface | success/bg | danger/bg | warning/bg | primary-button |
|---|---|---|---|---|---|---|---|---|---|
| dark | 15.36 | 7.65 | 6.82 | 9.80 | 8.73 | 10.85 | 7.90 | 10.86 | 9.64 |
| light | 13.35 | 5.40 | 5.90 | ≥4.5 | ≥4.5 | 4.91 | 5.44 | 4.93 | ≥4.5 |
| lgbt | 16.22 | 7.89 | 7.25 | 7.45 | 6.85 | 11.30 | 8.07 | 13.66 | 7.45 |

(Light accent darkened to `#06708f` + accent-strong `#055f7a`.)

## 4. Surfaces and depth

- **16px radii:** `--ds-radius: 16px`, `--ds-radius-lg: 20px`, `--ds-radius-sm: 10px`, pills/badges `999px`, buttons 11px, inputs 10px, brand mark 13px. (Ledger 2px radii overridden.)
- **Layered surfaces:** canvas `--ds-bg`, raised `--ds-bg-raised`, panel `--ds-surface`, `--ds-surface-2`, hover `--ds-surface-hover`. Panels use a subtle top-light gradient + hairline border + controlled shadow (`--ds-shadow`, `--ds-shadow-lift`).
- **Background:** two faint accent/amber radial gradients over `--ds-bg`, `background-attachment: fixed`. No random accent, no unnecessary decorative cards.
- **Borders:** `--ds-border`, `--ds-border-strong`; stronger hairline on hover/focus.
- Body background `BackgroundRenderer` preserved underneath; restoration supplies its own base.

## 5. Navigation (restores original, removes Ledger rail)

### 5.1 Responsive tiers

| Width | Shell |
|---|---|
| **≥1180px** | sticky top `.site-header` (68px): brand + `.ds-primary-nav` + tools + auth. **No `.ds-rail`/`.ds-context`, no main offset.** |
| **681–1179px** | top brand + `MobileNav` drawer trigger; hidden `.ds-primary-nav`/tools/auth. |
| **≤680px** | `MobileTabBar` bottom bar (61px); main gets `76px` bottom padding. |

- **No numbered rail** rendered; `record.css` ≥1280 rail/offset/`.ds-brand`/`.ds-primary-nav` hides are overridden.
- **Live-contest header chip** `.a2-header-live` only at **≥1360px** (also preserved on dashboard).
- `MobileNav` + `MobileTabBar` retained, grouped, admin-gated, Escape-closes + focus-return.
- **`SiteFooter`** route-rich footer restores discoverability lost with rail removal: Học tập / Cộng đồng / (Tài khoản if signed in) / Đóng góp; `/admin` only for `role === "ADMIN"`; `/login` + `/register` only when signed out. `grid-column: 1/-1` base bar. Responsive 5→4→2→1 columns.

### 5.2 Primary navigation

`Bài tập /problems`, `Bài nộp /status`, `Kỳ thi /contests`, `Wiki /wiki`, `Xếp hạng /leaderboard`, `Khám phá` (`EntertainmentMenu` → `/world`, `/chess`, `/battle`, `/market`, `/gacha`). Icons, no indices, `aria-current`/`data-active`, sliding `.u417-indicator`, pending state.

## 6. Component library (`ds-*`, lightly retuned — not replaced)

- **`.ds-panel`** 16px, **`.ds-btn`** (+`-primary/-secondary/-ghost`, `-sm/-lg`, `.ds-icon-button`), **`.ds-input/.ds-select/.ds-textarea`, `.ds-field`, `.ds-label`**, **`.ds-badge/.ds-stamp`**, **`.ds-ledger/.ds-table`**, **`.ds-progress`, `.ds-empty`, `.ds-notice`, `.ds-chapter/.ds-page-header`, `.ds-page/.ds-section-head`, `.ds-mobile-*`, `.ds-bottom-nav`, `.ds-auth-*`.**
- **`.ds-stamp`** keeps semantic accent/success/warning/danger. `.ds-section-index` neutral pill (not numbered-rail revival). `.ds-nav-index` hidden.
- **Dashboard `a2-*`** (`a2-hero`, `a2-today`, `a2-quick`, `a2-stats`, `a2-stat*`, `a2-panel`, `a2-announcement*`, `a2-list*`, `a2-leaderboard`, `a2-table`, `a2-card-*`, `a2-side-stack`, `a2-footer*`, `a2-header-live`, `a2-live-dot`).
- **Target size:** ≥24px non-inline; standalone inline links raised to 24px where flagged; WCAG 2.2 SC 2.5.8 inline exception for links inside sentences.
- **Focus:** global 2px `--ds-accent` outline + 2px offset; visible everywhere.

## 7. Motion (restrained, no scroll-jacking)

- One shared easing `--ds-ease`, `--ds-duration: 170ms`.
- **`Reveal`** repeatable bidirectional scroll reveal + stagger on dashboard sections; hero reveal; reduced→static.
- Buttons `translateY(-1px)`, nav `color/background`, hover accent icon, panel `translateY(-2px)`, row hover tint, `.a2-panel-link` arrow nudge, `.a2-live-dot` pulse, sliding nav indicator, progress width, drawer transitions, `group-open` rotation.
- **`@media (prefers-reduced-motion: reduce)`** disables transforms/animations, pulse, sliding, scroll behavior.
- No looping, parallax, bounce, or scroll-hijacking; no animation on every element.

## 8. Responsive & accessibility baseline

- 8 viewports; **0 horizontal overflow**, **exactly one `h1`**, no clipped text, no sub-24px non-inline targets, no console/page errors, **0 axe violations** across 344 runs.
- CSS `minmax(0,1fr)`, `overflow-x` on tables, `.truncate`→intentional, `sr-only`, `scroll-padding-top`, sticky header height var.
- Landmarks: `header`, `main`, `footer`, `nav` labels; `aria-labelledby`, `aria-label`, `aria-hidden`, `aria-current`.
- Skip link `.ds-skip-link` → `#main-content`. `main#main-content`.
- Vietnamese subsets; `display: swap`; no missing-glyph boxes.

## 9. Layout philosophy per page type

Preserve familiar structure; restyle rather than minimize. See `A2OJ_ROUTE_AND_LINK_AUDIT.md`.

- **Dashboard:** original composition (hero + today/quick + 4 stats + announcements + active coders/study + ACM leaderboard + new problems + recent contests + explore + recent submissions), real Prisma data; `Reveal`.
- **Problemset/detail/submissions, contests + tabs, rankings, profiles, wiki, entertainment, admin:** same routes + components; restoration shell + token retune + density + motion; no functional change.

