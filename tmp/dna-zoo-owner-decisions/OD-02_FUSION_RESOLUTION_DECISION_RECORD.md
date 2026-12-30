# OD-02 — Fusion Resolution, Self-Fusion, Preview Decision Record

## Metadata
- **Decision ID:** OD-02
- **Title:** Fusion resolution (exact-first + deterministic fallback), self-fusion, fallback candidate pool, preview confidence
- **Date/Session:** 2026-12-10 (Owner Decision Workshop — Pre-implementation)
- **Status:** APPROVED
- **Owner confirmation:** (nguyên văn)

> **OD-02 = A + A1**, theo gói đề xuất của FABLE, kèm điều kiện làm rõ về Confidence.
> 1. **Fusion Resolution:** Exact recipe ưu tiên; nếu không có exact recipe khả dụng → deterministic fallback; giữ trọng số `+2` mỗi element trùng, `+2` body trùng, `+1` mỗi signature trùng; tie-break bằng ordinal cố định `F01 → F17`, độc lập với thứ tự/thành phần candidate pool; không random.
> 2. **Self-fusion:** Không cho phép trong MVP; chặn ở cả domain validation và UI; hiển thị lý do khi chọn cùng một DNA hai lần.
> 3. **Fallback candidate pool:** Cố định `F01–F15`; `F16` và `F17` **không** xuất hiện qua fallback; chỉ nhận qua exact recipe tương ứng + điều kiện mở khóa. Đây là quyết định **đóng design debt K-1**.
> 4. **Preview:** Chọn **A1** — High: exact recipe khả dụng hoặc gap ≥ 2; Medium: gap = 1; Low: gap = 0; recipe bị khóa không hiển thị High; không hiển thị phần trăm hoặc tên form chưa khám phá. **Làm rõ:** High/Medium/Low là **heuristic signal dựa trên luật resolver**, không phải xác suất thành công hay độ chính xác đã kiểm chứng; không được mô tả như dự đoán chắc chắn. Điều chỉnh cách diễn giải sau playtest phải được ghi nhận và trình Owner nếu làm thay đổi luật đã duyệt.
> 5. **Determinism & test:** Giữ nguyên matrix, element/body/signature và 17 exact recipes đã duyệt tại OD-01; cập nhật golden snapshot 45 cặp; **chỉ `D01+D08`** được phép đổi kết quả so với snapshot hiện tại; test đảo thứ tự input; test thay đổi thứ tự candidate pool không làm đổi tie-break; F16/F17 tuyệt đối không xuất hiện từ fallback.
> 6. **Không phê duyệt:** reward numbers/economy tuning (OD-03), goal wording (OD-04), Titan thresholds (OD-05), UI layout (OD-06), tech stack (OD-07), fidelity (OD-08), Implementation Gate (OD-09). Không tự thêm fusion cost, attempt limit, timer hoặc hệ thống phụ.
> 7. **Yêu cầu:** ghi nhận decision record, đồng bộ decision log/unresolved/dependency/approved rules/baseline + tài liệu kỹ thuật/test liên quan; giữ nguyên D1–D10 và OD-01; không code, không prototype, không triển khai gameplay, không sửa A2OJ; sau đó trình OD-03 (một quyết định).

## 1. Problem statement
- **Câu hỏi:** Luật biến 2 DNA thành 1 form (exact vs fallback, trọng số, tie-break, pool), self-fusion, và cách preview thể hiện độ tin cậy.
- **Vì sao cần bây giờ:** Resolver là domain module trung tâm của M1; test 45 cặp và golden snapshot cần luật cố định. OD-01 đã chốt content nhưng chưa chốt luật.
- **Nếu chưa quyết định:** M1 không có expected output; K-1 (D10 không có form độc quyền) tiếp tục treo.
- **In scope:** thứ tự ưu tiên exact/fallback; trọng số và tie-break; candidate pool; self-fusion; preview confidence (High/Medium/Low); golden snapshot 45 cặp; bất biến determinism.
- **Out of scope:** reward numbers/economy (OD-03); goal wording (OD-04); Titan thresholds (OD-05); UI layout (OD-06); stack (OD-07); fidelity (OD-08); gate (OD-09); fusion cost/attempt limit/timer.

## 2. Dependencies
- **Phụ thuộc vào:** OD-01 (APPROVED — matrix/recipe/element/body/signature), D1-A' (fusion-first, readable), D4-A (always valuable, no fail).
- **Bị ảnh hưởng:** OD-03 (giá trị DNA unlock), OD-04 (goal pacing qua K-2), M1 resolver + test, Codex discovery feel.
- **Mâu thuẫn cần kiểm tra:** không mâu thuẫn D1–D10; OD-02 chỉ thu hẹp pool fallback, không đổi matrix/recipe.

## 3. Sources consulted
| Nguồn | Mục liên quan | Ghi chú |
|---|---|---|
| `tmp/dna-zoo-preproduction/02_GAMEPLAY_SPECIFICATION.md` | §7.1–§7.4, §8 | luật đề xuất ban đầu |
| `tmp/dna-zoo-preproduction/05_TECHNICAL_ARCHITECTURE.md` | §6 | contract resolver |
| `tmp/dna-zoo-preproduction/07_QA_AND_ACCEPTANCE_PLAN.md` | F-01…F-11 | test fusion/determinism |
| `tmp/dna-zoo-preproduction/03_CONTENT_MATRIX_PROPOSAL.md` | §5 fallback, §8 reachability | pool + reachability |
| `tmp/dna-zoo-preproduction/08_OWNER_DECISION_GAPS.md` | OD-02 | options/đề xuất |
| `tmp/dna-zoo-owner-decisions/OD-01_CONTENT_MATRIX_DECISION_RECORD.md` | K-1 | nợ thiết kế phải đóng tại OD-02 |

