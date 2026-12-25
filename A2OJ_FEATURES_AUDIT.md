# A2OJ Features Audit — Phase 0

Ngày kiểm toán: 2026-12-24 · Repository: `D:\a2clttoj` · Trạng thái: **Đã xác minh trực tiếp trên source** (Graphify engine không khả dụng; dùng đọc mã nguồn trực tiếp).

## 1. Tổng quan hệ thống hiện có

| Lớp | Công nghệ / Hiện trạng | Bằng chứng |
|---|---|---|
| Framework | Next.js **16.5.0** (App Router), React **19.3.0**, TypeScript strict, `@/*` → `./src/*` | `package.json:35,38`; `tsconfig.json:21-23` |
| Styling | Tailwind CSS 4 + 5 lớp CSS global tải theo thứ tự `globals.css` → `ui-system.css` → `record.css` → `restoration.css` → `integration.css` | `src/app/layout.tsx:6-10` |
| Cơ sở dữ liệu | Prisma **6.19.0**; dev SQLite `prisma/dev.db`, production Neon PostgreSQL (`schema.postgresql.prisma` sinh bởi `scripts/prepare-postgres-schema.mjs`) | `prisma/schema.prisma:5-11`; `package.json:11-15` |
| Xác thực | HMAC-SHA256 stateless cookie `oj_session` (`SESSION_SECRET`, `sessionVersion`), bcrypt mật khẩu, không có middleware; kiểm tra quyền tại từng route | `src/lib/auth.ts:7-56`; `src/app/api/auth/login/route.ts:6-33` |
| Vai trò | `STUDENT`, `TEACHER`, `ADMIN`; `canPublish` / `canManageContests` = `TEACHER` hoặc `ADMIN`; admin API yêu cầu `ADMIN` | `prisma/schema.prisma:13-17`; `src/lib/auth.ts:143-149` |
| Bài tập & Judge | `Problem`, `TestCase(isSample)`, `Submission`, `Verdict`, `Difficulty(EASY/MEDIUM/HARD)`, `Language(CPP/PYTHON)`; chấm local/Judge0-Wandbox/mock; hàng đợi QStash | `prisma/schema.prisma:19-39,212-264`; `src/lib/judge.ts`; `src/lib/submission-queue.ts` |
| Chạy code an toàn | `docker/ide-runner` (HMAC timestamp+nonce, `--network=none`, `--memory=768m`, `--cpus=1`, `--pids-limit=64`, `--read-only`, `--cap-drop=ALL`, user 65534) qua `ENABLE_IDE_DOCKER_RUN` hoặc `IDE_RUNNER_URL` + `IDE_RUNNER_SECRET` | `src/lib/ide-runner.ts:45-180`; `docker/ide-runner/server.py:14-20,157-239` |
| UI Shell | `Header`, `PrimaryNav`, `SectionRail`, `MobileNav`, `MobileTabBar`, `SiteFooter`, `BackgroundRenderer`, `SettingsDropdown`, `BackgroundPicker`, `ThemeToggle`, `LedToggle`, `SoundToggle` | `src/components/` (82 file `.tsx` cấp cao nhất) |
| Tùy chọn giao diện | **Chỉ localStorage** (`a2oj:bg`, `tinoj-theme`, `a2oj:sound:*`, `a2oj:editor:*`); không có cột theme/background trên `User`, không có bảng Config/Setting | `src/lib/background-theme.ts:38-42`; `prisma/schema.prisma:41-108` |
| Tài liệu thiết kế | `A2OJ_DESIGN_SYSTEM.md`, `A2OJ_CREATIVE_DIRECTION.md`, `A2OJ_PAGE_ARCHITECTURE.md`, `docs/architecture/*` | thư mục gốc & `docs/` |

## 2. Kiểm kê tính năng theo miền

### 2.1 Giao diện & chủ đề
- Ba chế độ nền `light | dark | lgbt` (`THEME_MODES` trong `src/lib/background-theme.ts:2`), 7 preset nền (`default`, `midnight`, `cyberpunk`, `neon`, `sunset`, `matrix`, `grid`), nền ảnh tùy chỉnh, độ trong suốt header, LED toggle, âm thanh toggle.
- Token thiết kế thực tế (`restoration.css:10-149` là token authority cuối cùng): dark `--ds-bg: #080f1c`, `--ds-accent: #3cc8f2`, `--ds-radius: 16px`, `--ds-header-h: 68px`, `--ds-display: var(--font-inter)`; light `--ds-bg: #f2f5fa`, `--ds-accent: #06708f`; lgbt `--ds-accent: #c084fc`. `record.css` (brass, 2px radius) **không còn là lớp cuối** dù `A2OJ_DESIGN_SYSTEM.md:6` còn ghi vậy — cần ghi rõ trong tài liệu để tránh xung đột.
- `BackgroundRenderer.tsx:68-84` đặt `document.body.style.background` inline cho preset gradient/solid, ghi đè CSS gradient của `restoration.css`; đồng thời đặt `data-theme`, `data-led`, `--header-bg-opacity`.
- `prefers-reduced-motion` đã có ở `globals.css:1037-1048,1295-1299,1529-1538`, `ui-system.css:1427-1441`, `record.css`, `restoration.css:2198-2220`, `integration.css:181-212`; **chưa** áp dụng cho animation matrix rain (`BackgroundRenderer.tsx:13-58`).
- Font `Inter` và `JetBrains_Mono` nạp qua `next/font/google` với子集 `latin` + `vietnamese` (`layout.tsx:12-22`).
- `A2OJ_CREATIVE_DIRECTION.md:141-162` xác lập định hướng "sổ đăng bộ" và **từ chối theme theo từng section**; ưu tiênLight/Dark/LGBT, không đụng LED/background/sound. Điều này định hướng Seasonal Engine phải là **một lớp chủ đề toàn cục duy nhất**, không tách biệt từng trang.

