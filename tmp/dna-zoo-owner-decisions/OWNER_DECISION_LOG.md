# OWNER_DECISION_LOG.md

## DNA ZOO — Owner Decision Log

> Trạng thái workshop D1-D10: **COMPLETE (10/10 APPROVED)**  
> Trạng thái workshop Pre-implementation: **IN PROGRESS — OD-01, OD-02, OD-03, OD-04 APPROVED (2026-12-10); OD-05…OD-09 PENDING**  
> Quy tắc: Chỉ Owner mới phê duyệt. FABLE không tự chuyển PENDING -> APPROVED.

| ID | Quyết định | Trạng thái | Lựa chọn Owner | Lý do Owner | Ngày/phiên | Ghi chú |
|---|---|---|---|---|---|---|
| D1 | Trụ cột gameplay + meaningful decision layer | APPROVED | D1-A' — Fusion-first + decision layer tối giản | Owner xác nhận rõ; fusion là pillar, zoo hỗ trợ, decision layer tối giản | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D2 | Visual mode (2D flat / 2D depth / 2.5D / 3D) | APPROVED | D2-A2 — 2D có chiều sâu (Layered/Parallax) | Owner xác nhận rõ; 2D pipeline chính, depth/parallax, không full 3D MVP | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D3 | Art direction | APPROVED | D3-A1 — Whimsical Bio-Lab + Specimen Card Identity | Owner xác nhận rõ; giữ identity Bio-Lab + specimen/DNA scan/codex | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D4 | Fusion outcome/duplicate (luôn có giá trị?) | APPROVED | D4-A — Always Valuable, No New Currency | Owner xác nhận rõ; economy tối giản MVP | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D5 | Mức zoo management + mục tiêu trưng bày | APPROVED | D5-A' — Goal-driven Showcase nhẹ | Owner xác nhận rõ; zoo showcase nhẹ, goals gắn trait/element | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D6 | Timer/energy policy | APPROVED | D6-A — Không hard timer/energy gate trong MVP | Owner xác nhận rõ; nhịp chơi tự nhiên, pacing bằng tài nguyên/mục tiêu nội tại | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D7 | Tích hợp A2OJ hay độc lập trước | APPROVED | D7-A — Integration-ready nhưng độc lập trước | Owner xác nhận rõ; độc lập trước, kiến trúc sẵn sàng tích hợp, không tích hợp thực tế MVP | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D8 | Nối reward học tập với game? | APPROVED | D8-A — Không kết nối reward học tập với DNA ZOO trong MVP | Owner xác nhận rõ; tách hoàn toàn học tập và game trong MVP | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D9 | Độ hiếm/tiến trình Đại Thú | APPROVED | D9-A — Titan progress rõ, đạt cột mốc trong MVP với reveal nhẹ | Owner xác nhận rõ; ràng buộc D10-A', reveal nhẹ 2D/Specimen Card | 2026-12-08 | Xem APPROVED_CORE_RULES.md |
| D10 | Phạm vi vertical slice MVP | APPROVED | D10-A' — Vertical Slice tối giản | Owner xác nhận rõ; slice nhỏ end-to-end | 2026-12-08 | Xem APPROVED_CORE_RULES.md |

### Owner Decision Workshop — Pre-implementation (OD)

| ID | Quyết định | Trạng thái | Lựa chọn Owner | Lý do Owner | Ngày/phiên | Ghi chú |
|---|---|---|---|---|---|---|
| OD-01 | Content matrix (10 DNA / 18 forms / 17 recipes) + provisional naming | APPROVED | A + D — Approve matrix với tên/flavor provisional | Owner xác nhận; matrix làm source of truth M1; tên/lore/flavor provisional | 2026-12-10 | `OD-01_CONTENT_MATRIX_DECISION_RECORD.md`; K-1→OD-02, K-2→OD-04, K-3→OD-03 |
| OD-02 | Fusion resolution / self-fusion / preview | APPROVED | A + A1 — Exact-first + fallback deterministic; pool F01–F15; F16/F17 chỉ qua recipe; không self-fusion; preview heuristic High/Medium/Low | Owner xác nhận gói đề xuất; pool F01–F15 đóng K-1; High/Medium/Low là heuristic, không phải xác suất | 2026-12-10 | `OD-02_FUSION_RESOLUTION_DECISION_RECORD.md`; chỉ `D01+D08` đổi snapshot |
| OD-03 | Duplicate currency / economy numbers | APPROVED | A + A1 — Giữ số; duplicate theo form (9 Coins/8 RP); diminishing + floor min 1; K-3 chấp nhận generous-by-design; Deep Scan 10 RP × 3 hint; bỏ Research Grant | Owner xác nhận gói; không thêm sink; mở lại K-3 ở M2 nếu playtest xấu | 2026-12-10 | `OD-03_ECONOMY_DECISION_RECORD.md`; K-3 đóng |
| OD-04 | Goals wording/target/order | APPROVED | A + A1 — Giữ 3 goals (2 Research + 1 Exhibit), target/unlock/reward nguyên; claim thủ công; C3 chỉ 60 Coins; K-2 đóng bằng design statement | Owner xác nhận; goals là la bàn đầu game; không thêm goal; mở lại K-2 ở M2 nếu playtest xấu; T2/T1 → OD-05 | 2026-12-10 | `OD-04_GOALS_DECISION_RECORD.md`; K-2 đóng |
| OD-05 | Titan T1–T3 | PENDING | — | — | — | Chờ Owner |
| OD-06 | UX flow / screen set | PENDING | — | — | — | Chờ Owner |
| OD-07 | Tech stack / app location / save schema | PENDING | — | — | — | Chờ Owner |
| OD-08 | Prototype fidelity | PENDING | — | — | — | Chờ Owner |
| OD-09 | Implementation Gate (M1 only) | PENDING | — | — | — | Chờ Owner |

> OD-01 duyệt content matrix + naming provisional. OD-02 duyệt luật resolver/self-fusion/preview. OD-03 duyệt economy baseline, duplicate currency/diminishing, K-3, Deep Scan. OD-04 duyệt 3 goals/claim/K-2. Không duyệt Titan thresholds (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09).
