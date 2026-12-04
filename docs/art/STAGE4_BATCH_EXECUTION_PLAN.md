# A2 Kingdom — Stage 4 Batch Execution Plan (35 Pending Assets)

**Status:** COMPLETE — All 6 Batches (35/35) Produced, Verified & Integrated  
**Last Updated:** 2026-11-27  
**Stage 4 State:** `COMPLETE` (`50/50` validated, `0` failed, `0` pending)

---

## 1. Current Baseline & Hard Constraints

### 1.1 Verified Baseline
| Metric | Value | Source |
|---|---:|---|
| Total Specified Assets | **50** | `scripts/stage4-asset-specs.mjs` |
| Validated / Produced | **15** | `scripts/verify-all-assets.mjs` (3 troops, 5 monsters, 7 buildings) |
| Failed | **0** | `scripts/verify-all-assets.mjs` |
| Pending | **35** | 9 buildings, 5 resources, 5 env props, 6 terrain tiles, 5 effects, 5 UI icons |
| Official Prompt Pack | **35/35 Ready** | `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md` (v2.0) |

### 1.2 Execution Guardrails
- **Không tạo ảnh** khi quota `gemini-3.1-flash-image` chưa khả dụng (`429 RESOURCE_EXHAUSTED`, dự kiến reset `2026-12-03T14:22:17Z`).
- **Không sửa** `scripts/stage4-asset-specs.mjs`, `src/components/world2d/assetManifest.ts`, `docs/architecture/2D_ART_BIBLE.md`, hoặc thông số pipeline (`TOLERANCE = 55`, `FEATHER = 35` trong `scripts/process-incoming-assets.mjs`) để ép ảnh lỗi vượt qua validation.
- **Không thay đổi** gameplay / backend / API / database / Prisma.
- **Không bắt đầu Stage 5** và **không đánh dấu Stage 4 COMPLETE** trước khi toàn bộ 50 assets đạt chuẩn kỹ thuật và Art Bible.

---

## 2. Batch Order & Priority Rationale

35 assets pending được chia thành **6 batch nhỏ** theo thứ tự ưu tiên dựa trên **khả năng tích hợp**, **mức độ quan trọng trong game**, và **rủi ro kỹ thuật**:

| Order | Batch | Group | Count | Pipeline Mode | Priority Rationale |
|---|---|---|---:|---|---|
| 1 | **Batch A** | Buildings | 9 | `transparent` / `contain` | Hoàn tất 100% nhóm Buildings (7 đã có + 9 pending = 16). Quan trọng nhất cho bố cục vương quốc; kiểm soát sớm rủi ro tỷ lệ `128×64` (`building_wall_segment`) và chi tiết sáng gần nền trắng (`hospital`, `scout_camp`, `farm`). |
| 2 | **Batch B** | Resources | 5 | `transparent` / `contain` | Tích hợp trực tiếp cho world-map resource nodes (`96×96`). Rủi ro trung bình: cần phân biệt rõ silhouette với building cùng chủ đề (`iron_mine`, `farm`) và giữ cạnh tinh thể sạch không bloom trắng (`terrain_rare_resource`). |
| 3 | **Batch C** | Environment Props | 5 | `transparent` / `contain` | Props phủ cảnh quan (`96×96` & `64×64`), độc lập theo từng asset. Kiểm tra độ đọc ở `64×64` (`env_bush`, `env_rock`, `env_flower`) và khả năng tách nền với cánh hoa màu trước khi sang terrain. |
| 4 | **Batch D** | Terrain Tiles | 6 | `opaque` / `cover` | Đổi hoàn toàn sang chế độ `opaque` (`trans === 0`) và `256×256` full-bleed. Rủi ro mỹ thuật cao nhất: ghép nối seamless 4 cạnh, phân bố đều, không vignette/khung, không vật thể sát mép. |
| 5 | **Batch E** | Effects | 5 | `transparent` / `contain` | VFX tĩnh đơn khung (`96×96` & `64×64`). Rủi ro flood-fill cao với tia sáng, khói, bụi mờ dễ bị ăn mòn hoặc để lại halo trắng; cần kiểm tra độ rõ khi thu nhỏ. |
| 6 | **Batch F** | UI Icons | 5 | `transparent` / `contain` | Kích thước nhỏ nhất (`64×64`) nhưng yêu cầu nhận diện rõ ở `32×32` trên HUD. Thực hiện cuối cùng để đồng bộ hoàn toàn màu sắc và biểu tượng với nhóm Resources đã hoàn thiện. |

