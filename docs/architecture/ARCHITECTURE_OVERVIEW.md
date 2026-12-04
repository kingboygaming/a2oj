# A2 KINGDOM — ARCHITECTURE OVERVIEW

> Cập nhật: 2026-11-26. Mọi nhận định dưới đây đều có bằng chứng từ repository hiện tại. Các phần Civilization được đánh dấu rõ là đề xuất, chưa triển khai.

## 1. Stack và hạ tầng

- Next.js App Router (Next 16.4.3), React 19, TypeScript.
- Tailwind CSS (v4), Prisma 6.19.
- React Three Fiber / Drei / Three.js cho môi trường 3D.
- Prisma dùng SQLite cho classroom/dev (`prisma/schema.prisma`), PostgreSQL cho production (`prisma/schema.postgresql.prisma`).
- Deploy Vercel (`vercel.json`, `build:vercel`).
- Supabase Broadcast dùng để gửi **hint** realtime; client refetch dữ liệu authoritative.
- Không có WebSocket server lâu dài; không dùng `setInterval` phía server cho world progression.

## 2. Authentication / Authorization

- `src/lib/auth.ts`: cookie `oj_session`, HMAC SHA-256 với `SESSION_SECRET`, có `sessionVersion`.
- Role: `STUDENT / TEACHER / ADMIN`.
- Admin routes kiểm tra `ADMIN` phía server (ví dụ `/api/admin/world/redeem-codes`, `/api/admin/world/events`).
- Auth là hệ thống Online Judge hiện có; không được Civilization thay đổi.

## 3. Database

`prisma/schema.prisma` có **53 model** và **4 enum**. Các nhóm chính:

- **OJ core:** `User`, `Problem`, `TestCase`, `Submission`, `Contest`, `ContestProblem`, `ContestRegistration`, `Achievement`, `AchievementUnlock`, `News`, `WikiArticle`, `RoadmapStage`.
- **Gacha / market:** `GachaBanner`, `GachaCard`, `UserGachaCard`, `GachaPull`, `CardMarketListing`, `CardTradeOffer`, `PointTransaction`, `UserBattleDeck`.
- **World:** `WorldBase`, `WorldBuilding`, `WorldResearch`, `WorldBuildingReward`, `WorldExploration`, `WorldScoutMission`, `WorldResourceNode`, `WorldRogueCamp`, `WorldMapMarch`, `WorldMarch`, `WorldItemStack`, `WorldMapAllocator`, `WorldBaseAttack`, `WorldBaseOccupation`, `WorldEvent`, `WorldEventParticipation`, `WorldJob`.
- **Alliance:** `WorldAlliance`, `WorldAllianceMember`, `WorldAllianceWar`, `WorldTerritory`, `WorldTerritoryWarLock`, `WorldAllianceWarLock`, `WorldAllianceWarScore`.
- **Redeem / audit:** `WorldRedeemCode`, `WorldRedeemRedemption`, `WorldAdminAuditLog`.
- **Chess:** `ChessMatch`.

Quan hệ nền tảng: `User.worldBase WorldBase?`, `WorldBase.userId @unique`, `onDelete: Cascade`. Không có lời gọi `worldBase.delete` trong repository; vòng đời base là reset in-place trong luồng PvP defeat.

Xem chi tiết: `diagrams/world_domain_model.dot`.

## 4. World domain services (`src/lib/`)

