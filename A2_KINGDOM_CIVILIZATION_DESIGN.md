# A2 KINGDOM — HỆ THỐNG NỀN VĂN MINH (CIVILIZATION SYSTEM DESIGN)

> **Trạng thái:** Chỉ nghiên cứu và lập kế hoạch (Phase 0–3). Không sửa code, không tạo migration, không triển khai.
> **Mục tiêu:** Mở rộng game A2 Kingdom hiện có, không build game riêng. Không chạm auth, A2Coin, không xóa dữ liệu người chơi.

---

## 1. Executive Summary

Thiết kế hệ thống **Nền văn minh (Civilization)** cho A2 Kingdom — một lớp mở rộng game chiến thuật MMO/RTS hiện có, lấy cảm hứng từ Rise of Kingdoms nhưng gộp vào bối cảnh giả tưởng của A2 Kingdom.

Hệ thống gồm hai cốt lõi:
- **A. Chọn nền văn minh ban đầu** — khi tạo căn cứ (WorldBase) lần đầu, người chơi chọn 1 trong 5–8 nền văn minh. Mỗi nền có phong cách kiến trúc, bonus nội tại, ưu thế kinh tế/quân sự, công nghệ nổi bật và điểm yếu rõ ràng.
- **B. Phát triển nền văn minh** — cây công nghệ đa nhánh (Kinh tế, Quân sự, Xây dựng, Khám phá, Văn hóa), cấp độ nền văn minh (Bộ lạc → Đế hội hưng thịnh), và công trình đặc trưng.

**Không phá vỡ hệ thống hiện có:** Tái sử dụng `WorldBase`, `WorldBuilding`, `WorldResearch`, `WorldBuildingReward`, cron job + timestamp lazy processing, Supabase broadcast hints, và model procedural Three.js hiện có. Tất cả bonus được tính toán và xác thực phía server.

**Ràng buộc quan trọng:** Không tạo migration/schema trước khi trình bày kế hoạch. Báo cáo này chỉ là khung thiết kế; việc áp dụng schema phải được đánh giá riêng ở Phase 2.

---

## 2. Audit hệ thống hiện tại

Dưới đây là kết quả khám phá codebase thực tế (dựa trên đọc code, không giả định).

### 2.1. Kiến trúc và công nghệ (Existing)

| Thành phần | Chi tiết | Trạng thái |
|---|---|---|
| Framework | Next.js 16.4.3 App Router, TypeScript, Tailwind CSS | Existing |
| Database | Prisma + SQLite (dev), PostgreSQL (prod via `schema.postgresql.prisma`), migration versioned | Existing |
| Auth | `src/lib/auth.ts` — HMAC session cookie `oj_session`, Role STUDENT/TEACHER/ADMIN, `sessionVersion` | Existing (không chạm) |
| Tiền tệ | `User.a2Coins`, `PointTransaction` (currency A2_COIN / ATTENDANCE_POINT) | Existing (không đổi định nghĩa) |
| 3D | React Three Fiber + Drei, procedural box/cylinder/cone geometry (không có GLB/GLB external nào), `src/components/world3d/**` | Existing |
| Deployment | Vercel, `build:vercel` chạy `db:generate:postgres` + `db:migrate:deploy` + build | Existing |

### 2.2. World game system (Existing)

| Module | File | Vai trò |
|---|---|---|
| World state (chính) | `src/lib/world.ts` (~4.3k lines) | `advanceWorld()` lazy offline progression, `processScheduledWorldJobs()` cron sweeps, `performWorldAction`/`performWorldBuildingAction` server-authoritative actions |
| Building definitions | `src/lib/world-buildings.ts` | 16 building types (BARRACKS, LUMBER_MILL, FARM, …), plot indexes, fortification slots (9000–9004) |
| Research definitions | `src/lib/world-research.ts` | 5 keys: MILITARY_TIER, PRODUCTION_EFFICIENCY, RESEARCH_SPEED, FIELD_MEDICINE (+ nào đó) |
| Progression config | `src/lib/world-progression.ts` | Castle/wall/building cost/time/slot/reward/defence config |
| Exploration / Fog | `src/lib/world-exploration.ts` | 5 km region grid, `WorldExploration`, scout missions |
| Redeem codes | `src/lib/world-redeem.ts` | SHA-256 hash, transactional redemption, A2Coin ledger |
| Map objects | `src/lib/world-map-objects.ts`, `world-generation.ts` | Resource nodes, rogue camps, procedural chunks |
| Realtime | `src/lib/world-realtime-server.ts`, `world-realtime.ts`, `world-merge.ts` | Supabase broadcast hints, 12s polling fallback, no server WebSocket |
| Cron | `src/app/api/cron/world/route.ts` | `processScheduledWorldJobs` + `settleWorldAllianceWars`, CRON_SECRET guarded |

### 2.3. Database schema hiện có (Existing)

