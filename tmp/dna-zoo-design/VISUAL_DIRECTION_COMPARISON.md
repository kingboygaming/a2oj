# VISUAL_DIRECTION_COMPARISON.md

## DNA ZOO — So sánh phương án hình ảnh 2D / 2.5D / 3D (Draft)

> **Trạng thái:** Draft phân tích. **Owner chưa chốt.**  
> **Bối cảnh:** Game chạy trên trình duyệt web, cân nhắc tích hợp vào A2OJ (Next.js).  
> **Quan sát kỹ thuật (không phải quyết định):** Repo A2OJ hiện đã có `three`, `@react-three/fiber`, `@react-three/drei` trong dependencies (có khả năng đã dùng/chuẩn bị cho trải nghiệm 3D ở phần khác). Điều này giảm chi phí "khởi động" 3D, nhưng **không tự động** làm 3D phù hợp cho DNA ZOO.

---

## 1. Tóm tắt điều hành

| Phương án | Phù hợp gameplay | Cảm giác sở thú | Cost asset | Risk kỹ thuật web | Mở rộng content | Khuyến nghị |
|---|---:|---:|---:|---:|---:|---|
| **A. 2D** | Cao | Trung bình-khá | Thấp | Thấp | Cao | **Best alternative** |
| **B. 2.5D (isometric / layered)** | Rất cao | Cao | Trung bình | Trung bình | Trung bình-cao | **Best overall (PENDING)** |
| **C. 3D** | Trung bình-cao | Rất cao (nếu làm tốt) | Cao-rất cao | Cao | Thấp-trung bình | Future/limited scope |

**Khuyến nghị FABLE (PENDING Owner):** Chọn **2.5D isometric/layered** cho DNA ZOO nếu muốn cân bằng giữa "sở thú có chiều sâu" và khả năng ship MVP trên web. Chọn **2D** nếu ưu tiên tốc độ sản xuất, số lượng sinh vật lớn, và UI rõ ràng. Tránh **full 3D** cho MVP trừ khi scope sinh vật cực nhỏ.

---

## 2. Option A — 2D

### 2.1. Mô tả
- Góc nhìn: side-view, top-down đơn giản, hoặc "zoo board" dạng 2D.
- Thế giới: tile/slot/grid 2D, background nhiều lớp parallax nhẹ.
- Sinh vật: sprite/illustration, animation frame hoặc spine-like 2D.

### 2.2. Cách thể hiện sở thú
- Mỗi habitat là một "card/scene" 2D.
- Người chơi thấy nhiều sinh vật cùng lúc dạng board.
- Dễ làm UI overlay, codex, fusion.

### 2.3. Cách thể hiện sinh vật
- Silhouette rõ, dễ đọc ở kích thước nhỏ.
- Mutation/variant có thể bằng part-swap sprite, palette có kiểm soát, accessory layers.
- Đại Thú có thể dùng sprite lớn + camera pan/zoom nhẹ.

### 2.4. Animation
- Idle loop 2–6 frames hoặc skeletal 2D.
- Fusion reveal dễ làm (flash, morph, particles).
- Animation rẻ hơn 3D đáng kể.

### 2.5. Ưu điểm
- Chi phí asset thấp nhất.
- Dễ tạo nhiều sinh vật/variant.
- Performance web tốt, chạy ổn trên máy yếu.
- Dễ responsive cho mobile/desktop.
- Dễ iterate art style.

### 2.6. Hạn chế
- Cảm giác "không gian sở thú" kém sống động hơn 2.5D/3D.
- Đại Thú khó tạo cảm giác "khổng lồ" nếu không có staging tốt.
- Ít wow-factor camera.

### 2.7. Đánh giá

| Tiêu chí | Điểm | Ghi chú |
|---|---:|---|
| Visual quality | 7/10 | Có thể đẹp nếu art direction tốt |
| Gameplay suitability | 8/10 | Rất hợp fusion/codex/management nhẹ |
| Creature presentation | 7/10 | Rõ, nhưng ít "presence" |
| Animation potential | 7/10 | Tốt cho idle/reveal, hạn chế chiều sâu |
| Development complexity | 9/10 (thấp) | Dễ nhất |
| Browser performance | 9/10 | Tốt |
| Asset production cost | 9/10 (thấp) | Tốt |
| Scalability | 9/10 | Dễ thêm sinh vật |
| Suitability for A2OJ | 8/10 | Ít rủi ro hiệu năng |

---

## 3. Option B — 2.5D (Isometric / Layered Diorama)

