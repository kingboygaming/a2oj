# A2 Kingdom — Stage 5: Full Visual Integration Roadmap

**Version:** 1.0  
**Status:** DRAFT — Ready for Owner Review & Authorization  
**Date:** 2026-11-27  
**Prerequisites:** Stage 3 (2D Foundation) & Stage 4 (50/50 Asset Production PASS)  
**Scope:** Planning & Architecture Only (No runtime implementation in this document)

---

## 1. Executive Summary

Stage 4 (Asset Production) is officially complete with **50/50 assets verified** (`passed=50, failed=0, pending=0`), registered in `src/components/world2d/assetManifest.ts`, and validated via `npx tsc --noEmit` and `node scripts/verify-all-assets.mjs --strict`.

However, repository inspection reveals that **the Stage 3 2D rendering foundation (`src/components/world2d/`) is not yet connected to the live game world**, which currently runs on the procedural 3D pipeline (`src/app/world/page.tsx` → `WorldPageClient3D.tsx` → `world3d/`). Furthermore, several Stage 3 foundation modules (`WorldScene2D.tsx`, `SpriteRenderer.tsx`, `SpriteManager.tsx`, `AnimationController.tsx`, `LayerManager.tsx`, `AssetLoader.tsx`) contain unpatched bugs and incomplete features (such as `useFrame` called outside `<Canvas>`, missing `orthographic` camera prop, inverted viewport culling math, unapplied sprite pivots, and per-frame React state updates in `useAnimationController`).

Stage 5 will transform A2 Kingdom's World view into a cohesive, hand-painted 2D medieval strategy experience across three sequential milestones:
1. **Milestone 0 / Pre-Flight (Foundation Stabilization):** Fix critical bugs in existing `world2d/` modules without duplicating or rebuilding them.
2. **Milestone 1 — Asset Integration:** Connect all 50 Stage 4 assets to runtime entities (terrain, environment, resources, buildings, walls, troops, monsters, remote castles, effects, and UI icons) and wire `WorldScene2D` into `WorldPageClient3D` while preserving 100% of gameplay, API, database, and multiplayer behavior.
3. **Milestone 2 — Animation System:** Implement lightweight, culled, non-allocating animations for buildings, troops, monsters, and effects using the stabilized `AnimationController` and single-frame/transform-driven techniques.
4. **Milestone 3 — World Visual Polish:** Upgrade terrain transitions (including mitigating the known `terrain_coast` diagonal repeat pattern), natural environment distribution, building/wall visual hierarchy, ground contact shadows, Y-depth sorting, selection/hover feedback, and draw-call batching.

---

## 2. Current Repository Audit

### 2.1. Active Production World Pipeline (Verified)

| File Path | Status | Existing Behavior | Missing / Gap for 2D | Dependencies & Risks |
|---|---|---|---|---|
| `src/app/world/page.tsx` | Active | Server component; authenticates user (`getCurrentUser()`), loads `initialSnapshot` (`loadWorldSnapshot()`), renders `<WorldPageClient3D />`. | None (must remain untouched). | Auth & DB snapshot contract. |
| `src/components/WorldPageClient3D.tsx` | Active (2,494 lines) | Manages world state, polling/realtime (`useWorldRealtime`), HUD, modals, building placement, army dispatch, scout reports. Dynamically imports `WorldEngine` and `WorldScene` from `world3d/`. | No integration with `world2d/`. | Tightly coupled to `world3d` stores (`useCameraStore`, `useViewStore`, `useGraphicsStore`). |
| `src/components/WorldPageClient.tsx` | Legacy (827 lines) | Older non-canvas world UI; not imported by `src/app/world/page.tsx`. | N/A | Do not modify. |
| `src/lib/world-coordinates.ts` | Active | Canonical coordinate system (`CHUNK_SIZE = 20_000`, `METERS_PER_RENDER_UNIT = 200`, `VIEW_RADIUS_UNITS = 220`, `TERRAIN_SIZE_UNITS = 480`, `worldToRender`). | Needs a thin 2D projection helper (`(R_x, R_z) → [x, -z, layerZ]`) without altering canonical math. | Shared by server & client. |
| `src/lib/world-buildings.ts` | Active | Defines 14 `WORLD_BUILDING_TYPES`, `worldPlotPosition(index)` spiral layout, `WORLD_GATEHOUSE_PLOT_INDEX = 9000`, `WORLD_WATCHTOWER_PLOT_INDEXES = [9001..9004]`. | None (reuse `worldPlotPosition` directly). | Plot indices persisted in DB. |
| `src/lib/world-map-objects.ts` | Active | Defines 5 `ResourceNodeKind`s, `RESOURCE_NODES`, and `ROGUE_CAMPS` (`LEVEL_1`, `LEVEL_2`, `LEVEL_3`, `ELITE`). | None (1:1 mapping to Stage 4 assets). | Used by server & client. |
| `src/components/world3d/terrain/BiomeManager.ts` | Active | Deterministic hash-based 2D noise (`getBiomeAtWorld`, `heightAtRender`) for 7 biomes: `GRASSLAND`, `FOREST`, `MOUNTAIN`, `DESERT`, `RIVER`, `LAKE`, `COAST`. | Reuse `getBiomeAtWorld` for 2D tile selection so world generation remains identical. | Must not alter biome rules. |
| `src/components/world3d/engine/useGraphicsStore.ts` | Active | Zustand store for `LOW | MEDIUM | HIGH` quality presets (`a2k-graphics`). | Can optionally host 2D/3D mode or reuse quality presets for 2D vegetation density & shadows. | Hydration-safe pattern must be kept. |

### 2.2. Stage 3 2D Foundation Audit (`src/components/world2d/`)

