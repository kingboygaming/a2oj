# A2 Kingdom — 2D Hand-painted Fantasy Art Bible

**Phiên bản:** 1.0 (APPROVED by Owner)  
**Trạng thái:** DESIGN READY FOR OWNER REVIEW  
**Ngày:** 26/11/2026

---

## 1. ART DIRECTION

**Tên phong cách:** 2D Hand-painted Fantasy — Medieval Kingdom Strategy

- Digital hand-painted illustration, nét vẽ và nét cọt còn rõ ràng
- Kiến trúc trung cổ幻想 (medieval fantasy)
- Texture họa tay (painterly textures), nét cọt hữu cơ (organic brush strokes)
- Bôi màu môi trường chi tiết (detailed environmental painting)
- Bảng màu phong phú nhưng kiểm soát (rich but controlled color palette)
- Ánh sáng hướng mềm (soft directional lighting)
- Bóng môi trường tự nhiên (natural ambient shadows)
- Silhouette mạnh mẽ, dễ nhận diện (strong visual silhouettes)
- Sự kể chuyện qua môi trường (environmental storytelling)
- Tài sản game minh họa chất lượng cao

**Cảm giác mục tiêu:** Hình ảnh như được họa sĩ vẽ và tô màu thủ công, KHÔNG giống mô hình 3D render rồi chuyển thành ảnh 2D.

### Không sử dụng:
- Pixel Art
- Low-poly
- Flat vector art
- Cartoon đơn giản
- 3D-rendered assets
- Photorealistic photography
- Asset từ nhiều bộ không đồng nhất

---

## 2. BẢNG MÀU THỐNG NHẤT (COLOR PALETTE)

| Hệ thống | Mô tả | Mã màu chính | Mã màu phụ |
|---|---|---|---|
| Natural Green | Rừng, đồng cỏ, cây cối | `#4A7C59` | `#2E5B3A` |
| Earthy Brown | Đất, gỗ, vật liệu tự nhiên | `#8B6B4F` | `#5D4037` |
| Stone Gray | Tường thành, kiến trúc đá | `#7D8A8F` | `#4A5560` |
| Warm Gold | Hoàng gia, quyền lực, phần thưởng | `#D4AF37` | `#B8860B` |
| Fantasy Blue | Ma thuật, nước, năng lượng | `#4A90D9` | `#2C5282` |
| Deep Purple | Vùng bí ẩn, phép thuật, quái đặc biệt | `#5B2C6F` | `#3A1C53` |
| Controlled Red | Chiến đấu, nguy hiểm, cảnh báo | `#C0392B` | `#922B21` |

### Quy tắc màu:
- Không lạm dụng màu neon
- Không saturation quá cao
- Không hiệu ứng glow过多
- Màu sắc phải phù hợp với faction và class của từng asset

---

## 3. QUY TẮC CHIẾU SÁNG & VẬN LIỆU (LIGHTING & MATERIALS)

### 3.1. Hướng chiếu sáng
- Ánh sáng chính: từ trên-trái (khoảng 45 độ)
- Ánh sáng phụ: Ambient, không quá tối
- Hướng ánh sáng phải CỘNG NGẤT trên tất cả asset

### 3.2. Cường độ ánh sáng
- Ánh sáng chính: trung bình, tạo sự depth rõ ràng
- Ánh sáng fill: nhẹ, không làm mất chi tiết vùng bóng
- Ánh sáng rim: dùng nhẹ để tách asset khỏi nền (nếu cần)

### 3.3. Bóng
- Bóng mềm (soft shadow)
- Độ mờ bóng: 40–60%
- Hướng bóng ngược với hướng ánh sáng
- Bóng Natural ambient (không bóng cứng)

### 3.4. Vật liệu và đặc điểm thị giác

| Vật liệu | Màu sắc điển hình | Độ clong | Đặc điểm vẽ |
|---|---|---|---|
| Gỗ | Earthy brown | Trung bình | Nét vân gỗ, nét cọt ngang |
| Đá | Stone gray | Cao | Mặt khör, nét nicks, moggle |
| Kim loại | Steel gray / Warm gold | Cao | Bóng phản chiếu nhẹ, nét瑕 |
| Vải | Màu faction | Trung bình | Nết vải, nếp gấp |
| Da | Skin tone | Trung bình | Không quá sáng, bóng mềm |
| Nước | Fantasy blue | Thấp | Bóng upwelling, phản chiếu nhẹ |
| Thực vật | Natural green | Trung bình | Nét lá, nét cành |

---

## 4. TỶ LỆ & KÍCH THƯỚC (PROPORTIONS & RESOLUTION)

### 4.1. Tỷ lệ nhân vật / đơn vị
- Silhouette riêng cho mỗi loại
- Tỷ lệ cơ thể nhất quán toàn bộ game
- Khả năng nhận diện khi thu nhỏ (icon 32×32 vẫn nhận diện được)
- Tầm nhìn: side profile hoặc slight 3/4 view (phù hợp chiến thuật 2D)

