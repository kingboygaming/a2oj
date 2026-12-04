# A2 Kingdom — Phase 3A Implementation Plan

> **Loại tài liệu:** Kế hoạch triển khai (PLAN ONLY). Không viết source code, không sửa `schema.prisma`, không tạo file migration, không chạy `prisma migrate` / `prisma db push`, không thực hiện database write, không tạo lại Graphviz diagram.
>
> **Nguồn phê duyệt (cập nhật theo yêu cầu Owner):** **câu trả lời trực tiếp của Owner trong phiên hỏi ngày 2026-11-26.** Theo chỉ thị "không sử dụng `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` nữa, hỏi trực tiếp", file đó **không còn được dùng làm nguồn trạng thái phê duyệt**. Mọi D-01…D-10 và R-1/R-2 dưới đây lấy từ lời trả lời trực tiếp, không suy diễn từ tài liệu cũ.
>
> **File này:** `A2_KINGDOM_PHASE3A_IMPLEMENTATION_PLAN_V2.md` — bản kế hoạch độc lập. Không ghi đè `A2_KINGDOM_PHASE3A_IMPLEMENTATION_PLAN.md` (file untracked cũ) vì file đó chứa tuyên bố phê duyệt không còn được dùng làm căn cứ.

---

## 1. Executive Summary

**Current readiness:**

- Công việc lập kế hoạch được phép thực hiện và hoàn tất với bản báo cáo này.
- **10/10 quyết định D-01…D-10 đã được Owner phê duyệt trực tiếp** trong phiên hỏi 2026-11-26. **R-1 và R-2 cũng đã được Owner xác nhận trực tiếp.** Đây là nguồn quyết định hợp lệ duy nhất từ giờ trở đi.
- **Phase 3A: READY WITH CONDITIONS.** Đã đủ quyết định để lập kế hoạch schema; **chưa được tự động apply migration**; **chưa được coi là đã triển khai/hoàn tất**.
- Các quyết định trực tiếp **khác khuyến nghị kiến trúc sư** được giữ nguyên theo Owner và ghi rõ ở §2.2: D-02 = Reset toàn bộ (khuyến nghị cũ: giữ civ), D-05 = Bật Rome infantry power vào PvP (khuyến nghị cũ: không bật), D-09 = Thêm `activeResearchStartedAt` ngay (khuyến nghị cũ: trì hoãn), D-06 = rule thua trận/chọn lại (không phải 7 ngày/3 lần/cooldown).

**Planning scope:**

- Thiết kế Phase 3A theo đúng lựa chọn trực tiếp: 3 model Civilization (ownership theo `User`), 2 cột trên `WorldBase`, 3 relation field trên `User`.
- Đối chiếu current-state của `prisma/schema.prisma`, migration, source và API.
- Thiết kế migration additive kèm rollback/verification; **không apply migration**.
- Đánh giá B-01…B-14 theo trạng thái kỹ thuật thực tế; R-1/R-2 đã xác nhận và được chuyển thành điều kiện đầu vào cho 3D.

**Main constraints:**

1. Provider hiện tại là **SQLite** (`prisma/schema.prisma` dòng 5–11); `prisma/migrations/` có 22 migration, `prisma/migrations-postgresql/` chỉ có `migration_lock.toml`. Provider đích cần chốt trước khi viết migration thật.
2. Không có model/migration/API/UI Civilization nào tồn tại (đã kiểm tra schema, migrations, `src/`).
3. D-02=C + R-1 (xóa/buộc chọn lại) + D-06 (thua trận → chọn lại) kéo theo yêu cầu **reset/xóa tiến trình theo `userId` và tạo lại khi chọn lại** — là logic 3D, không phải migration 3A, nhưng schema phải lưu đủ để xóa theo `userId`.
4. D-05=B (bật Rome infantry power vào `calculateCounterPower`) là thay đổi backend 3B/3C, **không đổi schema 3A**, nhưng phải đăng ký là việc cần làm, không được quên.
5. B-01 (upsert guard) và B-02 (P2002 ledger) vẫn `OPEN`; không được coi là xử lý chỉ vì có đề xuất.

**Outstanding conditions (trước khi triển khai thật):**

- Freeze schema §4 làm baseline duy nhất (loại bỏ các field/model của bản V2.1 không được Owner chọn).
- Chốt provider đích (SQLite vs PostgreSQL).
- Pre/post data check theo §5.4; không apply migration trong phiên lập kế hoạch.
- B-01/B-02 phải xử lý ở 3C trước khi bật `CivilizationResearch`; R-1/R-2 phải được mang vào thiết kế 3D.

---

## 2. Approval Verification

### 2.0 Biên bản phê duyệt trực tiếp (nguồn hợp lệ)

> Ghi nhận từ câu trả lời trực tiếp của Owner, ngày 2026-11-26. Không lấy từ `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md`, không lấy từ file plan cũ.

