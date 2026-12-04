# A2 Kingdom — Stage 4 Deferred Production Checklist (14 Pending Assets)

**Checkpoint Date:** 2026-11-27  
**Stage 4 State:** `IN PROGRESS` (`36/50` PASS, `0` failed, `14/50` pending)  
**Quota Block:** `gemini-3.1-flash-image` `429 RESOURCE_EXHAUSTED` — expected reset `2026-12-03T16:00:47Z`  
**Production Order:** **Batch D (4) → Batch E (5) → Batch F (5)**  

> **Strict Guardrails Until Quota Reset Confirmed:**
> - Do NOT generate images, retry failed image-gen calls, or switch models/accounts/providers.
> - Do NOT create placeholders or register nonexistent assets in `src/components/world2d/assetManifest.ts`.
> - Do NOT modify or overwrite the 36 verified assets in `public/assets/prototype/`.
> - Do NOT alter `TOLERANCE = 55` / `FEATHER = 35` in `scripts/process-incoming-assets.mjs` or spec definitions in `scripts/stage4-asset-specs.mjs`.

---

## Global References & Pipeline Commands

- **Specs:** [`scripts/stage4-asset-specs.mjs`](../../scripts/stage4-asset-specs.mjs)
- **Prompts (v2.0):** [`docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md`](./STAGE4_IMAGE_GENERATION_PROMPTS.md)
- **Execution Plan:** [`docs/art/STAGE4_BATCH_EXECUTION_PLAN.md`](./STAGE4_BATCH_EXECUTION_PLAN.md)
- **Art Bible:** [`docs/architecture/2D_ART_BIBLE.md`](../architecture/2D_ART_BIBLE.md)
- **Manifest:** [`src/components/world2d/assetManifest.ts`](../../src/components/world2d/assetManifest.ts)

**Per-Batch Execution Commands (after quota reset):**
```powershell
node scripts/process-incoming-assets.mjs
node scripts/verify-all-assets.mjs
node scripts/generate-preview-sheet.mjs
npx tsc --noEmit
```
*(After all 50 assets pass, run `node scripts/verify-all-assets.mjs --strict`.)*

---

## 1. Batch D — Remaining Terrain Tiles (4 Assets)

**Batch Status:** `BLOCKED (2/6 PASS, 4/6 PENDING)`  
**Completed:** `terrain_grassland`, `terrain_mountain`  
**Common Specs:** `256×256` PNG RGBA (`ch=4`), `alphaMode: "opaque"`, `fit: "cover"`, `pivot: { x: 0.5, y: 0.5 }`, `defaultLayer: "TERRAIN"`, category `environment`.  
**Common Processing:** Place raw image in `public/assets/prototype/incoming/<asset_id>.png`. `process-incoming-assets.mjs` skips flood-fill (`alphaMode === "opaque"`) and resizes `256×256` with `fit: "cover"`.  
**Common QA:** `verify-all-assets.mjs` requires `256×256`, `ch=4`, `trans === 0.0%`; visual QA requires `3×3` (`768×768`) tiled check with seamless opposite edges, top-left 45° lighting, no borders/frames/vignette, and no focal features clipped at edges.

| # | Asset ID | Dimensions & Format | Transparency | Style & Composition Constraints | Processing Requirements | Specific QA Criteria | Prompt / Spec Ref |
|---|---|---|---|---|---|---|---|
| 1 | `terrain_desert` | `256×256` PNG RGBA (`ch=4`) | `opaque` (`trans === 0.0%`) | 2D hand-painted top-down strategy map, full-bleed warm ochre/earthy sand dunes (`#D4AF37`, `#8B6B4F`), wind-swept ripples, scattered dry pebbles; no cacti, ruins, or focal dune crest near edges; top-left 45° light. | Skip flood-fill; resize `256×256` `fit: "cover"`. | `trans=0.0%`; `3×3` tile check shows seamless opposite edges and no obvious repeating dune-crest seam. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #22; `stage4-asset-specs.mjs` L53 |
| 2 | `terrain_river` | `256×256` PNG RGBA (`ch=4`) | `opaque` (`trans === 0.0%`) | 2D hand-painted top-down strategy map, full-bleed flowing clear fantasy river water (`#4A90D9`, `#2C5282`), evenly distributed current ripples and soft reflections; no riverbanks, rocks, or focal swirls near edges; top-left 45° light. | Skip flood-fill; resize `256×256` `fit: "cover"`. | `trans=0.0%`; `3×3` tile check shows continuous water flow across edges without bank/swirl seams. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #23; `stage4-asset-specs.mjs` L54 |
| 3 | `terrain_lake` | `256×256` PNG RGBA (`ch=4`) | `opaque` (`trans === 0.0%`) | 2D hand-painted top-down strategy map, full-bleed calm deep-blue lake water (`#2C5282`, `#4A90D9`), subtle surface caustics and tranquil ripples; no shoreline, lily pads, or focal reflection near edges; top-left 45° light. | Skip flood-fill; resize `256×256` `fit: "cover"`. | `trans=0.0%`; `3×3` tile check shows uniform calm water with no shoreline or caustic seams; distinct depth tone from `terrain_river`. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #24; `stage4-asset-specs.mjs` L55 |
| 4 | `terrain_coast` | `256×256` PNG RGBA (`ch=4`) | `opaque` (`trans === 0.0%`) | 2D hand-painted top-down strategy map, full-bleed uniform shallow coastal water and wet golden sand shallows (`#8B6B4F`, `#D4AF37`, `#4A90D9`) with gentle seafoam ripples; no sharp diagonal land-to-sea split, rocks, or trees near edges; top-left 45° light. | Skip flood-fill; resize `256×256` `fit: "cover"`. | `trans=0.0%`; `3×3` tile check shows clean 4-way tiling of shallows/foam without harsh diagonal shoreline breaks. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #25; `stage4-asset-specs.mjs` L56 |

