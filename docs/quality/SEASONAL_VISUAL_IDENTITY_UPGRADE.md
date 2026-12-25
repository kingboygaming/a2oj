# Seasonal Visual Identity Upgrade — A2OJ

Date: 2026-12-25
Scope: audit Seasonal Themes + Christmas identity redesign + small identity hardening for weak themes. No commit/push/deploy.

## Phase A — Audit (current system)

Source inspected: `src/lib/seasonal/registry.ts`, `src/lib/seasonal/theme-catalog.ts`, `src/lib/seasonal/calendar.ts`, `src/app/seasonal.css`, `src/components/SeasonalExperience.tsx`, `src/components/SeasonalControl.tsx`, `src/components/SeasonalBadge.tsx`.

| Theme ID | Event | Activation (Asia/Ho_Chi_Minh) | Palette/Atmosphere | Signature visual | Animation | Assessment |
|---|---|---|---|---|---|---|
| `tet-nguyen-dan` | Tết Nguyên Đán | LUNAR_TET, eveOffset -1, 10 days (2027: 2027-02-05..2027-02-14) | Red/gold/ivory, warm glow | Goat mascot (Đinh Mùi 2027 pilot), lanterns, blossoms, branch, petals, fireworks, label | Lantern sway, petal fall, glow, float (CSS) | Clear identity (already enhanced in this worktree) |
| `noel` | Giáng sinh | FIXED_SOLAR 12-22..12-26 | Deep evergreen/red/gold/snow | **Redesigned:** tree + star topper, wreath, gifts, warm lights, snow support | Snow fall, lights twinkle, wreath float (CSS) | Upgraded from snow-dominant to recognizable Christmas identity |
| `new-year` | Tết Dương lịch | 12-31..01-01 | Gold/cool blue | Star + sparkles (minimal) | Enter/fall subtle | Partial; still light (not redesigned this pass) |
| `valentine` | Valentine | 02-14 | Rose/pink | Fold/thread/hearts | Fold/breathe | Partial identity present |
| `intl-womens-day` | Quốc tế Phụ nữ | 03-08 | Pink | Heart-like petals (reused motif shape) | Breathe | Weak distinctness (shares heart language) |
| `april-fools` | Ngày Cá tháng Tư | 04-01 | Mint/yellow | Single star | None | Weak |
| `labor-day` | Quốc tế Lao động | 05-01 | Amber | Small chart/star | None | Minimal (acceptable low-key event) |
| `vn-national-day` | Quốc khánh Việt Nam | 09-02 | Red/yellow | Star + snow-like element (mismatch) | Enter only | Partial but inconsistent motif |
| `halloween` | Halloween | 10-31 | Orange/purple | Pumpkin-ish face + falling element reuse | Fall | Weak/confused |

Classification:
- Clear identity: `tet-nguyen-dan` (after pilot), `noel` (after redesign).
- Color/background-only or partial: `new-year`, `valentine`, `vn-national-day`.
- Particle/motif reuse / weak: `intl-womens-day`, `halloween`.
- Very minimal: `april-fools`, `labor-day`.

## Phase B — Seasonal Visual Identity principles applied

Rules applied to Christmas (and used as system direction):
- Signature visual required (not only background/particles).
- Atmosphere = palette + depth + texture layers (CSS only).
- 1-2 signature animations max; snow/supporting particles limited.
- Decorative layer stays `fixed`, `pointer-events:none`, `contain:strict`, `z-index:0`; content remains above.
- `prefers-reduced-motion` and `data-led=off` disable motion; `data-led=on` calms moving elements.
- No layout shift, no click blocking, no heavy JS particle loops.

## Phase C — Christmas Theme redesign (implemented)

Files: `src/components/SeasonalExperience.tsx`, `src/app/seasonal.css`.

Before (audit): boughs + 2 snowflake SVGs + small star; snow/particle carried identity.
After:
- Signature visuals: Christmas tree silhouette with star topper + ornaments, wreath, gift boxes, warm hanging light string, “Noel · Winter Study” label.
- Snow retained as supporting layer (2 subtle snow SVGs), not the only identity.
- Atmosphere: deep evergreen + Christmas red glow + warm gold + snow-white highlights; light/lgbt variants.
- Motion: gentle snow fall, warm light twinkle, slight wreath float, tree enter. All CSS; respects reduced-motion/data-led.
- Usability: decorative-only, no pointer events, no content overlay.

## Phase D — Other themes

Not fully redesigned (scope control). Christmas prioritized and completed first. Tet 2027 pilot already present in worktree. Remaining weak themes (Halloween, Women's Day, New Year, National Day, April Fools) need follow-up signature passes using same criteria.

## Visual QA (real browser evidence)

Dev/runtime used: existing Next.js dev server `http://localhost:3017/` (returned 200). Agent-browser (clean profile) used for screenshots.

Screenshots saved (`docs/quality/seasonal-visual-upgrade/`):
- `home-clean-1440.png` (clean profile, no extension; default page)
- `christmas-preview-desktop-1440.png`
- `christmas-preview-tablet-768.png`
- `christmas-preview-mobile-390.png`

Checks performed:
- Desktop/tablet/mobile viewport screenshots captured.
- `/api/seasonal` returned 200 with valid JSON and active `noel` window (`2026-12-21T17:00:00Z`..`2026-12-26T16:59:59.999Z`, Asia/Ho_Chi_Minh window).
- `agent-browser errors` returned no errors on clean profile.

Not fully captured in this pass:
- Side-by-side before screenshot (code already changed in worktree).
- Dark/Light/LGBT toggle screenshots for every theme.
- Reduced-motion OS-level screenshot (CSS rule present; not visually captured).
- Full interaction/scroll video.

## Performance / Accessibility

- CSS/SVG only; no new animation library.
- Limited DOM nodes (Christmas layer: tree, wreath, gifts, lights, 2 snow SVGs, label = 7 elements).
- `pointer-events:none` on seasonal layer/children.
- `prefers-reduced-motion: reduce` disables animations/transforms/opacity changes for seasonal layer.
- `data-led="off"` disables; `data-led="on"` calms moving elements.
- Contrast preserved by using accents/overlays, not recoloring content text globally.

## Files changed (this task)

- `src/components/SeasonalExperience.tsx` (Christmas motifs redesign)
- `src/app/seasonal.css` (Christmas visual identity/motion)
- `src/app/api/seasonal/route.ts` (missing-table fallback handling made explicit; real DB errors logged)
- `docs/quality/seasonal-visual-upgrade/*.png` (browser evidence)
- `docs/quality/SEASONAL_VISUAL_IDENTITY_UPGRADE.md` (this report)

Pre-existing dirty worktree changes were preserved.

## Regression

- `npx vitest run tests/unit/seasonal-calendar.test.ts --reporter=verbose` → PASS (31/31) after route change.
- `GET /api/seasonal` → 200 (real runtime).
- Home page loaded in clean browser (screenshot + no agent-browser errors).

## Final verdict

- Seasonal Design System: **PARTIAL** (criteria established and applied to Christmas; not all themes redesigned).
- Christmas Theme: **PASS (code + runtime screenshots)** with minor evidence gaps (no before screenshot / no reduced-motion capture).
- Other Seasonal Themes: **PARTIAL** (Tet pilot improved; others audited, not fully redesigned).
- Visual QA: **PARTIAL** (real browser screenshots captured for Christmas desktop/tablet/mobile + clean home; not full matrix).