### 3.1. Mô tả
- Góc nhìn: isometric hoặc 3/4 top-down giả 3D.
- Thế giới: map có chiều sâu, tile/prop xếp lớp, sinh vật đặt trong habitat có foreground/background.
- Sinh vật: 2D sprite billboard hoặc 2D rig đặt trong không gian 2.5D; có thể dùng layer để tạo chiều cao.

### 3.2. Cách thể hiện sở thú
- Cảm giác "đang nhìn một sở thú thật" rõ hơn 2D.
- Có thể pan camera trong khu.
- Habitat có độ sâu: hàng rào, cây, nước, bụi, nền.

### 3.3. Cách thể hiện sinh vật
- Sinh vật vẫn là 2D art (dễ sản xuất) nhưng được đặt trong môi trường có chiều sâu.
- Đại Thú có thể chiếm nhiều tile, tạo cảm giác scale tốt.
- Click vào sinh vật mở info card.

### 3.4. Animation
- Idle 2D + shadow + bounce/parallax.
- Có thể thêm FX particle nhẹ (bụi, nước, tia điện).
- Reveal fusion có thể chuyển cảnh vào "Lab diorama".

### 3.5. Ưu điểm
- Cân bằng tốt giữa đẹp và khả thi.
- Sở thú có cảm giác không gian mà không cần full 3D pipeline.
- Creature art vẫn có thể tái dùng workflow 2D.
- Scale Đại Thú dễ truyền đạt bằng tile occupancy.

### 3.6. Hạn chế
- Cần quy ước perspective/isometric nhất quán (dễ lệch art).
- Asset environment tốn hơn 2D phẳng.
- Sort order/depth layering cần kỹ thuật cẩn thận.
- Nếu dùng 3D engine cho 2.5D thì có overhead không cần thiết.

### 3.7. Đánh giá

| Tiêu chí | Điểm | Ghi chú |
|---|---:|---|
| Visual quality | 8.5/10 | Rất đẹp nếu style nhất quán |
| Gameplay suitability | 9/10 | Hợp zoo + fusion + codex |
| Creature presentation | 8/10 | Có chiều sâu, scale tốt |
| Animation potential | 8/10 | Đủ cho web game |
| Development complexity | 7/10 | Trung bình |
| Browser performance | 8/10 | Tốt nếu asset tối ưu |
| Asset production cost | 7/10 | Trung bình |
| Scalability | 7.5/10 | Khả thi với family/preset |
| Suitability for A2OJ | 8/10 | Cân bằng tốt |

---

## 4. Option C — 3D

### 4.1. Mô tả
- Góc nhìn: camera 3D (top-down, isometric 3D, hoặc orbit giới hạn).
- Thế giới: 3D environment, models, lighting.
- Sinh vật: 3D models + rig + animation.

### 4.2. Cách thể hiện sở thú
- Điểm mạnh: cảm giác "đi dạo trong sở thú".
- Có thể xoay camera, zoom vào chuồng.
- Đại Thú có thể rất ấn tượng nếu model/animation tốt.

### 4.3. Cách thể hiện sinh vật
- Cơ hội tốt cho kích thước/khối.
- Nhưng mỗi sinh vật cần pipeline: concept -> model -> UV -> texture -> rig -> animation -> LOD/optimization.
- Mutation/part-swap 3D phức tạp hơn 2D nhiều.

### 4.4. Animation
- Mạnh nếu có animator và pipeline.
- Idle, walk, roar, reveal có thể đẹp.
- Nhưng cost và thời gian cao.

### 4.5. Ưu điểm
- Cảm giác cao cấp, immersive.
- Đại Thú có "wow" mạnh.
- Camera storytelling tốt.

### 4.6. Hạn chế
- Chi phí asset/animation rất cao.
- Rủi ro performance trên mobile/browser yếu.
- Tải model/texture nặng.
- Khó scale số lượng sinh vật.
- Mutation bằng part swap 3D dễ lỗi thẩm mỹ/kỹ thuật.
- Team cần kỹ năng 3D rõ ràng.

### 4.7. Đánh giá

| Tiêu chí | Điểm | Ghi chú |
|---|---:|---|
| Visual quality | 9/10 (khi làm tốt) | Nhưng phụ thuộc budget/skill |
| Gameplay suitability | 6.5/10 | Có thể tốt, nhưng UI/camera dễ rườm |
| Creature presentation | 9/10 | Mạnh về scale/presence |
| Animation potential | 9/10 | Mạnh nhưng đắt |
| Development complexity | 4/10 (cao) | Pipeline nặng |
| Browser performance | 5.5/10 | Rủi ro trên thiết bị yếu |
| Asset production cost | 3/10 (đắt) | Rất cao |
| Scalability | 4/10 | Khó thêm nhiều sinh vật |
| Suitability for A2OJ | 5.5/10 | Cần cô lập kỹ, lazy-load mạnh |

