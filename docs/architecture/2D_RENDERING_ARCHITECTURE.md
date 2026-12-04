# A2 Kingdom — 2D Rendering Architecture (Stage 3)

**Phiên bản:** 1.0  
**Trạng thái:** IN PROGRESS — Foundation Complete  
**Ngày:** 26/11/2026  
**Related:** `2D_ART_BIBLE.md`, `2D_PROTOTYPE_SPEC.md`

---

## 1. TỔNG QUAN

Stage 3 xây dựng **foundation rendering 2D** dựa trên Three.js (`@react-three/fiber`) với **OrthographicCamera**, không rebuild engine, không thay đổi gameplay/backend/database.

### 1.1. Quyết định kiến trúc

| Quyết định | Lý do |
|---|---|
| Giữ Three.js + `@react-three/fiber` | Owner approved; tận dụng coordinate system, camera controls, Zustand stores hiện có |
| OrthographicCamera thay PerspectiveCamera | Phù hợp 2D strategy, không có perspective distortion |
| Sprite/Plane + texture 2D | Thay procedural 3D geometry bằng hand-painted sprite |
| Giữ nguyên `world-coordinates.ts` | 1 unit = 200 m, không thay đổi gameplay logic |

### 1.2. Tách biệt gameplay ↔ rendering

```
Gameplay Logic (Prisma/State) ──┐
                                ├─► WorldScene2D (OrthographicCamera)
                                │     ├─► SpriteRenderer (Building/Troop/Monster sprites)
                                │     ├─► LayerManager (Z-order)
                                │     └─► AnimationController
                                └─► UI (React HTML overlay — không đổi)
```

---

## 2. CẤU TRÚC FILE (`src/components/world2d/`)

| File | Trách nhiệm |
|---|---|
| `AssetLoader.tsx` | Load/cache ảnh tập trung, lazy loading, tạo Three.js Texture, progress tracking |
| `SpriteManager.tsx` | Đăng ký sprite definition, ánh xạ assetId→texture, hỗ trợ sprite sheet (UV rect) |
| `LayerManager.tsx` | Quản lý Z-order/layer, danh sách layer chuẩn (Background→UI), object→layer mapping |
| `SpriteRenderer.tsx` | Render sprite đơn & batch (InstancedMesh), viewport culling, opacity/rotation |
| `AnimationController.tsx` | Quản lý animation sprite sheet, play/stop/pause/resume, frame stepping, callback |
| `WorldScene2D.tsx` | Scene chính dùng OrthographicCamera, pan/zoom, Layer2D, BackgroundLayer, PreloadAssets |
| `index.ts` | Export tất cả module |

---

## 3. CHI TIẾT COMPONENT

### 3.1. AssetLoader

- Cache `Map<src, HTMLImageElement>` — load 1 lần, tái dùng
- `loadImage(src)`, `loadImages(srcs)`, `loadTexture(src)`
- `createTextureFromImage()` — cấu hình wrap/filter (Nearest cho pixel-friendly), `needsUpdate`
- `useAssetLoader()` hook — progress, loadedCount, totalCount
- `clearCache()` — dọn khi đổi art direction/logout

### 3.2. SpriteManager

- `registerSprite(def)` / `registerSprites(defs)` — đăng ký `SpriteDefinition`
- `SpriteDefinition` gồm: `id`, `assetId`, `size`, `pivot` (mặc định 0.5/0.5), `uvRect` (sprite sheet)
- `loadSpriteTexture(spriteId)` — cache texture theo assetId, tránh load lại
- `createSpriteMaterial(texture)` — `transparent`, `depthWrite=false`, `fog=false`
- `createSpriteInfo()` — trả `SpriteInfo` + material, áp dụng UV offset/repeat cho sprite sheet

### 3.3. LayerManager

Layer chuẩn (Z-order, cao = trên cùng):

| Layer | ID |
|---|---|
| BACKGROUND | 0 |
| FOG_OF_WAR | 10 |
| TERRAIN | 20 |
| ENVIRONMENT | 30 |
| RESOURCE_NODES | 40 |
| BUILDINGS | 50 |
| WALLS | 55 |
| TROOPS | 60 |
| MONSTERS | 65 |
| EFFECTS | 70 |
| UI_OVERLAY | 100 |
| UI_CANVAS | 999 |

- `LayerManager` singleton: `register`, `unregister`, `moveToLayer`, `getObjectsInLayer`, `getLayerCounts`
- Dùng Zustand store để component React subscribe
- `SpriteRenderer` tự động đăng ký/hủy đăng ký layer lúc mount/unmount

### 3.4. SpriteRenderer

- `SpriteRenderer` — render 1 `THREE.Sprite`, tự load texture, tự cập nhật opacity/rotation/visible
- Viewport culling (OrthographicCamerabounds) — ẩn sprite ngoài viewport
- `BatchSpriteRenderer` — `InstancedMesh` cho nhiều sprite cùng texture (trees, troops)
- `renderOrder = layerID` — đảm bảo Z-order

### 3.5. AnimationController

- `SpriteSheetDefinition` — atlas + frameSize + `animations: Record<string, AnimationDefinition>`
- `AnimationDefinition` — frames (assetId, uvRect, duration), `loop`, `speed`
- API: `playAnimation`, `stopAnimation`, `pauseAnimation`, `resumeAnimation`, `updateAnimations(delta)`
- `useAnimationController(objectId)` — auto-update mỗi frame (useFrame), trả currentFrame, auto-cleanup
- `createIdleAnimation`, `createWalkAnimation` — helper tạo definition nhanh
- Animation KHÔNG đổi hitbox/combat logic

### 3.6. WorldScene2D

- `Canvas` + `OrbitControls` (pan/zoom, rotate tắt)
- OrthographicCamera với bounds tính theo aspect ratio & `cameraHeight`
- Resize handling (useFrame so sánh state.size)
- `BackgroundLayer`, `Layer2D`, `PreloadAssets`
- `onReady` callback

---

## 4. HIỆU NĂNG

| Kỹ thuật | Áp dụng |
|---|---|
| Asset caching | AssetLoader (Map) — không tải lại asset |
| Sprite batching | BatchSpriteRenderer (InstancedMesh) |
| Viewport culling | SpriteRenderer ẩn object ngoài camera |
| Lazy loading | load theo nhu cầu, PreloadAssets cho asset cần thiết |
| Draw calls | Giảm qua batching + renderOrder |
| Texture filter | NearestFilter (tránh mờ khi scale) |

---

## 5. TRẠNG THÁI & PHẠM VI

| Mục | Trạng thái |
|---|---|
| AssetLoader, SpriteManager, LayerManager, SpriteRenderer, AnimationController | ✅ Hoàn thành |
| WorldScene2D foundation | ✅ Hoàn thành |
| TypeScript check (`tsc --noEmit`) | ✅ Pass (không lỗi) |
| Tích hợp asset prototype vào WorldScene2D | ⏳ Chưa (Stage 4) |
| Thay thế WorldScene 3D trong app/world | ⏳ Chưa (Stage 5) |
| Animation sprite sheets thực tế | ⏳ Chưa (Stage 4) |

**Không thay đổi:** gameplay, backend, API, database, Prisma schema, migration history.

---

## 6. BƯỚC TIẾP THEO (Stage 4 — Full Asset Conversion)

1. Đăng ký 3 sprite prototype vào SpriteManager (theo naming convention)
2. Tạo terrain sprite (7 biome) & environment sprites
3. Sản xuất sprite cho 18 building types, 4 troop types, 4 monster types
4. Tạo sprite sheet animation (idle/walk/attack/hit/death)
5. Tạo effect & UI icon sprites

---
