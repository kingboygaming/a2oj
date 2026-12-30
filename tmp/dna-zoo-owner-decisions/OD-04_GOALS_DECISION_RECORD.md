# OD-04 — Goals, Unlock Order, Claim, K-2 Decision Record

## Metadata
- **Decision ID:** OD-04
- **Title:** 3 goals (2 Research + 1 Exhibit), targets, unlock order, manual claim, reward IDs, K-2 closure, C3/Titan boundary
- **Date/Session:** 2026-12-10 (Owner Decision Workshop — Pre-implementation)
- **Status:** APPROVED
- **Owner confirmation:** (tóm tắt sát nguyên văn; toàn bộ điều kiện được giữ nguyên)

> **OD-04 = A + A1**, chấp thuận gói đề xuất của FABLE, với các điều kiện:
> 1. **Cấu trúc:** đúng **3 goals** — 2 Research + 1 Exhibit. Không goal thứ 4, item quest, fetch quest hay hệ thống nhiệm vụ phụ. Goals là **la bàn đầu game** (dạy Fusion → Discovery → Exhibit).
> 2. **Target giữ nguyên:** C1 `KeenSight` + `Swift`; C2 `Armored` + `Regenerative`; C3 trưng bày 3 forms, ≥2 element khác nhau, ≥1 form `Regenerative`. Không tự đổi target/trait/điều kiện reachability đã kiểm trong OD-01.
> 3. **Unlock order:** C1 từ đầu; C2 sau discovery đầu; C3 sau 3 discoveries. Không kéo dài C3 bằng điều kiện mới.
> 4. **Claim & reward:** claim **thủ công**; không expiry/timer; mỗi goal nhận một lần; reward ID `goal:C1`, `goal:C2`, `goal:C3`; reward **30 RP / 40 Coins / 60 Coins**; claim idempotent (reload/gửi lại/claim đồng thời không cộng trùng).
> 5. **Hint:** C1 → F16, C2 → F13, C3 → F17; chỉ định hướng, không lộ tên form chưa discovered, không hiển thị đáp án trực tiếp.
> 6. **K-2 đóng bằng tuyên bố thiết kế:** "Ba goals là la bàn đầu game, không phải progression dài hạn." Hoàn thành cả ba sau ~3 fusion là **chủ đích** của MVP. **Không** tuyên bố nhịp này đã được chứng minh thú vị; đây là **giả định cần playtest**. **Mở lại ở M2** nếu người chơi thấy goals kết thúc quá nhanh/không đủ định hướng/mất động lực; không tự thêm goal/hệ thống progression trước khi có dữ liệu.
> 7. **Titan:** C3 chỉ trả **60 Coins**; **không** trực tiếp cấp Titan step/currency. Giữ ghi nhận **T2 có thể đạt trước T1** theo dữ liệu hiện tại; chuyển toàn bộ thresholds/thứ tự T1–T3/điều kiện T2 sang **OD-05**.
> 8. **Không phê duyệt:** Titan (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09). Không đổi OD-01/OD-02/OD-03 hay D1–D10. Không thêm currency/timer/goal/hệ thống ngoài MVP.
> 9. **Yêu cầu:** tạo record, đồng bộ 5 tài liệu quyết định + baseline; cập nhật gameplay/content matrix/technical/QA; kiểm tra reachability, unlock order, reward ID, claim idempotency, nhất quán OD-01–OD-03. Không code/prototype/sửa A2OJ/mở gate.

## 1. Problem statement
- **Câu hỏi:** Chốt nội dung 3 goals (loại, target, thứ tự mở, claim, reward, hint) và xử lý K-2.
- **Vì sao cần bây giờ:** M1 cần goal logic/UI; test G-series cần expected; K-2 đã định lượng được (3 goals xong quá sớm).
- **Nếu chưa quyết định:** Goal không có expected; reward dễ lệch OD-03; C3/T2 dễ chồng lấn Titan.
- **In scope:** 3 goals, target, unlock order, claim, reward + reward ID, hint mapping, K-2, boundary với Titan.
- **Out of scope:** Titan thresholds/reveal/order (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09).

## 2. Dependencies
- **Phụ thuộc vào:** OD-01 (matrix + trait/form), OD-03 (reward numbers + idempotency), D5-A' (Research/Contract + Exhibit; ≤3 goals; trait/element), D10-A' (3 goals nhẹ).
- **Bị ảnh hưởng:** OD-05 (T2/T1), M1 goal UI/logic, M2 playtest, economy timing (C1 30 RP).
- **Mâu thuẫn cần kiểm tra:** không mâu thuẫn D1–D10; OD-04 không đổi content/resolver/economy numbers.

## 3. Sources consulted
| Nguồn | Mục liên quan | Ghi chú |
|---|---|---|
| `tmp/dna-zoo-preproduction/02_GAMEPLAY_SPECIFICATION.md` | §10 goals, §11 zoo, §13 Titan | nguồn target/reward |
| `tmp/dna-zoo-preproduction/03_CONTENT_MATRIX_PROPOSAL.md` | §6 goals, §8 reachability | nguồn reachability |
| `tmp/dna-zoo-preproduction/05_TECHNICAL_ARCHITECTURE.md` | §8 goals module | contract |
| `tmp/dna-zoo-preproduction/07_QA_AND_ACCEPTANCE_PLAN.md` | G-series | test |
| `tmp/dna-zoo-preproduction/08_OWNER_DECISION_GAPS.md` | OD-04 | options/đề xuất |
| `tmp/dna-zoo-owner-decisions/OD-01_*`, `OD-03_*` | matrix/economy | ràng buộc |

