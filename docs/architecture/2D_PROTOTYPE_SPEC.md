# A2 Kingdom — Stage 2 Visual Prototype Specification

**Phiên bản:** 1.0  
**Trạng thái:** PROTOTYPE READY FOR OWNER REVIEW  
**Ngày:** 26/11/2026

---

## 1. TỔNG QUAN PROTOTYPE

Stage 2 tập trung tạo **3 mẫu asset thử nghiệm** để Owner đánh giá phong cách, tỷ lệ, màu sắc và mức độ hoàn thiện dự kiến trước khi chuyển sang sản xuất hàng loạt.

**Phạm vi (theo Owner approval):**
- ✅ 1 mẫu nhân vật/đơn vị quân (Infantry)
- ✅ 1 mẫu quái vật (Goblin Level 1)
- ✅ 1 mẫu công trình (Castle/Town Hall Level 1)
- ❌ Chưa sản xuất hàng loạt toàn bộ asset
- ❌ Chưa xóa hoặc thay thế asset hiện có
- ❌ Chưa thay đổi gameplay, backend, database, API

---

## 2. CHI TIẾT 3 MẪU ASSET

### 2.1. Mẫu 1 — Quân lính bộ binh (Infantry Troop)

| Thuộc tính | Giá trị |
|---|---|
| Asset ID | `troop_infantry_tier_1_idle` |
| Danh mục | Troop / Unit |
| Loại | Infanterie (Bộ binh) |
| Tier | 1 |
| Trạng thái | Idle (dùng làm base pose) |
| Phong cách | Hand-painted fantasy, medieval armor |
| Vũ khí | Kiếm ngắn + shields tròn |
| Kích thước đề xuất | 128×128 px |
| Format | PNG-24 trong suốt |
| Tệp prototype | `public/assets/prototype/troop_infantry_idle.png` |

**Mô tả visual:** Nhà infantry mặc sải sàng và da, cầm shields tròn gỗ và kiếm ngắn, tư thế đứng side profile, nét vẽ họa tay, bóng mềm từ trên-trái.

**Animation khuyến nghị (sau khi duyệt prototype):** Idle, Walk, Attack, Take Damage, Defeat

---

### 2.2. Mẫu 2 — Quái vật Goblin (Level 1)

| Thuộc tính | Giá trị |
|---|---|
| Asset ID | `monster_goblin_level_1_idle` |
| Danh mục | Monster / Rogue Camp |
| Loại | Goblin |
| Tier / Cấp | Level 1 |
| Trạng thái | Idle |
| Phong cách | Hand-painted fantasy, creature design |
| Vũ khí | Dao gỉ thô |
| Kích thước đề xuất | 96×96 px |
| Format | PNG-24 trong suốt |
| Tệp prototype | `public/assets/prototype/monster_goblin_level_1_idle.png` |

**Mô tả visual:** S Cré xanh nhỏ, tai nhọn, giáp da thô, cầm dao gỉ, tư thế xúi xộc, nét vẽ họa tay, silhouette riêng biệt không trùng với troop.

**Animation khuyến nghị (sau khi duyệt prototype):** Idle, Movement, Attack, Hit Reaction, Death

---

### 2.3. Mẫu 3 — Công trình Thành chính (Castle/Town Hall Level 1)

| Thuộc tính | Giá trị |
|---|---|
| Asset ID | `building_castle_level_1_idle` |
| Danh mục | Building / Main Building |
| Loại | Thành chính (Town Hall / Castle) |
| Cấp | 1 |
| Trạng thái | Idle / Completed |
| Phong cách | Hand-painted fantasy, medieval architecture |
| Đặc điểm | Tháp đá, men ván cổng, máng ngwa đỏ |
| Kích thước đề xuất | 256×256 px |
| Format | PNG-24 |
| Tệp prototype | `public/assets/prototype/building_castle_level_1_idle.png` |

**Mô tả visual:** Công trình biểu tượng của vương quốc, tháp đá cao với men ván, cổng gỗ, máng ngwa đỏ, nét vẽ họa tay, ánh sáng bóng đỏ, silhouette nổi bật.

**Upgrade levels (sau khi duyệt prototype):** Mỗi cấp sẽ có thiết kế kiến trúc khác nhau, không chỉ đổi màu hoặc tăng kích thước.

---

## 3. THÔNG SỐ KỸ THUẬT (TECHNICAL SPECIFICATIONS)

### 3.1. Định dạng & tối ưu

| Thông số | Giá trị |
|---|---|
| Format ảnh | PNG-24 (rgba) cho sprite, JPG cho terrain |
| Color space | sRGB |
| Compression | Lossless (PNG), tối ưu kích thước file |
| DPI | 72 (screen) |
| Background prototype | Màu beie trung tính để dễ tách nền (alpha channel sẽ được xử lý trong pipeline) |

### 3.2. Kích thước render trong game (Three.js OrthographicCamera)

Vì duy trì kiến trúc Three.js hiện có, các sprite sẽ được render trên `Plane` hoặc `THREE.Sprite` với OrthographicCamera.

