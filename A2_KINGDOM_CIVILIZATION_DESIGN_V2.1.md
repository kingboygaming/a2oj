# A2 KINGDOM — CIVILIZATION DESIGN V2.1

> **Trạng thái:** Chỉ nghiên cứu, thiết kế và lập kế hoạch. Chưa triển khai code, chưa tạo migration, chưa thay đổi database.
> **Mục tiêu:** Mở rộng game A2 Kingdom hiện có. Không chạm Auth, A2Coin, không xóa dữ liệu người chơi.
> **File:** `A2_KINGDOM_CIVILIZATION_DESIGN_V2.1.md`

---

## 1. Executive Summary

Hệ thống **Nền văn minh (Civilization)** là một lớp mở rộng game chiến thuật MMO/RTS A2 Kingdom hiện có. Hệ thống gồm hai cốt lõi:

**A. Chọn nền văn minh ban đầu.** Khi tạo căn cứ (`WorldBase`) lần đầu, người chơi chọn 1 trong 6 nền văn minh được quy định. Mỗi nền văn minh có bản sắc kiến trúc, bonus nội tại, ưu thế kinh tế/quân sự, công nghệ nổi bật và điểm yếu rõ ràng. Không có nền văn minh nào vượt trội tuyệt đối.

**B. Phát triển nền văn minh theo tiến trình.** Sau khi lựa chọn, người chơi tiếp tục phát triển thông qua cây công nghệ đa nhánh, nâng cấp công trình, mở khóa công trình đặc trưng và đạt các cấp độ nền văn minh.

Hệ thống tái sử dụng các module hiện có (`WorldBase`, `WorldBuilding`, `WorldResearch`, `advanceWorld()`, cron job timestamp-based, `BuildingFactory` procedural Three.js) và không tạo hệ thống placement, research queue hoặc database riêng biệt nếu không cần thiết. Tất cả bonus được tính toán và xác thực **pía server**. Không tin tưởng chỉ số do client gửi.

---

## 2. Codebase Audit — Evidence-based

### 2.1. EXISTING (đã xác minh trực tiếp từ source code)

| Thành phần | File / Model | Field / Function | Mô tả logic thực tế |
|---|---|---|---|
| Auth / Session | `src/lib/auth.ts` | `verifySessionToken`, `getCurrentUser` | HMAC session cookie `oj_session`, Role STUDENT/TEACHER/ADMIN, `sessionVersion`. Không được chạm. |
| Tiền tệ | `prisma/schema.prisma` | `User.a2Coins`, `PointTransaction` | A2Coin và PointTransaction đã tồn tại. Không được redefine. |
| World state | `src/lib/world.ts` | `advanceWorld()`, `processScheduledWorldJobs()` | Lazy offline progression, timestamp-based, cron sweeps. |
| WorldBase | `prisma/schema.prisma` | `WorldBase` | `wood/stone/iron/food/rare`, `castleLevel`, `factoryLevel`, `warehouseLevel`, `wallLevel`, `infantry/archers/cavalry`, `activeResearchKey`, `activeResearchLevel`, `researchCompletesAt`, `training*`, `healing*`, `lastSimulatedAt`, `version`, `coordinateX/Z`, `pvpShieldUntil`. |
| WorldBuilding | `prisma/schema.prisma` | `WorldBuilding` | `baseId`, `plotIndex`, `buildingType` (16 loại), `level`, `pendingLevel`, `status`, `startedAt`, `completedAt`, `completesAt`. Unique `(baseId, plotIndex)`. |
| WorldResearch | `prisma/schema.prisma` | `WorldResearch` | `baseId`, `researchKey`, `level`. Unique `(baseId, researchKey)`. |
| WorldResearch keys | `src/lib/world-research.ts` | `WORLD_RESEARCH_KEYS` | **Có đúng 4 khóa**: `MILITARY_TIER`, `PRODUCTION_EFFICIENCY`, `RESEARCH_SPEED`, `FIELD_MEDICINE`. |
| Research definitions | `src/lib/world-research.ts` | `WORLD_RESEARCH_DEFINITIONS` | Mỗi khóa có `maxLevel`, `step(level)`, chi phí, thời gian, hiệu ứng. |
| startWorldResearch | `src/lib/world.ts` | `startWorldResearch(userId, researchKey)` | Kiểm tra `base.activeResearchKey` trước khi bắt đầu → chỉ cho 1 nghiên cứu cùng lúc. Dùng `version` optimistic locking. Trừ tài nguyên trong transaction. |
| processWorldResearch | `src/lib/world.ts` | `processWorldResearch(now)` | Xử lý hoàn thành research trong cron, cập nhật `worldResearch` table. |
| advanceWorld | `src/lib/world.ts` | `advanceWorld(userId, now)` | Tính toán production offline, không xử lý CivilizationResearch. |
| Building definitions | `src/lib/world-buildings.ts` | `WORLD_BUILDING_TYPES` | **16 loại**: BARRACKS, ARCHERY_RANGE, STABLE, SIEGE_WORKSHOP, MILITARY_ACADEMY, HOSPITAL, SCOUT_CAMP, WATCHTOWER, GATEHOUSE, LUMBER_MILL, IRON_MINE, STONE_QUARRY, FARM, WAREHOUSE. |
| Plot limit | `src/lib/world-buildings.ts` | `WORLD_PLOT_LIMIT = 10_000` | Giới hạn kỹ thuật. Gameplay unlimited plots. |
| Slot count | `src/lib/world-progression.ts` | `worldCastleSlotCount()` | Trả về `WORLD_PLOT_LIMIT` (castle level không gates plot count). |
| Build cost | `src/lib/world-progression.ts` | `worldBuildCostForCount()` | +10% chi phí per building đã đặt. |
| Redeem codes | `src/lib/world-redeem.ts` | `WorldRedeemCode`, `WorldRedeemRedemption` | SHA-256 hash, transactional redemption, dùng A2Coin. |
| World page | `src/components/WorldPageClient3D.tsx` | `activeTab` | Tabs: base, army, hospital, research, events, alliance, build, intel. Không có tab civilization. |
| Research panel | `src/components/world3d/city/WorldResearchPanel.tsx` | `WorldResearchPanel` | Hiển thị 4 khóa research hiện có, timer, chi phí, hiệu ứng. |
| Building factory | `src/components/world3d/city/BuildingFactory.tsx` | `WorldBuildingModel` | Maps `WorldBuildingType` → model generator procedural Three.js. Không có GLTF/GLB loader. |
| Castle system | `src/components/world3d/city/CastleSystem.tsx` | `CastleSystem` | Render castle, walls, gate, 4 watchtower slots (9001–9004), 12 inner plots + spiral plots. |
| API World | `src/app/api/world/route.ts` | `GET` | Full snapshot. |
| API World Actions | `src/app/api/world/actions/route.ts` | `POST` | join/contribute/claim/upgrade/train/heal/dispatch/attackBase/scoutBase/scoutRegion. |
| API World Buildings | `src/app/api/world/buildings/route.ts` | `POST` | UPGRADE_CASTLE, UPGRADE_WALL, BUILD, UPGRADE, DEMOLISH. |
| API World Research | `src/app/api/world/research/route.ts` | `POST` | `startWorldResearch`. |
| Cron World | `src/app/api/cron/world/route.ts` | `GET` | `processScheduledWorldJobs()` + `settleWorldAllianceWars()`, CRON_SECRET guarded. |

