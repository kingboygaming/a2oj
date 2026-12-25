# A2OJ Product Audit

Ngày: 2026-12-24
Branch: `main...origin/main` (dirty). Không reset/checkout/commit/push.

## Phạm vi kiểm tra (code thực tế)
- Problem authoring: `src/app/problems/new/page.tsx`, `src/app/problems/[slug]/edit/page.tsx`, `src/components/ContributeForm.tsx`, `src/app/api/problems/route.ts`, `src/app/api/problems/[id]/route.ts`, `src/app/admin/problems/page.tsx`.
- Seasonal: `src/lib/seasonal/*`, `src/components/SeasonalExperience.tsx`, `src/components/SeasonalControl.tsx`, `src/components/SeasonalBadge.tsx`, `src/components/AdminSeasonalManager.tsx`, `src/app/api/seasonal/route.ts`, `src/app/api/admin/seasonal/*`, `src/app/seasonal.css`, `src/app/layout.tsx`.
- Dữ liệu: `prisma/schema.prisma` (Problem/TestCase/SeasonalEvent/LessonDraft).

## 1) Quick Problem Publishing — trạng thái ban đầu
**Đã có (VERIFIED bằng code):**
- Tạo bài nhanh tại `/problems/new` (`ContributeForm`): slug, tiêu đề, statement Markdown+KaTeX, độ khó, tags, time/memory limit, judge type (STANDARD/HEURISTIC/INTERACTIVE), scoring mode (ICPC/VNOI), IO mode STDIO/FILE, PDF đề bài, test cases (sample/hidden), điểm test, import ZIP test cases, gacha reward/card config, achievement heuristic config.
- Lưu nháp/chờ duyệt: POST `/api/problems` đặt `published: canPublish(role)` (teacher/admin publish ngay, student chờ duyệt). Có danh sách “bài đóng góp đang chờ duyệt” và link chỉnh sửa.
- Chỉnh sửa: `/problems/[slug]/edit` + PATCH `/api/problems/[id]` (owner khi chưa publish hoặc admin). PATCH cập nhật test cases trong transaction.
- Quản trị: `/admin/problems` liệt kê, sửa, đổi scoring mode.
- Bảo vệ hidden tests: trang chi tiết chỉ query sample tests; API GET problem chỉ trả full test cho staff/author, người khác nhận input/output rỗng + `hidden:true`.
- Tương thích judge hiện tại: schema/API dùng cùng cấu trúc Problem/TestCase/judgeType/scoringMode/ioMode đang được judge/submission dùng.

**Khoảng trống/UX:**
- Không có trường riêng cho Input/Output/Constraints/Sample Explanation (đang nằm trong statement Markdown) — không phá schema.
- Chưa có preview Markdown ngay trong form (đã bổ sung ở phase này).
- Không có import structured bundle ngoài ZIP testcases/PDF statement.
- Validation đang có nhưng chưa có checklist xuất bản đầy đủ theo mục.

## 2) Seasonal Experience — trạng thái ban đầu
**Đã có (VERIFIED bằng code):**
- Engine config-driven: `src/lib/seasonal/types.ts`, `registry.ts`, `calendar.ts`, `resolver.ts`, `preferences.ts`.
- Rule hỗ trợ `FIXED_SOLAR`, `LUNAR_TET` (bảng ngày 2024–2033, không dùng Intl Chinese calendar), `DATE_RANGE`.
- API public `/api/seasonal` và admin CRUD `/api/admin/seasonal`.
- UI: `SeasonalExperience` đặt `data-seasonal` trên `<html>`, có banner/badge/control, preview, auto/off, localStorage key `a2oj:seasonal`, tôn trọng reduced-motion/lớp shield cho code/editor.
- Theme có sẵn trước phase này: Noel, Valentine, Tết Nguyên Đán.

**Khoảng trống so yêu cầu:**
- Thiếu các sự kiện: Tết Dương lịch (31/12–01/01), 8/3, 1/4, 1/5, Quốc khánh 2/9, Halloween; cần mở rộng catalog.
- Chưa có cơ chế bật/tắt built-in trực tiếp trong UI admin (admin chỉ CRUD sự kiện DB). Merge logic đã hỗ trợ override theo `eventId`.

## 3) Rủi ro đã xác định
- Không được đụng judge/submission pipeline đang chạy contest thực tế.
- Mở rộng seasonal phải không làm đổi default theme khi không có event / khi user chọn Tắt.
- Không có browser QA thực tế trong phase này (môi trường/agent limits) => chỉ verified bằng code + typecheck.