All 8 files in `src/components/world2d/` exist, compile cleanly under `npx tsc --noEmit`, and are **currently unused** by the rest of `src/`.

| File Path | Status | Existing Behavior | Missing Functionality & Verified Bugs | Dependencies & Risks |
|---|---|---|---|---|
| `src/components/world2d/AssetLoader.tsx` | Partial / Reusable | Caches `HTMLImageElement` and `THREE.Texture` by `src`, deduplicates in-flight loads, provides `useAssetLoader`, `loadTexture`, `createTextureFromImage`. | 1. Defaults to `THREE.NearestFilter` (may cause shimmering on hand-painted 128/256px assets when zoomed out).<br>2. `clearCache()` clears Maps without calling `texture.dispose()` (GPU memory leak).<br>3. No fallback texture on load failure. | Low risk; easy to patch in place. |
| `src/components/world2d/SpriteManager.tsx` | Partial / Buggy | Registers `SpriteDefinition` (`id`, `assetId`, `size`, `pivot`, `uvRect`), caches textures, creates `SpriteMaterial` (`transparent: true, depthWrite: false, depthTest: false`). | 1. **Bug:** `createSpriteInfo` mutates `material.map.offset/repeat` on the shared cached `THREE.Texture` instead of cloning texture.<br>2. `pivot` is stored in `SpriteDefinition` but never consumed by `SpriteRenderer`. | Medium risk if sprite sheets/atlases are introduced. |
| `src/components/world2d/LayerManager.tsx` | Functional / Needs Hardening | Zustand singleton `layerManager` with `LAYERS` (`BACKGROUND=0` → `UI_CANVAS=999`). | 1. `register`/`unregister` mutates `Map` in-place and spreads `{ ...state }`.<br>2. `SpriteRenderer` registers `objectId` keyed by position, causing churn when entities move. | Low risk; `LAYERS` constants are already aligned with `assetManifest.ts`. |
| `src/components/world2d/SpriteRenderer.tsx` | Incomplete / Critical Bugs | Renders `THREE.Sprite` or `BatchSpriteRenderer` (`InstancedMesh`), registers with `LayerManager`, attempts viewport culling. | 1. **Critical Bug:** `<primitive object={new THREE.Sprite(materialRef.current)} />` allocates a new `THREE.Sprite` on every React render.<br>2. **Critical Bug:** Culling math uses `* cam.zoom` instead of `/ cam.zoom` and ignores `cam.position.x/y`.<br>3. **Missing:** Does not apply `pivot` (`sprite.center`) from `SpriteManager`.<br>4. **Missing:** No click/hover pointer handlers (`onClick`, `onPointerOver`, `onPointerOut`) needed for selection.<br>5. `BatchSpriteRenderer` does not update matrices on `instances` change or dispose geometry/material on unmount. | **HIGH** — blocks Milestone 1 if unfixed. |
| `src/components/world2d/AnimationController.tsx` | Incomplete / Critical Bugs | `SpriteSheetDefinition`, `playAnimation`, `stopAnimation`, `pauseAnimation`, `resumeAnimation`, `updateAnimations`, `useAnimationController`. | 1. **Critical Bug:** `useAnimationController` calls `updateAnimations(state.clock.getDelta())` inside every component's `useFrame`, advancing global animation state N times per frame.<br>2. **Critical Bug:** Calls `setCurrentFrame(frame)` every frame, triggering 60fps React re-renders.<br>3. **Gap:** Designed for multi-frame sprite sheets, whereas Stage 4 produced 50 single-frame PNGs. Needs lightweight transform/opacity/UV animation support without extra React renders.<br>4. **Missing:** Off-screen animation culling. | **HIGH** — blocks Milestone 2 if unfixed. |
| `src/components/world2d/WorldScene2D.tsx` | Broken / Skeleton | Exports `WorldScene2D`, `Layer2D`, `BackgroundLayer`, `PreloadAssets`. | 1. **Critical Bug:** Calls `useFrame()` directly inside `WorldScene2D` (outside `<Canvas>`), which throws an R3F context error at runtime.<br>2. **Critical Bug:** Creates `new THREE.OrthographicCamera` in `useEffect` instead of `<Canvas orthographic camera={...} />`.<br>3. **Bug:** `Layer2D` generates `Math.random()` `objectId` on every render.<br>4. **Bug:** `BackgroundLayer` leaks `PlaneGeometry`/`MeshBasicMaterial` on resize. | **HIGH** — blocks Milestone 1 if unfixed. |
| `src/components/world2d/assetManifest.ts` | Complete (50/50) | Registers all 50 Stage 4 assets in `ASSET_DEFINITIONS` and `MANIFEST`, with `preloadManifest()` and `getManifestEntry()`. | None. Do not modify asset IDs or dimensions. | Verified 50/50 PASS. |
| `src/components/world2d/index.ts` | Complete | Re-exports all `world2d` modules. | Add exports for any new helper types/components in `world2d/` only. | Low risk. |

---

## 3. Existing Architecture Overview

The target Stage 5 architecture preserves all gameplay, database, API, and realtime multiplayer systems, swapping only the rendering layer inside `WorldPageClient3D.tsx` (or via a clean view adapter) from `world3d` to `world2d`:

