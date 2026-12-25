# A2OJ Instant Lesson Generator — Implementation Report

Ngày: 2026-12-24

## 1. Mục tiêu đã triển khai
- Luồng tạo lesson draft từ prompt ngắn (Quick/Guided), preview/edit/regenerate section, validate, lưu nháp, publish.
- Hỗ trợ 2 nguồn sinh: `LLM` (chỉ khi có env key) và `TEMPLATE` fallback deterministic (có sẵn).
- Trạng thái validation trung thực: `UNVERIFIED | FAILED | SAMPLE_VERIFIED | VERIFIED`.
- Hidden tests tách riêng server-side; publish tạo `Problem + TestCase` thật.

## 2. File quan trọng
- Prisma: `prisma/schema.prisma`, `prisma/schema.postgresql.prisma`, migration `prisma/migrations/2026-12-24T0000_seasonal_lesson_generator/migration.sql` (models `SeasonalEvent`, `LessonDraft`, `LessonHiddenTest`).
- Lib: `src/lib/lesson/types.ts`, `schemas.ts`, `templates.ts`, `provider.ts`, `validator.ts`, `generator.ts`, `service.ts`.
- API: `src/app/api/lessons/config/route.ts`, `route.ts`, `generate/route.ts`, `[id]/route.ts`, `[id]/hidden/route.ts`, `[id]/validate/route.ts`, `[id]/regenerate/route.ts`, `[id]/publish/route.ts`.
- UI: `src/app/lessons/page.tsx`, `src/app/lessons/generate/page.tsx`, `src/app/lessons/[id]/page.tsx`, `src/components/lesson/{LessonGeneratorShell,LessonEditorShell,LessonWorkspace,GenerateForm,LessonPreview,ValidationReport,SectionLedger,PublishBar,HistoryPanel,ModeTabs,types}.tsx`.

## 3. API / data contract
- `GET /api/lessons/config`: trả `aiConfigured/sandboxConfigured/sandboxMode/fallbackAvailable/message` (không lộ secret).
- `POST /api/lessons/generate`: tạo draft + sample/hidden; source `llm|template|auto`; `llm` thiếu key => 503 `NOT_CONFIGURED`; auto fallback TEMPLATE.
- `GET /api/lessons`: list draft của user/staff, có `hiddenTestCount` nhưng không có hidden content.
- `GET /api/lessons/[id]`: trả content/sampleTests/hiddenTestCount/report; không trả hidden inputs/outputs.
- `GET /api/lessons/[id]/hidden`: chỉ owner hoặc TEACHER/ADMIN.
- `PATCH /api/lessons/[id]`: chỉnh sửa, reset validation về UNVERIFIED.
- `POST /api/lessons/[id]/regenerate`: regenerate section.
- `POST /api/lessons/[id]/validate`: chạy validator static (+ dynamic chỉ khi sandbox cấu hình).
- `POST /api/lessons/[id]/publish`: ADMIN/TEACHER publish; FAILED bị chặn; non-VERIFIED chỉ ADMIN với `confirmUnverified` + `overrideReason`.

## 4. Validation / sandbox
- Static: Zod schema, required fields, dedup normalized inputs, input/output <=24KB, <=20 hidden, constraints.
- Dynamic: chỉ khi sandbox cấu hình. Docker mode dùng `runCodeOnSamples`; cloud mode dùng `runReferenceCodeWithFallback(..., false)`. **Không dùng** `gradeWithCompiler`/`runTimed`.
- Không có sandbox => status `UNVERIFIED` với reason `SANDBOX_NOT_CONFIGURED`.

## 5. Publish
- Transaction tạo `Problem` + `TestCase` (sample `isSample:true`, hidden `isSample:false`) và cập nhật draft `PUBLISHED/problemId`.
- Slug sinh/validate, check trùng.

## 6. Cấu hình env (server-only)
- AI (tùy chọn): `A2OJ_AI_API_KEY`, `A2OJ_AI_BASE_URL` (default OpenAI-compatible), `A2OJ_AI_MODEL` (default `gpt-4o-mini`).
- Sandbox: `ENABLE_IDE_DOCKER_RUN=true` hoặc `IDE_RUNNER_URL`+`IDE_RUNNER_SECRET` (runner hiện có), hoặc cloud judge (`JUDGE_MODE=cloud|judge0|wandbox` / Vercel).
- Không thêm dependency trả phí; không gọi LLM khi chưa có key.

## 7. Hạn chế đã biết
- Migration chưa áp lên DB thật.
- Chưa test E2E browser; UI đã build/typecheck pass.
- Dynamic validation/LLM generation thực tế BLOCKED bởi thiếu Docker/AI key trong môi trường hiện tại.
- Lesson quality phụ thuộc sandbox thật để đạt VERIFIED; không tự đánh dấu VERIFIED khi chưa chạy.
