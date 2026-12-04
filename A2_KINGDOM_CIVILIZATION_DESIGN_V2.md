# A2 KINGDOM — CIVILIZATION DESIGN V2

> **Trạng thái:** Chỉ nghiên cứu, thiết kế và lập kế hoạch. Chưa triển khai code, chưa tạo migration, chưa thay đổi database.
> **Mục tiêu:** Mở rộng game A2 Kingdom hiện có. Không chạm Auth, A2Coin, không xóa dữ liệu người chơi.
> **File:** `A2_KINGDOM_CIVILIZATION_DESIGN_V2.md`

---

## 1. Executive Summary

Hệ thống **Nền văn minh (Civilization)** là một lớp mở rộng game chiến thuật MMO/RTS A2 Kingdom hiện có. Hệ thống gồm hai cốt lõi:

**A. Chọn nền văn minh ban đầu.** Khi tạo căn cứ (`WorldBase`) lần đầu, người chơi chọn 1 trong 6 nền văn minh được quy định. Mỗi nền văn minh có bản sắc kiến trúc, bonus nội tại, ưu thế kinh tế/quân sự, công nghệ nổi bật và điểm yếu rõ ràng. Không có nền văn minh nào vượt trội tuyệt đối.

**B. Phát triển nền văn minh theo tiến trình.** Sau khi lựa chọn, người chơi tiếp tục phát triển thông qua cây công nghệ đa nhánh, nâng cấp công trình, mở khóa công trình đặc trưng và đạt các cấp độ nền văn minh.

Hệ thống tái sử dụng các module hiện có (`WorldBase`, `WorldBuilding`, `WorldResearch`, `advanceWorld()`, cron job timestamp-based, `BuildingFactory` procedural Three.js) và không tạo hệ thống placement, research queue hoặc database riêng biệt nếu không cần thiết. Tất cả bonus được tính toán và xác thực **pía server**. Không tin tưởng chỉ số do client gửi.

---

## 2. Codebase Audit và phân loại EXISTING / PROPOSED / NEEDS VERIFICATION

### 2.1. Bảng EXISTING (có bằng chứng từ source code)

| Thành phần | File/Model | Chi tiết |
|---|---|---|
| Auth / Session | `src/lib/auth.ts` | HMAC session cookie `oj_session`, Role STUDENT/TEACHER/ADMIN, `sessionVersion`. Không được chạm. |
| Tiền tệ | `prisma.schema` `User.a2Coins`, `PointTransaction` | A2Coin và PointTransaction đã tồn tại. Không được redefine. |
| World state | `src/lib/world.ts` | `advanceWorld()` (lazy offline progression, timestamp-based), `processScheduledWorldJobs()` (cron sweeps), `performWorldAction`, `performWorldBuildingAction`. |
| WorldBase | `prisma.schema` `WorldBase` | `wood/stone/iron/food/rare`, `castleLevel`, `factoryLevel`, `warehouseLevel`, `wallLevel`, `infantry/archers/cavalry`, `activeResearchKey`, `activeResearchLevel`, `researchCompletesAt`, `training*`, `healing*`, `lastSimulatedAt`, `version`, `coordinateX/Z`, `pvpShieldUntil`. |
| WorldBuilding | `prisma.schema` `WorldBuilding` | `baseId`, `plotIndex`, `buildingType` (16 loại), `level`, `pendingLevel`, `status`, `startedAt`, `completedAt`, `completesAt`. Unique `(baseId, plotIndex)`. |
| WorldResearch | `prisma.schema` `WorldResearch` | `baseId`, `researchKey`, `level`. Unique `(baseId, researchKey)`. 5 khóa: `MILITARY_TIER`, `PRODUCTION_EFFICIENCY`, `RESEARCH_SPEED`, `FIELD_MEDICINE` (xem `src/lib/world-research.ts`). |
| Building definitions | `src/lib/world-buildings.ts` | `WORLD_BUILDING_DEFINITIONS` (16 loại: BARRACKS, LUMBER_MILL, FARM, …), `WORLD_PLOT_LIMIT`, fortification slots 9000–9004. |
| Progression config | `src/lib/world-progression.ts` | Castle/wall/building cost, time, slot, reward, defence config. `worldBuildCostForCount`, `worldCastleUpgradeSeconds`, `worldBuildingUpgradeSeconds`. |
| Research panel | `src/components/world3d/city/WorldResearchPanel.tsx` | Hiển thị nghiên cứu hiện có. |
| BuildingFactory | `src/components/world3d/city/BuildingFactory.tsx` | `WorldBuildingModel` maps `WorldBuildingType` → model generator procedural Three.js. Không có GLTF/GLB loader. |
| CastleSystem | `src/components/world3d/city/CastleSystem.tsx` | Render castle, walls, gate, 4 watchtower slots (9001–9004), 12 inner plots + spiral plots. |
| API World | `src/app/api/world/route.ts` | `GET` full snapshot. |
| API World Actions | `src/app/api/world/actions/route.ts` | `POST` join/contribute/claim/upgrade/train/heal/dispatch/attackBase/scoutBase/scoutRegion. |
| API World Buildings | `src/app/api/world/buildings/route.ts` | `POST` UPGRADE_CASTLE, UPGRADE_WALL, BUILD, UPGRADE, DEMOLISH. |
| API World Research | `src/app/api/world/research/route.ts` | `POST` startWorldResearch. |
| Cron World | `src/app/api/cron/world/route.ts` | `processScheduledWorldJobs()` + `settleWorldAllianceWars()`, CRON_SECRET guarded. |
| Offline cap | `src/lib/world.ts` `WORLD_OFFLINE_CAP_MS` | 48h offline production cap. |
| Warehouse cap | `src/lib/world-progression.ts` `WORLD_RESOURCE_CAP_PER_WAREHOUSE_LEVEL` | 2,000 per level. |

### 2.2. Bảng PROPOSED (ý tưởng mới, chưa triển khai)