```mermaid
flowchart TB
    subgraph Server["Server & Domain (Unchanged)"]
        DB["Prisma / WorldSnapshot"]
        Coords["world-coordinates.ts (m ↔ render units)"]
        Buildings["world-buildings.ts (plots & definitions)"]
        MapObj["world-map-objects.ts (nodes & camps)"]
        Biome["BiomeManager.ts (deterministic noise)"]
    end

    subgraph Client["WorldPageClient3D.tsx (State, Realtime, HUD)"]
        State["Snapshot + useWorldRealtime + Selection State"]
        HUD["React HTML Overlays (Panels, Minimap, Marches HUD)"]
    end

    subgraph World2D["src/components/world2d/ (Stage 3 + Stage 5)"]
        Scene["WorldScene2D (R3F Canvas + OrthographicCamera + OrbitControls)"]
        Loader["AssetLoader + assetManifest (50 Stage 4 PNGs)"]
        Sprites["SpriteManager + SpriteRenderer / BatchSpriteRenderer"]
        Layers["LayerManager (LAYERS 0 → 999)"]
        Anim["AnimationController (Centralized Ticker + Transform/Sheet)"]
    end

    DB --> State
    Coords --> World2D
    Buildings --> World2D
    MapObj --> World2D
    Biome --> World2D
    State --> Scene
    State --> HUD
    Scene --> Loader
    Scene --> Sprites
    Scene --> Layers
    Scene --> Anim
```

---

## 4. Stage 4 Asset Inventory Reference

All **50/50** assets reside in `public/assets/prototype/*.png`, are RGBA PNG-32 (`ch=4`), and are registered in `src/components/world2d/assetManifest.ts`:

| Category | Count | Asset IDs & Dimensions | Default `LAYERS` | Target Runtime Entity |
|---|---|---|---|---|
| **Troops** | 3 | `troop_infantry_idle` (128×128), `troop_archer_idle` (128×128), `troop_cavalry_idle` (128×128) | `TROOPS` (60) | `Army2D` (garrisoned & marching units) |
| **Monsters** | 5 | `monster_goblin_level_1_idle` (96×96), `monster_wolf_level_2_idle` (96×96), `monster_bandit_level_3_idle` (96×96), `monster_elite_level_5_idle` (128×128), `monster_boss_idle` (256×256) | `MONSTERS` (65) | `WorldMap2D` (`ROGUE_CAMP` tiers + world boss/events) |
| **Buildings & Walls** | 16 | `building_castle_level_1_idle` (256×256), `building_military_academy_level_1_idle` (256×256), `building_siege_workshop_level_1_idle` (256×256), 11× 128×128 buildings (`barracks`, `archery_range`, `stable`, `lumber_mill`, `hospital`, `scout_camp`, `watchtower`, `farm`, `gatehouse`, `iron_mine`, `stone_quarry`, `warehouse` — 12 total 128×128), `building_wall_segment` (128×64) | `BUILDINGS` (50), `WALLS` (55) | `Castle2D` & `RemoteCastles2D` (buildings, fortifications, wall ring) |
| **Resource Nodes** | 5 | `terrain_forest`, `terrain_iron_mine`, `terrain_stone_deposit`, `terrain_food_land`, `terrain_rare_resource` (all 96×96) | `RESOURCE_NODES` (40) | `WorldMap2D` (`RESOURCE_NODES` in `world-map-objects.ts`) |
| **Environment Props** | 5 | `env_tree_pine` (96×96), `env_tree_oak` (96×96), `env_bush` (64×64), `env_rock` (64×64), `env_flower` (64×64) | `ENVIRONMENT` (30) | `Vegetation2D` (biome-driven scatter) |
| **Terrain Tiles** | 6 | `terrain_grassland`, `terrain_mountain`, `terrain_desert`, `terrain_river`, `terrain_lake`, `terrain_coast` (all 256×256, opaque) | `TERRAIN` (20) | `Terrain2D` (chunked/grid biome tilemap) |
| **Effects** | 5 | `effect_attack` (96×96), `effect_impact` (96×96), `effect_projectile` (64×64), `effect_magic` (96×96), `effect_construction` (96×96) | `EFFECTS` (70) | `Effects2D` (combat, healing, construction feedback) |
| **UI Icons** | 5 | `ui_icon_wood`, `ui_icon_stone`, `ui_icon_iron`, `ui_icon_food`, `ui_icon_rare` (all 64×64) | `UI_OVERLAY` (100) / React HUD | React HUD resource bar & panels (`WorldPageClient3D` / `WorldObjectPanel`) — **not** world sprites |

> **Known Stage 4 Visual Notes:**
> - `terrain_coast`: Toroidal edge blend passes technical checks (`L/R=3.18, T/B=3.93`) but shows a diagonal sand/water repeat pattern in 3×3 tiling. Address in **Milestone 3** via render-time rotation/flipping/blending.
> - `ui_icon_iron`: Minor semi-transparent gray bottom-edge pixels (`73` pixels); unobtrusive at 32×32 HUD scale.

---

## 5. Milestone 1 — Asset Integration

**Goal:** Stabilize `world2d/` foundation bugs and connect all 50 Stage 4 assets to live runtime entities while preserving 100% of existing gameplay, multiplayer, and UI behavior.

### 5.1. Pre-Integration Foundation Fixes (in `src/components/world2d/`)
- **Fix `WorldScene2D.tsx`:** Move `useFrame` hooks into an internal `<SceneController>` child component inside `<Canvas>`. Configure `<Canvas orthographic camera={{ zoom: 1, near: 0.1, far: 2000, position: [0, 0, 100] }}>`. Sync `useCameraStore` (`target`, `viewMode`) to OrthographicCamera pan/zoom without breaking `OrbitControls`. Fix `Layer2D` stable ID (`useId()`) and `BackgroundLayer` geometry/material disposal.
- **Fix `SpriteRenderer.tsx`:** Store `THREE.Sprite` in a `useRef` (do not `new THREE.Sprite()` in JSX). Fix viewport culling math (`halfWidth = (cam.right - cam.left) / (2 * cam.zoom)` offset by `cam.position.x/y`). Apply `pivot` from `SpriteManager` via `sprite.center.set(pivot.x, 1 - pivot.y)` so `{0.5, 0.85}` anchors buildings at their ground base. Add optional pointer events (`onClick`, `onPointerOver`, `onPointerOut`) for entity selection.
- **Fix `SpriteManager.tsx` & `AssetLoader.tsx`:** Clone texture before mutating `offset`/`repeat` in `createSpriteInfo`. Dispose textures in `clearCache()`. Add safe fallback (e.g., translucent colored placeholder or null-safe guard) when an asset fails to load. Default `createTextureFromImage` to `LinearFilter` (with optional `NearestFilter` override) for crisp hand-painted sprites.