Các model liên quan nhất đến Civilization:

- **`User`** — `a2Coins`, `worldBase` (1-1), `worldAllianceMembership`, v.v.
- **`WorldBase`** — căn cứ người chơi: `wood/stone/iron/food/rare`, `castleLevel`, `factoryLevel`, `warehouseLevel`, `wallLevel`, `infantry/archers/cavalry`, `activeResearchKey/Level/completesAt`, `training*`, `healing*`, `lastSimulatedAt`, `version`, `coordinateX/Z`, `pvpShieldUntil`.
- **`WorldBuilding`** — `baseId`, `plotIndex`, `buildingType` (16 loại), `level`, `pendingLevel`, `status`, `startedAt`, `completedAt`, `completesAt`. Unique `(baseId, plotIndex)`.
- **`WorldResearch`** — `baseId`, `researchKey`, `level`. Unique `(baseId, researchKey)`.
- **`WorldBuildingReward`** — ledger exactly-once `[buildingId, level]`, rewards granted by server in `advanceWorld`.
- **`WorldExploration`** — `[baseId, regionX, regionZ]` unique, Fog of War.
- **`WorldScoutMission`** — troop reservation, `completesAt`, rewards.
- **`WorldRedeemCode` / `WorldRedeemRedemption`** — gift codes, per-user limit, audit.

### 2.4. API routes hiện có (Existing)

- `GET /api/world` — full snapshot (`WorldSnapshot`).
- `POST /api/world/actions` — join/contribute/claim/upgrade/train/heal/dispatch/attackBase/scoutBase/scoutRegion.
- `POST /api/world/buildings` — UPGRADE_CASTLE, UPGRADE_WALL, BUILD, UPGRADE, DEMOLISH.
- `POST /api/world/research` — startWorldResearch.
- `POST /api/world/redeem` — redeem gift code.
- `GET /api/world/entities` — bounded entity reads with version guard.
- `GET /api/cron/world` — scheduled jobs (CRON_SECRET).

### 2.5. 3D rendering (Existing)

- `src/components/world3d/city/BuildingModels.ts` — procedural models: `createCastle`, `createWatchTower`, `createGate`, `createHouse`, `createFactory`, `createWarehouse`, `createBarracks`, `createArcheryRange`, `createStable`, `createSiegeWorkshop`, `createIronMine`, `createFarm`, `createResearchLab`, `createWallSegment`, `createScoutCamp`, `createHospital`. Tất cả dùng `THREE.MeshStandardMaterial`, tối ưu GPU tích hợp.
- `src/components/world3d/city/BuildingFactory.tsx` — `WorldBuildingModel` maps `WorldBuildingType` → model generator. **Không có GLTF/GLB loader nào.**
- `src/components/world3d/city/CastleSystem.tsx` — renders castle, walls, gate, 4 watchtower slots, 12 inner plots + spiral plots, building timers, training/research/scout/healing VFX.
- `src/components/world3d/city/CityBuildingPanel.tsx`, `WorldResearchPanel.tsx` — UI panels.

### 2.6. Điểm cần lưu ý (Needs Verification / Gap)

- **Chưa có** bất kỳ model dữ liệu về "nền văn minh" (civilization) trong schema.
- **Chưa có** cây công nghệ chuyên biệt cho nền văn minh (hiện `WorldResearch` chỉ có 5 khóa chung).
- **Chưa có** biến thể model 3D theo nền văn minh (tất cả procedural dùng cùng màu sắc STONE/ROOF_RED/WOOD).
- **Chưa có** công trình đặc trưng (unique building) theo nền văn minh.
- **Không có** migration nào liên quan đến Civilization trong `prisma/migrations/`.

---

## 3. Danh sách nền văn minh (Proposed)

Đề xuất **6 nền văn minh** (tầm trung giữa 5–8 yêu cầu), lấy cảm hứng lịch sử nhưng đặt trong thế giới giả tưởng A2 Kingdom. Mỗi nền có bonus nội tại rõ ràng, ưu thế và hạn chế, không làm bất kỳ nền nào trở thành "tối đa tuyệt đối".

| # | Tên (giả tưởng) | Cảm hứng | Mã hệ thống |
|---|---|---|---|
| 1 | **Thiên Long Đế Quốc** | La Mã | `rome` |
| 2 | **Trung Nguyên Thần Tổ** | Trung Hoa | `china` |
| 3 | **Nguyên Thần Đế Quốc** | Ai Cập | `egypt` |
| 4 | **Olympus Huyền Thoại** | Hy Lạp | `greece` |
| 5 | **Anterior Sam Hải** | Ba Tư | `persia` |
| 6 | **Nguyên Bản Sơn Hà** | Viking | `viking` |

> Tên có thể được địa phương hóa (i18n) sau. Mã hệ thống (`slug`) dùng làm khóa database và config, không đổi sau khi triển khai.

### 3.1. Bảng chi tiết từng nền văn minh

