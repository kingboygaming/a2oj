# DNA_FUSION_RISK_AUDIT.md

## DNA ZOO — Audit rủi ro hệ thống DNA Fusion

> Đánh giá độc lập dựa trên `DNA_FUSION_SYSTEM.md`, `CORE_GAMEPLAY_DESIGN.md`, `MVP_PROPOSAL.md`.

---

## 1. Đánh giá tổng quan

Hệ thống trait-based fusion là **hướng đúng** (REASONED): tốt hơn RNG thuần vì cho phép suy luận. Nhưng hiện mới là khung ý tưởng; chưa có luật xác định đủ chặt để tránh exploit, dead-end, hoặc cảm giác "giả chiều sâu".

## 2. Các vấn đề quan trọng

### F1 — Trait system có nguy cơ "rộng mà rỗng"
1. **Nhận định hiện tại:** DNA có Species/Source, Tier, Elements, Body Traits, Ability Traits, Size, Stability, Rarity Weight. (`DNA_FUSION_SYSTEM.md` mục 2)
2. **Vấn đề/rủi ro:** Nhiều thuộc tính nhưng chưa có quy tắc ưu tiên khi xung đột. Nếu mọi trait đều "có thể ảnh hưởng", hệ thống khó debug, khó cân bằng, khó giải thích cho người chơi.
3. **Mức độ nghiêm trọng:** **Critical**.
4. **Bằng chứng/lập luận:** Mục 3.1 nêu "mỗi nhóm trait lấy 1 trait từ A, 1 từ B..." nhưng không nêu khi nào lấy 1, khi nào bỏ, khi nào hợp nhất. (REASONED)
5. **Phương án thay thế:**
   - F1-Alt1: MVP chỉ dùng 4 trục: **Element, Body Archetype, Signature Trait, Rarity Tier**.
   - F1-Alt2: Giữ nhiều trait nhưng chia "Core" (ảnh hưởng kết quả) và "Flavor" (chỉ ảnh hưởng visuals).
   - F1-Alt3: Rule-based matrix nhỏ cho 12–16 DNA, không tuyên bố hệ thống tổng quát.
6. **Khuyến nghị cuối cùng:** F1-Alt2/F1-Alt3 cho MVP. Công bố rõ cho người chơi 2–3 trục quyết định thật. (REASONED)

### F2 — Quy tắc di truyền chưa đủ xác định để tạo dự đoán đáng tin
1. **Nhận định hiện tại:** Dự đoán hướng bằng body frame/trait/element/size. (`DNA_FUSION_SYSTEM.md` mục 3.1)
2. **Vấn đề/rủi ro:** Người chơi được hứa "suy luận một phần" nhưng nếu kết quả thực tế không nhất quán, niềm tin sẽ sập nhanh hơn RNG thuần.
3. **Mức độ nghiêm trọng:** **Critical**.
4. **Bằng chứng/lập luận:** Ví dụ Tiger+Eagle cho Gryphon Cub rất hay, nhưng chỉ là minh họa; không có bảng quy tắc hay xác suất lớp. (REASONED)
5. **Phương án thay thế:**
   - F2-Alt1: "Deterministic core + random skin": công thức quyết định species family, RNG chỉ quyết định variant/màu.
   - F2-Alt2: "Weighted pool with visible weights class" (Cao/Vừa/Thấp), không hiện %.
   - F2-Alt3: Cho phép "preview 2–3 outcomes có thể xảy ra" trước khi fuse.
6. **Khuyến nghị cuối cùng:** F2-Alt1 cho MVP. Người chơi cần cảm thấy "mình hiểu vì sao ra con này". (REASONED)

### F3 — Duplicate handling có thể phá economy
1. **Nhận định hiện tại:** Trùng chuyển thành DNA Shard/Research XP; sau N trùng tăng cơ hội variant. (`DNA_FUSION_SYSTEM.md` mục 7)
2. **Vấn đề/rủi ro:** Nếu shard quá generous, người chơi spam fusion rác để farm. Nếu quá keo, người chơi bực. Chưa có sink/use rõ cho shard.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Shard được nhắc nhưng không nằm trong economy chính (Coins/RP). (`CORE_GAMEPLAY_DESIGN.md` mục 4E)
5. **Phương án thay thế:**
   - F3-Alt1: Duplicate -> RP bonus nhỏ + Codex mastery progress.
   - F3-Alt2: Duplicate -> shard dùng để mua DNA cụ thể tier thấp.
   - F3-Alt3: Cho "release" đổi Coins, không thêm currency mới.
6. **Khuyến nghị cuối cùng:** MVP chọn F3-Alt1 hoặc F3-Alt3, tránh thêm currency thứ 3. (REASONED)

