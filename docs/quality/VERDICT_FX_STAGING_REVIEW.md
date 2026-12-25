# VERDICT FX STAGING REVIEW

## Status
- **Verdict FX:** READY FOR SELECTIVE STAGING
- **Background Settings:** PARTIAL (unchanged; not in this staging scope)
- **Overall release:** BLOCKED (dirty worktree/protected-file dirtiness and Background Settings admin/user browser proof remain outside verdict scope)

## 1. Current Git state
- Repo: `D:\a2clttoj`
- Branch: `main`
- HEAD: `91a77d3` (`feat: add configurable seasonal backgrounds`)
- Remote: `origin https://github.com/kingboygaming/a2oj.git`
- Staged changes: **none** (`git diff --cached --name-only` empty)
- Working tree: dirty with many unrelated modified/untracked files (preserved).

Candidate status (`git status --short -- <candidates>`):
- ` M src/app/layout.tsx`
- ` M src/components/SubmitPanel.tsx`
- ` M src/components/VerdictBadge.tsx`
- `?? src/app/verdict-fx.css`

## 2. Candidate file ownership matrix

| File | Verdict FX | Pre-existing/unrelated | Shared infra | Uncertain | Verdict |
|---|---:|---:|---:|---:|---|
| `src/app/verdict-fx.css` | 100% (new file: verdict-fx classes/keyframes/reduced-motion) | 0 | 0 | 0 | SAFE (whole file) |
| `src/app/layout.tsx` | 1 line (`import "./verdict-fx.css";`) | 0 | 0 (import list only) | 0 | SAFE (whole file) |
| `src/components/VerdictBadge.tsx` | PAC/PARTIAL mapping + fx class selection + className concat | 0 | 0 | 0 | SAFE (whole file) |
| `src/components/SubmitPanel.tsx` | 2 verdict-span wrappers for local run/sample verdict text (TS2367-safe, no PAC for LocalRun union) | 0 | 0 | 0 | SAFE (whole file) |

## 3. Exact Verdict FX hunks

### `src/app/layout.tsx` (single hunk)
- Adds: `import "./verdict-fx.css";` after `./integration.css` and before `./seasonal.css`.
- No other changes.

### `src/components/VerdictBadge.tsx` (2 hunks, same feature)
- Adds `PAC` / `PARTIAL` style entries mapped to warning + label `PAC`.
- Adds `fx` computation (`AC` => `verdict-fx-ac`; `WA|RTE` => `verdict-fx-wa`; `PAC|PARTIAL` => `verdict-fx-pac`).
- Adds `fx` to badge className.

### `src/components/SubmitPanel.tsx` (2 hunks, same feature)
- Local run verdict display: wraps verdict with fx span (`OK` => `verdict-fx-ac`, `WA` => `verdict-fx-wa`; other LocalRun values no fx).
- Sample result verdict display: same treatment.
- No judge logic, no API, no submission state logic changed.

### `src/app/verdict-fx.css` (new file)
- `.verdict-fx`, `.verdict-fx-ac/pac/wa` + `::after` glow.
- `@keyframes a2VerdictPop/a2VerdictGlow/a2VerdictShake`.
- `@media (prefers-reduced-motion: reduce)` disables verdict-fx animation/after.

## 4. Files safe for staging
Safe to stage as whole files (verdict-only):
- `src/app/verdict-fx.css`
- `src/app/layout.tsx`
- `src/components/VerdictBadge.tsx`
- `src/components/SubmitPanel.tsx`

## 5. Files requiring patch-level staging
- **None** among the 4 candidates.

Related note (excluded, not candidate): `src/app/globals.css` still contains unrelated Studio Slate/ambient dirty changes and would require patch-level review if ever staged; it is **not needed** for Verdict FX after isolation.

## 6. Files excluded
- `src/app/globals.css` (mixed Studio Slate/ambient; verdict-fx removed)
- `src/components/SettingsDropdown.tsx`, `src/components/PrimaryNav.tsx`, `src/components/Header.tsx` (background role gate mixed with seasonal/header diffs)
- `tests/unit/settings-background-gate.test.ts` (Background Settings scope, not Verdict FX)
- Protected/pre-existing dirty: `src/app/api/submissions/route.ts`, `src/app/api/contests/[id]/route.ts`
- All other unrelated modified/untracked files (tmp/ui-qa/docs/artifacts/etc.)

## 7. Regression evidence
(From `docs/quality/FINAL_RELEASE_PREPARATION.md` / session runs)
- Vitest: PASS — 5 files, 63 tests (`npx vitest run --reporter=verbose`).
- TypeScript: PASS (`npx tsc --noEmit`).
- Targeted ESLint: PASS (0 errors; 1 pre-existing warning in `src/components/PrimaryNav.tsx` unused `BookMarked`).
- Build: PASS (`npm run build`).
- Simulated visual (no real Judge submission): `docs/quality/seasonal-visual-upgrade/verdict-fx-post-isolation-dark.png`, `verdict-fx-post-isolation-light.png`, `verdict-fx-post-isolation-mobile.png` (AC/PAC/WA/RTE, labeled simulated).
- Reduced-motion: present in `src/app/verdict-fx.css`.

## 8. Remaining risks
- No real Judge submission/verdict-state run captured (by design).
- No OS-level reduced-motion browser capture (CSS rule verified).
- Worktree remains dirty; accidental broad staging would contaminate commit.
- Full repo lint is noisy due unrelated untracked `tmp/`/`ui-qa/` (not verdict src).
- Background Settings remains PARTIAL (admin/user browser proof blocked by missing credentials).

## 9. Recommended staging commands (DO NOT EXECUTE)
Review-only commands before staging:
```bash
git diff -- src/app/verdict-fx.css src/app/layout.tsx src/components/VerdictBadge.tsx src/components/SubmitPanel.tsx
```

If Project Lead approves Verdict FX-only staging:
```bash
git add -- src/app/verdict-fx.css src/app/layout.tsx src/components/VerdictBadge.tsx src/components/SubmitPanel.tsx
git diff --cached --stat
git diff --cached
```

Do **not** use `git add .`, `git add -A`, or stage `globals.css`.

## Conclusion
- Verdict FX: **READY FOR SELECTIVE STAGING** (4 candidate files are verdict-only; whole-file staging is safe for these specific paths).
- Background Settings: **PARTIAL**.
- Overall release: **BLOCKED** (outside-scope dirty tree / protected-file dirtiness / missing admin-user browser proof).

No files staged, committed, pushed, or deployed.
