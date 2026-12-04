/**
 * A2 Kingdom — Centralized 2D Asset Manifest (Stage 4 / Batch 1)
 *
 * Single source of truth cho asset ID → file path → sprite definition.
 * Dùng Stage 3 modules (SpriteManager/AssetLoader) — KHÔNG tạo hệ thống load mới.
 *
 * Quy tắc:
 * - Naming: category_[name]_[variant/level]_[state] (2D_ART_BIBLE.md §8)
 * - Pivot mặc định {0.5, 0.5}; building dùng ground anchor {0.5, 0.85}
 * - Dimensions theo verified spec (KHÔNG force chung)
 * - Chỉ đăng ký asset ĐÃ TỒN TẠI & đã verify. Asset thiếu để ở bảng "pending".
 *
 * Cập nhật khi Stage 4 production thêm asset (theo batch đã Owner approve).
 */

import type { SpriteDefinition } from "./SpriteManager";
import { registerSprites, loadSpriteTexture, getSprite, getSpriteIds } from "./SpriteManager";
import { loadTexture, isLoaded, getErrors } from "./AssetLoader";

/** Đường dẫn public (tương đối với origin). */
const P = "/assets/prototype/";

/**
 * Asset definitions — CHỈ 3 asset prototype đã verify (Stage 2.5).
 */
