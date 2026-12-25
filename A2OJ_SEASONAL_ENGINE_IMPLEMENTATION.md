# A2OJ Seasonal Experience Engine — Implementation Report

Ngày: 2026-12-24

## 1. Mục tiêu đã triển khai
- Engine seasonal config-driven (không hardcode từng dịp trong logic resolver), hỗ trợ fixed solar / lunar table (Tết) / date range.
- 3 theme tích hợp sẵn: `noel`, `valentine`, `tet-nguyen-dan` (mỗi theme có token/decoration/motion profile riêng trong `seasonal.css`).
- Tự động theo lịch + user override (`auto/off/preview`) lưu localStorage; không dùng DB user preference.
- Admin có thể tạo/bật/tắt override sự kiện qua API/UI.

## 2. File quan trọng
- Logic/lib: `src/lib/seasonal/types.ts`, `calendar.ts`, `theme-catalog.ts`, `registry.ts`, `resolver.ts`, `preferences.ts`, `index.ts`.
- API: `src/app/api/seasonal/route.ts` (public), `src/app/api/admin/seasonal/route.ts`, `src/app/api/admin/seasonal/[id]/route.ts`.
- UI: `src/app/seasonal.css`, `src/components/SeasonalExperience.tsx`, `src/components/SeasonalBadge.tsx`, `src/components/SeasonalControl.tsx`, `src/components/AdminSeasonalManager.tsx`, `src/app/admin/seasonal/page.tsx`.
- Integration: `src/app/layout.tsx`, `src/components/Header.tsx`, `src/components/SettingsDropdown.tsx`, `src/components/SectionRail.tsx`, `src/components/SectionContext.tsx`, `src/components/MobileNav.tsx`, `src/app/admin/page.tsx`.

## 3. Hành vi kỹ thuật
- **Active resolution:** built-ins + admin DB overrides merge theo `eventId` (`GET /api/seasonal`); client tính trạng thái theo preference.
- **Priority/conflict:** `selectActiveEvent()` lọc enabled+active, sort `priority DESC` → window dài hơn → `eventId ASC`.
- **Tết Nguyên Đán:** dùng bảng ngày mùng 1 đã công bố 2024–2033 (bao gồm 2027-02-06). Năm ngoài bảng => không kích hoạt (không suy đoán).
- **Date rules:** `FIXED_SOLAR` (có xử lý khoảng năm), `LUNAR_TET` (eveOffsetDays/durationDays), `DATE_RANGE` (ISO start/end).
- **User control:** `a2oj:seasonal` localStorage + event `a2oj-seasonal-change`; modes `auto|off|preview`. `off` thắng.
- **DOM contract:** chỉ đặt/xóa `document.documentElement.dataset.seasonal`; không đụng `data-theme`, `data-led`, `a2oj:bg`, `body.style.background`.
- **Safety/UX guard:** CSS chỉ dưới `[data-seasonal]`; reduced-motion tắt animation; `data-led="off"` tắt motion; shield cho `.problem-md/.code-workspace/pre/.ds-mono/.monaco-editor`; layer `pointer-events:none`, z-index thấp.
- **Admin guard:** admin API yêu cầu ADMIN role, Zod validation, slug regex, theme allowlist, timezone IANA check, start<end, no arbitrary CSS/JS.

## 4. Cấu hình
- Không cần env mới bắt buộc cho seasonal.
- DB table `SeasonalEvent` nằm trong migration additive `prisma/migrations/2026-12-24T0000_seasonal_lesson_generator/migration.sql` (chưa áp dụng).
- Không cần cài package mới.

## 5. Cách dùng
- Người dùng: mở Settings → “Trải nghiệm mùa lễ” → Auto/Tắt/Xem trước.
- Admin: `/admin/seasonal` để tạo DATE_RANGE event, bật/tắt, xem trước.
- Dev kiểm tra lịch: `GET /api/seasonal`.

## 6. Hạn chế đã biết
- Chưa QA browser/responsive thực tế.
- Chưa có unit tests tự động cho calendar/resolver edge cases.
- Một số message/UI text có thể cần polish thêm sau QA mắt người dùng (UTF-8 file-level đã pass scan).
