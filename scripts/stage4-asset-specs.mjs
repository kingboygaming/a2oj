/**
 * Shared Stage 4 static asset specification table (15 produced + 35 pending = 50 total).
 * Used by verify-all-assets.mjs, process-incoming-assets.mjs, and generate-preview-sheet.mjs.
 */
export const STAGE4_ASSETS = [
  // --- Troops (3 produced) ---
  { id: "troop_infantry_idle", category: "troop", w: 128, h: 128, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TROOPS", alphaMode: "transparent", fit: "contain", label: "Infantry" },
  { id: "troop_archer_idle", category: "troop", w: 128, h: 128, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TROOPS", alphaMode: "transparent", fit: "contain", label: "Archer" },
  { id: "troop_cavalry_idle", category: "troop", w: 128, h: 128, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TROOPS", alphaMode: "transparent", fit: "contain", label: "Cavalry" },

  // --- Monsters (5 produced) ---
  { id: "monster_goblin_level_1_idle", category: "monster", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "MONSTERS", alphaMode: "transparent", fit: "contain", label: "Goblin" },
  { id: "monster_wolf_level_2_idle", category: "monster", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "MONSTERS", alphaMode: "transparent", fit: "contain", label: "Wolf" },
  { id: "monster_bandit_level_3_idle", category: "monster", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "MONSTERS", alphaMode: "transparent", fit: "contain", label: "Bandit" },
  { id: "monster_elite_level_5_idle", category: "monster", w: 128, h: 128, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "MONSTERS", alphaMode: "transparent", fit: "contain", label: "Elite" },
  { id: "monster_boss_idle", category: "monster", w: 256, h: 256, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "MONSTERS", alphaMode: "transparent", fit: "contain", label: "Boss" },

  // --- Buildings (7 produced + 9 pending) ---
  { id: "building_castle_level_1_idle", category: "building", w: 256, h: 256, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Castle" },
  { id: "building_barracks_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Barracks" },
  { id: "building_archery_range_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Archery" },
  { id: "building_stable_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Stable" },
  { id: "building_lumber_mill_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Lumber Mill" },
  { id: "building_military_academy_level_1_idle", category: "building", w: 256, h: 256, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Academy" },
  { id: "building_siege_workshop_level_1_idle", category: "building", w: 256, h: 256, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Siege" },
  { id: "building_hospital_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Hospital" },
  { id: "building_scout_camp_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Scout Camp" },
  { id: "building_watchtower_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Watchtower" },
  { id: "building_gatehouse_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Gatehouse" },
  { id: "building_iron_mine_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Iron Mine" },
  { id: "building_stone_quarry_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Quarry" },
  { id: "building_farm_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Farm" },
  { id: "building_warehouse_level_1_idle", category: "building", w: 128, h: 128, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "BUILDINGS", alphaMode: "transparent", fit: "contain", label: "Warehouse" },
  { id: "building_wall_segment", category: "building", w: 128, h: 64, pivot: { x: 0.5, y: 0.85 }, defaultLayer: "WALLS", alphaMode: "transparent", fit: "contain", label: "Wall" },

  // --- Resources (5 pending) ---
  { id: "terrain_forest", category: "resource", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "RESOURCE_NODES", alphaMode: "transparent", fit: "contain", label: "Res Forest" },
  { id: "terrain_iron_mine", category: "resource", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "RESOURCE_NODES", alphaMode: "transparent", fit: "contain", label: "Res Iron" },
  { id: "terrain_stone_deposit", category: "resource", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "RESOURCE_NODES", alphaMode: "transparent", fit: "contain", label: "Res Stone" },
  { id: "terrain_food_land", category: "resource", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "RESOURCE_NODES", alphaMode: "transparent", fit: "contain", label: "Res Food" },
  { id: "terrain_rare_resource", category: "resource", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "RESOURCE_NODES", alphaMode: "transparent", fit: "contain", label: "Res Rare" },

  // --- Environment Props (5 pending) ---
  { id: "env_tree_pine", category: "environment", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "ENVIRONMENT", alphaMode: "transparent", fit: "contain", label: "Pine" },
  { id: "env_tree_oak", category: "environment", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "ENVIRONMENT", alphaMode: "transparent", fit: "contain", label: "Oak" },
  { id: "env_bush", category: "environment", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "ENVIRONMENT", alphaMode: "transparent", fit: "contain", label: "Bush" },
  { id: "env_rock", category: "environment", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "ENVIRONMENT", alphaMode: "transparent", fit: "contain", label: "Rock" },
  { id: "env_flower", category: "environment", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "ENVIRONMENT", alphaMode: "transparent", fit: "contain", label: "Flower" },

  // --- Terrain Tiles (6 pending, full-bleed opaque) ---
  { id: "terrain_grassland", category: "environment", w: 256, h: 256, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TERRAIN", alphaMode: "opaque", fit: "cover", label: "Grassland" },
  { id: "terrain_mountain", category: "environment", w: 256, h: 256, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TERRAIN", alphaMode: "opaque", fit: "cover", label: "Mountain" },
  { id: "terrain_desert", category: "environment", w: 256, h: 256, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TERRAIN", alphaMode: "opaque", fit: "cover", label: "Desert" },
  { id: "terrain_river", category: "environment", w: 256, h: 256, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TERRAIN", alphaMode: "opaque", fit: "cover", label: "River" },
  { id: "terrain_lake", category: "environment", w: 256, h: 256, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TERRAIN", alphaMode: "opaque", fit: "cover", label: "Lake" },
  { id: "terrain_coast", category: "environment", w: 256, h: 256, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "TERRAIN", alphaMode: "opaque", fit: "cover", label: "Coast" },

  // --- Effects (5 pending, static single-frame) ---
  { id: "effect_attack", category: "effect", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "EFFECTS", alphaMode: "transparent", fit: "contain", label: "FX Attack" },
  { id: "effect_impact", category: "effect", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "EFFECTS", alphaMode: "transparent", fit: "contain", label: "FX Impact" },
  { id: "effect_projectile", category: "effect", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "EFFECTS", alphaMode: "transparent", fit: "contain", label: "FX Arrow" },
  { id: "effect_magic", category: "effect", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "EFFECTS", alphaMode: "transparent", fit: "contain", label: "FX Magic" },
  { id: "effect_construction", category: "effect", w: 96, h: 96, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "EFFECTS", alphaMode: "transparent", fit: "contain", label: "FX Build" },

  // --- UI Icons (5 pending, resource icons only) ---
  { id: "ui_icon_wood", category: "ui_icon", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "UI_OVERLAY", alphaMode: "transparent", fit: "contain", label: "Icon Wood" },
  { id: "ui_icon_stone", category: "ui_icon", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "UI_OVERLAY", alphaMode: "transparent", fit: "contain", label: "Icon Stone" },
  { id: "ui_icon_iron", category: "ui_icon", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "UI_OVERLAY", alphaMode: "transparent", fit: "contain", label: "Icon Iron" },
  { id: "ui_icon_food", category: "ui_icon", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "UI_OVERLAY", alphaMode: "transparent", fit: "contain", label: "Icon Food" },
  { id: "ui_icon_rare", category: "ui_icon", w: 64, h: 64, pivot: { x: 0.5, y: 0.5 }, defaultLayer: "UI_OVERLAY", alphaMode: "transparent", fit: "contain", label: "Icon Rare" },
];
