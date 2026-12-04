# DESIGN_REFERENCE_AUDIT.md

## Scope

Audit performed against the live repository at `D:\a2clttoj` on 2026-12-03. The user brief requested a redesign of the existing website using a "supplied portfolio landing-page template as a visual and interaction reference".

**Template availability:** no template file, screenshot, URL, or code bundle was supplied in the workspace or conversation. The reference used for this audit is the **template characteristics described in the brief** (Section 3). Where the brief names concrete references (Inter, Instrument Serif italic, deep charcoal, floating pill navigation, GSAP/Framer Motion, bento grids, etc.), those are treated as the reference specification.

## 1. Existing Website Audit

### Product identity

- **Product:** A2OJ — Vietnamese online judge for a class/school Chuyên Tin community.
- **Core purpose:** publish problems, accept submissions, run contests, show standings/status, support wiki/roadmap/news, and provide community/entertainment features (chess, battle, gacha, market, world).
- **Language:** Vietnamese UI copy throughout.
- **Brand cues:** `A2OJ` wordmark, `A2` mark, "Sổ đăng bộ đấu trường / Sổ đăng bộ thuật toán · Chuyên Tin", almanac/record editorial voice.

### Technology stack

- **Framework:** Next.js 16.4.3, App Router, React 19.2, TypeScript.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`) + large custom CSS design system in `src/app/globals.css`, `src/app/ui-system.css`, `src/app/record.css`.
- **Fonts:** Inter + JetBrains Mono via `next/font/google` (layout). Record layer also declares `--ds-display` serif stack (`Iowan Old Style/Palatino/...`).
- **Motion:** `framer-motion` installed; CSS transitions/animations heavily used. No GSAP dependency currently installed.
- **UI/icons:** `lucide-react`, custom ds-* components, Monaco editor, KaTeX, Three.js/R3F for world feature.
- **Data/backend:** Prisma, auth, submissions/judge, contests, wiki, gacha/market/world. Many routes are server components with `force-dynamic`.

### Current page architecture (observed)

- **Public/core:** `/` dashboard, `/problems`, `/problems/[slug]`, `/status`, `/submissions`, `/contests`, `/contests/[id]/*`, `/leaderboard`, `/users`, `/users/[username]`, `/wiki`, `/login`, `/register`.
- **Authenticated/user:** `/profile`, `/settings/*`, `/account/verify-email`.
- **Entertainment:** `/chess`, `/battle`, `/gacha`, `/market`, `/world`.
- **Admin:** `/admin/*` for problems, contests, cards, gacha, news, submissions, users, achievements, world.

### Current design system

- **Token layers:** legacy tokens in `globals.css`; ds-* tokens in `ui-system.css`; Record redesign overrides in `record.css` (loaded last).
- **Current visual direction:** "The Record / Sổ đăng bộ đấu trường" — editorial almanac, dark charcoal background, warm paper text, orange accent (`#ff7a45`), sharp corners, ruled borders/ledgers, serif display headings, mono metadata.
- **Shell:** sticky masthead with wire/meta row + brand + primary nav + auth/tools; mobile drawer + bottom tab bar.
- **Components:** ds-btn, ds-panel, ds-badge/ds-stamp, ds-table/ds-ledger, ds-input/select, ds-empty, ds-auth-card, cards/stats/rows.
- **Accessibility/motion:** skip link, focus-visible outlines, reduced-motion media query, 44px-ish controls in ui-system; some legacy global transitions remain in `globals.css`.

### Observed strengths

- Strong product identity and Vietnamese voice; not generic SaaS.
- Clear information hierarchy on dashboard and record-style ledgers.
- Existing dark/light/lgbt theme tokens and feature toggles.
- Shared ds-* primitive layer gives a workable migration path.
- Framer Motion already available for targeted motion upgrades.

### Observed risks / issues

- **Design drift / complexity:** three CSS layers (`globals.css`, `ui-system.css`, `record.css`) with overlapping responsibilities and high-specificity overrides.
- **Global legacy effects:** `globals.css` contains heavy legacy LED/rainbow/glow rules and broad `main ... [class*="rounded"][class*="border"]` selectors; later layers neutralize many, but complexity remains.
- **Visual harshness:** sharp 0-radius record style is distinctive but can feel rigid; some controls/panels could benefit from softer surface treatment while keeping identity.
- **Motion quality:** existing motion is mixed (some CSS transitions, some Framer Motion). There is opportunity for more deliberate entrance/reveal/stagger and hover polish with reduced-motion safety.
- **Template mismatch risk:** brief references a portfolio template; blindly importing pill nav/bento/hero patterns would damage OJ usability.

## 2. Reference Template Characteristics (from brief)

### Visual language

- Refined dark visual design, deep charcoal backgrounds, subtle surface contrast.
- Thin borders and understated separators.
- Restrained accent gradients.
- Editorial typography, strong typographic hierarchy.
- Generous whitespace, controlled density.

### Typography

- Inter for interface/body.
- Instrument Serif italic for expressive display typography (selective).

### Navigation

- Floating pill navigation inspiration: rounded container, subtle backdrop blur, thin border, clear active states, restrained hover transitions, compact spacing.
- Must preserve existing navigation hierarchy.

### Motion

- GSAP/Framer Motion for meaningful motion: smooth entrances, staggered reveals, subtle opacity/translate, animated gradient borders, scroll-triggered reveals, parallax, smooth marquees, interactive hover states.
- No excessive animation/delay/distraction. Reduced-motion support required.

### Layout techniques

- Bento-style grids, asymmetric card layouts, rounded containers, layered backgrounds, subtle image overlays, horizontal rows, clear section separation, responsive typography.
- Must not reproduce portfolio seven-section structure blindly.

## 3. Suitability Assessment

### Suitable to adapt

| Reference characteristic | Suitability | A2OJ adaptation |
|---|---|---|
| Deep charcoal + subtle surface contrast | High | Refine existing dark tokens; keep Record identity, improve depth and softness. |
| Thin borders / understated separators | High | Keep rule-based Record language but soften contrast and add selective radius/elevation. |
| Restrained accent gradients | Medium | Use very restrained orange/warm accent gradients for emphasis; avoid neon/rainbow. |
| Editorial typography + hierarchy | High | Already aligned. Add Instrument Serif italic as selective accent for display moments where Vietnamese diacritics are not harmed; keep Inter/JetBrains Mono/system-safe stacks primary. |
| Generous whitespace / controlled density | High | Improve section spacing and dashboard rhythm; preserve dense data tables where needed. |
| Floating pill nav inspiration | Medium | Keep masthead/product nav structure; add subtle pill/surface treatment, blur, and active/hover polish without replacing IA. |
| Framer Motion entrances/reveals | High | Use for page sections/cards where already meaningful; respect reduced motion. |
| GSAP/ScrollTrigger | Low-medium | Not installed; add only if justified. Framer Motion + CSS can cover most needs with less risk. |
| Bento/asymmetric grids | Medium | Use selectively on dashboard/admin/marketing-like summaries; never compromise table/forms/workflows. |
| Rounded containers/layered backgrounds | Medium | Introduce controlled radius for cards/panels/buttons while preserving Record character. |
| Hover micro-interactions | High | Subtle lift/border/background/shadow transitions, transform/opacity only. |

### Should not be copied

- Portfolio hero/content structure (Michael Smith, case studies, client logos, "available for work", etc.).
- Replacing real A2OJ data with mock portfolio content.
- Full-screen decorative sections that hide core OJ workflows.
- Heavy parallax/video backgrounds in data-heavy/admin/judge flows.
- Aggressive animation delays that slow task completion.
- Forcing pill nav/mobile patterns that break existing routes/roles.
- Adding GSAP/hls/video dependencies without clear product need.

## 4. Recommended Adaptation Strategy

1. **Preserve identity first:** keep A2OJ name, Vietnamese copy, Record/almanac voice, routes, data, auth, backend behavior.
2. **Evolve the design system, not replace it:** refine `record.css`/`ui-system.css` tokens for deeper charcoal, softer surfaces, restrained accent glow, controlled radii, and better type scale.
3. **Typography refinement:** keep Inter/JetBrains Mono; add Instrument Serif italic variable as an optional accent display face for selected English/short decorative phrases only if diacritic-safe; otherwise use existing serif display with italic accent styling.
4. **Shell polish:** keep masthead + primary nav structure; introduce reference-inspired pill/surface/blur/hover states and clearer active indicators.
5. **Component pass:** modernize ds-btn, ds-panel, ds-badge/stamp, inputs, tables, cards with consistent radius, border, hover, and focus states.
6. **Page pass by priority:** dashboard/home first, then shared listing/detail patterns (problems/contests/status), then profile/settings/auth/admin where safe.
7. **Motion pass:** Framer Motion for section reveals and card/list stagger; CSS for hover/focus; reduced-motion guard everywhere.
8. **QA:** build/lint/typecheck where feasible, browser checks for key routes/responsive states, before/after screenshots, factual report.

## 5. Implementation constraints for this pass

- Do not overwrite unrelated user changes; there are many modified files in the worktree.
- Avoid backend/schema/auth/route changes.
- Avoid destructive git commands.
- Prioritize a coherent system + high-visibility pages/components over risky broad rewrites.
- Document any unverified areas honestly.