---

## 3. Asset Checklist & Prompt Source by Batch

> Nguồn prompt chính thức cho toàn bộ 35 assets: [`docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md`](./STAGE4_IMAGE_GENERATION_PROMPTS.md) (v2.0).

### Batch A — Buildings (9 Assets)
**Prompt Source:** `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md` → **Group 1: Buildings (Items #1–#9)**

| # | Asset ID | Target Size | Alpha / Fit | Pivot | Layer | Status |
|---:|---|---|---|---|---|---|
| 1 | `building_hospital_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 2 | `building_scout_camp_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 3 | `building_watchtower_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 4 | `building_gatehouse_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 5 | `building_iron_mine_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 6 | `building_stone_quarry_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 7 | `building_farm_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 8 | `building_warehouse_level_1_idle` | `128×128` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `BUILDINGS` | `[x]` PASS |
| 9 | `building_wall_segment` | `128×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.85 }` | `WALLS` | `[x]` PASS |

### Batch B — Resources (5 Assets)
**Prompt Source:** `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md` → **Group 2: Resources (Items #10–#14)**

| # | Asset ID | Target Size | Alpha / Fit | Pivot | Layer | Status |
|---:|---|---|---|---|---|---|
| 10 | `terrain_forest` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `RESOURCE_NODES` | `[x]` PASS |
| 11 | `terrain_iron_mine` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `RESOURCE_NODES` | `[x]` PASS |
| 12 | `terrain_stone_deposit` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `RESOURCE_NODES` | `[x]` PASS |
| 13 | `terrain_food_land` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `RESOURCE_NODES` | `[x]` PASS |
| 14 | `terrain_rare_resource` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `RESOURCE_NODES` | `[x]` PASS |

### Batch C — Environment Props (5 Assets)
**Prompt Source:** `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md` → **Group 3: Environment (Items #15–#19)**

| # | Asset ID | Target Size | Alpha / Fit | Pivot | Layer | Status |
|---:|---|---|---|---|---|---|
| 15 | `env_tree_pine` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `ENVIRONMENT` | `[x]` PASS |
| 16 | `env_tree_oak` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `ENVIRONMENT` | `[x]` PASS |
| 17 | `env_bush` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `ENVIRONMENT` | `[x]` PASS |
| 18 | `env_rock` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `ENVIRONMENT` | `[x]` PASS |
| 19 | `env_flower` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `ENVIRONMENT` | `[x]` PASS |

### Batch D — Terrain Tiles (6 Assets)
**Prompt Source:** `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md` → **Group 3: Environment (Items #20–#25)**

| # | Asset ID | Target Size | Alpha / Fit | Pivot | Layer | Status |
|---:|---|---|---|---|---|---|
| 20 | `terrain_grassland` | `256×256` | `opaque` / `cover` | `{ x: 0.5, y: 0.5 }` | `TERRAIN` | `[x]` PASS |
| 21 | `terrain_mountain` | `256×256` | `opaque` / `cover` | `{ x: 0.5, y: 0.5 }` | `TERRAIN` | `[x]` PASS |
| 22 | `terrain_desert` | `256×256` | `opaque` / `cover` | `{ x: 0.5, y: 0.5 }` | `TERRAIN` | `[x]` PASS |
| 23 | `terrain_river` | `256×256` | `opaque` / `cover` | `{ x: 0.5, y: 0.5 }` | `TERRAIN` | `[x]` PASS |
| 24 | `terrain_lake` | `256×256` | `opaque` / `cover` | `{ x: 0.5, y: 0.5 }` | `TERRAIN` | `[x]` PASS |
| 25 | `terrain_coast` | `256×256` | `opaque` / `cover` | `{ x: 0.5, y: 0.5 }` | `TERRAIN` | `[x]` PASS |

### Batch E — Effects (5 Assets)
**Prompt Source:** `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md` → **Group 4: Effects (Items #26–#30)**

| # | Asset ID | Target Size | Alpha / Fit | Pivot | Layer | Status |
|---:|---|---|---|---|---|---|
| 26 | `effect_attack` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `EFFECTS` | `[x]` PASS |
| 27 | `effect_impact` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `EFFECTS` | `[x]` PASS |
| 28 | `effect_projectile` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `EFFECTS` | `[x]` PASS |
| 29 | `effect_magic` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `EFFECTS` | `[x]` PASS |
| 30 | `effect_construction` | `96×96` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `EFFECTS` | `[x]` PASS |

### Batch F — UI Icons (5 Assets)
**Prompt Source:** `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md` → **Group 5: UI Icons (Items #31–#35)**

| # | Asset ID | Target Size | Alpha / Fit | Pivot | Layer | Status |
|---:|---|---|---|---|---|---|
| 31 | `ui_icon_wood` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `UI_OVERLAY` | `[x]` PASS |
| 32 | `ui_icon_stone` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `UI_OVERLAY` | `[x]` PASS |
| 33 | `ui_icon_iron` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `UI_OVERLAY` | `[x]` PASS |
| 34 | `ui_icon_food` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `UI_OVERLAY` | `[x]` PASS |
| 35 | `ui_icon_rare` | `64×64` | `transparent` / `contain` | `{ x: 0.5, y: 0.5 }` | `UI_OVERLAY` | `[x]` PASS |

---

## 4. Per-Batch Execution Cycle & Commands

Mỗi batch **bắt buộc** đi qua đúng 8 bước theo thứ tự:

1. **Đọc prompt chính thức:** Lấy đúng `Image Prompt`, `Negative Constraints`, và `Processing Notes` của từng asset trong `docs/art/STAGE4_IMAGE_GENERATION_PROMPTS.md`.
2. **Sinh ảnh riêng cho từng asset:** Tạo 1 ảnh độc lập cho mỗi `asset_id` (không gộp nhiều asset hoặc sprite sheet vào 1 ảnh).
3. **Lưu source vào `incoming/`:** Đặt đúng tên `public/assets/prototype/incoming/<asset_id>.png` (hoặc `<asset_id>_raw.png`).
4. **Kiểm tra source trước khi xử lý:**
   - Đúng tên file, đúng thư mục `public/assets/prototype/incoming/`.
   - Transparent assets: nền trắng `#FFFFFF` đồng nhất, vật thể đơn lẻ nằm giữa có padding, không đổ bóng dài, không text/watermark.
   - Terrain tiles: full-bleed không viền trắng, không vignette, không chi tiết lớn sát mép.
   - `building_wall_segment`: bố cục ngang 2:1.
