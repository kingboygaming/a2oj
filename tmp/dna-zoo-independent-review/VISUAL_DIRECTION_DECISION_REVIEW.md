# VISUAL_DIRECTION_DECISION_REVIEW.md

## DNA ZOO — Đánh giá độc lập quyết định 2D / 2.5D / 3D

> Không ưu tiên 2.5D chỉ vì tài liệu concept khuyến nghị. Đánh giá lại từ góc gameplay, sản xuất, web performance, A2OJ.

---

## 1. Bối cảnh đã xác minh / giả định

- **VERIFIED:** A2OJ là web app Next.js (`package.json`, `README.md`). Repo có `three`, `@react-three/fiber`, `@react-three/drei` trong dependencies. Có route `src/app/chess` và các route game-like khác (`battle`, `gacha`, `world`).
- **ASSUMPTION:** Team nhỏ/vừa, chưa có pipeline 3D creature production hoàn chỉnh. Ưu tiên ship MVP web ổn định hơn là wow visual.
- **ASSUMPTION:** Thiết bị mục tiêu gồm laptop học sinh và có thể cả máy/điện thoại yếu.
- **UNKNOWN:** Năng lực art thực tế, ngân sách, thời gian, có animator/3D artist hay không.

## 2. Các phương án được đánh giá

| Mã | Phương án | Mô tả |
|---|---|---|
| V1 | 2D flat/board | Zoo dạng board/card/scene 2D, UI rõ, sprite đơn giản |
| V2 | 2D có chiều sâu (parallax/layered) | 2D nhưng có lớp nền/foreground, camera pan nhẹ, cảm giác chiều sâu giả |
| V3 | 2.5D isometric/layered | Tile/isometric diorama, sinh vật 2D trong không gian giả 3D |
| V4 | 3D low-poly stylized (scope nhỏ) | 3D thật nhưng low-poly, ít sinh vật, camera cố định |
| V5 | Full 3D (orbit/free camera) | 3D đầy đủ, camera tự do/orbit, scale lớn |

## 3. Bảng trọng số

### 3.1. Trọng số tiêu chí

| Tiêu chí | Trọng số | Cơ sở | Phân loại |
|---|---:|---|---|
| Gameplay suitability (fusion + zoo + codex) | 20% | Core loop phải rõ, dễ thao tác trên web | REASONED |
| Creature readability/scalability | 15% | Game dựa trên nhiều sinh vật lai; phải đọc được DNA | REASONED |
| Production cost & speed | 15% | MVP bị giới hạn bởi asset; chưa có budget evidence | ASSUMPTION |
| Browser performance & device reach | 15% | A2OJ là web học sinh, không được làm nặng | REASONED |
| A2OJ integration risk | 10% | Module giải trí không được ảnh hưởng core | REASONED |
| Biểu cảm Đại Thú / wow moment | 10% | Đại Thú là milestone cảm xúc | REASONED |
| Animation/visual feedback | 8% | Fusion reveal cần "đã" | REASONED |
| Extensibility (thêm content sau MVP) | 7% | Game sống nhờ content mới | REASONED |

**Ghi chú:** Trọng số là giả định quản lý sản phẩm (ASSUMPTION). Nếu Owner ưu tiên "wow visual" hơn "ship nhanh/nhiều content", cần tăng trọng số "Đại Thú wow" và "Animation" lên, giảm "Production cost & speed".

### 3.2. Chấm điểm (0–10)

| Tiêu chí | W | V1 2D flat | V2 2D depth | V3 2.5D iso | V4 3D low-poly | V5 Full 3D |
|---|---:|---:|---:|---:|---:|---:|
| Gameplay suitability | 20 | 8.5 | 8.5 | 8.0 | 6.5 | 5.5 |
| Creature readability/scalability | 15 | 8.5 | 8.5 | 7.5 | 6.0 | 5.0 |
| Production cost & speed | 15 | 9.0 | 8.0 | 6.5 | 4.5 | 2.5 |
| Browser performance & device reach | 15 | 9.5 | 9.0 | 8.0 | 6.0 | 4.5 |
| A2OJ integration risk | 10 | 9.0 | 8.5 | 8.0 | 6.0 | 4.5 |
| Đại Thú / wow moment | 10 | 6.0 | 7.0 | 8.0 | 8.5 | 9.0 |
| Animation/visual feedback | 8 | 7.0 | 7.5 | 8.0 | 8.0 | 8.5 |
| Extensibility | 7 | 9.0 | 8.5 | 7.0 | 5.0 | 3.5 |
| **Điểm có trọng số / 10** | 100 | **8.44** | **8.23** | **7.63** | **6.16** | **4.99** |

