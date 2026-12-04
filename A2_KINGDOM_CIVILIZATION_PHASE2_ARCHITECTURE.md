# A2 KINGDOM — CIVILIZATION PHASE 2.3: ARCHITECTURE CLOSURE & DECISION LOCK

> **Trạng thái:** Chỉ nghiên cứu, thiết kế và lập tài liệu. Không triển khai code, không tạo migration, không thay đổi database.
> **Mục tiêu:** Chốt kiến trúc duy nhất, nhất quán từ Prisma schema đến backend, cron và frontend trước Phase 3.
> **File:** `A2_KINGDOM_CIVILIZATION_PHASE2_ARCHITECTURE.md`

---

## 1. Executive Summary

Phase 2.3 là vòng kiểm định cuối cùng. Tôi đã đọc toàn bộ Phase 2.2 và đối chiếu lại source code thực tế (không dùng line number cũ làm căn cứ — các function được tìm lại theo tên).

Bốn phát hiện mới làm thay đổi đáng kể thiết kế so với Phase 2.2:

1. **`loadWorldSnapshot()` đã gọi `processScheduledWorldJobs()`** (`src/lib/world.ts`, hàm `loadWorldSnapshot`, dòng gọi ngay đầu hàm). Vì vậy research completion đã được xử lý theo đường cron khi load snapshot. **Không cần thêm `settleDueResearch()` vào `advanceWorld()`** như Phase 2.2 đề xuất.
2. **PvP defeat xóa `WorldResearch` đã hoàn thành** (`worldResearch.deleteMany` trong luồng xử lý trận đánh) và **clear active research pointer** trên `WorldBase`. Đây là hành vi gameplay hiện có, phải ghi rõ vào bảng lifecycle.
3. **Castle max level là `WORLD_MAX_BUILDING_LEVEL = 20`** (`src/lib/world-progression.ts`), và `performWorldBuildingAction` kiểm tra `base.castleLevel >= WORLD_MAX_BUILDING_LEVEL` trước khi nâng. Castle Lv15 nằm trong phạm vi → mục `BLOCKED` của Phase 2.2 được giải quyết về mặt kỹ thuật.
4. **Không có lời gọi `worldBase.delete` nào trong toàn repository** (chỉ có `worldBase.create` trong `ensureBase` và `worldBase.upsert` trong `world-alliance.ts`). Vòng đời base là *reset in-place*, không xóa.

Thiết kế cuối: ownership theo `User`, research queue mở rộng `WorldBase` với một nguồn trạng thái duy nhất, race safety bằng atomic conditional update trong transaction, bonus engine chỉ bật những call path đã xác minh.

Các quyết định gameplay vẫn giữ `PENDING APPROVAL`; không tự chuyển thành `APPROVED`.

---

## 2. Source Code Verification

### 2.1. Bảng kiểm chứng (EXISTING / VERIFIED)

| Thành phần | File | Function / Model | Bằng chứng logic |
|---|---|---|---|
| Auth | `src/lib/auth.ts` | `getCurrentUser` | HMAC cookie `oj_session`, `sessionVersion`. Dùng cho mọi API mới. |
| Tạo base | `src/lib/world.ts` | `ensureBase` | `findUnique` → nếu chưa có hoặc thiếu tọa độ thì `create` / `updateMany` gán tọa độ trong transaction, retry P2002/P2034. |
| Upsert base | `src/lib/world-alliance.ts` | `awardTerritoryResources` | `worldBase.upsert` tạo base khi cần (chưa có tọa độ). |
| Snapshot | `src/lib/world.ts` | `loadWorldSnapshot` | Gọi `ensureDailyWorldEvents`, **`processScheduledWorldJobs(now)`**, rồi `advanceWorld(userId, now)`. |
| Snapshot call sites | `src/app/api/world/route.ts`, `src/app/world/page.tsx` | `GET` / SSR | Cùng gọi `loadWorldSnapshot(user.id)`. |
| Advance base | `src/lib/world.ts` | `advanceWorld` | `ensureBase` → `calculateWorldProgress` → xử lý training/healing/completion reward → `updateMany` theo `version`. **Không settle research**. |
| Research start | `src/lib/world.ts` | `startWorldResearch` | Kiểm tra `activeResearchKey`; `updateMany where { version, activeResearchKey: null, resources gte }`; set key/level/completesAt; trừ tài nguyên. |
| Research settle | `src/lib/world.ts` | `processWorldResearch` | Sweep `researchCompletesAt <= now`; transaction kiểm tra state khớp; `updateMany` clear pointer theo `version`; `worldResearch.upsert` level. |
| Cron orchestrator | `src/lib/world.ts` | `processScheduledWorldJobs` | Gọi research, map operations, training, healing, scout, marches, base attacks, jobs. |
| Cron route | `src/app/api/cron/world/route.ts` | `GET` | CRON_SECRET, `maxDuration = 60`. |
| Research keys | `src/lib/world-research.ts` | `WORLD_RESEARCH_KEYS` | 4 khóa: `MILITARY_TIER`, `PRODUCTION_EFFICIENCY`, `RESEARCH_SPEED`, `FIELD_MEDICINE`. |
| Research UI | `src/components/world3d/city/WorldResearchPanel.tsx`, `WorldPageClient3D.tsx` | `WorldResearchPanel`, `researchAction` | `fetch("/api/world/research", { researchKey })` — request shape hiện tại. |
| Castle cap | `src/lib/world-progression.ts` | `WORLD_MAX_BUILDING_LEVEL = 20` | `performWorldBuildingAction` kiểm tra `castleLevel >= 20` → từ chối nâng. |
| Castle requirement | `src/lib/world.ts` | `worldCastleRequirements` | Được gọi trong `UPGRADE_CASTLE` (kiểm tra wall/economy) — **call site đã xác minh**. |
| Building config | `src/lib/world-buildings.ts` | `WORLD_BUILDING_TYPES`, `WORLD_PLOT_LIMIT`, `worldHospitalCapacity`, `worldViewRadiusMeters` | 16 loại; 10.000 plot kỹ thuật; view radius dùng chung server/client. |
| View radius client | `src/components/WorldPageClient3D.tsx` | `viewRadiusMeters` | Import cùng `worldViewRadiusMeters` từ module isomorphic → **config dùng chung đã xác minh**. |
| Travel time | `src/lib/world-map-objects.ts` | `worldMapTravelMilliseconds` | `distance/10km*5ph`, clamp 30s–2h. Gọi trong dispatch march. |
| Resource harvest | `src/lib/world.ts` | `collectResourceNode` | `generated = min(remaining, floor(elapsedMs/60000 * yieldPerMinute))` → `granted = min(generated, capacity - base[field])`. Điểm áp bonus đã xác định. |
| PvP defeat | `src/lib/world.ts` | luồng `processWorldBaseAttacks` | `worldBuilding.deleteMany`, `worldResearch.deleteMany`, `worldExploration.deleteMany`; `WorldBase` reset in-place (research pointer bị clear). |
| Reward ledger | `prisma/schema.prisma` | `WorldBuildingReward` | `@@unique([buildingId, level])` — idempotency mẫu. |
| Redeem | `src/lib/world-redeem.ts` | `redeemWorldCode` | Transaction, `usedCount` guard, ghi A2Coin qua `PointTransaction`. |

### 2.2. Đã giải quyết so với Phase 2.2

| Mục Phase 2.2 | Kết luận Phase 2.3 |
|---|---|
| `loadWorldSnapshot()` có gọi cron sweep không? | **VERIFIED: có.** Không cần thiết kế lazy `settleDueResearch()` mới. |
| `worldCastleRequirements` có call site không? | **VERIFIED: có**, trong `UPGRADE_CASTLE`. |
| Castle Lv15 khả dụng? | **VERIFIED**: cap = 20; Lv15 nằm trong phạm vi. |
| `worldBase.delete` có tồn tại? | **VERIFIED: không có trong repo**. Chỉ create/upsert. |
| Greece view radius dùng chung config? | **VERIFIED**: server và client cùng import `worldViewRadiusMeters`. |
| Egypt node yield áp ở đâu? | **VERIFIED**: sửa trong biểu thức `generated` trước khi `granted` bị cap bởi warehouse. |
| `worldMapTravelMilliseconds` clamp? | **VERIFIED**: clamp 30.000ms – 2h. |

### 2.3. Còn `NEEDS VERIFICATION` / `BLOCKED`