**Batch D Exit Gate:** All 6 terrain tiles PASS `verify-all-assets.mjs`, pass `3×3` seamless visual QA, registered in `assetManifest.ts`, `PENDING_ASSETS.environment = []`, and `STAGE4_PRODUCTION_LOG.md` updated before starting Batch E.

---

## 2. Batch E — Effects Assets (5 Assets)

**Batch Status:** `PENDING (0/5)`  
**Common Specs:** `alphaMode: "transparent"`, `fit: "contain"`, `pivot: { x: 0.5, y: 0.5 }`, `defaultLayer: "EFFECTS"`, category `effect`, PNG RGBA (`ch=4`).  
**Common Processing:** Source must be a single isolated static frame centered on pure solid white (`#FFFFFF`) with generous padding. `process-incoming-assets.mjs` runs border flood-fill (`TOLERANCE=55`, `FEATHER=35`) and resizes `fit: "contain"`.  
**Common QA:** `verify-all-assets.mjs` requires `trans > 0%`; visual QA on `preview_sheet_light.png` and `preview_sheet_dark.png` requires no white/gray halo, no flood-fill erosion of smoke/dust/glow, single static frame, no characters/weapons/sprite sheets, no excessive neon bloom, top-left 45° lighting.

| # | Asset ID | Dimensions & Format | Transparency | Style & Composition Constraints | Processing Requirements | Specific QA Criteria | Prompt / Spec Ref |
|---|---|---|---|---|---|---|---|
| 1 | `effect_attack` | `96×96` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted single static VFX frame: sweeping steel-and-gold sword slash arc (`#D4AF37`, `#7D8A8F`) with crisp painterly motion trails and controlled crimson sparks (`#C0392B`); no characters or swords; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `96×96` `fit: "contain"`. Keep rich gold/steel/crimson contrast against `#FFFFFF`. | Clean arc silhouette at `96×96`; no faint white smoke touching edges; no halo on dark preview. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #26; `stage4-asset-specs.mjs` L59 |
| 2 | `effect_impact` | `96×96` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted single static VFX frame: radial melee hit burst with warm gold and crimson shockwave shards (`#D4AF37`, `#C0392B`) and compact warm-gray dust puffs (`#7D8A8F`); no characters/weapons; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `96×96` `fit: "contain"`. Dust puffs must be warm-gray (`#7D8A8F`), not white, to survive flood-fill. | Dust puffs intact (not eaten by flood-fill); crisp burst readable at `96×96`; no outer white glow halo. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #27; `stage4-asset-specs.mjs` L60 |
| 3 | `effect_projectile` | `64×64` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted single static VFX frame: single sleek medieval war arrow flying horizontally right, oak shaft (`#8B6B4F`), steel broadhead (`#7D8A8F`), royal blue fletching (`#4A90D9`), short blue-gray wind-streak trail; no bow/archer/multiple arrows; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `64×64` `fit: "contain"`. Avoid white trail fading into `#FFFFFF`. | Arrowhead, shaft, and fletching clearly readable at `64×64`; horizontal right orientation; trail cleanly separated from alpha. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #28; `stage4-asset-specs.mjs` L61 |
| 4 | `effect_magic` | `96×96` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted single static VFX frame: swirling arcane spell sigil and energy vortex in deep purple and fantasy blue (`#5B2C6F`, `#4A90D9`) with delicate warm gold runes (`#D4AF37`); no caster/staff/neon bloom; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `96×96` `fit: "contain"`. Saturated purple/blue outer edges for clean alpha extraction. | Rune/vortex contrast clear at `96×96`; no soft white outer halo on `preview_sheet_dark.png`. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #29; `stage4-asset-specs.mjs` L62 |
| 5 | `effect_construction` | `96×96` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted single static VFX frame: stylized building-in-progress warm-gray dust cloud and crossed timber scaffolding burst (`#8B6B4F`, `#7D8A8F`) with warm gold hammer-spark accents (`#D4AF37`); no full building/workers; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `96×96` `fit: "contain"`. Dust cloud must stay medium warm-gray/brown (`#7D8A8F`, `#8B6B4F`). | Dust cloud preserved without holes; scaffolding and sparks readable at `96×96`; no halo. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #30; `stage4-asset-specs.mjs` L63 |