| ID | Câu trả lời trực tiếp của Owner | Trạng thái |
|---|---|---|
| D-01 | **Option A — User** | APPROVED |
| D-02 | **Option C — Reset toàn bộ** | APPROVED |
| D-03 | **Option A — Không hoàn** | APPROVED |
| D-04 | **Option A — Chỉ WorldResearch** | APPROVED |
| D-05 | **Option B — Bật** (Rome infantry power vào PvP) | APPROVED |
| D-06 | *"khi thất bại trước attacker và mất toàn bộ căn cứ sẽ được chọn lại"* | APPROVED (rule trực tiếp, không dùng thông số 7 ngày/3 lần/cooldown) |
| D-07 | **Option A — Không thêm history** | APPROVED |
| D-08 | **Option A — Visual Variant trước** | APPROVED |
| D-09 | **Option A — Thêm ngay ở 3A** | APPROVED |
| D-10 | **Option B — Gộp thành 5** | APPROVED |
| R-1 | **Xóa / buộc chọn lại** `civilizationId` sau defeat | CONFIRMED |
| R-2 | **Chỉ status = ACTIVE** ( occupation của user ) | CONFIRMED |

### 2.1 Bảng D-01 → D-10

| ID | Owner Choice (trực tiếp) | Approval Status | Architect Recommendation | Khác khuyến nghị? | Ảnh hưởng Phase 3A | Bằng chứng |
|---|---|---|---|---|---|---|
| D-01 | Option A — thuộc `User` | **APPROVED** | Option A | Không | `userId` trên cả 3 model; relation trên `User`; cascade từ `User` | Owner trả lời trực tiếp 2026-11-26 |
| D-02 | Option C — reset toàn bộ | **APPROVED** | Option A — giữ civ | **Có** | Schema phải cho phép xóa/reset toàn bộ progress theo `userId`; chi tiết reset ở 3D (xem R-1) | Owner trả lời trực tiếp 2026-11-26 |
| D-03 | Option A — không hoàn tài nguyên | **APPROVED** | Option A | Không | **Không** tạo `ResearchRefund` ledger | Owner trả lời trực tiếp 2026-11-26 |
| D-04 | Option A — chỉ `WorldResearch` | **APPROVED** | Option A | Không | Không đổi schema; duration calc giữ nguyên ở 3A | Owner trả lời trực tiếp 2026-11-26 |
| D-05 | Option B — bật Rome infantry power | **APPROVED** | Option A — không bật | **Có** | Không đổi schema; 3B/3C phải sửa `calculateCounterPower` + Bonus Engine | Owner trả lời trực tiếp 2026-11-26 |
| D-06 | Rule: thua trước attacker + mất toàn bộ căn cứ → chọn lại | **APPROVED** | Option A — 7 ngày/3 lần/tài nguyên game | **Có** | Không có `switchCount`, không cooldown field; "chọn lại" sau defeat (liên quan R-1/R-2) | Owner trả lời trực tiếp 2026-11-26 |
| D-07 | Option A — không thêm history | **APPROVED** | Option A | Không | Giữ 3 model; `level` + `completedAt` trên `CivilizationResearch` | Owner trả lời trực tiếp 2026-11-26 |
| D-08 | Option A — Visual Variant trước | **APPROVED** | Option A | Không | Không thêm building type; không đổi schema/placement | Owner trả lời trực tiếp 2026-11-26 |
| D-09 | Option A — thêm `activeResearchStartedAt` ngay | **APPROVED** | Option B — trì hoãn | **Có** | Thêm 1 cột `DateTime?` trên `WorldBase` ngay trong 3A | Owner trả lời trực tiếp 2026-11-26 |
| D-10 | Option B — gộp thành 5 màn hình | **APPROVED** | Option B | Không | Không đổi schema 3A; thuộc 3E | Owner trả lời trực tiếp 2026-11-26 |

**Kết luận:** 10/10 APPROVED theo lựa chọn trực tiếp của Owner. Không quyết định nào bị tự suy diễn. Không chỉnh sửa bất kỳ tài liệu phê duyệt cũ nào.

### 2.2 Lựa chọn khác khuyến nghị kiến trúc sư (được giữ nguyên)

| ID | Khuyến nghị cũ | Lựa chọn Owner | Hệ quả cần ghi nhận |
|---|---|---|---|
| D-02 | Giữ Civilization, reset một phần | Reset toàn bộ | 3D phải xóa research/milestone/civilization theo `userId`; R-1 = xóa/buộc chọn lại |
| D-05 | Không bật Rome infantry power | Bật | `calculateCounterPower()` có 2 call site PvP; Bonus Engine phải đọc bonus; có thể đổi kết quả trận đấu. Không đụng schema 3A |
| D-06 | 7 ngày / 3 lần / tài nguyên game | Thua trận + mất căn cứ → chọn lại | Bỏ `switchCount`, bỏ cooldown; không cần field giới hạn số lần |
| D-09 | Trì hoãn `activeResearchStartedAt` tới 3E | Thêm ngay ở 3A | Migration 3A thêm 1 cột nullable; row cũ = `NULL`, không backfill |

### 2.3 Kiểm tra mâu thuẫn sau khi áp dụng lựa chọn trực tiếp

