# A2 Kingdom — Stage 4 Asset Specifications

**Phiên bản:** 1.0  
**Ngày:** 26/11/2026

---

## 1. VERIFIED TECHNICAL REQUIREMENTS (từ Stage 3 + Art Bible)

| Requirement | Value | Source |
|---|---|---|
| Format | PNG-24 RGBA (sprite), JPG (terrain) | Art Bible §4.3 |
| Color space | sRGB | 2D_PROTOTYPE_SPEC.md §3.1 |
| Alpha | 4 channels, genuine transparency, clean edges | Stage 3 SpriteRenderer |
| Dimensions | Theo category — KHÔNG force chung 96/128/256 | Owner instruction Phase 6 |
| Pivot default | `{ x: 0.5, y: 0.5 }` (center) | SpriteManager.tsx |
| Building pivot | `{ x: 0.5, y: 0.85 }` (ground anchor) | assetManifest.ts |
| Scale | 1 unit = 200m, baseScale=1, aspect = w/h | SpriteRenderer.tsx |
| UV (sprite sheet) | normalized [0,1] | SpriteManager.tsx |
| Naming | `category_[name]_[variant/level]_[state]` | Art Bible §8 |
| Texture filter | NearestFilter | AssetLoader.tsx |
| Loading | centralized AssetLoader + SpriteManager | Stage 3 |

---

## 2. PRODUCED ASSET SPECS (verified)

| Asset ID | Dimensions | Pivot | Layer | Alpha | File |
|---|---|---|---|---|---|
| `troop_infantry_idle` | 128×128 | 0.5/0.5 | TROOPS (60) | RGBA 74.3% transparent | `public/assets/prototype/troop_infantry_idle.png` |
| `troop_archer_idle` | 128×128 | 0.5/0.5 | TROOPS (60) | RGBA 72.0% transparent | `public/assets/prototype/troop_archer_idle.png` |
| `troop_cavalry_idle` | 128×128 | 0.5/0.5 | TROOPS (60) | RGBA 64.2% transparent | `public/assets/prototype/troop_cavalry_idle.png` |
| `monster_goblin_level_1_idle` | 96×96 | 0.5/0.5 | MONSTERS (65) | RGBA 58.0% transparent | `public/assets/prototype/monster_goblin_level_1_idle.png` |
| `monster_wolf_level_2_idle` | 96×96 | 0.5/0.5 | MONSTERS (65) | RGBA 62.4% transparent | `public/assets/prototype/monster_wolf_level_2_idle.png` |
| `monster_bandit_level_3_idle` | 96×96 | 0.5/0.5 | MONSTERS (65) | RGBA 74.9% transparent | `public/assets/prototype/monster_bandit_level_3_idle.png` |
| `monster_elite_level_5_idle` | 128×128 | 0.5/0.5 | MONSTERS (65) | RGBA 73.8% transparent | `public/assets/prototype/monster_elite_level_5_idle.png` |
| `monster_boss_idle` | 256×256 | 0.5/0.5 | MONSTERS (65) | RGBA 61.2% transparent | `public/assets/prototype/monster_boss_idle.png` |
| `building_castle_level_1_idle` | 256×256 | 0.5/0.85 | BUILDINGS (50) | RGBA 57.3% transparent | `public/assets/prototype/building_castle_level_1_idle.png` |
| `building_barracks_level_1_idle` | 128×128 | 0.5/0.85 | BUILDINGS (50) | RGBA 50.0% transparent | `public/assets/prototype/building_barracks_level_1_idle.png` |
| `building_archery_range_level_1_idle` | 128×128 | 0.5/0.85 | BUILDINGS (50) | RGBA 57.1% transparent | `public/assets/prototype/building_archery_range_level_1_idle.png` |
| `building_stable_level_1_idle` | 128×128 | 0.5/0.85 | BUILDINGS (50) | RGBA 51.6% transparent | `public/assets/prototype/building_stable_level_1_idle.png` |
| `building_lumber_mill_level_1_idle` | 128×128 | 0.5/0.85 | BUILDINGS (50) | RGBA 60.0% transparent | `public/assets/prototype/building_lumber_mill_level_1_idle.png` |
| `building_military_academy_level_1_idle` | 256×256 | 0.5/0.85 | BUILDINGS (50) | RGBA 45.2% transparent | `public/assets/prototype/building_military_academy_level_1_idle.png` |
| `building_siege_workshop_level_1_idle` | 256×256 | 0.5/0.85 | BUILDINGS (50) | RGBA 53.7% transparent | `public/assets/prototype/building_siege_workshop_level_1_idle.png` |

---

## 3. PENDING ASSET SPECS (target — chưa sản xuất)

### Troops — Batch 2 ✅ PRODUCED (xem mục 2)

### Monsters — Batch 3 ✅ PRODUCED (xem mục 2)

### Buildings (Batch 4)

| Category | Target dimensions | Pivot | Layer |
|---|---|---|---|
| Small building | 128×128 | 0.5/0.85 | BUILDINGS |
| Large building (Academy, Workshop) | 256×256 | 0.5/0.85 | BUILDINGS |
| Wall segment | 128×64 | 0.5/0.85 | WALLS |

### Resource / Environment (Batch 5-6)

| Category | Target dimensions | Layer |
|---|---|---|
| Resource node icon | 96×96 | RESOURCE_NODES |
| Terrain tile | 256×256 | TERRAIN |
| Env object | 64×64 ~ 128×128 | ENVIRONMENT |

### Effects / UI (Batch 8-9)

| Category | Target dimensions | Layer |
|---|---|---|
| Effect frame | 64×64 ~ 128×128 | EFFECTS |
| UI icon | 32×32 / 64×64 | UI_OVERLAY |

---

## 4. UPGRADE LEVEL PROGRESSION (Owner decision #1)

**Shared base + detail overlay** — giảm số ảnh, dễ bảo trì 20 cấp.

Thiết kế:
- Mỗi building type có **1 base sprite** (`building_[name]_base.png`)
- Các **detail overlay layers** (`building_[name]_detail_[tier].png`) chồng lên theo level:
  - Tier 1: level 1-5 → base only
  - Tier 2: level 6-10 → base + overlay_2
  - Tier 3: level 11-15 → base + overlay_3
  - Tier 4: level 16-20 → base + overlay_4
- Rendering: `SpriteRenderer` xếp overlay theo `renderOrder` trong cùng BUILDINGS layer
- Giữ nhận diện silhouette; tăng complexity dần; KHÔNG đổi silhouette nền tảng

Buildings có maxLevel thấp hơn:
- SCOUT_CAMP (3): base + overlay_2, overlay_3
- WATCHTOWER (10): base + overlay_2
- GATEHOUSE (10): base + overlay_2

---

## 5. ANIMATION SPEC (Batch 8 — chưa sản xuất)

Sprite sheet format:
- `frameSize`, `frameCount`, `frameOrder`, `frameDuration` (ms), `state`, `loop`, `pivot`, `transparent padding`
- States theo gameplay: idle, walk, attack, hit, death (KHÔNG tạo state không dùng)
- Dùng `SpriteSheetDefinition` + `AnimationController` (Stage 3)

---

## 6. SPRITE SHEET UV CONVENTION

```
uvRect = { x, y, width, height }  // normalized [0,1]
material.map.offset.set(x, y)
material.map.repeat.set(width, height)
```
