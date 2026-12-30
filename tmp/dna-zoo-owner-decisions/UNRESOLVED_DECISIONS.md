# UNRESOLVED_DECISIONS.md

## DNA ZOO — Unresolved Decisions

| ID | Trạng thái | Lý do chưa chốt | Cần Owner làm gì |
|---|---|---|---|
| D1 | APPROVED | Đã chốt D1-A' + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D2 | APPROVED | Đã chốt D2-A2 + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D3 | APPROVED | Đã chốt D3-A1 + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D4 | APPROVED | Đã chốt D4-A + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D5 | APPROVED | Đã chốt D5-A' + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D6 | APPROVED | Đã chốt D6-A + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D7 | APPROVED | Đã chốt D7-A + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D8 | APPROVED | Đã chốt D8-A + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D9 | APPROVED | Đã chốt D9-A (ràng buộc D10) + điều kiện | Không cần; chỉ xem lại nếu có mâu thuẫn |
| D10 | APPROVED | Đã chốt D10-A' + phạm vi/giới hạn | Không cần; chỉ xem lại nếu có mâu thuẫn |

### Owner Decision Workshop — Pre-implementation (OD)

| ID | Trạng thái | Lý do chưa chốt | Cần Owner làm gì |
|---|---|---|---|
| OD-01 | APPROVED | Owner duyệt A + D (2026-12-10): matrix 10/18/17 + 8 starter/2 RP unlock là source of truth M1; tên/lore/flavor provisional | Không cần; chỉ xem lại nếu đổi cơ chế form |
| OD-02 | APPROVED | Owner duyệt A + A1 (2026-12-10): exact-first + fallback deterministic; pool F01–F15; F16/F17 chỉ qua recipe; không self-fusion; preview High/Medium/Low heuristic. **K-1 đã đóng** | Không cần; chỉ xem lại nếu playtest đòi đổi luật resolver/preview |
| OD-03 | APPROVED | Owner duyệt A + A1 (2026-12-10): giữ số §9; duplicate theo form 9/8; diminishing + floor min 1; Deep Scan 10 RP × 3 hint; bỏ Research Grant. **K-3 đóng** (generous-by-design, mở lại M2 nếu playtest xấu) | Không cần; chỉ xem lại nếu tuning vi phạm bất biến (phải trình) |
| OD-04 | APPROVED | Owner duyệt A + A1 (2026-12-10): 3 goals (2 Research + 1 Exhibit); target/unlock/reward nguyên; claim thủ công, idempotent; C3 chỉ 60 Coins; **K-2 đóng** bằng design statement (mở lại M2 nếu playtest xấu); T2/T1 → OD-05 | Không cần; chỉ xem lại nếu đổi target/claim/reward (phải trình) |
| OD-05 | PENDING | Chưa chốt T1–T3 conditions/reveal/reward; chưa rõ T1–T3 có tuần tự | Duyệt A / B / C |
| OD-06 | PENDING | Chưa chốt screen set/IA/low-fi flow | Duyệt A / B / C |
| OD-07 | PENDING | Chưa chốt app root/stack/save schema và mức đụng repo A2OJ | Duyệt A / B / C |
| OD-08 | PENDING | Chưa chốt prototype fidelity | Duyệt A / B / C |
| OD-09 | PENDING | Chưa cấp Implementation Gate (chỉ M1) | Cấp / từ chối / hoãn |

**Design debt đang mở (không phải quyết định đã giải quyết):**
- **K-1 — ĐÃ ĐÓNG tại OD-02 (2026-12-10):** pool fallback cố định F01–F15; F16/F17 chỉ qua exact recipe + goal gate → D09 độc quyền F10 (+F16), D10 độc quyền F17.
- **K-2 — ĐÃ ĐÓNG tại OD-04 (2026-12-10):** 3 goals là la bàn đầu game, không phải progression dài hạn; hoàn thành sau ~3 fusion là chủ đích MVP (giả định cần playtest). Điều kiện mở lại: M2 nếu người chơi thấy goals kết thúc quá nhanh/không đủ định hướng/mất động lực.
- **K-3 — ĐÃ ĐÓNG tại OD-03 (2026-12-10):** MVP generous-by-design; RP là nhịp mở khoá, không phải gate; D09 50/D10 80 giữ nguyên; không thêm sink. Điều kiện mở lại: M2 nếu playtest cho thấy người chơi bỏ qua D09/D10 hoặc thấy unlock vô nghĩa.

**Ghi chú:** Không còn quyết định D1-D10 nào ở trạng thái PENDING/AWAITING_OWNER. OD-01, OD-02, OD-03, OD-04 đã APPROVED; OD-05…OD-09 vẫn PENDING và chặn Implementation Gate. Các nội dung chi tiết chưa được Owner phê duyệt (style bible, UI layout, balancing numbers, Titan lore/asset cụ thể, integration implementation...) được liệt kê trong `APPROVED_CORE_RULES.md` và `DNA_ZOO_CONSOLIDATED_OWNER_DECISION_BASELINE.md`.