| Tổ hợp | Kết quả |
|---|---|
| D-01=A + D-02=C | Hợp lệ: ownership theo `User`, reset theo `userId`; không xóa ownership/model vĩnh viễn (chỉ reset rồi chọn lại) |
| D-03=A + D-02=C | Hợp lệ: reset không kèm refund → không cần ledger |
| D-04=A + D-07=A | Hợp lệ: scope speed chỉ WorldResearch; research civ lưu level cao nhất |
| D-08=A + D-05=B | Hợp lệ: không có Unique Building nên không cộng dồn capacity/bonus từ building; infantry power là combat power, không phải march-capacity multiplier |
| D-09=A + D-10=B | Hợp lệ: cột nullable có sẵn từ 3A, UI dùng ở 3E |
| D-06 (reselect) + R-2 (ACTIVE) + R-1 (xóa/chọn lại) | Hợp lệ: điều kiện chọn lại = có `WorldBaseOccupation` với `formerOwnerUserId = userId` và `status = "ACTIVE"`; sau đó xóa/chọn lại civilization |

**Mâu thuẫn cũ đã được giải quyết:** Hai bản schema đề xuất (`A2_KINGDOM_CIVILIZATION_DESIGN_V2.1.md` §10.1 dùng `baseId`/`switchCount`/master-data so với bản refine dùng `userId`/không `switchCount`) — Owner đã chọn D-01=A, D-06=reselect, D-07=A, D-08=A, D-09=A → **chọn bản refine ở §4**, loại bỏ `baseId`, `switchCount`, `CivilizationTechnology`, `CivilizationMilestone`, `PlayerCivilizationProgress`, `activeCivilizationResearchKey`.

---

## 3. Current Database Architecture

### 3.1 Kiểm chứng current-state (`prisma/schema.prisma`, `prisma/migrations`, `src/`)

| Thành phần | Trạng thái thực tế | Bằng chứng |
|---|---|---|
| Provider | `sqlite`, `url = env("DATABASE_URL")`; comment cho phép Postgres ở production | `schema.prisma` dòng 5–11 |
| Số model | **53 models, 4 enums** | `schema.prisma` (đếm trực tiếp) |
| Migration | 22 thư mục trong `prisma/migrations/`; `prisma/migrations-postgresql/` chỉ có `migration_lock.toml`; **không có migration Civilization** | filesystem + grep `civilization\|activeResearchType\|activeResearchStartedAt\|ResearchRefund` → no matches |
| `User`–`WorldBase` | 1-1: `User.worldBase WorldBase?`; `WorldBase.userId String @unique`; `onDelete: Cascade` | `schema.prisma` dòng 89, 531, 575 |
| `WorldBase` research fields | `activeResearchKey String?`, `activeResearchLevel Int?`, `researchCompletesAt DateTime?`, `version Int @default(0)`; **chưa có** `activeResearchType`, `activeResearchStartedAt` | dòng 549–551, 572 |
| `WorldBase` khác | `marchActive Boolean @default(false)`, `activePvpAttackId String?`, `coordinateX/Z`, `pvpShieldUntil`, `@@unique([coordinateX, coordinateZ])`, `@@index([lastSimulatedAt])` | dòng 566–585 |
| `WorldResearch` | `id`, `baseId`, `researchKey`, `level Int @default(0)`, `updatedAt`; `@@unique([baseId, researchKey])`, `@@index([baseId, level])`; cascade từ base | dòng 604–614 |
| Reward ledger | `WorldBuildingReward`: `@@unique([buildingId, level])`; `buildingId` cố ý không phải FK; `base onDelete: Cascade` | dòng 952–970 |
| Occupation (liên quan R-2) | `WorldBaseOccupation`: `attackId @unique`, `controllerUserId`, `formerOwnerUserId`, `status String @default("ACTIVE")`, `startsAt/endsAt`; index `status+endsAt`, `formerOwnerUserId+endsAt` | dòng 740–757 |
| Research keys | 4 keys: `MILITARY_TIER`, `PRODUCTION_EFFICIENCY`, `RESEARCH_SPEED`, `FIELD_MEDICINE` | `src/lib/world-research.ts` dòng 4, 78 |
| Building types | 16 loại; `WORLD_BUILDING_TYPES` | `src/lib/world-buildings.ts` dòng 3, 20 |
| PvP defeat | `processWorldBaseAttacks()`: xóa building/research/exploration, clear pointer, resources 350/250, relocate base | `src/lib/world.ts` dòng 1731–1735, ~1815–1845; Phase2.5 A-05 |
| Research completion | `processWorldResearch()`: `updateMany` clear pointer theo version rồi `worldResearch.upsert` với `update: { level }` — **không có guard `current.level < target`** | `src/lib/world.ts` dòng 2810–2854 |
| Scheduler | `processScheduledWorldJobs()` có 6 call sites | `src/lib/world.ts` dòng 3032, 3769, 3860, 4357; `src/app/api/cron/world/route.ts` dòng 17 |
| March capacity | Hằng số `MAX_TROOPS_PER_MARCH = 500`, `MAX_TROOPS_PER_TYPE = 5000`, `WORLD_MAP_MARCH_TROOP_LIMIT = 500`, cờ `marchActive` | `src/lib/world.ts` dòng 102; `src/lib/world-map-objects.ts` |
| Civilization | **Không tồn tại** trong schema, migration, `src/`, API, UI | grep toàn repo; Phase3 audit dòng 107–109 |

### 3.2 Phân loại trạng thái

