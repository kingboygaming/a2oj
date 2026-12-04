# A2 Kingdom — Stage 4 Official Image-Generation Prompt Pack (35 Pending Assets)

**Version:** 2.0 (Finalized & Repository-Verified)  
**Date:** 2026-11-27  
**Status:** COMPLETE (35/35 generated, processed, verified, and integrated; 50/50 total Stage 4 PASS)  
**Source of Truth Verified Against:**
- `scripts/stage4-asset-specs.mjs`
- `src/components/world2d/assetManifest.ts`
- `src/components/world2d/LayerManager.tsx`
- `docs/architecture/2D_ART_BIBLE.md`
- `scripts/process-incoming-assets.mjs`
- `scripts/verify-all-assets.mjs`

**Output Pipeline:**
- Raw generated files go to: `public/assets/prototype/incoming/<asset_id>.png` (or `<asset_id>_raw.png`)
- Processed PNG-24 RGBA files go to: `public/assets/prototype/<asset_id>.png`
- Visual References (produced & verified):
  - Buildings: `public/assets/prototype/building_castle_level_1_idle.png`, `public/assets/prototype/building_barracks_level_1_idle.png`, `public/assets/prototype/building_military_academy_level_1_idle.png`
  - Troops / Monsters: `public/assets/prototype/troop_infantry_idle.png`, `public/assets/prototype/monster_goblin_level_1_idle.png`

---

## Global Art Direction & Pipeline Rules (Apply to ALL 35 Assets)

- **Art Style:** 2D Hand-painted Fantasy — Medieval Kingdom Strategy Game (`docs/architecture/2D_ART_BIBLE.md`). Visible organic brush strokes, painterly textures, rich depth without 3D-rendered look.
- **Forbidden Styles:** NO pixel art, NO flat vector, NO simple cartoon, NO low-poly, NO 3D render, NO photorealistic photography, NO neon colors, NO excessive bloom/glow, NO hard black outlines (except subtle dark painterly edge contrast on `64×64` UI icons for `32×32` readability).
- **Color Palette (Controlled):**
  - Natural Green: `#4A7C59` / `#2E5B3A`
  - Earthy Brown: `#8B6B4F` / `#5D4037`
  - Stone Gray: `#7D8A8F` / `#4A5560`
  - Warm Gold: `#D4AF37` / `#B8860B`
  - Fantasy Blue: `#4A90D9` / `#2C5282`
  - Deep Purple: `#5B2C6F` / `#3A1C53`
  - Controlled Red: `#C0392B` / `#922B21`
- **Lighting:** Consistent primary directional light from **top-left (45°)** across all 35 assets, soft ambient fill.
- **Pipeline Compatibility (`scripts/process-incoming-assets.mjs`):**
  - **29 Transparent Assets:** Generate a **single isolated subject** centered on a **pure solid white (`#FFFFFF`)** background with generous margin. Use only a **compact, tight contact shadow** directly beneath the object—avoid long cast shadows extending onto the white background. Keep any bright/white interior details (plaster, healing cross, parchment, highlights) **enclosed** by darker painted edges so border flood-fill (`TOLERANCE = 55`, `FEATHER = 35`) removes only the outer `#FFFFFF` background without eroding interior details.
  - **6 Opaque Terrain Tiles:** Generate **full-bleed edge-to-edge seamless tileable textures** (`alphaMode: "opaque"`, `fit: "cover"`). Do **NOT** use a white background, border, or flood-fill. Distribute terrain details evenly so no primary feature touches or clips at the edges, and opposite edges tile seamlessly with adjacent tiles of the same type.

---

## Group 1: Buildings (9 Assets)

### 1. `building_hospital_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_hospital_level_1_idle` |
| Filename | `building_hospital_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view, matching a royal stone-and-timber kingdom style: a single isolated medieval field hospital and apothecary infirmary with a gray stone foundation (#7D8A8F), dark oak timber beams (#8B6B4F), royal blue slate roof (#4A90D9) with warm gold trim (#D4AF37), warm amber windows, a crimson-bordered white healing cross banner (#C0392B) beside the wooden door, and small green herb planter boxes (#4A7C59). Clear uncluttered silhouette readable at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no ground plane, no long cast shadow onto white background, no text, no watermark, no extra buildings or characters, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill (TOLERANCE=55, FEATHER=35) removes #FFFFFF; resize 128x128 fit=contain. Ensure the white healing cross is fully enclosed by crimson/wood edges so flood-fill preserves it.` |

