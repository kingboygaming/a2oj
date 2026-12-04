# A2 Kingdom — Stage 2.5 Asset Tracking

**Generated from:** public/assets/prototype/*.png (existing prototype images, processed & resized)  
**Date:** 26/11/2026  
**Status:** Stage 2.5 Complete  
**Naming convention:** category_[name]_[variant/level]_[state] (from 2D_ART_BIBLE.md §8)

| Asset | File path | Dimensions | Format | Alpha | Channels | Size | Transparency | Status |
|-------|-----------|------------|--------|-------|----------|------|--------------|--------|
| troop_infantry_idle | `public/assets/prototype/troop_infantry_idle.png` | 128×128 | PNG | Yes | 4 | ~1.2 MB | 74.3% | COMPLETED |
| monster_goblin_level_1_idle | `public/assets/prototype/monster_goblin_level_1_idle.png` | 96×96 | PNG | Yes | 4 | ~900 KB | 58.0% | COMPLETED |
| building_castle_level_1_idle | `public/assets/prototype/building_castle_level_1_idle.png` | 256×256 | PNG | Yes | 4 | ~1.1 MB | 57.3% | COMPLETED |

## Processing Notes

- Source: existing files in public/assets/prototype/ (Infantry, Goblin, Castle)
- Resized to match 2D_PROTOTYPE_SPEC.md specifications:
  - Infantry: 128×128
  - Goblin: 96×96
  - Castle: 256×256
- Background removed using color-tolerance alpha masking (tolerance: 60, feather: 40)
- All assets verified: RGBA mode, correct dimensions, alpha channel with transparency
- No gameplay, backend, API, database, or Prisma schema changes
- Stage 3 (Rendering Foundation) NOT started

## Quality Observations

- All assets verified: correct dimensions per spec, alpha channel present with transparent pixels
- Transparency ratio: Infantry 74.3%, Goblin 58.0%, Castle 57.3%
- Edge feathering applied for smooth transparency transitions
- Owner should visually inspect each PNG to confirm subject not cropped incorrectly

## Unresolved Items

- Visual review pending Owner approval of the 3 PNG files.