| Thuộc tính | Thiên Long Đế Quốc (Rome) | Trung Nguyên Thần Tổ (China) |
|---|---|---|
| **Phong cách** | Kiến trúc đá cát, cột thick, mái ngói đỏ, quân phiến, cổng kim cương | Kiến trúc gỗ đen, mái cong ngọc ngà, lantern, tường xám, cổng tam môn |
| **Nội tại** | +10% tốc độ xây dựng công trình; +5% lực tấn công bộ binh | +15% sản xuất lương thực; +10% sức chứa thương binh (hospital) |
| **Kinh tế** | Sản xuất gỗ + đá ổn định, chi phí xây dựng thấp hơn nhẹ | Lương thực dồi dào, đầu tư nông nghiệp sớm mạnh |
| **Quân sự** | Bộ binh uy thế, phòng thủ thành trì cao | Kỵ binh di chuyển nhanh, tấn công đồng bộ tốt |
| **Công nghệ** | Nhánh Xây dựng phát triển nhanh nhất | Nhánh Kinh tế + Văn hóa tiêu cực ít nhất |
| **Điểm yếu** | Kỹ thuật sản xuất chậm hơn (chi phí PRODUCTION_EFFICIENCY +10%) | Sản xuất gỗ/ đá kém hơn trung bình (-5%) |
| **Phông cách chơi** | Người chơi 방어 / đánh chậm, thích xây lâu dài, PvP phòng thủ | Người chơi développer kinh tế, farm tài nguyên, phát triển POP |

| Thuộc tính | Nguyên Thần Đế Quốc (Egypt) | Olympus Huyền Thoại (Greece) |
|---|---|---|
| **Phong cách** | Obelisk,-piramit, cột papyrus, vàng son đồng, cất cát | Mái ngói xanh-da-trời, cột Ionic, phoenix, 대理석 trắng |
| **Nội tại** | +20% thu thập từ Resource Node; +10% EXP từ PvP | +15% tốc độ nghiên cứu; +10% tầm nhìn trinh sát |
| **Kinh tế** | Tài nguyên hiếm (rare) dễ thu thập hơn | Năng lực nghiên cứu tiên đoán, tiết kiệm chi phí công nghệ |
| **Quân sự** | Công thành xảo xiep, lực phòng thủ tĩnh tọa | Cung thủ cần covariance, marách di chuyển nhanh trên World Map |
| **Công nghệ** | Nhánh Khám phá (Fog of War) mở sớm | Nhánh Văn hóa + Công nghệ hàng đầu |
| **Điểm yếu** | Huấn luyện quân đội chậm hơn (-10% tốc độ) | Sức chứa kho hàng thấp hơn (-5%), phòng thủ thành trì trung bình |
| **Phông cách chơi** | Khám phá bản đồ, chiếm node tài nguyên, PvE rogue camp | Nghiên cứu công nghệ,遊戲 dài hạn, thế trận World Map |

| Thuộc tính | Anterior Sam Hải (Persia) | Nguyên Bản Sơn Hà (Viking) |
|---|---|---|
| **Phong cách** | Cung điện màu xanh biếc,행을 lang cao, thổ cẩm, voi chiến | Nhà mái cỏ, tàu chiến, руна, sl 長 chiến斧, sấm sét |
| **Nội tại** | +15% sức chứa quân đội march; +10% thu nhận từ alianza | +20% tốc độ di chuyển march trên World Map; +10% đánh thức rogue camp |
| **Kinh tế** | Thu thuế alianza tốt, giao dịch nội bộ ưu đãi | L Hunting (thú) và khai thác node nhanh hơn |
| **Quân sự** | Kỵ binh nặng, sức mạnh marche cao, stanai latching | Tấn công bất ngờ, tử vong ít hơn khi marách quay về |
| **Công nghệ** | Nhánh Quân sự + Liên minh mạnh | Nhánh Khám phá + Quân sự phòng tuyến |
| **Điểm yếu** | Chi phí xây dựng công trình cao hơn (+10%) | Sức phòng thủ thành trì thấp, tầm visão trung bình |
| **Phông cách chơi** | Chiến tranh liên minh, PvP lớn, kiểm soát lãnh thổ | Đánh snel, xâm lược node, PvP guerrila |

### 3.2. Đơn vị / công nghệ đặc biệt (Proposed)

| Nền văn minh | Đơn vị đặc biệt / Công nghệ riêng | Mô tả (thuần túy mô tả, không thay đổi hệ thống quân đội hiện có) |
|---|---|---|
| Rome | **Legionnaire** | Bộ binh cấp 2, có thể được mở qua công nghệ Văn hóa, chỉMBOL là đặc trưng thể hiện trong UI bonus |
| China | **Nông trại Thiên hạ** | Công trình kinh tế đặc trưng, sản xuất lương thực +bonus |
| Egypt | **Obelisk tri thức** | Công trình văn hóa, giảm thời gian nghiên cứu khu vực |
| Greece | **Phòng thí nghiệm Cống hiến** | Công nghệ RESEARCH_SPEED giảm thêm |
| Persia | **Đại sứ Liên minh** | Bonus trợ thể alianza, thời gian chờ đổi nền giảm |
| Viking | **Tàu cứt xâm lược** | Marách rogue camp hoàn thành nhanh hơn |

