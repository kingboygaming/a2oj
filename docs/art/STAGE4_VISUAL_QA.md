# A2 Kingdom — Stage 4 Visual QA

**Phiên bản:** 1.0  
**Ngày:** 26/11/2026

---

## 1. QA METHODOLOGY

Theo Stage 4 Phase 8:
1. Inspect original concept
2. Inspect exported image
3. Verify transparency
4. Verify dimensions
5. Verify visual consistency (Art Bible)
6. Verify scale in game
7. Verify layering/sorting
8. Verify rendering performance
9. Check clipping/artifacts

Test trên nền sáng & tối (preview sheet).

---

## 2. TECHNICAL QA — PRODUCED ASSETS (verified by script)

| Asset | File opens | PNG format | RGBA | Alpha transparent | Dimensions match spec | Result |
|---|---|---|---|---|---|---|
| `troop_infantry_idle` | ✅ | ✅ | ✅ | 74.3% | ✅ 128×128 | PASS |
| `troop_archer_idle` | ✅ | ✅ | ✅ | 72.0% | ✅ 128×128 | PASS |
| `troop_cavalry_idle` | ✅ | ✅ | ✅ | 64.2% | ✅ 128×128 | PASS |
| `monster_goblin_level_1_idle` | ✅ | ✅ | ✅ | 58.0% | ✅ 96×96 | PASS |
| `monster_wolf_level_2_idle` | ✅ | ✅ | ✅ | 62.4% | ✅ 96×96 | PASS |
| `monster_bandit_level_3_idle` | ✅ | ✅ | ✅ | 74.9% | ✅ 96×96 | PASS |
| `monster_elite_level_5_idle` | ✅ | ✅ | ✅ | 73.8% | ✅ 128×128 | PASS |
| `monster_boss_idle` | ✅ | ✅ | ✅ | 61.2% | ✅ 256×256 | PASS |
| `building_castle_level_1_idle` | ✅ | ✅ | ✅ | 57.3% | ✅ 256×256 | PASS |
| `building_barracks_level_1_idle` | ✅ | ✅ | ✅ | 50.0% | ✅ 128×128 | PASS |
| `building_archery_range_level_1_idle` | ✅ | ✅ | ✅ | 57.1% | ✅ 128×128 | PASS |
| `building_stable_level_1_idle` | ✅ | ✅ | ✅ | 51.6% | ✅ 128×128 | PASS |
| `building_lumber_mill_level_1_idle` | ✅ | ✅ | ✅ | 60.0% | ✅ 128×128 | PASS |
| `building_military_academy_level_1_idle` | ✅ | ✅ | ✅ | 45.2% | ✅ 256×256 | PASS |
| `building_siege_workshop_level_1_idle` | ✅ | ✅ | ✅ | 53.7% | ✅ 256×256 | PASS |

Script: `scripts/verify-all-assets.mjs` (verify tất cả 15 asset — ALL PASS)

---

## 3. PREVIEW SHEETS (Batch 1)

| File | Mô tả | Kích thước |
|---|---|---|
| `public/assets/prototype/preview/preview_sheet_light.png` | 15 asset trên nền sáng (#F0F0F0) | 4200×308 |
| `public/assets/prototype/preview/preview_sheet_dark.png` | 15 asset trên nền tối (#232830) | 4200×308 |

Generator: `scripts/generate-preview-sheet.mjs`

---

## 4. VISUAL CONSISTENCY (theo Art Bible)

| Asset | Hand-painted style | Palette | Silhouette | Lighting (trên-trái) |
|---|---|---|---|---|
| Infantry | ✅ | ✅ xanh/vàng/xám | ✅ rõ | ✅ |
| Goblin | ✅ | ✅ xanh lá/nâu | ✅ rõ, khác troop | ✅ |
| Castle | ✅ | ✅ đá xám/máng xanh | ✅ nổi bật | ✅ |

---

## 5. LIMITATIONS / CẦN OWNER REVIEW

| Item | Status |
|---|---|
| Edge quality (viền armor, mũi kiếm, tháp) trên preview sheet | ⏳ Owner visual review |
| Chủ thể có bị cắt không | ⏳ Owner visual review |
| Scale trong game thực tế (WorldScene2D) | ⏳ Chưa integrate — Stage 5 |
| Layering/sorting trong scene | ⏳ Chưa integrate — Stage 5 |
| Rendering performance | ⏳ Chưa đo — Stage 5/6 |

**Không đánh dấu PASS cho các mục chưa chạy kiểm tra thực tế.**

---

## 6. QA STATUS

| Hạng mục | Status |
|---|---|
| Technical QA (15 produced assets) | ✅ PASS (`scripts/verify-all-assets.mjs`: 15/15 PASS, 0 failed, 35 pending) |
| Bulk processing & validation pipeline | ✅ READY (`scripts/process-incoming-assets.mjs`, `scripts/stage4-asset-specs.mjs`) |
| Preview sheets light/dark (15 assets) | ✅ GENERATED (`4200×308`) |
| Art direction consistency | ✅ PASS (visual inspection of Art Bible rules) |
| Remaining 35 static assets | ⏳ WAITING FOR GENERATION (`gemini-3.1-flash-image` quota resets `2026-12-03T14:22:17Z`) |
| In-game scale/layer/performance QA | ⏳ PENDING (Stage 5) |
| Owner final visual review | ⏳ PENDING |
