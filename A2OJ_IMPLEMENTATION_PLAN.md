# A2OJ Implementation Plan — Checkpoint Phase 3

Ngày: 2026-12-24 · Agent Manager: điều phối + tích hợp · File ownership phân tách rõ để tránh xung đột.

## 1. Checkpoint kiến trúc (đã kiểm tra chéo)

| Kiểm tra | Kết quả |
|---|---|
| Frontend ↔ Backend: seasonal pref lưu đâu? | Client `localStorage` (`a2oj:seasonal`), **không** đụng `User`/`a2oj:bg`; DB `SeasonalEvent` chỉ cho admin config |
| CSS cascade vs design system | `seasonal.css` tải sau `integration.css`; chỉ override dưới `[data-seasonal]`; không đụng `--ds-*` lõi |
| Seasonal vs protected surfaces | Overlay cố định `z-index:-1` (< header/dropdown `200`, skip link `300`), `pointer-events:none`, opaque shield trên `.problem-md`/Monaco/`<pre>`, suppress trên 3D fullscreen, reduced-motion |
| Lesson schema vs Prisma | Map trực tiếp `Difficulty`, `Language`, `Problem`, `TestCase`; dùng `String` thay `Json` (SQLite) |
| Hidden test vs public API | Bảng `LessonHiddenTest` riêng + tận dụng `isSample` filter của `/api/problems/[id]` |
| AI vs sandbox honesty | `NOT_CONFIGURED`/`UNVERIFIED` rõ ràng; template fallback có nhãn; **không** chạy code ngoài Docker/cloud |
| Migration vs rollback | Additive-only, 2 schema đồng bộ, rollback = drop 3 bảng mới |

**Không có xung đột kiến trúc chưa giải quyết.** Các quyết định Tier 1–2 (trong phạm vi được giao) đã chốt; không thay đổi framework, không thêm dependency, không thu phí.

## 2. Phân công quyền sở hữu file (Single-owner)

| Gói | Vai trò | File ownership (duy nhất) | BlockedBy |
|---|---|---|---|
| W1 | Backend Architect | `src/lib/seasonal/*`, `src/app/api/seasonal/route.ts`, `src/app/api/admin/seasonal/**` | — |
| W2 | Frontend Architect | `src/app/seasonal.css`, `src/components/SeasonalExperience.tsx`, `src/components/SeasonalControl.tsx`, `src/components/SeasonalBadge.tsx` | W1 (types/registry) |
| W3 | Backend Architect | `prisma/schema.prisma`, `prisma/schema.postgresql.prisma`, `prisma/migrations/2026-12-24T0000_*`, `src/lib/lesson/*`, `src/app/api/lessons/**` | — |
| W4 | Frontend Architect | `src/app/lessons/**`, `src/components/lesson/*` | W3 (API contract) |
| W5 | Agent Manager (tích hợp) | `src/app/layout.tsx`, `src/components/SettingsDropdown.tsx`, `src/components/SectionRail.tsx`, `src/components/SectionContext.tsx` | W2, W4 |
| W6 | QA / Independent Auditor | `A2OJ_QA_REPORT.md`, scripts kiểm thử mới dưới `scripts/qa-seasonal-lesson/*` | W1–W5 |

**Không hai agent chỉnh cùng file.** QA không sửa production code.

## 3. Thứ tự triển khai & Checkpoint nội bộ

1. **CP-1 Seasonal core (W1 → W2 → W5 partial)**: registry/calendar/resolver/preferences → CSS + component → tích hợp layout & settings → `tsc --noEmit` + `lint` + unit test resolver/calendar.
2. **CP-2 Lesson backend (W3)**: migration + Prisma generate + schema/validator/provider/template/generator/API → unit test schema, dedup, status semantics, hidden-test sanitization.
3. **CP-3 Lesson UI (W4 → W5)**: `/lessons`, `/lessons/generate`, `/lessons/[id]` → đăng ký nav → build.
4. **CP-4 Integration & Independent QA (W6)**: build, typecheck, lint, unit tests, browser smoke/responsive/console, regression trên problemset/submit/admin; ghi PASS/FAIL/PARTIAL/BLOCKED kèm bằng chứng.
5. **CP-5 Final reports**: 5 file báo cáo Phase 7.

## 4. Tiêu chí dừng & Blocker dự kiến

- Dừng để báo cáo nếu: build/typecheck lỗi không tự khắc phục sau 3 lần tiếp cận khác nhau; migration phát hiện dữ liệu hiện có bị ảnh hưởng; sandbox/AI bắt buộc để hoàn thành phần được yêu cầu (thực tế: thiết kế đã có fallback trung thực → **không block**).
- Blocker môi trường đã biết: `docker` CLI không có trên máy dev, `JUDGE_MODE=mock`, không có `A2OJ_AI_API_KEY` → validation động & LLM chưa chạy được live; ghi rõ `BLOCKED (cấu hình)` trong QA, **không giả lập PASS**.