| Mục | Trạng thái | Lý do |
|---|---|---|
| Hệ thống march capacity | **BLOCKED** | Không có field `marchSlots`/`marchCapacity` trong `WorldBase`; không tìm thấyfunction kiểm soát sức chứa march. |
| Bonus infantry power ảnh hưởng PvP | **PENDING APPROVAL** | `calculateCounterPower` được dùng trong 2 luồng PvP (đã verify call site), nhưng chưa có quyết định cho phép civilization tác động PvP. |
| `CivilizationResearch` history nhiều level | **PENDING APPROVAL** | Thiết kế hiện tại lưu level cao nhất + `completedAt` gần nhất (giống `WorldResearch`). |

---

## 3. Ownership và Lifecycle

### 3.1. So sánh hai phương án

| Tiêu chí | A — Thuộc `User` (khuyến nghị kỹ thuật) | B — Thuộc `WorldBase` |
|---|---|---|
| Field ownership | `userId` trên cả 3 model | `baseId` trên cả 3 model |
| Liên kết gameplay | `WorldBase.userId @unique` → truy base khi cần | Truy thẳng `baseId` |
| Thua PvP | Civilization, research, milestone **giữ nguyên** (PvP chỉ xóa `WorldResearch`, không đụng model mới) | Cũng giữ nguyên vì base không bị xóa, nhưng "lơ lửng" nếu base được tạo lại với id khác |
| Xóa user | `onDelete: Cascade` trực tiếp | Cascade gián tiếp qua `WorldBase` |
| Tính nhất quán | Civilization là thuộc tính tài khoản — đúng bản chất | Civilization là thuộc tính căn cứ — sai bản chất khi base reset |
| Migration | Thêm relation field trên `User` | Thêm relation field trên `WorldBase` |

**Khuyến nghị kỹ thuật: Phương án A.** Tuy nhiên, vì phương án này quyết định hành vi khi thua PvP (giữ hay reset civilization), trạng thái là **`PENDING APPROVAL`**, không tự chốt.

### 3.2. Trả lời 7 câu hỏi lifecycle

| Câu hỏi | Trả lời |
|---|---|
| 1. Thua PvP civilization có giữ không? | Theo Phương án A: **giữ** (không có lệnh xóa nào đụng model mới). Có nên reset theo `WorldResearch` không → `PENDING APPROVAL`. |
| 2. Research đã hoàn thành giữ không? | `WorldResearch` **bị xóa** (VERIFIED trong PvP defeat). `CivilizationResearch` theo A thì giữ — `PENDING APPROVAL`. |
| 3. Research đang chạy xử lý thế nào? | PvP defeat **clear pointer** (`activeResearchKey/Level/completesAt = null`) — mất tiến trình, **không hoàn lại tài nguyên**. Áp dụng cho cả 2 loại research. |
| 4. Reset in-place giữ gì? | Giữ `User` và mọi model thuộc `User`. Mất: buildings, WorldResearch, exploration, research pointer, training/healing/march state. |
| 5. Base bị xóa rồi tạo lại? | Không có luồng xóa trong repo hiện tại. Nếu có trong tương lai, Phương án A vẫn giữ civilization; Phương án B mất. |
| 6. User bị xóa? | `onDelete: Cascade` từ `User` dọn sạch PlayerCivilization, CivilizationResearch, CivilizationMilestoneProgress, WorldBase. |
| 7. Chưa có WorldBase có tạo/xem civilization không? | Có thể xem (dữ liệu thuộc User), nhưng không nên cho nghiên cứu/áp bonus gameplay khi chưa có base — cần base để có active research pointer. `PROPOSED`. |

---

## 4. Final Research Queue

### 4.1. Quyết định duy nhất

**Chọn Phương án A — mở rộng `WorldBase`.** Không duy trì Phương án B trong tài liệu cuối.

Lý do kỹ thuật (đã verify):
- Research đang chạy nằm ở `WorldBase.activeResearchKey/Level/researchCompletesAt`. Giữ nguyên 3 field này → không cần backfill, không mất tiến trình khi deploy.
- `startWorldResearch` và `processWorldResearch` đã dùng atomic `updateMany` theo `version` — tái sử dụng được ngay.
- `loadWorldSnapshot` đã gọi `processScheduledWorldJobs` → đường lazy và cron **đã là một đường duy nhất**, không cần hàm settle mới.

### 4.2. Nguồn trạng thái duy nhất

| Thành phần | Vị trí | Ghi chú |
|---|---|---|
| Active research | 5 field trên `WorldBase` | `activeResearchType`, `activeResearchKey`, `activeResearchLevel`, `activeResearchStartedAt`, `researchCompletesAt` |
| Research key | `activeResearchKey` (String, dùng chung) | Không thêm `activeCivilizationTechKey` |
| Research type | `activeResearchType` — `"WORLD"` / `"CIVILIZATION"` | Default `"WORLD"` |
| Level đang nghiên cứu | `activeResearchLevel` | Level hoàn thành nằm ở `WorldResearch` / `CivilizationResearch` |
| `startedAt` | `activeResearchStartedAt` | Nullable; research cũ có `null` vẫn chạy bình thường |
| `completesAt` | `researchCompletesAt` | Field hiện có, giữ nguyên |

**Validation rule (server-side bắt buộc):**
- `WORLD` ⇒ `activeResearchKey ∈ WORLD_RESEARCH_KEYS`.
- `CIVILIZATION` ⇒ `activeResearchKey ∈ CIVILIZATION_TECH_KEYS`.
- Vi phạm → throw lỗi như hiện tại (`Invalid active research state`).

### 4.3. Trả lời 7 câu hỏi research

| Câu hỏi | Trả lời |
|---|---|
| 1. Giữ research đang chạy khi deploy? | **Có.** Default `"WORLD"` + giữ nguyên 3 field cũ. |
| 2. Default `"WORLD"` có đủ cho row cũ? | **Có.** Mọi row cũ có `activeResearchKey != null` đều là WorldResearch. |
| 3. Có trường hợp key khác null nhưng field khác sai? | **Có thể** (dữ liệu corrupt). Snapshot hiện đã throw khi `level === null || !completesAt`; mở rộng validate thêm `activeResearchType`. |
| 4. Đổi Civilization, research cũ thế nào? | Research đang chạy phải kết thúc trước khi đổi. Level đã nghiên cứu giữ lại nhưng **không kích hoạt** khi ở nền khác. |
| 5. Civil research hoàn thành ghi vào bảng nào? | `CivilizationResearch.level` (unique `userId + techKey`), upsert trong cùng transaction với clear pointer. |
| 6. Giữ level nhưng tạm ngừng hiệu lực? | **Có** — bonus engine chỉ đọc research của `civilizationId` hiện tại. |
| 7. Tách logic tính thời gian? | **Không tách cứng.** Dùng chung hàm tính duration, chỉ khác config nguồn (WorldResearch config vs CivilizationTech config). Greece speed áp dụng cho cả hai hay chỉ một → `PENDING APPROVAL`. |

### 4.4. Lifecycle (Mermaid)

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Researching: startResearch(type, key) atomic claim
    Researching --> Researching: chưa tới completesAt
    Researching --> Idle: processWorldResearch() atomic claim + upsert level
    Researching --> Idle: PvP defeat clear pointer (mất tiến trình)
    Idle --> Idle: đổi Civilization - level cũ giữ nhưng không kích hoạt