> **Quan trọng:** Đơn vị đặc biệt này **không tạo loại quân mới** trong `WorldBase.infantry/archers/cavalry`. Chúng chỉ thể hiện qua bonus hệ số (multiplier) áp dụng lên 3 loại quân hiện có và/hoặc công trình đặc trưng. Điều này tránh phải thay đổi schema quân đội hiện có.

---

## 4. Civilization Bonuses (Proposed)

Tất cả bonus được tính toán **server-side** trong các hàm existing (`calculateWorldProgress`, `calculateCounterPower`, `worldDefenseBonusPercent`, v.v.) thông qua một hệ số `civilizationMultiplier` lấy từ `PlayerCivilization.civilizationId`. Client chỉ hiển thị, không bao giờ được tin tưởng bonus do client gửi.

### 4.1. Hệ số bonus mẫu (giá trị thử nghiệm, có thể điều chỉnh qua config)

| Bonus | Rome | China | Egypt | Greece | Persia | Vietnam |
|---|---|---|---|---|---|---|
| Tốc độ xây dựng | 0.90x (−10%) | 1.00x | 1.00x | 1.00x | 1.10x (+10% chi phí) | 1.00x |
| Sản xuất gỗ/ đá | 1.00x | 1.00x | 1.00x | 1.00x | 1.00x | 0.95x |
| Sản xuất lương thực | 1.00x | 1.15x | 1.00x | 1.00x | 1.00x | 1.00x |
| Sức chứa thương binh | 1.00x | 1.10x | 1.00x | 1.00x | 1.00x | 1.00x |
| Tốc độ nghiên cứu | 1.00x | 1.00x | 1.00x | 1.15x | 1.00x | 1.00x |
| Tốc độ huấn luyện | 1.00x | 1.00x | 0.90x | 1.00x | 1.00x | 1.00x |
| Tầm trinh sát / view | 1.00x | 1.00x | 1.00x | 1.10x | 1.00x | 1.00x |
| Thu hoạch Resource Node | 1.00x | 1.00x | 1.20x | 1.00x | 1.00x | 1.00x |
| Chiến lực phòng thủ thành trì | +5% | +0% | +0% | +0% | +0% | +0% |
| Chi phí PUBLICS (gỗ/đá) | −5% | +0% | +0% | +0% | +10% | +0% |

### 4.2. Nguyên tắc cân bằng bonus

- **Không bonus > ±20%** ở bất kỳ chỉ số đơn lẻ nào.
- **Không bonus cộng dồn vô hạn:** Mỗi chỉ số chỉ áp dụng tối đa 1 hệ số nền văn minh + 1 hệ số công nghệ + 1 hệ số công trình. Không có bonus "tính theo cấp" không giới hạn.
- **Không khóa	content quan trọng sau nền văn minh:** Tất cả loại quân, loại công trình cơ bản đều mở cho tất cả nền. Nền văn minh chỉ thay đổi **hiệu suất**, không thay đổi **tính năng**。
- **Không bonus A2Coin:** Không thể mua bonus nền văn minh bằng A2Coin để tránh pay-to-win.

---

## 5. Technology Tree (Proposed)

Hệ thống công nghệ của nền văn minh được thiết kế **riêng biệt** khỏi `WorldResearch` hiện có (5 khóa chung). Khi triển khai, có thể dùng bảng config riêng hoặc mở rộng `WorldResearch` với prefix `CIV_`.

### 5.1. Cấu trúc cây công nghệ

5 nhánh:

| Nhánh | Mục tiêu chính | Ví dụ công nghệ |
|---|---|---|
| **Kinh tế** | Sản xuất, thu thập, lưu trữ tài nguyên | Nâng cấp Lumber Mill, Farm, Warehouse, Iron Mine production |
| **Quân sự** | Sức mạnh, phòng defenders, huấn luyện | Infantry/Cavalry/Archers damage, training speed, march capacity |
| **Xây dựng** | Tốc độ, hiệu quả công trình | Build time reduction, build cost reduction, castle prerequisite |
| **Khám phá** | Trinh sát, tầm nhìn, World Map | Scout range, reveal region cost reduction, march speed |
| **Văn hóa** | Đặc trưng nền văn minh, công trình đặc trưng | Unique building unlock, civilization-specific bonuses |

### 5.2. Mẫu công nghệ (giá trị thử nghiệm)

