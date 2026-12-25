# A2OJ Phase 14 — Baseline

Ngày: 2026-12-25
Branch: `main...origin/main` (dirty, nhiều thay đổi pre-existing/uncommitted). Không reset/checkout/commit/push.

## Đọc trước khi làm
- `docs/A2OJ_PHASE13_FINAL_ACCEPTANCE.md`: PARTIAL / NOT FULLY VERIFIED. PASS: tsc, prisma validate, seasonal calendar smoke. NOT RUN/BLOCKED: browser QA, screenshots, quick publish E2E runtime, contest/judge regression runtime.

## Kiểm tra môi trường
- `agent-browser 0.45.0` có sẵn.
- Chrome có sẵn: `C:Program FilesGoogleChromeApplicationchrome.exe`.
- Prisma validate: PASS (đã xác nhận các phase trước; không đổi schema phase này).
- TypeScript: PASS (đã xác nhận phase trước; không đổi code phase này).

## Ghi chú an toàn
- Dùng temp DB `tmp/phase14-qa.db` (schema push + seed dữ liệu test). Không đụng production/dev DB thật.
- Server local: `http://localhost:3195`, `JUDGE_MODE=mock`.
- Không chạy submission thật lên contest production.
