# A2OJ Seasonal Experience

## Kết luận
**Đã có engine nền tảng; phase này mở rộng catalog sự kiện và theme.**

## Thay đổi đã triển khai
- Mở rộng `ThemeId/MotionProfile` và catalog: `src/lib/seasonal/types.ts`, `src/lib/seasonal/theme-catalog.ts`.
- Mở rộng built-in events (config-driven): `src/lib/seasonal/registry.ts`.
- Cập nhật labels + render motif fallback cho theme mới: `src/components/SeasonalExperience.tsx`.
- Cập nhật admin labels: `src/components/AdminSeasonalManager.tsx`.
- Thêm CSS token/atmosphere cho theme mới: `src/app/seasonal.css`.
- Sửa export tương thích `rowToSeasonalEventConfig`: `src/lib/seasonal/registry.ts`, `src/lib/seasonal/index.ts` (được giữ tương thích).

## Sự kiện hỗ trợ sau phase này
- Giáng sinh (24–25/12, Asia/Ho_Chi_Minh) — priority 120.
- Tết Dương lịch (31/12–01/01) — priority 125.
- Valentine (14/02) — 110.
- Quốc tế Phụ nữ (08/03) — 100.
- Ngày Cá tháng Tư (01/04) — 90.
- Quốc tế Lao động (01/05) — 95.
- Quốc khánh Việt Nam (02/09) — 115.
- Halloween (31/10) — 105.
- Tết Nguyên Đán (âm lịch, bảng 2024–2033) — 130.

## Hành vi
- Auto detect theo ngày hiện tại + timezone event (resolver).
- Ưu tiên: priority desc, rồi duration, rồi eventId.
- User có thể Auto/Tắt/Preview (localStorage `a2oj:seasonal`).
- Admin có CRUD seasonal events qua API; merge override theo `eventId`.
- Không ảnh hưởng code/editor/Monaco/problem content (shield CSS).
- Tôn trọng reduced-motion/data-led.

## Kiểm thử
- `npx tsc --noEmit`: PASS.
- `npx prisma validate --schema prisma/schema.prisma`: PASS (chạy trước đó).
- Browser QA/visual screenshot các theme: **CHƯA CHẠY**.

## Giới hạn
- Tết âm lịch ngoài bảng 2024–2033: chưa resolve (cần cập nhật bảng).
- Built-in chưa có nút bật/tắt trực tiếp riêng; có thể override bằng admin event cùng eventId (API hỗ trợ merge). Cần UI nhỏ bổ sung.
- Chưa chụp screenshot minh chứng.