| Thành phần | Mô tả | File/module gợi ý cần tạo/sửa |
|---|---|---|
| Civilization master data | Bảng định nghĩa 6 nền văn minh (slug, tên, mô tả, bonus config) | `prisma.schema` (mới), `src/lib/civilizations.ts` (config) |
| PlayerCivilization | Gắn nền văn minh với người chơi: `civilizationId`, `civilizationLevel`, `selectedAt`, `lastSwitchAt`, `switchCount` | `prisma.schema` (mới) |
| CivilizationResearch | Tiến trình nghiên cứu chuyên biệt cho nền văn minh | `prisma.schema` (mới) hoặc mở rộng `WorldResearch` |
| CivilizationTechnology | Định nghĩa công nghệ nền văn minh (key, nhánh, chi phí, cấp tối đa) | `prisma.schema` (mới), `src/lib/civilization-technologies.ts` |
| Unique Buildings | Công trình đặc trưng mỗi nền văn minh | `src/lib/world-buildings.ts` (thêm loại), `BuildingFactory.tsx` (thêm model) |
| Civilization Progression | 5 cấp (Bộ lạc → Đế hội hưng thịnh) | `src/lib/civilization-progression.ts` (mới) |
| Civilization Switching | Cơ chế đổi nền văn minh | `src/app/api/world/civilization/route.ts` (mới) |
| UI Civilization | 7 màn hình: Selection, Overview, Technology Tree, Progress, Unique Buildings, Bonuses, Change | `src/app/civilization/` hoặc tab trong `WorldPageClient3D.tsx` |

### 2.3. Bảng NEEDS VERIFICATION (chưa đủ bằng chứng)

| Mục | Lý do cần xác minh |
|---|---|
| `WorldBuildingReward` | File `src/lib/world-progression.ts` có hàm `worldBuildingCompletionReward` nhưng chưa xác nhận bảng `WorldBuildingReward` đã được migrate vào schema hiện tại hay chỉ là kế hoạch trong expansion plan. |
| `world-exploration.ts` | Đã đọc thấy có file này nhưng chưa đọc toàn bộ nội dung để xác nhận `WorldExploration` đã có trong schema hay chưa. |
| `world-redeem.ts` | Tương tự, chưa đọc toàn bộ để xác nhận schema. |
| `processScheduledWorldJobs` | Chỉ thấy được khai báo trong `src/app/api/cron/world/route.ts`, chưa đọc toàn bộ implementation trong `src/lib/world.ts` để xác nhận chữ ký và behavior chính xác. |
| Số lượng plots thực tế | `WORLD_PLOT_LIMIT = 10_000` là giới hạn kỹ thuật. Số plot thực tế được unlock theo Castle Level hay không cần xem lại code `performWorldBuildingAction` (đã thấy comment "unlimited plots" trong expansion plan nhưng chưa đọc source cuối cùng). |
| March slot | Không có field `marchSlots` trong `WorldBase` schema hiện có. Cần xác minh xem march capacity bị giới hạn bởi code nào. |
| A2Coin trong Civilization | Không được dùng A2Coin làm chi phí đổi nền văn minh theo yêu cầu. Cần xác minh nếu có bất kỳ endpoint nào khác đã dùng A2Coin để tránh trùng. |

**Lưu ý:** Các mục trong bảng NEEDS VERIFICATION không được coi là "đã tồn tại" cho đến khi đọc toàn bộ source liên quan.

---

## 3. Danh sách 6 nền văn minh đã chuẩn hóa

Giữ sáu mã hệ thống: `rome`, `china`, `egypt`, `greece`, `persia`, `viking`.

| Mã | Tên (giả tưởng) | Cảm hứng | Phong cách kiến trúc | Bản sắc | Lối chơi phù hợp |
|---|---|---|---|---|---|
| `rome` | Thiên Long Đế Quốc | La Mã | Đá cát, cột lát, mái ngói đỏ, cổng kim cương | Kiến trúc bền vững, bộ binh uy thế, xây dựng nhanh | Người chơi 방어, xây lâu dài, PvP phòng thủ |
| `china` | Trung Nguyên Thần Tổ | Trung Hoa | Gỗ đen, mái cong ngọc ngà, lantern, tường xám, cổng tam môn | Nông nghiệp thịnh vượng, sức chứa thương binh cao | Farm tài nguyên, phát triển dân số, hỗ trợ liên minh |
| `egypt` | Nguyên Thần Đế Quốc | Ai Cập | Obelisk,-piramit, cột papyrus, vàng son đồng | Thu thập tài nguyên hiếm, EXP PvP cao | Khám phá bản đồ, chiếm node, PvE rogue camp |
| `greece` | Olympus Huyền Thoại | Hy Lạp | Marble trắng, cột Ionic, mái xanh-da-trời, phoenix | Nghiên cứu tiên tiến, tầm trinh sát xa | Nghiên cứu công nghệ, điều khiển World Map |
| `persia` | Anterior Sam Hải | Ba Tư | Cung điện xanh biếc, hành lang cao, thổ cẩm, voi chiến | Sức chứa march lớn, bonus alianza | Chiến tranh liên minh, kiểm soát lãnh thổ, PvP lớn |
| `viking` | Nguyên Bản Sơn Hà | Viking | Nhà mái cỏ, tàu chiến, rune, sấm sét | Tốc độ di chuyển march nhanh, tấn công bất ngờ | Xâm lược node, đánh snel, PvP guerrila |

### 3.1. Chi tiết từng nền văn minh

#### 3.1.1. `rome` — Thiên Long Đế Quốc
- **Phong cách:** Kiến trúc đá cát, cột lát, mái ngói đỏ, cổng kim cương.
- **Nội tại:** Giảm 10% thời gian xây dựng công trình; tăng 5% lực tấn công bộ binh.
- **Kinh tế:** Chi phí xây dựng gỗ/đá thấp hơn nhẹ (−5%).
- **Quân sự:** Bộ binh có hệ số tấn công +5%.
- **Công nghệ:** Nhánh Xây dựng phát triển nhanh nhất.
- **Điểm yếu:** Kỹ thuật sản xuất chậm hơn (chi phí nghiên cứu `PRODUCTION_EFFICIENCY` +10%).
- **Công trình đặc trưng:** `CÔNG XƯNG LEGION` — tăng sức chứa march.