### F4 — Mutation có thể gây khó chịu nếu là "bad RNG"
1. **Nhận định hiện tại:** Mutation xuất hiện do low stability/element clash/random spike; có thể đổi visual/trait/value. (`DNA_FUSION_SYSTEM.md` mục 5)
2. **Vấn đề/rủi ro:** Người chơi ghép để đạt mục tiêu cụ thể nhưng bị mutation phá kết quả sẽ cảm thấy mất kiểm soát.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Có "stability meter" nhưng chưa có lựa chọn opt-in/opt-out. Random spike "không hoàn toàn kiểm soát" được liệt kê. (REASONED)
5. **Phương án thay thế:**
   - F4-Alt1: Mutation chỉ xảy ra khi người chơi bật "Unstable Mode" hoặc dùng catalyst.
   - F4-Alt2: Mutation luôn là nhánh thêm (variant bonus), không thay thế kết quả dự đoán.
   - F4-Alt3: Giữ random mutation nhưng bảo đảm "mutation luôn hiếm và luôn có giá trị".
6. **Khuyến nghị cuối cùng:** F4-Alt1 cho MVP. Bất ngờ phải do người chơi chấp nhận rủi ro. (REASONED)

### F5 — Đại Thú thiếu "progress clarity" ở cấp hệ thống
1. **Nhận định hiện tại:** Titan là discovery chain nhiều lớp (biome collection + core DNA + contract + lab level + fragment). (`DNA_FUSION_SYSTEM.md` mục 6)
2. **Vấn đề/rủi ro:** Chuỗi 5 bước hay nhưng dễ quá xa với MVP 1–2 habitats/12–16 DNA. Có thể thành mục tiêu nhìn thấy nhưng không chạm tới.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** MVP content nhỏ (2 habitats, 1 Titan). Điều kiện "đủ N sinh vật trong cùng biome/element family" có thể chiếm gần toàn bộ content. (REASONED)
5. **Phương án thay thế:**
   - F5-Alt1: MVP chỉ có **Titan Progress** (mảnh/blueprint), Titan thật để post-MVP.
   - F5-Alt2: 1 Titan "starter mythic" đạt được bằng 3 điều kiện rõ ràng.
   - F5-Alt3: Titan là biến thể cuối của một family, không phải hệ thống riêng.
6. **Khuyến nghị cuối cùng:** F5-Alt2. 1 Đại Thú đạt được trong MVP nhưng cần kế hoạch rõ. (REASONED)

### F6 — "Fusion Byproduct" đang mâu thuẫn nhẹ với economy đã chốt sơ bộ
1. **Nhận định hiện tại:** Có đề xuất byproduct khi trùng/unstable. (`DNA_FUSION_SYSTEM.md` mục 3.3, 7) Nhưng economy MVP chỉ nói Coins + RP. (`CORE_GAMEPLAY_DESIGN.md` mục 4E)
2. **Vấn đề/rủi ro:** Thêm shard/material làm tăng độ phức tạp UI/economy.
3. **Mức độ nghiêm trọng:** **Moderate**.
4. **Bằng chứng/lập luận:** Mâu thuẫn trực tiếp giữa hai tài liệu. (VERIFIED)
5. **Phương án thay thế:**
   - Dùng RP làm byproduct.
   - Dùng "DNA Fragment" chỉ là loại item trong inventory DNA, không phải currency thứ 3.
   - Bỏ byproduct, bảo đảm không trùng bằng deterministic recipe map nhỏ.
6. **Khuyến nghị cuối cùng:** Nếu MVP nhỏ deterministic, ưu tiên giảm trùng; nếu có trùng, thưởng RP/Coins, không thêm currency mới. (REASONED)

## 3. Exploit / tối ưu quá mức / kết quả vô nghĩa

| Tình huống | Mô tả | Mức độ | Phân loại | Giảm thiểu |
|---|---|---:|---|---|
| Brute-force combo | Thử mọi cặp vì không có chi phí quyết định | Critical | REASONED | Contract mục tiêu + chi phí/năng lượng fusion nhẹ hoặc limited attempts có ý nghĩa |
| Farm duplicate | Spam cặp rẻ nhất để lấy shard/RP | Major | REASONED | Diminishing returns theo cặp, cap thưởng trùng |
| Stability dump | Luôn chọn ổn định cao để lấy kết quả tốt nhất | Major | REASONED | Cho unstable mode phần thưởng độc quyền (mutant/variant) |
| "Vô nghĩa nhưng hợp lệ" outcome | Trait hợp luật nhưng hình/role không khác biệt | Major | REASONED | Mỗi species phải có signature cue + gameplay role |
| Dead-end tiến độ | Hết DNA/Coins mà không có nhiệm vụ hồi phục | Critical | REASONED | Guaranteed fallback mission/reward |
| Titan quá xa | Người chơi thấy tiến độ nhưng không thể hoàn thành | Major | REASONED | MVP Titan chain ngắn, 3 điều kiện rõ |

## 4. Câu hỏi cần chốt trước detailed design

- Fusion là deterministic theo recipe hay weighted?
- Có cho fusion giữa creature đã lai không ở MVP?
- Duplicate trả về cái gì? (RP/Coins/Shard item)
- Mutation là opt-in hay random?
- Có chi phí khi bấm Fuse không?
- Titan MVP là "đạt được" hay "chỉ mở tiến trình"?

## 5. Kết luận

Fusion system **đáng giữ hướng**, nhưng cần chuyển từ "concept thú vị" sang "rule set testable". Ưu tiên số 1: xác định **deterministic core + controlled randomness** và **economy cho duplicate/failure**.