| Module | Vai trò chính |
|---|---|
| `world.ts` | `advanceWorld`, `loadWorldSnapshot`, `processScheduledWorldJobs`, actions (train/heal/dispatch/attack/scout), `startWorldResearch`, `processWorldResearch` |
| `world-buildings.ts` | 16 building type, plot index, fortification slots 9000–9004, hospital/view radius helpers |
| `world-progression.ts` | Castle/wall/building cost & time, warehouse cap, `worldBuildCostForCount`, `worldCastleRequirements` |
| `world-research.ts` | 4 research keys: `MILITARY_TIER`, `PRODUCTION_EFFICIENCY`, `RESEARCH_SPEED`, `FIELD_MEDICINE` |
| `world-exploration.ts` | Fog of War 5 km region, scout reveal set, frontier validation |
| `world-generation.ts`, `world-map-objects.ts`, `world-coordinates.ts` | Procedural map objects, travel time (`worldMapTravelMilliseconds`), metres ↔ render units |
| `world-realtime.ts`, `world-realtime-server.ts`, `world-merge.ts` | Supabase broadcast hints, version guard, polling fallback |
| `world-redeem.ts` | Gift code hash, transactional redemption, A2Coin `PointTransaction` |
| `world-alliance.ts` | Alliance membership, war settlement, territory rewards |
| `rate-limit.ts` | Token bucket (hiện dùng cho `/api/world/entities`) |

## 5. API surface

World API hiện có (xem `diagrams/world_api.dot`):

- `GET /api/world` → `loadWorldSnapshot`
- `POST /api/world/actions`
- `POST /api/world/buildings`
- `POST /api/world/research`
- `POST /api/world/redeem`
- `POST /api/world/map/actions`
- `GET /api/world/entities`
- `/api/world/alliance` (route tồn tại)
- `GET /api/cron/world` (CRON_SECRET, `maxDuration = 60`)
- `/api/admin/world/events`, `/api/admin/world/redeem-codes`

**Không tồn tại** bất kỳ endpoint `/api/world/civilization/*` nào.

Ngoài ra có các API OJ: auth, problems, submissions, contests, gacha, market, battle, chess, profile, wiki, admin.

## 6. Offline progression và scheduler

- `loadWorldSnapshot()` gọi `ensureDailyWorldEvents`, **`processScheduledWorldJobs(now)`**, rồi `advanceWorld(userId, now)`.
- `processScheduledWorldJobs()` gọi: `processWorldResearch`, map operations, training, healing, scout missions, marches, base attacks, rồi xử lý `WorldJob` đến hạn (`take: 20`, claim `status → RUNNING`).
- `advanceWorld()` tính production offline với cap 48h (`WORLD_OFFLINE_CAP_MS`), cap warehouse, xử lý training/healing completion và reward ledger (`WorldBuildingReward` unique `buildingId + level`).
- `startWorldResearch()` cho phép **một** research đang chạy (`activeResearchKey` không null → 409), dùng atomic `updateMany` theo `version`.
- `processWorldResearch()` sweep `researchCompletesAt <= now`, re-read base trong transaction, atomic clear pointer theo `version`, rồi `worldResearch.upsert` level.

Xem `diagrams/world_offline_progression.dot`.

## 7. 3D / client

- `src/components/world3d/`: `WorldScene`, `FogOfWarSystem`, `ScoutMissionMarkers`, các nhóm `city/`, `terrain/`, `vegetation/`, `army/`, `atmosphere/`, `engine/`, `interaction/`, `realtime/`.
- `src/components/WorldPageClient3D.tsx`: tabs `base, army, hospital, research, events, alliance, build, intel`; snapshot poll/realtime merge; building placement snap grid.
- `src/components/world3d/city/BuildingFactory.tsx` và `BuildingModels.ts`: model procedural Three.js, **không có GLTF/GLB loader**.

## 8. Civilization — đề xuất, chưa triển khai

Hệ thống Civilization **chưa có trong source code hay schema**. Thiết kế hiện nằm tại:

- `A2_KINGDOM_CIVILIZATION_DESIGN_V2.1.md`
- `A2_KINGDOM_CIVILIZATION_PHASE2_ARCHITECTURE.md` (Phase 2.3 + 2.4)
- `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md`
- `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` (10 quyết định, tất cả `PENDING`)

Trạng thái: **PROPOSED / PENDING APPROVAL**. Không được đánh dấu IMPLEMENTED. Xem `diagrams/civilization_proposed.dot`.