---

### 2. `building_scout_camp_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_scout_camp_level_1_idle` |
| Filename | `building_scout_camp_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view: a single isolated medieval scout camp featuring a sturdy timber lookout platform (#8B6B4F), royal blue and warm-tan canvas command tent (#4A90D9), a small wooden map table, and a fluttering blue pennant flag with warm gold trim (#D4AF37) on a mossy stone base (#7D8A8F, #4A7C59). Clear uncluttered silhouette readable at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no ground plane, no long cast shadow onto white background, no text, no watermark, no extra buildings or characters, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x128 fit=contain. Tent canvas uses warm tan/blue tones rather than pure white so edge contrast remains >90 RGB distance from #FFFFFF.` |

---

### 3. `building_watchtower_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_watchtower_level_1_idle` |
| Filename | `building_watchtower_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view: a single isolated tall narrow medieval stone watchtower (#7D8A8F, #4A5560) with a timber upper gallery (#8B6B4F), crenellated stone battlements, royal blue pointed conical roof (#4A90D9) topped with a warm gold finial (#D4AF37), and a small iron signal brazier with subtle warm embers (#C0392B). Strong vertical silhouette readable at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no ground plane, no long cast shadow onto white background, no text, no watermark, no extra towers or characters, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x128 fit=contain. Generous top/bottom padding prevents finial clipping.` |

---

### 4. `building_gatehouse_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_gatehouse_level_1_idle` |
| Filename | `building_gatehouse_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view: a single isolated fortified medieval stone gatehouse (#7D8A8F, #4A5560) featuring a central arched gateway with raised dark iron-and-oak portcullis (#8B6B4F), twin flanking stone turrets with royal blue conical roofs (#4A90D9) and warm gold trim (#D4AF37), and small blue banners. Strong twin-turret silhouette readable at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no ground plane, no long cast shadow onto white background, no text, no watermark, no connecting wall wings, no characters, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x128 fit=contain. Ensure the archway interior is dark shaded stone/oak so flood-fill does not punch through the gate.` |

---

### 5. `building_iron_mine_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_iron_mine_level_1_idle` |
| Filename | `building_iron_mine_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view: a single isolated medieval iron mine entrance carved into a dark gray rocky hillside (#7D8A8F, #4A5560), braced with heavy oak timber beams (#8B6B4F), short wooden minecart rails leading out with a small wooden ore cart loaded with dark metallic iron ore, and a warm hanging lantern (#D4AF37). Clear readable silhouette at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no wide terrain base, no long cast shadow onto white background, no text, no watermark, no miners or extra structures, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x128 fit=contain. Rocky hillside base must be self-contained and compact.` |

---

### 6. `building_stone_quarry_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_stone_quarry_level_1_idle` |
| Filename | `building_stone_quarry_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view: a single isolated medieval stone quarry with stepped terraced gray stone faces (#7D8A8F, #4A5560), neatly stacked cut stone blocks, a wooden A-frame timber crane with rope pulley (#8B6B4F), and a small wooden wheelbarrow. Clear readable silhouette at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no wide terrain base, no long cast shadow onto white background, no text, no watermark, no workers or extra structures, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x128 fit=contain. Keep cut stone faces medium gray (#7D8A8F) so edges contrast cleanly against #FFFFFF.` |

---

### 7. `building_farm_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_farm_level_1_idle` |
| Filename | `building_farm_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view: a single isolated cozy medieval farmstead with a timber-and-warm-ochre-plaster farmhouse (#8B6B4F), warm golden-brown thatched roof (#D4AF37, #5D4037), a compact fenced golden wheat patch (#4A7C59, #D4AF37), and two round hay bales. Clear readable silhouette at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no wide terrain field, no long cast shadow onto white background, no text, no watermark, no farmers or animals, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x128 fit=contain. Warm ochre plaster (not pure white) prevents flood-fill erosion.` |

---

### 8. `building_warehouse_level_1_idle`