---

## 5. So sánh theo vấn đề Owner quan tâm

### 5.1. Sở thú có sống động không?

| Option | Kết luận |
|---|---|
| 2D | Sống động ở mức "cute board" nếu animation tốt |
| 2.5D | Sống động rõ, có cảm giác địa điểm |
| 3D | Sống động nhất, nhưng tốn cost |

### 5.2. DNA fusion có "đã" không?

| Option | Kết luận |
|---|---|
| 2D | Dễ làm reveal/morph/particle đẹp |
| 2.5D | Rất tốt, có thể có lab diorama |
| 3D | Có thể cinematic, nhưng production nặng |

### 5.3. Đại Thú có hoành tráng không?

| Option | Kết luận |
|---|---|
| 2D | Cần staging (zoom, shake, FX) để bù scale |
| 2.5D | Dễ tạo scale bằng tile + camera pan |
| 3D | Tự nhiên nhất về scale |

### 5.4. Phù hợp A2OJ web?

| Option | Kết luận |
|---|---|
| 2D | An toàn nhất |
| 2.5D | An toàn nếu tối ưu asset |
| 3D | Khả thi nhưng cần boundary kỹ thuật rõ và scope nhỏ |

## 6. Phân tích chi phí sản xuất (tương đối)

Giả sử 1 sinh vật chuẩn (không tính Đại Thú):

| Hạng mục | 2D | 2.5D | 3D |
|---|---:|---:|---:|
| Concept | 1x | 1x | 1.2x |
| Asset dựng | 1x | 1.3x | 3–5x |
| Animation idle | 1x | 1.2x | 2–4x |
| Variant/mutation | 1x | 1.3x | 3–6x |
| Integration | 1x | 1.4x | 2–3x |
| Perf optimization | 0.5x | 1x | 2–4x |

*Đây là ước lượng tương đối để so sánh, không phải báo giá.*

## 7. Rủi ro kỹ thuật web

### 2D
- Rủi ro chính: sprite atlas lớn, animation nhiều.
- Giảm thiểu: atlas, lazy load, giới hạn số creature render cùng lúc.

### 2.5D
- Rủi ro: depth sorting, asset nhiều lớp, map lớn.
- Giảm thiểu: tile-based, cull ngoài viewport, fixed camera.

### 3D
- Rủi ro: GPU/CPU mobile, bundle size, model/texture memory, draw calls.
- Giảm thiểu: low-poly stylized, instancing, LOD, cap creatures on screen, lazy-load route riêng.
- Lưu ý A2OJ: đã có three/r3f deps, nhưng route game phải tách bundle để không ảnh hưởng trang học/contest.

## 8. Khuyến nghị

### Best overall (PENDING Owner): **Option B — 2.5D isometric/layered**
Chọn khi:
- Muốn cảm giác sở thú thật.
- Muốn Đại Thú có scale tốt.
- Vẫn muốn giữ production khả thi cho web.

### Best alternative: **Option A — 2D**
Chọn khi:
- Muốn ship MVP nhanh.
- Muốn nhiều sinh vật hơn trong cùng budget.
- Ưu tiên ổn định/performance tối đa.

### Not recommended for MVP: **Option C — Full 3D**
Chỉ cân nhắc khi:
- Scope sinh vật rất nhỏ.
- Có team 3D + tech artist rõ ràng.
- Chấp nhận giảm số lượng sinh vật để đổi lấy wow-factor.

### Phương án lai (cân nhắc)
**2.5D gameplay + 3D accent rất hạn chế** (ví dụ chỉ background/lab effect) hoặc **2D gameplay + cinematic reveal 2.5D**. Nhưng cần cẩn thận không tạo 2 pipeline song song.

## 9. Điều cần Owner chốt trước khi đi tiếp

1. Ưu tiên hàng đầu: đẹp/immersive hay nhanh/nhẹ/nhiều content?
2. Số lượng sinh vật MVP mong muốn?
3. Có chấp nhận sở thú nhìn theo góc fixed isometric không?
4. Có muốn Đại Thú thực sự "khổng lồ 3D" hay chỉ cần cảm giác hoành tráng?
5. Thiết bị mục tiêu chính: laptop/PC học sinh hay cả điện thoại yếu?