### 3.3. Diễn giải

- **V1 thắng** vì tối ưu cho MVP web, content scale, và rủi ro thấp. (REASONED)
- **V2 rất gần V1** và có thể tốt hơn nếu Owner muốn "cảm giác sở thú" hơn mà vẫn giữ pipeline 2D. (REASONED)
- **V3 không tệ**, nhưng bị trừ ở production consistency, asset cost, scalability. Nó chỉ nên thắng khi team có năng lực art isometric rõ ràng và chấp nhận giảm số lượng sinh vật.
- **V4 chỉ phù hợp** khi cắt mạnh scope (rất ít sinh vật) và có team 3D.
- **V5 không phù hợp MVP**.

## 4. Audit các nhận định trong tài liệu gốc

### Vấn đề V-1 — Khuyến nghị 2.5D có thể là "đẹp trên giấy"
1. **Nhận định hiện tại:** `VISUAL_DIRECTION_COMPARISON.md` chấm 2.5D là "Best overall (PENDING)". 
2. **Vấn đề/rủi ro:** Điểm 2.5D cao ở cảm giác sở thú, nhưng tài liệu chưa cân nặng đủ cho rủi ro sản xuất isometric và số lượng sinh vật.
3. **Mức độ nghiêm trọng:** **Major**.
4. **Bằng chứng/lập luận:** Tài liệu tự nêu rủi ro sort order/perspective nhất quán/asset nhiều lớp, nhưng vẫn kết luận "best overall". (VERIFIED từ tài liệu)
5. **Phương án thay thế:** Chọn V1/V2 cho MVP; chỉ chọn V3 khi có style test isometric.
6. **Khuyến nghị cuối cùng:** Đổi khuyến nghị mặc định thành **V1 hoặc V2 cho MVP; V3 là phương án nâng nếu art team tự tin**. (REASONED)

### Vấn đề V-2 — "Three.js đã có trong repo" dễ bị hiểu sai
1. **Nhận định hiện tại:** Tài liệu gốc nêu có `three/r3f/drei` nhưng không tự kết luận 3D.
2. **Vấn đề/rủi ro:** Người đọc sau có thể dùng đây làm lý do chọn 3D.
3. **Mức độ nghiêm trọng:** **Moderate**.
4. **Bằng chứng/lập luận:** `package.json` có three deps (VERIFIED). Chưa có audit usage thực tế.
5. **Phương án thay thế:** Ghi rõ "dependency presence != production readiness".
6. **Khuyến nghị cuối cùng:** Chỉ dùng 3D khi có bài toán visual không giải được bằng 2D và có budget. (REASONED)

### Vấn đề V-3 — Đại Thú không nhất thiết cần 3D
1. **Nhận định hiện tại:** 3D được cho là tự nhiên nhất cho scale Đại Thú.
2. **Vấn đề/rủi ro:** Đúng về presence, nhưng bỏ qua staging 2D (camera zoom, parallax, reveal FX, size contrast).
3. **Mức độ nghiêm trọng:** **Moderate**.
4. **Bằng chứng/lập luận:** Nhiều web game dùng 2D staging tốt cho boss/rare reveal; không cần bằng chứng benchmark cụ thể cho dự án này. (ASSUMPTION/REASONED)
5. **Phương án thay thế:** Dùng V2/V3 với reveal scene riêng cho Đại Thú.
6. **Khuyến nghị cuối cùng:** Không chọn 3D chỉ vì Đại Thú. (REASONED)

## 5. Khuyến nghị cuối cùng

- **MVP recommendation:** **V2 (2D có chiều sâu)**, fallback **V1 (2D flat)** nếu cần tốc độ tối đa.
- **Nếu team có art isometric mạnh:** cân nhắc V3 sau khi có 1 scene test + 3 creature test + 1 Titan reveal test.
- **Không chọn cho MVP:** V4, V5.
- **Quyết định Owner cần chốt:** "Ưu tiên content scale hay cảm giác không gian?" + "Team có ai làm isometric/3D production thực thụ không?" (UNKNOWN)

## 6. Điều kiện kỹ thuật bắt buộc cho mọi phương án

- Route/module riêng, lazy load.
- Không load asset game ở shell A2OJ.
- Cap số creature render đồng thời.
- Có chế độ giảm animation/FX.
- Save local trước, server sau.
