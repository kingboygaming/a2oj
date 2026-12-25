# FINAL RELEASE PREPARATION

## Status
- **Verdict FX:** READY FOR COMMIT (file-scope isolated; tests/build/visual PASS). Not staged/committed.
- **Background Settings:** PARTIAL (role-gate tests added and PASS; guest browser verified; admin/user browser verification BLOCKED by missing credentials; no server-side background settings endpoint exists).
- **Overall:** BLOCKED (Background admin/user browser verification + mixed dirty worktree/protected-file dirtiness prevent release signoff).
- Multi-agent runtime: **UNAVAILABLE** — sequential fallback used. Independent QA: sequential verification (no separate subagent).

## 1. Executive Summary
Workstream A isolated Verdict FX CSS out of mixed `globals.css` into a dedicated stylesheet (`src/app/verdict-fx.css`) and imported it from `src/app/layout.tsx`. The verdict block was removed from `globals.css`, so verdict FX no longer depends on the mixed globals diff. Regression checks passed (vitest 63/63, tsc, targeted eslint, production build) and simulated AC/PAC/WA/RTE screenshots were captured post-isolation (dark/light/mobile).

Workstream B added automated role-gate tests for SettingsDropdown/BackgroundPicker visibility (ADMIN shows, USER hidden, guest/default hidden). Tests pass. Guest browser evidence remains valid; admin/user browser verification still blocked by missing credentials.

## 2. Initial Git State
- Branch: `main`
- HEAD: `91a77d3` (verified)
- Remote: `origin https://github.com/kingboygaming/a2oj.git`
- Dirty worktree preserved (many pre-existing modified/untracked files). No reset/checkout/stash/clean.
- Protected files already modified in worktree before this task: `src/app/api/submissions/route.ts`, `src/app/api/contests/[id]/route.ts` (untouched).

## 3. CSS Isolation Design
- Inspected: `src/app/layout.tsx` global import graph; `src/app/globals.css` verdict-fx hunk (previously lines ~1040-1102); cascade/reduced-motion behavior.
- Design: extract only verdict-fx block into `src/app/verdict-fx.css` and import from layout after `integration.css`. Remove extracted block from `globals.css`.
- No duplicate rules left in globals.css (verified by diff/rg: no `verdict-fx`/`a2Verdict` in globals diff after extraction).
- Preserved: Studio Slate tokens, ambient background, seasonal styling, existing theme variants, AC/PAC/WA/RTE semantics, reduced-motion fallback, responsive behavior.

## 4. Files Changed
### Workstream A (verdict FX isolation)
- `src/app/verdict-fx.css` (NEW) — moved verdict-fx classes/keyframes/reduced-motion.
- `src/app/layout.tsx` — added `import "./verdict-fx.css";`.
- `src/app/globals.css` — removed verdict-fx block only; unrelated Studio Slate/ambient mixed changes remain untouched.
- `src/components/VerdictBadge.tsx` (pre-existing session change) — AC/PAC/PARTIAL/WA/RTE mapping + fx classes.
- `src/components/SubmitPanel.tsx` (pre-existing session change) — local run/sample verdict fx classes; TS2367 fix.

### Workstream B (role gate + tests)
- `src/components/SettingsDropdown.tsx` — `isAdmin` prop default false; BackgroundPicker section rendered only for admin (also contains pre-existing seasonal control block in same file diff).
- `src/components/PrimaryNav.tsx` — passes `isAdmin` to SettingsDropdown.
- `src/components/Header.tsx` — passes `isAdmin={user?.role === "ADMIN"}` to PrimaryNav (file also contains pre-existing SeasonalBadge diff).
- `tests/unit/settings-background-gate.test.ts` (NEW) — SSR-markup unit tests with mocked children; forces open state via React.useState mock.

### Reports/screenshots (non-product)
- `docs/quality/FINAL_RELEASE_PREPARATION.md` (this report)
- `docs/quality/seasonal-visual-upgrade/verdict-fx-post-isolation-dark.png`
- `docs/quality/seasonal-visual-upgrade/verdict-fx-post-isolation-light.png`
- `docs/quality/seasonal-visual-upgrade/verdict-fx-post-isolation-mobile.png`

## 5. Verdict FX Regression Evidence
Commands/results:
- `npx vitest run --reporter=verbose` => PASS (5 files, 63 tests).
- `npx tsc --noEmit` => PASS.
- `npx eslint src/components/VerdictBadge.tsx src/components/SubmitPanel.tsx src/components/SettingsDropdown.tsx src/components/PrimaryNav.tsx src/components/Header.tsx src/app/layout.tsx` => PASS with 1 pre-existing warning (`PrimaryNav.tsx` unused `BookMarked`, not introduced).
- `npm run build` => PASS (exit 0).

