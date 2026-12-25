# A2OJ Phase 9 Baseline

Ngày: 2026-12-24
Branch: `main...origin/main`
Người thực hiện: Fable (single orchestrator). `improve-agent` skill không tồn tại trong môi trường (`C:\Users\ASUS\.config\opencode\skills\improve-agent` = false; `D:\Skills\agent-improve` tồn tại nhưng là thư mục docs, không phải skill đã cài). Không có subagent QA độc lập.

## 1) Git / working tree
- `git status --short` cho thấy **44 dòng thay đổi/chưa commit** (dirty). Không reset/checkout/discard.
- Thay đổi gồm: Phase 4–8 implementation + docs + migration mới (`2026-12-24T0000_seasonal_lesson_generator`) + file Phase 8 mới. Có chỉnh sửa Phase 8 trong phiên trước: `.env.example`, `src/lib/lesson/provider.ts`, `src/lib/lesson/generator.ts`, `src/lib/lesson/service.ts`, báo cáo Phase 8.

## 2) Phase 8 reports đã đọc
- `A2OJ_PHASE8_FINAL_REPORT.md` — PARTIAL, NOT READY FOR STAGING / NOT PRODUCTION READY.
- `A2OJ_GEMINI_INTEGRATION_REPORT.md` — PARTIAL (stub PASS, real Gemini BLOCKED).
- `A2OJ_SANDBOX_ALTERNATIVES_RESEARCH.md` — PARTIAL, dynamic execution BLOCKED.
- `A2OJ_DATABASE_MIGRATION_QA.md` — PARTIAL (SQLite temp CRUD PASS, Postgres temp BLOCKED).
- `A2OJ_BROWSER_QA_REPORT.md` — BLOCKED.

## 3) Environment / config
- `GEMINI_API_KEY=False`, `A2OJ_AI_API_KEY=False`, `DATABASE_URL_SET=False`, `DIRECT_URL_SET=False` (shell env).
- Docker: không dùng/không cài/không chạy (theo ràng buộc + Phase 8).
- `.gitignore` chứa `.env*` (đã xác nhận Phase 8).
- `.env.example` đã có hướng dẫn `GEMINI_API_KEY` server-only.

## 4) Package/scripts/deps (đã kiểm tra)
- Scripts: `dev`, `build`, `lint` (`eslint`), có Prisma scripts qua prisma CLI; không có `test`/`typecheck` script riêng.
- Prisma: `prisma@6.19.0` (package.json), migration lock `postgresql`.
- Next.js 16.5.0 / React 19.3.0 / TypeScript 5.

## 5) Prisma/migration baseline
- Migration lock: `provider = "postgresql"`.
- Migrations hiện có: ... `2026-11-26T0000_civilization_foundation`, `2026-12-24T0000_seasonal_lesson_generator`.
- Migration mới additive (SeasonalEvent, LessonDraft, LessonHiddenTest). SQL Postgres-specific.

## 6) Implementation đã có (xác nhận tồn tại)
- Seasonal: `src/lib/seasonal/*`, seasonal API/admin API/components/CSS/layout wiring.
- Lesson: `src/lib/lesson/{provider,generator,service,validator,schemas,types,templates}.ts`, `src/app/api/lessons/*`, pages/components.
- Gemini provider code đã có trong `provider.ts` (Phase 8).

## 7) Blockers mang từ Phase 8 (chưa giải quyết)
1. Không có `GEMINI_API_KEY` thật trong môi trường kiểm thử.
2. Không có sandbox thực thi code an toàn (không Docker).
3. Không có PostgreSQL temporary environment.
4. Không có browser QA/screenshots thực tế.
5. Security runtime chưa pentest đầy đủ.
6. Repo-wide lint còn lỗi pre-existing.

## 8) Quy tắc áp dụng Phase 9
- Không Docker. Không chạy untrusted code trên server chính. Không key/secret trong code/prompt/log. Không commit/push. Không migration/DB production. Không fake PASS. Không phát sinh chi phí.