#### 3.1.2. `china` — Trung Nguyên Thần Tổ
- **Phong cách:** Kiến trúc gỗ đen, mái cong ngọc ngà, lantern, tường xám, cổng tam môn.
- **Nội tại:** Tăng 15% sản xuất lương thực; tăng 10% sức chứa thương binh (hospital).
- **Kinh tế:** Lương 식 dồi dào, đầu tư nông nghiệp sớm mạnh.
- **Quân sự:** Không có ưu thế tấn công trực tiếp, nhưng hospital capacity cao giúp duy trì quân lực.
- **Công nghệ:** Nhánh Kinh tế + Văn hóa chi phí nghiên cứu thấp nhất.
- **Điểm yếu:** Sản xuất gỗ/đá kém hơn trung bình (−5%).
- **Công trình đặc trưng:** `NÔNG TRẠI THIÊN HẠ` — sản xuất lương thực bổ sung.

#### 3.1.3. `egypt` — Nguyên Thần Đế Quốc
- **Phong cách:** Obelisk,-piramit, cột papyrus, vàng son đồng, cất cát.
- **Nội tại:** Tăng 20% thu hoạch từ Resource Node; tăng 10% EXP từ PvP.
- **Kinh tế:** Tài nguyên hiếm (rare) dễ thu hoạch hơn.
- **Quân sự:** Không có ưu thế quân đội trực tiếp.
- **Công nghệ:** Nhánh Khám phá (Fog of War) mở sớm.
- **Điểm yếu:** Huấn luyện quân đội chậm hơn (−10% tốc độ).
- **Công trình đặc trưng:** `OBELISK TRI THỨC` — giảm thời gian nghiên cứu khu vực.

#### 3.1.4. `greece` — Olympus Huyền Thoại
- **Phong cách:** Marble trắng, cột Ionic, mái xanh-da-trời, phoenix.
- **Nội tại:** Tăng 15% tốc độ nghiên cứu; tăng 10% tầm nhìn trinh sát.
- **Kinh tế:** Năng lực nghiên cứu tiên đoán, tiết kiệm chi phí công nghệ.
- **Quân sự:** Cung thủ có covariance tốt, marách di chuyển nhanh trên World Map.
- **Công nghệ:** Nhánh Văn hóa + Công nghệ hàng đầu.
- **Điểm yếu:** Sức chứa kho hàng thấp hơn (−5%).
- **Công trình đặc trưng:** `PHÒNG THÍ NGHIỆM CỐNG HÌÊN` — giảm chi phí nghiên cứu.

#### 3.1.5. `persia` — Anterior Sam Hải
- **Phong cách:** Cung điện xanh biếc, hành lang cao, thổ cẩm, voi chiến.
- **Nội tại:** Tăng 15% sức chứa quân đội march; tăng 10% thu nhận từ alianza.
- **Kinh tế:** Thu thuế alianza tốt, giao dịch nội bộ ưu đãi.
- **Quân sự:** Kỵ binh nặng, sức mạnh marche cao.
- **Công nghệ:** Nhánh Quân sự + Liên minh mạnh.
- **Điểm yếu:** Chi phí xây dựng công trình cao hơn (+10%).
- **Công trình đặc trưng:** `ĐẠI SỬ LIÊN MINH` — bonus trợ thể alianza.

#### 3.1.6. `viking` — Nguyên Bản Sơn Hà
- **Phong cách:** Nhà mái cỏ, tàu chiến, rune, sấm sét.
- **Nội tại:** Tăng 20% tốc độ di chuyển march trên World Map; tăng 10% đánh thức rogue camp.
- **Kinh tế:** Lấy tài nguyên từ thú và khai thác node nhanh hơn.
- **Quân sự:** Tấn công bất ngờ, tử vong ít hơn khi marách quay về.
- **Công nghệ:** Nhánh Khám phá + Quân sự phòng tuyến.
- **Điểm yếu:** Sức phòng thủ thành trì thấp, tầm visión trung bình.
- **Công trình đặc trưng:** `TÀU XÂM LỤC` — marách rogue camp hoàn thành nhanh hơn.

---

## 4. Bonus Table đã chuẩn hóa

Mỗi bonus phải có tên chỉ số, giá trị, đơn vị, công thức, hệ thống chịu ảnh hưởng, cách cộng dồn, giới hạn tối đa và ví dụ tính toán.

| Tên chỉ số | Giá trị (mẫu) | Đơn vị | Công thức áp dụng | Hệ thống chịu ảnh hưởng | Cách cộng dồn | Giới hạn tối đa | Ví dụ tính toán |
|---|---|---|---|---|---|---|---|
| `buildTimeMultiplier` | 0.90 (rome) | hệ số thời gian | `thời gian thực = thời gian cơ bản × buildTimeMultiplier` | `worldBuildingUpgradeSeconds`, `worldCastleUpgradeSeconds` | Nhân với research/building bonus | 0.50 (giảm tối đa 50%) | Rome Lv1 xây công trình 100s → 90s |
| `buildCostMultiplier` | 0.95 (rome) | hệ số chi phí | `chi phí thực = chi phí cơ bản × buildCostMultiplier` | `worldBuildCostForCount`, `worldBuildingUpgradeCost` | Nhân với research/building bonus | 0.70 | Rome Lv1 xây LUMBER_MILL 100 gỗ → 95 gỗ |
| `woodProductionMultiplier` | 1.15 (china) | hệ số sản lượng | `sản lượng thực = sản lượng cơ bản × woodProductionMultiplier` | `calculateWorldProgress` (woodRate) | Nhân với `PRODUCTION_EFFICIENCY` | 2.00 | Farm producess 20 food/h → china 23 food/h |
| `foodProductionMultiplier` | 1.15 (china) | hệ số sản lượng | `sản lượng thực = sản lượng cơ bản × foodProductionMultiplier` | `calculateWorldProgress` (foodRate) | Nhân với `PRODUCTION_EFFICIENCY` | 2.00 | China farm 20 food/h → 23 food/h |
| `hospitalCapacityMultiplier` | 1.10 (china) | hệ số sức chứa | `sức chứa thực = sức chứa cơ bản × hospitalCapacityMultiplier` | `worldHospitalCapacity` | Cộng dồn với `FIELD_MEDICINE` | 2.00 | Hospital Lv1 150 → china 165 |
| `resourceNodeYieldMultiplier` | 1.20 (egypt) | hệ số thu hoạch | `số tiền thu hoạch = số tiền cơ bản × resourceNodeYieldMultiplier` | `collectResourceNode` | Không cộng dồn với research | 1.50 | Node cho 100 gỗ → egypt 120 gỗ |
| `researchSpeedMultiplier` | 1.15 (greece) | hệ số thời gian | `thời gian nghiên cứu = thời gian cơ bản / researchSpeedMultiplier` | `startWorldResearch` | Nhân với `RESEARCH_SPEED` research | 0.50 | Nghiên cứu 100s → greece 87s |
| `scoutRangeMultiplier` | 1.10 (greece) | hệ số tầm nhìn | `tầm nhìn thực = tầm nhìn cơ bản × scoutRangeMultiplier` | `worldViewRadiusMeters` | Không cộng dồn với watchtower | 1.50 | Base 44 km → greece 48.4 km |
| `marchCapacityMultiplier` | 1.15 (persia) | hệ số sức chứa | `sức chứa march thực = sức chứa cơ bản × marchCapacityMultiplier` | Army dispatch validation | Không cộng dồn với tech | 2.00 | March 500 → persia 575 |
| `marchSpeedMultiplier` | 1.20 (viking) | hệ số tốc độ | `thời gian di chuyển = thời gian cơ bản / marchSpeedMultiplier` | `worldMapTravelMilliseconds` | Không cộng dồn với tech | 0.50 | Di chuyển 600s → viking 500s |
| `infantryPowerMultiplier` | 1.05 (rome) | hệ số sức mạnh | `sức tấn công bộ binh = sức cơ bản × infantryPowerMultiplier` | `calculateCounterPower` | Nhân với `MILITARY_TIER` | 1.50 | Infanterie 10 damage → rome 10.5 |

