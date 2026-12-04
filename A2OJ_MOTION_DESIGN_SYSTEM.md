# A2OJ — Motion Design System

Implemented (not just documented). Scoped `src/app/integration.css` + existing. No new dependency. No backend. No scroll-jacking.

## Principles
Smooth/controlled; natural easing; clear feedback; consistent timing; subtle depth + spatial continuity; no unnecessary bounce; no reading/solving/editor interference; **preserve A2OJ identity**; not generic AI/SaaS; no animation where no value; **restrained**.

## Tokens (added; aligned existing)
```
--motion-fast: 140ms;        /* ~120–180 */
--motion-standard: 220ms;    /* ~200–300 */
--motion-emphasized: 400ms;  /* ~350–500 */
--motion-spatial: 520ms;     /* ~450–650 */
--ease-standard; --ease-out; --ease-in-out; --ease-exit; --ease-spring; 
--stagger: 60ms;
--ds-duration: var(--motion-standard); --ds-ease: var(--ease-out); /* legacy aligned */
```
Fast interaction `--motion-fast`; standard `--motion-standard`; emphasized `--motion-emphasized`; spatial `--motion-spatial`. Spring `--ease-spring`. 

## Patterns
- **Entrance:** `opacity`+`translateY`, once for page-enter; `Reveal` scroll reveal. 
- **Exit:** `--ease-exit`, reverse `translateY`. 
- **Page:** `a2-page-enter` via `template.tsx`. 
- **Scroll reveal (repeatable bidirectional):** custom `IntersectionObserver`, `rootMargin -60px`, `once:false`, `data-reveal`/`data-revealed`, `transform+opacity`, `transition-delay`, reduced→static, **start visible; never permanently invisible if JS/observation fails** (`@media scripting:none`), not scroll-jacking, grouped sections (not every tiny element), cleanup `disconnect` + `cancelAnimationFrame`, no layout shift, SR not hidden. Down reveal; up re-reveal; repeat. 
- **Hover/active:** `translateY(-1px/-2px)`, `scale(.98)`, `background-color`, `border-color`, `box-shadow`, `accent` icon; `prefers-reduced-motion:no-preference`. 
- **Stagger:** `--stagger` `delay`, small; not big lists. 
- **Spring:** `--ease-spring`. 
- **Dialog/drawer:** existing `@keyframes` login/drawer; `@property`; reduced. 
- **Theme/RGB/LED feedback:** `transition`, `aria-pressed`, reduced. 

## RGB LED (restored)
Original **`@property --led-color`** + **RGB LED line** (`.site-header::before`, main `::before` 1.5px border, original palette `#ff3b5c #ff9f1c #ffe14d #35d07f #24c8e8 #5875ff #bd55e8`, `background-size`, `mask-composite`, glow) **not a generic rainbow substitute**; restrained not flooding. `@keyframes a2-rgb-led` slow `background-position` shift (9s/11s); re-enable `.site-header::before` `display:block!important` overriding `ui-system` `display:none!important`; `:root[data-led="on"]`, **`ledEnabled` default `true`**, `data-led=on`, **`data-led=off` disables + `animation:none`**, **`LedToggle` `aria-pressed` preserved**, dark/light/lgbt, reduced static. (No keyframe existed in current; restored known original gradient + slow shift; git history inspected.)

## Reduced motion
`@media (prefers-reduced-motion:reduce)`: no nonessential movement; no shake/spin/shimmer/thirds/pulse/page-enter/reveal; `animation:none!important`; `transform:none`; state changes kept; nothing hidden; `scroll-behavior:auto`. 

## Performance
`transform`/`opacity`; no layout-triggering new; no `transition:all` new; reduced; no permanent observers/listeners; cleanup; `@media (hover...)`; `@media scripting`. Existing legacy `!important` retained (not worsened).

## Conflicts honored
User task > `@design-taste-frontend`. (repeatable bidirectional reveal + RGB + tokens + looping LED not disallowed by user; not "every card"; restrained.) No scroll-jacking.