| Công nghệ | Nhánh | Điều kiện mở khóa | Cấp tối đa | Chi phí (Wood/Iron/Stone/Food) | Thời gian | Hiệu ứng |
|---|---|---|---|---|---|---|
| Kỹ thuật Gỗ I | Kinh tế | Lumber Mill Lv1 | 5 | 100/0/50/50 | 60s × cấp | +10% gỗ/cấp |
| Chiến thuật Kỵ binh | Quân sự | Stable Lv2 | 3 | 200/100/150/100 | 120s × cấp | +15% sức mounts/cấp |
| Kiến trúc Thụy hoàng | Xây dựng | Castle Lv5 | 3 | 300/200/300/200 | 180s × cấp | −10% thời gian xây/cấp |
| Mở rộng tầm trinh sát | Khám phá | Scout Camp Lv2 | 3 | 150/0/100/150 | 90s × cấp | +5 km tầm視野/cấp |
| Văn bản Thần thoại | Văn hóa | Castle Lv3 | 1 | 500/300/500/300 | 600s | Mở khóa công trình đặc trưng |

### 5.3. Cơ chế nghiên cứu offline

Tái sử dụng mô hình hiện tại của `WorldResearch`:
- Một bản ghi `CivilizationResearch` (hoặc mở rộng `WorldResearch` với prefix `CIV_`) có `startedAt`, `completesAt`, `completedAt`.
- Khi người chơi offline, `advanceWorld` (hoặc hàm mới `advanceCivilization`) tính toán dựa trên timestamp `lastSimulatedAt` và `completesAt` — không dùng `setInterval`.
- Cron job (`/api/cron/world`) xử lý các nghiên cứu đến hạn theo batch, không cần WebSocket server lâu dài.

---

## 6. Civilization Progression (Proposed)

### 6.1. Giai đoạn phát triển (tên gợi ý)

| Cấp | Tên gọi | Điều kiện đạt cấp (mẫu) | Công trình yêu cầu | Công nghệ yêu cầu | Phần thưởng |
|---|---|---|---|---|---|
| 1 | Bộ lạc | Tạo căn cứ lần đầu | Main Castle Lv1 | — | Chọn nền văn minh, khởi động |
| 2 | Thành bang | Castle Lv3, 5 công trình Lv2 | Castle Lv3, 5 economic buildings Lv2 | 2 công nghệ bất kỳ | +1 plot, mở nhánh Xây dựng |
| 3 | Vương quốc | Castle Lv6, Wall Lv3 | Castle Lv6, Wall Lv3 | MILITARY_TIER Lv2 | Mở công trình đặc trưng |
| 4 | Đế chế | Castle Lv10, Wall Lv6 | Castle Lv10, Wall Lv6 | 1 công nghệ Lv3 mỗi nhánh | +1 march slot, unique unit skin |
| 5 | Đế hội hưng thịnh | Castle Lv15, Wall Lv10, tất cả công trình đặc trưng | Castle Lv15, Wall Lv10 | Tất cả công nghệ nền văn minh Lv max | Hiệu ứng 3D đặc biệt, badge hiển thị |

### 6.2. Phân biệt cấp Nền văn minh vs Main Castle

| Đặc điểm | Cấp Nền văn minh | Cấp Main Castle (`castleLevel`) |
|---|---|---|
| Định nghĩa | Tiến trình văn minh tổng thể | Cấp vật lý của>Main Keep |
| Gắn với | `PlayerCivilization.civilizationLevel` | `WorldBase.castleLevel` |
| Điều kiện nâng cấp | Cumulative: castle + tech + buildings + milestones | Chi phí gỗ/đá + thời gian + yêu cầu tường/kinh tế |
| Ảnh hưởng | Mở khóa bonus, công nghệ, công trình đặc trưng | Mở khóa loại công trình, số plot, sức phòng thủ |
| Liên quan | Nền văn minh cấp N có thể yêu cầu Castle Lv ≥ M | Castle có thể nâng độc lập nền văn minh (nhưng chậm hơn nếu không có tech) |

> Hai hệ thống **liên quan nhưng không trùng chức năng**: Nâng Castle không tự động nâng cấp Nền văn minh; nâng Nền văn minh không tự động nâng Castle.

---

## 7. 3D Visual Identity (Proposed)

### 7.1. Nguyên tắc tái sử dụng (Existing → Proposed)

- **Ưu tiên tái sử dụng:** `BuildingFactory.tsx`, `CastleSystem.tsx`, `BuildingModels.ts` hiện có.
- **Thay đổi:** Model/material/config theo `civilizationId`, không tạo hệ thống xây dựng mới.
- **Tối ưu:** Tất cả dùng procedural Three.js (`BoxGeometry`, `CylinderGeometry`, `ConeGeometry`), không cần GLTF/GLB external, phù hợp GPU tích hợp.

### 7.2. Biến thể theo nền văn minh (mẫu config)

