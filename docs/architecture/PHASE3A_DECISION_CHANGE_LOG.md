# A2 Kingdom — Phase 3A Decision Change Log

> Change log riêng cho Phase 3A. **Không thay thế và không chỉnh sửa** mục `DECISION CHANGE LOG` trong `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md`: file đó bị loại làm nguồn phê duyệt theo chỉ thị trực tiếp của Owner (plan V2 §2.0, baseline §1) và vẫn giữ nguyên trạng thái ban đầu.
>
> Quy tắc: chỉ **thêm** dòng; không xóa/sửa dòng cũ; chỉ ghi ngày do Owner hoặc hệ thống cung cấp. Các dòng dưới đây là **ghi nhận** từ nguồn phê duyệt đã tồn tại, **không tạo quyết định mới**.

| Ngày | Decision ID | Initial Choice | Revised Choice | Trạng thái mới | Ghi chú / nguồn |
|---|---|---|---|---|---|
| 2026-11-26 | R-1 | Xóa / buộc chọn lại `civilizationId` sau defeat + reset toàn bộ (D-02=C) | Không đổi | CONFIRMED (Owner trả lời trực tiếp) | Plan V2 §2.0 / §8; review §10 câu 3; baseline §13. Hệ quả schema: `civilizationId` vẫn `String NOT NULL`; xóa rồi tạo lại là logic 3D. |
| 2026-11-26 | R-2 | Chỉ occupation có `status = "ACTIVE"` (và `formerOwnerUserId = userId`) | Không đổi | CONFIRMED (Owner trả lời trực tiếp) | Plan V2 §2.0 / §8. Không đổi schema 3A; dùng `WorldBaseOccupation` hiện có; logic thuộc 3D. |
| 2026-11-26 | Provider đích | SQLite (mặc định classroom) / PostgreSQL (production) | — | CONFIRMED: PostgreSQL | Review §7/§10, baseline §13; `migration_lock.toml = postgresql`; SQL migration dùng cú pháp PostgreSQL. |
| 2026-11-26 | `PHASE3A-SCHEMA-BASELINE-001` | §4 plan V2 (bản refine) | Không đổi | FROZEN | Baseline §12; Owner xác nhận "Giữ nguyên"; không Schema Change Request. |
| 2026-11-26 | Rollback policy (§8 review) | Code rollback tự động; destructive schema rollback BLOCKED | Không đổi | CONFIRMED (Owner trả lời trực tiếp) | Review §10 câu 4; baseline §13. Không tự rollback destructive. |
| 2026-11-26 | Migration `2026-11-26T0000_civilization_foundation` | — (draft §3 review, chưa tạo file) | File migration được tạo, SQL giữ nguyên | **CREATED — STATIC VALIDATION PASSED** | Migration CREATED — NOT APPLIED; static validation 20/20 PASS; chưa ghi database; `schema.prisma` chưa đổi; Phase 3A chưa COMPLETE. |

---

## Trạng thái sau khi ghi nhận

- Không có mục `NEEDS REVISION` hoặc `CONFLICTING` liên quan đến schema (plan V2 §2.3 đã giải quyết mâu thuẫn bản V2.1; review §10/baseline §13 xác nhận trực tiếp).
- B-01/B-02 vẫn **OPEN** (3C); D-05=B (B-08) vẫn implementation **OPEN** (3B/3C); B-14 chưa đo. Không tự đánh dấu resolved.
- Mọi thay đổi schema sau này phải đi qua **Schema Change Request** riêng (baseline §11).