### 2.2. PROPOSED (đề xuất mới, chưa có trong codebase)

| Thành phần | Mô tả | File/module gợi ý cần tạo/sửa |
|---|---|---|
| Civilization master data | Bảng định nghĩa 6 nền văn minh (slug, tên, mô tả, bonus config) | `prisma/schema.prisma` (mới), `src/lib/civilizations.ts` (config) |
| PlayerCivilization | Gắn nền văn minh với người chơi: `civilizationId`, `civilizationLevel`, `selectedAt`, `lastSwitchAt`, `switchCount` | `prisma/schema.prisma` (mới) |
| CivilizationResearch | Tiến trình nghiên cứu chuyên biệt cho nền văn minh | `prisma/schema.prisma` (mới) |
| CivilizationTechnology | Định nghĩa công nghệ nền văn minh (key, nhánh, chi phí, cấp tối đa) | `prisma/schema.prisma` (mới), `src/lib/civilization-technologies.ts` |
| Unique Buildings | Công trình đặc trưng mỗi nền văn minh | `src/lib/world-buildings.ts` (thêm loại), `BuildingFactory.tsx` (thêm model) |
| Civilization Progression | 5 cấp (Bộ lạc → Đế quốc thịnh vượng) | `src/lib/civilization-progression.ts` (mới) |
| Civilization Switching | Cơ chế đổi nền văn minh | `src/app/api/world/civilization/route.ts` (mới) |
| UI Civilization | 7 màn hình: Selection, Overview, Technology Tree, Progress, Unique Buildings, Bonuses, Change | `src/app/civilization/` hoặc tab trong `WorldPageClient3D.tsx` |

### 2.3. NEEDS VERIFICATION (chưa đọc đầy đủ source để xác nhận)

| Mục | Lý do cần xác minh |
|---|---|
| `WorldBuildingReward` | Hàm `worldBuildingCompletionReward` tồn tại trong `world-progression.ts`, nhưng bảng `WorldBuildingReward` trong schema cần xác nhận đã được migrate hay chưa. |
| `world-exploration.ts` | File tồn tại và đã đọc, nhưng bảng `WorldExploration` trong schema cần xác nhận. |
| `processScheduledWorldJobs` | Đã đọc phần khai báo, nhưng cần đọc full implementation để xác nhận behavior chính xác. |
| Số lượng plots thực tế | `worldCastleSlotCount()` trả về `WORLD_PLOT_LIMIT`, nhưng cần xác nhận xem có giới hạn gameplay nào khác không. |
| March slot | Không có field `marchSlots` trong `WorldBase` schema. Cần xác minh hệ thống giới hạn march đang hoạt động bằng code nào. |

### 2.4. NOT EXISTING (đã kiểm tra và xác nhận chưa tồn tại)

| Thành phần | Ghi chú |
|---|---|
| Bảng Civilization | Không có trong `prisma/schema.prisma`. |
| Model PlayerCivilization | Không có trong `prisma/schema.prisma`. |
| Model CivilizationResearch | Không có trong `prisma/schema.prisma`. |
| API `/api/world/civilization` | Không có trong `src/app/api/world/`. |
| Tab Civilization trong `WorldPageClient3D` | Không có trong `activeTab`. |
| Unique Building trong `WORLD_BUILDING_TYPES` | Không có, chỉ 16 loại building hiện có. |

---

## 3. Six Civilizations — Final Identity

Sáu mã hệ thống đã chốt: `rome`, `china`, `egypt`, `greece`, `persia`, `viking`.

| Mã | Tên hiển thị | Cảm hứng | Phong cách kiến trúc | Bản sắc gameplay | Nhóm người chơi phù hợp |
|---|---|---|---|---|---|
| `rome` | La Mã | Đế chế La Mã | Đá cát, cột lát, mái ngói đỏ, cổng kim cương | Kiến trúc bền vững, bộ binh uy thế, xây dựng nhanh | Người chơi phòng thủ, xây lâu dài, PvP thành trì |
| `china` | Trung Hoa | Đế quốc Trung Hoa | Gỗ đen, mái cong ngọc ngà, lantern, tường xám, cổng tam môn | Nông nghiệp thịnh vượng, sức chứa thương binh cao | Farm tài nguyên, phát triển dân số, hỗ trợ liên minh |
| `egypt` | Ai Cập | Đế chế Ai Cập | Obelisk,-piramit, cột papyrus, vàng son đồng | Thu thập tài nguyên hiếm, EXP PvP cao | Khám phá bản đồ, chiếm node, PvE rogue camp |
| `greece` | Hy Lạp | Nền Hy Lạp cổ đại | Marble trắng, cột Ionic, mái xanh-da-trời, phoenix | Nghiên cứu tiên tiến, tầm trinh sát xa | Nghiên cứu công nghệ, điều khiển World Map |
| `persia` | Ba Tư | Đế chế Ba Tư | Cung điện xanh biếc, hành lang cao, thổ cẩm, voi chiến | Sức chứa march lớn, bonus alianza | Chiến tranh liên minh, kiểm soát lãnh thổ, PvP lớn |
| `viking` | Viking | Xã hội Viking | Nhà mái cỏ, tàu chiến, rune, sấm sét | Tốc độ di chuyển march nhanh, tấn công bất ngờ | Xâm lược node, đánh nhanh, PvP guerrila |

### 3.1. Chi tiết từng nền văn minh

#### 3.1.1. `rome` — La Mã
- **Phong cách:** Đá cát, cột lát, mái ngói đỏ, cổng kim cương.
- **Nội tại:** Giảm 10% thời gian xây dựng công trình; tăng 5% lực tấn công bộ binh.
- **Kinh tế:** Chi phí xây dựng gỗ/đá thấp hơn nhẹ (−5%).
- **Quân sự:** Bộ binh có hệ số tấn công +5%.
- **Công nghệ:** Nhánh Xây dựng phát triển nhanh nhất.
- **Điểm yếu:** Kỹ thuật sản xuất chậm hơn (chi phí nghiên cứu `PRODUCTION_EFFICIENCY` +10%).
- **Công trình đặc trưng:** `Công xưởng Legion` — tăng sức chứa march.