Browser (real, local dev http://localhost:3017/problems/so-nguyen-to, simulated fixture labeled "Verdict FX proof (simulated, post-isolation)", no real Judge submission):
- Dark desktop: `docs/quality/seasonal-visual-upgrade/verdict-fx-post-isolation-dark.png` (AC/PAC/WA/RTE visible)
- Light: `docs/quality/seasonal-visual-upgrade/verdict-fx-post-isolation-light.png`
- Mobile 390x844: `docs/quality/seasonal-visual-upgrade/verdict-fx-post-isolation-mobile.png`

Reduced-motion: code-verified in `src/app/verdict-fx.css` (`@media (prefers-reduced-motion: reduce)` disables verdict-fx animation/after). No OS-level reduced-motion browser capture.

## 6. Background Role-Gate Test Results
- `tests/unit/settings-background-gate.test.ts` => PASS (4 tests)
  - ADMIN: BackgroundPicker rendered. PASS.
  - USER (isAdmin=false): BackgroundPicker hidden. PASS.
  - Guest/default (prop undefined): BackgroundPicker hidden. PASS.
  - Non-admin still sees other settings (sound/LED/seasonal labels). PASS.

Test method: `renderToStaticMarkup` + Vitest module mocks; no production architecture/auth change. Not a browser-login test.

## 7. Browser Verification Matrix

| Case | Result | Evidence |
|---|---|---|
| Guest sees no BackgroundPicker | PASS | `docs/quality/seasonal-visual-upgrade/settings-guest-no-background.png` (previous session, UI unchanged) |
| ADMIN sees BackgroundPicker | BLOCKED (no credentials) | Code path + unit test only |
| Normal USER sees no BackgroundPicker | BLOCKED (no credentials) | Unit test only |
| Background renders for guest | PASS | guest home/settings smoke screenshots |
| Admin/user background renders after login | BLOCKED | no credentials |
| Saved settings survive refresh | NOT RE-VERIFIED this run | localStorage logic unchanged |

## 8. Independent QA
Independent QA: UNAVAILABLE (no subagent) — sequential verification.

### Verdict FX
- CSS isolation: PASS (dedicated `verdict-fx.css`, layout import, removed from globals.css).
- Visual regression: PASS for simulated states (dark/light/mobile). Real judge states not executed.
- Reduced-motion: PASS (code).
- Build/type/test/lint: PASS / PASS / PASS / targeted PASS (1 pre-existing warning).

### Background Settings
- ADMIN render: PASS (unit) / BLOCKED (browser).
- USER hidden: PASS (unit) / BLOCKED (browser).
- Guest hidden: PASS (unit+browser).
- Existing background rendering: PASS (guest smoke).
- Preference persistence: unchanged, not re-verified.

## 9. Remaining Blockers
1. Admin/user browser verification missing credentials (cannot fake).
2. `src/app/globals.css` still dirty with mixed Studio Slate/ambient changes (not verdict FX, but still blocks a "clean tree" release).
3. Worktree contains many unrelated dirty/untracked files, including protected modified `src/app/api/submissions/route.ts` and `src/app/api/contests/[id]/route.ts` (pre-existing).
4. `SettingsDropdown.tsx` / `Header.tsx` contain mixed seasonal + background-gate changes.
5. Full repo lint fails due unrelated untracked `tmp/` and `ui-qa/`.
6. No real Judge submission verdict-state screenshot.

## 10. Exact Candidate Git Scope

### Verdict FX — READY FOR COMMIT (candidate only; NOT staged)
- `src/app/verdict-fx.css`
- `src/app/layout.tsx` (single import line)
- `src/components/VerdictBadge.tsx`
- `src/components/SubmitPanel.tsx`

Notes: `src/app/globals.css` is NOT required for verdict FX after isolation; it should be excluded from a verdict-only commit.

### Background Settings — PARTIAL (candidate mixed)
- `src/components/SettingsDropdown.tsx` (mixed with SeasonalControl diff)
- `src/components/PrimaryNav.tsx`
- `src/components/Header.tsx` (mixed with SeasonalBadge diff)
- `tests/unit/settings-background-gate.test.ts`

### Must exclude
- `src/app/api/submissions/route.ts` (protected, pre-existing dirty)
- `src/app/api/contests/[id]/route.ts` (protected, pre-existing dirty)
- all unrelated dirty/untracked files, tmp/ui-qa, secrets/.env

## 11. Recommended Next Action
1. Project Lead reviews and, if approved, stages only the Verdict FX candidate files (explicit paths) for a verdict-only commit.
2. Project Lead performs admin/normal-user browser checklist for background settings (no credentials in chat).
3. Decide separately how to handle mixed dirty files (`globals.css` Studio Slate/ambient, seasonal, protected API dirties) — do not bundle into verdict commit.
4. After any approved staging, rerun vitest+tsc+build before commit.

## Confirmation
- No git add, no commit, no push, no deploy.
- No reset/checkout/stash/clean.
- No protected Judge files modified.
- No .env/secrets read. No DB/migration.