5. **Chạy bulk processor:**
   ```powershell
   node scripts/process-incoming-assets.mjs
   ```
   *(Nếu cần ghi đè lại riêng một batch đã chỉnh source sau khi xóa file output lỗi, chạy lại lệnh trên; chỉ dùng `--force` khi thực sự cần xử lý lại toàn bộ `incoming/`.)*
6. **Chạy technical validator:**
   ```powershell
   node scripts/verify-all-assets.mjs
   ```
   Xác nhận tất cả asset trong batch đạt `✅ PASS`, `failed=0`.
7. **Tạo và kiểm tra trực quan preview sheets:**
   ```powershell
   node scripts/generate-preview-sheet.mjs
   ```
   Mở và đối chiếu trực tiếp `public/assets/prototype/preview/preview_sheet_light.png` và `public/assets/prototype/preview/preview_sheet_dark.png`.
8. **Ghi nhận lỗi & xử lý trước khi sang batch tiếp theo:**
   - Cập nhật kết quả batch vào `docs/art/STAGE4_PRODUCTION_LOG.md`.
   - **Dừng ngay** nếu phát hiện lỗi alpha, flood-fill, crop, scale hoặc sai bố cục; không chạy tiếp batch sau khi batch hiện tại chưa sạch.

---

## 5. Quality Assurance (QA) Checklist