#### 3.1.2. `china` — Trung Hoa
- **Phong cách:** Gỗ đen, mái cong ngọc ngà, lantern, tường xám, cổng tam môn.
- **Nội tại:** Tăng 15% sản xuất lương thực; tăng 10% sức chứa thương binh (hospital).
- **Kinh tế:** Lương thực dồi dào, đầu tư nông nghiệp sớm mạnh.
- **Quân sự:** Không có ưu thế tấn công trực tiếp, nhưng hospital capacity cao giúp duy trì quân lực.
- **Công nghệ:** Nhánh Kinh tế + Văn hóa chi phí nghiên cứu thấp nhất.
- **Điểm yếu:** Sản xuất gỗ/đá kém hơn trung bình (−5%).
- **Công trình đặc trưng:** `Nông trại Thiên hạ` — sản xuất lương thực bổ sung.

#### 3.1.3. `egypt` — Ai Cập
- **Phong cách:** Obelisk,-piramit, cột papyrus, vàng son đồng.
- **Nội tại:** Tăng 20% thu hoạch từ Resource Node; tăng 10% EXP từ PvP.
- **Kinh tế:** Tài nguyên hiếm (rare) dễ thu hoạch hơn.
- **Quân sự:** Không có ưu thế quân đội trực tiếp.
- **Công nghệ:** Nhánh Khám phá (Fog of War) mở sớm.
- **Điểm yếu:** Huấn luyện quân đội chậm hơn (−10% tốc độ).
- **Công trình đặc trưng:** `Obelisk Tri thức` — giảm thời gian nghiên cứu khu vực.

#### 3.1.4. `greece` — Hy Lạp
- **Phong cách:** Marble trắng, cột Ionic, mái xanh-da-trời, phoenix.
- **Nội tại:** Tăng 15% tốc độ nghiên cứu; tăng 10% tầm nhìn trinh sát.
- **Kinh tế:** Năng lực nghiên cứu tiên đoán, tiết kiệm chi phí công nghệ.
- **Quân sự:** Cung thủ có covariance tốt, marách di chuyển nhanh trên World Map.
- **Công nghệ:** Nhánh Văn hóa + Công nghệ hàng đầu.
- **Điểm yếu:** Sức chứa kho hàng thấp hơn (−5%).
- **Công trình đặc trưng:** `Phòng thí nghiệm Cống hiến` — giảm chi phí nghiên cứu.

#### 3.1.5. `persia` — Ba Tư
- **Phong cách:** Cung điện xanh biếc, hành lang cao, thổ cẩm, voi chiến.
- **Nội tại:** Tăng 15% sức chứa quân đội march; tăng 10% thu nhận từ alianza.
- **Kinh tế:** Thu thuế alianza tốt, giao dịch nội bộ ưu đãi.
- **Quân sự:** Kỵ binh nặng, sức mạnh marche cao.
- **Công nghệ:** Nhánh Quân sự + Liên minh mạnh.
- **Điểm yếu:** Chi phí xây dựng công trình cao hơn (+10%).
- **Công trình đặc trưng:** `Đại sứ Liên minh` — bonus trợ thể alianza.

#### 3.1.6. `viking` — Viking
- **Phong cách:** Nhà mái cỏ, tàu chiến, rune, sấm sét.
- **Nội tại:** Tăng 20% tốc độ di chuyển march trên World Map; tăng 10% đánh thức rogue camp.
- **Kinh tế:** Lấy tài nguyên từ thú và khai thác node nhanh hơn.
- **Quân sự:** Tấn công bất ngờ, tử vong ít hơn khi march quay về.
- **Công nghệ:** Nhánh Khám phá + Quân sự phòng tuyến.
- **Điểm yếu:** Sức phòng thủ thành trì thấp, tầm visión trung bình.
- **Công trình đặc trưng:** `Tàu Xâm lược` — march rogue camp hoàn thành nhanh hơn.

---

## 4. Civilization Bonus System

Mỗi bonus có 9 thành phần: chủ sở hữu, chỉ số tác động, giá trị, công thức, đơn vị, hệ thống chịu ảnh hưởng, quy tắc cộng dồn, giới hạn, ví dụ.

| Tên chỉ số | Chủ sở hữu | Giá trị (mẫu) | Công thức | Đơn vị | Hệ thống chịu ảnh hưởng | Quy tắc cộng dồn | Giới hạn | Ví dụ trước/sau |
|---|---|---|---|---|---|---|---|---|
| `buildTimeMultiplier` | `rome` | 0.90 | `thời gian thực = thời gian cơ bản × buildTimeMultiplier` | hệ số thời gian | `worldBuildingUpgradeSeconds`, `worldCastleUpgradeSeconds` | Nhân với research/building bonus | ≥ 0.50 (giảm tối đa 50%) | Xây công trình 100s → 90s |
| `buildCostMultiplier` | `rome` | 0.95 | `chi phí thực = chi phí cơ bản × buildCostMultiplier` | hệ số chi phí | `worldBuildCostForCount`, `worldBuildingUpgradeCost` | Nhân với research/building bonus | ≥ 0.70 | Xây LUMBER_MILL 100 gỗ → 95 gỗ |
| `woodProductionMultiplier` | `china` | Không áp dụng | — | — | — | — | — | Xem ghi chú dưới |
| `foodProductionMultiplier` | `china` | 1.15 | `sản lượng thực = sản lượng cơ bản × foodProductionMultiplier` | hệ số sản lượng | `calculateWorldProgress` (foodRate) | Nhân với `PRODUCTION_EFFICIENCY` | ≤ 2.00 | Nông trại 20 lương thực/giờ → 23 |
| `hospitalCapacityMultiplier` | `china` | 1.10 | `sức chứa thực = sức chứa cơ bản × hospitalCapacityMultiplier` | hệ số sức chứa | `worldHospitalCapacity` | Cộng dồn với `FIELD_MEDICINE` | ≤ 2.00 | Hospital Lv1 150 → 165 |
| `resourceNodeYieldMultiplier` | `egypt` | 1.20 | `số tiền thu hoạch = số tiền cơ bản × resourceNodeYieldMultiplier` | hệ số thu hoạch | `collectResourceNode` | Không cộng dồn với research | ≤ 1.50 | Node cho 100 gỗ → 120 gỗ |
| `researchSpeedMultiplier` | `greece` | 1.15 | `thời gian nghiên cứu = thời gian cơ bản / researchSpeedMultiplier` | hệ số tốc độ | `startWorldResearch` | Nhân với `RESEARCH_SPEED` | ≥ 0.50 (giảm thời gian tối đa 50%) | Nghiên cứu 100s → 87s |
| `scoutRangeMultiplier` | `greece` | 1.10 | `tầm nhìn thực = tầm nhìn cơ bản × scoutRangeMultiplier` | hệ số tầm nhìn | `worldViewRadiusMeters` | Không cộng dồn với watchtower | ≤ 1.50 | Base 44 km → 48.4 km |
| `marchCapacityMultiplier` | `persia` | NEEDS VERIFICATION | — | — | — | — | — | Xem ghi chú dưới |
| `marchSpeedMultiplier` | `viking` | 1.20 | `thời gian di chuyển = thời gian cơ bản / marchSpeedMultiplier` | hệ số tốc độ | `worldMapTravelMilliseconds` | Không cộng dồn với tech | ≥ 0.50 | Di chuyển 600s → 500s |
| `infantryPowerMultiplier` | `rome` | 1.05 | `sức tấn công bộ binh = sức cơ bản × infantryPowerMultiplier` | hệ số sức mạnh | `calculateCounterPower` | Nhân với `MILITARY_TIER` | ≤ 1.50 | Infanterie 10 damage → 10.5 |