| Thành phần | Rome | China | Egypt | Greece | Persia | Viking |
|---|---|---|---|---|---|---|
| Main Castle | Đá cát + cột lát | Gỗ đen + mái cong | Vàng son + obelisk | Marble trắng + cột Ionic | Xanh biếc + hành lang | Gỗ + mái cỏ |
| Lumber Mill | Xưởng đá | Xưởng gỗ pagoda | Xưởng cát | Xưởng marble | Xưởng Laplace | Xưởng gỗ thô |
| Farm | Ruộng ngũ cốc | Ruộng lúa | Ruộngalong Nile | Ruộng olive | Ruộng ngọc ngà | Ruộng casts |
| Tường thành | Đá cát crenellations | Tường xám ngói | Tường đất nén | Marble blocks | Gỗ cẩm thạch | Gỗ nhà rơm |
| Cổng thành | Cổng kim cương | Cổng tam môn | Obelisk cổng | Cổng cột | Cổng voi | Cổng gỗ chống grém |
| Hiệu ứng | Bờm quân la | Lantern bay | Bụi cát | Ánh sáng olympus | Sương mù sam | Sấm sét |

### 7.3. Cách triển khai 3D (khái niệm)

- Thêm `civilizationId` vào `WorldBuildingView` (hoặc đọc từ `PlayerCivilization` khi render).
- `WorldBuildingModel` nhận tham số `civilizationId`, chọn material palette và variant mesh dựa trên config.
- `CastleSystem` render `AnimatedFlag` với màu cờ của nền văn minh, và wall segment theo material nền.
- Không tạo model GLB mới trong giai đoạn này; dùng procedural với màu sắc khác nhau.

---

## 8. Civilization Switching (Proposed)

### 8.1. Có cho phép đổi không?

**Có**, nhưng với ràng buộc nghiêm ngặt để tránh khai thác bonus theo tình huống (bonus swapping).

### 8.2. Điều kiện và chi phí

| Mục | Quy định (đề xuất, cần cân bằng) |
|---|---|
| Điều kiện | Đã đạt Nền văn minh cấp 2 (Thành bang) trở lên; không có march/construction/research đang hoạt động |
| Thời gian chờ | 7 ngày giữa 2 lần đổi (cooldown) |
| Chi phí | **Không dùng A2Coin làm chi phí mặc định** (để tránh P2W). Có thể dùng tài nguyênゲーム내 lớn (ví dụ: 50.000 gỗ + 50.000 đá + 100 rare) hoặc miễn phí lần đầu |
| Giới hạn số lần | Tối đa 3 lần trong suốt vòng đời tài khoản |
| Bonus giữ lại | Công nghệ đã nghiên cứu của nền cũ **bị mất** (hoặc chuyển sang hệ số chung thấp); tropas đã huấn luyện giữ nguyên; công trình đặc trưng của nền cũ bị ẩn/vô hiệu hóa cho đến khi đổi lại |
| Công trình | Các công trình đặc trưng của nền cũ không thể nâng cấp; các công trình chung giữ nguyên |

### 8.3. Tác động đến cân bằng kinh tế (Needs Verification)

- Nếu cho đổi miễn phí → người chơi sẽ swap nền để farm tài sản (ví dụ: đổi sang China để farm food, đổi sang Rome để PvP) → **không được phép**.
- Nếu chi phí quá cao → tính năng bị bỏ quên.
- **Khuyến nghị:** Lần đầu miễn phí (khi mới chọn sai), lần sau có cooldown 7 ngày + chi phí tài nguyên lớn, không dùng A2Coin. Cần config để điều chỉnh, không hard-code.

---

## 9. Cân bằng Gameplay (Proposed)

### 9.1. Rủi ro và biện pháp giảm thiểu

| Rủi ro | Biện pháp |
|---|---|
| Một nền văn minh trở thành lựa chọn tối đa tuyệt đối | Giới hạn bonus ≤ ±20% mỗi chỉ số; mỗi nền có điểm weakness rõ ràng; config có thể điều chỉnh |
| Bonus cộng dồn quá mạnh | Mỗi chỉ số chỉ nhận tối đa 1 hệ số nền + 1 hệ số tech + 1 hệ số building |
| Người chơi mới không thể cạnh tranh | Nền văn minh chỉ ảnh hưởng hiệu suất, không khóa tính năng; người mới vẫn có thể xây tất cả loại công trình/quân |
| Công nghệ khiến kinh tế tăng trưởng mất kiểm soát | Cof ceil (warehouse cap), offline cap 48h (giống hiện tại), chi phí nghiên cứu tăng theo cấp |
| Chênh lệch online vs offline | Lazy timestamp processing, không có bonus chỉ hoạt động online; offline production bị cap |
| Đổi nền để khai thác | Cooldown 7 ngày, chi phí tài nguyên lớn, giới hạn 3 lần, công nghệ nền cũ bị mất |

### 9.2. Ví dụ chỉ số ban đầu (giá trị thử nghiệm)

