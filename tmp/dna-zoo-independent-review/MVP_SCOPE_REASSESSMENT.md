# MVP_SCOPE_REASSESSMENT.md

## DNA ZOO — Đánh giá lại phạm vi MVP

> Đánh giá `MVP_PROPOSAL.md` theo tiêu chí: kiểm chứng giả thuyết, scope sản xuất, khả thi web.

---

## 1. Kết luận

**MVP hiện tại: hơi rộng về content và chưa sắc về giả thuyết kiểm chứng.** (REASONED)

MVP đề xuất 12–16 DNA, 20–30 sinh vật, 2 habitats, 1 Đại Thú, economy, save/load, onboarding, codex, mutation... có thể làm được nếu team đủ lớn và art pipeline 2D rất gọn, nhưng rủi ro là "nhiều thứ có, không thứ nào đủ đã". 

## 2. Đánh giá từng thành phần đề xuất

| Thành phần | Đánh giá | Lý do | Mức độ |
|---|---|---|---|
| 2-slot fusion | Giữ | Tối thiểu để test core loop | Essential |
| 12–16 DNA | Hơi nhiều cho slice đầu | 8–10 DNA đủ tạo ma trận combo testable | Important/Adjust |
| 20–30 sinh vật | Rủi ro cao | Cần asset/readability/QA cho từng con | Adjust down |
| 2 habitats | Có thể giữ nếu đơn giản | Tạo cảm giác zoo + biome contrast | Important |
| Coins + RP | Có thể giữ nhưng cần vai trò rõ | 2 currency ổn nếu sink/source rõ | Important |
| Codex + hint | Giữ | Trực tiếp kiểm chứng discovery | Essential |
| 1 Đại Thú mục tiêu | Giữ dạng tiến trình, cân nhắc chưa cần full reveal asset nặng | Tạo mục tiêu dài | Important |
| Save/load | Giữ | Không có thì không test retention | Essential |
| Basic onboarding | Giữ | Cần cho first 5 minutes | Essential |
| Missions/contracts | Nên thêm nhẹ | Thiếu thì loop thiếu mục tiêu | Important (bổ sung) |
| Duplicate->shard | Nên chốt cơ chế | Nguy cơ frustration/economy | Essential decision |

## 3. Vấn đề MVP hiện tại

### M1 — MVP chưa định nghĩa "vertical slice"
1. **Nhận định hiện tại:** MVP liệt kê feature list. 
2. **Vấn đề/rủi ro:** Có thể hoàn thành feature rời rạc nhưng không tạo được 1 vòng lặp chơi hoàn chỉnh.
3. **Mức độ nghiêm trọng:** **Critical**.
4. **Bằng chứng/lập luận:** Chưa có câu "player có thể làm X trong 10 phút và muốn quay lại vì Y". (REASONED)
5. **Phương án thay thế:** Định nghĩa vertical slice theo session script.
6. **Khuyến nghị cuối cùng:** Dùng MVP-Slice bên dưới. (REASONED)

### M2 — Content count có thể vượt năng lực art
1. **Nhận định hiện tại:** 18–28 base + 6–12 variants + 1 Titan. 
2. **Vấn đề/rủi ro:** Dù 2D, mỗi creature vẫn cần concept, silhouette, idle, reveal, icon, codex entry, habitat fit.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Tài liệu chưa có evidence năng lực sản xuất. (UNKNOWN)
5. **Phương án thay thế:** Cắt còn 12–18 discoveries; dùng family variants.
6. **Khuyến nghị cuối cùng:** MVP nhỏ hơn, đẹp hơn, hoàn chỉnh hơn. (REASONED)

### M3 — Thiếu lớp mục tiêu/quay lại
1. **Nhận định hiện tại:** Có missions "nên có nếu còn budget".
2. **Vấn đề/rủi ro:** Không có mission/contract thì người chơi tự nghĩ mục tiêu, khó với casual.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Loop hiện dựa vào tự khám phá; không có quest structure. (REASONED)
5. **Phương án thay thế:** 3 contract đơn giản + 1 milestone chain.
6. **Khuyến nghị cuối cùng:** Đưa "simple contracts/goals" vào Essential. (REASONED)

## 4. Đề xuất MVP thay thế (MVP-Slice)

### Mục tiêu kiểm chứng
- Người chơi hiểu fusion trong 2 phút.
- Người chơi tự chọn combo có lý do (không chỉ bấm ngẫu nhiên).
- Người chơi thấy kết quả có giá trị dù trùng.
- Người chơi có mục tiêu quay lại.

### Scope MVP-Slice

| Hạng mục | Phạm vi | Mục tiêu kiểm chứng |
|---|---|---|
| DNA | 8–10 DNA starter + unlockable | Đủ combo mà không quá tải |
| Fusion | 2-slot, deterministic core + variant nhẹ | Kiểm chứng "đọc được luật" |
| Outcome | 12–18 discovered forms (gồm 4–6 variants) | Kiểm chứng discovery cảm xúc |
| Mutation | 1 cơ chế opt-in đơn giản (unstable toggle hoặc catalyst) | Kiểm chứng risk/reward |
| Zoo | 1 biome chính + 6–8 slots + storage | Kiểm chứng fantasy sở thú |
| Goal | 3 contracts + 1 Titan progress bar | Kiểm chứng mục tiêu/quay lại |
| Economy | Coins + RP; duplicate -> RP | Kiểm chứng không bí |
| Codex | silhouette/hint/discovered | Kiểm chứng săn công thức |
| Save | local save | Kiểm chứng return session |
| Onboarding | guided first fusion | Kiểm chứng first 5 minutes |

### Cắt khỏi MVP-Slice
- Đại Thú full reveal nếu asset đắt (giữ blueprint/progress).
- Habitat thứ 2 nếu chưa có art.
- Visitor system.
- Decoration grid.
- Daily login.

## 5. Tiêu chí pass/fail cho playtest nội bộ (chưa có số liệu)

- Pass nếu người chơi mới giải thích được "vì sao mình chọn combo đó". (ASSUMPTION)
- Pass nếu trùng lặp không khiến người chơi muốn dừng ngay. (ASSUMPTION)
- Pass nếu người chơi nhắc lại ít nhất 1 sinh vật/điều ước khám phá tiếp theo. (ASSUMPTION)
- Fail nếu phần lớn hành động là "bấm thử bừa". (REASONED)

## 6. Khuyến nghị cuối cùng

- **Không mở rộng MVP hiện tại.** Cắt content, tăng rõ mục tiêu.
- Giữ D10-A nhưng diễn giải lại thành **"vertical slice nhỏ, hoàn chỉnh"**.
- Chốt D4 (duplicate/byproduct) và D6 (no hard timer) cùng lúc với MVP slice.