| Asset | Kích thước render (Three.js units) | Mètre thế giới |
|---|---|---|
| Troop (128px) | ~1.0 unit | ~200 m |
| Monster (96px) | ~0.75 unit | ~150 m |
| Castle (256px) | ~2.0 units | ~400 m |

`1 unit = 200 meters` (giữ nguyên từ `world-coordinates.ts`)

### 3.3. Layer / Z-order trong 2D scene

| Layer | Z-index | Mô tả |
|---|---|---|
| Background / Sky | 0 | Trời |
| Fog of War | 10 | Vùng chưa khám phá |
| Terrain | 20 | Địa hình |
| Environment | 30 | Cây, đá, bụi |
| Resource Nodes | 40 | Node tài nguyên bản đồ |
| Buildings | 50 | Công trình |
| Walls / Fortifications | 55 | Tường, tháp canh, cổng |
| Troops / Units | 60 | Quân lính |
| Monsters / Bosses | 65 | Quái vật, boss |
| Effects / Particles | 70 | Hiệu ứng tấn công, kỹ năng |
| UI Overlay | 100 | Floating text, selection ring, timer |
| UI Canvas | 999 | UI React (HTML overlay) |

---

## 4. PHƯƠNG ÁN TÍCH HỢP (INTEGRATION PLAN)

### 4.1. Kiến trúc rendering 2D (dựa trên Three.js hiện có)

Không rebuild engine. Thay đổi chỉ ở rendering layer:

```
Hiện tại (3D): PerspectiveCamera + BoxGeometry/SphereGeometry procedural
Mới (2D):    OrthographicCamera + Sprite/Plane với texture 2D
```

### 4.2. Các component cần tạo (sau khi prototype duyệt)

| Component | Mô tả | File đề xuất |
|---|---|---|
| `SpriteManager` | Quản lý load/cache sprite atlas | `src/components/world2d/SpriteManager.tsx` |
| `SpriteRenderer` | Render sprite trên OrthographicCamera | `src/components/world2d/SpriteRenderer.tsx` |
| `LayerManager` | Quản lý Z-order, layer | `src/components/world2d/LayerManager.tsx` |
| `AnimationController`| Quản lý animation sprite sheet | `src/components/world2d/AnimationController.tsx` |
| `AssetLoader` | Load asset tập trung, lazy loading | `src/components/world2d/AssetLoader.tsx` |

### 4.3. Luồng tích hợp (không ảnh hưởng gameplay)

```
Gameplay Logic (Prisma/State) ──┐
                                ├─► WorldScene2D (OrthographicCamera)
                                │     ├─► SpriteRenderer (Building sprites)
                                │     ├─► SpriteRenderer (Troop sprites)
                                │     ├─► SpriteRenderer (Monster sprites)
                                │     ├─► LayerManager (Z-order)
                                │     └─► AnimationController
                                └─► UI (React, không thay đổi)
```

### 4.4. Điểm giữ nguyên (không thay đổi)

- Prisma schema: **không thay đổi**
- Database relations: **không thay đổi**
- Unit stats: **không thay đổi**
- Building costs/levels: **không thay đổi**
- Combat calculations: **không thay đổi**
- Movement rules: **không thay đổi**
- API contracts: **không thay đổi**
- Coordinate system (`world-coordinates.ts`): **giữ nguyên**

---

## 5. KẾT QUẢ ĐỦNG KIỆN DỰ KIẾN (KHI ẢNH HOÀN TẤT)

| Tiêu chí | Mẫu 1: Infantry | Mẫu 2: Goblin | Mẫu 3: Castle |
|---|---|---|---|
| Phong cách Hand-painted | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh |
| Bảng màu phù hợp | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh |
| Silhouette rõ ràng | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh |
| Tỷ lệ phù hợp | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh |
| Mức độ hoàn thiện | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh | ⬜ Chờ xem ảnh |

---

## 6. BƯỚC TIẾP THEO (SAU KHI OWNER DUYỆT PROTOTYPE)

1. Cập nhật `2D_ART_BIBLE.md` nếu Owner yêu cầu chỉnh sửa
2. Tạo `SpriteManager`, `AssetLoader`, `LayerManager` foundation
3. Sản xuất hàng loạt asset theo `2D_ASSET_INVENTORY.md`
4. Tích hợp vào `WorldScene2D` (thay thế dần phần 3D)
5. QA & Performance testing (Stage 6)

---

## 7. FILES ĐÃ TẠO TRONG STAGE 2

| File | Mô tả |
|---|---|
| `docs/architecture/2D_ART_BIBLE.md` | Art Bible chi tiết (đã duyệt) |
| `docs/architecture/2D_PROTOTYPE_SPEC.md` | Spec kỹ thuật prototype (file này) |
| `public/assets/prototype/troop_infantry_idle.png` | Ảnh mẫu infantry (đang sinh) |
| `public/assets/prototype/monster_goblin_level_1_idle.png` | Ảnh mẫu goblin (đang sinh) |
| `public/assets/prototype/building_castle_level_1_idle.png` | Ảnh mẫu castle (đang sinh) |

---