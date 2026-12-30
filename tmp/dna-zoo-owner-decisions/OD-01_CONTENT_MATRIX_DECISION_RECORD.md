# OD-01 — Content Matrix Decision Record

## Metadata
- **Decision ID:** OD-01
- **Title:** Content Matrix (10 DNA / 18 forms / 17 recipes / goals / Titan data) + provisional naming/flavor
- **Date/Session:** 2026-12-10 (Owner Decision Workshop — Pre-implementation)
- **Status:** APPROVED
- **Owner confirmation:** (nguyên văn)

> Owner xác nhận **OD-01 = A + D — Approve Content Matrix với tên và flavor provisional**.
> 1. Phạm vi được phê duyệt: 10 DNA; 18 form entries (17 fusion forms + 1 Titan entry, theo cách phân loại trong Content Matrix); 17 exact recipes; 8 starter DNA + 2 DNA mở bằng RP; 3 light goals; T1–T3 Titan progression data theo matrix hiện tại. Content Matrix được sử dụng làm **source of truth về ID, số lượng, recipe và cơ chế form cho M1**.
> 2. Trạng thái tên và đặc điểm: Tên DNA, tên creature, lore và flavor text được giữ ở trạng thái `PROVISIONAL`. Không cần Owner phê duyệt riêng khi chỉ đổi tên hoặc flavor mà không làm thay đổi cơ chế. Element, body type và signature traits trong matrix là dữ liệu cơ chế cần được giữ ổn định. Mọi thay đổi element, body type, signature trait hoặc điều kiện recipe làm thay đổi gameplay phải được trình Owner phê duyệt riêng.
> 3. Các phát hiện cần theo dõi: K-1 (D10 hiện không mở form độc quyền) -> OD-02; K-2 (3 goals có thể hoàn thành sau 3 fusion bằng starter DNA) -> OD-04; K-3 (RP có thể dư thừa do thiếu sink bắt buộc) -> OD-03. Không được ghi nhận các vấn đề này là đã khắc phục trước khi Owner xem xét các OD tương ứng.
> 4. Ranh giới quyết định: OD-01 chỉ phê duyệt Content Matrix và trạng thái provisional của naming/flavor. Không phê duyệt luật fallback, economy numbers, goal wording, Titan thresholds hoặc UI/UX chi tiết. Không tự thay đổi D1–D10. Không thêm DNA, form, recipe, biome hoặc currency ngoài phạm vi đã duyệt. Không cấp Implementation Gate. Không sửa code, tạo prototype hoặc bắt đầu M1.

## 1. Problem statement
- **Câu hỏi:** Duyệt content matrix MVP (số lượng DNA/form/recipe, starter/unlock, goals, Titan data) làm source of truth cho M1 hay không; trạng thái tên/flavor.
- **Vì sao cần bây giờ:** M1 cần data cứng để code resolver/UI; M2 cần số lượng asset (OD-01 trong `tmp/dna-zoo-preproduction/08_OWNER_DECISION_GAPS.md`).
- **Nếu chưa quyết định:** M1/M2 bị chặn (B-01).
- **In scope:** 10 DNA; 18 form entries (17 fusion + 1 Titan); 17 exact recipes; 8 starter + 2 RP unlock; 3 light goals; T1–T3 data; status tên/lore/flavor.
- **Out of scope:** fallback/pool/scoring/self-fusion/preview (OD-02); duplicate currency/economy numbers/diminishing/Deep Scan (OD-03); goal wording/target/order chi tiết (OD-04); Titan thresholds/reveal/reward chi tiết (OD-05); UI/UX; tech stack; style bible; Implementation Gate.

## 2. Dependencies
- **Phụ thuộc vào:** D1-A', D4-A, D5-A', D9-A, D10-A' (đã APPROVED).
- **Bị ảnh hưởng:** OD-02, OD-03, OD-04, OD-05, M1 data/tests, M2 asset count.
- **Mâu thuẫn cần kiểm tra:** không mâu thuẫn D1–D10; nằm trong D10-A' (8–10 DNA, 12–18 forms, 3 goals, 1 Titan progress).