| Nhóm | Đối tượng |
|---|---|
| **Existing** | `User`, `WorldBase`, `WorldResearch`, `WorldBuilding`, `WorldBuildingReward`, `WorldExploration`, `WorldScoutMission`, `WorldBaseAttack`, `WorldBaseOccupation`; research pointer fields; `marchActive`; scheduler; PvP defeat flow |
| **Proposed (đã được Owner chọn ở §2, chưa implement)** | `PlayerCivilization`, `CivilizationResearch`, `CivilizationMilestoneProgress`; `WorldBase.activeResearchType`, `WorldBase.activeResearchStartedAt`; 3 relation field trên `User` |
| **Missing** | Mọi model/field/migration/API/UI Civilization; guard B-01; graceful P2002 B-02; đo lường B-14 |
| **Deprecated** | Không có đối tượng nào bị deprecated. Không đề xuất deprecated mới |
| **Needs verification** | Provider đích (SQLite/PostgreSQL); ảnh hưởng của cột mới tới shape `/api/world`; chi tiết implement reset/chọn lại ở 3D (R-1/R-2 đã confirmed nhưng logic thuộc 3D) |

---

## 4. Proposed Civilization Data Model

> Model dưới đây đã được **đối chiếu với 10 lựa chọn trực tiếp của Owner** (§2). Tuy nhiên vẫn là **PROPOSED cho đến khi schema được freeze và migration được apply/verification**. Không tự thêm model/field ngoài phạm vi đã chọn.

### 4.1 Bảng model/field

| Model / Field | Kiểu | Nullable | Default | Relation / Constraint | Lý do |
|---|---|---|---|---|---|
| **PlayerCivilization** | | | | | Lưu nền đã chọn; 1-1 với `User` (D-01=A) |
| `id` | `String @id @default(cuid())` | No | `cuid()` | PK | Convention 53 model hiện có |
| `userId` | `String @unique` | No | — | FK → `User.id`, `onDelete: Cascade` | D-01=A; giống `WorldBase.userId` |
| `civilizationId` | `String` | No | — | — | Mã nền hiện tại; R-1 = xóa/buộc chọn lại → **xóa bản ghi** rồi tạo lại (không cần nullable) |
| `civilizationLevel` | `Int` | No | `1` | — | Cấp derived từ milestone; D-02=C reset về 1 |
| `selectedAt` | `DateTime` | No | `@default(now())` | — | Thời điểm chọn/chọn lại sau defeat (D-06) |
| `createdAt` / `updatedAt` | `DateTime` | No | `now()` / `@updatedAt` | — | Audit |
| **CivilizationResearch** | | | | | Tiến trình research riêng (tách `WorldResearch`) |
| `id` | `String @id @default(cuid())` | No | `cuid()` | PK | Convention |
| `userId` | `String` | No | — | FK → `User.id`, `onDelete: Cascade`; `@@unique([userId, techKey])` | D-01=A; D-07=A → không bảng history |
| `techKey` | `String` | No | — | — | Config key TypeScript |
| `level` | `Int` | No | `0` | — | Level cao nhất đã hoàn thành (D-07=A) |
| `completedAt` | `DateTime?` | Yes | `null` | — | Lần hoàn thành gần nhất (D-07=A) |
| `createdAt` / `updatedAt` | `DateTime` | No | `now()` / `@updatedAt` | — | Audit |
| **CivilizationMilestoneProgress** | | | | | Tiến trình cột mốc / reward idempotency |
| `id` | `String @id @default(cuid())` | No | `cuid()` | PK | Convention |
| `userId` | `String` | No | — | FK → `User.id`, `onDelete: Cascade`; `@@unique([userId, stageId])` | D-01=A; D-02=C → xóa được theo `userId` |
| `stageId` | `String` | No | — | — | Config key, không enum |
| `achievedAt` | `DateTime` | No | `@default(now())` | — | Thời điểm đạt cấp |
| `rewardGranted` | `Boolean` | No | `false` | — | Idempotency thưởng (liên quan B-02) |
| `createdAt` | `DateTime` | No | `@default(now())` | — | Audit |
| **User (bổ sung)** | `playerCivilization PlayerCivilization?`; `civilizationResearches CivilizationResearch[]`; `civilizationMilestones CivilizationMilestoneProgress[]` | — | — | Relation arrays, **không sinh cột SQL** | Bắt buộc để Prisma validate (A-09) |
| **WorldBase (bổ sung)** | `activeResearchType String @default("WORLD")` | No | `"WORLD"` | — | D-04=A: queue WorldResearch giữ nguyên; default bảo vệ row cũ |
| **WorldBase (bổ sung)** | `activeResearchStartedAt DateTime?` | Yes | `null` | — | **D-09=A**: thêm ngay trong 3A; row cũ = `NULL` |

**Field/model bị loại theo lựa chọn trực tiếp:**
- `switchCount`, cooldown field, `version` trên `PlayerCivilization` — D-06 là reset/chọn lại khi thua, không phải switching có cooldown/giới hạn.
- `lastSwitchAt` — không còn cần (`selectedAt` đã ghi thời điểm chọn lại); bỏ khỏi bản V2.1/plan cũ.
- `ResearchRefund` ledger — D-03=A (không hoàn).
- Bảng research history — D-07=A.
- Building type mới/gameplay effect — D-08=A.
- `Civilization`, `CivilizationTechnology`, `CivilizationMilestone`, `PlayerCivilizationProgress`, `activeCivilizationResearchKey`, ownership `baseId` — không được Owner chọn; thuộc bản V2.1 bị loại ở §2.3.