### 4.1. Phân biệt các hệ số thời gian và tốc độ

| Hệ số | Ý nghĩa | Áp dụng vào đại lượng nào | Ví dụ |
|---|---|---|---|
| `speedMultiplier` | Tăng tốc độ thực thi | Tốc độ march, tốc độ di chuyển | `thời gian = cơ bản / speedMultiplier` |
| `timeMultiplier` | Giảm thời gian chờ | Thời gian xây dựng, thời gian nghiên cứu | `thời gian = cơ bản × timeMultiplier` |
| `costMultiplier` | Giảm/Tăng chi phí | Chi phí gỗ, đá, sắt, thức ăn | `chi phí = cơ bản × costMultiplier` |
| `productionMultiplier` | Tăng/Tăng sản lượng | Sản lượng gỗ, đá, thức ăn/giờ | `sản lượng = cơ bản × productionMultiplier` |

**Quan trọng:** Không dùng giá trị như `0.90x` nếu chưa giải thích nó áp dụng vào đại lượng nào. Mỗi dòng trong bảng trên đã có cột "Công thức áp dụng" và "Hệ thống chịu ảnh hưởng".

### 4.2. Quy tắc cộng dồn bonus

- Mỗi chỉ số chỉ nhận **tối đa 1 hệ số từ nền văn minh** + **1 hệ số từ research** + **1 hệ số từ công trình**. Không có bonus tính theo cấp không giới hạn.
- `buildTimeMultiplier` và `researchSpeedMultiplier` cùng ảnh hưởng thời gian nhưng áp vào các hệ thống khác nhau (xây dựng vs nghiên cứu), không bị lồng ghép vô hạn.
- Tổng giảm thời gian xây dựng không được vượt quá 50% (`buildTimeMultiplier ≥ 0.50`).
- Không có bonus A2Coin. Không mua bonus bằng A2Coin.

**Bonus cần xác minh (NEEDS VERIFICATION):**
- `marchCapacityMultiplier`: Schema `WorldBase` hiện có không có field `marchSlots` hoặc `marchCapacity`. Cần xác minh hệ thống giới hạn march đang hoạt động bằng code nào trước khi áp dụng.
- `hospitalCapacityMultiplier`: `worldHospitalCapacity` đã có trong `src/lib/world-buildings.ts`, nhưng cần xác nhận hospital level tính từ `WorldBuilding` hay từ `WorldBase` field.

---

## 5. Technology Tree và quyết định về research queue

### 5.1. Cây công nghệ đa nhánh

5 nhánh: Kinh tế, Quân sự, Xây dựng, Khám phá, Văn hóa.

Mỗi công nghệ có:
- `techKey` (ví dụ: `CIV_ECON_WOOD_1`)
- `branch` (KINH_TE / QUAN_SU / XAY_DUNG / KHAM_PHA / VAN_HOA)
- `maxLevel`
- `cost` (Wood, Iron, Stone, Food)
- `durationSeconds`
- `prerequisites` (công nghệ trước, cấp building, cấp castle)
- `effect` (hệ số áp dụng, tham chiếu bảng bonus ở §4)

### 5.2. So sánh hai phương án research

| Tiêu chí | A. Mở rộng `WorldResearch` hiện có | B. Tạo `CivilizationResearch` riêng |
|---|---|---|
| Khả năng tái sử dụng code | Tái dùng `startWorldResearch`, `advanceWorld`, `processScheduledWorldJobs` | Phải viết lại hoặc adapt các hàm trên |
| Database changes | Thêm cột/prefix vào `WorldResearch` hoặc dùng chung bảng | Tạo bảng mới `CivilizationResearch`, `CivilizationTechnology` |
| Số hàng đợi nghiên cứu | **1 hàng đợi chung** với research hiện có | Có thể là 1 hàng đợi riêng hoặc chung |
| Khả năng nghiên cứu đồng thời | **Không** (1 active research tại 1 thời điểm trên `WorldBase`) | Có thể cho phép nếu thiết kế riêng, nhưng **không được tự giả định** |
| Offline progression | Tái dùng `activeResearchKey/Level/completesAt` + `advanceWorld()` | Phải tích hợp vào `advanceWorld()` hoặc viết sweep riêng |
| Cron jobs | Tái dùng `processWorldResearch` trong cron | Phải thêm sweep mới hoặc mở rộng sweep hiện có |
| Transaction & locking | Tái dùng optimistic locking `version` trên `WorldBase` | Cần transaction riêng hoặc mở rộng transaction hiện có |
| Độ phức tạp bảo trì | Thấp (một hệ thống research duy nhất) | Trung bình (hai hệ thống song song) |
| Rủi ro làm trộn lẫn domain | Cao (công nghệ chung và công nghệ nền văn minh trộn lẫn) | Thấp (rõ ràng phân tách) |