## 9. Architecture Risks

- Chưa có Owner Approval: D-01…D-10 đều `PENDING` trong `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md`.
- B-01: `worldResearch.upsert` ghi level không điều kiện (`processWorldResearch`) — rủi ro defense-in-depth, chưa chứng minh gây mất dữ liệu.
- B-02: `advanceWorld` chưa xử lý graceful P2002 khi tạo reward ledger.
- March capacity hiện là hằng số cố định (`MAX_TROOPS_PER_MARCH = 500`, `MAX_TROOPS_PER_TYPE = 5000`) + cờ `marchActive`; chưa có capacity nâng cấp được theo người chơi.
- `processScheduledWorldJobs` được gọi từ nhiều entry point; cần đo tải trước khi tối ưu.

Chi tiết: `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md`.

---

## 10. Decision-to-Architecture Mapping (Phase 2.4 sync)

> Nguồn: `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` (D-01…D-10, tất cả `PENDING`) và `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md`. Không có lựa chọn Owner nào được ghi nhận; không tự chuyển `PENDING` thành `APPROVED`.

| Decision ID | Related modules | Related DB models | Backend services | Gameplay workflow | DOT diagrams | Phase 3 dependency | Approval status |
|---|---|---|---|---|---|---|---|
| D-01 Ownership | `prisma/schema.prisma`, API identity | `User`, `WorldBase`, `PlayerCivilization`, `CivilizationResearch`, `CivilizationMilestoneProgress` (3 latter PROPOSED) | `getCurrentUser`, `WorldBase.userId @unique` | Civilization là tài khoản hay căn cứ | `civilization_proposed.dot`, `decision-impact-map.dot` | 3A schema/ownership | PENDING |
| D-02 PvP reset | `src/lib/world.ts` (`processWorldBaseAttacks`) | `WorldBase`, `WorldResearch`, `WorldBuildingReward`, PROPOSED civ models | PvP defeat transaction | Reset sau thua trận | `world_domain_model.dot`, `decision-impact-map.dot` | 3A/3D lifecycle | PENDING |
| D-03 Refund | `src/lib/world.ts` | PROPOSED `ResearchRefund` `(attackId,userId,researchKey)` | PvP defeat transaction, research worker | Hoàn/không hoàn tài nguyên research bị hủy | `world_offline_progression.dot`, `decision-impact-map.dot` | 3D backend/PvP | PENDING |
| D-04 Greece speed | `src/lib/world-research.ts`, `src/lib/world.ts` | `WorldResearch`, PROPOSED `CivilizationResearch` | `startWorldResearch` duration calc | Tốc độ nghiên cứu | `world_offline_progression.dot`, `decision-impact-map.dot` | 3C bonus queue | PENDING |
| D-05 Rome PvP bonus | `src/lib/world.ts` (`calculateCounterPower`) | Không đổi | Bonus engine (PROPOSED) | PvP power | `system_overview.dot`, `decision-impact-map.dot` | 3B/3C bonus gate | PENDING |
| D-06 Switch params | PROPOSED `PlayerCivilization` | `lastSwitchAt`, `switchCount`, `version` (PROPOSED) | Switch transaction | Tần suất đổi nền | `civilization_proposed.dot`, `decision-impact-map.dot` | 3D switching | PENDING |
| D-07 History | PROPOSED `CivilizationResearch` | `level`, `completedAt` hoặc bảng history | Research completion upsert | Audit nghiên cứu | `civilization_proposed.dot`, `decision-impact-map.dot` | 3A schema, 3C research | PENDING |
| D-08 Building variant | `world-buildings.ts`, `BuildingFactory.tsx`, `CastleSystem.tsx` | `WorldBuilding.buildingType` (hiện 16 loại), PROPOSED type mới | Build/upgrade validation, render | Unique Building gameplay | `world_domain_model.dot`, `civilization_proposed.dot`, `decision-impact-map.dot` | 3A schema, 3E UI | PENDING |
| D-09 startedAt | `WorldBase` | `activeResearchStartedAt` PROPOSED nullable | Snapshot timer | UI countdown | `world_offline_progression.dot`, `decision-impact-map.dot` | 3A schema, 3E UI | PENDING |
| D-10 UI merge | `WorldPageClient3D.tsx` (`activeTab`) | Không đổi | Snapshot + panels | Điều hướng 7 hay 5 màn hình | `system_overview.dot`, `decision-impact-map.dot` | 3E frontend | PENDING |