> **Nguyên tắc:** Không tự động chấp nhận asset chỉ vì `verify-all-assets.mjs` báo `PASS`. Mọi asset phải vượt qua cả kiểm tra kỹ thuật lẫn kiểm tra trực quan.

### 5.1 Transparent Assets (29 Assets: Buildings, Resources, Props, Effects, UI Icons)
- [ ] Không có viền trắng/xám (halo) khi đặt trên `preview_sheet_dark.png`.
- [ ] Không có bóng đổ loang lổ cắt ngang mép dưới khi đặt trên `preview_sheet_light.png`.
- [ ] Tỷ lệ `trans` hợp lý (không `0%`, không `~100%` mất hình).
- [ ] Chi tiết sáng bên trong (chữ thập trắng `hospital`, lều `scout_camp`, tường `farm`, gỗ `ui_icon_wood`) nguyên vẹn, không bị flood-fill đục thủng.

### 5.2 Opaque Terrain Tiles (6 Assets: Batch D)
- [ ] `verify-all-assets.mjs` xác nhận `trans=0.0%` (`trans === 0`).
- [ ] Không có viền trắng, khung, hay hiệu ứng tối góc (vignette).
- [ ] Kiểm tra ghép lưới `2×2` (trên-dưới, trái-phải): các cạnh đối xứng khớp liên tục, không lộ đường nối (seam) hay lặp mẫu (tiling artifact) thô.
- [ ] Hướng sáng top-left 45° đồng nhất, không có focal feature bị cắt ở mép.

### 5.3 Buildings (9 Assets: Batch A)
- [ ] Silhouette rõ ràng, tách bạch giữa các công trình ở kích thước `128×128`.
- [ ] Tỷ lệ kiến trúc và bảng màu khớp với 7 buildings đã sản xuất (`building_castle_level_1_idle.png`, `building_barracks_level_1_idle.png`, `building_military_academy_level_1_idle.png`).
- [ ] Chân công trình nằm gọn trong vùng anchor `{ x: 0.5, y: 0.85 }`, không bị chạm/cắt mép dưới hoặc đỉnh tháp.
- [ ] `building_wall_segment` có bố cục ngang `2:1` (`128×64`), hai đầu tường gọn để ghép ngang.

### 5.4 Effects (5 Assets: Batch E)
- [ ] Độ rõ khối và tương phản giữ vững khi thu nhỏ về `96×96` và `64×64`.
- [ ] Khói, bụi, tia sáng không bị flood-fill gặm mất hoặc tạo viền răng cưa.
- [ ] Đơn khung tĩnh, không chứa nhân vật/vũ khí thừa, không neon bloom quá mức.

### 5.5 UI Icons (5 Assets: Batch F)
- [ ] Kiểm tra khả năng nhận diện rõ ràng khi thu nhỏ xuống `32×32` (tách biệt rõ 5 loại: wood, stone, iron, food, rare).
- [ ] Silhouette cô đọng thành 1 cụm thống nhất, không chi tiết rời rạc.
- [ ] Không có khung/box UI, không chữ hoặc số.

---

## 6. Error Recovery Procedure