| Field | Value |
|---|---|
| Asset ID | `building_warehouse_level_1_idle` |
| Filename | `building_warehouse_level_1_idle.png` |
| Category | `building` |
| Target Size | `128×128` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `BUILDINGS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game building sprite, isometric 3/4 view: a single isolated sturdy medieval storehouse/warehouse with stone lower walls (#7D8A8F), timber-framed upper loft (#8B6B4F), royal blue slate roof (#4A90D9), wide double wooden cargo doors, and stacked wooden crates and barrels beside the entrance. Clear readable silhouette at 128x128, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No environment background, no ground plane, no long cast shadow onto white background, no text, no watermark, no extra buildings or characters, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x128 fit=contain.` |

---

### 9. `building_wall_segment`

| Field | Value |
|---|---|
| Asset ID | `building_wall_segment` |
| Filename | `building_wall_segment.png` |
| Category | `building` |
| Target Size | `128×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.85 }` |
| Default Layer | `WALLS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game sprite, wide 2:1 horizontal composition, front-isometric 3/4 view: a single isolated modular medieval stone castle wall segment (#7D8A8F, #4A5560) with crenellated battlements, a timber walkway along the back (#8B6B4F), and subtle moss patches at the base (#4A7C59), clean straight modular ends for horizontal tiling, no flanking towers. Natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No flanking towers, no square 1:1 crop, no environment background, no long cast shadow onto white background, no text, no watermark, no characters, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 128x64 fit=contain. Source should be composed horizontally (2:1 aspect) so 128x64 contain-resize fills width cleanly without excessive side padding.` |

---

## Group 2: Resources (5 Assets)

### 10. `terrain_forest`

