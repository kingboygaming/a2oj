# A2 KINGDOM — PHASE 3A IMPLEMENTATION PLAN (DATABASE FOUNDATION)

> **Trạng thái:** Chỉ lập kế hoạch triển khai. Không viết source code, không sửa `schema.prisma`, không tạo migration, không thay đổi database.
> **Nguồn quyết định:** Owner Approval trực tiếp (10/10 APPROVED trong phiên review), `A2_KINGDOM_PHASE3_PRE_IMPLEMENTATION_AUDIT.md`, `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md`.
> **Mục tiêu Phase 3A:** Thiết lập nền tảng database cho Civilization System theo đúng quyết định Owner, additive, không mất dữ liệu cũ.

---

## 1. Executive Summary

Tất cả 10 quyết định D-01…D-10 đã được Owner phê duyệt trực tiếp. Phase 3A có đủ điều kiện quyết định để lập kế hoạch schema.

Phạm vi Phase 3A:
- Thêm **3 Prisma model**: `PlayerCivilization`, `CivilizationResearch`, `CivilizationMilestoneProgress`.
- Thêm **2 cột trên `WorldBase`**: `activeResearchType` (default `"WORLD"`) và `activeResearchStartedAt` (nullable).
- Thêm **3 relation field trên `User`**.
- Không thêm bảng research history (D-07 = A).
- Không thêm building type mới (D-08 = A — Visual Variant trước).
- Không dùng A2Coin, không dùng `switchCount`, không dùng cooldown cố định (D-06).

**Readiness:** `READY WITH CONDITIONS` — được phép lập kế hoạch và chuẩn bị migration, nhưng **không tự động được apply migration trong phiên này**; cần kiểm tra dữ liệu trước/sau và xác nhận một điểm gameplay còn mở (xem §11).

---

## 2. Approved Decision Inputs

| Decision | Owner approval | Ảnh hưởng trực tiếp tới Phase 3A |
|---|---|---|
| D-01 = Option A | APPROVED | Cả 3 model dùng `userId`; relation trên `User` |
| D-02 = Option C | APPROVED | Reset toàn bộ progress khi thua PvP →Phase 3D, nhưng schema phải lưu đủ để xóa/reset |
| D-03 = Option A | APPROVED | Không tạo `ResearchRefund` ledger |
| D-04 = Option A | APPROVED | Không đổi `startWorldResearch` duration calc ở 3A |
| D-05 = Option A | APPROVED | Không đưa infantry power vào bonus engine; không đổi `calculateCounterPower` |
| D-06 = rule | APPROVED | Giữ `lastSwitchAt`; **không** giữ `switchCount`; không cooldown; miễn phí, không giới hạn; chỉ đổi khi bị chiếm địa điểm + mất tài nguyên |
| D-07 = Option A | APPROVED | `CivilizationResearch` lưu `level` + `completedAt`; không bảng history |
| D-08 = Option A | APPROVED | Không thêm `buildingType`; chỉ Visual Variant ở 3E |
| D-09 = Option A | APPROVED | Thêm `activeResearchStartedAt DateTime?` vào `WorldBase` ngay trong 3A |
| D-10 = Option B | APPROVED | Gộp UI ở 3E; không ảnh hưởng schema 3A |

---

## 3. Verified Baseline

Bằng chứng source/schema hiện tại:

| Thành phần | Bằng chứng |
|---|---|
| `User`–`WorldBase` | `prisma/schema.prisma`: `User.worldBase WorldBase?`, `WorldBase.userId @unique`, `onDelete: Cascade` |
| `WorldBase` research fields | `activeResearchKey`, `activeResearchLevel`, `researchCompletesAt`, `version` |
| `WorldBase` march flag | `marchActive Boolean @default(false)` |
| Research keys | `src/lib/world-research.ts`: 4 keys `MILITARY_TIER`, `PRODUCTION_EFFICIENCY`, `RESEARCH_SPEED`, `FIELD_MEDICINE` |
| Building types | `src/lib/world-buildings.ts`: 16 loại; `WORLD_PLOT_LIMIT = 10_000` |
| PvP defeat | `src/lib/world.ts` `processWorldBaseAttacks()`: `worldResearch.deleteMany`, clear research pointer, reset resources 350/250, relocate base |
| Scheduler | `processScheduledWorldJobs()` được gọi từ cron snapshot và nhiều action |
| Model count | `prisma/schema.prisma`: 53 models, 4 enums |
| Civilization | Không có trong schema, source, migrations hay UI |

