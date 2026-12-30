# CORE_GAMEPLAY_CRITIQUE.md

## DNA ZOO — Phản biện gameplay cốt lõi

> Đánh giá độc lập dựa trên `CORE_GAMEPLAY_DESIGN.md`, `ZOO_MANAGEMENT_DESIGN.md`, `MVP_PROPOSAL.md`.

---

## A. Audit vòng lặp gameplay

### Vấn đề A1 — Vòng lặp "chọn 2 DNA -> chờ kết quả" thiếu quyết định có ý nghĩa
1. **Nhận định hiện tại:** Core loop đề xuất fusion-first; người chơi chọn 2 DNA, xem dự đoán mờ, bấm Fuse, nhận kết quả, đặt vào zoo, nhận tài nguyên. (`CORE_GAMEPLAY_DESIGN.md` mục 1-4)
2. **Vấn đề/rủi ro:** Quyết định chính hiện là "thử combo nào". Khi người chơi đã thử vài lần, hành vi tối ưu có thể trở thành brute-force thử mọi cặp. Điều này yếu về agency và dễ nhàm.
3. **Mức độ nghiêm trọng:** **Critical**.
4. **Bằng chứng/lập luận:** Tài liệu có "dự đoán mờ" nhưng chưa có cơ chế trade-off (chi phí, rủi ro, mục tiêu). Không có ràng buộc khiến lựa chọn A tốt hơn B ngoài tò mò. (REASONED)
5. **Phương án thay thế:**
   - A1-Alt1: Thêm **Fusion Intent** (mục tiêu): người chơi chọn mục tiêu như "ổn định/đột biến/size lớn" bằng catalyst nhỏ hoặc lab mode, tạo trade-off.
   - A1-Alt2: Thêm **Contract/Order** ("khách tham quan cần sinh vật có trait Swift + Water") để fusion phục vụ mục tiêu.
   - A1-Alt3: Giới hạn "fusion slot" theo phiên nhưng cho preview mạnh hơn; người chơi phải chọn combo đáng thử.
6. **Khuyến nghị cuối cùng:** Giữ fusion-first, nhưng thêm 1 lớp quyết định nhẹ ở MVP: **mission/contract + stability/mutation toggle đơn giản**. (REASONED)

### Vấn đề A2 — Sở thú chưa tạo vai trò gameplay thực sự
1. **Nhận định hiện tại:** Zoo là "showcase + light management + progression gate", comfort 3 mức, income nhẹ. (`ZOO_MANAGEMENT_DESIGN.md`)
2. **Vấn đề/rủi ro:** Nếu chỉ đặt sinh vật vào slot để nhận income, zoo sẽ thành menu kho đồ. Người chơi không có lý do bố trí.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Các hành động chính là place/move/store/view; visitor chỉ abstract; decoration optional. Chưa có mục tiêu bố trí (set bonus, appeal threshold, exhibit theme). (REASONED)
5. **Phương án thay thế:**
   - A2-Alt1: **Exhibit Goals**: mỗi habitat có mục tiêu "3 sinh vật Nature", "1 sinh vật có Wing" -> thưởng DNA/slot.
   - A2-Alt2: **Appeal milestones**: mốc appeal mở khóa cụ thể (DNA pack, biome).
   - A2-Alt3: Bỏ zoo map ở MVP, dùng "collection board" đơn giản (tốn ít hơn nhưng mất fantasy sở thú).
6. **Khuyến nghị cuối cùng:** Chọn A2-Alt1 + A2-Alt2 mức rất nhẹ. Không cần tycoon, nhưng phải có mục tiêu bố trí rõ. (REASONED)

