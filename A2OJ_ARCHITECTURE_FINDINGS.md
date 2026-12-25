# A2OJ Architecture Findings — Phase 0

Ngày kiểm toán: 2026-12-24 · Mọi nhận định kèm `path:line` đã đối chiếu trực tiếp.

## 1. Kiến trúc hiện tại (Verified Facts)

### 1.1 Request → UI → Data
```
Browser (localStorage: a2oj:bg, a2oj:sound:*, a2oj:editor:*)
  └─ RootLayout (src/app/layout.tsx)
       ├─ CSS cascade: globals → ui-system → record → restoration → integration
       ├─ <BackgroundRenderer/>  (client, sets data-theme / data-led / body.style.background)
       ├─ <Header/> (server: getCurrentUser, live contest, rank, achievements)
       ├─ <main> → page.tsx (server data via prisma) → client components
       └─ <SiteFooter/>
API: src/app/api/**/route.ts  (zod parse → getCurrentUser → prisma → NextResponse.json)
DB : Prisma 6.19 → SQLite (dev) / PostgreSQL (prod)
```

### 1.2 Điểm then chốt cho Module A (Seasonal)
1. **CSS cascade conflicts**: 5 stylesheet xếp chồng; `restoration.css:10-149` là token authority thực tế, ghi đè `record.css`. `A2OJ_DESIGN_SYSTEM.md:6` đã lỗi thời. Giải pháp: thêm `src/app/seasonal.css` **sau** `integration.css` và chỉ định nghĩa token seasonal dưới selector `:root[data-seasonal="<id>"]` (specificity cao hơn `:root`), không sửa 5 file cũ.
2. **Inline background override**: `BackgroundRenderer.tsx:71-74` gán `document.body.style.background` cho preset gradient/solid. Lớp khí quyển seasonal phải là phần tử `position:fixed; z-index:-1` riêng (giống image/grid overlay tại `BackgroundRenderer.tsx:112-143`), không dựa vào `body.style.background`.
3. **Preference store là client-only**: `background-theme.ts:38-160` dùng `localStorage` + event `a2oj-bg-change` + `useSyncExternalStore`. Seasonal preference nên đi theo mô hình này (`a2oj:seasonal`, event `a2oj-seasonal-change`) để **không cần migration DB cho user preference**, đồng bộ đa tab qua `storage` event, và không gây hydration mismatch (server snapshot = `auto`).
4. **Hydration & Next 16**: `<html>` không có `data-theme` từ server; `BackgroundRenderer` áp client-side trong `useEffect`. Tránh gọi `Date.now()`/`new Date()` trong render dùng chung để không vi phạm `next-prerender-current-time` (`node_modules/next/dist/docs/messages/next-prerender-current-time.md`). Ngày/phút kiểm tra sự kiện tính trong client effect + API server-side khi cần.
5. **Protected surfaces**: `.problem-md` (`globals.css:1555-1600`), `.code-workspace`, Monaco (`CodeEditor.tsx:190-280`), `<pre>` sample/submission, 3D world fullscreen (`globals.css:1625-1656`). Decoration chỉ đặt dưới dạng lớp nền `pointer-events:none; aria-hidden` và tự tắt khi phần tử có `[data-seasonal-suppress]` hoặc trong môi trường editor/problem/3D fullscreen.
6. **Reduced motion & LED**: đã có global `@media (prefers-reduced-motion: reduce)` nhưng matrix canvas chưa tôn trọng. Seasonal motion phải dùng CSS transform/opacity, tự tắt với reduced-motion và `data-led="off"`; **không âm thanh tự động**.
6b. **Z-index thực tế sau cascade** (đã đối chiếu `restoration.css:363`, `integration.css:129`): `.site-header` = `200`, `.a2-bg-menu` = `200 !important`, `.ds-skip-link` = `300`; decoration layer seasonal = `-1` → không che header, dropdown hay skip link. (`ui-system.css:174-231` ghi `110` đã bị `restoration.css` ghi đè.)
7. **Định hướng thiết kế**: `A2OJ_CREATIVE_DIRECTION.md:141-162` ủng hộ một "cuốn sổ" thống nhất, phản đối per-section theme → seasonal là **một lớp biểu cảm toàn cục** cộng thêm vào shell, không thay đổi bản sắc lõi.

### 1.3 Điểm then chốt cho Module B (Instant Lesson Generator)
1. **Không có AI/LLM hiện hữu**: không dependency AI, không biến môi trường AI, không endpoint generation bằng LLM. Chỉ có `src/lib/test-generator.ts` (deterministic input generator theo schema zod) và `runReferenceCodeWithFallback` (`judge.ts:1186`) để sinh output từ reference solution.
2. **Tái sử dụng được ngay**:
   - `Problem` + `TestCase(isSample)` (`prisma/schema.prisma:212-264`) là đích xuất bản tự nhiên: sample/hidden tách biệt, điểm, giới hạn, độ khó, tags có sẵn.
   - `src/app/api/problems/[id]/route.ts:73-78` đã che giấu input/output hidden test cho user thường → công cụ mới kế thừa cơ chế này thay vì tự làm lại.
   - `enum Difficulty`, `enum Language`, `enum Verdict` (`prisma/schema.prisma:19-39`) trùng khớp schema bài học đề xuất.
   - `canPublish(role)` (`src/lib/auth.ts:143-145`) phân quyền xuất bản `TEACHER`/`ADMIN`; có thể cho `STUDENT` tạo nháp nhưng chỉ staff xuất bản (quy tắc an toàn nội dung).
