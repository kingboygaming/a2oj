# DIAGRAM INDEX

Tất cả DOT trong thư mục này là nền tảng được tạo lần đầu ngày 2026-11-26 từ source code thực tế. SVG **chưa được render** vì Graphviz `dot` không khả dụng.

| Diagram | DOT | SVG | Status | Source of truth |
|---|---|---|---|---|
| System overview | `system_overview.dot` | Chưa render | IMPLEMENTED (phần hiện có) | `src/app/**`, `src/lib/**`, `prisma/schema.prisma` |
| World domain model | `world_domain_model.dot` | Chưa render | IMPLEMENTED | `prisma/schema.prisma`, migrations |
| World API | `world_api.dot` | Chưa render | IMPLEMENTED | `src/app/api/world/**`, `src/app/api/cron/world/route.ts` |
| Offline progression | `world_offline_progression.dot` | Chưa render | IMPLEMENTED | `src/lib/world.ts`, `/api/cron/world`, `/api/world` |
| Civilization proposed | `civilization_proposed.dot` | Chưa render | PROPOSED / PENDING APPROVAL | `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md`, `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` |
| Decision impact map | `decision-impact-map.dot` | `rendered/decision-impact-map.svg` (PLACEHOLDER, không phải Graphviz render) | PENDING APPROVAL / OPEN blockers | `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md`, `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md`, `src/lib/world.ts`, `prisma/schema.prisma` |

## Legend

| Status | DOT fill colour | Ý nghĩa |
|---|---|---|
| IMPLEMENTED | `#bbf7d0` | Có bằng chứng trong source/schema |
| PARTIAL | `#fef08a` | Tồn tại nhưng chưa đầy đủ |
| PROPOSED | `#bfdbfe` | Thiết kế mới, chưa có code |
| PENDING APPROVAL | `#fed7aa` | Cần Owner chọn trước khi triển khai |
| DEPRECATED | `#e5e7eb` | Không còn dùng |
| UNKNOWN | `#ffffff` | Chưa đủ bằng chứng |

## Quy ước

- Node ID ổn định; không tạo node trùng.
- Edge phải có bằng chứng source; không nối Civilization vào source hiện tại như thể đã triển khai.
- Khi cần render: xem lệnh trong `../README.md`.
- Không chỉnh sửa SVG thủ công; render lại từ DOT.

## Kiểm tra đã thực hiện

- Đọc `prisma/schema.prisma` (53 model, 4 enum) và danh sách migrations.
- Đọc danh sách `src/lib/`, `src/app/api/**/route.ts`, `src/components/world3d/`.
- Đọc `src/app/api/cron/world/route.ts` và các luồng world chính.
- Xác nhận không có API/model Civilization trong source.
- Xác nhận `docs/` trống trước khi tạo bộ tài liệu này.
- `dot -V` → lỗi; không có `graphviz` Python, `viz.js` hay `mermaid-cli`.
- `rendered/decision-impact-map.svg` là placeholder do con người ghi nội dung, **không phải kết quả render từ DOT**; được tạo vì yêu cầu đường dẫn SVG và ghi rõ giới hạn. Phải render lại từ DOT khi Graphviz khả dụng.
