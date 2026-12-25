# Tết 2027 Theme Pilot — A2OJ

Date: 2026-12-25
Scope: pilot theme Tết Nguyên Đán 2027 (Đinh Mùi) integrated into existing Seasonal Theme system. No commit/push/deploy.

## 1) Global AGENTS.md Compliance

**Verdict: PASS (evidence-based, with one runtime limitation noted).**

Evidence (actual):
- Global AGENTS.md path resolved and read in host context: `C:\Users\ASUS\.config\opencode\AGENTS.md` (17,201 bytes, LastWriteTime 2026-12-25 19:55:36). This instruction file was injected into the working session as `Instructions from: C:\Users\ASUS\.config\opencode\AGENTS.md` (visible in session system context).
- Project AGENTS.md present: `D:\a2clttoj\AGENTS.md` (1,028 bytes, LastWriteTime 2026-12-24 22:36:07). Also injected into session context.
- FABLE skill was invoked by user and loaded (`<skill_content name="fable">` present in session). Skill used as workflow discipline (inspect-before-ask, minimal change, verification, honest reporting). No skill/config files modified.
- No edits to Global AGENTS.md, project AGENTS.md, skill files, or OpenCode config.
- No commit, no push, no deploy.
- Preserved unrelated dirty working tree changes (many pre-existing modified/untracked files observed in `git status`; only seasonal pilot files touched).

Multi-agent check (required):
- `subagent` tool exists in runtime (designer/explorer/fixer/oracle declared). Actual delegation attempt (`explorer`) failed with runtime error: `Model "openai/gpt-6-luna" is not available`. Evidence: tool error returned at runtime.
- Fallback used per AGENTS.md §8 (“Fallback When Multi-Agent Is Unavailable: Execute sequentially but keep role separation…”). Work performed sequentially with explicit recon → implementation → test verification → QA/report separation.
- No fake agent/subagent runs claimed.

## 2) Design Direction (Vietnamese Tết 2027)

Integrated into existing `tet-nguyen-dan` seasonal theme (no parallel theme system).

- **Linh vật Đinh Mùi 2027:** stylized goat SVG (line art, calm/friendly/smart, professional) added to Tet decorative layer (`SeasonalExperience.tsx`, `TetMotifs`). Decorative only (`aria-hidden`, pointer-events none). Original artwork (simple geometric SVG), no copyrighted character.
- **Palette:** warm Tết red glow + gold accent + ivory light atmosphere + restrained contrast; dark/light/lgbt token variants preserved in `seasonal.css`. Accent used for highlights/borders, not full-page flood.
- **Motifs:** apricot/blossom flowers, lanterns, spring branch, subtle fireworks sparkle, small falling petals, traditional geometric pattern + soft dots background, decorative label “Đinh Mùi · 2027”.
- **Animation:** lantern sway (existing, kept), gentle petal fall (slow/limited), soft glow pulse for fireworks, subtle float for blossoms, goat entrance. All CSS-only, low-count DOM elements.
- **Safety/perf constraints:** layer is `position:fixed; pointer-events:none; contain:strict; overflow:hidden; z-index:0` (below content). No layout-shift mechanism. No click blocking. `prefers-reduced-motion: reduce` disables animations/transforms globally for seasonal layer. `data-led="off"` disables. `data-led="on"` calms petals/fireworks/blossoms/extra lantern.
- **A2OJ identity:** kept existing DS tokens/layout/components; only seasonal overlay + seasonal-scoped CSS variables/rules.

## 3) Files Changed (this pilot)

- `src/app/seasonal.css` — enriched Tet (`tet-nguyen-dan`) tokens/atmosphere/pattern/motifs/animations; added reduced-motion/LED handling for new elements.
- `src/components/SeasonalExperience.tsx` — enhanced `TetMotifs` (goat mascot, blossoms, petals, fireworks, Đinh Mùi 2027 label) while preserving existing lantern/branch and existing system behavior.
- `tests/unit/seasonal-calendar.test.ts` — added Tet 2027 (Đinh Mùi) fixtures/boundaries/overlap/fallback tests.

Pre-existing dirty files were not reverted. Temp helper script created during patching (`tmp/_patch_tet.py`) was removed.

## 4) Seasonal Date Logic (verified)

Source verification (web, authoritative calendar):
- timeanddate.com Vietnam holidays 2027 (`https://www.timeanddate.com/holidays/vietnam/2027`) shows:
  - Vietnamese New Year's Eve: **2027-02-05 (Friday)**
  - Vietnamese New Year: **2027-02-06 (Saturday)**
  - Tet holidays: 2027-02-04..2027-02-10 (public sector/national holiday entries)
  - Valentine’s Day: 2027-02-14 (overlap edge case)