### 5.2. Entity-to-Asset Mapping & World Projection
- **Coordinate Projection:** Map canonical 3D render coordinates `(R_x, R_z)` (`worldToRender`) to 2D scene coordinates `(x = R_x, y = -R_z)` so North (`-Z` in 3D) is Up (`+Y` in 2D) and East (`+X`) is Right (`+X`).
- **Terrain (`Terrain2D`):** Tile `TERRAIN_SIZE_UNITS` (480×480) around `(0,0)` using `getBiomeAtWorld(worldX, worldZ)` from `BiomeManager.ts`. Map biomes to the 6 terrain tiles (`FOREST` uses `terrain_grassland` base). Render via `BatchSpriteRenderer` / instanced quads on `LAYERS.TERRAIN`.
- **Environment (`Vegetation2D`):** Reuse deterministic seeded scatter logic from `VegetationSystem.tsx` (respecting `CITY_EXCLUSION_RADIUS` and `useGraphicsStore.settings.vegetationDensity`) and render `env_tree_pine`, `env_tree_oak`, `env_bush`, `env_rock`, `env_flower` via `BatchSpriteRenderer` on `LAYERS.ENVIRONMENT`.
- **Buildings & Walls (`Castle2D`):** Map player's Castle (`building_castle_level_1_idle`), 14 `WorldBuildingType`s (`WORLD_BUILDING_TYPES` → `building_<type>_level_1_idle`), `WALLS` (`building_wall_segment` around `wallRadius`), `WATCHTOWER` (`9001..9004`), and `GATEHOUSE` (`9000`) using `worldPlotPosition(index)`. Preserve plot selection, placement preview, and click-to-inspect.
- **Resource Nodes & Rogue Camps (`WorldMap2D`):** Map `RESOURCE_NODES` (`FOREST`, `IRON_MINE`, `STONE_DEPOSIT`, `FOOD_LAND`, `RARE_RESOURCE`) to `terrain_*` on `LAYERS.RESOURCE_NODES`, and `ROGUE_CAMPS` (`LEVEL_1`, `LEVEL_2`, `LEVEL_3`, `ELITE`) + boss events to `monster_*` on `LAYERS.MONSTERS`.
- **Troops (`Army2D`):** Map garrisoned & marching `INFANTRY`, `ARCHERS`, `CAVALRY` to `troop_infantry_idle`, `troop_archer_idle`, `troop_cavalry_idle` on `LAYERS.TROOPS`.
- **Remote Castles (`RemoteCastles2D`) & Fog of War (`FogOfWar2D`):** Render `nearbyBases` with `building_castle_level_1_idle` + player label/shield indicator; render unexplored frontier cells on `LAYERS.FOG_OF_WAR` (`10`) and scout beacons on `LAYERS.UI_OVERLAY` (`100`).
- **Effects (`Effects2D`) & UI Icons:** Wire `effect_*` sprites to `LAYERS.EFFECTS` (`70`) for healing/construction/combat triggers; integrate `ui_icon_{wood,stone,iron,food,rare}` into React HUD resource displays (`WorldPageClient3D.tsx` / `WorldObjectPanel.tsx`) as `<img>` elements (never as world-space Three.js sprites).
- **Preloading:** Call `preloadManifest()` once on `WorldScene2D` mount to prevent duplicate network requests.

### 5.3. Milestone 1 Acceptance Criteria
- All 50 Stage 4 assets render in their designated layers with zero broken references or console errors.
- Buildings, walls, watchtowers, and gatehouse align with `worldPlotPosition` and `wallRadius` with ground-anchored `{0.5, 0.85}` pivots.
- Clicking buildings, empty plots, resource nodes, rogue camps, and remote castles triggers the exact same React panels and API actions as `world3d`.
- `ui_icon_*` assets appear only in React UI, never in world space.

---

## 6. Milestone 2 — Animation System

**Goal:** Bring the 2D world to life using the existing `AnimationController` architecture, without creating competing animation systems or triggering per-frame React re-renders.

### 6.1. Architecture Refactor (Preserving `AnimationController.tsx`)
Because Stage 4 produced single-frame PNGs (50/50), `AnimationController` must support **both** multi-frame sprite sheets (future-ready) and **lightweight procedural 2D transforms** (scale breathing, bobbing, rotation, opacity pulse, UV scroll) driven by a **single centralized `AnimationTicker`** inside `WorldScene2D`:
1. Remove `updateAnimations(state.clock.getDelta())` and `setCurrentFrame` from `useAnimationController` so individual entities do not step global time or trigger 60fps React re-renders.
2. Add a single `<AnimationTicker />` inside `WorldScene2D`'s `<Canvas>` that calls `updateAnimations(delta)` once per frame (clamping `delta <= 0.1` to prevent tab-switch jumps).
3. Support imperative `THREE.Sprite` / `THREE.Object3D` ref binding (e.g., `useSpriteAnimation(objectId, spriteRef)`) that mutates `scale`, `position`, `rotation.z`, and `material.opacity` directly in `useFrame` with **zero React state allocations**, and skips updates when `spriteRef.current.visible === false` (off-screen culling).

