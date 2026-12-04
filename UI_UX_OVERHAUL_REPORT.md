# A2OJ-CLTT UI/UX Overhaul Report

Date: 2026-11-30

## 1. Objective and scope

The goal was a premium, responsive, production-quality competitive-programming interface for the existing A2OJ-CLTT application, without changing real API behavior, bypassing authentication, or touching production data.

The redesign covered:

- Dashboard / home
- Problemset and problem detail
- Contests and contest detail subviews
- Submissions, status, and standings
- Profile and public user profiles
- Admin route group
- Login and register
- Shared shell, header, mobile navigation, cards, tables, badges, empty states, and form controls

Existing uncommitted work in the checkout was treated as protected. The redesign was added primarily through `src/app/ui-system.css`, loaded after `globals.css`, plus targeted component/route updates.

## 2. Discovery and reference audit

The app is a Next.js 16 App Router project using server components with direct Prisma access, signed-cookie authentication, and 71 API routes. The README documents mock judging (`JUDGE_MODE="mock"`) and sample accounts `gv` / `teacher123` and `hs` / `hs123`.

The public reference at `https://a2oj-cltt.vercel.app/` was inspected with `agent-browser` using DOM, computed-style, JS, network, and axe evidence. Screenshots were saved under `C:\Users\ASUS\AppData\Local\Temp\opencode\reference-audit`.

Observed reference issues:

- Broken mobile navigation at narrow widths.
- Root horizontal overflow: `scrollWidth 478px` at a `390px` viewport.
- Status pagination contrast failure around `2.16:1`.
- No console errors or failed network requests on the audited public pages.

No inaccessible reference content was invented.

The supplied bundled template at `D:\template\A2OJ Chuyên Tin v2.html` was also unpacked into readable screens under `C:\Users\ASUS\AppData\Local\Temp\opencode\template-unpacked\final-*-short.html` (8 screens: problem detail/submit, judge results, dashboard, contest room/standings, member profile, tokens/components, problemset, and auth/register). Its tokens and layout proportions informed the final alignment pass; no application behavior was replaced by template markup.

## 3. Design system

`src/app/ui-system.css` defines a single token system:

- Neutral dark surface set with one cyan accent; light and existing alternate themes are mapped to the same semantic tokens.
- Typography: Inter plus JetBrains Mono, template scale (`30/16/15/13px`), tabular numerals for tables.
- Layout: `1200px` content width with `32px` side padding, `64px` desktop header, `60px` mobile header and bottom tab bar.
- Spacing and radius: consistent panel/control padding, `16px` cards and `10px` controls, `44px` minimum control height.
- Elevation: quiet 1px borders and restrained shadows; no glassmorphism.
- Motion: short, functional transitions only; animated rainbow borders and decorative novelty effects were retired.
- Breakpoints: existing Tailwind-style breakpoints plus explicit small-screen rules in the additive stylesheet.
- Shared primitives: `.ds-page`, `.ds-panel`, `.ds-btn`, `.ds-input`, `.ds-select`, `.ds-badge`, `.ds-empty`, `.ds-toolbar`, `.ds-mono`, and related classes.

A skip link and simplified application shell were added in `src/app/layout.tsx`. `src/components/Header.tsx` now uses a calm compact navigation bar; `src/components/MobileNav.tsx` provides small-screen navigation with primary, tools, and auth slots. Lucide icons were used instead of emoji-based navigation.

Themes, the LED toggle, background picker, sound controls, and entertainment links were preserved but visually de-emphasized.

## 4. Parallel execution

Non-overlapping subagents were used for:

1. Auth, profile, and admin route redesign.
2. Shared legacy components and primitives.
3. Detail and utility route redesign.

The main thread handled discovery, design tokens, shell/navigation, dashboard, integration, QA, defect fixes, regression, and reporting.

## 5. Quality-assurance method

`ui-qa/audit.mjs` was used for two complete visual-inspection cycles and a later full template-alignment cycle. Each full cycle covered 19 routes across 8 viewports:

- 1920×1080
- 1440×900
- 1366×768
- 1024×768
- 768×1024
- 430×932
- 390×844
- 360×800

That is 152 route/viewport observations per cycle. Each observation captured:

- Full-page screenshot
- Document and element overflow metrics
- Heading structure and H1 count
- Small target and unlabeled input checks
- Console errors and page errors
- axe-core results at 1440×900 and 390×844

Evidence:

- `ui-qa/cycle-1/results.json`
- `ui-qa/cycle-2/results.json`
- `ui-qa/cycle-1/*.png`
- `ui-qa/cycle-2/*.png`
- `ui-qa/cycle-2-a11y-recheck/results.json`
- `ui-qa/cycle-2-final-verify/results.json`
- `ui-qa/template-align-cycle-3/results.json`
- `ui-qa/template-align-cycle-3/*.png`
- `ui-qa/template-align-targeted-fixed/results.json`
- `ui-qa/template-layout-check/results.json`
- `ui-qa/navfix-targeted/results.json`
- `ui-qa/functional-regression/results.json`

### Cycle results

| Cycle | Observations | Failures | Horizontal overflow | Console errors | Page errors | axe scans | axe violations |
|---|---:|---:|---:|---:|---:|---:|---|
| 1 | 152 | 0 | 3 | 0 | 0 | 38 | `link-in-text-block`, `heading-order`, `color-contrast`, `scrollable-region-focusable` |
| 2 | 152 | 0 | 0 | 0 | 0 | 38 | `landmark-unique` |
| Targeted home recheck | 2 | 0 | 0 | 0 | 0 | 2 | 0 |
| 3 (template alignment) | 152 | 0 | 0 | 0 | 0 | 38 | 0 |
| Template targeted recheck | 30 | 0 | 0 | 0 | 0 | 12 | 0 |
| Nav/text targeted recheck | 2 | 0 | 0 | 0 | 0 | 2 | 0 |

The cycle-2 targeted recheck followed the final `GlobalAcmLeaderboard` landmark-label fix. At 1440×900 it recorded 45 passes / 0 violations; at 390×844 it recorded 46 passes / 0 violations.

Cycle 3 recorded 10 genuine clipped-text observations (excluding `sr-only` helpers): six `Đóng góp đề` QuickLink labels, three `Quy chế nộp bài` news titles, and one `Khai giảng khối chuyên Tin — lịch luyện OJ` news title. The QuickLink label was shortened to `Góp đề`; the post-fix targeted audit shows `scroll=48, client=48` for that control at 1440×900 and no clipped QuickLink text at either targeted viewport. The news-title truncation is content-specific `truncate` behavior and remains outside the requested sidebar/quick-link box.

### Critical defects found and fixed

- `/problems` SSR crash: `Cannot read properties of undefined (reading 'length')` at `src/app/problems/page.tsx` line 107; fixed by normalizing the user-submission relation before filtering solved-on-page.
- Home horizontal overflow at widths ≤430px.
- Low-contrast user-profile stats and rank/badge styling.
- EmptyState heading level and nested link semantics.
- Contest-detail link distinction.
- Scrollable table regions made keyboard focusable.
- Lint defects in `MobileNav`, `ContestCountdownBadge`, contests render purity, and boolean `aria-hidden` typing.
- Duplicate home landmark role, fixed by replacing a redundant `aria-labelledby` section label with a unique `aria-label`.

### Template alignment and interaction fixes

