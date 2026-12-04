# A2 Kingdom — Stage 4 Master Asset Catalog

**Phiên bản:** 1.1  
**Ngày:** 26/11/2026  
**Trạng thái:** BATCH 4a COMPLETED (15/50 assets) — 35 assets BLOCKED by image-gen quota (`2026-12-03T14:22:17Z`)  
**Source of truth gameplay:** `src/lib/world-buildings.ts`, `src/lib/world-map-objects.ts`, `prisma/schema.prisma`

---

## OWNER DECISIONS (đã ghi nhận)

| # | Quyết định | Giá trị |
|---|---|---|
| 1 | Upgrade levels | **Shared base + detail overlay** — giảm số ảnh, dễ bảo trì 20 cấp |
| 2 | Siege troop | **Chưa tạo sprite** — WorldBase không có troop SIEGE, cần verify gameplay |
| 3 | Boss sprite | **Có sprite riêng** — đã verify `WorldEvent.bossHp`/`bossHpRemaining` tồn tại |
| 4 | Nguồn ảnh | Owner cung cấp / dùng ảnh có sẵn; AI generation chỉ khi có credits |
| 5 | Batch đầu tiên | **APPROVED** — manifest + preview sheet trước bulk production |

---

## CATALOG TABLE

Legend: `✅ PRODUCED` (đã verify) · `⏳ PENDING` (chờ batch) · `❌ NOT REQUIRED` (không có gameplay support)

### A. Characters & Troops

| Asset ID | Display name | Category | File path | Dimensions | Format | Alpha | Pivot | Animation | Status |
|---|---|---|---|---|---|---|---|---|---|
| `troop_infantry_idle` | Bộ binh | troop | `public/assets/prototype/troop_infantry_idle.png` | 128×128 | PNG RGBA | ✅ | 0.5/0.5 | static idle | ✅ PRODUCED |
| `troop_archer_idle` | Cung thủ | troop | `public/assets/prototype/troop_archer_idle.png` | 128×128 | PNG RGBA | ✅ 72.0% | 0.5/0.5 | static idle | ✅ PRODUCED (Batch 2) |
| `troop_cavalry_idle` | Kỵ binh | troop | `public/assets/prototype/troop_cavalry_idle.png` | 128×128 | PNG RGBA | ✅ 64.2% | 0.5/0.5 | static idle | ✅ PRODUCED (Batch 2) |
| `troop_siege_idle` | Công thành | troop | — | — | — | — | — | — | ❌ NOT REQUIRED (Owner: chưa tạo) |

### B. Monsters & Bosses

| Asset ID | Display name | Category | File path | Dimensions | Format | Alpha | Pivot | Animation | Status |
|---|---|---|---|---|---|---|---|---|---|
| `monster_goblin_level_1_idle` | Goblin | monster | `public/assets/prototype/monster_goblin_level_1_idle.png` | 96×96 | PNG RGBA | ✅ | 0.5/0.5 | static idle | ✅ PRODUCED |
| `monster_wolf_level_2_idle` | Sói hoang | monster | `public/assets/prototype/monster_wolf_level_2_idle.png` | 96×96 | PNG RGBA | ✅ 62.4% | 0.5/0.5 | static idle | ✅ PRODUCED (Batch 3) |
| `monster_bandit_level_3_idle` | Lưu khấu | monster | `public/assets/prototype/monster_bandit_level_3_idle.png` | 96×96 | PNG RGBA | ✅ 74.9% | 0.5/0.5 | static idle | ✅ PRODUCED (Batch 3) |
| `monster_elite_level_5_idle` | Quái tinh anh | monster | `public/assets/prototype/monster_elite_level_5_idle.png` | 128×128 | PNG RGBA | ✅ 73.8% | 0.5/0.5 | static idle | ✅ PRODUCED (Batch 3) |
| `monster_boss_idle` | Boss sự kiện | monster | `public/assets/prototype/monster_boss_idle.png` | 256×256 | PNG RGBA | ✅ 61.2% | 0.5/0.5 | static idle | ✅ PRODUCED (Batch 3, Owner approved) |