3. **Sandbox thực sự đã tồn tại**:
   - `src/lib/ide-runner.ts:153-180` (`runCodeInDocker`, `runCodeOnSamples`) → remote runner HMAC hoặc local Docker với `--network=none`, `--memory=768m`, `--cpus=1`, `--pids-limit=64`, `--read-only`, `--cap-drop=ALL`, `--security-opt=no-new-privileges:true`, `--user=65534:65534`, timeout 1–3000ms, output 2MB.
   - `docker/ide-runner/server.py:38-73,157-239` xác thực timestamp ±60s, nonce chống replay, HMAC-SHA256, max body 2MB, max 3 run đồng thời.
   - `src/lib/judge.ts:1186-1213` `runReferenceCodeWithFallback(..., preferLocal=false)` → cloud Judge0/Wandbox (tách biệt khỏi server chính).
   - **Ngược lại**: `gradeWithCompiler` trong `judge.ts` biên dịch/chạy bằng `spawn` cục bộ trên server (`judge.ts:114-222`) → **KHÔNG ĐƯỢC DÙNG** để kiểm chứng code do LLM sinh ra.
4. **Bảo mật API mẫu**: `src/app/api/ide/run/route.ts:22-49` và `src/app/api/problems/[id]/generate-tests/route.ts:24-69` thiết lập chuẩn: kiểm tra `origin` == `host`, `getCurrentUser()`, rate limit per-user, giới hạn kích thước body/time limit, `runtime = "nodejs"`, `maxDuration = 60`.
5. **Config & migration**: Prisma có 2 schema (`prisma/schema.prisma` SQLite, `prisma/schema.postgresql.prisma` sinh tự động) và 2 thư mục migration (`prisma/migrations`, `prisma/migrations-postgresql`). Mọi thay đổi schema phải cập nhật cả hai + migration khả đảo ngược (chỉ thêm bảng/cột nullable, không xóa/sửa cột cũ).
6. **Điều hướng**: `A2OJ_DESIGN_SYSTEM.md:284-290` yêu cầu route mới phải thêm vào `SectionRail` và `SectionContext`.

## 2. Rủi ro & Xung đột đã xác định

| ID | Rủi ro / Xung đột | Phương án xử lý |
|---|---|---|
| R-01 | 5 lớp CSS chồng chéo; docs lỗi thời về lớp cuối | Thêm `seasonal.css` cuối cascade; chỉ override dưới `[data-seasonal]`; cập nhật docs |
| R-02 | `body.style.background` inline từ BackgroundRenderer | Seasonal atmosphere là overlay fixed `z-index:-1` riêng, không ghi đè inline style |
| R-03 | Trang trí mùa lễ che mờ code/đề bài | Overlay `pointer-events:none`, opacity thấp, loại trừ `[data-seasonal-suppress]` & Monaco/problem/3D |
| R-04 | `prefers-reduced-motion` chưa bao phủ matrix canvas | Tắt seasonal motion hoàn toàn khi reduced-motion; không bắt buộc sửa matrix (ngoài phạm vi, ghi nhận debt) |
| R-05 | Không có API key / dịch vụ AI | Provider abstraction + trạng thái `NOT_CONFIGURED` rõ ràng; template fallback có nhãn `TEMPLATE`, **không bao giờ giả lập AI/Verified** |
| R-06 | Thực thi code LLM sinh ra trên server chính | Chỉ chạy qua `ENABLE_IDE_DOCKER_RUN` hoặc cloud judge; mặc định `UNVERIFIED`; không bao giờ gọi `gradeWithCompiler` cho nội dung sinh ra |
| R-07 | Lộ hidden test cases | Lưu hidden tests phía server; GET draft chỉ trả sample + số lượng; publish tận dụng filter `isSample` của `/api/problems/[id]` |
| R-08 | Migration SQLite/Postgres lệch nhau | Sinh lại `schema.postgresql.prisma` bằng script có sẵn; migration additive, có hướng rollback rõ ràng |

## 3. Quy ước lập trình cần tuân thủ

- Route Handler Next 16: `params` là `Promise`, dùng `RouteContext<'/path/[id]'>` hoặc `{ params }: { params: Promise<{ id: string }> }` (`node_modules/next/dist/docs/app/api-reference/file-conventions/route.md:80-115`); `runtime = "nodejs"`.
- Zod v4 cho mọi input API; thông báo lỗi tiếng Việt; `NextResponse.json`.
- Không đưa secret vào `NEXT_PUBLIC_*`; mọi khóa AI chỉ đọc trên server (`process.env`).
- Không commit/push khi chưa được yêu cầu; không xóa file người dùng; `tmp/` đang untracked và phải giữ nguyên.