## 11. Blocker Integration (Phase 2.5)

| Blocker | Classification | Evidence | Required action | Owner dependency |
|---|---|---|---|---|
| B-01 level guard | OPEN | `processWorldResearch()` `update: { level }` không điều kiện | Thêm guard `current.level < target` trong Phase 3C | Không |
| B-02 P2002 ledger | OPEN | `advanceWorld()` không catch P2002, không `skipDuplicates` | Catch P2002 → đọc lại ledger → retry fresh version | Không |
| B-03 march capacity | RESOLVED (architecture level) | `MAX_TROOPS_PER_MARCH=500`, `MAX_TROOPS_PER_TYPE=5000`, `marchActive` | Thiết kế hàm capacity nếu bonus được bật | D-05/D-08 |
| B-04 ownership | BLOCKED BY OWNER DECISION | Owner Approval D-01 | Chọn ownership | D-01 |
| B-05 PvP reset | BLOCKED BY OWNER DECISION | Owner Approval D-02 | Chọn policy reset | D-02 |
| B-06 refund | BLOCKED BY OWNER DECISION | Owner Approval D-03 | Chọn refund policy, ledger nếu B/C | D-03 |
| B-07 research speed | BLOCKED BY OWNER DECISION | Owner Approval D-04 | Chọn phạm vi | D-04 |
| B-08 PvP bonus | BLOCKED BY OWNER DECISION | Owner Approval D-05 | Chọn bật/không bật | D-05 |
| B-09 switch params | BLOCKED BY OWNER DECISION | Owner Approval D-06 | Chốt thông số | D-06 |
| B-10 history | BLOCKED BY OWNER DECISION | Owner Approval D-07 | Chọn giữ level cao nhất hay history table | D-07 |
| B-11 building variant | BLOCKED BY OWNER DECISION | Owner Approval D-08 | Chọn Visual Variant hay Unique Building | D-08 |
| B-12 startedAt | BLOCKED BY OWNER DECISION | Owner Approval D-09 | Chọn đưa vào 3A hay trì hoãn | D-09 |
| B-13 UI merge | BLOCKED BY OWNER DECISION | Owner Approval D-10 | Chọn 7 hay 5 màn hình | D-10 |
| B-14 scheduler load | OPEN | `processScheduledWorldJobs` nhiều call site | Đo tải + rate limit; giữ kiến trúc | Không |
| A-02 level downgrade | NEEDS INVESTIGATION | Không có đường đi confirmed từ source | Theo dõi khi thiết kế 3C | Không |

## 12. Phase 3 Readiness (sau sync)

**NOT READY FOR PHASE 3.**

- REQUIRED DECISIONS APPROVED: không có (D-01, D-02, D-03, D-06, D-07, D-08, D-09 vẫn `PENDING`).
- CONFLICTING DECISIONS: không có (chưa có lựa chọn để kiểm tra).
- NEEDS REVISION: không có.
- Technical blockers: B-01/B-02/B-14 `OPEN`; B-04…B-13 `BLOCKED BY OWNER DECISION`; A-02 `NEEDS INVESTIGATION`.
- PHASE 3 PERMITTED SCOPE: **không có implementation scope**. Chỉ các hoạt động documentation/planning được phép tiếp tục.