### 6.2. Entity Animation Plan (Using Existing Gameplay States Only)
- **Buildings:**
  - *Idle:* Subtle scale/sway or flag/banner accent where appropriate; static masonry buildings (Castle, Walls) remain grounded.
  - *Constructing / Upgrading (`status === "CONSTRUCTING" || "UPGRADING"`):* Render `effect_construction` overlay on `LAYERS.EFFECTS` with gentle pulse/oscillation + translucent building tint until `completesAt`.
- **Troops:**
  - *Idle (garrisoned):* Gentle vertical breathing/bob (`Math.sin(t * 2 + phase)`) with per-unit phase offset.
  - *Marching (`marchActive` / active march HUD state):* Horizontal stride bob + slight tilt oscillation along march vector.
- **Monsters (`ROGUE_CAMP`):**
  - *Idle:* Subtle breathing/hover pulse scaled by tier (`LEVEL_1` → `ELITE`).
- **Effects (`LAYERS.EFFECTS`):**
  - *`effect_attack` / `effect_impact`:* Short-lived non-looping scale-pop + fade-out (`onComplete` unmounts/recycles).
  - *`effect_projectile`:* Linear interpolation from origin to target with orientation along velocity vector.
  - *`effect_magic`:* Slow Z-rotation + opacity pulse (used for hospital healing / research / rare aura).
  - *`effect_construction`:* Looping pulse over active construction/upgrade plots.

### 6.3. Milestone 2 Acceptance Criteria
- Zero React re-renders per frame caused by animations (verified via React DevTools Profiler).
- Off-screen entities (`visible === false`) skip animation math.
- All non-looping effects clean up via `onComplete` / unmount with zero active animation leaks in `AnimationController`.
- Respects `useGraphicsStore.settings.animationEnabled`.

---

## 7. Milestone 3 — World Visual Polish

**Goal:** Elevate visual cohesion, spatial readability, and rendering performance across all zoom levels without altering gameplay or world-generation rules.

### 7.1. Terrain & Map Coherence
- **Mitigate `terrain_coast` Diagonal Repeat Pattern:** Apply deterministic per-tile 90°/180°/270° rotation or UV mirroring keyed by `(tileX, tileZ)` hash in `Terrain2D` to break up the visible diagonal sand/water striping at 3×3+ tiling without regenerating the PNG.
- **Biome Transitions & Variety:** Add subtle deterministic rotation/flip variations on `terrain_grassland` and `terrain_desert`, and soft edge/shoreline alpha-feathered overlay decals or tint blending between adjacent biomes (`RIVER`/`LAKE`/`COAST` vs `GRASSLAND`).
- **Tile Boundary Seam Check:** Ensure `ClampToEdgeWrapping` and exact texel-to-world sizing prevent 1px gaps or bleeding between adjacent 256×256 terrain tiles across zoom `0.5`–`3.0`.

### 7.2. Environment & Resource Visual Separation
- **Natural Distribution:** Tune `Vegetation2D` jitter and biome density (`FOREST` dense pine/oak, `MOUNTAIN` rocks, `GRASSLAND` flowers/bushes) while keeping `CITY_EXCLUSION_RADIUS` and a small exclusion radius around `RESOURCE_NODES` and `ROGUE_CAMPS` so props never obscure clickable gameplay nodes.
- **Visual Separation:** Give `RESOURCE_NODES` a subtle ground highlight/status ring (`owned` emerald, `occupied` orange, `depleted` slate, `selected` gold) so they read clearly against decorative `env_*` props.

### 7.3. Buildings, Settlements & Depth Composition
- **Y-Depth Sorting:** Within `LAYERS.BUILDINGS`, `WALLS`, `ENVIRONMENT`, `TROOPS`, and `MONSTERS`, compute fine Z-offset `z = layerID * 0.1 - worldY * 0.0001` so southern sprites naturally occlude northern sprites behind them.
- **Ground Contact Shadows:** Add a lightweight shared radial soft-shadow quad/sprite (`40–60%` opacity, offset down-right to match top-left 45° Art Bible lighting) beneath buildings, trees, troops, and monsters (gated by `settings.shadowEnabled`).
- **Wall & Gatehouse Connections:** Align `building_wall_segment` orientation tangentially around `wallRadius` and ensure `GATEHOUSE` (index `9000`) and `WATCHTOWER` (`9001..9004`) sit cleanly on top of wall joints (`LAYERS.WALLS` / `LAYERS.BUILDINGS`).
- **Selection, Hover & Camera Framing:** Crisp hover highlight + selection ring, smooth `city` ↔ `world` zoom framing in `WorldScene2D`, and readable labels at `minZoom=0.5` to `maxZoom=3.0`.

### 7.4. Performance Optimization
- **Instanced Batching:** Use `BatchSpriteRenderer` (`InstancedMesh` with shared `PlaneGeometry(1,1)`) for terrain tiles, environment props (`env_*`), and grouped troops — keeping draw calls low (< 50–100 draw calls for the entire scene).
- **Texture & Material Reuse:** Share `THREE.SpriteMaterial` / `MeshBasicMaterial` instances per `assetId` rather than creating one material per entity.
- **Culling & Memory:** Ensure viewport culling works accurately in `SpriteRenderer` and `Terrain2D` chunking; dispose all geometries/materials on unmount.

