# A2OJ — Motion Audit

Date 2026-12-04. Agent Manager (inline sequential; real `subagent` supported but not used — see `A2OJ_AGENT_EXECUTION_REPORT.md`). Preserve identity/backend; no new deps; no security upgrade in-task.

## Conflict note
Task **explicitly requires repeatable bidirectional scroll reveal + RGB LED + new motion tokens**. `@design-taste-frontend` house rules ("no card fades on scroll", "once-only hero", "no random blinking", "no new global tokens") **not applied**; **user task wins**. `@animation-performance` applied: `transform`/`opacity`, no `transition:all`, reduced-motion, cleanup, no layout-triggering, no `will-change` spam.

## Per-area

| Route / component | Current motion | Problem | Desired | Priority | Files |
|---|---|---|---|---|---|
| Shared header nav | `.ds-nav-link` color/bg; sliding `.u417-indicator`; reduced | ok; **RGB header `.site-header::before` hidden by `ui-system` `display:none!important`; no `animation`** | **restore original RGB LED line + slow `background-position` shift; `data-led=off` disables; reduced static; dark/light** | **High** | `src/app/ui-system.css`, `src/app/globals.css`, `src/app/integration.css`, `src/components/LedToggle.tsx`, `src/lib/background-theme.ts` |
| Background dropdown `BackgroundPicker` | `absolute`, `z-140`, `w-80`, `max-h`, scroll, no `aria-expanded`, `overflow` risk | small; not readable; possible clip; no `aria-expanded` | **larger `a2-bg-menu`, `z-200`, max-width/height, `overflow-y:auto`, `overscroll`, `aria-expanded`, mobile `left`, preserve all choices; `transition`** | **High** | `src/components/BackgroundPicker.tsx`, `src/app/integration.css` |
| `LedToggle` | `aria-pressed`, transition-colors, preserve `ledEnabled` | default `ledEnabled:true`, `data-led=on/off`; feedback ok | **keep; restore effect; reduced static; disabling removes** | **High** | `src/components/LedToggle.tsx`, `src/lib/background-theme.ts` |
| Profile `UserMenu` | `aria-expanded`, `aria-haspopup`, `data-account-menu-panel` open/close, `transform`, `visibility`, reduced | avatar `rounded-full object-cover` but **not full `overflow`/`aspect-ratio`/50%** | **`a2-nav-avatar` 50% + `object-fit:cover` + `overflow:hidden` + `aspect-ratio:1` + `flex-shrink:0`, fallback + uploaded, preserve rank/username/dropdown** | **High** | `src/components/UserMenu.tsx`, `src/app/integration.css` |
| Homepage reveal `Reveal` | framer `once:true`, `whileInView`, reduced static | **one-time only**; initial `opacity:0` SSR; no repeat; **permanent hidden if JS/observer fails** | **custom `IntersectionObserver`, `once:false`, bidirectional repeat, `transform+opacity`, stagger, `data-reveal`, start visible, cleanup, reduced static, no permanent hidden, not scroll-jacking** | **High** | `src/components/Reveal.tsx`, `src/app/page.tsx`, `src/app/integration.css` |
| Page transitions | Next routing; `login` `@keyframes`; `Reveal` | no website-wide page enter | **`template.tsx` + `a2-page-enter`, `transform/opacity`, reduced; preserve routing/scroll; no blank; not uniform** | **Medium** | `src/app/template.tsx`, `src/app/integration.css` |
| Centralized motion | `--ds-ease/--ds-duration`, `globals` 300ms, `record` 170ms, keyframes, `Reveal`, framer | inconsistent timing; legacy `transition:all`, `!important` | **`--motion-*`, `--ease-*`, `--stagger`, `--ds-ease/--ds-duration` align; reduced; no `transition:all` new** | **High** | `src/app/integration.css`, `src/app/restoration.css` |
| Cards/lists/tables | `transform`, `box-shadow`, border, `.a2-stat`, `.ds-ledger`, `.a2-table`, `.a2-list`, `.a2-panel`, original RGB `::before`, reduced | RGB `::before` no animation | **keep subtle hover; add `a2-rgb-led` restrained border; `transform/opacity`; no big list anim; reduced** | **Medium** | `src/app/globals.css`, `src/app/restoration.css`, `src/app/integration.css` |
| Buttons/inputs/tabs/dialogs/drawer/toggles | `.ds-btn`, `.a2-login-*`, `@keyframes login-*`, `.a2-crop-*`, `.ds-mobile-*`, `.ds-bottom-nav`, `.a2-eye`, reduced, `active:scale`, `group-open` | ok; need consistent tokens | **align to `--motion-*`/`--ease-*`; reduced; no `transition:all` new; preserve** | **Medium** | `src/app/integration.css`, `src/app/restoration.css`, `src/components/*` |
| Skeletons | `a2-shimmer`, `loading.tsx`, `aria-busy`, `role=status`, reduced | ok | **retain; no artificial timers; reduced; matching dims** | **Low** | `src/components/ui/Skeleton.tsx`, `src/app/integration.css`, `loading.tsx` |
| `a2-live-dot`, `a2-pulse`, `gacha-*`, `roadmap-*`, `ds-pulse`, `u417-*`, `@property --led-color`, `a2-login-shake`, `a2-rgb-led` | existing keyframes + reduced | `a2-live-dot` looping pulse; RGB loop; shimmer | **preserve; reduced disables; `@property`; no competing** | **Low** | `src/app/restoration.css`, `src/app/globals.css`, `src/app/integration.css` |

## Reduced motion
`@media (prefers-reduced-motion:reduce)` disables nonessential movement; keeps functional feedback + state; nothing hidden. `Reveal` reduced static. `prefers-reduced-motion:no-preference` gates hover transforms. `@media scripting:none` resets reveal. 

## Performance
`transform`/`opacity`; no layout-triggering new; no `transition:all` new; observer cleanup; no excessive listeners; no hydration mismatch (start visible); no `will-change` abuse; reduced.
