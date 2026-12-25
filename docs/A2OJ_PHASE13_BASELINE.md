# A2OJ Phase 13 — Baseline

Ngày: 2026-12-24
Branch: `main...origin/main` (dirty, nhiều thay đổi pre-existing/uncommitted). Không reset/checkout/commit/push.

## Baseline đã đọc
- `docs/A2OJ_FINAL_ACCEPTANCE.md` (Phase product/seasonal: PARTIAL / NOT FULLY VERIFIED).
- `A2OJ_PHASE11_FINAL_ACCEPTANCE.md` (NOT READY FOR CONTEST; judge E2E blocked).

## Xác nhận đầu phase
- `npx prisma validate --schema prisma/schema.prisma`: PASS.
- `npx tsc --noEmit`: PASS.
- `node scripts/prepare-postgres-schema.mjs --check`: PASS (đã PASS phase trước, schema không đổi).
- Agent-browser CLI có cài (`C:UsersASUSAppDataRoaming
pmagent-browser.ps1`), nhưng browser QA end-to-end đầy đủ không được thực thi trong phase này (không có phiên QA có bằng chứng screenshot/console/network đầy đủ). Không giả lập subagent độc lập.

## Phạm vi phase 13 thực tế
- Smoke code/runtime cho seasonal calendar (Node/tsx, local).
- Code audit cho quick publish + hidden-test protection + seasonal controls.
- Không sửa judge/submission pipeline.
- Không đụng production DB.
