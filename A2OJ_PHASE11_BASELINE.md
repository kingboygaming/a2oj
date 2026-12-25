# A2OJ Phase 11 — Baseline

Ngày: 2026-12-24
Branch: `main...origin/main` (dirty, 53+ mục). Không reset/checkout/commit/push.

## Đã đọc
- Phase 9: `A2OJ_PHASE9_BASELINE/FINAL_ACCEPTANCE` (+ security/gemini/sandbox/postgres/browser reports).
- Phase 10: `A2OJ_PHASE10_TRIAGE/PARALLEL_EXECUTION/DATABASE_QA/BROWSER_QA/SECURITY_REPORT/CONTEST_SIMULATION/FINAL_ACCEPTANCE`.

## Baseline đã xác nhận
- `npx prisma validate --schema prisma/schema.prisma` → PASS.
- `npx tsc --noEmit` → PASS.
- `node scripts/prepare-postgres-schema.mjs --check` → PASS.
- Contest list/detail/register smoke: PASS (Phase 10 local temp DB).
- Submission sau đăng ký: Phase 10 thấy request treo / HTTP 000 khi dừng server; không có submission record trong temp DB lúc đó.
- Judge E2E: NOT VERIFIED. PostgreSQL temp: BLOCKED. Browser QA: PARTIAL. Security: PARTIAL. Gemini real: BLOCKED. Safe sandbox non-Docker: BLOCKED.

## Điều tra bổ sung Phase 11
- Repro local (temp DB `tmp/qa-phase10-contest.db`, Next dev 3197, `JUDGE_MODE=mock`): `POST /api/submissions` trả **201** với submission record + verdict AC (mock). Bằng chứng response gồm `verdict:AC`, `log:"Mock AC..."`.
- Kết luận điều tra: API submission đang **blocking/synchronous** trên judge (`judgeSubmission` await trong request). Khi mode mock trả nhanh; khi judge thật (local compiler/cloud) request có thể kéo dài/treo tùy môi trường. Kiến trúc cần queue/worker async cho production contest.

## Thay đổi code Phase 11 (tối thiểu, P0 hardening)
- Thêm same-origin guard cho POST submissions (`src/app/api/submissions/route.ts`), POST register contest + PATCH contest (`src/app/api/contests/[id]/route.ts`), POST create contest (`src/app/api/contests/route.ts`), POST contest password (`src/app/api/contests/[id]/password/route.ts`).
- Không đổi schema/contract/business flow. TypeScript PASS sau sửa.
