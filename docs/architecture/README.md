# A2 KINGDOM — LIVING ARCHITECTURE DOCUMENTATION

Đây là tài liệu kiến trúc sống của A2 Kingdom. Mọi sơ đồ trong thư mục này được đối chiếu với **source code, schema Prisma, migrations, API routes và tests** trước khi cập nhật.

## Nguyên tắc nguồn dữ liệu

Thứ tự ưu tiên:

1. Source code thực tế (`src/`)
2. Database schema và migrations (`prisma/`)
3. API routes và configuration
4. Tests
5. Tài liệu kiến trúc
6. Graphviz DOT và SVG hiện có

Sơ đồ cũ **không** được coi là chuẩn nếu khác với implementation hiện tại.

## Cấu trúc

| File | Mục đích |
|---|---|
| `ARCHITECTURE_OVERVIEW.md` | Tổng quan kiến trúc có bằng chứng source |
| `ARCHITECTURE_CHANGELOG.md` | Lịch sử đồng bộ (chỉ thêm entry mới, không xóa cũ) |
| `diagrams/README.md` | Danh mục DOT/SVG, trạng thái render và legend |
| `diagrams/system_overview.dot` | Sơ đồ hệ thống tổng thể |
| `diagrams/world_domain_model.dot` | Mô hình dữ liệu world (tập con của schema) |
| `diagrams/world_api.dot` | API surface của hệ thống world |
| `diagrams/world_offline_progression.dot` | Cron, lazy snapshot và offline progression |
| `diagrams/civilization_proposed.dot` | Hệ thống Civilization — đề xuất, chưa triển khai |
| `diagrams/decision-impact-map.dot` | Mapping D-01…D-10 tới DB/backend/gameplay/Phase 3 |

## Trạng thái node (status convention)

| Trạng thái | Ý nghĩa | Màu DOT |
|---|---|---|
| `IMPLEMENTED` | Có bằng chứng trực tiếp trong source/schema | Xanh lá (`#bbf7d0`) |
| `PARTIAL` | Tồn tại nhưng chưa đầy đủ/chưa hoàn thiện | Vàng (`#fef08a`) |
| `PROPOSED` | Thiết kế mới, chưa có code | Xanh dương (`#bfdbfe`) |
| `PENDING APPROVAL` | Cần Owner phê duyệt trước khi triển khai | Cam (`#fed7aa`) |
| `DEPRECATED` | Tồn tại nhưng không còn used | Xám (`#e5e7eb`) |
| `UNKNOWN` | Chưa đủ bằng chứng | Trắng (`#ffffff`) |

## Render SVG

Khi Graphviz khả dụng:

```bash
dot -Tsvg docs/architecture/diagrams/system_overview.dot -o docs/architecture/diagrams/system_overview.svg
dot -Tsvg docs/architecture/diagrams/world_domain_model.dot -o docs/architecture/diagrams/world_domain_model.svg
dot -Tsvg docs/architecture/diagrams/world_api.dot -o docs/architecture/diagrams/world_api.svg
dot -Tsvg docs/architecture/diagrams/world_offline_progression.dot -o docs/architecture/diagrams/world_offline_progression.svg
dot -Tsvg docs/architecture/diagrams/civilization_proposed.dot -o docs/architecture/diagrams/civilization_proposed.svg
dot -Tsvg docs/architecture/diagrams/decision-impact-map.dot -o docs/architecture/diagrams/rendered/decision-impact-map.svg
```

**Trạng thái hiện tại:** Graphviz `dot` không khả dụng trong môi trường thực hiện đồng bộ lần đầu (`dot -V` trả lỗi). Các file DOT đã được tạo và kiểm tra cú pháp bằng tay; **SVG chưa được render**. Không chỉnh sửa SVG thủ công.

## Quy trình đồng bộ

Xem quy trình đầy đủ trong `ARCHITECTURE_CHANGELOG.md` và yêu cầu của dự án. Tóm tắt:

1. Đọc tài liệu và DOT hiện có.
2. Phát hiện thay đổi so với source.
3. Phân tích tác động; chỉ cập nhật sơ đồ bị ảnh hưởng.
4. Cập nhật DOT (giữ node ID ổn định, không edge giả định).
5. Render SVG nếu có thể.
6. Cập nhật overview, README và changelog.
7. Validate; nếu thất bại phải ghi rõ, không tuyên bố đồng bộ thành công.

## Lưu ý an toàn

Quy trình này **chỉ** chỉnh sửa tài liệu trong `docs/architecture/`. Không sửa source code, schema, migration, database, API hay business logic để làm sơ đồ khớp.