### Vấn đề A3 — Động lực chơi lại sau 30–60 phút chưa đủ chắc
1. **Nhận định hiện tại:** Loop dài hạn dựa vào hoàn thành bộ sưu tập, mở DNA tier, săn công thức, săn Đại Thú. (`CORE_GAMEPLAY_DESIGN.md` mục 5, 7)
2. **Vấn đề/rủi ro:** Khi đã khám phá phần lớn combo tier thấp, người chơi có thể rơi vào "không còn DNA mới để thử". Nguồn DNA acquisition đang mơ hồ.
3. **Mức độ nghiêm trọng:** **Critical**.
4. **Bằng chứng/lập luận:** Bảng acquisition liệt kê nguồn nhưng chưa chốt nguồn chính, nhịp, chi phí, hay cơ chế bảo đảm tiến triển. Không có daily loop rõ. (REASONED)
5. **Phương án thay thế:**
   - A3-Alt1: **Research Contracts** 3 nhiệm vụ ngắn cố định/ngày hoặc theo phiên.
   - A3-Alt2: **DNA Shop xoay vòng** bằng Coins/RP.
   - A3-Alt3: **Expedition cooldown ngắn** (5-15 phút, PENDING) — chỉ nếu Owner chấp nhận timer nhẹ.
6. **Khuyến nghị cuối cùng:** MVP dùng A3-Alt1 + A3-Alt2, tránh cooldown dài. Cần sơ đồ nguồn DNA tối thiểu. (REASONED)

### Vấn đề A4 — Phiên chơi ngắn có tiến triển nhưng rủi ro "quá đơn giản"
1. **Nhận định hiện tại:** Phiên 5–10 phút với 1–3 fusion, mở slot, nhận tài nguyên. (`CORE_GAMEPLAY_DESIGN.md` mục 1, 5)
2. **Vấn đề/rủi ro:** Tiến triển ngắn tốt cho web, nhưng nếu mỗi phiên chỉ là bấm fuse rồi xem số tăng, chiều sâu cảm nhận thấp.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Không có puzzle/constraint ngoài compatibility mờ. Codex hint tốt nhưng chưa thành gameplay. (REASONED)
5. **Phương án thay thế:**
   - A4-Alt1: Mỗi phiên có 1 "mục tiêu khám phá" được gợi ý bởi Codex.
   - A4-Alt2: Fusion có "risk meter" rõ (ổn định cao = dễ đoán, ổn định thấp = dị biến cao).
   - A4-Alt3: Thêm mini "care" interaction bắt buộc (không khuyến nghị).
6. **Khuyến nghị cuối cùng:** A4-Alt1 + A4-Alt2. Giữ session ngắn nhưng có 1 quyết định thật. (REASONED)

## B. Hai hướng gameplay thay thế (theo yêu cầu)

### Alternative G1 — "Zoo Contract Fusion" (Fusion-first có mục tiêu)
- **Mô tả:** Người chơi nhận contract từ sở thú (cần sinh vật có biome/trait/size nhất định). Fusion là công cụ hoàn thành contract. Zoo là bảng trưng bày contract.
- **Ưu điểm:** Tạo quyết định có ý nghĩa; gắn zoo vào gameplay; dễ làm UI web.
- **Nhược điểm:** Có nguy cơ thành "đơn hàng fetch quest" lặp.
- **Khi phù hợp:** Nếu muốn giữ fusion-first nhưng tăng mục tiêu.
- **Đánh giá:** **Khuyến nghị mạnh** làm lớp MVP. (REASONED)

### Alternative G2 — "Exhibit Builder Lite" (Zoo-first nhẹ)
- **Mô tả:** Người chơi xây exhibit theo bộ theme (Rừng, Sa mạc, Biển). DNA/fusion là cách tạo sinh vật phù hợp theme. Tiến trình mở theo điểm exhibit.
- **Ưu điểm:** Zoo có vai trò thật; phù hợp fantasy sở thú.
- **Nhược điểm:** Giảm độ "đột phá" của DNA; cần cân bằng layout/appeal.
- **Khi phù hợp:** Nếu Owner muốn cảm giác xây sở thú mạnh hơn khám phá công thức.
- **Đánh giá:** Phương án tốt cho nhánh sản phẩm khác, không nên thay fusion-first hoàn toàn ở MVP. (REASONED)

## C. Kết luận gameplay

- **Giữ:** Fusion-first, discovery, Codex, Titan milestone, session ngắn.
- **Sửa bắt buộc:** thêm mục tiêu/decision layer, đóng vòng DNA economy, làm zoo có objective.
- **Không nên chốt hiện trạng:** D1-A "Fusion-first" có thể giữ, nhưng chỉ khi kèm điều kiện thiết kế decision layer.
