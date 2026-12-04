# ARCHITECTURE CHANGELOG

> Chỉ thêm entry mới ở đầu. Không xóa hoặc viết lại lịch sử cũ.

### [2026-11-26] — Stage 3: 2D Rendering Foundation (Hand-painted Fantasy)

**Trigger:**
- Owner approved Stage 2.5 complete và cho phép triển khai Stage 3 (Rendering Foundation).
- Art Bible (Hand-painted Fantasy) và kiến trúc 2D (giữ Three.js + OrthographicCamera) đã được Owner phê duyệt từ Phase 1.

**Detected Changes:**
- Xây dựng foundation rendering 2D trong `src/components/world2d/` (mới, không thay thế code 3D hiện có).
- Không thay đổi gameplay, backend, API, database, Prisma schema, migration history.

**Affected Modules (CREATED):**
- `src/components/world2d/AssetLoader.tsx` — load/cache ảnh, lazy loading, texture creation
- `src/components/world2d/SpriteManager.tsx` — sprite definition, atlas/UV, material
- `src/components/world2d/LayerManager.tsx` — Z-order/layers (Background→UI)
- `src/components/world2d/SpriteRenderer.tsx` — sprite đơn + batch (InstancedMesh), culling
- `src/components/world2d/AnimationController.tsx` — animation sprite sheet
- `src/components/world2d/WorldScene2D.tsx` — scene OrthographicCamera, pan/zoom
- `src/components/world2d/index.ts` — public exports

**Documentation:**
- `docs/architecture/2D_RENDERING_ARCHITECTURE.md` (CREATED)
- `docs/architecture/ARCHITECTURE_CHANGELOG.md` (entry này)

**Validation:**
- `npx tsc --noEmit --skipLibCheck` — PASS (không lỗi type).

**Status:**
- Stage 3 foundation: COMPLETE. Tích hợp asset/thay thế WorldScene 3D: PENDING (Stage 4/5).

### [2026-11-26] — Post-Owner-Approval Graphviz Integration

**Trigger:**
- Đồng bộ Owner Approval (D-01…D-10) với hệ thống Architecture Documentation và Graphviz hiện có.
- Owner Approval đã được đọc: tất cả quyết định vẫn `PENDING`; không có lựa chọn hợp lệ nào, không có ngày phê duyệt do Owner cung cấp.

**Detected Changes:**
- Không có thay đổi lựa chọn Owner; không tự chuyển `PENDING` sang `APPROVED`.
- Cần bổ sung Decision-to-Architecture Mapping và sơ đồ riêng thể hiện đường Owner Decision → Architecture Decision → DB/Backend/Gameplay Impact → Phase 3 Dependency.
- Cần đồng bộ blocker Phase 2.5 (B-01…B-14, A-02) vào tài liệu kiến trúc.
- Graphviz `dot`, Python graphviz, viz.js và mermaid-cli đều không khả dụng.

**Affected Modules:**
- `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` (chỉ đọc; không sửa)
- `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md` (chỉ đọc)
- `src/lib/world.ts`, `src/lib/world-research.ts`, `prisma/schema.prisma`, `src/components/WorldPageClient3D.tsx` (chỉ đọc để đối chiếu)

**Updated DOT:**
- `diagrams/decision-impact-map.dot` (CREATED)

**Rendered SVG:**
- `diagrams/rendered/decision-impact-map.svg` (CREATED — PLACEHOLDER, KHÔNG phải Graphviz render)
- Các SVG khác: KHÔNG render (Graphviz không khả dụng)

**Documentation:**
- `README.md` (thêm diagram và lệnh render)
- `ARCHITECTURE_OVERVIEW.md` (thêm Decision-to-Architecture Mapping, Blocker Integration, Phase 3 Readiness)
- `diagrams/README.md` (thêm registry row và ghi chú placeholder)
- `ARCHITECTURE_CHANGELOG.md` (entry này)

