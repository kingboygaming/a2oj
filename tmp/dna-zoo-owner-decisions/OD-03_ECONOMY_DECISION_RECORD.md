# OD-03 — Economy, Duplicate Currency, Diminishing, Deep Scan Decision Record

## Metadata
- **Decision ID:** OD-03
- **Title:** Economy baseline (rewards/sinks), duplicate currency per form, diminishing + rounding, K-3 surplus, Deep Scan, remove Research Grant
- **Date/Session:** 2026-12-10 (Owner Decision Workshop — Pre-implementation)
- **Status:** APPROVED
- **Owner confirmation:** (tóm tắt sát nguyên văn; toàn bộ điều kiện được giữ nguyên)

> **OD-03 = A + A1**, chấp thuận gói đề xuất của FABLE, với các điều kiện:
> 1. **Economy baseline:** giữ nguyên số trong `02 §9` + cột `duplicateCurrency` trong `03` làm baseline tuning M1; cho phép tuning trong playtest **miễn không vi phạm bất biến**; mọi thay đổi ghi tuning log. `duplicateCurrency` cố định **theo form**, không theo cặp. Giữ phân bổ **9 Coins / 8 RP**. Không currency thứ ba.
> 2. **Duplicate & diminishing:** base **8 Coins hoặc 6 RP** theo form; multiplier `1.0 / 0.6 / 0.4 / 0.25 / 0.15`; **làm tròn `floor` sau khi nhân, tối thiểu 1**; discovery không diminishing; mỗi duplicate **Mastery +1**; discovery luôn lớn hơn tổng duplicate; duplicate farming không được hiệu quả hơn discovery.
> 3. **K-3 — surplus:** chấp nhận MVP **generous-by-design**, không hướng tới scarcity. RP là **nhịp mở khoá sớm**, không phải hard gate. Giữ **D09 = 50 RP, D10 = 80 RP**. Không tạo sink chỉ để tiêu hết tài nguyên. Ghi rõ tài nguyên dư cuối game là **chủ đích**, không phải lỗi. **Điều kiện mở lại tại M2:** nếu playtest cho thấy người chơi bỏ qua D09/D10 hoặc thấy unlock vô nghĩa → trình Owner.
> 4. **Deep Scan:** giữ **10 RP/hint**; tối đa **3 hint/playthrough**; chỉ hint form **chưa discovered**; không lộ tên form; không thành cơ chế tiêu RP bắt buộc.
> 5. **Research Grant & ngoài phạm vi:** **bỏ Research Grant**. Không thêm fusion cost, attempt limit, timer, daily reward, passive income, currency mới, sink/hệ thống ngoài D10-A'.
> 6. **Idempotency & test:** `rewardId` duy nhất; goal claim một lần; reload/gửi lại không cộng trùng; cập nhật E-series cho diminishing, rounding, discovery-vs-duplicate, duplicate farming, idempotency; thêm test Deep Scan cap + chỉ hint form chưa discovered.
> 7. **Không phê duyệt:** goal wording/target/order (OD-04), Titan thresholds/reveal (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09). Không đổi matrix OD-01 hay resolver OD-02. Giữ D1–D10.
> 8. **Yêu cầu:** tạo record, đồng bộ 5 tài liệu quyết định + baseline; cập nhật gameplay/content matrix/technical/QA; kiểm tra lại phép tính, bất biến, rounding, nhất quán. Không code/prototype/sửa A2OJ/mở gate.

## 1. Problem statement
- **Câu hỏi:** Chốt con số kinh tế, `duplicateCurrency`, diminishing + quy tắc làm tròn, xử lý RP dư (K-3), số phận Deep Scan và Research Grant.
- **Vì sao cần bây giờ:** M1 cần số để code economy/UI; test E-series cần expected; K-3 đã định lượng được mức dư.
- **Nếu chưa quyết định:** M1 tự chọn số; duplicate test không có expected; tier D09/D10 không có ý nghĩa xác định.
- **In scope:** bảng số §9, duplicate currency theo form, diminishing + floor, K-3, Deep Scan, Research Grant, idempotency, E-series test.
- **Out of scope:** goal wording/target/order/reward (OD-04), Titan thresholds/reveal (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09).