export const ASSET_DEFINITIONS: SpriteDefinition[] = [
  {
    id: "troop_infantry_idle",
    assetId: P + "troop_infantry_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "monster_goblin_level_1_idle",
    assetId: P + "monster_goblin_level_1_idle.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "building_castle_level_1_idle",
    assetId: P + "building_castle_level_1_idle.png",
    size: { width: 256, height: 256 },
    // Building: ground anchor gần đáy để placement trên map khớp world coordinate
    pivot: { x: 0.5, y: 0.85 },
  },
  // Batch 2 — troops (Owner supplied images, processed Stage 4)
  {
    id: "troop_archer_idle",
    assetId: P + "troop_archer_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "troop_cavalry_idle",
    assetId: P + "troop_cavalry_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.5 },
  },
  // Batch 3 — monsters (Owner supplied images, processed Stage 4)
  {
    id: "monster_wolf_level_2_idle",
    assetId: P + "monster_wolf_level_2_idle.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "monster_bandit_level_3_idle",
    assetId: P + "monster_bandit_level_3_idle.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "monster_elite_level_5_idle",
    assetId: P + "monster_elite_level_5_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "monster_boss_idle",
    assetId: P + "monster_boss_idle.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.5 },
  },
  // Batch 4a — 6 existing buildings verified & registered
  {
    id: "building_barracks_level_1_idle",
    assetId: P + "building_barracks_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_archery_range_level_1_idle",
    assetId: P + "building_archery_range_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_stable_level_1_idle",
    assetId: P + "building_stable_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_lumber_mill_level_1_idle",
    assetId: P + "building_lumber_mill_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_military_academy_level_1_idle",
    assetId: P + "building_military_academy_level_1_idle.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_siege_workshop_level_1_idle",
    assetId: P + "building_siege_workshop_level_1_idle.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_hospital_level_1_idle",
    assetId: P + "building_hospital_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_scout_camp_level_1_idle",
    assetId: P + "building_scout_camp_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_watchtower_level_1_idle",
    assetId: P + "building_watchtower_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_farm_level_1_idle",
    assetId: P + "building_farm_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_wall_segment",
    assetId: P + "building_wall_segment.png",
    size: { width: 128, height: 64 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_gatehouse_level_1_idle",
    assetId: P + "building_gatehouse_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_iron_mine_level_1_idle",
    assetId: P + "building_iron_mine_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_stone_quarry_level_1_idle",
    assetId: P + "building_stone_quarry_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "building_warehouse_level_1_idle",
    assetId: P + "building_warehouse_level_1_idle.png",
    size: { width: 128, height: 128 },
    pivot: { x: 0.5, y: 0.85 },
  },
  {
    id: "terrain_forest",
    assetId: P + "terrain_forest.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_iron_mine",
    assetId: P + "terrain_iron_mine.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_stone_deposit",
    assetId: P + "terrain_stone_deposit.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_food_land",
    assetId: P + "terrain_food_land.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_rare_resource",
    assetId: P + "terrain_rare_resource.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "env_tree_pine",
    assetId: P + "env_tree_pine.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "env_tree_oak",
    assetId: P + "env_tree_oak.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "env_bush",
    assetId: P + "env_bush.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "env_rock",
    assetId: P + "env_rock.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "env_flower",
    assetId: P + "env_flower.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  // Batch D — Terrain Tiles (opaque full-bleed 256x256)
  {
    id: "terrain_grassland",
    assetId: P + "terrain_grassland.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_mountain",
    assetId: P + "terrain_mountain.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_desert",
    assetId: P + "terrain_desert.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_river",
    assetId: P + "terrain_river.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_lake",
    assetId: P + "terrain_lake.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "terrain_coast",
    assetId: P + "terrain_coast.png",
    size: { width: 256, height: 256 },
    pivot: { x: 0.5, y: 0.5 },
  },
  // Batch E — Effects (static single-frame)
  {
    id: "effect_attack",
    assetId: P + "effect_attack.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "effect_impact",
    assetId: P + "effect_impact.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "effect_projectile",
    assetId: P + "effect_projectile.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "effect_magic",
    assetId: P + "effect_magic.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "effect_construction",
    assetId: P + "effect_construction.png",
    size: { width: 96, height: 96 },
    pivot: { x: 0.5, y: 0.5 },
  },
  // Batch F — UI Icons (resource icons)
  {
    id: "ui_icon_wood",
    assetId: P + "ui_icon_wood.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "ui_icon_stone",
    assetId: P + "ui_icon_stone.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "ui_icon_iron",
    assetId: P + "ui_icon_iron.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "ui_icon_food",
    assetId: P + "ui_icon_food.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
  {
    id: "ui_icon_rare",
    assetId: P + "ui_icon_rare.png",
    size: { width: 64, height: 64 },
    pivot: { x: 0.5, y: 0.5 },
  },
];

/** Asset categories theo Stage 4 catalog. */
export type AssetCategory =
  | "troop"
  | "monster"
  | "building"
  | "resource"
  | "environment"
  | "effect"
  | "ui_icon";

export interface ManifestEntry {
  id: string;
  category: AssetCategory;
  sprite: SpriteDefinition;
  /** Layer mặc định (từ LAYERS) */
  defaultLayer: string;
}

export const MANIFEST: ManifestEntry[] = [
  { id: "troop_infantry_idle", category: "troop", sprite: ASSET_DEFINITIONS[0], defaultLayer: "TROOPS" },
  { id: "monster_goblin_level_1_idle", category: "monster", sprite: ASSET_DEFINITIONS[1], defaultLayer: "MONSTERS" },
  { id: "building_castle_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[2], defaultLayer: "BUILDINGS" },
  { id: "troop_archer_idle", category: "troop", sprite: ASSET_DEFINITIONS[3], defaultLayer: "TROOPS" },
  { id: "troop_cavalry_idle", category: "troop", sprite: ASSET_DEFINITIONS[4], defaultLayer: "TROOPS" },
  { id: "monster_wolf_level_2_idle", category: "monster", sprite: ASSET_DEFINITIONS[5], defaultLayer: "MONSTERS" },
  { id: "monster_bandit_level_3_idle", category: "monster", sprite: ASSET_DEFINITIONS[6], defaultLayer: "MONSTERS" },
  { id: "monster_elite_level_5_idle", category: "monster", sprite: ASSET_DEFINITIONS[7], defaultLayer: "MONSTERS" },
  { id: "monster_boss_idle", category: "monster", sprite: ASSET_DEFINITIONS[8], defaultLayer: "MONSTERS" },
  { id: "building_barracks_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[9], defaultLayer: "BUILDINGS" },
  { id: "building_archery_range_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[10], defaultLayer: "BUILDINGS" },
  { id: "building_stable_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[11], defaultLayer: "BUILDINGS" },
  { id: "building_lumber_mill_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[12], defaultLayer: "BUILDINGS" },
  { id: "building_military_academy_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[13], defaultLayer: "BUILDINGS" },
  { id: "building_siege_workshop_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[14], defaultLayer: "BUILDINGS" },
  { id: "building_hospital_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[15], defaultLayer: "BUILDINGS" },
  { id: "building_scout_camp_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[16], defaultLayer: "BUILDINGS" },
  { id: "building_watchtower_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[17], defaultLayer: "BUILDINGS" },
  { id: "building_farm_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[18], defaultLayer: "BUILDINGS" },
  { id: "building_wall_segment", category: "building", sprite: ASSET_DEFINITIONS[19], defaultLayer: "WALLS" },
  { id: "building_gatehouse_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[20], defaultLayer: "BUILDINGS" },
  { id: "building_iron_mine_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[21], defaultLayer: "BUILDINGS" },
  { id: "building_stone_quarry_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[22], defaultLayer: "BUILDINGS" },
  { id: "building_warehouse_level_1_idle", category: "building", sprite: ASSET_DEFINITIONS[23], defaultLayer: "BUILDINGS" },
  { id: "terrain_forest", category: "resource", sprite: ASSET_DEFINITIONS[24], defaultLayer: "RESOURCE_NODES" },
  { id: "terrain_iron_mine", category: "resource", sprite: ASSET_DEFINITIONS[25], defaultLayer: "RESOURCE_NODES" },
  { id: "terrain_stone_deposit", category: "resource", sprite: ASSET_DEFINITIONS[26], defaultLayer: "RESOURCE_NODES" },
  { id: "terrain_food_land", category: "resource", sprite: ASSET_DEFINITIONS[27], defaultLayer: "RESOURCE_NODES" },
  { id: "terrain_rare_resource", category: "resource", sprite: ASSET_DEFINITIONS[28], defaultLayer: "RESOURCE_NODES" },
  { id: "env_tree_pine", category: "environment", sprite: ASSET_DEFINITIONS[29], defaultLayer: "ENVIRONMENT" },
  { id: "env_tree_oak", category: "environment", sprite: ASSET_DEFINITIONS[30], defaultLayer: "ENVIRONMENT" },
  { id: "env_bush", category: "environment", sprite: ASSET_DEFINITIONS[31], defaultLayer: "ENVIRONMENT" },
  { id: "env_rock", category: "environment", sprite: ASSET_DEFINITIONS[32], defaultLayer: "ENVIRONMENT" },
  { id: "env_flower", category: "environment", sprite: ASSET_DEFINITIONS[33], defaultLayer: "ENVIRONMENT" },
  { id: "terrain_grassland", category: "environment", sprite: ASSET_DEFINITIONS[34], defaultLayer: "TERRAIN" },
  { id: "terrain_mountain", category: "environment", sprite: ASSET_DEFINITIONS[35], defaultLayer: "TERRAIN" },
  { id: "terrain_desert", category: "environment", sprite: ASSET_DEFINITIONS[36], defaultLayer: "TERRAIN" },
  { id: "terrain_river", category: "environment", sprite: ASSET_DEFINITIONS[37], defaultLayer: "TERRAIN" },
  { id: "terrain_lake", category: "environment", sprite: ASSET_DEFINITIONS[38], defaultLayer: "TERRAIN" },
  { id: "terrain_coast", category: "environment", sprite: ASSET_DEFINITIONS[39], defaultLayer: "TERRAIN" },
  { id: "effect_attack", category: "effect", sprite: ASSET_DEFINITIONS[40], defaultLayer: "EFFECTS" },
  { id: "effect_impact", category: "effect", sprite: ASSET_DEFINITIONS[41], defaultLayer: "EFFECTS" },
  { id: "effect_projectile", category: "effect", sprite: ASSET_DEFINITIONS[42], defaultLayer: "EFFECTS" },
  { id: "effect_magic", category: "effect", sprite: ASSET_DEFINITIONS[43], defaultLayer: "EFFECTS" },
  { id: "effect_construction", category: "effect", sprite: ASSET_DEFINITIONS[44], defaultLayer: "EFFECTS" },
  { id: "ui_icon_wood", category: "ui_icon", sprite: ASSET_DEFINITIONS[45], defaultLayer: "UI_OVERLAY" },
  { id: "ui_icon_stone", category: "ui_icon", sprite: ASSET_DEFINITIONS[46], defaultLayer: "UI_OVERLAY" },
  { id: "ui_icon_iron", category: "ui_icon", sprite: ASSET_DEFINITIONS[47], defaultLayer: "UI_OVERLAY" },
  { id: "ui_icon_food", category: "ui_icon", sprite: ASSET_DEFINITIONS[48], defaultLayer: "UI_OVERLAY" },
  { id: "ui_icon_rare", category: "ui_icon", sprite: ASSET_DEFINITIONS[49], defaultLayer: "UI_OVERLAY" },
];

let registered = false;

/** Đăng ký toàn bộ manifest vào SpriteManager (gọi 1 lần lúc khởi tạo). */
export function registerManifest(): void {
  if (registered) return;
  registerSprites(ASSET_DEFINITIONS);
  registered = true;
}

/** Preload tất cả asset trong manifest. */
export async function preloadManifest(): Promise<{ loaded: number; failed: string[] }> {
  registerManifest();
  const failed: string[] = [];
  let loaded = 0;
  await Promise.all(
    ASSET_DEFINITIONS.map(async (def) => {
      try {
        const tex = await loadSpriteTexture(def.id);
        if (tex) loaded++;
        else failed.push(def.id);
      } catch {
        failed.push(def.id);
      }
    })
  );
  return { loaded, failed };
}

/** Tra cứu manifest entry theo ID. */
export function getManifestEntry(id: string): ManifestEntry | null {
  return MANIFEST.find((entry) => entry.id === id) ?? null;
}

/** Kiểm tra asset đã load chưa. */
export function isAssetLoaded(assetPath: string): boolean {
  return isLoaded(assetPath);
}

/** Lấy lỗi load (nếu có). */
export function getLoadErrors() {
  return getErrors();
}

/**
 * Pending assets — chưa sản xuất. Đây là catalog tham khảo, KHÔNG đăng ký
 * vào SpriteManager (vì file chưa tồn tại). Owner approve từng batch.
 */
export const PENDING_ASSETS: Record<AssetCategory, string[]> = {
  troop: [], // Batch 2 produced: archer, cavalry
  monster: [], // Batch 3 produced: wolf, bandit, elite, boss
  building: [], // Batch A complete (9/9)
  resource: [], // Batch B complete (5/5)
  environment: [], // Batch C props complete (5/5), Batch D terrain complete (6/6)
  effect: [], // Batch E complete (5/5)
  ui_icon: [], // Batch F complete (5/5)
};