Existing code already matched:
- `src/lib/seasonal/calendar.ts` `TET_LUNAR_DATES[2027] = "2027-02-06"` (comment notes cross-check 2024-2033). Confirmed correct.
- Rule: `LUNAR_TET`, `eveOffsetDays: -1`, `durationDays: 10`, timezone `Asia/Ho_Chi_Minh` (`src/lib/seasonal/registry.ts`).
- Resolved 2027 window (by code + tests): **2027-02-05 00:00:00+07 (Giao thừa, start)** through **2027-02-14 23:59:59.999+07 (end, inclusive)**.
- Timezone handling: calendar resolves wall-clock in named timezone via `Intl.DateTimeFormat` + offset correction (not browser-local guess). Tet rule forces `Asia/Ho_Chi_Minh`.
- Boundary behavior: inclusive start/end; next boundary scheduling uses max 60s re-arm.
- Priority/overlap: Tet priority 130 > Valentine 110, so Tet wins on 2027-02-14 overlap. Confirmed by test.
- Manual override: `off` / `preview` / `auto` handled by `computeSeasonalState`; preview only accepts catalog theme ids.
- Fallback: API merges DB rows over builtins but falls back to builtins on DB error (`/api/seasonal`); unknown admin theme rows ignored (`rowToSeasonalEventConfig`); unknown preview theme falls back to auto.

## 5) Visual QA / Evidence

Automated tests (real execution):
- `npx vitest run tests/unit/seasonal-calendar.test.ts --reporter=verbose`
- Result: **1 file passed, 31 tests passed, 0 failed**.

Browser/visual evidence:
- Dev server started locally: `npm run dev -- --port 3017` (Next.js ready on http://localhost:3017). `/` returned 200.
- Attempted screenshot capture via Chrome headless CDP script (`tmp/cdp-shot.mjs`, Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`) and via `agent-browser` (installed).
- **Limitation:** agent-browser daemon connection failed after initial open (os error 10060); CDP screenshot script did not complete within the observed window in this run. Therefore no saved screenshot files were produced in `tmp/qa-shots/` at report time.
- Because of this, visual QA is **PARTIAL (code-level + runtime smoke only, no screenshot artifact captured in this pass)**. The theme can be manually previewed in Admin/Seasonal Control (`Xem trước` → “Tết Nguyên Đán”) or by setting localStorage key `a2oj:seasonal` to `{"mode":"preview","previewThemeId":"tet-nguyen-dan"}`.

## 6) Responsive / A11y / Performance Notes (code inspection + existing guards)

- Responsive: motifs use viewport-relative sizing (`min()/clamp()`), fixed overlay, no content reflow hooks; should adapt to 1440/768/390. (Needs screenshot confirmation.)
- Reduced motion: global seasonal rule disables animation/transform for all seasonal layer elements under `prefers-reduced-motion: reduce`; also `data-led="off"` disables; `data-led="on"` calms moving elements.
- Pointer safety: seasonal layer and children `pointer-events:none`; content z-index raised above layer.
- Performance: CSS-only animations, limited element count (~12 decorative nodes for Tet), no JS particle loop, no image assets added (inline SVG only).
- A11y: decorative SVGs/label `aria-hidden`; seasonal status uses existing `role="status" aria-live="polite"` announcer; preview/off controls already in UI.

## 7) Risks / Limitations

- No screenshot artifact captured in this run (tooling issue). Visual confirmation still required by Project Lead.
- Did not run full lint/build/test suite (only targeted seasonal unit tests) to avoid slow/noisy unrelated failures in a dirty worktree.
- Dev server showed local Prisma `seasonalEvent.findMany` error during API call in this environment; API is designed to catch and fall back to builtins (returned 200). Real DB-backed admin seasonal rows should be rechecked in a configured DB environment.
- The decorative label includes “2027” (pilot identity) while event/theme id remains generic `tet-nguyen-dan`; this is intentional for pilot but may be revisited for future years.
- Pre-existing dirty worktree contains many unrelated modified/untracked files; report does not claim ownership.

## 8) Rollback

- Revert the 3 pilot files: `src/app/seasonal.css`, `src/components/SeasonalExperience.tsx`, `tests/unit/seasonal-calendar.test.ts`.
- No schema migration, no data migration, no config migration required.
- Existing seasonal system remains intact (Tet event/date logic unchanged).

## 9) Final Separated Conclusions

- **Global AGENTS.md Compliance:** **PASS** (evidence present; subagent runtime unavailable was detected and honestly reported; fallback used).
- **Tết 2027 Theme Implementation:** **PARTIAL** (implemented in code + tests pass; visual screenshot QA artifact not captured in this run).
- **Seasonal Automatic Activation:** **PASS (logic/tests verified)** for Tet 2027 date/window/timezone/overlap/fallback rules; **runtime browser confirmation still recommended** in a fully configured environment.

## Blocker (for full PASS)

- **Blocker:** Could not capture browser screenshot evidence in this run.
- **Cause:** `agent-browser` daemon connection error (os error 10060) after initial launch; headless Chrome CDP screenshot script did not return a completed artifact within observed window.
- **Evidence:** agent-browser error output; missing `tmp/qa-shots/tet-2027-desktop-1440.png`; CDP script command timed out/moved to background without producing file.
- **Next action:** run the app and capture 1440/768/390 screenshots in preview mode (`tet-nguyen-dan`) and default mode; verify reduced-motion and click-through manually; attach artifacts to `docs/quality/`.