### 5.3. Phương án khuyến nghị

**Khuyến nghị: Phương án B (tạo `CivilizationResearch` riêng)** nhưng **không cho phép nghiên cứu đồng thời hai công nghệ** trên một nền văn minh.

**Lý do:**
1. Công nghệ nền văn minh có vòng đời, quy tắc mở khóa và milestone khác hẳn với `WorldResearch` hiện có (5 khóa chung: MILITARY_TIER, PRODUCTION_EFFICIENCY, …). Làm trộn lẫn sẽ làm tăng độ phức tạp bảo trì.
2. Tách riêng giúp dễ dàng điều chỉnh bonus nền văn minh mà không ảnh hưởng hệ thống research hiện có đang ổn định.
3. Có thể tích hợp vào `advanceWorld()` cho offline progression mà không cần viết cron độc lập.

**Rủi ro:**
- Cần thêm bảng database mới (`CivilizationResearch`, `CivilizationTechnology`).
- Cần sửa `advanceWorld()` để công nhận hoàn thành `CivilizationResearch` dựa trên `completesAt`.
- Cần sửa API research hoặc tạo API mới để bắt đầu nghiên cứu nền văn minh.

**Không được tự giả định:** Người chơi được nghiên cứu đồng thời hai công nghệ (một trong `WorldResearch`, một trong `CivilizationResearch`). Nếu muốn cho phép, cần thiết kế rõ ràng và được chủ dự án duyệt.

---

## 6. Unique Buildings tương thích Grid Placement

Mỗi công trình đặc trưng phải tương thích với hệ thống Grid-based Building Placement hiện có (`WorldBuilding.plotIndex`, `WORLD_PLOT_LIMIT`, `worldPlotPosition`, `BuildingFactory`).

| Thuộc tính | Nội dung |
|---|---|
| Nền văn minh sở hữu | Một trong 6 mã: `rome`, `china`, `egypt`, `greece`, `persia`, `viking` |
| Footprint | 1 plot (tương thích với `plotIndex` hiện có) |
| Plot/slot hợp lệ | Các plot thường (0–11 inner, spiral plots ngoài), **không** dùng fortification slots (9000–9004) trừ khi chủ dự án duyệt |
| Điều kiện mở khóa | Nền văn minh đã chọn + Civilization Progression đạt cấp yêu cầu (ví dụ: cấp 3 Vương quốc) + công nghệ tiên quyết |
| Chi phí | Gỗ, đá, sắt, thức ăn (theo config, chưa xác định con số) |
| Thời gian xây dựng | Theo `worldBuildingUpgradeSeconds` hoặc config riêng |
| Hiệu ứng gameplay | Tham chiếu bảng bonus §4 (ví dụ: `marchCapacityMultiplier` cho Rome) |
| Khả năng nâng cấp | Có, theo cấp công trình hiện có (max 20) |
| Quy tắc khi đổi nền | Công trình đặc trưng của nền cũ bị **vô hiệu hóa** (không thể nâng cấp, không nhận bonus) nhưng **không bị xóa**; khi đổi lại nền cũ, công trình được kích hoạt lại |

### 6.1. Phân biệt công trình đặc trưng vs biến thể hình ảnh

- **Công trình đặc trưng (Unique Building):** Loại `buildingType` mới trong `WORLD_BUILDING_TYPES`, có gameplay hiệu ứng riêng, chỉ sở hữu bởi một nền văn minh. Ví dụ: `CÔNG XƯNG LEGION` (Rome), `NÔNG TRẠI THIÊN HẠ` (China).
- **Biến thể hình ảnh (Visual Variant):** Cùng loại công trình (ví dụ: `LUMBER_MILL`) nhưng model/material khác theo `civilizationId`. Không thay đổi gameplay, chỉ thay đổi cách hiển thị trong `BuildingFactory.tsx` và `CastleSystem.tsx`.

**Quy tắc:** Ưu tiên triển khai biến thể hình ảnh trước (dễ hơn, không thay đổi schema building type). Công trình đặc trưng thực sự (loại building mới) chỉ được thêm sau khi chủ dự án duyệt.

---

## 7. Civilization Progression

### 7.1. 5 cấp độ phát triển

| Cấp | Tên gọi | Điều kiện đạt cấp (đề xuất) | Phần thưởng (đề xuất) | Nội dung mới mở khóa |
|---|---|---|---|---|
| 1 | Bộ lạc | Tạo căn cứ lần đầu, chọn nền văn minh | Chọn nền văn minh, khởi động | Bonus nội tại, công nghệ Lv1 |
| 2 | Thành bang | Castle Lv3, 5 công trình kinh tế Lv2 | +1 plot (nếu có), mở nhánh Xây dựng | Công nghệ Lv2, biến thể hình ảnh |
| 3 | Vương quốc | Castle Lv6, Wall Lv3 | Mở công trình đặc trưng | Unique Building, công nghệ Lv3 |
| 4 | Đế chế | Castle Lv10, Wall Lv6 | +1 march slot (NEEDS VERIFICATION) | Unique Unit Skin, công nghệ Lv4 |
| 5 | Đế hội hưng thịnh | Castle Lv15, Wall Lv10, tất cả công nghệ nền văn minh Lv max | Hiệu ứng 3D đặc biệt, badge hiển thị | Tất cả nội dung nền văn minh |

### 7.2. Phân loại độ xác minh