### 7.5. Milestone 3 Acceptance Criteria
- World is visually cohesive, with clear hierarchy: Terrain < Environment < Resources < Buildings/Walls < Troops/Monsters < Effects < UI.
- `terrain_coast` diagonal pattern is broken up and visually natural at default and zoomed-out views.
- No Z-fighting, clipping, or inverted occlusion between overlapping buildings/trees/units.
- Stable 60 FPS on `MEDIUM` preset with full city + surrounding world objects visible.

---

## 8. Dependency Graph

```mermaid
flowchart LR
    T01["T0.1 Fix WorldScene2D Camera & Canvas"] --> T11["T1.1 Wire WorldScene2D into WorldPageClient3D"]
    T02["T0.2 Fix SpriteRenderer Culling, Ref & Pivot"] --> T12["T1.2 Terrain2D & Vegetation2D"]
    T02 --> T13["T1.3 Castle2D & Buildings/Walls"]
    T02 --> T14["T1.4 WorldMap2D (Resources & Monsters)"]
    T02 --> T15["T1.5 Army2D, RemoteCastles2D, FogOfWar2D"]
    T03["T0.3 Fix SpriteManager & AssetLoader Cache/Filter"] --> T02
    T03 --> T16["T1.6 Effects2D & UI Icons Integration"]

    T11 --> T12
    T11 --> T13
    T11 --> T14
    T11 --> T15
    T11 --> T16

    T12 & T13 & T14 & T15 & T16 --> QA1["Gate M1: Asset Integration QA"]

    QA1 --> T21["T2.1 Centralize AnimationController Ticker & Ref Binding"]
    T21 --> T22["T2.2 Building & Construction Animations"]
    T21 --> T23["T2.3 Troop & Monster Idle/Move Animations"]
    T21 --> T24["T2.4 Effect Lifecycle Animations"]
    T22 & T23 & T24 --> QA2["Gate M2: Animation QA"]

    QA2 --> T31["T3.1 Terrain Transitions & Coast Repeat Fix"]
    QA2 --> T32["T3.2 Y-Depth Sorting & Ground Shadows"]
    QA2 --> T33["T3.3 Selection/Hover Polish & Batching Optimization"]
    T31 & T32 & T33 --> QA3["Gate M3: Final Visual & Regression QA"]
```

---

## 9. Task Breakdown and Priorities

### Milestone 0 — Foundation Stabilization (Sequential Prerequisite)

| Task ID | Objective | Files / Modules | Dependencies | Expected Changes | Risk | Complexity | Acceptance Criteria | Validation Method |
|---|---|---|---|---|---|---|---|---|
| **T0.1** | Fix `WorldScene2D` OrthographicCamera & R3F context | `src/components/world2d/WorldScene2D.tsx` | None | Move `useFrame` inside `<Canvas>` child; enable `<Canvas orthographic>`; sync `useCameraStore`; fix `Layer2D` ID & `BackgroundLayer` disposal. | HIGH | MEDIUM | Scene mounts without R3F errors; pan/zoom works with `OrbitControls`. | `npx tsc --noEmit` + runtime mount check |
| **T0.2** | Fix `SpriteRenderer` & `BatchSpriteRenderer` | `src/components/world2d/SpriteRenderer.tsx` | T0.3 | Store `THREE.Sprite` in `useRef`; fix culling (`/ cam.zoom` + `cam.position`); apply `pivot` (`sprite.center`); add pointer handlers; fix `BatchSpriteRenderer` updates/disposal. | HIGH | MEDIUM | Sprites render at exact pivot, cull accurately, and respond to clicks. | `npx tsc --noEmit` + visual pivot/cull check |
| **T0.3** | Harden `AssetLoader`, `SpriteManager`, `LayerManager` | `AssetLoader.tsx`, `SpriteManager.tsx`, `LayerManager.tsx` | None | Clone texture on `uvRect`; dispose textures in `clearCache()`; add fallback guard; default `LinearFilter` option; stabilize `LayerManager` state updates. | LOW | SMALL | Zero shared-texture mutation; clean cache disposal; safe missing-asset handling. | `npx tsc --noEmit` + unit/runtime check |

### Milestone 1 — Asset Integration (Parallelizable after T0.1–T0.3 & T1.1)

