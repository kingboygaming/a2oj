# A2 Kingdom — Stage 4 Production Readiness Audit (Phase 0)

**Phiên bản:** 1.0  
**Ngày:** 26/11/2026  
**Trạng thái:** AUDIT COMPLETE — chờ Owner duyệt trước khi sản xuất hàng loạt  
**Scope:** Phase 0 (Production Readiness Audit) — CHƯA sản xuất asset mới

---

## 1. MỤC ĐÍCH

Kiểm tra thực tế repository (có bằng chứng) để xác định:
- Có gì, thiếu gì, cái nào thực sự cần bởi gameplay hiện tại
- Yêu cầu kỹ thuật / conventions
- Rủi ro & dependency
- Proposed production batches để Owner duyệt

Không tự tạo class/building/level mới. Không bulk-generate asset.

---

## 2. BẰNG CHỨNG STAGE 3 (VERIFY, KHÔNG GIẢ ĐỊNH)

| Kiểm tra | Kết quả thực tế |
|---|---|
| `src/components/world2d/` | 7 file tồn tại: `AssetLoader.tsx`, `SpriteManager.tsx`, `LayerManager.tsx`, `SpriteRenderer.tsx`, `AnimationController.tsx`, `WorldScene2D.tsx`, `index.ts` |
| Stage 3 tích hợp gameplay | Chưa — chưa có asset nào gắn vào scene, chưa thay thế `WorldScene` 3D |
| TypeScript `npx tsc --noEmit --skipLibCheck` | PASS (không output = không lỗi) |
| Kết luận | **Stage 3 foundation = COMPLETE** (đã verify bằng file + tsc). Integration = PENDING (thuộc Stage 5) |

### 2.1. Conventions từ Stage 3 (evidence)

| Convention | Giá trị | Nguồn |
|---|---|---|
| Naming | `category_[name]_[variant/level]_[state]` | `2D_ART_BIBLE.md` §8 |
| Pivot mặc định | `{ x: 0.5, y: 0.5 }` | `SpriteManager.tsx` dòng 61, 183 |
| Sprite sheet UV | normalized `[0,1]`, `uvRect` | `SpriteManager.tsx` dòng 188-191 |
| Scale | 1 Three.js unit = 200 m; baseScale = 1 | `SpriteRenderer.tsx` dòng 15, 156 |
| Format | PNG-24 RGBA, NearestFilter | `AssetLoader.tsx`, Art Bible |
| Layer/Z-order | BACKGROUND(0) → UI_CANVAS(999) | `LayerManager.tsx` |
| Animation | frames (assetId, uvRect, duration), loop, speed | `AnimationController.tsx` |
| Asset loading | centralized `AssetLoader` + cache | `AssetLoader.tsx` |

---

## 3. CURRENT ASSET INVENTORY (CÓ THỰC TRONG REPO)

verify bằng `scripts/final-verify-25.mjs`:

| Asset ID | File | Dimensions | Format | Alpha | Transparency | Status |
|---|---|---|---|---|---|---|
| `troop_infantry_idle` | `public/assets/prototype/troop_infantry_idle.png` | 128×128 | PNG RGBA | Yes | 74.3% | COMPLETED (verified) |
| `monster_goblin_level_1_idle` | `public/assets/prototype/monster_goblin_level_1_idle.png` | 96×96 | PNG RGBA | Yes | 58.0% | COMPLETED (verified) |
| `building_castle_level_1_idle` | `public/assets/prototype/building_castle_level_1_idle.png` | 256×256 | PNG RGBA | Yes | 57.3% | COMPLETED (verified) |

**Tổng: 3 asset đã có — tất cả ở dạng prototype, chưa đăng ký vào Stage 3 SpriteManager (chưa có manifest).**

---

## 4. MISSING ASSET INVENTORY (DỮ LIỆU GAMEPLAY THỰC TẾ)

### 4.1. Buildings — 14 types (từ `src/lib/world-buildings.ts`)

| # | Building type | Tên | Nhóm | Max level | Asset hiện có |
|---|---|---|---|---|---|
| 1 | BARRACKS | Doanh trại | Quân sự | 20 | ❌ |
| 2 | ARCHERY_RANGE | Trường cung | Quân sự | 20 | ❌ |
| 3 | STABLE | Chuồng ngựa | Quân sự | 20 | ❌ |
| 4 | SIEGE_WORKSHOP | Công xưởng công thành | Quân sự | 20 | ❌ |
| 5 | MILITARY_ACADEMY | Học viện quân sự | Quân sự | 20 | ❌ |
| 6 | HOSPITAL | Quân y viện | Quân sự | 20 | ❌ |
| 7 | SCOUT_CAMP | Trại trinh sát | Quân sự | 3 | ❌ |
| 8 | WATCHTOWER | Tháp canh | Phòng thủ | 10 | ❌ |
| 9 | GATEHOUSE | Cổng thành | Phòng thủ | 10 | ❌ |
| 10 | LUMBER_MILL | Xưởng gỗ | Kinh tế | 20 | ❌ |
| 11 | IRON_MINE | Mỏ sắt | Kinh tế | 20 | ❌ |
| 12 | STONE_QUARRY | Mỏ đá | Kinh tế | 20 | ❌ |
| 13 | FARM | Nông trại | Kinh tế | 20 | ❌ |
| 14 | WAREHOUSE | Nhà kho | Kinh tế | 20 | ❌ |