### 4.1. Phân biệt các hệ số

| Hệ số | Ý nghĩa | Công thức | Ví dụ |
|---|---|---|---|
| `timeMultiplier` | Nhân trực tiếp vào thời gian | `thời gian = cơ bản × timeMultiplier` | Build time 0.90 = còn 90% thời gian |
| `speedMultiplier` | Chia thời gian cho hệ số | `thời gian = cơ bản / speedMultiplier` | Research speed 1.15 = 100s/1.15 = 87s |
| `costMultiplier` | Nhân vào chi phí | `chi phí = cơ bản × costMultiplier` | Build cost 0.95 = 100 gỗ → 95 gỗ |
| `productionMultiplier` | Nhân vào sản lượng | `sản lượng = cơ bản × productionMultiplier` | Food production 1.15 = 20 → 23/giờ |
| `capacityMultiplier` | Nhân vào sức chứa | `sức chứa = cơ bản × capacityMultiplier` | Hospital 1.10 = 150 → 165 |

### 4.2. Quy tắc cộng dồn thống nhất

- Mỗi chỉ số chỉ nhận **tối đa 1 hệ số từ nền văn minh** + **1 hệ số từ research** + **1 hệ số từ công trình**. Không có bonus tính theo cấp không giới hạn.
- `buildTimeMultiplier` và `researchSpeedMultiplier` cùng ảnh hưởng thời gian nhưng áp vào các hệ thống khác nhau (xây dựng vs nghiên cứu), không bị lồng ghép vô hạn.
- Tổng giảm thời gian xây dựng không được vượt quá 50% (`buildTimeMultiplier ≥ 0.50`).
- Không có bonus A2Coin. Không mua bonus bằng A2Coin.
- Client không bao giờ gửi hoặc chỉnh sửa hệ số. Tất cả tính toán phía server.

### 4.3. Ghi chú cần xác minh

| Mục | Lý do NEEDS VERIFICATION |
|---|---|
| `woodProductionMultiplier` (China) | V2 ban đầu ghi China tăng sản xuất gỗ, nhưng bonus nội tại của China là tăng lương thực. Cần xác định China tăng gỗ, thức ăn hay cả hai. Hiện chỉ xác nhận `foodProductionMultiplier` = 1.15. |
| `marchCapacityMultiplier` (Persia) | Schema `WorldBase` không có field `marchSlots` hoặc `marchCapacity`. Cần xác minh hệ thống giới hạn march đang hoạt động bằng code nào trước khi áp dụng. |

---

## 5. Technology Tree

5 nhánh: Kinh tế, Quân sự, Xây dựng, Khám phá, Văn hóa.

Mỗi công nghệ có:
- `techKey` (ví dụ: `CIV_ECON_WOOD_1`)
- `branch` (KINH_TE / QUAN_SU / XAY_DUNG / KHAM_PHA / VAN_HOA)
- `maxLevel`
- `cost` (Wood, Iron, Stone, Food)
- `durationSeconds`
- `prerequisites` (công nghệ trước, cấp building, cấp castle)
- `effect` (hệ số áp dụng, tham chiếu bảng bonus ở §4)

### 5.1. WorldResearch hiện có (EXISTING)

File `src/lib/world-research.ts` xác định đúng **4 khóa**, không phải 5:

| Khóa | Tên | Mức tối đa | Hiệu ứng chính |
|---|---|---|---|
| `MILITARY_TIER` | Cấp quân đội | 3 | Tăng 25% chiến lực/cấp cho toàn quân |
| `PRODUCTION_EFFICIENCY` | Kỹ thuật sản xuất | 5 | Tăng 10% sản lượng công trình kinh tế/cấp |
| `RESEARCH_SPEED` | Phương pháp nghiên cứu | 5 | Giảm 10% thời gian nghiên cứu/cấp |
| `FIELD_MEDICINE` | Y học quân sự | 5 | Giảm 10% thời gian điều trị, +50 sức chứa thương binh/cấp |

---

## 6. Research Queue Architecture

### 6.1. Hạn chế của WorldResearch hiện có (EXISTING)

- `WorldBase.activeResearchKey`, `activeResearchLevel`, `researchCompletesAt` — chỉ lưu **một** nghiên cứu đang hoạt động tại một thời điểm.
- `startWorldResearch()` ném lỗi `"Một nghiên cứu khác đang được tiến hành"` nếu `activeResearchKey` không null.
- `processWorldResearch()` trong cron xử lý hoàn thành research dựa trên `researchCompletesAt <= now`.
- `advanceWorld()` tính toán production offline, không xử lý research completion.

### 6.2. Hai phương án

| Tiêu chí | A. Dùng chung `WorldResearch` | B. Tạo `CivilizationResearch` riêng |
|---|---|---|
| Khả năng tái sử dụng code | Tái dùng `startWorldResearch`, `advanceWorld`, `processWorldResearch` | Phải viết lại hoặc adapt các hàm trên |
| Database changes | Thêm cột/prefix vào `WorldResearch` hoặc dùng chung bảng | Tạo bảng mới `CivilizationResearch`, `CivilizationTechnology` |
| Số hàng đợi | **1 hàng đợi chung** | Có thể là 1 hàng đợi riêng hoặc chung |
| Nghiên cứu đồng thời | Không (1 active research) | Có thể, nhưng không được tự giả định |
| Offline progression | Tái dùng `activeResearchKey/Level/completesAt` + `advanceWorld()` | Phải tích hợp vào `advanceWorld()` hoặc viết sweep riêng |
| Cron jobs | Tái dùng `processWorldResearch` | Phải thêm sweep mới hoặc mở rộng sweep hiện có |
| Transaction & locking | Tái dùng optimistic locking `version` trên `WorldBase` | Cần transaction riêng hoặc mở rộng transaction hiện có |
| Độ phức tạp bảo trì | Thấp | Trung bình |

### 6.3. Phương án khuyến nghị

**Khuyến nghị: Phương án B (tạo `CivilizationResearch` riêng)** nhưng **không cho phép nghiên cứu đồng thời hai công nghệ** trên một nền văn minh.