## 2. Dependencies
- **Phụ thuộc vào:** OD-01 (matrix + 9/8 currency column), OD-02 (duplicate xuất hiện qua fallback), D4-A (always valuable, no new currency, diminishing), D6-A (không timer/energy gate).
- **Bị ảnh hưởng:** OD-04 (thời điểm hoàn thành goal ảnh hưởng dòng thu), OD-05 (Titan reward 80 Coins + 40 RP), M1 economy/UI, M2 tuning.
- **Mâu thuẫn cần kiểm tra:** không mâu thuẫn D1–D10; OD-03 không đổi content hay resolver.

## 3. Sources consulted
| Nguồn | Mục liên quan | Ghi chú |
|---|---|---|
| `tmp/dna-zoo-preproduction/02_GAMEPLAY_SPECIFICATION.md` | §8, §9.1–§9.5, §10 | nguồn số được duyệt |
| `tmp/dna-zoo-preproduction/03_CONTENT_MATRIX_PROPOSAL.md` | §3 cột `duplicateCurrency`, §6 goals, §7 Titan | nguồn phân bổ 9/8 |
| `tmp/dna-zoo-preproduction/05_TECHNICAL_ARCHITECTURE.md` | §7 economy module | contract/idempotency |
| `tmp/dna-zoo-preproduction/07_QA_AND_ACCEPTANCE_PLAN.md` | E-series | test |
| `tmp/dna-zoo-preproduction/08_OWNER_DECISION_GAPS.md` | OD-03 | options/đề xuất |
| `tmp/dna-zoo-owner-decisions/OD-02_*` | pool fallback | duplicate routes |

## 4. Options (đã trình bày Owner)
| Option | Mô tả | Ưu điểm | Hạn chế | Rủi ro | Đảo ngược được? |
|---|---|---|---|---|---|
| **A + A1 (được chọn)** | Giữ số; duplicate theo form; floor min 1; K-3 đóng bằng tuyên bố thiết kế; Deep Scan 10 RP × 3 hint; bỏ Research Grant | Không đổi số; minh bạch; test được | D10 không phải "mục tiêu tiết kiệm"; RP cuối game là trang trí | Người chơi thấy hết động lực sau fusion #5 | Có, trước M2 |
| B | Tái cân bằng RP (discovery 10, C1 20, Titan 20, D10 60) | D10 có trọng lượng thật | Sửa nhiều số; C1 mất giá trị; phải test lại nhịp | Grind nhẹ, trái D6-A | Có |
| C | Thêm sink RP bắt buộc | RP có chỗ tiêu | Thêm hệ thống ngoài D10-A' | Biến RP thành tiền tệ sức mạnh | Khó |
| A2 | round-half-down thay floor | Giữ 19 < 20 | Biên 95%, dễ vỡ khi đổi base | Vi phạm bất biến nếu ai đó chỉnh số | Có |
| A3 | ceil | — | **Phá bất biến** (21 ≥ 20) | Sai thiết kế | Không nên |

## 5. Evaluation (tóm tắt, VERIFIED bằng tính trực tiếp)
- 9 form trả Coins / 8 form trả RP; base 8/6.
- Thu nhập trọn đời **560 Coins / 430 RP**; sink bắt buộc **175 / 130** → dư **385 / 300**. Tỉ lệ **thu nhập : sink = 3.2× / 3.31×** (tỉ lệ dư : sink = 2.2× / 2.3×).
- Tại mốc T3 (12 form, giả định **toàn form thường** — con số tối thiểu) sau khi mua hết sink: còn **245 Coins / 180 RP** → K-3 là thật, không sửa được bằng tuning nhỏ. Rare discovery chỉ làm số dư tăng.
- Floor: duplicate **5 bước đầu** (toàn bộ dải multiplier) = **18 Coins / 13 RP** < 20 discovery → bất biến giữ, biên an toàn. Từ duplicate #6: 1 đơn vị/lần, không cộng Mastery.
- Ceil: **21 Coins** ≥ 20 → vi phạm bất biến → loại.
- Deep Scan tối đa 3 hint = 30 RP; không thay đổi kết luận surplus.