### 2.2 Sự kiện / lịch / ngày lễ
- **Chưa có bất kỳ tính năng seasonal/holiday/date-driven theme nào** (grep `seasonal|holiday|christmas|noel|valentine|tet|lunar|halloween|snow|festive` trong `src/` và `prisma/` → 0 kết quả).
- "Season" tại `src/app/page.tsx:125` chỉ là `now.getFullYear()` cho nhãn "Niên giám {year}"; "seasonal fixture list" / "seasonal ledger" trong tài liệu là ẩn dụ cho danh sách contest.
- Các hệ thống có mốc thời gian **không liên quan** đến chủ đề mùa lễ: `Contest(startAt,endAt)`, `GachaBanner(startsAt,endsAt)`, `WorldEvent`/`WorldJob`, `WorldRedeemCode`. Không tái sử dụng các bảng này cho seasonal theme.
- `README.md:234` ghi nhận "sự kiện mùa giải" chưa implement.

### 2.3 Bài tập, nộp bài & tạo test
- `Problem` (`prisma/schema.prisma:212-247`) có `slug`, `statement`, `timeLimitMs`, `memoryLimitMb`, `difficulty`, `published`, `contestOnly`, `judgeType`, `ioMode`, `authorId`; `TestCase` (`:255-264`) có `input`, `output`, `isSample`, `points`, `order`.
- Bảo vệ hidden test đã có tại `src/app/api/problems/[id]/route.ts:73-78`: chỉ trả input/output thật khi `isSample === true` hoặc người xem là staff/tác giả; ngược lại trả `{input:"", output:"", hidden:true}`.
- Tạo test tự động hiện tại là **deterministic, không phải AI**: `src/lib/test-generator.ts` (`testGeneratorSchema`, `generateTestInputs`, chế độ `random|edge|mixed`) sinh input từ đặc tả biến; `src/app/api/problems/[id]/generate-tests/route.ts:75-86` gọi `runReferenceCodeWithFallback` để sinh output từ lời giải tham chiếu, có giới hạn 3 req/phút/người, kiểm tra origin, content-length ≤500KB, output ≤24KB/test.
- Lộ trình học (`RoadmapStage.content`) là nội dung tĩnh do `scripts/seed-roadmap.ts` seed; **không có AI/LLM** trong `package.json`, `.env.example` hay mã nguồn (đã grep toàn `src/`, `scripts/`).

### 2.4 Quản trị
- 10 trang admin (`src/app/admin/`) và 22 route API admin; tất cả kiểm tra `getCurrentUser()?.role === "ADMIN"` → 403.
- Cấu hình quản trị lưu trực tiếp trong bảng domain (Prisma), **không có bảng settings chung**. Admin tạo/sửa `WorldEvent`, `GachaBanner`, `News`, `Problem`, v.v.
- `src/app/settings/` (đăng nhập bắt buộc) chỉ có profile, security, email, graphics (chất lượng 3D); không có trang theme/background.

## 3. Khu vực bị ảnh hưởng dự kiến

| Module | Tệp/Surface bị ảnh hưởng | Mức độ rủi ro |
|---|---|---|
| A — Seasonal | `src/app/layout.tsx`, CSS mới `src/app/seasonal.css` (sau `integration.css`), `src/components/BackgroundRenderer.tsx` (tương tác lớp nền), `SettingsDropdown.tsx` (điểm bật/tắt & xem trước), `Header.tsx` (nhãn sự kiện nhẹ) | Thấp nếu chỉ thêm lớp mới, không sửa token lõi |
| A — Bảo vệ | `.problem-md`, `.code-workspace`, Monaco (`CodeEditor.tsx`), `<pre>` sample/submission, 3D world fullscreen, Chess | **Cao** nếu decoration phủ lên nội dung → phải tắt trên các surface này |
| B — Lesson Generator | Prisma schema + migration SQLite/Postgres, API mới `/api/lessons/*`, UI mới `/lessons/*`, `SectionRail.tsx` + `SectionContext.tsx` (điều hướng theo `A2OJ_DESIGN_SYSTEM.md:284-290`), liên kết publish sang `Problem`/`TestCase` | Trung bình; không đổi API/table cũ |
| B — Bảo mật | `src/lib/ide-runner.ts`, `src/lib/judge.ts` (tái sử dụng sandbox có sẵn), `src/lib/auth.ts` | **Cao** nếu chạy code sinh ra ngoài sandbox |

## 4. Phương pháp kiểm toán & hạn chế

- Đã chạy 3 tác nhân `explorer` độc lập song song (theme/UI, backend/judge, auth/AI/docs) + đọc trực tiếp các tệp trọng yếu; mọi kết luận đều có `path:line`.
- `improve-agent` **không tồn tại** trong `~/.config/opencode/skills`, `~/.agents/skills` hay `D:\Skills`; `D:\Skills\agent-improve` chỉ chứa tài liệu nghiên cứu kiến trúc agent, không phải skill thực thi. Vai trò điều phối dùng `fable` + các subagent thực của OpenCode.
- Subagent mặc định `openai/gpt-6-luna` không khả dụng → các subagent chạy với `opencode/big-pickle` (model duy nhất khớp session hiện tại).
- Graphify probe (`D:\Skills\graphify-shared\scripts\graphify_probe.py`) trả `graph_exists: false`, `engine: null` → fallback đọc source trực tiếp.
- Không đọc/ghi giá trị bí mật từ `.env`; chỉ liệt kê tên biến từ `.env.example`.