**Quy tắc hàng đợi chung:**
- Khi `WorldResearch` đang chạy (`activeResearchKey` không null), `CivilizationResearch` **không được bắt đầu**.
- Khi `CivilizationResearch` đang chạy, `WorldResearch` **không được bắt đầu**.
- Dữ liệu đại diện cho active research: `activeResearchKey` + `activeResearchLevel` + `researchCompletesAt` trên `WorldBase`. Nếu thêm `CivilizationResearch`, cần thêm field tương ứng hoặc dùng bảng riêng với `activeCivilizationResearchKey`.
- `advanceWorld()` xử lý hoàn thành cả hai loại: kiểm tra `completesAt <= now` và cập nhật level tương ứng.
- Cron `processScheduledWorldJobs()` gọi `processWorldResearch()` và có thể gọi thêm `processCivilizationResearch()` nếu dùng bảng riêng.
- Không làm hỏng nghiên cứu hiện tại: `CivilizationResearch` chỉ ảnh hưởng người dùng đã chọn nền văn minh, người chơi cũ không có `civilizationId` sẽ không bị ảnh hưởng.

**Lý do:** Công nghệ nền văn minh có vòng đời, quy tắc mở khóa và milestone khác hẳn với `WorldResearch` hiện có. Làm trộn lẫn sẽ làm tăng độ phức tạp bảo trì. Tách riêng giúp dễ dàng điều chỉnh bonus nền văn minh mà không ảnh hưởng hệ thống research hiện có đang ổn định.

**Rủi ro:** Cần thêm bảng database mới. Cần sửa `advanceWorld()` để công nhận hoàn thành `CivilizationResearch`.

---

## 7. Unique Buildings & Grid Placement

### 7.1. Hệ thống placement hiện có (EXISTING)

- `WorldBuilding.plotIndex` — vị trí trên grid.
- `WORLD_PLOT_LIMIT = 10_000` — giới hạn kỹ thuật.
- `worldPlotPosition(index)` — tính toán vị trí render từ plot index.
- `WORLD_FORTIFICATION_PLOT_INDEXES = [9000, 9001, 9002, 9003, 9004]` — cổng thành và 4 tháp canh.
- `isFortificationBuildingType(type)` — chỉ `GATEHOUSE` và `WATCHTOWER` được đặt trên fortification slots.
- `BuildingFactory.tsx` — `WorldBuildingModel` maps `WorldBuildingType` → model generator.

### 7.2. Quy tắc cho Unique Building (PROPOSED)

- Unique Building là loại `buildingType` mới trong `WORLD_BUILDING_TYPES`.
- Footprint: **1 plot** (tương thích với hệ thống hiện có, không tạo hệ thống placement mới).
- Plot hợp lệ: Các plot thường (không dùng fortification slots 9000–9004 trừ khi chủ dự án duyệt).
- Điều kiện mở khóa: Nền văn minh đã chọn + Civilization Progression đạt cấp yêu cầu + công nghệ tiên quyết.
- Khi đổi nền: Công trình đặc trưng của nền cũ bị **vô hiệu hóa** (không thể nâng cấp, không nhận bonus) nhưng **không bị xóa**. Khi đổi lại nền cũ, được kích hoạt lại.

| Tên | Nền sở hữu | Footprint | Điều kiện mở khóa | Chi phí | Thời gian | Hiệu ứng Lv1 | Hiệu ứng nâng cấp | Level tối đa | Quy tắc đổi nền | Tương thích Grid |
|---|---|---|---|---|---|---|---|---|---|---|
| `Công xưởng Legion` | `rome` | 1 plot | Cấp 3 Vương quốc, công nghệ Xây dựng Lv2 | Gỗ/đá/sắt/thức ăn | Theo `worldBuildingUpgradeSeconds` | +10% sức chứa march | +5% sức chứa march/cấp | 20 | Vô hiệu hóa khi đổi nền | 1 plot thường |
| `Nông trại Thiên hạ` | `china` | 1 plot | Cấp 3 Vương quốc, công nghệ Kinh tế Lv2 | Gỗ/đá/sắt/thức ăn | Theo `worldBuildingUpgradeSeconds` | +15% sản xuất lương thực | +5% sản xuất lương thực/cấp | 20 | Vô hiệu hóa khi đổi nền | 1 plot thường |
| `Obelisk Tri thức` | `egypt` | 1 plot | Cấp 3 Vương quốc, công nghệ Khám phá Lv2 | Gỗ/đá/sắt/thức ăn | Theo `worldBuildingUpgradeSeconds` | -10% thời gian nghiên cứu khu vực | -3% thời gian/cấp | 20 | Vô hiệu hóa khi đổi nền | 1 plot thường |
| `Phòng thí nghiệm Cống hiến` | `greece` | 1 plot | Cấp 3 Vương quốc, công nghệ Văn hóa Lv2 | Gỗ/đá/sắt/thức ăn | Theo `worldBuildingUpgradeSeconds` | -10% chi phí nghiên cứu | -3% chi phí/cấp | 20 | Vô hiệu hóa khi đổi nền | 1 plot thường |
| `Đại sứ Liên minh` | `persia` | 1 plot | Cấp 3 Vương quốc, công nghệ Quân sự Lv2 | Gỗ/đá/sắt/thức ăn | Theo `worldBuildingUpgradeSeconds` | +15% sức chứa march | +5% sức chứa march/cấp | 20 | Vô hiệu hóa khi đổi nền | 1 plot thường |
| `Tàu Xâm lược` | `viking` | 1 plot | Cấp 3 Vương quốc, công nghệ Khám phá Lv2 | Gỗ/đá/sắt/thức ăn | Theo `worldBuildingUpgradeSeconds` | -20% thời gian march rogue camp | -5% thời gian/cấp | 20 | Vô hiệu hóa khi đổi nền | 1 plot thường |

### 7.3. Phân biệt Unique Building vs Visual Variant

- **Unique Building:** Loại `buildingType` mới, có gameplay effect riêng, chỉ sở hữu bởi một nền văn minh.
- **Visual Variant:** Cùng loại building (ví dụ: `LUMBER_MILL`) nhưng model/material khác theo `civilizationId`. Không thay đổi gameplay, chỉ thay đổi hiển thị trong `BuildingFactory.tsx` và `CastleSystem.tsx`.

**Ưu tiên:** Triển khai Visual Variant trước (dễ hơn, không thay đổi schema building type). Unique Building thực sự chỉ thêm sau khi chủ dự án duyệt.

---

## 8. Civilization Progression

### 8.1. 5 cấp độ phát triển