---

## 4. Final Schema Proposal (chỉ là đề xuất)

### 4.1. Bổ sung trên `User` (model hiện có)

```prisma
// Thêm vào model User:
playerCivilization       PlayerCivilization?
civilizationResearches   CivilizationResearch[]
civilizationMilestones   CivilizationMilestoneProgress[]
```

### 4.2. `PlayerCivilization`

| Field | Kiểu | Nullable | Default | Mục đích |
|---|---|---|---|---|
| `id` | `String @id @default(cuid())` | No | — | Primary key |
| `userId` | `String @unique` | No | — | 1-1 với `User`; ownership theo D-01 |
| `civilizationId` | `String` | No | — | Mã nền văn minh hiện tại |
| `civilizationLevel` | `Int` | No | `1` | Cấp Civilization; derived từ milestone |
| `selectedAt` | `DateTime` | No | `@default(now())` | Thời điểm chọn ban đầu |
| `lastSwitchAt` | `DateTime?` | Yes | `null` | Audit lần đổi gần nhất theo D-06 |
| `createdAt` | `DateTime` | No | `@default(now())` | Tạo bản ghi |
| `updatedAt` | `DateTime` | No | `@updatedAt` | Cập nhật bản ghi |

**Quan hệ:**
```prisma
user User @relation(fields: [userId], references: [id], onDelete: Cascade)
```

**Constraint/index:**
- `@@unique([userId])` — hoặc dùng `userId @unique` như trên; **không** tạo thêm index trùng.
- Không có `switchCount`, không có cooldown field, không có `version` (D-06 giữ tối giản). Concurrent switch dùng atomic update trên `lastSwitchAt` trong transaction.

### 4.3. `CivilizationResearch`

| Field | Kiểu | Nullable | Default | Mục đích |
|---|---|---|---|---|
| `id` | `String @id @default(cuid())` | No | — | Primary key |
| `userId` | `String` | No | — | Ownership theo User |
| `techKey` | `String` | No | — | Config key từ TypeScript |
| `level` | `Int` | No | `0` | Level đã hoàn thành cao nhất |
| `completedAt` | `DateTime?` | Yes | `null` | Thời điểm hoàn thành gần nhất |
| `createdAt` | `DateTime` | No | `@default(now())` | Tạo bản ghi |
| `updatedAt` | `DateTime` | No | `@updatedAt` | Cập nhật bản ghi |

**Constraint:**
```prisma
@@unique([userId, techKey])
```
Không thêm `@@index([userId, techKey])` riêng; unique đã tạo index prefix. Không bảng history (D-07 = A).

### 4.4. `CivilizationMilestoneProgress`

| Field | Kiểu | Nullable | Default | Mục đích |
|---|---|---|---|---|
| `id` | `String @id @default(cuid())` | No | — | Primary key |
| `userId` | `String` | No | — | Ownership theo User |
| `stageId` | `String` | No | — | Config key (`"STAGE_3"`), không enum |
| `achievedAt` | `DateTime` | No | `@default(now())` | Thời điểm đạt cấp |
| `rewardGranted` | `Boolean` | No | `false` | Idempotency thưởng |
| `createdAt` | `DateTime` | No | `@default(now())` | Tạo bản ghi |

**Constraint:**
```prisma
@@unique([userId, stageId])
```

### 4.5. Bổ sung trên `WorldBase`

| Field | Kiểu | Default | Mục đích |
|---|---|---|---|
| `activeResearchType` | `String` | `"WORLD"` | Phân loại queue: `WORLD` / `CIVILIZATION`; default bảo vệ row cũ |
| `activeResearchStartedAt` | `DateTime?` | `null` | Thời điểm bắt đầu research theo D-09 = A |

Không đổi tên/xóa `activeResearchKey`, `activeResearchLevel`, `researchCompletesAt`.

### 4.6. ERD (khớp schema đề xuất)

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

> Không có edge trực tiếp từ `PlayerCivilization` tới research/milestone trong ERD vì cả ba cùng thuộc `User`.

---

## 5. Migration Plan (additive only)

> Chưa tạo migration. Đây là kế hoạch để Phase 3 implementation sử dụng.

### 5.1. Thứ tự