| Điều kiện | Trạng thái | Ghi chú |
|---|---|---|
| Castle Lv3, Lv6, Lv10, Lv15 | NEEDS VERIFICATION | `castleLevel` có trong schema, nhưng giới hạn cấp tối đa và yêu cầu tường/kinh tế cần xem lại `worldCastleRequirements` |
| Wall Lv3, Lv6, Lv10 | NEEDS VERIFICATION | `wallLevel` có trong schema (theo expansion plan), nhưng chưa đọc full source để xác nhận |
| 5 công trình kinh tế Lv2 | NEEDS VERIFICATION | Cần kiểm tra `WorldBuilding` count và level |
| +1 march slot | NEEDS VERIFICATION | Không có field `marchSlots` trong schema hiện có |
| Hiệu ứng 3D đặc biệt | PROPOSED | Chưa có trong codebase |

### 7.3. Phân biệt cấp Nền văn minh vs Main Castle

| Đặc điểm | Cấp Nền văn minh (`civilizationLevel`) | Cấp Main Castle (`castleLevel`) |
|---|---|---|
| Định nghĩa | Tiến trình văn minh tổng thể | Cấp vật lý của Main Keep |
| Gắn với | `PlayerCivilization.civilizationLevel` (PROPOSED) | `WorldBase.castleLevel` (EXISTING) |
| Điều kiện nâng cấp | Cumulative: castle + tech + buildings + milestones | Chi phí gỗ/đá + thời gian + yêu cầu tường/kinh tế |
| Ảnh hưởng | Mở khóa bonus, công nghệ, công trình đặc trưng | Mở khóa loại công trình, số plot, sức phòng thủ |
| Liên quan | Nền văn minh cấp N có thể yêu cầu Castle Lv ≥ M | Castle có thể nâng độc lập nền văn minh |

---

## 8. Civilization Switching

### 8.1. Quy tắc rõ ràng (đề xuất, cần chủ dự án duyệt)

| Mục | Quy định |
|---|---|
| Thời điểm được đổi | Sau khi đạt Nền văn minh cấp 2 (Thành bang) trở lên; không có march/construction/research đang hoạt động |
| Lần đổi đầu tiên | Miễn phí (khi người chơi chọn sai ban đầu) |
| Cooldown | 7 ngày giữa 2 lần đổi |
| Giới hạn số lần | Tối đa 3 lần trong suốt vòng đời tài khoản |
| Chi phí tài nguyên | Lần sau: tài nguyên game lớn (ví dụ: gỗ + đá + rare), **không dùng A2Coin** |
| Công nghệ cũ | Công nghệ đã nghiên cứu của nền cũ **bị mất** (hoặc chuyển sang hệ số chung thấp) |
| Công trình đặc trưng cũ | Bị **vô hiệu hóa** (không thể nâng cấp, không nhận bonus), không bị xóa. Khi đổi lại nền cũ, được kích hoạt lại |
| Quân đội | Quân đã huấn luyện giữ nguyên; bonus quân sự của nền cũ bị bỏ, bonus nền mới áp dụng |
| Nhiệm vụ đang hoạt động | March/research/training/healing phải hoàn thành hoặc hủy trước khi đổi |

### 8.2. Phân tích tình huống khai thác bonus khi đổi nền

| Tình huống | Rủi ro | Biện pháp giảm thiểu |
|---|---|---|
| Đổi sang China để farm food, đổi sang Rome để PvP | Khai thác bonus theo tình huống | Cooldown 7 ngày, chi phí tài nguyên cao, giới hạn 3 lần |
| Đổi nền liên tục để reset research cost | Lạm dụng giảm chi phí nghiên cứu | Công nghệ nền cũ bị mất, không mang theo khi đổi |
| Dùng A2Coin để đổi nền không giới hạn | Pay-to-win | **Không dùng A2Coin** làm chi phí |

---

## 9. 3D Visual Identity

### 9.1. Nguyên tắc tái sử dụng (EXISTING → PROPOSED)

- Tái sử dụng `BuildingFactory.tsx`, `CastleSystem.tsx`, `BuildingModels.ts` hiện có.
- Thay đổi model/material/config theo `civilizationId`, không tạo hệ thống xây dựng mới.
- Tất cả dùng procedural Three.js (`BoxGeometry`, `CylinderGeometry`, `ConeGeometry`), không cần GLTF/GLB external, phù hợp GPU tích hợp.

### 9.2. Biến thể theo nền văn minh (PROPOSED)

| Thành phần | Rome | China | Egypt | Greece | Persia | Viking |
|---|---|---|---|---|---|---|
| Main Castle | Đá cát + cột lát | Gỗ đen + mái cong | Vàng son + obelisk | Marble trắng + cột Ionic | Xanh biếc + hành lang | Gỗ + mái cỏ |
| Lumber Mill | Xưởng đá | Xưởng gỗ pagoda | Xưởng cát | Xưởng marble | Xưởng Laplace | Xưởng gỗ thô |
| Farm | Ruộng ngũ cốc | Ruộng lúa | Ruộngalong Nile | Ruộng olive | Ruộng ngọc ngà | Ruộng casts |
| Tường thành | Đá cát crenellations | Tường xám ngói | Tường đất nén | Marble blocks | Gỗ cẩm thạch | Gỗ nhà rơm |
| Cổng thành | Cổng kim cương | Cổng tam môn | Obelisk cổng | Cổng cột | Cổng voi | Cổng gỗ chống grém |
| Hiệu ứng 3D | Bờm quân la | Lantern bay | Bụi cát | Ánh sáng olympus | Sương mù sam | Sấm sét |

### 9.3. Cách triển khai 3D (khái niệm, PROPOSED)

- Thêm `civilizationId` vào dữ liệu render (đọc từ `PlayerCivilization` khi load snapshot).
- `WorldBuildingModel` nhận tham số `civilizationId`, chọn material palette và variant mesh dựa trên config.
- `CastleSystem` render `AnimatedFlag` với màu cờ của nền văn minh, và wall segment theo material nền.
- Không tạo model GLB mới trong giai đoạn này.

---

## 10. Technical Architecture

### 10.1. Entity / Model gợi ý (PROPOSED, chưa tạo migration)