### 4.2 Giải thích thay đổi (5 câu hỏi)

| Thay đổi | 1. Vì sao cần? | 2. Quyết định Owner cho phép | 3. Ảnh hưởng dữ liệu hiện tại? | 4. Nguy cơ mất dữ liệu? | 5. Ảnh hưởng gameplay hiện tại? |
|---|---|---|---|---|---|
| 3 model mới, FK → `User`, cascade | Có nơi lưu chọn nền/level/research/milestone | D-01=A | Không đụng row cũ; bảng mới rỗng sau migrate | Không (additive) | Không; gameplay cũ chưa đọc bảng mới |
| `userId @unique` trên `PlayerCivilization` | 1 civilization/account; chặn duplicate select | D-01=A | Không | Không | Không |
| `@@unique([userId, techKey])` + `level`/`completedAt` | Thay bảng history, giữ level cao nhất | D-07=A | Không | Không | Không ở 3A; 3C mới dùng |
| `@@unique([userId, stageId])` + `rewardGranted` | Chặn grant milestone trùng (B-02) | D-02=C + D-01=A | Không | Không | Không ở 3A; 3D mới dùng |
| Xóa bản ghi theo `userId` khi thua + tạo lại khi chọn lại | Thực thi Reset toàn bộ & chọn lại | D-02=C, D-06, R-1 | Không đụng dữ liệu World hiện tại | Có mất **progress Civilization mới tạo** —— đó là hành vi Owner đã chọn; không mất dữ liệu World cũ | Đổi hành vi sau defeat (thuộc 3D, không phải 3A) |
| 3 relation array trên `User` | Prisma validate hai chiều | A-09 (kỹ thuật) | Không | Không | Không |
| `activeResearchType @default("WORLD")` | Phân loại queue, bảo vệ row cũ | D-04=A | Row cũ tự động `"WORLD"` | Không | Phải giữ sweep cũ không lọc theo type ở 3A |
| `activeResearchStartedAt DateTime?` | Đủ dữ liệu timer | **D-09=A** | Row cũ = `NULL` | Không | Không đổi completion; UI countdown ở 3E |
| `calculateCounterPower` đọc Rome infantry power | Bật bonus theo Owner | **D-05=B** | Không đụng DB | Không | **Có**: đổi kết quả trận PvP; thuộc 3B/3C, không phải 3A |

---

## 5. Migration Plan

> **Không tạo file migration, không chạy `prisma migrate`/`db push`.** Đây là thiết kế để implementation sau này dùng.

| Loại | Đối tượng | Trạng thái |
|---|---|---|
| **Additive** | `CREATE TABLE PlayerCivilization`, `CivilizationResearch`, `CivilizationMilestoneProgress`; `ALTER TABLE WorldBase ADD COLUMN activeResearchType DEFAULT 'WORLD'`, `activeResearchStartedAt DATETIME NULL`; relation arrays trên `User` (Prisma-only) | PROPOSED — theo D-01=A, D-07=A, D-09=A |
| **Relation** | FK `userId → User(id)` `onDelete: Cascade` trên 3 bảng mới; không đổi FK bảng World cũ | PROPOSED, nằm trong CREATE TABLE |
| **Constraint** | `PlayerCivilization.userId UNIQUE`; `CivilizationResearch UNIQUE(userId, techKey)`; `CivilizationMilestoneProgress UNIQUE(userId, stageId)` | PROPOSED; **không** tạo `@@index` trùng prefix unique |
| **Data backfill** | Không bắt buộc: bảng mới rỗng; `activeResearchType` có default; `activeResearchStartedAt = NULL` | Không tự backfill `startedAt` từ `researchCompletesAt` (suy diễn) |
| **Potentially destructive** | Drop/rename cột cũ; xóa/sửa `WorldResearch`; reset dữ liệu World; đổi provider | **BLOCKED** — không được thực hiện trong 3A |

### 5.1 Thứ tự (khi được phép triển khai)

1. Freeze schema §4 (xong ở WP-1).
2. Chốt provider đích: SQLite (`prisma/migrations/`) hay PostgreSQL (`prisma/migrations-postgresql/`).
3. **Pre-flight (read-only):** đếm `User`, `WorldBase`, `WorldResearch`, `WorldBuildingReward`; kiểm tra row `activeResearchKey != null`; backup dev DB.
4. Soạn schema + `prisma validate` (không apply).
5. Soạn file migration SQL additive-only (không apply trong phiên này).
6. **Post-flight (read-only):** so sánh count; default đúng; `GET /api/world` load base cũ; response shape không đổi.
7. `prisma generate` theo script hiện có.

### 5.2 Rollback