```

---

## 5. Race Condition Analysis

### 5.1. Hai request bắt đầu research

| Hạng mục | Nội dung |
|---|---|
| Scenario | A và B cùng đọc base `version = v`, `activeResearchKey = null`, cùng đủ tài nguyên. |
| Cơ chế | Atomic `updateMany` trên `WorldBase` với `where { userId, version: v, activeResearchKey: null, activePvpAttackId: null, ...resources >= cost }`. |
| Transaction boundary | `prisma.$transaction` bao quanh đọc base, đọc config, tính cost, `updateMany`. |
| Worker thắng | `updated.count = 1` → commit trừ tài nguyên + chiếm queue. |
| Worker thua | `updated.count = 0` → throw 409; transaction rollback, không trừ tài nguyên. |
| Bằng chứng | Pattern **đã có** trong `startWorldResearch` (`updateMany` với `version` + `activeResearchKey: null`). |
| Kết luận | **VERIFIED** (pattern hiện có), mở rộng type/key mới vẫn giữ nguyên điều kiện. |

### 5.2. Hai cron worker hoàn thành cùng research

| Hạng mục | Nội dung |
|---|---|
| Scenario | W1, W2 cùng thấy `researchCompletesAt <= now` cho cùng base. |
| Cơ chế | `updateMany WorldBase where { id, version: v, activeResearchType, activeResearchKey: K, activeResearchLevel: L, researchCompletesAt: { lte: now } } data { activeResearchKey: null, ..., version: v + 1 }`. |
| Transaction boundary | Claim + upsert level nằm trong **cùng** `prisma.$transaction`. |
| Worker thắng | `count = 1` → upsert level với điều kiện `existing.level < L` (tránh hạ cấp khi retry cũ). |
| Worker thua | `count = 0` → trả `false`, không upsert. |
| Unique constraint | `@@unique([userId, techKey])` / `@@unique([baseId, researchKey])` ngăn duplicate level row. |
| Kết luận | **VERIFIED** theo cấu trúc `processWorldResearch` hiện tại (đã có claim + upsert trong transaction). |

### 5.3. Cron và lazy processing cùng chạy

| Hạng mục | Nội dung |
|---|---|
| Scenario | Cron gọi `processWorldResearch`, đồng thời client gọi `/api/world` → `loadWorldSnapshot` → `processScheduledWorldJobs` → `processWorldResearch`. |
| Cơ chế | **Cả hai đi qua cùng một hàm** `processWorldResearch` (VERIFIED). Atomic claim ở §5.2 đảm bảo chỉ một bên `count = 1`. |
| Không xóa pointer khi chưa ghi level | Claim + upsert trong cùng transaction; nếu upsert lỗi → rollback → pointer vẫn còn. |
| Không stuck | Không dùng trạng thái `"COMPLETING"`; research chưa hoàn thành vẫn ở trạng thái `Researching`, sweep sau tự retry. |
| Kết luận | **VERIFIED** — đây là sửa lỗi quan trọng so với Phase 2.2 (Phase 2.2 tưởng lazy đi qua `advanceWorld`). |

### 5.4. Transaction lỗi giữa chừng

| Tình huống | Hành vi |
|---|---|
| Claim xong, upsert lỗi | Rollback toàn transaction → pointer giữ nguyên → retry an toàn. |
| Mất kết nối DB | Prisma rollback transaction đang mở; không có trạng thái trung gian được commit. |
| Timeout | Transaction bị hủy; cron ghi `failed` và để bản ghi retry (pattern hiện có trong `processWorldResearch`: catch → `failed += 1`, không xóa pointer). |
| Worker retry | Đọc lại state, atomic claim lại; level chỉ tăng nếu `existing.level < target`. |
| Kết luận | **PROPOSED** (cơ chế suy từ transaction pattern hiện có; chưa có test chạy thật cho lỗi DB giữa chừng). |

### 5.5. Hai request đổi Civilization

| Hạng mục | Nội dung |
|---|---|
| Scenario | Cùng đọc `lastSwitchAt`, `switchCount`, cùng kiểm tra cooldown/hoạt động. |
| Cơ chế | `updateMany PlayerCivilization where { userId, version: v, switchCount: <expected> } data { civilizationId, lastSwitchAt, switchCount: { increment: 1 }, version: v + 1 }`. |
| Field cần thêm | `version Int @default(0)` trên `PlayerCivilization` (**PROPOSED**). |
| Worker thắng | `count = 1` → commit chi phí tài nguyên + đổi nền. |
| Worker thua | `count = 0` → 409, rollback, không trừ tài nguyên. |
| Điều kiện chặn | Kiểm tra trong cùng transaction: cooldown, `switchCount < limit`, không có march/research/training/healing/attack/scout. |
| Kết luận | **PROPOSED** (model mới chưa tồn tại; cơ chế optimistic locking đã có ở `WorldBase`). |

### 5.6. Hai worker nhận milestone reward

| Hạng mục | Nội dung |
|---|---|
| Cơ chế | `updateMany CivilizationMilestoneProgress where { userId, stageId, rewardGranted: false } data { rewardGranted: true }`. |
| Worker thắng | `count = 1` → cộng tài nguyên trong **cùng transaction**. |
| Worker thua | `count = 0` → bỏ qua, không cộng. |
| Unique | `@@unique([userId, stageId])`. |
| Kết luận | **PROPOSED** (pattern tương tự `WorldBuildingReward` đã VERIFIED). |

---

## 6. PvP Reset Behavior

### 6.1. Các thao tác reset đã xác minh

Trong luồng `processWorldBaseAttacks` khi attacker thắng:
- `worldBuilding.deleteMany({ where: { baseId: defenderBase.id } })`
- `worldResearch.deleteMany({ where: { baseId: defenderBase.id } })`
- `worldExploration.deleteMany({ where: { baseId: defenderBase.id } })`
- `worldScoutMission.updateMany` → `CANCELED`
- `worldMarch.updateMany` → `CANCELED`
- `WorldBase` **cập nhật in-place**: `castleLevel = 1`, `wallLevel = 1`, tài nguyên 350/250, `activeResearchKey/Level/researchCompletesAt = null`, `training* = null/0`, `healing* = null/0`, `marchActive = false`, tọa độ mới.

### 6.2. Bảng lifecycle

| Thành phần | Khi PvP defeat | Khi đổi Civilization | Khi WorldBase reset |
|---|---|---|---|
| Civilization đang chọn | Giữ nguyên (VERIFIED: không có lệnh xóa) | Thay theo lựa chọn mới | Giữ nguyên (thuộc User) |
| Civilization level | Giữ nguyên | Giữ nguyên | Giữ nguyên |
| CivilizationResearch | Giữ nguyên — **có nên reset không: `PENDING APPROVAL`** | Level cũ giữ nhưng không kích hoạt | Giữ nguyên |
| Civilization milestone | Giữ nguyên — `PENDING APPROVAL` | Giữ nguyên | Giữ nguyên |
| Research đang chạy | **Bị clear**, không hoàn tài nguyên (VERIFIED) | Phải kết thúc trước khi đổi | Bị clear |
| WorldResearch | **Bị xóa toàn bộ level** (VERIFIED) | Giữ nguyên | Bị xóa |
| Unique Building | Chưa tồn tại; nếu dùng `WorldBuilding` thì bị xóa (VERIFIED) | Bị vô hiệu hóa, không xóa | Bị xóa |

---

## 7. Offline Progression

| Khái niệm | Hành vi hiện tại | Thiết kế cuối |
|---|---|---|
| Production offline | `calculateWorldProgress`: cap 48h (`WORLD_OFFLINE_CAP_MS`), cộng rate, cap warehouse | Giữ nguyên |
| WorldResearch completion | `processWorldResearch` qua `processScheduledWorldJobs` | Giữ nguyên |
| CivilizationResearch completion | Chưa có | Xử lý trong cùng `processWorldResearch`, phân theo `activeResearchType` |
| Cron batch | `take: 100` mỗi sweep | Giữ nguyên; thêm nhánh civ vào cùng sweep |
| Lazy snapshot | `loadWorldSnapshot` gọi `processScheduledWorldJobs` (VERIFIED) | Không đổi; **bỏ đề xuất thêm settle vào `advanceWorld()`** |
| Cap 48h | Chỉ áp cho production | **Không áp cho research** |
| Deploy mới | Research cũ ở field cũ | `activeResearchType = "WORLD"` → chạy tiếp |

**Không `setInterval`. Không cron riêng.**

---

## 8. Bonus Engine

| Bonus | Function gốc | Call site đã verify | Server/client dùng chung | Trạng thái |
|---|---|---|---|---|
| Rome build time | `worldBuildingUpgradeSeconds`, `worldCastleUpgradeSeconds` | `performWorldBuildingAction`, `UPGRADE_CASTLE` | Server | READY FOR IMPLEMENTATION |
| Rome build cost | `worldBuildCostForCount`, `worldBuildingUpgradeCost` | build/upgrade | Server | READY FOR IMPLEMENTATION |
| Rome infantry power | `calculateCounterPower` | 2 luồng PvP (đã verify) | Server | **PENDING APPROVAL** (không tự bật) |
| China food production | `calculateWorldProgress` (foodRate) | `advanceWorld`, combat progress | Server | READY (rate multiplier, chịu warehouse cap) |
| China hospital capacity | `worldHospitalCapacity` | `admitWoundedTroops`, snapshot | Server + client (config) | READY FOR IMPLEMENTATION |
| Egypt node yield | `collectResourceNode` | GATHER + node expiry | Server | PROPOSED — áp vào `generated` trước `granted` cap; chờ phê duyệt bật |
| Greece research speed | `startWorldResearch` duration calc | research start | Server | **PENDING APPROVAL** (WorldResearch only hay cả civ) |
| Greece scout range | `worldViewRadiusMeters` | server snapshot + client `WorldPageClient3D` | **Có — cùng module** | READY FOR IMPLEMENTATION |
| Persia march capacity | **Không tồn tại** | — | — | **BLOCKED / DISABLED** |
| Viking march speed | `worldMapTravelMilliseconds` | dispatch march | Server | READY — chia thời gian rồi re-clamp 30s–2h |

**Unique Building march capacity (Rome/Persia): DISABLED** — trùng bonus với Persia và không có hệ thống nền.

**Cộng dồn:** 1 hệ số civilization + 1 research + 1 building; `timeMultiplier ≥ 0.50`; `speedMultiplier ≤ 2.00`; không A2Coin.

---

## 9. Prisma Schema Proposal

> Chỉ là đề xuất. Không áp dụng vào repository.

```prisma
// --- Bổ sung trên User (model hiện có) ---
// playerCivilization       PlayerCivilization?
// civilizationResearches   CivilizationResearch[]
// civilizationMilestones   CivilizationMilestoneProgress[]