| Task ID | Objective | Files / Modules | Dependencies | Expected Changes | Risk | Complexity | Acceptance Criteria | Validation Method |
|---|---|---|---|---|---|---|---|---|
| **T1.1** | Connect `WorldScene2D` to `WorldPageClient3D` | `WorldPageClient3D.tsx`, `src/components/world2d/` | T0.1 | Mount `WorldScene2D` (with `preloadManifest()`) in `WorldPageClient3D` preserving all snapshot/realtime/panel props; add 2D coordinate projection helper. | HIGH | MEDIUM | World page renders 2D canvas with full HUD & realtime intact. | `npx tsc --noEmit` + `npm run build` + browser check |
| **T1.2** | Implement `Terrain2D` & `Vegetation2D` | `src/components/world2d/Terrain2D.tsx` (new), `Vegetation2D.tsx` (new), `BiomeManager.ts` (read-only) | T0.2, T1.1 | Render 6 `terrain_*` tiles by biome and 5 `env_*` props via `BatchSpriteRenderer` on `TERRAIN` (20) & `ENVIRONMENT` (30). | MEDIUM | MEDIUM | All 6 terrain tiles & 5 props render in correct biomes; city pad clear. | Visual screenshot at multiple zooms |
| **T1.3** | Implement `Castle2D` (Buildings, Walls, Plots) | `src/components/world2d/Castle2D.tsx` (new), `world-buildings.ts` (read-only) | T0.2, T1.1 | Render Castle, 14 building types, wall ring (`building_wall_segment`), watchtowers, gatehouse, and interactive placement plots. | MEDIUM | LARGE | All 16 building/wall assets align with `worldPlotPosition`; click/place works. | Building placement & upgrade regression test |
| **T1.4** | Implement `WorldMap2D` (Resources & Monsters) | `src/components/world2d/WorldMap2D.tsx` (new), `world-map-objects.ts` (read-only) | T0.2, T1.1 | Render 5 `terrain_*` resource nodes (`RESOURCE_NODES` 40) & 5 `monster_*` camps/boss (`MONSTERS` 65) with selection & status indicators. | LOW | MEDIUM | All 10 resource/monster assets render at `worldToRender` positions and open `WorldObjectPanel`. | Click & march regression test |
| **T1.5** | Implement `Army2D`, `RemoteCastles2D`, `FogOfWar2D` | `src/components/world2d/Army2D.tsx` (new), `RemoteCastles2D.tsx` (new), `FogOfWar2D.tsx` (new) | T0.2, T1.1 | Render 3 `troop_*` assets (`TROOPS` 60), remote player castles (`building_castle_level_1_idle`), fog frontier (`FOG_OF_WAR` 10), and scout markers. | MEDIUM | MEDIUM | Troops, remote bases, and fog render accurately; multiplayer updates reflected. | Multiplayer visibility & scout check |
| **T1.6** | Integrate `Effects2D` & UI Resource Icons | `src/components/world2d/Effects2D.tsx` (new), `WorldPageClient3D.tsx`, `WorldObjectPanel.tsx` | T0.3, T1.1 | Wire 5 `effect_*` sprites on `EFFECTS` (70); display 5 `ui_icon_*` PNGs in React HUD resource bar & panels. | LOW | SMALL | Effects render on `EFFECTS` layer; UI icons appear crisp at 32×32 in HUD only. | Visual HUD & effect check |

### Milestone 2 — Animation System (Sequential after M1 Gate)

| Task ID | Objective | Files / Modules | Dependencies | Expected Changes | Risk | Complexity | Acceptance Criteria | Validation Method |
|---|---|---|---|---|---|---|---|---|
| **T2.1** | Refactor `AnimationController` for single-ticker & ref-based updates | `src/components/world2d/AnimationController.tsx`, `WorldScene2D.tsx` | QA1 | Add single `<AnimationTicker />` in `WorldScene2D`; add non-React-rerendering `useSpriteAnimation` hook with off-screen culling. | MEDIUM | MEDIUM | Zero 60fps React re-renders; off-screen entities skipped. | React Profiler + FPS check |
| **T2.2** | Building & Construction Animations | `Castle2D.tsx`, `Effects2D.tsx` | T2.1 | Animate `CONSTRUCTING`/`UPGRADING` buildings with `effect_construction` pulse & visual state feedback. | LOW | SMALL | Construction/upgrade states clearly visible and stop on completion. | Visual state transition check |
| **T2.3** | Troop & Monster Idle/Movement Animations | `Army2D.tsx`, `WorldMap2D.tsx` | T2.1 | Add phase-offset idle breathing and march movement bob/stride for troops and camps. | LOW | SMALL | Troops & monsters animate smoothly without interfering with coordinates. | Visual check with 50+ units |
| **T2.4** | Effect Lifecycle Animations | `Effects2D.tsx` | T2.1 | Implement non-looping attack/impact/projectile trajectories and looping magic/healing aura with `onComplete` cleanup. | LOW | MEDIUM | Effects play, complete, and unregister cleanly with zero leaks. | Active animation count check |

### Milestone 3 — World Visual Polish (After M2 Gate)

| Task ID | Objective | Files / Modules | Dependencies | Expected Changes | Risk | Complexity | Acceptance Criteria | Validation Method |
|---|---|---|---|---|---|---|---|---|
| **T3.1** | Terrain Transitions & `terrain_coast` Repeat Fix | `Terrain2D.tsx` | QA2 | Deterministic hash rotation/flipping on `terrain_coast`, `terrain_grassland`, `terrain_desert`; biome transition blending. | MEDIUM | MEDIUM | Diagonal `terrain_coast` pattern eliminated; seamless tile edges at all zooms. | Multi-zoom terrain screenshot QA |
| **T3.2** | Y-Depth Sorting, Ground Shadows & Wall Hierarchy | `Castle2D.tsx`, `SpriteRenderer.tsx`, `Vegetation2D.tsx`, `Army2D.tsx` | QA2 | Add Y-based Z-sorting within layers; add 40–60% soft contact shadows (`settings.shadowEnabled`); refine wall/gatehouse/watchtower alignment. | MEDIUM | MEDIUM | Zero Z-fighting or inverted occlusion; clear building hierarchy. | City & world overlap screenshot QA |
| **T3.3** | Selection/Hover Polish & Batching Optimization | `SpriteRenderer.tsx`, `WorldScene2D.tsx`, `Terrain2D.tsx`, `Vegetation2D.tsx` | T3.1, T3.2 | Shared materials per `assetId`, instanced batching for static props/tiles, crisp hover/selection rings, `city`/`world` zoom framing. | LOW | MEDIUM | Draw calls minimized; stable 60 FPS on `MEDIUM` preset. | Browser performance / draw-call check |

---

## 10. Risk Register