## 3. Sources consulted
| Nguồn | Mục liên quan | Ghi chú |
|---|---|---|
| `tmp/dna-zoo-preproduction/03_CONTENT_MATRIX_PROPOSAL.md` | toàn bộ matrix | source đề xuất được Owner duyệt làm source of truth cho M1 |
| `tmp/dna-zoo-preproduction/02_GAMEPLAY_SPECIFICATION.md` | §7, §9, §10, §13 | context fusion/goals/Titan; không được duyệt bởi OD-01 |
| `tmp/dna-zoo-preproduction/01_BASELINE_AUDIT.md` | F-01..F-15, guardrails | baseline audit |
| `tmp/dna-zoo-preproduction/08_OWNER_DECISION_GAPS.md` | OD-01 | options/đề xuất |
| `tmp/dna-zoo-preproduction/10_IMPLEMENTATION_READINESS_REPORT.md` | B-01, OD-01 | readiness/gate |
| `tmp/dna-zoo-owner-decisions/*baseline/rules/log*` | D1–D10 | ràng buộc bắt buộc |

## 4. Options (đã trình bày Owner)
| Option | Mô tả | Ưu điểm | Hạn chế | Rủi ro | Đảo ngược được? |
|---|---|---|---|---|---|
| A + D (được chọn) | Duyệt 10/18/17, 8 starter + 2 RP unlock; tên/flavor provisional | Đúng trần D10; đủ data M1/M2; không rework | K-1/K-2/K-3 còn mở | Decision quality D1/kinh tế nếu OD-02/03/04 không xử lý | Khó sau M1 nếu cơ chế đã code; tên/flavor dễ đổi |
| B | 10 starter | Xoá tier giả | Mất nhịp RP/progression | RP residual | Trung bình |
| C | 8 DNA/12–14 forms | Nhẹ nhất | Titan gần hết content | Payoff yếu | Trung bình |

## 5. Evaluation (tóm tắt)
- **Gameplay identity:** A giữ fusion-first + discovery volume trong D10. (EVIDENCE)
- **Player agency:** bị ảnh hưởng bởi K-1/K-2/K-3; chưa giải quyết, chuyển OD-02/03/04. (VERIFIED bằng mô phỏng)
- **MVP feasibility:** A khả thi; cần M1 kiểm chứng. (REASONED)
- **Scope risk:** A nằm trong D10-A'. (EVIDENCE)

## 6. Recommendation (đã đưa, Owner quyết định)
- **Khuyến nghị FABLE:** A + D, kèm điều kiện chuyển K-1 sang OD-02 (không chốt trong OD-01).
- **Đánh đổi:** giữ nhịp unlock nhưng chấp nhận nợ thiết kế K-1/K-2/K-3 cho OD tiếp theo.
- **Lưu ý:** Owner không duyệt fallback rule tại OD-01.

## 7. Owner decision
- **Lựa chọn Owner:** **OD-01 = A + D — APPROVED** (content matrix approved; tên/flavor provisional).
- **Nguyên văn:** xem Metadata.
- **Phạm vi/điều kiện Owner nêu:** source of truth cho M1 về ID/số lượng/recipe/cơ chế form; tên/lore/flavor PROVISIONAL; element/body/signature/điều kiện recipe làm thay đổi gameplay phải trình Owner; K-1->OD-02, K-2->OD-04, K-3->OD-03 chưa giải quyết; không đổi D1–D10; không thêm content/currency; không cấp Implementation Gate; không sửa code/tạo prototype/bắt đầu M1.

## 8. Impact & consistency check
- **Ảnh hưởng:** OD-02/03/04/05 phải tôn trọng matrix đã duyệt; M1 có thể dùng matrix làm data khi có gate.
- **MVP scope:** không đổi D10-A'.
- **Mâu thuẫn phát hiện:** không có với D1–D10. K-1/K-2/K-3 là nợ thiết kế đã ghi nhận, không phải quyết định đã giải quyết.
- **Cần mở lại quyết định nào không:** không.

## 9. Follow-up actions
- [x] Tạo decision record OD-01.
- [x] Cập nhật OWNER_DECISION_LOG.
- [x] Cập nhật APPROVED_CORE_RULES / UNRESOLVED_DECISIONS.
- [x] Cập nhật DECISION_DEPENDENCY_MAP.
- [x] Đồng bộ Consolidated Owner Decision Baseline.
- [x] Đồng bộ tài liệu pre-production liên quan (chỉ trạng thái OD-01).
- [x] Owner xem xét OD-02 → **APPROVED 2026-12-10** (`OD-02_FUSION_RESOLUTION_DECISION_RECORD.md`).