| Error Case | Action Required | Forbidden Action |
|---|---|---|
| **API trả về `429 RESOURCE_EXHAUSTED`** | Dừng ngay việc sinh ảnh. Ghi nhận số asset đã xong của batch hiện tại vào `STAGE4_PRODUCTION_LOG.md`. Chờ quota reset (`2026-12-03T14:22:17Z` hoặc timestamp mới từ API). | Không tạo placeholder, SVG tạm, hoặc asset sai Art Bible để lấp chỗ. |
| **Ảnh sinh sai tỷ lệ hoặc sai bố cục** *(vd: `wall_segment` bị 1:1, dính nhân vật/nền)* | Xóa/cô lập file source lỗi trong `incoming/` và file output tương ứng (nếu đã lỡ process). Bổ sung/nhấn mạnh `Negative Constraints` rồi sinh lại riêng asset đó. | Không cắt ghép thủ công làm biến dạng tỷ lệ hoặc giữ ảnh sai bố cục. |
| **Flood-fill làm mất chi tiết bên trong** | Loại bỏ output lỗi. Điều chỉnh prompt để phần sáng được bao kín bởi viền tối hơn hoặc giảm độ trắng thuần của chi tiết nội bộ (theo `Processing Notes`), sau đó sinh lại source. | **Không** hạ `TOLERANCE` / `FEATHER` trong `process-incoming-assets.mjs` chỉ để ép một ảnh lỗi vượt qua. |
| **Ảnh không có alpha như yêu cầu (hoặc terrain có `trans > 0`)** | Kiểm tra lại ảnh source trong `incoming/`: transparent phải có nền `#FFFFFF` thuần; terrain phải full-bleed RGB. Sinh lại nếu source sai chuẩn. | Không sửa `alphaMode` trong `stage4-asset-specs.mjs` hoặc bypass `verify-all-assets.mjs`. |
| **Terrain tile không seamless** | Kiểm tra ghép `2×2`; nếu lộ seam hoặc có đá/sóng/bờ bị cắt ở mép, loại bỏ và sinh lại tile đó với nhấn mạnh phân bố đều và không có focal point gần cạnh. | Không chấp nhận tile lộ đường nối rõ rệt dù script báo `PASS`. |
| **File trùng hoặc sai tên** | Đối chiếu chính xác với `id` trong `scripts/stage4-asset-specs.mjs`. Xóa file sai tên/trùng lặp trong `incoming/` và `public/assets/prototype/` trước khi chạy lại `process-incoming-assets.mjs`. | Không đổi `id` trong `stage4-asset-specs.mjs` cho khớp với tên file gõ sai. |
| **Asset `PASS` kỹ thuật nhưng không đạt Art Bible** | Đánh dấu **FAIL Visual QA**, xóa output trong `public/assets/prototype/`, đối chiếu ảnh tham chiếu (`building_castle_level_1_idle.png`, `troop_infantry_idle.png`) và sinh lại. | Không đưa asset lệch style (pixel, 3D, vector, neon, sai hướng sáng) vào batch tiếp theo. |

---

## 7. Batch Transition Gate & Stage 4 Completion Criteria

### 7.1 Điều kiện chuyển batch (Batch Gate)
Chỉ được phép chuyển từ Batch hiện tại sang Batch tiếp theo khi **tất cả** điều kiện sau đều đạt:
1. Toàn bộ asset trong batch hiện tại có mặt tại `public/assets/prototype/<asset_id>.png`.
2. `node scripts/verify-all-assets.mjs` báo `✅ PASS` cho 100% asset của batch và `failed=0`.
3. `preview_sheet_light.png` & `preview_sheet_dark.png` (và kiểm tra `2×2` cho Batch D / `32×32` cho Batch F) đã được duyệt trực quan 100%.
4. Không còn file lỗi, file trùng tên, hoặc lỗi alpha/flood-fill/crop/scale tồn đọng.
5. `docs/art/STAGE4_PRODUCTION_LOG.md` đã được cập nhật trạng thái hoàn thành của batch.

### 7.2 Điều kiện hoàn tất Stage 4 (Stage 4 Exit Gate)
Stage 4 chỉ được đánh dấu `COMPLETE` khi **đồng thời** thỏa mãn:
1. `node scripts/verify-all-assets.mjs --strict` trả về exit code `0` với `passed=50, failed=0, pending=0, total=50`.
2. Toàn bộ 50 assets đã qua kiểm tra trực quan trên preview sheets theo `2D_ART_BIBLE.md`.
3. `src/components/world2d/assetManifest.ts` đã đăng ký đầy đủ 50 assets (thực hiện sau khi tạo và duyệt ảnh) và `npx tsc --noEmit --skipLibCheck` đạt `PASS`.
4. `docs/art/STAGE4_PRODUCTION_LOG.md` ghi nhận xác nhận hoàn tất 50/50.