1. **Pre-flight check**
   - Đếm `User`, `WorldBase`, `WorldResearch`, `WorldBuildingReward` trước migration.
   - Kiểm tra mọi `WorldBase` có `activeResearchKey != null` → sẽ được gán `activeResearchType = "WORLD"` bằng default.
   - Backup/snapshot dev DB nếu chạy local.

2. **Schema changes**
   - Thêm 3 bảng mới với FK tới `User` (`onDelete: Cascade`).
   - Thêm 2 cột trên `WorldBase` với default/nullable như §4.5.
   - Thêm 3 relation array trên `User`.
   - Không DROP/ALTER field cũ, không reset dữ liệu, không backfill além default.

3. **Prisma generate**
   - Chạy `npm run db:generate` (dev) / generate Postgres client cho prod theo script hiện có.

4. **Post-flight check**
   - Số lượng `User`, `WorldBase`, `WorldResearch` không đổi.
   - Mọi row cũ có `activeResearchKey != null` có `activeResearchType = "WORLD"`.
   - `GET /api/world` vẫn load được base cũ.

### 5.2. Rollback

| Loại | Hành động |
|---|---|
| Rollback code | Deploy code cũ; giữ schema mới (vô hại vì default) |
| Rollback schema | **Không drop bảng nếu đã có dữ liệu Civilization**; chỉ rollback khi có backup + kiểm toán |
| Rollback dữ liệu | Không tự động; không xóa progress người chơi |

---

## 6. Data Lifecycle Theo Owner Decisions

| Sự kiện | Hành vi cần implement ở phase sau | Ghi chú Phase 3A |
|---|---|---|
| Chọn Civilization lần đầu | Tạo `PlayerCivilization` với `userId`, `civilizationId`, level 1 | Schema hỗ trợ |
| Thua PvP (D-02 C) | Reset toàn bộ Civilization progress: xóa `CivilizationResearch`, `CivilizationMilestoneProgress`; set `civilizationLevel = 1`; giữ `civilizationId` trừ khi Owner yêu cầu reselect | Cần clarify §11; schema lưu đủ để reset |
| Refund (D-03 A) | Không hoàn tài nguyên research bị hủy | Không tạo ledger |
| Đổi Civilization (D-06) | Chỉ khi có `WorldBaseOccupation` với `formerOwnerUserId = userId` + resource loss mặc định; miễn phí, không giới hạn; update `civilizationId`, `lastSwitchAt` | Không có `switchCount`; atomic update dùng `lastSwitchAt` |
| Research (D-04 A) | Greece speed chỉ WorldResearch | Không đổi duration calc ở 3A |
| PvP bonus (D-05 A) | Rome infantry power giữ disabled | Không đụng `calculateCounterPower` |

---

## 7. Phase 3A Implementation Tasks (khi được phép triển khai)

| Task | File/module dự kiến | Hành vi |
|---|---|---|
| Thêm model/schema | `prisma/schema.prisma` | Theo §4 |
| Tạo migration | `prisma/migrations/<timestamp>_civilization_foundation/migration.sql` | Additive, theo §5 |
| Prisma generate | package scripts | Generate client |
| Validation script | `scripts/test-civilization-phase3a.ts` (mới, khi triển khai) | Kiểm tra relation, unique, default, counts |
| Architecture sync | `docs/architecture/**` | Cập nhật ERD/changelog sau khi schema thật thay đổi |

**Không thuộc Phase 3A:**
- API `/api/world/civilization/*` (3B).
- `src/lib/civilization-bonuses.ts` (3B, chỉ bonus READY).
- `processWorldResearch` mở rộng cho `CIVILIZATION` (3C).
- Guard B-01 / P2002 B-02 (3C).
- Milestone reward, switching endpoint (3D).
- UI tab (3E).

---

## 8. Test Cases / Acceptance Criteria

| Test | Input | Expected | Module |
|---|---|---|---|
| Prisma validate | Schema mới | Không lỗi relation/unique | `prisma/schema.prisma` |
| Additive migration | DB cũ | 3 bảng mới + 2 cột; không drop | migration |
| Old base compatibility | Base có `activeResearchKey` | `activeResearchType = "WORLD"`; load snapshot OK | `WorldBase` |
| User ownership | Tạo `PlayerCivilization` | `userId` unique; xóa user cascade | Prisma |
| No duplicate | 2 request tạo civ cùng user | Một thành công, một unique error | Prisma |
| No history table | Schema sau migration | Không có bảng research history | schema |
| No switchCount | Schema sau migration | Không có field `switchCount` | `PlayerCivilization` |
| Reset-all ready | Model đủ để delete research/milestone | Có thể xóa theo `userId` | schema |
| startedAt field | `WorldBase` mới | Có `activeResearchStartedAt DateTime?` | schema |
| Data counts | Trước/sau migration | `User`, `WorldBase`, `WorldResearch` không đổi | DB check |