## 6. Recommendation (đã đưa, Owner quyết định)
- **Khuyến nghị FABLE:** A + A1 (giữ số, floor min 1, K-3 đóng bằng tuyên bố thiết kế, Deep Scan 3 hint, bỏ Research Grant).
- **Đánh đổi:** chấp nhận kinh tế generous-by-design để giữ D4-A/D6-A; đổi lại D10 không còn là "rào cản tiết kiệm".
- **Lưu ý:** K-3 đóng bằng **quyết định thiết kế**, không phải bằng số liệu mới; điều kiện mở lại ở M2 đã được Owner ghi.

## 7. Owner decision
- **Lựa chọn Owner:** **OD-03 = A + A1 — APPROVED** (2026-12-10).
- **Nội dung Owner xác nhận:** xem Metadata (tóm tắt sát nguyên văn).
- **Điều kiện Owner nêu:** giữ số + 9/8 theo form; floor min 1; diminishing giữ; discovery > duplicate; duplicate không farm tốt hơn discovery; K-3 chấp nhận generous-by-design, giữ 50/80 RP, không thêm sink, mở lại ở M2 nếu playtest xấu; Deep Scan 10 RP × 3 hint, chỉ form chưa discovered, không lộ tên; bỏ Research Grant; không fusion cost/attempt limit/timer/daily/passive/currency mới/sink ngoài D10-A'; `rewardId` + claim một lần + reload không cộng trùng; cập nhật E-series + test Deep Scan; không duyệt OD-04…OD-09; không đổi OD-01/OD-02.

## 8. Impact & consistency check
- **Ảnh hưởng:** economy có baseline cố định cho M1; OD-04 phải giữ nguyên reward numbers (nếu muốn đổi phải trình riêng); OD-05 giữ Titan reward 80/40.
- **MVP scope:** không đổi D10-A'; không thêm hệ thống.
- **Mâu thuẫn phát hiện:** không có với D1–D10, OD-01, OD-02. **K-3 đã đóng bằng quyết định thiết kế** (không phải bằng tái cân bằng); K-2 vẫn mở (OD-04).
- **Cần mở lại quyết định nào không:** không; có điều kiện mở lại K-3 ở M2 theo yêu cầu Owner.
- **Làm rõ phép tính (không đổi luật):** "discovery > tổng duplicate" được kiểm trên **5 bước diminishing đầu** (18 Coins / 13 RP < 20). Từ duplicate #6 mỗi lần chỉ còn 1 đơn vị và **không cộng Mastery** (Mastery cap 5), nên bất biến theo từng lần duplicate vẫn giữ; tài liệu đã ghi rõ để tránh hiểu "trọn đời" là vô hạn.

## 9. Follow-up actions
- [x] Tạo decision record OD-03.
- [x] Cập nhật OWNER_DECISION_LOG.
- [x] Cập nhật APPROVED_CORE_RULES / UNRESOLVED_DECISIONS.
- [x] Cập nhật DECISION_DEPENDENCY_MAP.
- [x] Đồng bộ Consolidated Owner Decision Baseline.
- [x] Cập nhật `02 §9` (rounding, Deep Scan cap, Research Grant), `03` (currency + K-3 note), `05 §7`, `07` E-series.
- [x] Cập nhật trạng thái OD-03 trong tài liệu pre-production liên quan.
- [x] Owner xem xét OD-04 (APPROVED 2026-12-10).