### C. Buildings — 14 types (từ `WORLD_BUILDING_TYPES`)

Tất cả: `⏳ PENDING (Batch 4)` trừ Castle level 1.

| Asset ID | Display name | Group | Max level | Status |
|---|---|---|---|---|
| `building_castle_level_1_idle` | Thành chính | — | 20 (base produced at L1) | ✅ PRODUCED |
| `building_barracks_level_1_idle` | Doanh trại | Quân sự | 20 | ✅ PRODUCED (Batch 4a — 128×128) |
| `building_archery_range_level_1_idle` | Trường cung | Quân sự | 20 | ✅ PRODUCED (Batch 4a — 128×128) |
| `building_stable_level_1_idle` | Chuồng ngựa | Quân sự | 20 | ✅ PRODUCED (Batch 4a — 128×128) |
| `building_siege_workshop_level_1_idle` | Công xưởng công thành | Quân sự | 20 | ✅ PRODUCED (Batch 4a — 256×256) |
| `building_military_academy_level_1_idle` | Học viện quân sự | Quân sự | 20 | ✅ PRODUCED (Batch 4a — 256×256) |
| `building_hospital_level_1_idle` | Quân y viện | Quân sự | 20 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_scout_camp_level_1_idle` | Trại trinh sát | Quân sự | 3 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_watchtower_level_1_idle` | Tháp canh | Phòng thủ | 10 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_gatehouse_level_1_idle` | Cổng thành | Phòng thủ | 10 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_lumber_mill_level_1_idle` | Xưởng gỗ | Kinh tế | 20 | ✅ PRODUCED (Batch 4a — 128×128) |
| `building_iron_mine_level_1_idle` | Mỏ sắt | Kinh tế | 20 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_stone_quarry_level_1_idle` | Mỏ đá | Kinh tế | 20 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_farm_level_1_idle` | Nông trại | Kinh tế | 20 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_warehouse_level_1_idle` | Nhà kho | Kinh tế | 20 | ⏳ Batch 4b (Approved, quota blocked) |
| `building_wall_segment` | Đoạn tường thành | Phòng thủ | theo wallLevel | ⏳ Batch 4b (Approved, quota blocked) |

**Upgrade progression:** Shared base + detail overlay (Owner decision #1) — KHÔNG vẽ riêng từng level 1-20.

### D. World Map Objects & Environment

| Asset ID | Category | Status |
|---|---|---|
| `terrain_forest`, `terrain_iron_mine`, `terrain_stone_deposit`, `terrain_food_land`, `terrain_rare_resource` | resource | ⏳ Batch 5 |
| `terrain_grassland`, `terrain_mountain`, `terrain_desert`, `terrain_river`, `terrain_lake`, `terrain_coast` | environment | ⏳ Batch 6 |
| `env_tree_pine`, `env_tree_oak`, `env_bush`, `env_rock`, `env_flower` | environment | ⏳ Batch 6 |

### E. Effects & Animation

| Asset ID | Category | Status |
|---|---|---|
| `effect_attack`, `effect_impact`, `effect_projectile`, `effect_magic`, `effect_construction` | effect | ⏳ Batch 8 |
| Idle/walk/attack/hit/death sprite sheets | animation | ⏳ Batch 8 — KHÔNG claim static ảnh là animated |

### F. UI Icons

| Asset ID | Category | Status |
|---|---|---|
| `ui_icon_wood`, `ui_icon_stone`, `ui_icon_iron`, `ui_icon_food`, `ui_icon_rare` | ui_icon | ⏳ Batch 9 |

---

## TỔNG KẾT

| Category | Produced | Pending | Not required |
|---|---|---|---|
| Troops | 3 | 0 | 1 (siege) |
| Monsters | 5 | 0 | 0 |
| Buildings | 7 | 9 | 0 |
| Resources | 0 | 5 | 0 |
| Environment | 0 | 11 | 0 |
| Effects | 0 | 5 | 0 |
| UI icons | 0 | 5 | 0 |
| **TOTAL** | **15** | **35** | **1** |