```ts
// Ví dụ cấu trúc config (chưa triển khai)
const CIV_BONUSES = {
  rome: { buildSpeed: 0.90, infantryPower: 1.05, prodEfficiencyCost: 1.10 },
  china: { foodProduction: 1.15, hospitalCapacity: 1.10, woodStoneProd: 0.95 },
  egypt: { resourceNodeYield: 1.20, trainingSpeed: 0.90, pvpExp: 1.10 },
  greece: { researchSpeed: 1.15, scoutRange: 1.10, warehouseCapacity: 0.95 },
  persia: { marchCapacity: 1.15, allianceBonus: 1.10, buildCost: 1.10 },
  viking: { marchSpeed: 1.20, rogueCampBonus: 1.10, wallDefense: 0.90 },
} as const;
```

Tất cả chỉ số trên **phải được đưa vào config JSON/TS isolates**, có thể điều chỉnh qua admin panel sau khi triển khai, không cần rebuild code.

---

## 10. Kiến trúc Kỹ thuật (Proposed)

### 10.1. Entity / Model gợi ý (chưa tạo migration)

| Model | Mục tiêu | Liên kết |
|---|---|---|
| `Civilization` | Định nghĩa nền văn minh (slug, tên, mô tả, config bonus) | Dùng làm master data |
| `PlayerCivilization` | Nền văn minh của mỗi người chơi (civilizationId, civilizationLevel, selectedAt, lastSwitchAt, switchCount) | 1-1 với `User` / `WorldBase` |
| `CivilizationTechnology` | Định nghĩa công nghệ nền văn minh (key, branch, maxLevel, cost formula) | Master data |
| `CivilizationResearch` | Tiến trình nghiên cứu của người chơi (baseId, techKey, level, startedAt, completesAt, completedAt) | Gần giống `WorldResearch` |
| `CivilizationMilestone` | Cột mốc phát triển (stageId, conditions, rewards) | Master data |
| `PlayerCivilizationProgress` | Tiến trình đạt cấp nền văn minh (baseId, stageId, achievedAt) | Lịch sử |

> **Lưu ý:** Đây là danh sách gợi ý. Có thể tối ưu bằng cách mở rộng `WorldResearch` thay vì tạo bảng mới, tùy quyết định Phase 2.

### 10.2. Server-authoritative (bắt buộc)

- Tất cả bonus được tính toán trong các hàm server (`calculateWorldProgress`, `calculateCounterPower`, v.v.) dựa trên `PlayerCivilization.civilizationId` từ DB.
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

---

## 11. UI/UX Design (Proposed)

### 11.1. Các màn hình

| Màn hình | Mô tả | Trạng thái |
|---|---|---|
| **Civilization Selection** | Chọn nền văn minh khi tạo căn cứ lần đầu. Hiển thị 6 lá bài, mỗi lá có tên, phong cách, bonus chính, điểm yếu, hình thu nhỏ 3D render từ procedural model | Proposed |
| **Civilization Overview** | Tổng quan nền văn minh hiện tại: cấp độ, tiến trình, bonus đang hoạt động, công trình đặc trưng | Proposed |
| **Technology Tree** | Cây công nghệ 5 nhánh, hiển thị chi phí, thời gian, hiệu ứng, nút bắt đầu nghiên cứu | Proposed |
| **Civilization Progress** | Barra tiến trình 5 cấp (Bộ lạc → Đế hội hưng thịnh), điều kiện đạt cấp, phần thưởng | Proposed |
| **Unique Buildings** | Danh sách công trình đặc trưng của nền văn minh, trạng thái mở khóa/nâng cấp | Proposed |
| **Civilization Bonuses** | Danh sách bonus hệ số đang áp dụng, cách hiển thị rõ ràng (ví dụ: "+15% lương thực") | Proposed |
| **Civilization Change** | Giao diện đổi nền văn minh (nếu được hỗ trợ), hiển thị cooldown, chi phí, cảnh báo mất công nghệ | Proposed |

### 11.2. Luồng thao tác mẫu

1. Người chơi mới tạo căn cứ → hiển thị **Civilization Selection** → chọn nền → tạo `PlayerCivilization` → vào game.
2. Trong game, bấm tab "Nền văn minh" → **Civilization Overview** → xem cấp độ và bonus.
3. Bấm "Công nghệ" → **Technology Tree** → chọn công nghệ → bấm "Nghiên cứu" → server trả về `completesAt` → hiển thị timer.
4. Khi đạt đủ điều kiện → **Civilization Progress** hiển thị nút "Nâng cấp cấp độ nền văn minh".
5. (Nếu được phép) Bấm "Đổi nền văn minh" → **Civilization Change** → xác nhận cooldown/chi phí → thay đổi.

### 11.3. Thiết kế khía cạnh