| Field | Value |
|---|---|
| Asset ID | `terrain_forest` |
| Filename | `terrain_forest.png` |
| Category | `resource` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `RESOURCE_NODES` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy world-map resource node, isometric 3/4 view: a single isolated dense circular cluster of lush pine and oak trees (#4A7C59, #2E5B3A) with rich brown trunks (#8B6B4F) on a compact mossy forest base. Distinct silhouette readable at 96x96, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No scattered detached trees, no wide ground plane, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain.` |

---

### 11. `terrain_iron_mine`

| Field | Value |
|---|---|
| Asset ID | `terrain_iron_mine` |
| Filename | `terrain_iron_mine.png` |
| Category | `resource` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `RESOURCE_NODES` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy world-map resource node, isometric 3/4 view: a single isolated rugged rocky outcrop (#7D8A8F, #4A5560) embedded with glinting dark-steel iron ore veins and a small timber mine arch (#8B6B4F). Distinct silhouette readable at 96x96, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No minecart rails or full building, no wide ground plane, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain. Distinct from building_iron_mine_level_1_idle (resource node is compact rock + small arch only).` |

---

### 12. `terrain_stone_deposit`

| Field | Value |
|---|---|
| Asset ID | `terrain_stone_deposit` |
| Filename | `terrain_stone_deposit.png` |
| Category | `resource` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `RESOURCE_NODES` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy world-map resource node, isometric 3/4 view: a single isolated natural formation of weathered gray boulders and fractured limestone slabs (#7D8A8F, #4A5560) with small tufts of green grass (#4A7C59). Distinct silhouette readable at 96x96, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No cranes or cut building blocks, no wide ground plane, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain.` |

---

### 13. `terrain_food_land`

| Field | Value |
|---|---|
| Asset ID | `terrain_food_land` |
| Filename | `terrain_food_land.png` |
| Category | `resource` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `RESOURCE_NODES` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy world-map resource node, isometric 3/4 view: a single isolated compact fertile golden wheat and berry patch (#D4AF37, #4A7C59, #C0392B) on rich dark soil (#8B6B4F, #5D4037) with a small wooden fence corner. Distinct silhouette readable at 96x96, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No farmhouse or barn, no wide ground plane, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain. Distinct from building_farm_level_1_idle (no house).` |

---

### 14. `terrain_rare_resource`

| Field | Value |
|---|---|
| Asset ID | `terrain_rare_resource` |
| Filename | `terrain_rare_resource.png` |
| Category | `resource` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `RESOURCE_NODES` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy world-map resource node, isometric 3/4 view: a single isolated cluster of faceted arcane amethyst-and-sapphire mana crystals (#5B2C6F, #4A90D9) emerging from dark stone (#4A5560) with subtle warm gold mineral flecks (#D4AF37). Distinct silhouette readable at 96x96, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No excessive neon bloom or outer glow halo, no wide ground plane, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain. Keep crystal edges crisp against #FFFFFF without soft outer bloom.` |

---

## Group 3: Environment (11 Assets: 5 Props + 6 Terrain Tiles)

### 15. `env_tree_pine`

| Field | Value |
|---|---|
| Asset ID | `env_tree_pine` |
| Filename | `env_tree_pine.png` |
| Category | `environment` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `ENVIRONMENT` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy environment prop, isometric 3/4 view: a single isolated tall evergreen pine tree with layered deep-green needles (#4A7C59, #2E5B3A) and textured brown trunk (#8B6B4F). Clear silhouette readable at 96x96, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No forest cluster, no ground patch, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain.` |

---

### 16. `env_tree_oak`

| Field | Value |
|---|---|
| Asset ID | `env_tree_oak` |
| Filename | `env_tree_oak.png` |
| Category | `environment` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `ENVIRONMENT` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy environment prop, isometric 3/4 view: a single isolated broad leafy oak tree with lush rounded green foliage canopy (#4A7C59, #2E5B3A) and gnarled brown trunk (#8B6B4F). Clear silhouette readable at 96x96, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No forest cluster, no ground patch, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain.` |

---

### 17. `env_bush`

| Field | Value |
|---|---|
| Asset ID | `env_bush` |
| Filename | `env_bush.png` |
| Category | `environment` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `ENVIRONMENT` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy environment prop, isometric 3/4 view: a single isolated lush wild green shrub/bush (#4A7C59, #2E5B3A) with bold leaf clusters and a few tiny crimson wild berries (#C0392B). Simple bold silhouette readable at 64x64, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No ground patch, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain.` |

---

### 18. `env_rock`

| Field | Value |
|---|---|
| Asset ID | `env_rock` |
| Filename | `env_rock.png` |
| Category | `environment` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `ENVIRONMENT` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy environment prop, isometric 3/4 view: a single isolated compact cluster of weathered gray field stones (#7D8A8F, #4A5560) with a touch of green moss (#4A7C59). Simple bold silhouette readable at 64x64, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No ore veins, no wide ground patch, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain.` |

---

### 19. `env_flower`

| Field | Value |
|---|---|
| Asset ID | `env_flower` |
| Filename | `env_flower.png` |
| Category | `environment` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `ENVIRONMENT` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy environment prop, isometric 3/4 view: a single isolated compact wildflower tuft with rich green leaves (#4A7C59, #2E5B3A) and warm gold, blue, and crimson blossoms (#D4AF37, #4A90D9, #C0392B). Simple bold silhouette readable at 64x64, natural organic brush strokes, top-left 45-degree lighting, compact tight contact shadow only beneath base, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No white petals touching the outer edge, no wide ground patch, no long cast shadow onto white background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain. Colored petals (#D4AF37, #4A90D9, #C0392B) ensure clean separation from #FFFFFF.` |

---

### 20. `terrain_grassland`

| Field | Value |
|---|---|
| Asset ID | `terrain_grassland` |
| Filename | `terrain_grassland.png` |
| Category | `environment` |
| Target Size | `256×256` |
| Alpha Mode | Opaque |
| Fit Mode | Cover |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `TERRAIN` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy seamless tileable terrain texture, top-down strategy map view, full-bleed edge-to-edge: lush rolling meadow grassland (#4A7C59, #2E5B3A) with evenly distributed painterly grass tufts, subtle clover, and soft earthy soil variations (#8B6B4F). Opposite edges match seamlessly for tiling with adjacent grassland tiles, no focal object near edges, consistent top-left 45-degree directional lighting, soft organic brush strokes.` |
| Negative Constraints | `No white background, no borders, no frames, no vignette, no large rocks or trees near edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Opaque tile: skip flood-fill; resize 256x256 fit=cover. verify-all-assets.mjs enforces 0% transparent pixels (trans === 0).` |

---

### 21. `terrain_mountain`

| Field | Value |
|---|---|
| Asset ID | `terrain_mountain` |
| Filename | `terrain_mountain.png` |
| Category | `environment` |
| Target Size | `256×256` |
| Alpha Mode | Opaque |
| Fit Mode | Cover |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `TERRAIN` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy seamless tileable terrain texture, top-down 3/4 strategy map view, full-bleed edge-to-edge: rugged rocky alpine highland ground (#7D8A8F, #4A5560) with evenly distributed fractured slate ridges, gravel, and sparse moss (#4A7C59). Opposite edges match seamlessly for tiling with adjacent mountain tiles, no isolated peak or focal boulder near edges, consistent top-left 45-degree directional lighting, soft organic brush strokes.` |
| Negative Constraints | `No white background, no borders, no frames, no vignette, no sky or horizon, no focal peak clipped at edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Opaque tile: skip flood-fill; resize 256x256 fit=cover. verify-all-assets.mjs enforces 0% transparent pixels (trans === 0).` |

---

### 22. `terrain_desert`

| Field | Value |
|---|---|
| Asset ID | `terrain_desert` |
| Filename | `terrain_desert.png` |
| Category | `environment` |
| Target Size | `256×256` |
| Alpha Mode | Opaque |
| Fit Mode | Cover |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `TERRAIN` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy seamless tileable terrain texture, top-down strategy map view, full-bleed edge-to-edge: warm ochre and earthy sand dunes (#D4AF37, #8B6B4F) with evenly distributed wind-swept sand ripples and scattered dry pebbles. Opposite edges match seamlessly for tiling with adjacent desert tiles, no large rock or focal dune crest clipped at edges, consistent top-left 45-degree directional lighting, soft organic brush strokes.` |
| Negative Constraints | `No white background, no borders, no frames, no vignette, no cacti or ruins, no focal object near edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Opaque tile: skip flood-fill; resize 256x256 fit=cover. verify-all-assets.mjs enforces 0% transparent pixels (trans === 0).` |

---

### 23. `terrain_river`

| Field | Value |
|---|---|
| Asset ID | `terrain_river` |
| Filename | `terrain_river.png` |
| Category | `environment` |
| Target Size | `256×256` |
| Alpha Mode | Opaque |
| Fit Mode | Cover |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `TERRAIN` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy seamless tileable terrain texture, top-down strategy map view, full-bleed edge-to-edge: flowing clear fantasy river water (#4A90D9, #2C5282) with evenly distributed painted current ripples and soft light reflections. Opposite edges match seamlessly for tiling with adjacent river tiles, no riverbank or focal swirl clipped at edges, consistent top-left 45-degree directional lighting, soft organic brush strokes.` |
| Negative Constraints | `No white background, no borders, no frames, no vignette, no land banks or rocks near edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Opaque tile: skip flood-fill; resize 256x256 fit=cover. verify-all-assets.mjs enforces 0% transparent pixels (trans === 0).` |

---

### 24. `terrain_lake`

| Field | Value |
|---|---|
| Asset ID | `terrain_lake` |
| Filename | `terrain_lake.png` |
| Category | `environment` |
| Target Size | `256×256` |
| Alpha Mode | Opaque |
| Fit Mode | Cover |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `TERRAIN` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy seamless tileable terrain texture, top-down strategy map view, full-bleed edge-to-edge: calm deep-blue fantasy lake water (#2C5282, #4A90D9) with evenly distributed subtle surface caustics and tranquil ripples. Opposite edges match seamlessly for tiling with adjacent lake tiles, no shoreline or focal reflection clipped at edges, consistent top-left 45-degree directional lighting, soft organic brush strokes.` |
| Negative Constraints | `No white background, no borders, no frames, no vignette, no shoreline or lily pads near edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Opaque tile: skip flood-fill; resize 256x256 fit=cover. verify-all-assets.mjs enforces 0% transparent pixels (trans === 0).` |

---

### 25. `terrain_coast`

| Field | Value |
|---|---|
| Asset ID | `terrain_coast` |
| Filename | `terrain_coast.png` |
| Category | `environment` |
| Target Size | `256×256` |
| Alpha Mode | Opaque |
| Fit Mode | Cover |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `TERRAIN` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy seamless tileable terrain texture, top-down strategy map view, full-bleed edge-to-edge: uniform shallow coastal water and wet golden sand shallows (#8B6B4F, #D4AF37, #4A90D9) with gentle evenly distributed painted seafoam ripples. Opposite edges match seamlessly for tiling with adjacent coast tiles, no sharp diagonal land-to-sea split or focal rock at edges, consistent top-left 45-degree directional lighting, soft organic brush strokes.` |
| Negative Constraints | `No white background, no borders, no frames, no vignette, no harsh un-tileable shoreline edge, no focal rocks or trees near edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Opaque tile: skip flood-fill; resize 256x256 fit=cover. verify-all-assets.mjs enforces 0% transparent pixels (trans === 0). Uniform shallows/foam pattern ensures clean 4-way tiling.` |

---

## Group 4: Effects (5 Assets)

### 26. `effect_attack`

| Field | Value |
|---|---|
| Asset ID | `effect_attack` |
| Filename | `effect_attack.png` |
| Category | `effect` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `EFFECTS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game VFX sprite, single static frame: a single isolated sweeping steel-and-gold sword slash arc (#D4AF37, #7D8A8F) with crisp painterly motion trails and a few controlled crimson energy sparks (#C0392B). Clean readable shape without visual clutter, top-left 45-degree lighting, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No characters or swords, no sprite sheet or multiple frames, no faint white smoke touching image edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no excessive neon bloom.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain. Ensure slash arc uses rich gold/steel/crimson tones with clear contrast against #FFFFFF.` |

---

### 27. `effect_impact`

| Field | Value |
|---|---|
| Asset ID | `effect_impact` |
| Filename | `effect_impact.png` |
| Category | `effect` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `EFFECTS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game VFX sprite, single static frame: a single isolated radial melee hit burst with warm gold and crimson shockwave shards (#D4AF37, #C0392B) and compact warm-gray dust puffs (#7D8A8F). Clean readable shape without visual clutter, top-left 45-degree lighting, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No characters or weapons, no sprite sheet or multiple frames, no white smoke or faint outer glow touching image edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no excessive neon bloom.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain. Keep dust puffs warm-gray (#7D8A8F), not white, so flood-fill preserves them.` |

---

### 28. `effect_projectile`

| Field | Value |
|---|---|
| Asset ID | `effect_projectile` |
| Filename | `effect_projectile.png` |
| Category | `effect` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `EFFECTS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game VFX sprite, single static frame: a single isolated sleek medieval war arrow flying horizontally to the right, oak shaft (#8B6B4F), steel broadhead (#7D8A8F), royal blue fletching (#4A90D9), with a subtle short blue-gray wind-streak trail. Clean bold silhouette readable at 64x64, top-left 45-degree lighting, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No multiple arrows, no bow or archer, no white trail fading into background, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain.` |

---

### 29. `effect_magic`

| Field | Value |
|---|---|
| Asset ID | `effect_magic` |
| Filename | `effect_magic.png` |
| Category | `effect` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `EFFECTS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game VFX sprite, single static frame: a single isolated swirling arcane spell sigil and energy vortex in deep purple and fantasy blue (#5B2C6F, #4A90D9) with delicate warm gold runes (#D4AF37). Clean readable shape without visual clutter, painterly brush strokes, top-left 45-degree lighting, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No caster or staff, no sprite sheet or multiple frames, no excessive neon bloom or soft white outer halo, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain. Saturated purple/blue edges ensure clean alpha extraction.` |

---

### 30. `effect_construction`

| Field | Value |
|---|---|
| Asset ID | `effect_construction` |
| Filename | `effect_construction.png` |
| Category | `effect` |
| Target Size | `96×96` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `EFFECTS` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game VFX sprite, single static frame: a single isolated stylized building-in-progress warm-gray dust cloud and crossed timber scaffolding burst (#8B6B4F, #7D8A8F) with warm gold hammer-spark accents (#D4AF37). Clean readable shape without visual clutter, painterly brush strokes, top-left 45-degree lighting, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No full building, no workers, no sprite sheet or multiple frames, no white dust touching image edges, no text, no watermark, no 3D render, no pixel art, no flat vector, no hard black outlines, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 96x96 fit=contain. Dust cloud must stay medium warm-gray/brown (#7D8A8F, #8B6B4F) so flood-fill does not erode it.` |

---

## Group 5: UI Icons (5 Assets)

### 31. `ui_icon_wood`

| Field | Value |
|---|---|
| Asset ID | `ui_icon_wood` |
| Filename | `ui_icon_wood.png` |
| Category | `ui_icon` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `UI_OVERLAY` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game UI resource icon: a single isolated neat bundle of three cut oak timber logs (#8B6B4F, #5D4037) tied with a dark leather strap, clear bold silhouette readable when scaled down to 32x32, subtle warm rim light from top-left 45 degrees, crisp painterly edge definition, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No UI frame or box, no multiple separated objects, no long shadow onto white background, no text, no numbers, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain. Enclosed light wood-grain end-caps are preserved by darker bark edges.` |

---

### 32. `ui_icon_stone`

| Field | Value |
|---|---|
| Asset ID | `ui_icon_stone` |
| Filename | `ui_icon_stone.png` |
| Category | `ui_icon` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `UI_OVERLAY` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game UI resource icon: a single isolated compact stack of three chiseled gray quarry stone blocks (#7D8A8F, #4A5560) with subtle cracks and green moss accent (#4A7C59), clear bold silhouette readable when scaled down to 32x32, top-left 45-degree lighting, crisp painterly edge definition, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No UI frame or box, no scattered pebbles, no long shadow onto white background, no text, no numbers, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain.` |

---

### 33. `ui_icon_iron`

| Field | Value |
|---|---|
| Asset ID | `ui_icon_iron` |
| Filename | `ui_icon_iron.png` |
| Category | `ui_icon` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `UI_OVERLAY` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game UI resource icon: a single isolated forged dark-steel iron ingot (#7D8A8F, #4A5560) resting tightly against a raw iron ore chunk as one cohesive cluster, metallic sheen from top-left 45-degree lighting, clear bold silhouette readable when scaled down to 32x32, crisp painterly edge definition, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No UI frame or box, no separated floating items, no long shadow onto white background, no text, no numbers, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain.` |

---

### 34. `ui_icon_food`

| Field | Value |
|---|---|
| Asset ID | `ui_icon_food` |
| Filename | `ui_icon_food.png` |
| Category | `ui_icon` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `UI_OVERLAY` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game UI resource icon: a single isolated tightly grouped cluster of a tied golden wheat sheaf (#D4AF37, #B8860B) with a crimson apple (#C0392B) and crusty warm-brown loaf of bread (#8B6B4F) overlapping as one cohesive icon, top-left 45-degree lighting, clear bold silhouette readable when scaled down to 32x32, crisp painterly edge definition, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No UI frame or box, no separated floating food items, no long shadow onto white background, no text, no numbers, no watermark, no 3D render, no pixel art, no flat vector, no neon.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain.` |

---

### 35. `ui_icon_rare`

| Field | Value |
|---|---|
| Asset ID | `ui_icon_rare` |
| Filename | `ui_icon_rare.png` |
| Category | `ui_icon` |
| Target Size | `64×64` |
| Alpha Mode | Transparent |
| Fit Mode | Contain |
| Pivot / Anchor | `{ x: 0.5, y: 0.5 }` |
| Default Layer | `UI_OVERLAY` |
| Image Prompt | `Digital hand-painted 2D medieval fantasy game UI resource icon: a single isolated radiant faceted arcane mana crystal (#5B2C6F, #4A90D9) mounted in a warm gold setting (#D4AF37), clear bold silhouette readable when scaled down to 32x32, top-left 45-degree lighting, crisp painterly edge definition, isolated on pure solid white (#FFFFFF) background with generous padding.` |
| Negative Constraints | `No UI frame or box, no excessive neon bloom or white outer halo, no long shadow onto white background, no text, no numbers, no watermark, no 3D render, no pixel art, no flat vector.` |
| Processing Notes | `Border flood-fill removes #FFFFFF; resize 64x64 fit=contain. Gold base and deep purple crystal facets ensure clean edge separation from #FFFFFF.` |
