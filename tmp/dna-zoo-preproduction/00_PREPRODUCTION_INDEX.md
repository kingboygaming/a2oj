# DNA ZOO — Pre-production Index

> **Trạng thái tổng:** Pre-production documentation complete. **OD-01, OD-02, OD-03, OD-04 APPROVED (2026-12-10)**; OD-05…OD-09 PENDING. **Implementation CHƯA được cấp quyền.**
> **Baseline hiệu lực:** `tmp/dna-zoo-owner-decisions/DNA_ZOO_CONSOLIDATED_OWNER_DECISION_BASELINE.md` (D1–D10 APPROVED 2026-12-08; OD-01, OD-02, OD-03, OD-04 APPROVED 2026-12-10).
> **Quy tắc:** Tài liệu trong thư mục này chỉ là **đề xuất pre-production**. Không có nội dung nào ở đây được coi là Owner-approved nếu chưa có xác nhận rõ trong `OWNER_DECISION_LOG.md` hoặc một quyết định Owner mới.

## 1. Cách đọc trạng thái

| Nhãn | Ý nghĩa |
|---|---|
| **APPROVED** | Đã được Owner xác nhận trong D1–D10. Không thay đổi trong pre-production. |
| **PROPOSED** | Đề xuất của FABLE để Owner xem xét. **Chưa phải quyết định.** |
| **EVIDENCE** | Dữ kiện lấy từ tài liệu/baseline/review đã có. |
| **ASSUMPTION** | Giả định cần kiểm chứng; nếu sai thì phạm vi/ước lượng thay đổi. |
| **UNKNOWN** | Chưa đủ thông tin; không được tự suy diễn thành quyết định. |
| **BLOCKED** | Chỉ được triển khai sau khi Owner chấp thuận quyết định tương ứng. |

## 2. Bản đồ tài liệu

| File | Nội dung | Trạng thái |
|---|---|---|
| `00_PREPRODUCTION_INDEX.md` | Mục lục, quy ước trạng thái, tóm tắt | EVIDENCE |
| `01_BASELINE_AUDIT.md` | Audit baseline D1–D10, lỗ hổng, nội dung không được kế thừa | EVIDENCE / PROPOSED |
| `02_GAMEPLAY_SPECIFICATION.md` | Gameplay spec bám D1–D10 | PROPOSED |
| `03_CONTENT_MATRIX_PROPOSAL.md` | 10 DNA, 18 form entries, 17 recipe, 3 goals, Titan data | **APPROVED (OD-01)** cho matrix; **§5 fallback APPROVED (OD-02)**; **cột `duplicateCurrency` APPROVED (OD-03)**; **§6 goals APPROVED (OD-04)**; §7 (Titan) PROPOSED; tên PROVISIONAL |
| `04_MINIMAL_STYLE_BIBLE.md` | Style bible tối thiểu theo D2-A2/D3-A1 | PROPOSED |
| `05_TECHNICAL_ARCHITECTURE.md` | Kiến trúc độc lập, local-first, data-driven | PROPOSED |
| `06_MVP_PRODUCTION_ROADMAP.md` | Milestone, dependency, acceptance, risk | PROPOSED |
| `07_QA_AND_ACCEPTANCE_PLAN.md` | QA plan, test matrix, playtest, exit criteria | PROPOSED |
| `08_OWNER_DECISION_GAPS.md` | Các quyết định chi tiết cần Owner duyệt trước implementation | PROPOSED |
| `09_PLAYABLE_PROTOTYPE_MILESTONE.md` | Milestone đầu tiên tạo Prototype Playable | PROPOSED |
| `10_IMPLEMENTATION_READINESS_REPORT.md` | Báo cáo sẵn sàng implementation + đề xuất Implementation Gate | PROPOSED |

## 3. Tóm tắt điều đã chốt (D1–D10 không thay đổi; OD-01/OD-02/OD-03/OD-04 bổ sung)