| Model | Mục tiêu | Liên kết |
|---|---|---|
| `Civilization` | Định nghĩa nền văn minh (slug, tên, mô tả, config bonus) | Master data |
| `PlayerCivilization` | Nền văn minh của mỗi người chơi (`civilizationId`, `civilizationLevel`, `selectedAt`, `lastSwitchAt`, `switchCount`) | 1-1 với `User` / `WorldBase` |
| `CivilizationTechnology` | Định nghĩa công nghệ nền văn minh (key, branch, maxLevel, cost formula) | Master data |
| `CivilizationResearch` | Tiến trình nghiên cứu (`baseId`, `techKey`, `level`, `startedAt`, `completesAt`, `completedAt`) | Gần giống `WorldResearch` |
| `CivilizationMilestone` | Cột mốc phát triển (stageId, conditions, rewards) | Master data |
| `PlayerCivilizationProgress` | Tiến trình đạt cấp (`baseId`, `stageId`, `achievedAt`) | Lịch sử |

### 10.2. Server-authoritative (bắt buộc)

- Tất cả bonus được tính toán trong các hàm server (`calculateWorldProgress`, `calculateCounterPower`, `worldDefenseBonusPercent`, v.v.) dựa trên `PlayerCivilization.civilizationId` từ DB.
- Client **không bao giờ** gửi hệ số bonus. Client chỉ gửi `civilizationId` khi chọn ban đầu, và `techKey` khi bắt đầu nghiên cứu.
- `startedAt`, `completesAt`, `completedAt` được server thiết lập. Client chỉ hiển thị countdown từ thời điểm server trả về.

### 10.3. Offline progression (không dùng setInterval)

- Tái sử dụng mô hình `advanceWorld` + `processScheduledWorldJobs` đã có.
- Khi `CivilizationResearch.completesAt <= now`, cron job hoặc lần load snapshot tiếp theo sẽ công nhận hoàn thành và áp dụng bonus.
- Không có `setInterval` phía server; không có WebSocket server lâu dài trong Vercel Serverless Functions.
- Supabase broadcast hints dùng để thông báo client khi có thay đổi (best effort, clients refetch authoritative).

### 10.4. Giao dịch tài nguyên an toàn

- Sử dụng `prisma.$transaction` để trừ tài nguyên và tạo bản ghi nghiên cứu/nghiên cứu trong một transaction.
- Dùng optimistic locking (`version`) trên `WorldBase` để tránh race condition.
- Dùng unique constraint để tránh grant thưởng hai lần (giống `WorldBuildingReward.[buildingId, level]`).

### 10.5. Các file/module cần thay đổi (dựa trên codebase thực tế)

| File | Thay đổi cần thiết | Trạng thái |
|---|---|---|
| `prisma/schema.prisma` | Thêm `Civilization`, `PlayerCivilization`, `CivilizationTechnology`, `CivilizationResearch` (nếu chọn phương án B) | PROPOSED |
| `src/lib/world.ts` | Tích hợp `CivilizationResearch` vào `advanceWorld()` (công nhận hoàn thành dựa trên `completesAt`) | PROPOSED |
| `src/lib/world-buildings.ts` | Thêm loại building cho Unique Building (nếu được duyệt) | PROPOSED |
| `src/lib/world-progression.ts` | Thêm config cho Civilization progression (nếu cần) | PROPOSED |
| `src/lib/civilizations.ts` (mới) | Config 6 nền văn minh, bonus table | PROPOSED |
| `src/lib/civilization-technologies.ts` (mới) | Cây công nghệ nền văn minh | PROPOSED |
| `src/lib/civilization-progression.ts` (mới) | 5 cấp phát triển | PROPOSED |
| `src/app/api/world/civilization/route.ts` (mới) | API chọn nền, đổi nền, bắt đầu nghiên cứu | PROPOSED |
| `src/components/world3d/city/BuildingFactory.tsx` | Thêm variant theo `civilizationId` | PROPOSED |
| `src/components/world3d/city/CastleSystem.tsx` | Render cờ và material theo nền văn minh | PROPOSED |
| `src/components/WorldPageClient3D.tsx` | Thêm tab Civilization | PROPOSED |
| `src/app/api/cron/world/route.ts` | Không cần sửa nếu `CivilizationResearch` được xử lý trong `advanceWorld` | EXISTING (không đổi) |

---

## 11. UI/UX

### 11.1. Các màn hình (PROPOSED)

| Màn hình | Mô tả |
|---|---|
| Civilization Selection | Chọn nền văn minh khi tạo căn cứ lần đầu. Hiển thị 6 lá bài, mỗi lá có tên, phong cách, bonus chính, điểm yếu, hình thu nhỏ 3D render từ procedural model. |
| Civilization Overview | Tổng quan nền văn minh hiện tại: cấp độ, tiến trình, bonus đang hoạt động, công trình đặc trưng. |
| Technology Tree | Cây công nghệ 5 nhánh, hiển thị chi phí, thời gian, hiệu ứng, nút bắt đầu nghiên cứu. |
| Civilization Progress | Barra tiến trình 5 cấp (Bộ lạc → Đế hội hưng thịnh), điều kiện đạt cấp, phần thưởng. |
| Unique Buildings | Danh sách công trình đặc trưng của nền văn minh, trạng thái mở khóa/nâng cấp. |
| Civilization Bonuses | Danh sách bonus hệ số đang áp dụng, hiển thị rõ ràng (ví dụ: "+15% Lương thực"). |
| Civilization Change | Giao diện đổi nền văn minh (nếu được hỗ trợ), hiển thị cooldown, chi phí, cảnh báo mất công nghệ. |

### 11.2. Luồng thao tác mẫu

1. Người chơi mới tạo căn cứ → hiển thị Civilization Selection → chọn nền → tạo `PlayerCivilization` → vào game.
2. Trong game, bấm tab "Nền văn minh" → Civilization Overview → xem cấp độ và bonus.
3. Bấm "Công nghệ" → Technology Tree → chọn công nghệ → bấm "Nghiên cứu" → server trả về `completesAt` → hiển thị timer.
4. Khi đạt đủ điều kiện → Civilization Progress hiển thị nút "Nâng cấp cấp độ nền văn minh".
5. (Nếu được phép) Bấm "Đổi nền văn minh" → Civilization Change → xác nhận cooldown/chi phí → thay đổi.

### 11.3. Thiết kế khía cạnh