### 4.2. Tỷ lệ công trình
- Silhouette riêng cho mỗi chức năng
- Kiến trúc phù hợp chức năng (quân sự: chắc chắn; kinh tế: rộng rãi; phòng thủ: cao lớn)
- Town Hall là công trình biểu tượng, thiết kế nổi bật nhất

### 4.3. Kích thước đề xuất (pixels)

| Asset | Kích thước | Format |
|---|---|---|
| Character / Troop sprite | 128×128 ~ 256×256 | PNG-24 trong suốt |
| Monster sprite | 96×96 ~ 256×256 | PNG-24 trong suốt |
| Boss sprite | 256×256 ~ 512×512 | PNG-24 trong suốt |
| Building (small) | 128×128 | PNG-24 |
| Building (large/castle) | 256×256 ~ 512×512 | PNG-24 |
| Terrain tile | 256×256 | PNG-24 / JPG |
| UI Icon | 32×32, 64×64, 128×128 | PNG-24 trong suốt / SVG |
| Effect frame | 64×64 ~ 128×128 (mỗi khung) | PNG-24 trong suốt |

---

## 5. QUY TẮC ANIMATION

| Trạng thái | Mô tả | Số khung đề xuất |
|---|---|---|
| Idle | Nhịp nhàng nhẹ (breathing, swaying) | 4–8 frames |
| Walk | Di chuyển mượt mà | 6–8 frames |
| Run | Nhanh hơn walk | 6–8 frames |
| Attack | Tấn công rõ nét, có impact | 4–6 frames |
| Cast Skill | Kỹ năng ma thuật, có hiệu ứng | 6–10 frames |
| Take Damage | Nhăn nheo, recul nhẹ, flash đỏ | 2–3 frames |
| Victory | Chúc mừng, thắng trận | 4–6 frames |
| Defeat | Thua, ngã xuống, biến mất | 4–6 frames |

### Quy tắc animation:
- Frame-by-frame hand-painted (không tween máy móc quá明显)
- Không làm thay đổi hitbox hoặc combat logic
- Có thể dừng hoặc giảm animation khi object ngoài viewport (performance)

---

## 6. QUY TẮC BỐI CẢNH & CON TRƯỜNG (SHADOW & OUTLINE)

- Bóng đổ phải consistent direction (ngược với hướng ánh sáng)
- Không có outline đen cứng (trừ khi cần cho UI icon)
- Silhouette phải rõ ràng ngay cả trên nền phức tạp
- Không để viền hoặc nền thừa gây lỗi hiển thị

---

## 7. UI ILLUSTRATION STYLE

- Đồng bộ với Hand-painted Fantasy
- Ưu tiên khả năng đọc và thao tác
- Icon phải dễ nhận diện ở kích thước nhỏ (32×32)
- Màu sắc phù hợp với faction/category
- Không dùng glow hoặc hiệu ứng quá nhiều

---

## 8. NAMING CONVENTION

```
category_[name]_[variant/level]_[state]
```

### Ví dụ thực tế:

| Loại | Pattern | Ví dụ |
|---|---|---|
| Nhân vật / Quân | `troop_[type]_[tier]_[state]` | `troop_infantry_tier_1_idle` |
| Quái vật | `monster_[name]_[level]_[state]` | `monster_goblin_level_1_idle` |
| Công trình | `building_[name]_level_[n]_[state]` | `building_castle_level_1_idle` |
| Địa hình | `terrain_[type]` | `terrain_grassland` |
| Môi trường | `env_[name]_[variant]` | `env_tree_pine_1` |
| Hiệu ứng | `effect_[name]_[state]` | `effect_healing_idle` |
| UI Icon | `ui_icon_[category]_[name]` | `ui_icon_resource_wood` |
| Map Marker | `ui_map_marker_[type]` | `ui_map_marker_resource` |

---

## 9. CHẤT LƯỢNG ASSET (ASSET QUALITY)

- Không dùng placeholder trong asset đã tuyên bố hoàn tất
- Không tái sử dụng hình ảnh không phù hợp
- Không làm méo hình khi scale
- Không để viền hoặc nền thừa gây lỗi hiển thị
- Không để asset có độ chi tiết chênh lệch quá lớn
- Kiểm tra asset trên nền thực tế của game

---

## 10. TÀI NGUYÊN CẦN VẼ LẠI (TỪ PHASE 1 AUDIT)

| Danh mục | Số lượng | Trạng thái |
|---|---|---|
| Buildings (18 loại + thành chính + tường) | ~20+ | Chưa vẽ |
| Troops (4 loại: infantry, archers, cavalry, siege) | 4 | Chưa vẽ |
| Monsters (4 loại: goblin, wolf, bandit, elite) | 4 (+boss) | Chưa vẽ |
| Terrain (7 biome) | 7 | Chưa vẽ |
| Environment (cây, đá, bụi, hoa, nước) | ~10 | Chưa vẽ |
| World Map Objects (10 resource nodes, 4 rogue camps) | 14 | Chưa vẽ |
| Effects (healing, build, attack, flag, timer) | ~10 | Chưa vẽ |
| UI Icons (resource, building, troop, monster, skill) | ~30+ | Chưa vẽ |

---