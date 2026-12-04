# A2OJ — UI Integration Audit

**Phase 1 deliverable** | Date 2026-12-04
Scope: A2OJ Online Judge / Chuyên Tin. Preserve product identity, navigation, account controls, themes, backend, real data. No schema/backend/auth rewrite; no new dependencies.

## 1. Framework & stack (verified)

- **Next.js 16.4.3** App Router, React 19.2, TypeScript.
- Styling: **Tailwind CSS v4** + custom CSS (`src/app/globals.css`, `ui-system.css`, `record.css`, `restoration.css`, new `integration.css`, loaded after restoration in `src/app/layout.tsx`).
- Fonts: **Inter** + **JetBrains Mono** (`next/font/google`, `latin`+`vietnamese`, `display:swap`). JetBrains Mono retained where specified.
- **Motion:** `framer-motion` **already installed**; CSS keyframes; `Reveal` component. No GSAP. New uses no extra dep.
- **Icons:** `lucide-react`.
- Themes: dark / light / lgbt via `data-theme`; `ThemeToggle`, `BackgroundPicker`, LED, `SoundToggle`; `prefers-reduced-motion` honored. Not overridden.
- **Auth:** Prisma; `getCurrentUser()`; `role==="ADMIN"`; `/api/auth/login`; `/api/auth/register`; `/api/profile/avatar`. Unchanged.
- **Loading:** `loading.tsx` (Next streaming) + `Suspense`; `Skeleton` added. No fake timers.

## 2. Reference availability (honest)

- **`@lucian-uxui` skill is NOT installed.** Available skills checked. No `Lucian UX/UI Element #403 / #069 / #439` files, screenshots, or code bundles in repo/workspace.
- **No supplied website screenshot.** (`DESIGN_REFERENCE_AUDIT.md` likewise records no supplied template.)
- Therefore exact "preserve supplied … motion values" cannot be satisfied verbatim; **implemented faithfully to the described required behavior**, scoped, mapping tokens, no new deps, reduced-motion, real integrations. Marked **BLOCKED** where verbatim reference can't be checked (see QA report).
- Agent **cannot read/decode PNG pixels**; verification via DOM/computed-style/axe/console + saved shots.

## 3. Existing components & insertion points

| Area | File | Current | Insertion / change |
|---|---|---|---|
| Login popup | `src/components/LoginDialog.tsx`, `src/components/LoginForm.tsx` | `<dialog>` modal, native `showModal`, `onCancel`→close, outside-click, `<Link register>`, real `/api/auth/login`, `router.push('/')`. Plain labels. | **Enhanced `LoginForm`** to element-#403-equivalent: floating labels, password visibility eye (`Eye`/`EyeOff`, `aria-pressed`), error underline + `a2-login-shake`, button `data-state=idle|loading|success`, real error, no fake success. **Registration unchanged non-popup** `/register`. |
| Registration | `src/app/register/page.tsx` | standalone page + `RegisterForm`. | **Unchanged**; still reachable, not popup. |
| Avatar | `src/components/ProfileSettings.tsx`, `src/app/settings/profile/page.tsx`, `src/app/api/profile/avatar/route.ts` | file select + raw upload `POST /api/profile/avatar`, `DELETE`, `GET /api/users/:u/avatar`, 2MB, JPEG/PNG/WebP magic-byte check, `router.refresh`. | **New `AvatarCropEditor`** modal opened on select. Circular crop; drag; wheel; slider; keyboard arrows; +/-; 90°; rule-of-thirds on drag; choose another; cancel no change; canvas→PNG→existing `/api/profile/avatar`; error states. **Backend unchanged.** |
| Skeleton | `src/components/ui/Skeleton.tsx`, `loading.tsx` | 6 `loading.tsx`. | **`Skeleton`/`SkeletonLine`/`SkeletonRegion`** shimmer matching real dims, `aria-busy`, `role=status`, `sr-only`, reduced-motion. Added homepage `src/app/loading.tsx`, `/profile`, `/status`, `/submissions`. Kept existing 6. |
| Homepage reveal | `src/components/Reveal.tsx`, `src/app/page.tsx` | framer `whileInView`, `once:true`, reduced→static. | **`once:false` bidirectional repeat**; content not removed; reduced static. |
| Theme/design | `src/app/layout.tsx`, restoration | preserved. | **new `src/app/integration.css`** scoped, tokens mapped, loaded last. |

## 4. Preservation rules applied

No route/link/backend/schema/auth/permission change; no mock data; no feature removal; no commit/push; no new dependency; no global `:root` import; scoped classes; existing A2OJ tokens reused (`--ds-*`, legacy `--line/--paper/--navy/--teal`).

## 5. Browser tooling discovered

`agent-browser` CLI (present, used; `agent-browser skills get core` available), in-app `browser.*` (Code-Mode; namespaces shift across restarts; can't read pixels). `framer-motion` + CSS + `IntersectionObserver`; Next `loading.tsx`. No `@lucian-uxui`, no GSAP. `npm run build`, `npx eslint`, `ui-qa/audit.mjs`.

## 6. Multi-agent

Supported (`subagent`, `subagent-driven-development`). **Not used here**: references unavailable + verification-driven inline work; no parallel file conflicts; no commits. Honestly reported. (No delegation claimed.)
