# A2OJ Phase 8 Final Report

Ngày: 2026-12-24
Branch: `main...origin/main`
Trạng thái tổng: **PARTIAL — NOT READY FOR STAGING / NOT PRODUCTION READY**

## 1) Git status / audit
- `git status --short` cho thấy working tree dirty (thay đổi Phase 4-7 trước đó + thay đổi Phase 8 chưa commit). Không commit/push.
- Env check (shell hiện tại): `GEMINI_API_KEY=False; A2OJ_AI_API_KEY=False; DATABASE_URL_SET=False`.
- Docker: không dùng/không cài/không chạy.

## 2) Phase 8A — Gemini integration
**Status: PARTIAL**
- Đã tích hợp Gemini provider thật (REST `generateContent`, `x-goog-api-key`, JSON response mode) trong `src/lib/lesson/provider.ts`; giữ abstraction + OpenAI-compatible fallback.
- Env: `GEMINI_API_KEY` (server-only), `GEMINI_MODEL`, `A2OJ_AI_PROVIDER` optional. `.env.example` cập nhật; `.gitignore` đã ignore `.env*`.
- Validation: Zod schema + language match bắt buộc; không trust LLM output.
- Timeout 45s, retry có giới hạn, rate-limit/unavailable/safety/key-invalid handling.
- Evidence (local HTTP stub, not real Gemini): `npx -y tsx tmp/test-gemini-integration2.mjs` => PASS cho ok/schema_missing/badkey/rate limit/unavailable/safety/badjson/missing_key.
- Real Gemini API: **BLOCKED** (không có `GEMINI_API_KEY`).

## 3) Phase 8B — Sandbox alternatives (no Docker)
**Status: PARTIAL (research), dynamic execution BLOCKED**
- Đã đánh giá managed sandbox / external judge / remote worker / WASM / local compiler.
- Không chọn phương án unsafe; không chạy untrusted code trên server chính.
- Dynamic validation vẫn BLOCKED khi thiếu sandbox được chứng minh. Static validation vẫn dùng được.
- Báo cáo: `A2OJ_SANDBOX_ALTERNATIVES_RESEARCH.md`.

## 4) Phase 8C — DB migration test
**Status: PARTIAL**
- DB tạm SQLite: `tmp/qa-phase8-test.db` tạo bằng `prisma db push` => PASS.
- CRUD smoke Prisma Client trên DB tạm => PASS (`hiddenBefore:1, hiddenAfterCascade:0, readHasHidden:1`).
- `prisma migrate deploy` trên SQLite tạm với migration history Postgres-lock => FAIL `P3019` (provider mismatch) — expected.
- Postgres temp migration apply: **BLOCKED** (không có Postgres tạm). `prisma validate`/schema check đã PASS trước đó.
- Báo cáo: `A2OJ_DATABASE_MIGRATION_QA.md`.

## 5) Phase 8D — Lesson generator E2E
**Status: PARTIAL (code/static + local stub/provider path), BLOCKED for real Gemini & real sandbox**
- Generate path có thể dùng template (không cần AI key) và có LLM path qua Gemini (đã test stub).
- Validate/publish safety: hidden tests chỉ server-side; publish gate giữ FAILED/UNVERIFIED rules; no `gradeWithCompiler`/`runTimed`.
- Không chứng minh E2E browser/API live với Gemini thật + sandbox thật.

## 6) Phase 8E — Browser QA
**Status: BLOCKED**
- Không có screenshot thật/automation evidence. `artifacts/qa-phase8/` tạo nhưng trống.
- Báo cáo: `A2OJ_BROWSER_QA_REPORT.md`.

## 7) Phase 8F — Security review
**Status: PARTIAL**
- API key không hardcode, không NEXT_PUBLIC, không trả về response/log; `.env` không commit (`.gitignore .env*`).
- LLM output không trusted; Zod validation bắt buộc.
- Hidden tests không đưa vào prompt; chỉ lưu server-side.
- Rate limit/same-origin/auth giữ nguyên ở routes.
- Chưa pentest/browser XSS/runtime proof; chưa test Gemini thật với prompt injection payloads.

## 8) Regression / checks
- `npx tsc --noEmit` => **PASS** (sau Phase 8 changes).
- `npx prisma generate --schema prisma/schema.prisma` => **PASS** (trước đó trong phiên).
- `node scripts/prepare-postgres-schema.mjs --check` => **PASS**.
- Repo-wide lint vẫn **FAIL (pre-existing)**; scoped lint module mới đã PASS ở Phase 6.

## 9) Files changed in Phase 8
- `src/lib/lesson/provider.ts` (Gemini integration + fix guidedNotes undefined + safe error mapping)
- `src/lib/lesson/generator.ts` (config message)
- `src/lib/lesson/service.ts` (config message)
- `.env.example` (Gemini env docs)
- Reports: `A2OJ_GEMINI_INTEGRATION_REPORT.md`, `A2OJ_SANDBOX_ALTERNATIVES_RESEARCH.md`, `A2OJ_DATABASE_MIGRATION_QA.md`, `A2OJ_BROWSER_QA_REPORT.md`, `A2OJ_PHASE8_FINAL_REPORT.md`

## 10) Blockers còn lại
1. Không có `GEMINI_API_KEY` thật => không thể PASS real Gemini generation.
2. Không có sandbox an toàn (và Docker bị cấm) => dynamic validation BLOCKED.
3. Không có PostgreSQL tạm => migration apply trên Postgres BLOCKED.
4. Browser QA/screenshots 8 viewport BLOCKED.
5. Repo-wide lint pre-existing FAIL.

## 11) Final acceptance
- **READY FOR STAGING: NO**
- **PRODUCTION READY: NO**
- Lý do: thiếu real Gemini verification, thiếu sandbox dynamic verification, thiếu Postgres migration run, thiếu browser QA evidence.

**Không** đánh đồng static validation với dynamic validation; không đánh đồng stub integration với Gemini production PASS.