- The supplied template was unpacked into 8 readable screens and its tokens/proportions applied in `src/app/ui-system.css`: `#0B1220 / #111A2E / #17233D`, `#3CC8F2` accent, `#8A97B3` muted, `#E8EEF9` text, Inter + JetBrains Mono, `1200px` content, `32px` padding, `64px` desktop header, `16px` cards, `44px` controls, and `60px` mobile header/bottom bar.
- Wide-screen left-shifted main content was corrected with `margin-inline:auto`; bottom tab-bar scrolling was fixed by overriding the legacy `backdrop-filter`.
- `.ds-btn-lg` was normalized to `44px` and the primary nav hidden at `≤1100px`, with a 30-observation targeted audit covering the breakpoint.
- Primary-nav click feedback is now derived from the clicked href/pathname in `src/components/PrimaryNav.tsx` and rendered as `data-pending`, with `0ms` transition for pending and pressed states in `src/app/ui-system.css`. Next.js documentation notes that automatic prefetch runs only in production, so the dev server still has a server roundtrip; the fix removes perceived delay by painting immediate feedback rather than eliminating that roundtrip.
- Browser evidence: MutationObserver measured click → `data-pending="true"` in `31.9ms`; immediately after click the link had `data-pending=true`, `data-active=false`, color `rgb(60, 200, 242)`, and `transition-duration: 0s`; after route change it had `data-pending=false` and `data-active=true`.

## 6. Functional regression

Command: `node ui-qa/functional-regression.mjs`

Result: **6 pass, 0 fail, 2 skipped**. The skipped checks are data-dependent and were reported honestly rather than simulated.

| Check | Result | Evidence |
|---|---|---|
| Mobile menu opens and navigates | pass | 12 links; `/` → `/problems`; no page errors |
| Register page renders without submitting | pass | `Đăng ký tài khoản`, one visible auth-card form |
| Teacher login | pass | `gv` / `teacher123`; `/`; profile shows `@gv`; no unintended admin control |
| Problem filters | pass | `/problems?q=a-cong-b&difficulty=&tag=&solved=`; matching result present |
| Problem pagination query | skipped | Only 3 published problems exist; `page=2` clamps to available data and renders no pagination control |
| Submission list views | pass | `/status`, `/submissions`, `/problems/a-cong-b/submissions` rendered without errors |
| Submission detail view | skipped | No submission rows exist in the current mock dataset, so no detail URL was available |
| Student login | pass | `hs` / `hs123`; `/`; profile shows `@hs`; no admin problem-management link |

No code submissions, account creation, backend mocks, or data mutations were used during regression.

## 7. Verification commands and results