## 4. Options (đã trình bày Owner)
| Option | Mô tả | Ưu điểm | Hạn chế | Rủi ro | Đảo ngược được? |
|---|---|---|---|---|---|
| **A + A1 (được chọn)** | Giữ 3 goals/target/unlock/reward; claim thủ công; K-2 đóng bằng design statement; C3 60 Coins, không cấp Titan step | Không đổi số; giữ nhịp D09; đúng D5-A' | Goals kết thúc sớm; T2 có thể trước T1 | Người chơi thấy hết goal sau ~3 fusion | Có, trước M2 |
| A + A2 | C3 sau 6 discoveries, ≥3 element, ≥2 Regenerative | Exhibit trải dài hơn | Không sửa T2/T1; dễ thành checklist | C3 thành điều kiện kỹ thuật | Có |
| B | 1 Research + 2 Exhibit | Cân bằng loại goal | Phải viết lại C2/C3 + reward | Lặp ý, tăng bookkeeping | Có |
| C | Viết lại target sâu hơn | Tăng khám phá | Starter matrix vẫn đạt sớm; dễ task-list | Kẹt vì không hiểu trait | Có |
| D | Giảm còn 2 goals | — | Trái D10-A' (3 goals) | Giảm scope vô ích | Không nên |

## 5. Evaluation (VERIFIED bằng matrix + onboarding)
- Recipe exact chỉ dùng D01–D08: **9** (F02, F03, F04, F05, F06, F07, F11, F13, F14).
- C1 (`KeenSight` + `Swift`): F01, F04, F16 — **chỉ F04** đạt bằng starter.
- C2 (`Armored` + `Regenerative`): F03, F06, F07, F13, F17 — **4 form starter**.
- Onboarding: fusion đầu `D01+D05 → F11` (Swift, Regenerative); C2 mở sau discovery #1.
- C2 xong ở tổng fusion **#2** (`D03+D05 → F03`); C1 xong ở **#3** (`D02+D04 → F04`); C3 xong ngay sau #3 khi trưng bày F11/F03/F04 (Water/Air/Earth/Nature, có Regenerative).
- **K-2:** cả 3 goals xong ở tổng fusion **#3** (onboarding + 2 fusion người chơi).
- **T2 (2/3 goals) có thể đạt ở #3, trước T1 (6 forms).**
- Reward: 30 RP / 40 Coins / 60 Coins = 100 Coins + 30 RP, khớp OD-03; C1 30 RP góp phần mở D09.

## 6. Recommendation (đã đưa, Owner quyết định)
- **Khuyến nghị FABLE:** A + A1 — giữ nguyên goals; claim thủ công; K-2 đóng bằng design statement; C3 60 Coins, không cấp Titan step; chuyển T2/T1 sang OD-05.
- **Đánh đổi:** chấp nhận goals ngắn để giữ vai trò la bàn và không thêm hệ thống; đổi lại goal không phải progression dài hạn.
- **Lưu ý:** K-2 đóng bằng **quyết định thiết kế**, không phải bằng dữ liệu playtest; điều kiện mở lại M2 đã được Owner ghi.

## 7. Owner decision
- **Lựa chọn Owner:** **OD-04 = A + A1 — APPROVED** (2026-12-10).
- **Nội dung Owner xác nhận:** xem Metadata (tóm tắt sát nguyên văn).
- **Điều kiện Owner nêu:** đúng 3 goals (2 Research + 1 Exhibit); target giữ nguyên; unlock C1/C2/C3 như cũ; claim thủ công, không expiry, reward một lần, ID `goal:C1/C2/C3`, 30 RP/40 Coins/60 Coins, idempotent; hint F16/F13/F17 không lộ tên; K-2 đóng bằng design statement + giả định cần playtest + mở lại M2; C3 chỉ 60 Coins, không cấp Titan step, T2/T1 chuyển OD-05; không duyệt OD-05…OD-09; không đổi OD-01/02/03, D1–D10.

## 8. Impact & consistency check
- **Ảnh hưởng:** goal logic/UI có expected; OD-05 nhận bài toán T2/T1; OD-06 dựng goal card/claim; OD-03 giữ nguyên reward.
- **MVP scope:** không đổi D10-A'; đúng 3 goals.
- **Mâu thuẫn phát hiện:** không có với D1–D10, OD-01, OD-02, OD-03. **K-2 đã đóng bằng quyết định thiết kế** (mở lại M2 nếu playtest xấu). T2/T1 lệch thứ tự là **nợ chuyển OD-05**, không tự sửa.
- **Cần mở lại quyết định nào không:** không; có điều kiện mở lại K-2 ở M2 theo yêu cầu Owner.

## 9. Follow-up actions
- [x] Tạo decision record OD-04.
- [x] Cập nhật OWNER_DECISION_LOG.
- [x] Cập nhật APPROVED_CORE_RULES / UNRESOLVED_DECISIONS.
- [x] Cập nhật DECISION_DEPENDENCY_MAP.
- [x] Đồng bộ Consolidated Owner Decision Baseline.
- [x] Cập nhật `02 §10` (C3 reward, claim/idempotency, K-2), `03 §6`, `05 §8`, `07` G-series.
- [x] Cập nhật trạng thái OD-04 trong tài liệu pre-production liên quan.
- [ ] Owner xem xét OD-05 (PENDING).