| Migration | Rủi ro | Rollback |
|---|---|---|
| 3 bảng mới + FK cascade | Quên relation array trên `User` → validate lỗi; SQLite có thể recreate table | Deploy code cũ trước; **không drop bảng nếu đã có dữ liệu Civilization**; rollback schema chỉ khi có backup |
| 2 cột `WorldBase` | Lọt vào snapshot payload nếu serializer động; ALTER trên SQLite | Giữ schema mới (default/nullable vô hại); deploy code cũ nếu API shape đổi |
| Unique constraint | Duplicate nếu có backfill sau này | Không backfill tự động; dừng nếu lỗi, không xóa row |
| Destructive | Mất tiến trình người chơi | **BLOCKED** — không thiết kế rollback kiểu "xóa để phục hồi" |

### 5.3 Verification checklist (read-only)

- [ ] `prisma validate` pass; 56 model (53+3), 4 enum giữ nguyên.
- [ ] SQL không có `DROP TABLE` / `DROP COLUMN` / `ALTER COLUMN`.
- [ ] Count `User`/`WorldBase`/`WorldResearch`/`WorldBuildingReward` trước = sau.
- [ ] Row cũ có `activeResearchType = "WORLD"` (nếu cột được apply); `activeResearchStartedAt = NULL`.
- [ ] `GET /api/world` + snapshot load được base cũ; shape unchanged.
- [ ] Vẫn 22 migration cũ; không có migration mới nào được apply trong phiên lập kế hoạch.

---

## 6. Backward Compatibility

| Thành phần hiện tại | Đánh giá | Hành động trong 3A |
|---|---|---|
| Existing `WorldBase` data | Tương thích: cột mới default/nullable; không rename/drop | Không backfill; giữ nguyên `activeResearchKey/Level/researchCompletesAt/version` |
| Existing `WorldResearch` | Không đụng bảng; unique/cascade giữ nguyên | Không thêm field |
| PvP defeat / reset flow | 3A **không đổi** flow cũ. D-02=C + R-1 + D-06 sẽ đổi hành vi ở **3D** (reset/xóa/chọn lại) | Không thêm logic reset trong 3A |
| Research completion flow | `processWorldResearch` đọc `activeResearchKey` trực tiếp | Không lọc theo `activeResearchType` ở 3A; guard B-01 là 3C |
| World snapshot | Field mới có thể lọt vào payload nếu serializer dùng `select *` | Verification: response shape unchanged ở 3A |
| Existing API responses | Chưa có API Civilization | Không thêm endpoint ở 3A (3B) |
| Frontend queries | `activeTab` hiện 8 tab; D-10=B gộp 5 ở 3E | Không đổi UI ở 3A |
| Background jobs / scheduler | 6 call sites `processScheduledWorldJobs` | Không đổi; B-14 đo trước scale |
| PvP power (D-05=B) | Sửa `calculateCounterPower` + Bonus Engine | Thuộc 3B/3C; **không sửa trong 3A**; đăng ký dependency |
| Migration history | 22 migration SQLite + Postgres lock file | Chưa tạo/apply migration mới |

**Nguyên tắc:** Không đề xuất thay đổi logic 3B–3E trong kế hoạch 3A. Mọi thay đổi hành vi nằm ở phase tương ứng.

---

## 7. Technical Blockers

| ID | Blocker | Trạng thái kỹ thuật | Thời điểm xử lý | Ghi chú sau quyết định Owner |
|---|---|---|---|---|
| B-01 | `worldResearch.upsert` thiếu guard | **OPEN** | **Must resolve before 3C** | Chưa xử lý; cần test chống hạ level. Không đánh dấu resolved |
| B-02 | P2002 reward ledger | **OPEN** | **Must resolve before 3C** (và trước milestone reward 3D) | Chưa xử lý; SQLite không dùng `skipDuplicates` |
| B-03 | March capacity là hằng số | PARTIALLY RESOLVED (architecture level) | Can defer | D-05=B là infantry **combat power**, không phải march-capacity multiplier; D-08=A không có Unique Building → không cộng dồn capacity. Vẫn giữ `marchActive` một slot |
| B-04 | Ownership | **Owner decision resolved** (D-01=A) | Closed ở mức quyết định | Schema theo `userId` ở §4 |
| B-05 | PvP reset civ | **Owner decision resolved** (D-02=C, R-1) | Closed ở mức quyết định; implement ở 3D | Reset toàn bộ + xóa/chọn lại |
| B-06 | Refund | **Owner decision resolved** (D-03=A) | Closed | Không ledger |
| B-07 | Greece speed scope | **Owner decision resolved** (D-04=A) | Closed | Không đổi DB |
| B-08 | Rome infantry/PvP | **Owner decision resolved** (D-05=B) — **implementation OPEN** | Must implement in 3B/3C | Bonus Engine đọc `calculateCounterPower`; chưa có code |
| B-09 | Switch params | **Owner decision resolved** (D-06 rule + R-2 ACTIVE) | Closed ở mức quyết định; implement 3D | Không `switchCount`/cooldown |
| B-10 | Research history | **Owner decision resolved** (D-07=A) | Closed | 3 model, không history |
| B-11 | Building variant | **Owner decision resolved** (D-08=A) | Closed | Visual Variant ở 3E |
| B-12 | `activeResearchStartedAt` | **Owner decision resolved** (D-09=A) | Closed ở mức quyết định; cột thuộc 3A | Thêm cột nullable |
| B-13 | UI merge | **Owner decision resolved** (D-10=B) | Closed; implement 3E | Không đổi DB |
| B-14 | Snapshot scheduler load | **OPEN / NEEDS MEASUREMENT** | Can defer; đo trước scale | 6 call sites; không chặn 3A |

