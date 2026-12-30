# CREATURE_DESIGN_SYSTEM.md

## DNA ZOO — Hệ thống thiết kế sinh vật (Draft)

> **Trạng thái:** Draft khám phá.  
> **Mục tiêu:** Sinh vật phải có bản sắc đọc được ngay, hỗ trợ gameplay và khả thi để sản xuất.

---

## 1. Nguyên tắc thiết kế sinh vật

1. **Readable DNA** — Nhìn sinh vật là đoán được 2–3 nguồn DNA chính.
2. **One silhouette, one identity** — Mỗi nhóm sinh vật có silhouette khác nhau, không chỉ đổi màu.
3. **Cute/epic but clear** — Dù stylized, vẫn giữ cấu trúc dễ đọc ở kích thước nhỏ.
4. **Animation reveals personality** — Hành vi idle cho biết tính cách (hiền, săn mồi, lười, nghịch).
5. **Production-aware** — Thiết kế theo bộ part/module để tái sử dụng asset hợp lý.
6. **No palette-swap-only rarity** — Độ hiếm phải đi kèm thay đổi hình thái/hiệu ứng/hành vi.

## 2. Phân loại sinh vật

| Nhóm | Mô tả | Tỷ lệ mong muốn (MVP, placeholder) | Vai trò gameplay |
|---|---|---:|---|
| **Common** | Sinh vật cơ bản, dễ nhận biết | Nhiều | Dễ thu thập, tạo nền kinh tế |
| **Hybrid** | Lai 2 nguồn DNA rõ ràng | Nhiều | Core discovery |
| **Mutant** | Biến dị từ hybrid/common | Ít hơn | Bất ngờ, collection depth |
| **Rare** | Công thức đặc biệt/điều kiện khó hơn | Hiếm | Mục tiêu săn |
| **Đại Thú (Titan)** | Cỡ lớn, đặc biệt, nhiều điều kiện | Rất hiếm | Milestone, showcase |

## 3. Khung bản sắc sinh vật (Creature Identity Card)

Mỗi sinh vật cần có:

```text
Name
Family / Biome
Rarity
Elements
Size class
Core traits (3–5)
Signature silhouette cue
Signature color/material cue
Idle behavior
Habitat need
Appeal role
Discovery lore (1–2 câu)
```

### Ví dụ minh họa

```text
Name: Thornjaw
Family: Desert-Coast Hybrid
Rarity: Mutant (Uncommon)
Elements: Water + Earth
Size: Medium
Traits: Scale, Spine, Armored, Predator
Silhouette cue: hàm cá mập + lưng gai xương rồng
Color cue: xanh ngọc + xanh sa mạc + gai vàng
Idle: cắn nhẹ không khí, gai nở ra khi "cảnh giác"
Habitat: Semi-arid pool
Appeal: cao hơn common nhờ hiệu ứng hiếm
Lore: "Sinh ra từ phòng lab quá nóng và một ý tưởng táo bạo."
```

## 4. Sự khác biệt thực sự giữa các nhóm

### 4.1. Common
- **Ngoại hình:** gần động vật/vật thể gốc, dễ đọc.
- **Kích thước:** Tiny → Medium.
- **Animation:** 1 idle + 1 reaction đơn giản.
- **Môi trường:** habitat cơ bản.
- **Giá trị:** thu nhập ổn định, dễ chăm.

### 4.2. Hybrid
- **Ngoại hình:** kết hợp 2 phần thân rõ ràng (đầu/thân/đuôi/chi/texture).
- **Kích thước:** Small → Large.
- **Animation:** idle thể hiện cả 2 nguồn DNA.
- **Môi trường:** cần habitat phù hợp với element chính.
- **Giá trị:** appeal cao hơn common, mở codex.

### 4.3. Mutant
- **Ngoại hình:** có "đột biến đọc được" (thêm phần, đổi tỷ lệ, phát sáng, dị vật liệu).
- **Kích thước:** có thể lệch bất thường.
- **Animation:** có hành vi bất thường/đặc biệt.
- **Môi trường:** có thể cần habitat đặc biệt hoặc chịu được nhiều biome (PENDING).
- **Giá trị:** collection + bonus discovery.

### 4.4. Rare
- **Ngoại hình:** silhouette độc đáo, có signature effect.
- **Kích thước:** đa dạng.
- **Animation:** idle giàu cá tính hơn.
- **Môi trường:** thường gắn biome hiếm.
- **Giá trị:** appeal cao, mục tiêu săn.

### 4.5. Đại Thú
- **Ngoại hình:** silhouette lớn, nhiều layer chi tiết nhưng vẫn readable.
- **Kích thước:** Huge (chiếm nhiều ô/slot hiển thị).
- **Animation:** idle chậm, uy nghi; có reveal animation khi mở khóa.
- **Môi trường:** cần khu trưng bày đặc biệt.
- **Giá trị:** milestone, buff nhẹ khu vực (PENDING), điểm nhấn sở thú.

## 5. Hệ quy tắc hình thái (Morphology Rules)

Để tránh sinh vật lai bị "dán chắp vô nghĩa", dùng hệ **Body Plan + Part Slots**:

### 5.1. Body Plan
Mỗi sinh vật chọn 1 body plan chính:
- Quadruped (4 chân)
- Avian (cánh/chim)
- Serpentine (rắn/dài)
- Aquatic (cá/biển)
- Insectoid (côn trùng) — future nếu có
- Plant-beast (thực vật lai thú)
- Construct/Elemental (đối tượng đặc biệt, PENDING)