| Cấp | Tên gọi | Điều kiện đạt cấp (đề xuất) | Phần thưởng (đề xuất) | Nội dung mới mở khóa |
|---|---|---|---|---|
| 1 | Bộ lạc | Tạo căn cứ lần đầu, chọn nền văn minh | Chọn nền văn minh, khởi động | Bonus nội tại, công nghệ Lv1 |
| 2 | Thành bang | Castle Lv3, 5 công trình kinh tế Lv2 | Mở nhánh Xây dựng | Công nghệ Lv2, biến thể hình ảnh |
| 3 | Vương quốc | Castle Lv6, Wall Lv3 | Mở công trình đặc trưng | Unique Building, công nghệ Lv3 |
| 4 | Đế chế | Castle Lv10, Wall Lv6 | NEEDS VERIFICATION (march slot) | Unique Unit Skin, công nghệ Lv4 |
| 5 | Đế quốc thịnh vượng | Castle Lv15, Wall Lv10, tất cả công nghệ nền văn minh Lv max | Hiệu ứng 3D đặc biệt, badge hiển thị | Tất cả nội dung nền văn minh |

### 8.2. Phân loại độ xác minh

| Điều kiện | Trạng thái | Ghi chú |
|---|---|---|
| Castle Lv3, Lv6, Lv10, Lv15 | NEEDS VERIFICATION | `castleLevel` có trong schema, nhưng giới hạn cấp tối đa và yêu cầu tường/kinh tế cần xem lại `worldCastleRequirements` |
| Wall Lv3, Lv6, Lv10 | NEEDS VERIFICATION | `wallLevel` có trong schema, nhưng chưa đọc full source để xác nhận |
| 5 công trình kinh tế Lv2 | NEEDS VERIFICATION | Cần kiểm tra `WorldBuilding` count và level |
| +1 march slot (cấp 4) | NEEDS VERIFICATION | Không có field `marchSlots` trong schema hiện có |
| Hiệu ứng 3D đặc biệt (cấp 5) | PROPOSED | Chưa có trong codebase |

### 8.3. Phân biệt cấp Nền văn minh vs Main Castle

| Đặc điểm | Cấp Nền văn minh | Cấp Main Castle (`castleLevel`) |
|---|---|---|
| Định nghĩa | Tiến trình văn minh tổng thể | Cấp vật lý của Main Keep |
| Gắn với | `PlayerCivilization.civilizationLevel` (PROPOSED) | `WorldBase.castleLevel` (EXISTING) |
| Điều kiện nâng cấp | Cumulative: castle + tech + buildings + milestones | Chi phí gỗ/đá + thời gian + yêu cầu tường/kinh tế |
| Ảnh hưởng | Mở khóa bonus, công nghệ, công trình đặc trưng | Mở khóa loại công trình, số plot, sức phòng thủ |
| Liên quan | Nền văn minh cấp N có thể yêu cầu Castle Lv ≥ M | Castle có thể nâng độc lập nền văn minh |

---

## 9. Civilization Switching

### 9.1. Quy tắc rõ ràng (đề xuất, cần chủ dự án duyệt)

| Mục | Quy định |
|---|---|
| Thời điểm được đổi | Sau khi đạt Nền văn minh cấp 2 (Thành bang) trở lên; không có march/construction/research đang hoạt động |
| Lần đổi đầu tiên | Miễn phí (khi người chơi chọn sai ban đầu) |
| Cooldown | 7 ngày giữa 2 lần đổi |
| Giới hạn số lần | Tối đa 3 lần trong suốt vòng đời tài khoản |
| Chi phí tài nguyên | Lần sau: tài nguyên game lớn (ví dụ: gỗ + đá + rare), **không dùng A2Coin** |
| Công nghệ cũ | **Phương án khuyến nghị: B** — được lưu lại nhưng chỉ kích hoạt khi quay lại nền cũ |
| Công trình đặc trưng cũ | Bị vô hiệu hóa (không thể nâng cấp, không nhận bonus), không bị xóa. Khi đổi lại nền cũ, được kích hoạt lại |
| Quân đội | Quân đã huấn luyện giữ nguyên; bonus quân sự của nền cũ bị bỏ, bonus nền mới áp dụng |
| Nhiệm vụ đang hoạt động | March/research/training/healing phải hoàn thành hoặc hủy trước khi đổi |

### 9.2. So sánh phương án công nghệ cũ

| Tiêu chí | A. Mất hoàn toàn | B. Lưu lại, chỉ kích hoạt khi quay lại (khuyến nghị) |
|---|---|---|
| Trải nghiệm người chơi | Mất công nghệ đã đầu tư, cảm thấy phạt nặng | Giữ công nghệ, khuyến quay lại nền cũ |
| Database | Xóa hoặc reset level `CivilizationResearch` | Giữ level, thêm field `activeCivilizationId` để kiểm soát kích hoạt |
| Khai thác bonus | Không khai thác được | Cần đảm bảo không thể kích hoạt công nghệ nền A khi đang chơi nền B |
| Khả năng triển khai | Đơn giản | Phải thêm logic kiểm soát kích hoạt |

**Khuyến nghị: Phương án B.** Người chơi không bị phạt nặng khi đổi nền, nhưng cũng không thể kích hoạt công nghệ nền cũ khi đang chơi nền mới. Điều này ngăn khai thác bonus theo tình huống.

### 9.3. Phân tích tình huống khai thác bonus

| Tình huống | Rủi ro | Biện pháp giảm thiểu |
|---|---|---|
| Đổi sang Trung Hoa để farm thức ăn, đổi sang La Mã để PvP | Khai thác bonus theo tình huống | Cooldown 7 ngày, chi phí tài nguyên cao, giới hạn 3 lần |
| Đổi nền liên tục để reset research cost | Lạm dụng giảm chi phí nghiên cứu | Công nghệ nền cũ không kích hoạt khi đổi nền |
| Dùng A2Coin để đổi nền không giới hạn | Pay-to-win | **Không dùng A2Coin** làm chi phí |

---

## 10. Technical Architecture

### 10.1. Model đề xuất (PROPOSED, chưa tạo migration)

| Model | Mục đích | Field cần thiết | Quan hệ | Unique constraint |
|---|---|---|---|---|
| `Civilization` | Định nghĩa nền văn minh | `slug`, `tên`, `mô tả`, `config bonus` | Master data | `slug` unique |
| `PlayerCivilization` | Nền văn minh của người chơi | `civilizationId`, `civilizationLevel`, `selectedAt`, `lastSwitchAt`, `switchCount` | 1-1 với `User` / `WorldBase` | `userId` unique |
| `CivilizationTechnology` | Định nghĩa công nghệ nền văn minh | `key`, `branch`, `maxLevel`, `cost formula` | Master data | `key` unique |
| `CivilizationResearch` | Tiến trình nghiên cứu | `baseId`, `techKey`, `level`, `startedAt`, `completesAt`, `completedAt` | 1-n với `WorldBase` | `(baseId, techKey)` unique |
| `CivilizationMilestone` | Cột mốc phát triển | `stageId`, `conditions`, `rewards` | Master data | `stageId` unique |
| `PlayerCivilizationProgress` | Tiến trình đạt cấp | `baseId`, `stageId`, `achievedAt` | Lịch sử | `(baseId, stageId)` unique |

