# A2 Kingdom — Stage 5: Visual Integration Production Log

**Roadmap:** `docs/architecture/STAGE5_VISUAL_INTEGRATION_ROADMAP.md`  
**Milestone Completed:** Milestone 1 — Asset Integration (T1.1–T1.6)  
**Date:** 2026-11-28  

---

## 1. Tasks Completed

| Task ID | Scope (per Roadmap §9) | Status | Summary |
|---|---|---|---|
| **T1.1** | Connect `WorldScene2D` to `WorldPageClient3D` | DONE | Added `coords2d.ts`, `WorldContent2D.tsx`, `useCameraStore` sync (`viewMode` & `target`) and `preloadManifest()` in `WorldScene2D.tsx`, and reversible `3D` (default) / `2D` toggle (`?renderer=2d` or HUD button) in `WorldPageClient3D.tsx`. |
| **T1.2** | Implement `Terrain2D` & `Vegetation2D` | DONE | Tiled `TERRAIN_SIZE_UNITS` (480×480) via `getBiomeAtWorld` across 6 `terrain_*` assets on `LAYERS.TERRAIN` (20) and seeded biome scatter across 5 `env_*` assets on `LAYERS.ENVIRONMENT` (30) using `BatchSpriteRenderer`. |
| **T1.3** | Implement `Castle2D` (Buildings, Walls, Plots) | DONE | Rendered Castle, 14 `WORLD_BUILDING_TYPES`, wall ring (`building_wall_segment`), watchtowers (`9001..9004`), gatehouse (`9000`), and interactive placement/selection plots on `LAYERS.BUILDINGS` (50) & `LAYERS.WALLS` (55). |
| **T1.4** | Implement `WorldMap2D` (Resources & Monsters) | DONE | Rendered `RESOURCE_NODES` (`terrain_*`, `LAYERS.RESOURCE_NODES` 40) and `ROGUE_CAMPS` (`monster_*`, `LAYERS.MONSTERS` 65) with status/selection rings and `onSelect`. |
| **T1.5** | Implement `Army2D`, `RemoteCastles2D`, `FogOfWar2D` | DONE | Rendered garrisoned troops (`troop_*`, `LAYERS.TROOPS` 60), nearby player castles (`building_castle_level_1_idle`), unexplored frontier cells (`LAYERS.FOG_OF_WAR` 10), and active scout beacons (`LAYERS.UI_OVERLAY` 100). |
| **T1.6** | Integrate `Effects2D` & UI Resource Icons | DONE | Wired `effect_attack`, `effect_impact`, `effect_projectile`, `effect_magic`, `effect_construction` on `LAYERS.EFFECTS` (70) and integrated `ui_icon_{wood,stone,iron,food,rare}` as `<img>` elements in `WorldPageClient3D.tsx` HUD resource bar. |

---

## 2. Files Created and Modified

### Created
- `src/components/world2d/coords2d.ts`
- `src/components/world2d/WorldContent2D.tsx`
- `src/components/world2d/Terrain2D.tsx`
- `src/components/world2d/Vegetation2D.tsx`
- `src/components/world2d/Castle2D.tsx`
- `src/components/world2d/WorldMap2D.tsx`
- `src/components/world2d/Army2D.tsx`
- `src/components/world2d/RemoteCastles2D.tsx`
- `src/components/world2d/FogOfWar2D.tsx`
- `src/components/world2d/Effects2D.tsx`
- `docs/architecture/STAGE5_PRODUCTION_LOG.md`

### Modified
- `src/components/world2d/WorldScene2D.tsx` (added `preloadManifest()` on mount, `useCameraStore` sync, `CanvasSizeSync` ResizeObserver, 2D `OrbitControls` `screenSpacePanning`)
- `src/components/world2d/index.ts` (exported Milestone 1 components and types)
- `src/components/WorldPageClient3D.tsx` (shared `worldSceneProps`, reversible `3D` default / `2D` toggle, `ui_icon_*` HUD resource bar)

---

## 3. Assets Integrated (50 / 50 Stage 4 Assets)

- **Troops (3):** `troop_infantry_idle`, `troop_archer_idle`, `troop_cavalry_idle` → `Army2D`
- **Monsters (5):** `monster_goblin_level_1_idle`, `monster_wolf_level_2_idle`, `monster_bandit_level_3_idle`, `monster_elite_level_5_idle`, `monster_boss_idle` → `WorldMap2D`
- **Buildings & Walls (16):** `building_castle_level_1_idle`, 14 `building_<type>_level_1_idle`, `building_wall_segment` → `Castle2D`, `RemoteCastles2D`
- **Resource Nodes (5):** `terrain_forest`, `terrain_iron_mine`, `terrain_stone_deposit`, `terrain_food_land`, `terrain_rare_resource` → `WorldMap2D`
- **Environment Props (5):** `env_tree_pine`, `env_tree_oak`, `env_bush`, `env_rock`, `env_flower` → `Vegetation2D`
- **Terrain Tiles (6):** `terrain_grassland`, `terrain_mountain`, `terrain_desert`, `terrain_river`, `terrain_lake`, `terrain_coast` → `Terrain2D`
- **Effects (5):** `effect_attack`, `effect_impact`, `effect_projectile`, `effect_magic`, `effect_construction` → `Effects2D`
- **UI Icons (5):** `ui_icon_wood`, `ui_icon_stone`, `ui_icon_iron`, `ui_icon_food`, `ui_icon_rare` → `WorldPageClient3D` HUD resource bar (`<img>`)

---

## 4. Architecture Decisions

1. **Non-destructive 3D Fallback:** `WorldPageClient3D` defaults to `"3d"` (`<WorldEngine><WorldScene /></WorldEngine>`). Switching to `"2d"` mounts `<WorldScene2D><WorldContent2D /></WorldScene2D>` via conditional rendering so only one WebGL `<Canvas>` is active at a time, sharing the exact same `worldSceneProps` and realtime/snapshot state.
2. **Canonical Coordinate Projection:** `coords2d.ts` projects `(R_x, R_z)` from `worldToRender()` to `[R_x, -R_z, layerID * 0.05 + ySortOffset]` without altering `world-coordinates.ts` or `BiomeManager.ts`.
3. **Stage 3 Foundation Reuse:** All sprites and batches use `SpriteRenderer` / `BatchSpriteRenderer`, `SpriteManager`, `LayerManager`, and `AssetLoader` directly without duplication.

---

## 5. Known Limitations & Scope Boundaries

- **Milestone 2 Deferred:** `AnimationTicker` and procedural/sprite-sheet animations are intentionally deferred to Milestone 2.
- **Milestone 3 Deferred:** `terrain_coast` diagonal repeat mitigation, ground contact shadows, and `WorldObjectPanel` / modal icon polish are deferred to Milestone 3.