### 5.2. Part Slots

| Slot | Ví dụ |
|---|---|
| Head | hổ, cú, cá mập, hoa ăn thịt |
| Torso | lông, vảy, vỏ, vỏ cây |
| Limbs | chân, cánh, vây, rễ |
| Tail | đuôi lửa, đuôi cá, tua dây leo |
| Skin/Material | fur, feather, scale, crystal, leaf, rock |
| Accent | sừng, gai, phát sáng, khói, điện |

### 5.3. Quy tắc lai

- Chọn 1 **dominant body plan**.
- Lấy 2–3 slot từ DNA A, 2–3 slot từ DNA B.
- Giữ 1 **signature cue** từ mỗi nguồn.
- Tối đa 1–2 accent đặc biệt để không rối.
- Nếu xung đột hình thái, dùng mutation rule để hợp nhất (vd: chân + vây -> chân màng).

## 6. Visual readability rules

- Ở zoom nhỏ (thumbnail/list) vẫn nhận ra silhouette.
- Màu chính tối đa 3–4 nhóm màu.
- Trait quan trọng phải xuất hiện ở vùng nhìn thấy (đầu/lưng/đuôi), không giấu ở chi tiết nhỏ.
- Đại Thú có "read at a glance": 1 shape cue + 1 material cue + 1 size cue.
- Tránh dùng text để giải thích sinh vật; hình phải tự kể chuyện.

## 7. Animation & behavior

### 7.1. Animation tiers

| Tier | Áp dụng | Nội dung |
|---|---|---|
| A0 (MVP minimal) | Common/Hybrid | Idle loop + tap reaction |
| A1 | Rare/Mutant | Idle + reaction + spawn/fuse reveal pose |
| A2 | Đại Thú | Idle uy nghi + reveal cinematic ngắn + ambient effect |

### 7.2. Personality by trait

| Trait | Hành vi gợi ý |
|---|---|
| Predator | nhìn quanh, vẫy đuôi, phản ứng nhanh |
| Swift | chuyển động nhẹ liên tục, cánh/vây rung |
| Armored | chậm, chắc, blink ít |
| Luminescent | phát sáng nhịp nhẹ |
| Regenerative/Plant | lá/rêu đung đưa, "thở" chậm |

## 8. Habitat & environment fit

Mỗi sinh vật có `Habitat Need`:
- Forest, Desert, Ocean, Sky, Mountain, Volcano, Crystal Lab (PENDING).
- Habitat match cho bonus appeal/income nhỏ.
- Mismatch không "phạt nặng" ở MVP; chỉ giảm hiệu quả để giữ casual.

Ví dụ:
- Thornjaw thích Semi-arid pool.
- Gryphon Cub thích Cliff nest.
- Mossback Colossus cần Ancient Grove.

## 9. Rarity & progression value

| Rarity | Cách nhận | Giá trị | Giá trị cảm xúc |
|---|---|---|---|
| Common | Starter/fusion dễ | Economy base | Dễ thương, quen thuộc |
| Hybrid | Fusion thường | Core collection | "Mình tạo ra nó" |
| Mutant | Fusion biến dị | Collection depth | Bất ngờ |
| Rare | Công thức/điều kiện | Mục tiêu săn | Tự hào |
| Đại Thú | Chuỗi điều kiện | Milestone | Choáng, muốn khoe |

## 10. Content scalability (để không nổ production)

### Đề xuất kiến trúc content
- **MVP:** dùng creature families + preset parts + palette/material variants có kiểm soát.
- Mỗi family có skeleton/chassis chung để giảm animation cost.
- Variant/mutant dùng part swap/pattern/effect, không tạo model hoàn toàn mới mỗi con.
- Codex dùng chung template card.

### Ngân sách content MVP (placeholder)

| Hạng mục | MVP gợi ý |
|---|---:|
| Base DNA sources | 12–20 |
| Common creatures | 8–12 |
| Hybrid creatures | 10–18 |
| Mutant variants | 4–8 |
| Rare | 3–6 |
| Đại Thú | 1–2 |
| Biomes | 2–3 |

*PENDING Owner/production.*

## 11. Ví dụ bộ sinh vật minh họa

| Tên | Nhóm | DNA gợi ý | Signature cue |
|---|---|---|---|
| Leaflynx | Hybrid | Tiger + Fern | mèo lông lá, đuôi dây leo |
| Eagleaf | Hybrid | Eagle + Vine | chim cánh lá, mỏ gỗ |
| Thornjaw | Mutant | Shark + Cactus | cá mập gai sa mạc |
| Emberfox | Rare | Fox + Lava Crystal | cáo lửa tinh thể |
| Mossback Colossus | Đại Thú | Turtle + Ancient Tree + Stone Core | mai rùa thành rừng đá |

*Ví dụ để truyền cảm giác, không phải danh sách chốt.*

## 12. Rủi ro thiết kế sinh vật

| Rủi ro | Ảnh hưởng | Giảm thiểu |
|---|---|---|
| Quá nhiều part -> rối | Mất readability | Giới hạn slot/accent |
| Asset cost nổ | Chậm sản xuất | Family skeleton + preset mutation |
| Đại Thú chỉ là "to hơn" | Thất vọng | Cần lore, reveal, habitat riêng, behavior riêng |
| Mutation vô nghĩa | Người chơi không thấy giá trị | Mutation phải đổi silhouette/behavior/value |
| Tone không nhất quán | Sở thú lộn xộn | Style bible + palette/material rule |