**Validation:**
- PARTIAL — DOT mới được kiểm tra cú pháp cơ bản bằng script đọc-only (braces/quotes cân bằng); không có Graphviz để render-xác nhận.
- D-01…D-10 được thể hiện là `PENDING APPROVAL`; không node nào bị đánh dấu APPROVED/IMPLEMENTED.
- Blocker B-01/B-02/B-14 để `OPEN`; B-03 `RESOLVED (architecture level)` theo Phase 2.5; B-04…B-13 `BLOCKED BY OWNER DECISION`; A-02 `NEEDS INVESTIGATION`.

**Unresolved Issues:**
- Owner chưa phê duyệt D-01…D-10.
- B-01/B-02/B-14 chưa có code fix; chỉ có hướng xử lý thiết kế.
- SVG placeholder phải được thay bằng render thật từ DOT khi có Graphviz.

**Code Changes:**
- NONE

**Database Changes:**
- NONE

### [2026-11-26] — Architecture Sync

**Trigger:**
- Người dùng yêu cầu đồng bộ hệ thống sơ đồ Graphviz của toàn bộ dự án A2 Kingdom.
- Kiểm tra phát hiện `docs/architecture/` và `docs/` hoàn toàn trống: chưa có README, overview, changelog, DOT hay SVG nào.

**Detected Changes:**
- Baseline creation: chưa có sơ đồ cũ để so sánh; toàn bộ tài liệu kiến trúc được tạo mới từ source code.
- Hệ thống world hiện tại đã IMPLEMENTED: `WorldBase`, `WorldBuilding`, `WorldResearch`, exploration, PvP, alliance, redeem, cron/realtime.
- Hệ thống Civilization chỉ tồn tại dưới dạng thiết kế: 10 quyết định Owner Approval đều `PENDING`; không có model, API, migration hay UI tương ứng trong source.
- Graphviz `dot` không khả dụng (`dot -V` trả lỗi trong môi trường Windows PowerShell): SVG chưa render được.

**Affected Modules:**
- `src/lib/world.ts`, `src/lib/world-research.ts`, `src/lib/world-buildings.ts`, `src/lib/world-progression.ts`, `src/lib/world-exploration.ts`, `src/lib/world-realtime*.ts`, `src/lib/world-redeem.ts`, `src/lib/world-alliance.ts`.
- `src/app/api/world/**`, `src/app/api/cron/world/route.ts`, `src/components/WorldPageClient3D.tsx`, `src/components/world3d/**`.
- `prisma/schema.prisma`, `prisma/migrations/**`.
- Thiết kế Civilization (tài liệu Markdown, chưa triển khai).

**Updated DOT:**
- `diagrams/system_overview.dot`
- `diagrams/world_domain_model.dot`
- `diagrams/world_api.dot`
- `diagrams/world_offline_progression.dot`
- `diagrams/civilization_proposed.dot`

**Rendered SVG:**
- KHÔNG CÓ — Graphviz `dot` không khả dụng. DOT được giữ nguyên; SVG chưa được tạo.

**Documentation:**
- `README.md`
- `ARCHITECTURE_OVERVIEW.md`
- `ARCHITECTURE_CHANGELOG.md` (entry này)
- `diagrams/README.md`

**Validation:**
- PARTIAL — DOT được kiểm tra cú pháp bằng tay và bằng script đọc-only: 5/5 file cân bằng `{` / `}`, số dấu `"` chẵn, kết thúc bằng `}` → PASS cho cú pháp cơ bản. Không có Graphviz để render-xác nhận DOT/SVG tự động.
- Node IMPLEMENTED đối chiếu trực tiếp với source/schema; node Civilization đánh dấu PROPOSED/PENDING APPROVAL, không có edge tới source code hiện tại.
- Không có module đã xóa được thể hiện là IMPLEMENTED; không có dependency giả định giữa Civilization và source hiện tại.

**Unresolved Issues:**
- Cần cài đặt Graphviz để render SVG và chạy validation `dot -Tsvg`.
- Owner Approval D-01…D-10 chưa được phê duyệt (`PENDING`).
- B-01 (guard chống giảm level) và B-02 (P2002 reward ledger) chưa có hướng triển khai code; chỉ ghi nhận ở mức thiết kế.
- March capacity chưa có field/level nâng cấp; bonus Persia/Rome giữ DISABLED.

**Code Changes:**
- NONE

**Database Changes:**
- NONE