### 10.2. Server-authoritative (bắt buộc)

- Tất cả bonus được tính toán trong các hàm server dựa trên `PlayerCivilization.civilizationId` từ DB.
- Client không bao giờ gửi hệ số bonus. Client chỉ gửi `civilizationId` khi chọn ban đầu, và `techKey` khi bắt đầu nghiên cứu.
- `startedAt`, `completesAt`, `completedAt` được server thiết lập.

### 10.3. Offline progression (không dùng setInterval)

- Tái sử dụng mô hình `advanceWorld` + `processScheduledWorldJobs`.
- Khi `CivilizationResearch.completesAt <= now`, cron job hoặc lần load snapshot tiếp theo công nhận hoàn thành.
- Không có `setInterval` phía server. Không có WebSocket server lâu dài trong Vercel.

### 10.4. Giao dịch tài nguyên an toàn

- `prisma.$transaction` để trừ tài nguyên và tạo bản ghi nghiên cứu.
- Optimistic locking (`version`) trên `WorldBase`.
- Unique constraint để tránh grant thưởng hai lần.

### 10.5. API cần thiết (PROPOSED)

| Endpoint | Phương thức | Mục đích |
|---|---|---|
| `/api/world/civilization/select` | POST | Chọn nền văn minh lần đầu |
| `/api/world/civilization/switch` | POST | Đổi nền văn minh |
| `/api/world/civilization/research` | POST | Bắt đầu nghiên cứu nền văn minh |
| `/api/world/civilization/progress` | GET | Xem tiến trình cấp độ |

---

## 11. 3D Visual Identity

### 11.1. Nguyên tắc tái sử dụng (EXISTING → PROPOSED)

- Tái sử dụng `BuildingFactory.tsx`, `CastleSystem.tsx`, `BuildingModels.ts` hiện có.
- Thay đổi model/material/config theo `civilizationId`, không tạo hệ thống xây dựng mới.
- Tất cả dùng procedural Three.js, không cần GLTF/GLB external.

### 11.2. Biến thể theo nền văn minh (PROPOSED)

| Thành phần | La Mã | Trung Hoa | Ai Cập | Hy Lạp | Ba Tư | Viking |
|---|---|---|---|---|---|---|
| Main Castle | Đá cát + cột lát | Gỗ đen + mái cong | Vàng son + obelisk | Marble trắng + cột Ionic | Xanh biếc + hành lang | Gỗ + mái cỏ |
| Lumber Mill | Xưởng đá | Xưởng gỗ pagoda | Xưởng cát | Xưởng marble | Xưởng Laplace | Xưởng gỗ thô |
| Farm | Ruộng ngũ cốc | Ruộng lúa | Ruộngalong Nile | Ruộng olive | Ruộng ngọc ngà | Ruộng casts |
| Tường thành | Đá cát crenellations | Tường xám ngói | Tường đất nén | Marble blocks | Gỗ cẩm thạch | Gỗ nhà rơm |
| Cổng thành | Cổng kim cương | Cổng tam môn | Obelisk cổng | Cổng cột | Cổng voi | Cổng gỗ chống grém |
| Hiệu ứng 3D | Bờm quân la | Lantern bay | Bụi cát | Ánh sáng olympus | Sương mù sam | Sấm sét |

### 11.3. Cách triển khai 3D (khái niệm)

- Thêm `civilizationId` vào dữ liệu render (đọc từ `PlayerCivilization` khi load snapshot).
- `WorldBuildingModel` nhận tham số `civilizationId`, chọn material palette và variant mesh dựa trên config.
- `CastleSystem` render `AnimatedFlag` với màu cờ của nền văn minh, và wall segment theo material nền.
- Không tạo model GLB mới trong giai đoạn này.

---

## 12. UI/UX

### 12.1. Các màn hình (PROPOSED)

| Màn hình | Mô tả | Bắt buộc |
|---|---|---|
| Civilization Selection | Chọn nền văn minh khi tạo căn cứ lần đầu. | Có |
| Civilization Overview | Tổng quan nền văn minh hiện tại: cấp độ, tiến trình, bonus, công trình đặc trưng. | Có |
| Technology Tree | Cây công nghệ 5 nhánh, chi phí, thời gian, hiệu ứng, nút bắt đầu nghiên cứu. | Có |
| Civilization Progress | Barra tiến trình 5 cấp, điều kiện đạt cấp, phần thưởng. | Có |
| Unique Buildings | Danh sách công trình đặc trưng, trạng thái mở khóa/nâng cấp. | Có |
| Civilization Bonuses | Danh sách bonus hệ số đang áp dụng. | Có |
| Civilization Change | Giao diện đổi nền văn minh, cooldown, chi phí, cảnh báo. | Có (nếu được hỗ trợ) |

### 12.2. Luồng thao tác mẫu

1. Người chơi mới tạo căn cứ → Civilization Selection → chọn nền → tạo `PlayerCivilization` → vào game.
2. Trong game, tab "Nền văn minh" → Civilization Overview → xem cấp độ và bonus.
3. Bấm "Công nghệ" → Technology Tree → chọn công nghệ → "Nghiên cứu" → server trả về `completesAt` → hiển thị timer.
4. Khi đạt đủ điều kiện → Civilization Progress hiển thị nút "Nâng cấp cấp độ nền văn minh".
5. (Nếu được phép) "Đổi nền văn minh" → Civilization Change → xác nhận cooldown/chi phí → thay đổi.

### 12.3. Thiết kế khía cạnh

- Phong cách medieval fantasy, đồng bộ với màu sắc hiện có của A2 Kingdom.
- Responsive: desktop và màn hình nhỏ (mobile).
- Hiển thị bonus bằng text rõ ràng (ví dụ: `+15% Lương thực`), không dùng chỉ số ẩn.
- Timer nghiên cứu/cấp độ dùng đồng hồ đếm ngược từ `completesAt` của server.

---

## 13. Balance & Test Cases

### 13.1. Nguyên tắc cân bằng

- Không bonus > ±20% ở bất kỳ chỉ số đơn lẻ nào.
- Mỗi chỉ số chỉ áp dụng tối đa 1 hệ số nền văn minh + 1 hệ số công nghệ + 1 hệ số công trình.
- Không khóa nội dung quan trọng sau nền văn minh: tất cả loại quân, loại công trình cơ bản đều mở cho tất cả nền.
- Không bonus A2Coin.
- Tổng giảm thời gian xây dựng không vượt quá 50%.

### 13.2. Test cases (tiêu chí nghiệm thu)