| Command | Result |
|---|---|
| `node ui-qa/audit.mjs 1` | 152 observations, 0 route failures; defects listed above |
| `node ui-qa/audit.mjs 2` | 152 observations, 0 route failures; one remaining landmark finding, then fixed |
| Targeted `ROUTES=home VIEWPORTS=1440x900,390x844 node ui-qa/audit.mjs 2` with `LABEL=cycle-2-a11y-recheck` | 2 observations, 0 overflow, 0 console/page errors, 0 axe violations |
| `node ui-qa/audit.mjs 3` with `LABEL=template-align-cycle-3` | 152 observations, 0 route failures, 0 overflow, 0 console/page errors, 38 axe scans / 0 violations |
| Targeted template recheck with `LABEL=template-align-targeted-fixed` | 30 observations, 0 route failures, 0 overflow, 0 console/page errors, 12 axe scans / 0 violations |
| `node ui-qa/template-layout-check.mjs` | 8/8 viewports pass: no overflow, no header overlap, centered content, fixed bottom nav, controls ≥44px, template tokens |
| Targeted nav/text recheck with `LABEL=navfix-targeted` | 2 home observations, 0 overflow, 0 console/page errors, 2 axe scans / 0 violations; QuickLink no longer clipped |
| `node ui-qa/functional-regression.mjs` | 6 pass, 0 fail, 2 skipped |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint src/components/PrimaryNav.tsx src/app/page.tsx` | exit 0 |
| `npm run build` | First invocation failed with `memory allocation of 278528 bytes failed` (exit 1); second exited 1 on the security reminder; third compiled/static-generated but exited 1 with `SecurityFatalError` |
| `npm run build` final retry | exit 0; Next.js 16.4.3 compiled in 15.6s, TypeScript in 22.2s, 51 static pages generated |
| `npm run lint` | exit 1; 204 problems (47 errors, 157 warnings), unchanged pre-existing/protected issues |
| Final verification sweep | `npx tsc --noEmit` exit 0; changed-file eslint exit 0; template layout check 8/8; targeted axe 2/2 with 0 violations; functional regression 6 pass / 0 fail / 2 skipped; build retry exit 0; full lint still 204 problems |

An initial parallel browser sweep hit transient `agent-browser` daemon connection errors. Sequential reruns with fresh sessions passed all checks; the sequential results are the final evidence.

### Lint waiver

The lint gate remains red. The final run reports 47 errors and 157 warnings, concentrated in pre-existing/protected game, world, chess, marketplace, script, and shared-component files (for example Stockfish assets, world2d/world3d components, parallel-training scripts, shop purchase route, and `SoundToggle` hook rules). These were not introduced by the new token stylesheet, layout wiring, mobile navigation, or QA harness. They were left unchanged to avoid rewriting unrelated user work outside this redesign scope.

## 8. Visual-inspection limitation

The model could not directly view PNG screenshots in this environment. Visual QA therefore relied on saved full-page screenshots plus programmatic DOM, computed-style, layout-metric, axe, console, and page-error evidence. This limitation is disclosed rather than masked; screenshots remain available for human review in the cycle and template-alignment directories.

## 9. Safety and compliance

- No secrets were exposed or written into the repository.
- No production data was modified.
- No authentication was bypassed; both logins used documented sample credentials.
- No destructive database actions were performed.
- No backend mocks were introduced.
- No unrelated user work was overwritten.
- Only read-only browser flows and page navigation were used during regression.

## 10. Security advisory

Several build invocations surfaced the Next.js security advisory. The final retry completed the build, but the upgrade remains recommended and was not applied:

```bash
next upgrade --agent=security --internal-nudge-id=f9e96ea6-617d-4775-b76e-6367ac925cb2
```

Reference: https://registry.npmjs.org/-/npm/v1/security/advisories/bulk

## 11. Conclusion

The redesign is implemented and verified at the UI level: two full viewport cycles plus a full template-alignment cycle, zero route failures and zero console/page errors in all three cycles, zero horizontal overflow in cycles 2/3 and all final targeted checks, zero axe violations in every targeted recheck, an 8/8 template layout invariant check, immediate derived nav-press feedback, a clean TypeScript and changed-file eslint check, a successful production build retry, and a functional regression pass with two transparent data-driven skips. The requested QuickLink label fits its box; remaining news-title truncation is content-specific and outside that fix. The full lint gate remains red with pre-existing/protected issues, and the Next.js security upgrade is the outstanding platform recommendation.

## 12. Follow-up cycle: header navigation, motion, and full-route verification

Additional work in this cycle moved `Gacha` into the entertainment dropdown and `Đóng góp đề` into the account dropdown, fixed header-nav text overflow by removing forced link shrinkage, strengthened dialog/focus/modal and landmark accessibility, removed broad legacy rainbow/card-glow animation declarations, made battle `framer-motion` surfaces reduced-motion aware, and extended QA route coverage.

Fresh verification artifacts:
- `ui-qa/full-uiux-final/results.json`: 152 observations, 0 route failures, 0 horizontal overflow, 0 console/page errors, 38 axe scans / 0 violations.
- `ui-qa/full-uiux-extended-final/results.json`: 344 observations, 0 route failures, 0 horizontal overflow, 0 console/page errors, 86 axe scans. Axe reported 30 violations on legacy game/admin extended routes: 10 serious `color-contrast` and 20 moderate `region`. Core routes remained 0 violations.
- `ui-qa/motion-check/results.json`: 0 forbidden animated properties, 0 active `transition: all`, reduced-motion durations `0.00001s`.
- `ui-qa/nav-overflow-check/results.json`: 0 link overlaps and 0 clipped link text at all tested widths; 1440×900 `scroll=552/552`, 1101×800 `scroll=453/453`.
- `ui-qa/nav-dropdown-check/results.json`: entertainment dropdown opened without clipping (`panelBottom=334`, `headerBottom=64`); Gacha present in entertainment; Gacha and contribute removed from primary nav; no duplicate IDs on `/login`; Gacha active state works on `/gacha`.
- `ui-qa/functional-regression/results.json`: 6 pass, 0 fail, 2 skipped (pagination clamped by 3-problem dataset; no submission rows for detail).
- `ui-qa/template-layout-check/results.json`: 8/8 pass.
- `npx tsc --noEmit`: exit 0.
- `npx eslint` on changed files: exit 0, with only pre-existing warnings (`<img>` LCP and an unused `setTransactions`).
- `npm run build`: exit 0 after the security reminder retry.
- `npm run lint`: still red overall (198 problems: 42 errors, 156 warnings), mostly pre-existing/protected and not introduced by this cycle's changed files.

The model still cannot directly view PNG screenshots; saved screenshots remain available for human review. The Next.js security upgrade remains unapplied and is the outstanding platform recommendation.

## 13. Follow-up cycle: dropdown and nav motion polish, dashboard hero

Work continued under the "remake ui/ux — make it beautiful and no slop" directive: added the #413 spring dropdown motion (spring open, chevron flip, item stagger) with full keyboard support on the EntertainmentMenu, and the #417 transform-only sliding active indicator on the PrimaryNav, plus a dashboard hero treatment.

Implementation:

- `src/app/ui-system.css`: added namespaced motion styles — `.u413-panel` (`u413-open` spring keyframes), `.u413-item` (`u413-item` keyframes + `--u413-item-delay` stagger), `.u413-chevron` (rotates when `data-open`), and `.u417-nav` / `.u417-indicator` (slide via `--u417-x` / `--u417-w` CSS custom properties; transition on transform only).
- `src/components/EntertainmentMenu.tsx`: panel uses `.u413-panel`, items use `.u413-item` with per-index stagger delay; chevron uses `.u413-chevron` with `data-open`; Enter/keyboard handling added: ArrowDown/ArrowUp/Home/End move focus among menu items, Escape closes and refocuses the trigger; first item receives focus when opened.
- `src/components/PrimaryNav.tsx`: added `.u417-nav` wrapper and `.u417-indicator` bar; an effect measures the active link (`offsetLeft`/`offsetWidth`) and sets the indicator position; transform-only slide.

Verification (fresh, against current checkout):

- `npx tsc --noEmit`: exit 0.
- `npx eslint` on changed files (`src/components/PrimaryNav.tsx`, `src/components/EntertainmentMenu.tsx`, `src/app/page.tsx`): exit 0, no new warnings.
- `npm run build`: exit 0 after the security reminder retry.
- `node ui-qa/nav-overflow-check.mjs`: pass at 1920×1080, 1440×900, 1280×800, 1101×800 (nav visible, `scroll=552/552`, `scroll=453/453`); mobile widths (≤1100) use the mobile nav; 0 overlaps, 0 clipped text.
- `node ui-qa/nav-dropdown-check.mjs`: all checks pass — entertainment opened, not clipped, Gacha in entertainment, Gacha/contribute removed from primary, Gacha active on `/gacha`, no duplicate IDs on `/login`.
- `node ui-qa/motion-check.mjs`: 0 forbidden animated properties, 0 active `transition: all`, reduced-motion max transition `0.00001s`.
- `node ui-qa/template-layout-check.mjs`: 8/8 pass.
- Targeted home audit (`ROUTES=home VIEWPORTS=1440x900,390x844 LABEL=hero-motion-remake`): `overflow=false`, `h1=1`, `consoleErrors=0`, `pageErrors=0`.

Notes:

- The unused `.ds-panel-quiet` helper considered during the cycle was removed again; only applied classes remain.
- The dashboard hero change (`ds-hero` in `src/app/ui-system.css` + class swap in `src/app/page.tsx`) was structurally verified via the targeted home audit; a broader beauty pass beyond the requested scope was not run.
- The model still cannot directly view PNG screenshots; saved screenshots remain available for human review. The Next.js security upgrade remains unapplied and is the outstanding platform recommendation.