**Lưu ý:** "Owner decision resolved" chỉ có nghĩa là đã có lựa chọn; **không** có nghĩa là blocker kỹ thuật đã được implement. B-01 và B-02 vẫn OPEN và không được coi là xử lý vì có phương án đề xuất.

---

## 8. R-1 / R-2 Verification

> Owner đã trả lời trực tiếp ngày 2026-11-26 (theo chỉ thị không dùng file Owner Approval nữa). Không tự diễn giải.

| ID | Nội dung đã xác nhận | Nguồn | Trạng thái | Phase | Điều kiện hoàn thành | Ảnh hưởng |
|---|---|---|---|---|---|---|
| R-1 | **Xóa / buộc chọn lại** `civilizationId` sau khi thua trận reset toàn bộ (D-02=C) | Owner trả lời trực tiếp 2026-11-26 | **CONFIRMED** | 3D | Khi defeat: xóa `PlayerCivilization` (+ cascade `CivilizationResearch`, `CivilizationMilestoneProgress`) theo `userId`; tạo bản ghi mới khi người chơi chọn lại. `selectedAt` ghi thời điểm chọn lại | Schema §4 hỗ trợ (không cần `civilizationId` nullable vì xóa cả row). Logic thuộc 3D; 3A chỉ chuẩn bị schema |
| R-2 | Điều kiện đổi/chọn lại chỉ tính occupation có **`status = "ACTIVE"`** (và `formerOwnerUserId = userId`) | Owner trả lời trực tiếp 2026-11-26 | **CONFIRMED** | 3D | Dùng `WorldBaseOccupation` với `status = "ACTIVE"` làm bằng chứng thua/mất căn cứ; không dùng bản ghi đã kết thúc | Schema hiện tại đã có `status` + index (`schema.prisma` dòng 740–757) → **không đổi schema 3A**; logic thuộc 3D |

**Yêu cầu:** R-1/R-2 đã confirmed, phải được mang vào acceptance criteria của 3D. Không viết logic 3D trong kế hoạch 3A này.

---

## 9. Implementation Work Packages

| ID | Mục tiêu | Files dự kiến | Schema objects đổi | Dependencies | Acceptance criteria | Risk | Verification |
|---|---|---|---|---|---|---|---|
| **WP-0** | Ghi nhận phê duyệt trực tiếp (đã xong trong §2) | Bản kế hoạch này | Không đổi | — | 10/10 APPROVED + R-1/R-2 CONFIRMED từ Owner trực tiếp; không dùng file Owner Approval | LOW | §2.0–§2.3 |
| **WP-1** | Freeze schema 3A; loại bản V2.1 | Plan/Design docs (đọc/ghi chú), `A2_KINGDOM_PHASE3A_IMPLEMENTATION_PLAN_V2.md` | Chưa đổi; freeze §4 | WP-0 | Một baseline schema duy nhất; provider đích chốt; không `switchCount`/`lastSwitchAt`/history/building type/ledger | MEDIUM | §2.3 + §4.2 |
| **WP-2** | Soạn schema (implementation phase) | `prisma/schema.prisma` | 3 model; 3 relation array; 2 cột `WorldBase` | WP-0, WP-1 | `prisma validate` pass; đúng field đã chọn; không drop/rename | MEDIUM | validate + diff |
| **WP-3** | Soạn migration additive (KHÔNG apply) | `prisma/migrations/<timestamp>_civilization_foundation/migration.sql` (hoặc provider đã chốt) | CREATE TABLE x3; ADD COLUMN x2; unique | WP-2 | SQL additive-only; rollback documented; chưa apply | HIGH | §5.3 |
| **WP-4** | Compatibility harness | Script kiểm tra mới khi triển khai; test snapshot | Không đổi schema thêm | WP-2, WP-3 | Count trước/sau bằng nhau; old base load OK; shape unchanged; unique đúng | MEDIUM | pre/post check, `GET /api/world` |
| **WP-5** | Sync architecture docs (chỉ khi schema thật đổi) | `docs/architecture/ARCHITECTURE_CHANGELOG.md`, `ARCHITECTURE_OVERVIEW.md` | Không render lại diagram nếu không có thay đổi thực tế | WP-2 | Changelog entry mới; SVG placeholder giữ nguyên nếu chưa có renderer | LOW | review diff |

**Không thuộc 3A:** API Civilization (3B), Bonus Engine + `calculateCounterPower` theo D-05=B (3B/3C), `processCivilizationResearch` + guard B-01 + P2002 B-02 (3C), reset/select-again logic theo D-02=C/R-1/R-2 (3D), milestone reward (3D), UI 5 màn hình + Visual Variant (3E), march multiplier (3D nếu có), refund ledger (không — D-03=A).

---

## 10. Acceptance Criteria

Phase 3A chỉ xác nhận hoàn tất khi:

1. **Approval:** 10/10 + R-1/R-2 ghi nhận từ câu trả lời trực tiếp của Owner (§2); không suy diễn; không dùng file Owner Approval làm nguồn.
2. **Scope discipline:** Schema chỉ chứa model/field đã chọn; bản V2.1 bị loại; không `switchCount`/cooldown/`lastSwitchAt`/history/building type/ledger; D-05=B được đăng ký cho 3B/3C.
3. **Schema validity:** `prisma validate` pass (56 model, 4 enum); relation hai chiều đủ; unique đúng; provider chốt.
4. **Migration safety:** Additive-only; không DROP/ALTER cột cũ; không reset dữ liệu World; rollback strategy có; **chưa apply trong phiên lập kế hoạch**.
5. **Data integrity:** Count trước/sau bằng nhau; row cũ `activeResearchType="WORLD"`; `activeResearchStartedAt=NULL`.
6. **Backward compatibility:** `GET /api/world` load base cũ; snapshot shape unchanged; research/PvP/scheduler/frontend không đổi ở 3A.
7. **Blocker honesty:** B-01/B-02 vẫn OPEN (3C); B-03 partially resolved; B-08 (D-05=B) là implementation OPEN ở 3B/3C; B-14 đo sau.
8. **No premature completion:** Không đánh dấu COMPLETE khi chưa implement + verify; không viết logic 3D trước khi mang R-1/R-2 vào (đã confirmed ở §8).

---

## 11. Final Readiness Gate

**Trạng thái lập kế hoạch:** `READY FOR PLANNING` — bản kế hoạch này hoàn tất.

**Trạng thái triển khai:** `READY WITH CONDITIONS` — 10/10 quyết định và R-1/R-2 đã được Owner phê duyệt/xác nhận trực tiếp; schema additive đã sẵn sàng. **Chưa apply migration, chưa implement, chưa COMPLETE.**

**Phân loại tổng hợp:** **READY WITH CONDITIONS**

**Điều kiện kèm theo (phải giữ):**
- Freeze schema §4 làm baseline duy nhất; provider đích chốt.
- Migration additive-only; pre/post data check; không destructive.
- B-01/B-02 resolve ở 3C trước khi bật `CivilizationResearch`; D-05=B (B-08) implement ở 3B/3C.
- R-1/R-2 đã confirmed → dùng cho logic 3D; không viết logic 3D trong 3A.
- Không tự chuyển sang IMPLEMENTED/COMPLETE khi chưa verification thực tế.

---

## 12. Recommended Next Step

**Freeze schema Phase 3A theo đúng §4 làm baseline duy nhất (đã loại bản V2.1, bỏ `switchCount`/`lastSwitchAt`/history/building type/ledger, giữ `activeResearchStartedAt` và ownership `userId`), trước khi cho phép soạn migration additive — và vẫn không apply migration trong bước này.**

---

## Final Self-Check

| Kiểm tra | Kết quả |
|---|---|
| Nguồn phê duyệt | Câu trả lời trực tiếp của Owner (2026-11-26); **không dùng** `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` làm nguồn trạng thái |
| Git status / diff | Chỉ file báo cáo này + các file untracked cũ; `git diff --stat` rỗng |
| Source code | Không sửa `src/**` (chỉ đọc) |
| `schema.prisma` | Nguyên vẹn: 53 models, 4 enums, provider sqlite |
| Migration | Không tạo file; không chạy `prisma migrate`/`db push`; vẫn 22 migration cũ |
| Database write | Không thực hiện |
| Owner Approval | Không chỉnh sửa; không tự ghi `[x]`; không đổi Approval Matrix |
| Lựa chọn khác khuyến nghị | D-02, D-05, D-06, D-09 được giữ theo Owner và ghi rõ §2.2 |
| R-1/R-2 | CONFIRMED theo câu trả lời trực tiếp; không tự diễn giải |
| Graphviz | Không tạo lại diagram |
| Phase 3A | Không đánh dấu COMPLETE; không triển khai logic 3D |

---

## 13. Addendum — WP-3 migration file CREATED — NOT APPLIED

> Addendum ghi nhận tiến độ triển khai; **không thay đổi** nội dung quyết định/phê duyệt ở §1–§12.

| Hạng mục | Giá trị |
|---|---|
| WP-3 | Đã tạo `prisma/migrations/2026-11-26T0000_civilization_foundation/migration.sql` theo draft đã duyệt; additive-only; provider PostgreSQL |
| Ngày | 2026-11-26 |
| Baseline | `PHASE3A-SCHEMA-BASELINE-001` giữ nguyên (FROZEN); xem ghi nhận tại §14 baseline |
| `prisma/schema.prisma` | **Chưa đổi** — vẫn 53 models, 4 enums, provider sqlite (WP-2 chưa chạy) |
| Static validation | 20/20 check PASS; SQL khớp draft §3 review; `prisma validate` trên schema hiện tại PASS |
| Apply / database write | **KHÔNG** — không chạy `migrate dev/deploy`, `db push`; không đọc/ghi dữ liệu |
| Migration history | 22 migration cũ giữ nguyên + 1 migration mới (chưa apply) |
| FINAL STATUS | **CREATED — STATIC VALIDATION PASSED** (migration CREATED — NOT APPLIED) |
| Phase 3A | **Chưa COMPLETE**; B-01/B-02 vẫn OPEN ở 3C; D-05=B (B-08) implementation OPEN ở 3B/3C; R-1/R-2 vẫn chỉ dẫn cho logic 3D |