| Test | Input | Expected result | Điều kiện thất bại | Module liên quan |
|---|---|---|---|---|
| Chọn nền ban đầu | Chọn `rome` | Tạo `PlayerCivilization` chính xác | Duplicate PlayerCivilization | `PlayerCivilization` |
| Tài khoản cũ chưa có Civilization | Login với base cũ | `civilizationId` null → chọn nền lần truy cập tiếp | Lỗi khi load game | `PlayerCivilization` |
| Bonus server-authoritative | Client gửi hệ số bonus | Server bỏ qua, tính toán từ DB | Client thay đổi được bonus | `calculateWorldProgress` |
| Cộng dồn bonus | Rome + research building | Tổng giảm thời gian ≤ 50% | Giảm thời gian > 50% | `worldBuildingUpgradeSeconds` |
| Research offline | Offline > 48h | `completesAt` được احترام, cap 48h | Research hoàn thành sai thời gian | `advanceWorld` |
| Research queue dùng chung | WorldResearch đang chạy | CivilizationResearch không bắt đầu được | Hai research chạy đồng thời | `startWorldResearch` |
| Đổi nền | Cooldown 7 ngày | Chỉ đổi sau 7 ngày | Đổi trước cooldown | `CivilizationSwitching` |
| Giới hạn số lần đổi | Đổi 4 lần | Từ chối lần thứ 4 | Cho phép đổi vượt 3 lần | `switchCount` |
| Unique Building | La Mã xây `Công xưởng Legion` | Chỉ La Mã mới xây được | Nền khác xây được | `WorldBuilding` |
| Grid placement | Đặt Unique Building trên plot thường | Thành công | Đặt trên fortification slot | `WorldBuilding.plotIndex` |
| Race condition | Hai request cùng lúc | Transaction an toàn, không trừ hai lần | Trừ tài nguyên hai lần | `prisma.$transaction` |
| Cron và lazy progression | Research completesAt đã qua | Công nhận hoàn thành khi load snapshot | Research không hoàn thành | `processScheduledWorldJobs` |
| Không mất tài nguyên khi transaction thất bại | Transaction rollback | Tài nguyên không bị trừ | Tài nguyên bị trừ nhưng không có research | `prisma.$transaction` |
| Không ảnh hưởng Auth/A2Coin | Chạy Civilization API | Auth và A2Coin không thay đổi | A2Coin bị thay đổi | `auth.ts`, `User.a2Coins` |
| Không ảnh hưởng dữ liệu cũ | Base cũ không có Civilization | Vẫn hoạt động bình thường | Lỗi khi load base cũ | `WorldBase` |

---

## 14. Risks & Open Questions

### 14.1. Risks

| Risk | Mức độ | Mitigation |
|---|---|---|
| Schema migration ảnh hưởng dữ liệu cũ | Cao | Chỉ dùng thay đổi additive (default null), không xóa cột. Có rollback plan. |
| Một nền văn minh quá mạnh | Trung bình | Giới hạn bonus ≤ 20%, config điều chỉnh nhanh, test A/B |
| Đổi nền khai thác bonus | Trung bình | Cooldown 7 ngày, chi phí tài nguyên, giới hạn 3 lần |
| Offline research không đồng bộ | Thấp | Dùng cùng mô hình `advanceWorld` đã kiểm thử |
| 3D biến thể làm chậm GPU tích hợp | Thấp | Dùng procedural Three.js, không GLB lớn, matériel đơn giản |

### 14.2. Open Questions (cần chủ dự án quyết định)

1. **Schema:** Dùng bảng mới (`Civilization`, `PlayerCivilization`, `CivilizationResearch`) hay mở rộng `WorldResearch` hiện có với prefix `CIV_`?
2. **Chi phí đổi nền:** Miễn phí lần đầu, sau đó dùng tài nguyên game (gỗ/đá/rare) hay A2Coin? Khuyên dùng **không dùng A2Coin**.
3. **Research queue:** Có chia sẻ `activeResearchKey` với `WorldResearch` hiện có (một queue chung) hay có queue riêng?
4. **Vùng contenido:** Các công nghệ nền văn minh có ảnh hưởng PvP combat power hay chỉ kinh tế/xây dựng?
5. **Tên gọi:** Tên nền văn minh giả tưởng có thể bị nhạy cảm văn hóa; cần review lại trước khi triển khai.

---

## 15. Implementation Roadmap

| Phase | Mục tiêu | Dependency |
|---|---|---|
| Phase 0 — Codebase Audit | HOÀN TẤT (đã xác minh source code) | — |
| Phase 1 — Game Design | HOÀN TẤT (trong V2.1) | — |
| Phase 2 — Technical Architecture | Thiết kế schema chi tiết | Phase 1 |
| Phase 3 — UI/UX | Phát triển 7 màn hình | Phase 2 |
| Phase 4 — Implementation | Chia thành sub-phase độc lập | Phase 3 |

### 4.1 — 4.8 (sub-phase)
- 4.1: Schema + master data
- 4.2: PlayerCivilization + chọn nền ban đầu
- 4.3: CivilizationResearch + nghiên cứu offline
- 4.4: Civilization Progression (5 cấp)
- 4.5: Unique buildings + biến thể 3D
- 4.6: Civilization switching
- 4.7: UI/UX 7 màn hình
- 4.8: Balance config + test cases

---

## 16. Decision Log — các quyết định cần chủ dự án phê duyệt

| Quyết định | Tùy chọn | Khuyến nghị | Trạng thái |
|---|---|---|---|
| Schema Civilization | Bảng mới vs mở rộng `WorldResearch` | Bảng mới | PENDING APPROVAL |
| Chi phí đổi nền | Tài nguyên game vs A2Coin | Tài nguyên game (không A2Coin) | PENDING APPROVAL |
| Research queue | Chung với `WorldResearch` vs riêng | Riêng | PENDING APPROVAL |
| Công nghệ khi đổi nền | Mất hoàn toàn vs lưu lại không kích hoạt | Lưu lại không kích hoạt | PENDING APPROVAL |
| Unique Building | Loại building mới vs Visual Variant | Visual Variant trước | PENDING APPROVAL |
| Castle Lv15, march slot | Có vs không | NEEDS VERIFICATION | PENDING APPROVAL |

---

## Kết luận

Bản V2.1 đã:
- Xác minh trực tiếp source code trước khi đưa ra kết luận.
- Sửa lỗi V2: `WORLD_RESEARCH_KEYS` có 4 khóa (không phải 5), không có Unique Building trong `WORLD_BUILDING_TYPES`, không có tab Civilization trong `WorldPageClient3D`.
- Chuẩn hóa 6 nền văn minh, bảng bonus có công thức và giới hạn rõ ràng.
- Phân biệt chính xác EXISTING, PROPOSED, NEEDS VERIFICATION, NOT EXISTING.
- Không triển khai code, không tạo migration, không thay đổi database.

Bản V2.1 **đủ điều kiện chuyển sang Phase 2** (thiết kế schema chi tiết), nhưng các quyết định trong `Decision Log` vẫn cần chủ dự án phê duyệt trước khi triển khai.