## 4. Options (đã trình bày Owner)
| Option | Mô tả | Ưu điểm | Hạn chế | Rủi ro | Đảo ngược được? |
|---|---|---|---|---|---|
| **A + A1 (được chọn)** | Exact-first + fallback deterministic; pool F01–F15; F16/F17 chỉ qua recipe; preview High = exact khả dụng hoặc gap ≥2 | Đóng K-1 bằng 1/45 cặp; giữ D4-A; test được; D10 có form độc quyền | 40% cặp fallback hoà điểm → Low; F01 chiếm 6/30 fallback | "Trùng nhiều" nếu playtest không thích | Có, trước M1 |
| A2 | High chỉ khi exact | Trung thực hơn về "chắc chắn" | High thành oracle phát hiện recipe → brute-force | Trái D1-A' | Có |
| A3 | Bỏ confidence, chỉ tendency | Đơn giản | Mất một phần decision layer | Giảm agency | Có |
| B | Giữ pool F16 sau C1 / F17 sau C3 | Không sửa tài liệu | K-1 không giải; D10 vẫn 0 form độc quyền | 80 RP bị đọc là vô nghĩa | Có |
| C | Chỉ exact recipe | Đơn giản nhất | 30/45 cặp không ra form | Vi phạm D4-A | Khó sau M1 |
| D | Cho self-fusion | +10 cặp "thử" | Không có form authored; toàn duplicate | Tăng test/UI state vô ích | Có |

## 5. Evaluation (tóm tắt, mô phỏng lại luật §7)
- **VERIFIED:** 45 cặp; 17 exact; 30 fallback khi chưa có goal. Fallback cho ra 11 form khác nhau (F01 6 lần).
- **VERIFIED:** gap best − second-best chỉ 0/1/2 điểm (12/11/7 cặp) → 40% cặp fallback là hoà, tie-break quyết định.
- **VERIFIED:** F16 không bao giờ đến từ fallback (pool inert); F17 đến từ đúng 1 cặp `D01+D08` sau C3 → đây là lỗ K-1.
- **VERIFIED:** loại F16/F17 khỏi pool chỉ đổi **1/45** cặp (`D01+D08` → F01, hoà 5 điểm F01/F07/F11); không cặp nào mất form khác.
- **VERIFIED:** tie-break phải dùng ordinal F01→F17; nếu dùng "vị trí trong pool hiện tại", việc thêm rare vào pool sẽ âm thầm đổi tie-break.
- **REASONED:** C và D tăng bề mặt test/không tăng discovery; A giữ D1/D4.

## 6. Recommendation (đã đưa, Owner quyết định)
- **Khuyến nghị FABLE:** A + A1 (đóng K-1), với điều kiện determinism tuyệt đối và preview không phải oracle.
- **Đánh đổi:** chấp nhận 40% cặp fallback ở mức Low và F01 lặp nhiều, để đổi lấy resolver đơn giản + D10 có giá trị.
- **Lưu ý:** không dùng preview như xác suất; điều chỉnh cách diễn giải phải trình Owner nếu đổi luật.

## 7. Owner decision
- **Lựa chọn Owner:** **OD-02 = A + A1 — APPROVED** (2026-12-10).
- **Nguyên văn:** xem Metadata.
- **Điều kiện Owner nêu:** exact-first + fallback deterministic; trọng số `+2/+2/+1`; ordinal tie-break độc lập pool; không random; không self-fusion (chặn domain + UI + lý do); pool F01–F15, F16/F17 chỉ qua recipe + goal gate (**đóng K-1**); preview A1 với làm rõ "heuristic signal, không phải xác suất"; golden snapshot 45 cặp, chỉ `D01+D08` đổi; test đảo input + đổi thứ tự pool; F16/F17 không bao giờ từ fallback; không duyệt OD-03…OD-09; không thêm fusion cost/attempt limit/timer; không code/prototype/sửa A2OJ.

## 8. Impact & consistency check
- **Ảnh hưởng:** resolver có luật cố định; snapshot 45 cặp phải cập nhật đúng 1 dòng; OD-03 kế thừa giá trị D09/D10 đã cân bằng hơn; OD-04 vẫn phải xử lý K-2.
- **MVP scope:** không đổi D10-A'; không thêm content/currency.
- **Mâu thuẫn phát hiện:** không có với D1–D10 hay OD-01. K-1 **đã đóng** bởi quyết định pool; K-2/K-3 vẫn mở (OD-04/OD-03).
- **Cần mở lại quyết định nào không:** không.

## 9. Follow-up actions
- [x] Tạo decision record OD-02.
- [x] Cập nhật OWNER_DECISION_LOG.
- [x] Cập nhật APPROVED_CORE_RULES / UNRESOLVED_DECISIONS.
- [x] Cập nhật DECISION_DEPENDENCY_MAP.
- [x] Đồng bộ Consolidated Owner Decision Baseline.
- [x] Đồng bộ tài liệu kỹ thuật/test (`02 §7`, `05 §6`, `07 F-06/F-11`, `03 §5`, `08 OD-02`).
- [x] Cập nhật trạng thái OD-02 trong các tài liệu pre-production liên quan.
- [x] Owner xem xét OD-03 → **APPROVED 2026-12-10** (`OD-03_ECONOMY_DECISION_RECORD.md`).