**Cộng thêm:** Castle (đã có level 1), Wall segment (cho fortification).  
**Upgrade levels:** `worldBuildingMaxLevel()` → `maxLevel ?? 20`. SCOUT_CAMP=3, WATCHTOWER=10, GATEHOUSE=10. Không tự invent level — đọc từ game data.

### 4.2. Troops — 3 loại chính (từ `WorldBase` + `WORLD_TRAINING_BUILDINGS`)

| Troop | Training building | Asset hiện có |
|---|---|---|
| INFANTRY | BARRACKS | ⚠️ Prototypeidle có |
| ARCHERS | ARCHERY_RANGE | ❌ |
| CAVALRY | STABLE | ❌ |

**Lưu ý:** `createSiege()` tồn tại trong code 3D (`UnitModels.ts`) nhưng **không có troop type `SIEGE` trong WorldBase** — chỉ có siege workshop unlock machine. KHÔNG tạo siege troop sprite khi chưa có gameplay support. Cần Owner clarify.

### 4.3. Monsters / Rogue camps — 4 (từ `src/lib/world-map-objects.ts`)

| Camp | monsterType | Tier | Level | Asset hiện có |
|---|---|---|---|---|
| camp-01 | Goblin | LEVEL_1 | 1 | ⚠️ Prototype goblin idle có |
| camp-02 | Sói hoang | LEVEL_2 | 2 | ❌ |
| camp-03 | Lưu khấu | LEVEL_3 | 3 | ❌ |
| camp-elite | Quái tinh anh | ELITE | 5 | ❌ |

**Boss:** `WorldEvent.bossHp` tồn tại trong schema (world event boss) — cần Owner xác nhận có cần boss sprite riêng không.

### 4.4. Resource nodes — 10 (từ `world-map-objects.ts`)

| Loại | Số lượng | Asset hiện có |
|---|---|---|
| FOREST | 2 | ❌ |
| IRON_MINE | 2 | ❌ |
| STONE_DEPOSIT | 2 | ❌ |
| FOOD_LAND | 2 | ❌ |
| RARE_RESOURCE | 2 | ❌ |

### 4.5. Terrain / Environment (từ `BiomeManager.ts`, `TreeModels.ts`)

| Category | Items | Asset hiện có |
|---|---|---|
| Biome tiles | GRASSLAND, FOREST, MOUNTAIN, DESERT, RIVER, LAKE, COAST (7) | ❌ (hiện procedural noise) |
| Environment | Pine, Oak, Bush, Rock, Flower (5) | ❌ (hiện procedural geometry) |
| Water | River/lake surface | ❌ |
| Roads | Road/path | ❌ |

### 4.6. Effects / Animations

| Category | Status |
|---|---|
| Idle/walk/attack/hit/death animation sprite sheets | ❌ — Stage 2.5 chỉ có static idle PNG, CHƯA có animation |
| Attack/impact/projectile/magic/construction effects | ❌ |
| Damage indicators, healing, buff/debuff | ❌ |

**Quan trọng:** Stage 2.5 ảnh là static. KHÔNG được tuyên bố là animated.

### 4.7. UI Icons

| Category | Status |
|---|---|
| Resource, building, troop, monster, research, status icons | ❌ — hiện dùng emoji/Lucide trong code |

---

## 5. TECHNICAL REQUIREMENTS (VERIFIED)

| Yêu cầu | Giá trị / rule |
|---|---|
| Format | PNG-24 RGBA (sprite), JPG (terrain) |
| Color space | sRGB |
| Alpha | RGBA 4 channels, genuine transparency, clean edges |
| Dimensions | KHÔNG force chung 96/128/256 — dùng theo category & spec (Art Bible §4.3) |
| Pivot/anchor | default `{0.5, 0.5}` (center) — override khi cần (ground anchor cho building) |
| Scale | 1 unit = 200m; baseScale = 1; aspect = img.width/img.height |
| Sprite sheet UV | normalized [0,1] |
| Naming | `category_[name]_[variant/level]_[state]` |
| Loading | centralized `AssetLoader` + `SpriteManager` — KHÔNG tạo system mới |
| Layer | đăng ký qua `LayerManager.registerToLayer` |

---

