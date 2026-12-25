# A2OJ Existing Capabilities — Phase 0

Danh mục năng lực **đã có thật** có thể tái sử dụng cho hai module mới (không tính năng nào bị giả định). Mọi mục đều kèm bằng chứng `path:line`.

## A. Năng lực tái sử dụng trực tiếp

| Năng lực | Tài sản hiện có | Cách dùng cho Module A / B |
|---|---|---|
| Theme mode & localStorage store | `src/lib/background-theme.ts:1-160` (`THEME_MODES`, `loadBgConfig`, `saveBgConfig`, `subscribeToBgConfig`, `getServerBgConfigSnapshot`); `src/components/BackgroundRenderer.tsx:60-146` | A: mô hình preference client-side + event bus cho `aoj:seasonal`; giữ nguyên light/dark/lgbt |
| CSS cascade có lớp mở rộng | `src/app/layout.tsx:6-10`; `restoration.css:10-149` (token authority); `integration.css:85-125` (motion tokens) | A: thêm `src/app/seasonal.css` làm lớp cuối, chỉ tác động dưới `[data-seasonal]` |
| Settings dropdown & navigation | `src/components/SettingsDropdown.tsx:10-121`, `BackgroundPicker.tsx`, `ThemeToggle.tsx`, `LedToggle.tsx`, `SoundToggle.tsx`, `PrimaryNav.tsx:58`, `SectionRail.tsx:28-60`, `SectionContext.tsx` | A: thêm điều khiển Seasonal vào `SettingsDropdown`; B: thêm mục `/lessons` vào `SectionRail` + `SectionContext` |
| Auth & role | `src/lib/auth.ts:7-149` (`getCurrentUser`, `canPublish`, `SESSION_SECRET`, `sessionVersion`) | B: yêu cầu đăng nhập để tạo nháp; `TEACHER`/`ADMIN` để xuất bản |
| Problem + TestCase + hidden protection | `prisma/schema.prisma:212-264`; `src/app/api/problems/[id]/route.ts:73-87`; `src/app/api/problems/route.ts:48-169` | B: đích xuất bản thật; kế thừa cơ chế ẩn hidden test |
| Deterministic test input generator | `src/lib/test-generator.ts:84-386` (`testGeneratorSchema`, `generateTestInputs`, `random|edge|mixed`) | B: fallback tạo input có cấu trúc khi không có LLM; gắn nhãn `TEMPLATE`, không giả AI |
| Reference solution execution (cloud) | `src/lib/judge.ts:1166-1213` (`runReferenceCodeOnCloud`, `runReferenceCodeWithFallback(..., false)`) | B: sinh/kiểm chứng output trên Wandbox/Judge0 (tách server chính) khi cấu hình cloud |
| Isolated Docker/HMAC runner | `src/lib/ide-runner.ts:45-311` (`runCodeOnSamples`, `runCodeInDocker`); `docker/ide-runner/{Dockerfile,server.py,runner.py}` | B: sandbox ưu tiên để kiểm chứng sample + hidden test (tối đa 20 test/đợt, timeout 1–3s, `--network=none`, RAM/CPU/pids capped) |
| Same-origin + rate-limit pattern | `src/app/api/ide/run/route.ts:18-49`, `src/app/api/problems/[id]/generate-tests/route.ts:16-69`; `src/lib/rate-limit.ts:33-80` | B: áp dụng cho `/api/lessons/*` |
| Output comparison | `src/lib/judge.ts:33-61` (`normalize`, `compareOutput`) | B: so sánh output lời giải tham chiếu với sample/hidden expected |
| Prisma dual-schema + migrations | `prisma/schema.prisma`, `prisma/schema.postgresql.prisma`, `scripts/prepare-postgres-schema.mjs`, `prisma/migrations/` (23 migrations PostgreSQL) | B: thêm `LessonDraft` bằng migration additive cho cả SQLite & Postgres |
| UI components & tokens | `src/components/Markdown.tsx`, `CodeEditor.tsx`, `ui/` (`Skeleton.tsx`), `--ds-*` tokens, `integration.css` motion tokens | B: preview đề bài (Markdown/KaTeX), nhập lời giải (Monaco), hiển thị trạng thái |
| Browser QA harness | `ui-qa/audit.mjs`, `theme-check.mjs`, `motion-check.mjs`, `functional-regression.mjs`, `_axe.mjs`; `npx tsx` unit `.mts` suites | Phase 6: kiểm thử độc lập |

## B. Năng lực chưa tồn tại (phải xây mới)

| Khoảng trống | Bằng chứng | Hệ quả |
|---|---|---|
| Seasonal event registry / scheduler / lunar resolver | grep 0 kết quả trong `src/`, `prisma/` | Xây mới hoàn toàn dưới `src/lib/seasonal/` |
| Seasonal theme CSS & decorations | Không có file/asset seasonal | Xây `src/app/seasonal.css` + `src/components/SeasonalExperience.tsx` |
| Trạng thái seasonal preference | `User` không có cột; `a2oj:bg` chỉ lưu theme/background | Lưu riêng `a2oj:seasonal` trên client; **không cần DB migration** cho Module A |
| LLM provider / API key | Không dependency AI, không biến AI trong `.env.example` | Xây provider abstraction + cấu hình an toàn; trạng thái `NOT_CONFIGURED` khi thiếu key |
| Lesson schema & draft/publish workflow | Chỉ có `RoadmapStage.content` tĩnh | Xây `LessonDraft` model + API + UI |
| Validation status & test-quality checks | Chưa có pipeline kiểm chứng bài do máy sinh | Xây validator: schema, dedup, constraints, sandbox execution (khi có), trạng thái trung thực |
| Test runner tích hợp sẵn trong `package.json` | `package.json:5-16` không có `test` | Dùng `npx tsx` cho unit test mới + `npm run lint` + `npx tsc --noEmit` + `npm run build` |

## C. Điểm cần tránh (Anti-pattern hiện có)

1. `src/lib/judge.ts:114-222` (`runTimed`) chạy `spawn` **không sandbox** trên server chính → **cấm** dùng cho code do AI/template sinh ra trong Lesson Generator.
2. `Problem.memoryLimitMb` chỉ lưu/trình bày, **không áp dụng** cho judge backend (`src/lib/judge.ts`) → Lesson Generator phải ghi rõ giới hạn bộ nhớ là cấu hình khai báo, không được chứng minh qua runner Docker (runner áp 768m cố định).
3. `A2OJ_DESIGN_SYSTEM.md:6` nói `record.css` tải cuối → đã lỗi thời; thực tế `restoration.css` + `integration.css` tải sau.
4. `BackgroundRenderer.tsx:13-58` matrix canvas không kiểm tra `prefers-reduced-motion` → không lặp lại lỗi này ở seasonal motion.
5. `src/lib/rate-limit.ts` là per-instance → không coi là quota toàn cục trên Vercel; phải ghi rõ trong security review.