- **D1-A':** Fusion-first; zoo là showcase/progression; tối đa 1–2 decision layers; ưu tiên Contract/Research Objective + Codex Hint.
- **D4-A:** Mọi fusion có giá trị; duplicate → RP **hoặc** Coins + Codex/Mastery; không currency mới; không fail/loss; có diminishing returns; duplicate không vượt discovery.
- **D10-A':** 8–10 DNA; 12–18 discovered forms; 2 DNA slots; 1 biome; 6–8 display slots; storage; Codex + hint; 3 goals nhẹ; 1 Titan progress; Coins + RP; local save/load; onboarding.
- **D5-A':** Zoo showcase nhẹ; Research/Contract Objective + Collection/Exhibit Milestone; không visitor NPC/appeal optimization/decoration economy/deep sim; không task-list máy móc.
- **D2-A2:** 2D layered/parallax; không full 3D/free camera; ưu tiên web performance/responsive/low-end.
- **D3-A1:** Whimsical Bio-Lab + Specimen Card Identity; Lab/Fusion/Codex nhất quán; habitat vẫn giữ DNA Bio-Lab identity.
- **D6-A:** Không hard timer/energy gate; pacing bằng tài nguyên nội tại + goals.
- **D8-A:** Không nối learning reward với game trong MVP.
- **D9-A:** Titan progress rõ; đạt ít nhất 1 cột mốc trong MVP; reveal nhẹ 2D/Specimen Card; không full asset bắt buộc.
- **D7-A:** Độc lập trước; integration-ready về kiến trúc; không tích hợp A2OJ thực tế trong MVP.
- **OD-01 (APPROVED 2026-12-10):** Content matrix 10 DNA / 18 form entries / 17 recipe / 8 starter + 2 RP unlock là source of truth M1; tên/lore/flavor PROVISIONAL; K-1/K-2/K-3 chuyển OD-02/OD-04/OD-03.
- **OD-02 (APPROVED 2026-12-10):** Exact-first + fallback deterministic; `+2/+2/+1`; tie-break ordinal F01→F17; pool F01–F15 (F16/F17 chỉ qua recipe + goal gate — **K-1 đóng**); không self-fusion; preview High/Medium/Low là heuristic.
- **OD-03 (APPROVED 2026-12-10):** Economy baseline giữ số `02 §9`; `duplicateCurrency` theo form (9 Coins / 8 RP); diminishing `1.0→0.15` + **floor min 1**; K-3 đóng (generous-by-design, mở lại M2 nếu playtest xấu); Deep Scan 10 RP × 3 hint; bỏ Research Grant.
- **OD-04 (APPROVED 2026-12-10):** 3 goals (2 Research + 1 Exhibit) — C1/C2/C3 giữ target/unlock; claim thủ công, reward ID `goal:C1/C2/C3`, **30 RP / 40 Coins / 60 Coins**; C3 không cấp Titan step; **K-2 đóng** (la bàn đầu game, mở lại M2 nếu playtest xấu); T2/T1 → OD-05.

## 4. Tóm tắt điều chưa được chốt

Các nội dung dưới đây là **PROPOSED** (trừ mục đã ghi APPROVED), cần Owner quyết định trước khi implementation:

- ~~Nội dung cụ thể: 10 DNA, 18 forms, 17 recipe~~ → **đã duyệt ở OD-01** (tên/lore/flavor vẫn PROVISIONAL); ~~goal wording~~ → **đã duyệt ở OD-04** (3 goals/claim/reward/K-2); Titan thresholds (OD-05) vẫn mở.
- Mô hình fusion deterministic + fallback → **đã duyệt ở OD-02** (pool F01–F15; không self-fusion; preview heuristic); duplicate reward/diminishing/economy numbers → **đã duyệt ở OD-03** (9/8 theo form; floor min 1; K-3 đóng).
- UI flow/wireframe, screen set, responsive/accessibility specifics.
- Style bible v0.1, palette, typography, key visual tests, asset budget.
- Tech stack, app location, save schema/versioning, performance budgets.
- Playtest protocol, success thresholds, Definition of Done.
- Implementation Gate scope (đề xuất: chỉ M1 Playable Prototype).

Chi tiết: `08_OWNER_DECISION_GAPS.md`.

## 5. Ranh giới bắt buộc

- Không sửa code, không tạo prototype, không triển khai sản phẩm trong giai đoạn này.
- Không sửa/ảnh hưởng A2OJ; không tích hợp thực tế; không nối reward học tập.
- Không mở rộng MVP ngoài D10-A'.
- Không tự chuyển PROPOSED → APPROVED.
- Không dùng sự tồn tại của `three`/R3F trong repo làm lý do chuyển 3D.
- Không thêm biome/currency/expedition/hệ thống phụ/timer/energy.

## 6. Điểm dừng

Sau khi tạo đủ tài liệu pre-production, FABLE **dừng** và chờ Owner:

1. Xem `10_IMPLEMENTATION_READINESS_REPORT.md`.
2. Quyết định các mục trong `08_OWNER_DECISION_GAPS.md`.
3. Nếu chấp thuận, cấp **Implementation Gate** cho đúng phạm vi được ghi trong báo cáo.
