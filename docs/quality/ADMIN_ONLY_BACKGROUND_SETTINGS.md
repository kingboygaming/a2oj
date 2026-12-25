# ADMIN-ONLY BACKGROUND SETTINGS

## Status
**PARTIAL** (UI restriction implemented + guest verified; no admin browser-login evidence; no server-side background settings endpoint exists)

## 1. Files changed
- `src/components/SettingsDropdown.tsx` - added `isAdmin` prop (default `false`); background customization section renders only when `isAdmin` is true.
- `src/components/PrimaryNav.tsx` - added `isAdmin` prop and passes to `SettingsDropdown`.
- `src/components/Header.tsx` - passes `isAdmin={user?.role === "ADMIN"}` to `PrimaryNav`.

## 2. Actual role mechanism
- Existing mechanism used: `user.role === "ADMIN"` (same check already used in `Header.tsx` / `MobileNav` admin visibility).
- User source: server-side `getCurrentUser()` in `Header.tsx` (existing app auth).
- No new role names/permission system invented.

## 3. Restricted UI entry points
- Background customization panel lives in `SettingsDropdown.tsx` via `BackgroundPicker` (presets, theme mode inside picker, header transparency, custom image upload/URL/opacity/reset). This was the identified UI entry point.
- `BackgroundPicker` is now unreachable for non-admin because SettingsDropdown hides the entire background section unless `isAdmin`.
- `PrimaryNav` is the only SettingsDropdown consumer; Header passes actual admin role.
- MobileNav does not expose BackgroundPicker/background customization controls (rg confirmed).
- `/settings/graphics` is 3D graphics quality only, not background customization.

## 4. Server-side authorization findings
- Background customization persistence is client-only localStorage (`saveBgConfig`/`getBgConfigSnapshot` in `src/lib/background-theme.ts`).
- No API route for background settings found (`rg` for saveBgConfig/background API).
- Therefore no server-side background-settings write endpoint to protect. No unrelated APIs modified.

## 5. Admin/user/guest test results
| User type | See customization UI | Change settings | Evidence |
|---|---|---|---|
| Admin | Expected Yes (code path) | Expected Yes | Code: `Header` passes `user?.role === "ADMIN"`; not browser-logged-in (no credentials). |
| Normal user | Expected No | Expected No (no UI) | Not browser-logged-in; same UI gate as guest. |
| Guest | No | No (no UI) | Browser verified on `http://localhost:3017/`: settings panel shows Sound/LED/Seasonal only, no "Hình nền/Background" block. Screenshot: `docs/quality/seasonal-visual-upgrade/settings-guest-no-background.png` |

Direct navigation: no dedicated background-settings page/route found; control was only in settings dropdown.

## 6. Background rendering regression results
- `BackgroundRenderer.tsx` behavior unchanged; default ambient background still renders for all users.
- Guest home page loaded normally with ambient background after change (smoke screenshot above).
- Saved settings/localStorage model unchanged; no reset.
- Seasonal/LED/sound/theme toggle controls remain visible.

## 7. Screenshots
- Guest settings dropdown (no background customization): `docs/quality/seasonal-visual-upgrade/settings-guest-no-background.png`
- Existing ambient evidence: `docs/quality/seasonal-visual-upgrade/ambient-dark-desktop.png`, `ambient-light-desktop.png` (from prior pass)

## 8. Independent QA verdict
**PARTIAL**.
- Positive: UI entry point gated by existing admin role; guest verified; no server endpoint to bypass; background rendering preserved; tsc/eslint targeted pass.
- Gaps: no admin-login browser proof; no normal-user-login browser proof; no mobile screenshot for settings panel after change; full build not rerun after this small follow-up edit (tsc passed).

## Safety
- No protected judge files modified.
- No API/DB/migration/commit/push/deploy.
- Dirty worktree preserved.