## 6. DUPLICATE / OBSOLETE ASSETS (KHÔNG XÓA)

| Asset | Tình trạng | Ghi chú |
|---|---|---|
| `public/assets/prototype/Model.png` | Đã bị xóa trong quá trình xử lý (không còn trong repo) | Concept sheet gốc — tham khảo trong hội thoại. KHÔNG recreate trừ khi Owner yêu cầu |
| Scripts `scripts/*-assets*.mjs`, `probe-image.mjs`, `final-verify*.mjs` | Còn tồn tại | Là tooling xử lý Stage 2.5 — giữ lại làm reference, KHÔNG xóa |

---

## 7. PRODUCTION PRIORITIES (ĐỀ XUẤT — CHỜ OWNER DUYỆT)

| Batch | Nội dung | Lý do ưu tiên |
|---|---|---|
| **Batch 1** | Đăng ký 3 prototype vào asset manifest + SpriteManager; xây preview sheet | Tận dụng asset đã có, verify integration管线 trước khi sản xuất |
| **Batch 2** | Troops: archer, cavalry (idle) | Hoàn thiện 3 troop type cơ bản |
| **Batch 3** | Monsters: wolf, bandit, elite (idle) | Hoàn thiện 4 rogue camp |
| **Batch 4** | Buildings: 14 types base level (idle) | Core kingdom gameplay |
| **Batch 5** | Resource nodes: 5 kinds (idle) | World map interactions |
| **Batch 6** | Environment: 7 biomes + 5 env objects | World map visual |
| **Batch 7** | Upgrade level variants (theo maxLevel thực tế) | Building progression |
| **Batch 8** | Animation sprite sheets + effects | Theo behavior có sẵn / Owner approve |
| **Batch 9** | UI icons | Hoàn thiện art direction |

---

## 8. DEPENDENCIES

| Dependency | Giải thích |
|---|---|
| Stage 3 modules | AssetLoader/SpriteManager/LayerManager/AnimationController — đã có, dùng lại |
| Art Bible | Palette, lighting, proportions — approved, KHÔNG tự đổi |
| Gameplay data | `world-buildings.ts`, `world-map-objects.ts`, `world-coordinates.ts`, `BiomeManager.ts` — source of truth |
| Owner approval | Bắt buộc trước mỗi batch (Step 2-3 workflow) |
| Image generation | Có thể bị block (insufficient balance như Stage 2) — cần Owner provide ảnh hoặc nạp credits |

---

## 9. RISKS & LIMITATIONS

| Risk | Level | Mitigation |
|---|---|---|
| Image generation blocked (insufficient balance) | Cao | Owner cung cấp ảnh từ bên ngoài hoặc nạp credits |
| Không có artist vẽ tay trong repo | Cao | Dùng AI generation khi có credits; nếu không, output là spec + asset mẫu do Owner provide |
| Upgrade levels lên tới 20 → khối lượng asset lớn | Trung bình | Owner approve scope: level progression có thể dùng shared base + detail overlay thay vì 20 ảnh riêng (cần approve) |
| Animation chưa tồn tại | Trung bình | Không claim animated; chỉ produce khi có sprite sheet thật |
| Asset chưa đăng ký manifest | Thấp | Batch 1 giải quyết |
| Visual QA cần preview light/dark | Trung bình | Tạo preview sheet khi có ảnh |

---

## 10. KẾT LUẬN AUDIT

| Mục | Status |
|---|---|
| Stage 3 verified (file + tsc) | ✅ COMPLETE |
| Prototype assets verified | ✅ 3/3 COMPLETED |
| Gameplay data audited (buildings/troops/monsters/resources) | ✅ DONE |
| Missing inventory identified | ✅ DONE |
| Technical requirements identified | ✅ DONE |
| Production priorities proposed | ✅ DONE |
| **Stage 4 Phase 0 (Audit)** | **AUDIT COMPLETE** |
| Bulk production | ⏳ **WAITING FOR OWNER APPROVAL** |

---

## 11. QUESTIONS CẦN OWNER TRẢ LỜI (TRƯỚC KHI PRODUCE)

1. **Scope upgrade levels:** có bắt buộc vẽ riêng từng level (tới 20) hay cho phép shared base + detail overlay? (Ảnh hưởng lớn đến khối lượng)
2. **Siege troop:** `UnitModels.ts` có `createSiege()` nhưng WorldBase không có troop SIEGE — có tạo sprite không?
3. **Boss sprite:** `WorldEvent.bossHp` có cần boss sprite riêng không?
4. **Nguồn ảnh:** Owner cung cấp ảnh hand-painted hay nạp credits để AI generate? (Stage 2 từng bị block)
5. **Batch đầu tiên:** duyệt Batch 1 (manifest + preview sheet) trước không?

Owner vui lòng trả lời các câu trên và approve batch trước khi tôi bắt đầu sản xuất.