| Risk | Likelihood | Impact | Mitigation Strategy |
|---|---|---|---|
| **Duplicate rendering systems** (3D + 2D running simultaneously or reimplementing `SpriteManager`/`LayerManager`) | MEDIUM | HIGH | Strictly reuse `world2d/` singletons; replace `<WorldEngine><WorldScene>` mount in `WorldPageClient3D` cleanly rather than running two WebGL canvases. |
| **Asset ID mismatch** | LOW | MEDIUM | Import IDs/types from `assetManifest.ts` (`MANIFEST` / `getManifestEntry()`) instead of hardcoding magic strings; validate against `verify-all-assets.mjs`. |
| **Incorrect pivot or scale** (buildings floating or overlapping plots) | HIGH | MEDIUM | Fix `SpriteRenderer` to apply `sprite.center` from `SpriteManager` (`{0.5, 0.85}` for buildings) and test all 16 building/wall assets on `worldPlotPosition` grid. |
| **Layering / Y-sorting conflicts** | MEDIUM | MEDIUM | Enforce `LAYERS` constants from `LayerManager.tsx` and apply deterministic Y-sort micro-offsets (`-worldY * 0.0001`) within entity layers. |
| **Animation state desynchronization / React re-render storm** | HIGH | HIGH | Centralize `updateAnimations` in one `<AnimationTicker />` and mutate `THREE.Sprite` refs directly in `useFrame` instead of `setState`. |
| **Performance degradation / excessive draw calls** | MEDIUM | HIGH | Share `THREE.Texture` and `THREE.SpriteMaterial` per `assetId`; use `BatchSpriteRenderer` (`InstancedMesh`) for terrain tiles and vegetation; fix viewport culling math. |
| **React & Three.js lifecycle conflicts** (R3F context errors, GPU leaks) | HIGH | HIGH | Fix `WorldScene2D` `useFrame` placement inside `<Canvas>` and add `.dispose()` for geometries/materials/textures on unmount/cache clear. |
| **Gameplay or multiplayer regression** | LOW | CRITICAL | Keep `world-coordinates.ts`, `world-buildings.ts`, `world-map-objects.ts`, API routes, Prisma, and `useWorldRealtime` untouched; verify selection/placement/dispatch/remote castles end-to-end. |

---

## 11. Testing and Quality Gates

### Technical Validation (Run after every Milestone)
- `npx tsc --noEmit` — Must exit `0` with zero TypeScript errors.
- `node scripts/verify-all-assets.mjs --strict` — Must report `passed=50, failed=0, pending=0, total=50`.
- `npm run build` (`node scripts/prepare-stockfish-assets.mjs && next build`) — Must succeed with zero build errors.
- Browser console check on `/world` — Zero runtime WebGL, R3F, or 404 asset errors.

### Visual Validation
- **Milestone 1:** Screenshot of full city (Castle + all 14 building types + walls/watchtowers/gatehouse), surrounding biome terrain, resource nodes, rogue camps, troops, and HUD resource icons.
- **Milestone 2:** Verification of construction/upgrade animation, troop idle/march motion, and effect lifecycle cleanup (zero lingering sprites).
- **Milestone 3:** Multi-zoom screenshots (`0.5×`, `1.0×`, `2.5×`) checking `terrain_coast` tiling, Y-depth occlusion, contact shadows, and hover/selection readability.

### Regression Validation
- Building placement on inner and outer spiral plots (`worldPlotPosition`), plus `GATEHOUSE` (`9000`) and `WATCHTOWER` (`9001..9004`).
- Resource node & rogue camp selection (`WorldObjectPanel`), troop training/healing, and march dispatch.
- Camera pan/zoom and `city` ↔ `world` view mode switching.
- Remote player castles (`RemoteCastles2D`) and realtime updates (`useWorldRealtime`).

---

## 12. Definition of Done

Stage 5 is complete when:
1. All 50 Stage 4 assets are integrated into the live `/world` 2D scene via `src/components/world2d/` with zero broken references.
2. `WorldScene2D`, `SpriteRenderer`, `SpriteManager`, `LayerManager`, `AssetLoader`, and `AnimationController` are stabilized and reused without duplicate rendering systems.
3. Buildings, troops, monsters, and effects animate smoothly with zero per-frame React re-renders and proper off-screen culling.
4. Terrain tiling (including `terrain_coast`), environment scatter, Y-sorting, shadows, and selection feedback pass visual QA at all zoom levels.
5. `npx tsc --noEmit`, `node scripts/verify-all-assets.mjs --strict`, `npm run build`, and all gameplay/multiplayer regression checks pass.

---

## 13. Recommended Execution Order

1. **Phase 0 (T0.1 → T0.3):** Fix `WorldScene2D`, `SpriteRenderer`, `SpriteManager`, and `AssetLoader` bugs.
2. **Phase 1 (T1.1, then T1.2–T1.6 in parallel):** Connect `WorldScene2D` to `WorldPageClient3D` and integrate all 50 assets. **Pass Gate M1.**
3. **Phase 2 (T2.1, then T2.2–T2.4 in parallel):** Centralize `AnimationController` and wire building, troop, monster, and effect animations. **Pass Gate M2.**
4. **Phase 3 (T3.1–T3.3):** Polish terrain transitions (`terrain_coast`), Y-depth sorting, contact shadows, and instanced batching. **Pass Gate M3.**

---

## 14. Explicit Out-of-Scope Items

- Regenerating or modifying any of the 50 completed Stage 4 PNG assets (unless a critical runtime defect is proven).
- Modifying authentication (`src/lib/auth.ts`), database schemas (`prisma/`), API routes (`src/app/api/`), or realtime/multiplayer backend logic.
- Changing gameplay rules, combat math, building costs/timers, or procedural biome/world-generation formulas (`BiomeManager.ts`, `world-coordinates.ts`).
- Introducing new gameplay mechanics, new building/troop types, or multi-frame sprite sheet production not in Stage 4.
- Modifying `WorldPageClient.tsx` (legacy) or non-world pages (`/battle`, `/chess`, `/problems`, etc.).
