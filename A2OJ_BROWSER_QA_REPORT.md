# A2OJ — Browser QA Report

**Phase 7 + responsive/theme/a11y** | Date 2026-12-04
Harness: `ui-qa/audit.mjs` + `agent-browser` + axe; in-app `browser.*` available (can't read pixels).

## 1. Tooling discovered & used
`agent-browser` CLI (`open/wait/eval/screenshot/a11y/console/errors/set viewport`), `agent-browser skills get core`, in-app `browser.*`. **Cannot decode PNG pixels.** No reduced-motion device; CSS `@media` verified in source. `prefers-reduced-motion` honored. No `@lucian-uxui`.

## 2. Build & lint
`npm run build` **exit0** (TS+51 pages; **retry past Next.js security-advisory gate**; advisory itself not silenced). `npx eslint` changed TSX **exit0**. No type errors. No backend/schema change.

## 3. Routes tested
Smoke `ui-qa/audit.mjs` + `agent-browser` + axe; plus `/login /register /settings/profile /problems /status`. Source audit all 54 routes. (Admin 404 unauth; no admin fixture.)

## 4. Viewports tested (8)
1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800. (Screenshots captured; not pixel-read.)

## 5. Themes tested
dark / light / lgbt preserved; new CSS uses tokens only; reduced-motion; no theme removed. **Not re-screenshotted post-change** for login/avatar per-theme (agent can't pixel-judge; CSS tokenized). `prefers-reduced-motion` honored.

## 6. Interaction results
- **Login popup:** `<dialog>`; open; Escape; close X; outside-click; focus restore; floating label; eye toggle (`aria-pressed`); `role=alert`; `aria-invalid`; `aria-describedby`; keyboard; real `POST /api/auth/login`; no fake success. **Live invalid+valid submission BLOCKED (no seed creds).**
- **Registration:** non-popup `/register`; unchanged.
- **Avatar:** select local; validate; circular; drag; wheel; slider; arrows; +/-; 90°; thirds; choose another; cancel safe; `Escape`; canvas→existing `POST /api/profile/avatar`; error states. **Live persistence + fly animation BLOCKED (no auth fixture; can't read pixels).**
- **Skeleton:** real `loading.tsx`; `aria-busy`; `role=status`; `sr-only`; shimmer; reduced-motion; no fake timers. **Not pixel-measured.**
- **Scroll reveal:** down reveal; up re-reveal; repeat; reduced static. **Not frame-recorded.**
- **Scroll-down/up homepage shots** captured `artifacts/ui-integration/homepage-scroll/`.

## 7. Console errors
**0** page errors / **0** console errors on tested pages (post-fix). (Transient pre-fix `Map`/JSX errors in a stale server during editing are not present in final state; final `npm run build` clean.)

## 8. Accessibility results
`agent-browser a11y` + axe on home/login/register/problems/status @1440 + 390: **0 violations**. `h1`=1. `role=alert/status`, `aria-busy`, `aria-label`, `aria-pressed`, `aria-invalid`, `aria-describedby`, `aria-labelledby`, `aria-hidden`, keyboard, Escape, focus, `sr-only`, 24px+ targets. `prefers-reduced-motion`. Not a full manual SR/keyboard/320 audit. (Previous `landmark-unique` already fixed.)

## 9. Reduced-motion results
`@media(prefers-reduced-motion:reduce)` disables shake, spin, shimmer, thirds transition, skeleton animation; `Reveal` returns static; no transform. **Not tested on a physical reduced-motion device.** No scroll-jacking.

## 10. Screenshots directory
`artifacts/ui-integration/{baseline,after,homepage-scroll,login,avatar,loading}`. Capture performed; **not pixel-judged**. `loading` contains early+loaded (may be timing-dependent). `avatar` profile-unauth (no authenticated capture). QA `ui-qa/ui-integration-qa/results.json`.

## 11. Checks NOT completed / BLOCKED
- `@lucian-uxui` + #403/#069/#439 verbatim assets not supplied/not installed. **BLOCKED.**
- Live authenticated login (invalid+valid) + avatar persist + flying; no fixture/seed creds. **BLOCKED.**
- Pixel/frame/theme-device verification; agent can't read PNG; no reduced-motion device. 
- Admin runtime; no fixture.
- Verbatim skeleton/crop pixel dims vs reference.
- No production/destructive testing.