// --- Bổ sung trên WorldBase (model hiện có) ---
// activeResearchType        String    @default("WORLD")
// activeResearchStartedAt   DateTime?

model PlayerCivilization {
  id                String   @id @default(cuid())
  userId            String   @unique
  civilizationId    String
  civilizationLevel Int      @default(1)
  selectedAt        DateTime @default(now())
  lastSwitchAt      DateTime?
  switchCount       Int      @default(0)
  version           Int      @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model CivilizationResearch {
  id          String    @id @default(cuid())
  userId      String
  techKey     String
  level       Int       @default(0)
  completedAt DateTime?
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, techKey])
}

model CivilizationMilestoneProgress {
  id            String   @id @default(cuid())
  userId        String
  stageId       String
  achievedAt    DateTime @default(now())
  rewardGranted Boolean  @default(false)
  createdAt     DateTime @default(now())

  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, stageId])
}
```

**Giải thích:**
- **Không có `@@index([userId])` riêng** trên 2 model cuối vì unique composite `[userId, ...]` đã tạo index với prefix `userId`. `PlayerCivilization.userId @unique` cũng tự tạo index.
- `onDelete: Cascade` từ `User`: xóa user → dọn sạch. Không `SetNull` (model vô nghĩa khi mất chủ).
- `version` trên `PlayerCivilization` để khóa concurrent switch.
- `civilizationLevel` là giá trị derived; `CivilizationMilestoneProgress` là source of truth.
- `stageId` là `String` config key (`"STAGE_3"`), không dùng enum Prisma.
- `completedAt` lưu lần hoàn thành gần nhất; full history cần bảng riêng → `PENDING APPROVAL`.
- `activeResearchType @default("WORLD")` bảo vệ mọi row cũ.

---

## 10. ERD

```mermaid
erDiagram
    User ||--o| PlayerCivilization : owns
    User ||--o{ CivilizationResearch : owns
    User ||--o{ CivilizationMilestoneProgress : owns
    User ||--o| WorldBase : has
    WorldBase ||--o{ WorldBuilding : contains
    WorldBase ||--o{ WorldResearch : contains
    WorldBase ||--o{ WorldBuildingReward : grants
    WorldBase ||--o{ WorldExploration : reveals
    WorldBase ||--o{ WorldScoutMission : dispatches
```

> ERD khớp hoàn toàn schema §9: không có đường nối trực tiếp từ `PlayerCivilization` tới research/milestone vì cả ba cùng thuộc `User`.

---

## 11. API Architecture

### 11.1. Route tree (Next.js App Router)

```
src/app/api/world/civilization/
├── route.ts                      GET  - thông tin civilization hiện tại
├── select/route.ts               POST - chọn lần đầu
├── switch/route.ts               POST - đổi nền
├── tech-tree/route.ts            GET  - cây công nghệ
├── research/route.ts             POST - bắt đầu nghiên cứu
├── research/progress/route.ts    GET  - tiến trình research
├── progress/route.ts             GET  - tiến trình cấp độ
├── upgrade/route.ts              POST - nâng civilization level
└── building/route.ts             POST - xây/nâng Unique Building
```

### 11.2. Contract chung

| Hạng mục | Quy định |
|---|---|
| Auth | `getCurrentUser()` — 401 nếu chưa đăng nhập (giống API world hiện có) |
| Ownership | Mọi truy vấn dùng `user.id` từ session; không nhận `userId` từ request |
| Validation | `zod` discriminated union (pattern hiện có) |
| Error | `WorldActionError` → 4xx; unique conflict → 409 |
| Transaction | `prisma.$transaction` cho mọi thao tác trừ tài nguyên / đổi trạng thái |
| Idempotency | Unique constraint + atomic conditional update |
| Rate limiting | Tận dụng `src/lib/rate-limit.ts` cho endpoint nghiên cứu/đổi nền nếu cần |
| Client access | Mọi endpoint đều client-accessible nhưng dữ liệu server tự truy vấn |

### 11.3. Ví dụ contract

| Endpoint | Request | Response |
|---|---|---|
| `POST .../select` | `{ civilizationId: "rome" }` | `{ civilizationId, civilizationLevel, selectedAt, bonuses }` |
| `POST .../switch` | `{ civilizationId: "china" }` | `{ civilizationId, lastSwitchAt, switchCount, disabledBuildings }` |
| `POST .../research` | `{ techKey: "CIV_ROME_BUILD_1" }` | `{ techKey, level, completesAt, message }` |
| `GET .../research/progress` | — | `{ activeResearchType, activeResearchKey, level, completesAt }` |
| `POST .../upgrade` | — | `{ civilizationLevel, achievedAt, reward }` |

### 11.4. Tương thích

- **Auth:** dùng `getCurrentUser`, không đổi cookie/session.
- **A2Coin:** không endpoint nào dùng A2Coin.
- **World snapshot:** thêm field civilization vào `WorldSnapshot`; client cũ bỏ qua field lạ → tương thích.
- **Cron:** không thêm cron route mới.
- **UI tab hiện tại:** thêm tab "civilization" vào `activeTab`; 7 màn hình có thể gộp (Overview+Bonuses, Progress+Unique Buildings) → `PENDING APPROVAL`.
- **Grid placement:** Unique Building nếu làm thì dùng `WorldBuilding.plotIndex`; Visual Variant không đụng placement.

---

## 12. Migration và Deployment

1. **Schema:** thêm 3 bảng + 2 cột; additive, default đầy đủ; không xóa/không đổi tên field cũ.
2. **Backend:** deploy API + config sau schema; feature flag nếu cần.
3. **Frontend:** deploy UI cuối cùng.

**Bảo vệ research đang chạy:** `activeResearchType @default("WORLD")` → mọi row cũ hợp lệ; `processWorldResearch` đọc field cũ như trước.

**Backward compatibility:** backend mới + frontend cũ chạy được (snapshot vẫn có field cũ). Frontend mới + backend cũ chưa chạy được → deploy thứ tự như trên.

**Rollback:**
| Loại | Hành động |
|---|---|
| Code | Deploy lại code cũ, **giữ schema mới** |
| Schema | Không drop bảng đã có dữ liệu; chỉ rollback khi có backup + kiểm toán |
| Dữ liệu | Không tự động xóa/sửa |

**Kiểm tra trước/sau:** đếm `User`, `WorldBase`, `WorldResearch` không đổi; mọi `activeResearchKey != null` có `activeResearchType = "WORLD"`; base cũ load được `/api/world`.

---

## 13. Decision Lock

| Quyết định | Khuyến nghị kỹ thuật | Tác động | Trạng thái |
|---|---|---|---|
| Ownership User / WorldBase | A — `userId` | PvP reset, schema, ERD | **PENDING APPROVAL** |
| Research queue A / B | A — mở rộng `WorldBase` | Migration, code hiện có | **PENDING APPROVAL** (kỹ thuật đã VERIFIED) |
| PvP defeat reset civilization? | Giữ (theo A) | Gameplay, cân bằng | **PENDING APPROVAL** |
| Research đang chạy khi đổi nền | Phải kết thúc trước | Gameplay | **PENDING APPROVAL** |
| Research đang chạy khi thua PvP | Clear (hiện có), không hoàn tài nguyên | Gameplay | **VERIFIED** (hành vi hiện tại), `PENDING APPROVAL` nếu muốn đổi |
| Greece research speed | Chỉ WorldResearch trước | Cân bằng | **PENDING APPROVAL** |
| Rome infantry power / PvP | Không bật | PvP | **PENDING APPROVAL** |
| Research history | Level cao nhất + completedAt | Schema | **PENDING APPROVAL** |
| Concurrent switch locking | `version` trên `PlayerCivilization` | Schema | **PROPOSED** (chưa có model) |
| Cooldown / giới hạn đổi | 7 ngày / 3 lần, tài nguyên game | Gameplay | **PENDING APPROVAL** |
| Visual Variant hay Unique Building | Visual Variant trước | Schema, rủi ro | **PENDING APPROVAL** |
| March capacity | Không bật | Bonus | **BLOCKED** |
| Castle level tối đa | 20 (hiện tại) | Progression | **VERIFIED** |

> Quyết định kỹ thuật đã có bằng chứng source: research queue, snapshot path, castle cap, PvP reset, view radius, travel time, node yield point. Quyết định gameplay vẫn chờ chủ dự án.

---

## 14. Unresolved Risks

1. **March capacity** — `BLOCKED`; không thiết kế bonus/Unique Building dựa trên hệ thống không tồn tại.
2. **Bonus PvP** — `calculateCounterPower` có 2 call site PvP đã verify; bật infantry power là thay đổi cân bằng lớn, cần phê duyệt.
3. **Config versioning** — master data TypeScript thay đổi giữa chừng có thể lệch với level đã nghiên cứu; cần rule "key không đổi, value có version".
4. **Research history** — nếu cần audit mọi level phải thêm bảng mới (chưa phê duyệt).
5. **UI gộp màn hình** — 7 màn hình có thể gộp thành 5; chốt sau khi duyệt.

---

## 15. Phase 3 Readiness Checklist

| Hạng mục | Trạng thái | Bằng chứng / lý do |
|---|---|---|
| Ownership không mâu thuẫn | **PENDING APPROVAL** | Khuyến nghị A; chờ duyệt vì liên quan PvP reset |
| Research queue một nguồn trạng thái | **PENDING APPROVAL** | Thiết kế A đã rõ; kỹ thuật VERIFIED |
| Schema proposal ↔ ERD khớp | **PASS (điều kiện chọn A)** | Relation hai chiều đầy đủ, không duplicate index |
| Race condition trên transaction thực tế | **VERIFIED/PROPOSED** | 3 tình huống đầu VERIFIED theo pattern hiện có; switch & milestone PROPOSED |
| PvP reset lifecycle rõ | **PASS** | Đã liệt kê từ source; phần "có reset civ không" chờ duyệt |
| Offline progression không mâu thuẫn | **PASS** | Sửa sai Phase 2.2: snapshot đã gọi cron sweep |
| Bonus không có bonus chưa verify ở READY | **PASS** | Persia/civ PvP bị chặn; call path đã map |
| API & migration contract đầy đủ | **PASS** | Route tree, validation, rollback, backward compatibility |
| Castle Lv15 | **PASS** | Cap = 20 (VERIFIED) |
| March capacity | **BLOCKED** | Không có hệ thống nền |
| Quyết định gameplay ảnh hưởng schema | **PENDING APPROVAL** | 8 mục trong §13 |

**Kết luận:** Phase 2.3 **không đánh dấu `READY FOR PHASE 3`** vì còn quyết định gameplay `PENDING APPROVAL` trực tiếp ảnh hưởng schema (ownership, research queue) và một mục `BLOCKED` (march capacity). Phần kỹ thuật đã closure; phần gameplay cần chủ dự án phê duyệt trước khi viết migration.

**Không triển khai Phase 3 hoặc Phase 4. Không có source code, `schema.prisma`, migration hay database nào bị thay đổi.**

---
---

# PHẦN PHASE 2.4 — IMPLEMENTATION READINESS AUDIT

> Phần này được thêm vào để bảo toàn lịch sử Phase 2.1–2.3 ở trên. Chỉ nghiên cứu và lập tài liệu.

## 2.4.1. Executive Summary

Phase 2.4 kiểm định các phần Phase 2.3 còn chưa chứng minh đầy đủ. Tôi đã đọc lại toàn bộ transaction trong `src/lib/world.ts` (`startWorldResearch`, `processWorldResearch`, `processScheduledWorldJobs`, `performWorldBuildingAction`, `advanceWorld`, luồng PvP defeat) và các module liên quan.

Ba phát hiện mới, trong đó một phát hiện làm thay đổi kết luận của Phase 2.3:

1. **Verified defect:** `processWorldResearch()` dùng `tx.worldResearch.upsert({ update: { level: candidate.activeResearchLevel } })` — **không có điều kiện `existing.level < targetLevel`**. Phase 2.3 viết "upsert với điều kiện existing.level < L" là suy đoán, không đúng source. Nếu worker cũ retry với level thấp hơn level đã lưu, level bị **hạ cấp**. Đây là rủi ro phải sửa trong Phase 3C.
2. **Reward ledger race:** `advanceWorld()` đọc `existingRewardKeys` **bên ngoài** transaction, rồi `createMany` bên trong. Unique `(buildingId, level)` chặn duplicate, nhưng lỗi P2002 **không được bắt** và không có `skipDuplicates` (SQLite) → lỗi lan ra caller thay vì retry graceful.
3. **Transaction defaults:** Không có `isolationLevel`, `maxWait` hay `timeout` nào được cấu hình cho `$transaction` trong repo. PostgreSQL dùng mặc định **READ COMMITTED**. Cron có `maxDuration = 60`; snapshot route không có `maxDuration` riêng.

Kết luận kỹ thuật: research queue, snapshot path, castle cap, PvP reset đã VERIFIED. Tuy nhiên vẫn còn quyết định gameplay `PENDING APPROVAL` và một mục `BLOCKED` (march capacity) → **chưa thể READY FOR PHASE 3**.

---

## 2.4.2. Transaction Correctness Audit

### A. `startWorldResearch()` — `src/lib/world.ts`

| Thành phần | Nội dung |
|---|---|
| Dữ liệu được đọc | `base` (trong tx), `WorldResearch.level` của key, level `RESEARCH_SPEED`, config `WORLD_RESEARCH_DEFINITIONS` |
| Điều kiện cập nhật | `updateMany WorldBase where { id, version: base.version, activeResearchKey: null, activePvpAttackId: null, wood/stone/iron/food/rare >= cost }` |
| Atomic operation | Một `UPDATE` vừa trừ 5 tài nguyên, vừa set `activeResearchKey/Level/researchCompletesAt`, vừa `version + 1` |
| Dữ liệu được ghi | `WorldBase` (queue + tài nguyên + version) |
| Unique constraint | Không cần; dùng optimistic version |
| Failure behavior | `count = 0` → 409 "Căn cứ vừa được cập nhật"; thiếu tài nguyên → 400; đang tham chiến → 409 |
| Retry behavior | Không retry nội bộ; caller/UI gọi lại. `processScheduledWorldJobs` + `advanceWorld` được gọi **trước** transaction |
| Rủi ro còn lại | P2034 (deadlock) không được bắt ở hàm này (chỉ `ensureBase` bắt P2002/P2034); không có transaction timeout riêng |

**Kết luận:** **VERIFIED** cho pattern atomic claim. Phần mở rộng type/key giữ nguyên điều kiện này.

### B. `processWorldResearch()` — `src/lib/world.ts`

| Thành phần | Nội dung |
|---|---|
| Dữ liệu được đọc | Sweep `findMany` bên ngoài tx (`activeResearchKey != null`, `researchCompletesAt <= now`, `take: 100`); trong tx đọc lại `base` tươi |
| Điều kiện cập nhật | `updateMany where { id, version: base.version, activeResearchKey: K, activeResearchLevel: L, researchCompletesAt: { lte: now } }` |
| Atomic operation | Claim clear pointer + `version + 1` trong tx, sau đó `worldResearch.upsert` trong **cùng tx** |
| Dữ liệu được ghi | `WorldBase` pointer = null; `WorldResearch.level` |
| Unique constraint | `@@unique([baseId, researchKey])` |
| Failure behavior | Nếu state candidate ≠ base tươi → `return false`; lỗi khác → catch, `failed++`, log console |
| Retry behavior | Bản ghi vẫn `researchCompletesAt <= now` → được sweep ở chu kỳ sau (cron hoặc snapshot) |
| Rủi ro còn lại | **VERIFIED DEFECT:** `upsert.update = { level }` ghi đè không điều kiện → có thể hạ cấp level nếu worker cũ retry. Chưa có guard `existing.level < L`. |

**Kết luận:** Claim an toàn (**VERIFIED**); ghi level **chưa an toàn** → phải sửa ở Phase 3C (xem §2.4.3).

### C. `processScheduledWorldJobs()` — phần claim `WorldJob`

| Thành phần | Nội dung |
|---|---|
| Dữ liệu được đọc | `worldJob.findMany` (`runAt <= now`, status PENDING hoặc RUNNING stale), `take: 20` |
| Điều kiện cập nhật | `updateMany where { id, runAt <= now, OR: [PENDING, RUNNING có lockedAt cũ] }` → `status: RUNNING, lockedAt: now, attempts++` |
| Atomic operation | Claim trước, settlement trong `prisma.$transaction` riêng |
| Dữ liệu được ghi | `WorldJob.status/lockedAt/attempts`; sau đó participation rewards, event status |
| Unique constraint | Không có; claim bằng điều kiện trạng thái |
| Failure behavior | `claim.count !== 1` → `continue`; lỗi settlement → catch, attempts tăng, lock stale sau `JOB_LOCK_TIMEOUT_MS` |
| Retry behavior | Stale lock được nhặt lại; `MAX_JOB_ATTEMPTS = 5` |
| Rủi ro còn lại | Các sub-job khác (map, training, healing, scout, march, attack) dùng pattern tương tự version/states; `take: 100` cố định tổng quát |

**Kết luận:** **VERIFIED** cho cơ chế claim của `WorldJob`; Không khẳng định mọi sub-job đều có claim riêng — phần lớn dùng version guard trên `WorldBase`.

### D. `performWorldBuildingAction()` — `src/lib/world.ts`

| Thành phần | Nội dung |
|---|---|
| Dữ liệu được đọc | `base`, danh sách `WorldBuilding`, bản ghi tại `plotIndex`, config công trình |
| Điều kiện cập nhật | Với BUILD: `updateMany where { id, version, activePvpAttackId: null, wood >= cost, stone >= cost }`; UPGRADE_CASTLE/WALL thêm điều kiện `pendingLevel: null` |
| Atomic operation | Trừ tài nguyên + `version + 1` một lượt, rồi `worldBuilding.create` |
| Dữ liệu được ghi | `WorldBase`, `WorldBuilding` (hoặc pending level) |
| Unique constraint | `@@unique([baseId, plotIndex])` |
| Failure behavior | `count = 0` → 400/409; P2002 khi create → 409 qua `isWorldUniqueConstraintError` |
| Retry behavior | Client gọi lại; không retry nội bộ |
| Rủi ro còn lại | Chi phí BUILD lấy từ `baseBuildings.length` đọc trước tx — nhưng version guard từ chối request cũ nên không trùng chi phí. Không có timeout riêng. |

**Kết luận:** **VERIFIED**.

### E. `advanceWorld()` — phần reward ledger

| Thành phần | Nội dung |
|---|---|
| Dữ liệu được đọc | `base`, buildings, **`existingRewardKeys` bên ngoài tx**, `progress` tính từ timestamp |
| Điều kiện cập nhật | `updateMany WorldBase where { id, version }` |
| Atomic operation | Update resources + `lastSimulatedAt` + `version + 1`; sau đó `createMany WorldBuildingReward` trong cùng tx |
| Dữ liệu được ghi | `WorldBase`, `WorldBuildingReward` |
| Unique constraint | `@@unique([buildingId, level])` |
| Failure behavior | `updated.count !== 1` → `return null` → vòng lặp retry; **P2002 từ `createMany` không được bắt** |
| Retry behavior | Tối đa 5 lần cho version conflict; không retry cho P2002 |
| Rủi ro còn lại | Hai worker cùng tính `dueRewards` → worker thứ hai P2002 → lỗi lan ra caller. Không dùng `skipDuplicates` để vẫn tương thích SQLite (đã ghi trong handoff). |

**Kết luận:** Idempotency **cơ bản VERIFIED** nhờ unique constraint; failure handling **PROPOSED cải tiến** (bắt P2002 và retry như version conflict).

### F. PvP defeat — `processWorldBaseAttacks()`

| Thành phần | Nội dung |
|---|---|
| Dữ liệu được đọc | Attack row, attacker/defender base, buildings, research levels (trong tx) |
| Điều kiện cập nhật | Claim `updateMany status IN_TRANSIT → RESOLVING`; lock `activePvpAttackId === id` trên cả hai base; `updateMany` theo `version` |
| Atomic operation | Claim + delete con + reset defender + ghi occupation trong **một tx** |
| Dữ liệu được ghi | Xóa `WorldBuilding`, `WorldResearch`, `WorldExploration`; cập nhật `WorldBase` attacker/defender; `WorldBaseOccupation` |
| Unique constraint | Không có riêng; claim bằng status + version |
| Failure behavior | Throw → rollback tx → attack trở lại `IN_TRANSIT` (chưa RESOLVED) → log failed |
| Retry behavior | Được sweep ở cron/snapshot sau |
| Rủi ro còn lại | Research đang chạy bị clear, **không hoàn tài nguyên** — hành vi hiện tại đã VERIFIED |

### G. Hành vi PostgreSQL / Prisma tổng hợp

| Chủ đề | Kết luận có bằng chứng |
|---|---|
| Isolation level | Không có `isolationLevel` nào trong repo → PostgreSQL mặc định **READ COMMITTED** |
| Concurrent `updateMany` | `UPDATE ... WHERE version = v` trên cùng row: transaction thứ hai chờ transaction đầu commit, rồi condition không khớp → `count = 0`. Không cần SERIALIZABLE. |
| Row-level locking | PostgreSQL khóa row trong `UPDATE`; Prisma không expose lock chi tiết, nhưng `updateMany` có điều kiện đóng vai trò compare-and-swap |
| Transaction timeout | Không có `maxWait`/`timeout` trong `$transaction`. Cron route `maxDuration = 60`; snapshot route không có maxDuration riêng |
| Deadlock / P2034 | Chỉ `ensureBase` bắt P2002/P2034 và retry 5 lần. Các flow khác để lỗi lan lên route → 409/500 |
| Worker tiếp tục sau khi worker khác claim | Không: `count = 0` → return false / throw. Trừ defect ghi level ở §B |
| Kết luận | **Không tự động an toàn vì có `version`** — an toàn chỉ khi mọi ghi đều nằm trong cùng tx và condition được kiểm tra đúng |

---

## 2.4.3. Research Completion Correctness

### A. Sequence mở rộng `processWorldResearch()` cho hai loại research

1. Sweep `WorldBase` có `activeResearchKey != null` **hoặc** `activeCivilizationTechKey` (nếu dùng field riêng — nhưng thiết kế cuối dùng chung `activeResearchKey`) và `researchCompletesAt <= now`, `take: 100`, order by `researchCompletesAt asc`.
2. Đọc `activeResearchType` + key + level + startedAt + completesAt từ candidate.
3. Validate: `"WORLD"` ⇒ key ∈ `WORLD_RESEARCH_KEYS`; `"CIVILIZATION"` ⇒ key ∈ `CIVILIZATION_TECH_KEYS`. Sai → log failed, bỏ qua.
4. Gọi `advanceWorld(userId, now)` như hiện tại (đã increment version).
5. Trong `prisma.$transaction`: đọc lại `base` tươi; so sánh state; atomic `updateMany` clear pointer theo `version`.
6. Ghi level vào bảng đúng: `WorldResearch` (`baseId + researchKey`) hoặc `CivilizationResearch` (`userId + techKey`) — **có guard chống giảm level**.
7. Commit. Bước 6 thất bại → rollback cả claim.

### B. Guard chống giảm level — đề xuất Prisma-only

```ts
// Trong cùng transaction sau khi claim thành công:
const current = await tx.civilizationResearch.findUnique({
  where: { userId_techKey: { userId, techKey: key } },
  select: { level: true },
});
if (!current) {
  await tx.civilizationResearch.create({
    data: { userId, techKey: key, level: targetLevel, completedAt: now },
  });
} else if (current.level < targetLevel) {
  await tx.civilizationResearch.update({
    where: { userId_techKey: { userId, techKey: key } },
    data: { level: targetLevel, completedAt: now },
  });
}
// current.level >= targetLevel → không ghi gì (worker cũ retry vô hại)
```

Áp dụng tương tự cho `WorldResearch` (thay thế `upsert.update: { level }` hiện tại). Điều kiện `current.level < targetLevel` nằm trong transaction; hai worker cùng target ghi cùng giá trị nên vô hại. Không cần raw SQL.

### C. Failure scenarios

| Scenario | Kết quả mong muốn | Cơ chế |
|---|---|---|
| Hai worker cùng research, cùng target level | Chỉ một claim; level ghi đúng một lần | `updateMany version + state` |
| Worker cũ retry sau worker mới (target 2, current 3) | Không hạ cấp | Guard `current.level < targetLevel` |
| Bản ghi level đã lớn hơn target | Bỏ qua ghi | Guard như trên |
| Upsert gặp unique conflict | Không duplicate; retry đọc lại | `@@unique` + findUnique trước ghi |
| Rollback sau claim | Pointer vẫn còn; sweep sau retry | Claim + ghi trong cùng tx |
| `activeResearchType` sai/config thiếu | Không ghi level, log failed | Validate bước 3 |

**Kết luận:** Sequence **PROPOSED**; guard chống giảm level là **bắt buộc** và là sửa lỗi so với Phase 2.3.

---

## 2.4.4. Snapshot Scheduler Load Audit

### A. Một GET `/api/world` kích hoạt哪些 job

`loadWorldSnapshot()` gọi `processScheduledWorldJobs(now)` → lần lượt:
`ensureDailyWorldEvents` → `processWorldResearch` → `processWorldMapOperations` (node expiry/respawn, map marches, returns) → `processWorldTraining` → `processWorldHealing` → `processWorldScoutMissions` → `processWorldMarches` → `processWorldBaseAttacks` → due `WorldJob` (tối đa 20).

### B. Đánh giá vận hành

| Câu hỏi | Trả lời có bằng chứng |
|---|---|
| Hai snapshot cùng lúc xử lý cùng nhóm job? | Có thể chọn cùng candidate, nhưng các luồng có claim/version guard nên chỉ một bên commit ghi |
| Job nào đã có atomic claim? | `WorldJob` (status→RUNNING); research (version + state); base attack (status→RESOLVING) |
| Job nào chỉ đọc rồi ghi? | `ensureDailyWorldEvents` dùng `upsert` (idempotent); các sweep khác dùng `updateMany` theo version/status |
| Query quá nhiều khi nhiều người truy cập? | Mỗi snapshot chạy ~9 nhóm job, mỗi nhóm `take: 100` → tải tăng tuyến theo số request, dù phần lớn candidate đã được claim |
| `take: 100` có gây đói job cũ? | Một bản ghi invalid lặp trong top 100 chiếm chỗ mỗi sweep; có thể làm chậm các bản ghi khác. Không có bằng chứng nó xảy ra hiện tại |
| Snapshot có thể vượt thời gian? | Có rủi ro: nhiều transaction tuần tự trong một request; snapshot route không có `maxDuration` riêng (cron có 60s) |

### C. So sánh ba lựa chọn (không tự thay đổi hiện tại)

| Lựa chọn | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Giữ scheduler trong snapshot | Người chơi thấy kết quả ngay; đã VERIFIED | Tải tăng theo request; rủi ro timeout request | **Giữ làm mặc định** |
| Chuyển hết sang cron | Snapshot nhẹ | Offline/low-traffic thế giới chậm cập nhật; thay đổi hành vi hiện tại | Khuyến nghị chỉ khi có đo lường tải |
| Giữ settlement cần ngay (research/training/healing) ở snapshot, phần nặng sang cron | Cân bằng | Cần tách hàm → thay đổi kiến trúc | `PENDING APPROVAL` nếu muốn làm |

**Đề xuất giới hạn tải không đổi kiến trúc:** thêm rate limit cho `/api/world` tương tự `/api/world/entities` (`src/lib/rate-limit.ts` đã có), và đo thời gian `processScheduledWorldJobs` trước khi tối ưu sâu hơn. **`PROPOSED`**.

---

## 2.4.5. Ownership và PvP Decision Analysis

### A. Hành vi đã xác minh

- PvP defeat: `worldResearch.deleteMany({ where: { baseId } })` — VERIFIED.
- PvP defeat: `WorldBase` bị cập nhật `activeResearchKey/Level/researchCompletesAt = null`, training/healing clear, marchActive false — VERIFIED.
- `Civilization*` models chưa tồn tại — VERIFIED.
- `User` — `WorldBase` là 1-1 (`WorldBase.userId @unique`, `onDelete: Cascade`) — VERIFIED trong schema.
- Không có `worldBase.delete` — VERIFIED.

### B. Hai lựa chọn gameplay

| Tiêu chí | A — Giữ civilization sau PvP defeat | B — Reset một phần sau PvP defeat |
|---|---|---|
| Database | Không thêm lệnh xóa; model thuộc `User` sống qua reset | Cần thêm logic reset level/research/milestone theo base/user |
| Cân bằng | Người thua vẫn giữ tiến trình Civilization → giảm tổn thất | Tương đương mức reset `WorldResearch` hiện tại → khắc nghiệt hơn |
| Phục hồi sau thất bại | Nhanh; chỉ mất building/research thường | Chậm; mất cả đầu tư dài hạn |
| Giá trị progression | Cao, đầu tư dài hạn có ý nghĩa | Thấp hơn, người chơi có thể ngại đầu tư |
| Exploit/farming | Không tạo exploit mới; nhưng khác biệt với `WorldResearch` bị xóa | Có thể farm/thao túng nếu reset chọn lọc không rõ ràng |
| Độ phức tạp | Thấp | Trung bình (định nghĩa phần nào reset, phần nào giữ) |

**Khuyến nghị kỹ thuật:** A (giữ), nhưng **quyết định gameplay thuộc chủ dự án** → `PENDING APPROVAL`.

| Quyết định liên quan | Trạng thái |
|---|---|
| CivilizationResearch có giữ sau PvP không? | `PENDING APPROVAL` |
| Milestone có giữ sau PvP không? | `PENDING APPROVAL` |
| Có hoàn tài nguyên research đang chạy bị hủy không? | Hiện tại **không hoàn** (VERIFIED); đổi hay không → `PENDING APPROVAL` |

---

## 2.4.6. Final Schema Audit

Schema tối thiểu cho Phase 3 (sau khi phê duyệt) — giữ nguyên Phase 2.3, loại bỏ field dự phòng:

| Model / Field | Cần ở Phase 3? | Lý do |
|---|---|---|
| `PlayerCivilization.id`, `userId @unique` | CÓ | Ownership 1-1, chống duplicate |
| `civilizationId`, `civilizationLevel`, `selectedAt` | CÓ | Hiển thị & bonus engine |
| `lastSwitchAt`, `switchCount`, `version` | CÓ | Cooldown, giới hạn, concurrent switch |
| `CivilizationResearch.userId/techKey/level/completedAt` | CÓ | Research + lịch sử gần nhất |
| `CivilizationMilestoneProgress.userId/stageId/achievedAt/rewardGranted` | CÓ | Milestone + idempotency thưởng |
| `WorldBase.activeResearchType @default("WORLD")` | CÓ | Bắt buộc để phân loại queue; bảo vệ row cũ |
| `WorldBase.activeResearchStartedAt DateTime?` | **CÓ THỂ TRÌ HOÃN** | Chỉ phục vụ UI timer; research chạy được với `researchCompletesAt`. `PENDING APPROVAL` đưa vào Phase 3E hay không |
| Bảng research history riêng | KHÔNG | Chưa phê duyệt; level cao nhất + completedAt là đủ cho Phase 3 |

**Kiểm tra schema Phase 2.3:**
- Relation hai chiều: `User.playerCivilization / civilizationResearches / civilizationMilestones` ↔ các model có `user User @relation(...)` — hợp lệ.
- Không có `@@index` trùng `@@unique` — hợp lệ.
- `onDelete: Cascade` từ `User` — hợp lệ; không dùng `SetNull`.
- `civilizationLevel` derived từ milestone — phải ghi milestone trước rồi set level trong cùng tx.
- Query tech tree: master config TypeScript, không query DB theo user — hiệu quả.

**Kết luận:** Schema Phase 2.3 **hợp lệ**; một field (`activeResearchStartedAt`) có thể trì hoãn. **Không thêm field dự phòng khác.**

---

## 2.4.7. Bonus Implementation Gate

| Bonus | Function gốc / Call site | Điểm áp | Trùng / PvP | Trạng thái Phase 3 |
|---|---|---|---|---|
| Rome build time | `worldBuildingUpgradeSeconds`, `worldCastleUpgradeSeconds` / `performWorldBuildingAction` | Nhân vào seconds trước `completesAt` | Không trùng | **READY FOR PHASE 3** |
| Rome build cost | `worldBuildCostForCount`, `worldBuildingUpgradeCost` / build + upgrade | Nhân vào cost trước `>=` check | Không trùng | **READY FOR PHASE 3** |
| Rome infantry power | `calculateCounterPower` / 2 luồng PvP | Nhân sức mạnh bộ binh | **Ảnh hưởng PvP** | **PENDING APPROVAL** |
| China food production | `calculateWorldProgress` (foodRate) / `advanceWorld` | Nhân rate trước cap warehouse | Không trùng | **READY FOR PHASE 3** |
| China hospital capacity | `worldHospitalCapacity` / `admitWoundedTroops`, snapshot | Nhân capacity | Không trùng | **READY FOR PHASE 3** |
| Egypt node yield | `collectResourceNode` / GATHER + expiry | Nhân `yieldPerMinute` trong `generated`, trước `granted` cap | Không trùng | **PENDING APPROVAL** (call path VERIFIED, chờ bật) |
| Greece research speed | duration calc trong `startWorldResearch` | Chia duration | Chưa rõ phạm vi 1 hay 2 loại research | **PENDING APPROVAL** |
| Greece scout range | `worldViewRadiusMeters` / server + client | Nhân radius | Dùng chung config | **READY FOR PHASE 3** |
| Persia march capacity | **Không tồn tại** | — | — | **BLOCKED / DISABLED** |
| Viking march speed | `worldMapTravelMilliseconds` / dispatch | Chia ms rồi re-clamp 30s–2h | Không trùng | **READY FOR PHASE 3** |

**Unique Building march capacity:** giữ **DISABLED** (trùng Persia + không có hệ thống nền). Không tự bật bonus PvP.

---

## 2.4.8. Phase 3 Scope Lock

| Giai đoạn | Phạm vi | Dependency | Đánh giá |
|---|---|---|---|
| **3A — Database foundation** | 3 Prisma models, relation trên `User`, 2 field trên `WorldBase` (`activeResearchType` bắt buộc; `activeResearchStartedAt` tùy duyệt), migration additive, kiểm tra trước/sau | Phê duyệt ownership + research queue | Hợp lý; phải chờ phê duyệt |
| **3B — Backend foundation** | `src/lib/civilizations.ts`, config versioning, ownership/selection, snapshot integration, bonus engine cơ bản (chỉ bonus READY) | 3A | Hợp lý |
| **3C — Research** | Shared queue 2 loại, `CivilizationResearch`, completion có **guard chống giảm level**, offline qua scheduler hiện có, concurrency protection | 3A + 3B | Hợp lý; đây là chỗ sửa defect §2.4.3 |
| **3D — Progression** | Milestone, `civilizationLevel` derived, reward idempotency, switching rules | 3B + 3C | Hợp lý; switching cần cooldown đã duyệt |
| **3E — Frontend** | Tab civilization, Overview, Tech tree, Research progress, Progression UI | 3B–3D | Hợp lý; UI gộp màn hình chờ duyệt |

**Không mở rộng sang Unique Building** khi chưa phê duyệt. Visual Variant được ưu tiên nhưng cũng cần phê duyệt (xem §2.4.9).

---

## 2.4.9. CIVILIZATION PROJECT OWNER APPROVAL

> Chỉ liệt kê quyết định gameplay mà chủ dự án thực sự cần chọn. Các vấn đề đã chứng minh bằng source (research queue, snapshot path, castle cap, PvP reset hiện tại, view radius, travel time, node yield point) **không** nằm ở đây.

| Quyết định | Phương án A | Phương án B | Khuyến nghị kỹ thuật | Ảnh hưởng gameplay | Ảnh hưởng DB | Bị block nếu chưa chọn |
|---|---|---|---|---|---|---|
| 1. Ownership civilization | Thuộc `User` | Thuộc `WorldBase` | A | Giữ tiến trình qua PvP/base reset | Field `userId` vs `baseId` trên 3 model | 3A, ERD, schema |
| 2. PvP defeat với civilization/research/milestone | Giữ toàn bộ | Reset một phần như `WorldResearch` | A | Độ khắc nghiệt, giá trị đầu tư dài hạn | Có cần lệnh reset bổ sung không | 3A, 3D |
| 3. Hoàn tài nguyên research bị hủy khi thua PvP | Giữ hành vi hiện tại (không hoàn) | Hoàn lại tài nguyên | Giữ hiện tại | Cân bằng tài nguyên | Không đổi schema | 3D |
| 4. Greece research speed phạm vi | Chỉ `WorldResearch` | Cả `WorldResearch` + `CivilizationResearch` | Chỉ WorldResearch trước | Tốc độ phát triển civ | Không đổi schema | 3C |
| 5. Rome infantry power ảnh hưởng PvP | Không bật | Bật | Không bật | Thay đổi cân bằng PvP | Không đổi schema | Bonus engine |
| 6. Cooldown / giới hạn đổi / chi phí | 7 ngày / 3 lần / tài nguyên game | Tùy thông số khác | 7 ngày / 3 lần / không A2Coin | Tần suất swap bonus | Field đã có sẵn | 3D |
| 7. Research history | Level cao nhất + `completedAt` | Bảng history riêng | Level cao nhất | Audit | Thêm bảng nếu chọn B | 3A, 3C |
| 8. Visual Variant hay Unique Building trước | Visual Variant trước | Unique Building ngay | Visual Variant | Có/không gameplay mới | Thêm building type nếu chọn B | 3E / 3A |
| 9. `activeResearchStartedAt` đưa vào Phase 3A hay trì hoãn 3E | Đưa ngay | Trì hoãn | Trì hoãn | Chỉ ảnh hưởng UI timer | 1 cột trên `WorldBase` | 3A |
| 10. Gộp 7 màn hình UI | Giữ 7 màn hình | Gộp thành 5 | Gộp (Overview+Bonuses, Progress+Unique Buildings) | Luồng chơi | Không đổi | 3E |

**Không đưa vào danh sách phê duyệt:** research queue A/B (đã chốt kỹ thuật), snapshot scheduler path (VERIFIED), Castle cap 20 (VERIFIED), PvP reset hành vi hiện tại (VERIFIED), march capacity (BLOCKED — cần xây hệ thống nền, không phải lựa chọn gameplay).

---

## 2.4.10. Final Readiness Checklist

| Hạng mục | Trạng thái | Bằng chứng / lý do |
|---|---|---|
| Transaction behavior phân tích đầy đủ | **PASS** | 6 transaction đã map rõ đọc/điều kiện/ghi/failure/retry |
| Research level không giảm / không cấp trùng | **BLOCKED (cần sửa)** | Guard `existing.level < targetLevel` chưa có trong source; Phase 3C phải sửa |
| Scheduler rủi ro vận hành | **PASS với khuyến nghị** | Có claim/version; rủi ro tải cần đo + rate limit |
| Schema proposal hợp lệ | **PASS (điều kiện phê duyệt ownership)** | Relation hai chiều, không duplicate index |
| Ownership & PvP lifecycle có quyết định rõ | **PENDING APPROVAL** | 3 quyết định đầu trong §2.4.9 |
| Bonus chưa xác minh không bị READY | **PASS** | Persia BLOCKED; Rome PvP & Greece speed PENDING |
| Phase 3 scope có dependency rõ | **PASS** | 3A→3B→3C→3D→3E |
| Castle Lv15 | **PASS** | Cap = 20 VERIFIED |
| March capacity | **BLOCKED** | Không có hệ thống nền |
| Quyết định gameplay ảnh hưởng schema | **PENDING APPROVAL** | §2.4.9 |

## Kết luận duy nhất

**NOT READY FOR PHASE 3.**

Lý do cụ thể:
1. **Guard chống giảm level chưa tồn tại** trong `processWorldResearch()` — phải thiết kế và implement ở Phase 3C trước khi bật CivilizationResearch; không thể coi research completion là an toàn.
2. **10 quyết định gameplay** trong `CIVILIZATION PROJECT OWNER APPROVAL` chưa được chủ dự án chọn; 3 quyết định đầu (ownership, PvP reset, hoàn tài nguyên) ảnh hưởng trực tiếp schema và lifecycle.
3. **March capacity bị BLOCKED** — không xây bonus/Unique Building dựa trên hệ thống không có.
4. Reward ledger P2002 chưa được xử lý graceful — cần đưa vào Phase 3A/3C checklist.

Phần kỹ thuật đã đủ chi tiết để triển khai sau khi các mục trên được giải quyết. Không tự chuyển trạng thái thành `APPROVED`; không triển khai Phase 3 hoặc Phase 4; không có source code, `schema.prisma`, migration hay database nào bị thay đổi.