- Phong cách medieval fantasy, đồng bộ với màu sắc hiện có của A2 Kingdom.
- Responsive: desktop và màn hình nhỏ (mobile).
- Hiển thị bonus bằng text rõ ràng (ví dụ: `+15% Lương thực`), không dùng chỉ số ẩn.
- Timer nghiên cứu/cấp độ dùng đồng hồ đếm ngược từ `completesAt` của server.

---

## 12. Implementation Roadmap (Proposed)

### Phase 0 — Codebase Audit (HOÀN THẤT)
- Đã review schema, `src/lib/world.*`, API routes, 3D components, cron job. Không phát hiện conflict lớn.

### Phase 1 — Game Design (đã làm trong báo cáo này)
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
| 4.3 | CivilizationResearch + nghiên cứu offline (tái chọn advanceWorld) | 4.1, 4.2 |
| 4.4 | Civilization Progression (5 cấp, milestone) | 4.1, 4.2 |
| 4.5 | Unique buildings + biến thể 3D theo nền | 4.1, 4.2 |
| 4.6 | Civilization switching (cooldown, chi phí, giới hạn) | 4.1, 4.2 |
| 4.7 | UI/UX 7 màn hình | 4.1–4.6 |
| 4.8 | Balance config + test cases | All |

### 4.9. Test cases và tiêu chí nghiệm thu (mẫu)

| Test | Mục tiêu |
|---|---|
| Chọn nền ban đầu | Tạo `PlayerCivilization` chính xác, không duplicate |
| Nghiên cứu offline | `completesAt` được احترام sau khi offline > 48h (cap) |
| Bonus áp dụng | Server tính toán đúng hệ số, client không thể sửa bonus |
| Đổi nền | Cooldown 7 ngày, chỉ 3 lần, công nghệ nền cũ bị mất |
| Không P2W | Không có endpoint mua bonus bằng A2Coin |
| Tương thích | Căn cứ cũ vẫn hoạt động (civilizationId null → chọn nền lần truy cập tiếp) |

---

## 13. Risks and Open Questions

### 13.1. Risks

| Risk | Mức độ | Mitigation |
|---|---|---|
| Schema migration ảnh hưởng dữ liệu cũ | Cao | Chỉ dùng thay đổi additive (default null), không xóa cột. Có rollback plan. |
| Một nền văn minh quá mạnh | Trung bình | Giới hạn bonus ≤ 20%, config điều chỉnh nhanh, test A/B |
| Đổi nền khai thác bonus | Trung bình | Cooldown 7 ngày, chi phí tài nguyên, giới hạn 3 lần |
| Offline research không đồng bộ | Thấp | Dùng cùng mô hình `advanceWorld` đã kiểm thử |
| 3D biến thể làm chậm GPU tích hợp | Thấp | Dùng procedural Three.js, không GLB lớn, matériel đơn giản |

### 13.2. Open Questions (cần trình duyệt / quyết định)

1. **Schema:** Dùng bảng mới (`Civilization`, `PlayerCivilization`, `CivilizationResearch`) hay mở rộng `WorldResearch` hiện có với prefix `CIV_`? Mở rộng `WorldResearch` giảm migration nhưng làm trộn lẫn domain.
2. **Chi phí đổi nền:** Miễn phí lần đầu, sau đó dùng tài nguyên game (gỗ/đá/rare) hay A2Coin? Khuyên dùng **không dùng A2Coin**.
3. **Công nghệ nền văn minh:** Có chia sẻ `activeResearchKey` với `WorldResearch` hiện có (một queue chung) hay có queue riêng? Queue riêng đơn giản hơn nhưng dùng thêm slot.
4. **Vùng contenido:** Các công nghệ nền văn minh có ảnh hưởng PvP combat power hay chỉ kinh tế/xây dựng? Khuyên dùng: ảnh hưởng cả hai nhưng giới hạn ≤ ±15%.
5. **Tên gọi:** Tên nền văn minh giả tưởng có thể bị tránh nhạy cảm văn hóa; cần review lại trước khi déploy.

---

## Kết luận

Hệ thống Nền văn minh có thể được tích hợp vào A2 Kingdom mà không phá vỡ kiến trúc hiện có. Các điểm nổi bật:

- **Tái sử dụng tối đa:** `WorldBase`, `WorldBuilding`, `WorldResearch`, cron job, timestamp lazy processing, Supabase hints, procedural Three.js.
- **Server-authoritative:** Tất cả bonus và điều kiện nghiên cứu xác thực phía server, không tin tưởng client.
- **Không P2W:** Không dùng A2Coin cho bonus nền văn minh, không khóa tính năng sau nền văn minh.
- **Không xóa dữ liệu:** Thay đổi schema chỉ additive, căn cứ cũ vẫn hoạt động.

**Bước tiếp theo:** Trình bày báo cáo này cho stakeholder, decided Phase 2 schema, sau đó mới vào viết migration và code.

---
*Tài liệu chỉ dùng cho nội bộ thiết kế, chưa triển khai code.* 