- Phong cách medieval fantasy, đồng bộ với màu sắc hiện có của A2 Kingdom.
- Responsive: desktop và màn hình nhỏ (mobile).
- Hiển thị bonus bằng text rõ ràng (ví dụ: `+15% Lương thực`), không dùng chỉ số ẩn.
- Timer nghiên cứu/cấp độ dùng đồng hồ đếm ngược từ `completesAt` của server.

---

## 12. Balance và Test Cases

### 12.1. Nguyên tắc cân bằng

- Không bonus > ±20% ở bất kỳ chỉ số đơn lẻ nào.
- Mỗi chỉ số chỉ áp dụng tối đa 1 hệ số nền văn minh + 1 hệ số công nghệ + 1 hệ số công trình.
- Không khóa nội dung quan trọng sau nền văn minh: tất cả loại quân, loại công trình cơ bản đều mở cho tất cả nền.
- Không bonus A2Coin.
- Tổng giảm thời gian xây dựng không vượt quá 50%.

### 12.2. Test cases (tiêu chí nghiệm thu, chưa triển khai)

| Test | Mục tiêu |
|---|---|
| Chọn nền ban đầu | Tạo `PlayerCivilization` chính xác, không duplicate |
| Nghiên cứu offline | `completesAt` được احترام sau khi offline > 48h (cap) |
| Bonus áp dụng | Server tính toán đúng hệ số, client không thể sửa bonus |
| Đổi nền | Cooldown 7 ngày, chỉ 3 lần, công nghệ nền cũ bị mất |
| Không P2W | Không có endpoint mua bonus bằng A2Coin |
| Tương thích | Căn cứ cũ vẫn hoạt động (civilizationId null → chọn nền lần truy cập tiếp) |
| Unique Building | Chỉ nền văn minh sở hữu mới có thể xây/nâng cấp |
| Grid placement | Công trình đặc trưng đặt được trên plot thường, không trên fortification slot |

---

## 13. Risks và Open Questions

### 13.1. Risks

| Risk | Mức độ | Mitigation |
|---|---|---|
| Schema migration ảnh hưởng dữ liệu cũ | Cao | Chỉ dùng thay đổi additive (default null), không xóa cột. Có rollback plan. |
| Một nền văn minh quá mạnh | Trung bình | Giới hạn bonus ≤ 20%, config điều chỉnh nhanh, test A/B |
| Đổi nền khai thác bonus | Trung bình | Cooldown 7 ngày, chi phí tài nguyên, giới hạn 3 lần |
| Offline research không đồng bộ | Thấp | Dùng cùng mô hình `advanceWorld` đã kiểm thử |
| 3D biến thể làm chậm GPU tích hợp | Thấp | Dùng procedural Three.js, không GLB lớn, matériel đơn giản |

### 13.2. Open Questions (cần chủ dự án quyết định)

1. **Schema:** Dùng bảng mới (`Civilization`, `PlayerCivilization`, `CivilizationResearch`) hay mở rộng `WorldResearch` hiện có với prefix `CIV_`? Mở rộng `WorldResearch` giảm migration nhưng làm trộn lẫn domain.
2. **Chi phí đổi nền:** Miễn phí lần đầu, sau đó dùng tài nguyên game (gỗ/đá/rare) hay A2Coin? Khuyên dùng **không dùng A2Coin**.
3. **Research queue:** Có chia sẻ `activeResearchKey` với `WorldResearch` hiện có (một queue chung) hay có queue riêng? Queue riêng đơn giản hơn nhưng dùng thêm slot.
4. **Vùng contenido:** Các công nghệ nền văn minh có ảnh hưởng PvP combat power hay chỉ kinh tế/xây dựng? Khuyên dùng: ảnh hưởng cả hai nhưng giới hạn ≤ ±15%.
5. **Tên gọi:** Tên nền văn minh giả tưởng có thể bị nhạy cảm văn hóa; cần review lại trước khi triển khai.

---

## 14. Implementation Roadmap

### Phase 0 — Codebase Audit (HOÀN TẤT)
- Đã review schema, `src/lib/world.*`, API routes, 3D components, cron job. Không phát hiện conflict lớn.

### Phase 1 — Game Design (HOÀN TẤT trong V2)
- Danh sách 6 nền văn minh, bonus, công nghệ, cấp độ, cân bằng.

### Phase 2 — Technical Architecture (kế hoạch, chưa triển khai)
- Thiết kế schema chi tiết (tùy quyết định dùng bảng mới hay mở rộng `WorldResearch`).
- Xác định các file cần sửa: `prisma/schema.prisma`, `src/lib/world.ts`, `src/lib/world-buildings.ts`, `src/app/api/world/*`, `src/components/world3d/city/*`.
- Thiết kế offline research progression dựa trên `advanceWorld` + cron.

### Phase 3 — UI/UX
- Phát triển 7 màn hình trên, tích hợp vào `WorldPageClient3D.tsx` hoặc route riêng `/civilization`.

### Phase 4 — Implementation (chia thành các sub-phase độc lập)

| Sub-phase | Mục tiêu | Dependency |
|---|---|---|
| 4.1 | Schema + master data (Civilization, CivilizationTechnology) | Phase 2 |
| 4.2 | PlayerCivilization + chọn nền ban đầu (gắn vào luồng tạo base) | 4.1 |
| 4.3 | CivilizationResearch + nghiên cứu offline (tích hợp advanceWorld) | 4.1, 4.2 |
| 4.4 | Civilization Progression (5 cấp, milestone) | 4.1, 4.2 |
| 4.5 | Unique buildings + biến thể 3D theo nền | 4.1, 4.2 |
| 4.6 | Civilization switching (cooldown, chi phí, giới hạn) | 4.1, 4.2 |
| 4.7 | UI/UX 7 màn hình | 4.1–4.6 |
| 4.8 | Balance config + test cases | All |

---

**Kết luận:** Bản thiết kế V2 đã chuẩn hóa hoàn toàn 6 nền văn minh, bảng bonus có công thức rõ ràng, technology tree với quyết định về research queue, unique buildings tương thích grid placement, progression và switching rõ ràng. Mọi thông tin được phân loại EXISTING / PROPOSED / NEEDS VERIFICATION. Chưa triển khai code, chưa tạo migration, chưa thay đổi database.