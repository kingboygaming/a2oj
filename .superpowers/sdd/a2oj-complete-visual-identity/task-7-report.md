# Task 7 Report — Admin + Long-Tail Pages

## Scope
- `src/components/marketplace/MarketplaceHeader.tsx` (long-tail market surface)
- Admin routes `src/app/admin/**` (verified, no admin credentials available in dev DB)
- Long-tail routes: `/gacha`, `/world`, `/market`, `/chess`, `/chess/leaderboard`, `/battle`, `/battle/deck`, `/wiki`, `/wiki/new`, `/wiki/roadmap`, `/login`, `/register`, `/account/verify-email`, `/settings/*`, `/profile`, `/status`, `/submissions`
- Shell/design system global aliasing in `src/app/ui-system.css` (already maps legacy tokens to `--ds-*`, so untouched legacy pages inherit the system without page-by-page rewrites)

## Changes
- **Marketplace header** (`MarketplaceHeader.tsx`): replaced gradient/emoji header with `ds-panel` + `ds-panel-header` + `ds-panel-body`; wallet cards now use `ds-stat` with token colors (`--ds-warning` for A2 Coin, `--ds-accent` for points); tabs are now a horizontally scrollable, non-truncated row of 44px-tall buttons with readable labels (`Chợ thẻ`, `Kho thẻ`, `Gacha Shop`, `Đổi điểm`, `Lịch sử`). Removed the equal-width sliding indicator that collapsed labels to ~14px on mobile. All `onTabChange`/`onOpenConvert` behavior preserved.
- **Admin pages**: verified they already consume `ds-page`/`ds-panel`/`ds-stat`/`ds-badge` and respect `getCurrentUser()` role checks (no permission changes made).
- **Long-tail pages**: rely on token aliasing (`--line → --ds-border`, `--paper → --ds-surface`, `--navy → --ds-text-strong`, `--teal → --ds-accent`, etc.) so the shell, typography, and theme switching stay consistent. No feature/content changes.

## Verification
- `npx tsc --noEmit` — exit 0.
- `npx eslint src/components/marketplace/MarketplaceHeader.tsx` — exit 0.
- Browser QA, public long-tail (`gacha, world, market, chess, chess-leaderboard, battle, battle-deck, wiki, wiki-new, wiki-roadmap, login, register, account-verify-email`) at 1440×900 and 390×844: `overflow=false`, `h1=1`, 0 console/page errors; market now `clipped=[]` after the header fix (was 5 truncated tab labels at 390). Wiki clips are intentional `truncate` on long external URLs with visible ellipsis.
- Browser QA, admin/settings/profile routes at 1440×900 and 390×844 (32 runs): `bad=0` (no overflow, no non-`sr-only` clipping, no axe violations).
- Shell/shell-level a11y: `violations=0` on all sampled public long-tail routes.

## Notes / Residuals
- Dev DB has no `ADMIN` user (only `gv` TEACHER, `hs` STUDENT), so admin pages render `notFound()` for anonymous QA. Admin page source and shared shell/styles were reviewed; creating an admin account was avoided to respect the “no destructive DB actions / no production data changes” constraint.
- Entertainment routes keep their game-specific visual identity (cards, board, wiki) while sharing the global shell/tokens.