**Batch E Exit Gate:** All 5 effects PASS `verify-all-assets.mjs`, pass light/dark preview QA, registered in `assetManifest.ts`, `PENDING_ASSETS.effect = []`, and `STAGE4_PRODUCTION_LOG.md` updated before starting Batch F.

---

## 3. Batch F — UI Icons (5 Assets)

**Batch Status:** `PENDING (0/5)`  
**Common Specs:** `64×64` PNG RGBA (`ch=4`), `alphaMode: "transparent"`, `fit: "contain"`, `pivot: { x: 0.5, y: 0.5 }`, `defaultLayer: "UI_OVERLAY"`, category `ui_icon`.  
**Common Processing:** Source must be a single cohesive icon cluster centered on pure solid white (`#FFFFFF`) with generous padding. `process-incoming-assets.mjs` runs border flood-fill (`TOLERANCE=55`, `FEATHER=35`) and resizes `64×64` `fit: "contain"`.  
**Common QA:** `verify-all-assets.mjs` requires `64×64`, `ch=4`, `trans > 0%`; visual QA requires clean light/dark preview (no halo, no interior erosion), no UI box/frame, no text/numbers, top-left 45° lighting, and **instant readability when downscaled to `32×32`** on HUD with color/silhouette harmony against Batch B resources.

| # | Asset ID | Dimensions & Format | Transparency | Style & Composition Constraints | Processing Requirements | Specific QA Criteria | Prompt / Spec Ref |
|---|---|---|---|---|---|---|---|
| 1 | `ui_icon_wood` | `64×64` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted UI icon: neat bundle of three cut oak timber logs (`#8B6B4F`, `#5D4037`) tied with dark leather strap; cohesive single cluster, top-left 45° rim light, crisp painterly edge; no UI frame/text; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `64×64` `fit: "contain"`. Darker bark edges enclose lighter wood-grain end-caps. | Wood-grain end-caps intact (not punctured by flood-fill); immediately recognizable as wood at `32×32`. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #31; `stage4-asset-specs.mjs` L66 |
| 2 | `ui_icon_stone` | `64×64` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted UI icon: compact stack of three chiseled gray quarry stone blocks (`#7D8A8F`, `#4A5560`) with subtle cracks and green moss accent (`#4A7C59`); no scattered pebbles/UI frame/text; top-left 45° light; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `64×64` `fit: "contain"`. | Compact 3-block silhouette readable at `32×32`; clearly distinct from `ui_icon_iron` at HUD scale. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #32; `stage4-asset-specs.mjs` L67 |
| 3 | `ui_icon_iron` | `64×64` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted UI icon: forged dark-steel iron ingot (`#7D8A8F`, `#4A5560`) resting tightly against raw iron ore chunk as one cohesive cluster; metallic sheen from top-left 45°; no floating items/UI frame/text; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `64×64` `fit: "contain"`. | Metallic ingot + ore cluster reads cleanly at `32×32` without merging into generic gray blob; distinct from `ui_icon_stone`. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #33; `stage4-asset-specs.mjs` L68 |
| 4 | `ui_icon_food` | `64×64` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted UI icon: tightly grouped cluster of tied golden wheat sheaf (`#D4AF37`, `#B8860B`), crimson apple (`#C0392B`), and crusty warm-brown bread loaf (`#8B6B4F`) overlapping as one cohesive icon; top-left 45° light; no separated items/UI frame/text; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `64×64` `fit: "contain"`. | Overlapping cluster reads cleanly at `32×32` with clear gold/crimson/brown separation; no floating gaps. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #34; `stage4-asset-specs.mjs` L69 |
| 5 | `ui_icon_rare` | `64×64` PNG RGBA (`ch=4`) | `transparent` (`trans > 0%`) | 2D hand-painted UI icon: radiant faceted arcane mana crystal (`#5B2C6F`, `#4A90D9`) mounted in warm gold setting (`#D4AF37`); no excessive neon bloom/white halo/UI frame/text; top-left 45° light; isolated on `#FFFFFF`. | Border flood-fill (`TOLERANCE=55`, `FEATHER=35`); resize `64×64` `fit: "contain"`. Gold base and deep purple crystal facets ensure clean `#FFFFFF` separation. | Crisp crystal facets readable at `32×32`; no white outer halo on dark preview; matches `terrain_rare_resource` palette. | `STAGE4_IMAGE_GENERATION_PROMPTS.md` #35; `stage4-asset-specs.mjs` L70 |

**Batch F & Stage 4 Exit Gate:** All 5 UI icons PASS `verify-all-assets.mjs`, pass `64×64` & `32×32` visual QA, registered in `assetManifest.ts`, `PENDING_ASSETS.ui_icon = []`, `node scripts/verify-all-assets.mjs --strict` exits `0` (`passed=50, failed=0, pending=0, total=50`), `npx tsc --noEmit` passes, and `STAGE4_PRODUCTION_LOG.md` records Stage 4 `COMPLETE`.