---

## 9. Dependencies Sang Các Phase Sau

| Phase | Dependency từ Phase 3A | Blocker kỹ thuật |
|---|---|---|
| 3B Backend | Model + relation + `WorldBase` columns | B-03 march capacity (chỉ nếu bật bonus),auth pattern hiện có |
| 3C Research | `activeResearchType`, `activeResearchStartedAt`, `CivilizationResearch` | **B-01 OPEN**, **B-02 OPEN** |
| 3D Progression | `CivilizationMilestoneProgress`, reset-all schema, D-06 fields | D-06 đã approved; cần implement reset + switch rule |
| 3E Frontend | Snapshot fields, D-10 UI merge, D-08 Visual Variant | D-08 approved (no schema change) |

---

## 10. Risks & Open Questions

| ID | Risk / question | Severity | Handling |
|---|---|---|---|
| R-1 | Reset toàn bộ có xóa luôn `civilizationId` (buộc chọn lại) không? Owner chưa nói rõ. | MEDIUM | Mặc định plan: giữ `civilizationId`, reset level/progress. Cần Owner xác nhận nếu muốn reselect. |
| R-2 | D-06 eligibility: dùng bất kỳ `WorldBaseOccupation` nào của user, hay chỉ `status = ACTIVE`? Owner nói “bị chiếm địa điểm” nhưng không nói trạng thái occupation. | MEDIUM | Mặc định plan: tồn tại bản ghi occupation với `formerOwnerUserId = userId`. Cần confirm trong 3D. |
| R-3 | Concurrent switch khi không có `version` field. | LOW | Dùng `updateMany where { userId, lastSwitchAt: expected }` trong transaction; nếu expected null thì atomic. |
| R-4 | B-01/B-02 OPEN có thể làm 3C chậm lại. | HIGH | Không block 3A; phải resolve trước khi bật CivilizationResearch. |
| R-5 | Graphviz SVG placeholder chưa render thật. | LOW | Cài Graphviz khi có thể; không block schema. |

---

## 11. Phase 3A Readiness

**Status: READY WITH CONDITIONS.**

Đã đủ:
- 10/10 quyết định APPROVED.
- Schema proposal nhất quán, relation hai chiều, không duplicate index.
- Migration additive, rollback an toàn.
- Không dùng A2Coin, không switchCount, không history table, không building type mới.

Điều kiện trước khi apply migration thật:
1. Owner xác nhận R-1 (giữ hay reset `civilizationId` sau defeat) — không chặn schema, nhưng chặn logic 3D.
2. Owner xác nhận R-2 (occupation active hay any) — không chặn schema, chặn logic 3D.
3. Chạy pre/post data check theo §5.
4. Không tự động chuyển sang 3B/3C khi B-01/B-02 còn OPEN.

---

## 12. Git Diff Summary

```
git status --short:
?? A2_KINGDOM_CIVILIZATION_DESIGN.md
?? A2_KINGDOM_CIVILIZATION_DESIGN_V2.1.md
?? A2_KINGDOM_CIVILIZATION_DESIGN_V2.md
?? A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md
?? A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md
?? A2_KINGDOM_CIVILIZATION_PHASE2_ARCHITECTURE.md
?? A2_KINGDOM_PHASE3_PRE_IMPLEMENTATION_AUDIT.md
?? A2_KINGDOM_PHASE3A_IMPLEMENTATION_PLAN.md   <-- file mới
?? docs/

git diff --stat: rỗng
```

**Không có source code, `schema.prisma`, migration hay database change.**

---

## Kết luận

Phase 3A đã có implementation plan đầy đủ để chuyển sang implementation planning. Chưa có code/migration/database thay đổi. Hai điểm gameplay R-1/R-2 cần Owner xác nhận trước khi viết logic 3D, nhưng không chặn schema 3A. B-01/B-02 vẫn là blocker của 3C.
