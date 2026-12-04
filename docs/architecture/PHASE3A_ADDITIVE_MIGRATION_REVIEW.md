# A2 Kingdom — Phase 3A Additive Migration Review

> **Tài liệu review duy nhất.** Migration SQL dưới đây là **DRAFT — CHỈ ĐỌC, KHÔNG APPLY**. Không tạo file trong `prisma/migrations/`, không chạy `prisma migrate dev/deploy`, không `prisma db push`, không database write.
>
> **Baseline:** `PHASE3A-SCHEMA-BASELINE-001` — `docs/architecture/PHASE3A_SCHEMA_BASELINE.md` (FROZEN 2026-11-26).
> **Nguồn schema:** `A2_KINGDOM_PHASE3A_IMPLEMENTATION_PLAN_V2.md` §4.
> **Ngày soạn draft:** 2026-11-26.

---

## 1. Schema Baseline Reference

| Hạng mục | Giá trị |
|---|---|
| Baseline ID | `PHASE3A-SCHEMA-BASELINE-001` |
| Trạng thái baseline | **FROZEN** |
| Đường dẫn | `docs/architecture/PHASE3A_SCHEMA_BASELINE.md` |
| Nguồn | Phase 3A Implementation Plan §4 (dòng 141–194) |
| Quyền quyết định | Câu trả lời trực tiếp của Owner 2026-11-26 (plan §2.0–§2.1). File `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` **không dùng** theo chỉ thị Owner |
| Phạm vi draft | 3 bảng mới + 2 cột trên `WorldBase` + 3 relation field trên `User` (Prisma-only) |
| Ngược lại | Không DROP, không RENAME destructive, không overwrite dữ liệu |

---

## 2. Baseline Model Inventory

| # | Đối tượng | Hành động | Phân loại |
|---|---|---|---|
| 1 | `WorldBase.activeResearchType String @default("WORLD")` | ADD COLUMN | **APPROVED BASELINE / ADDITIVE** |
| 2 | `WorldBase.activeResearchStartedAt DateTime?` | ADD COLUMN | **APPROVED BASELINE / ADDITIVE** |
| 3 | `PlayerCivilization` (7 field) | CREATE TABLE + PK + UNIQUE + FK | **APPROVED BASELINE / ADDITIVE** |
| 4 | `CivilizationResearch` (7 field) | CREATE TABLE + PK + UNIQUE + FK | **APPROVED BASELINE / ADDITIVE** |
| 5 | `CivilizationMilestoneProgress` (6 field) | CREATE TABLE + PK + UNIQUE + FK | **APPROVED BASELINE / ADDITIVE** |
| 6 | `User.playerCivilization / civilizationResearches / civilizationMilestones` | Relation field (Prisma-only, **không SQL**) | **APPROVED BASELINE / ADDITIVE** |
| 7 | Rollback bằng `DROP TABLE` / `DROP COLUMN` | Chỉ khi có backup + xác nhận riêng | **BLOCKED** (tự động); policy đã **CONFIRMED TRỰC TIẾP** (§10) |
| 8 | `ResearchRefund`, history table, building type, `switchCount`, `lastSwitchAt`, `baseId`, master-data V2.1 | Không làm | **BLOCKED** — nằm ngoài baseline |

**Tổng sau migration (dự kiến):** 56 models (53 + 3), 4 enums (giữ nguyên).

---

## 3. Migration SQL Draft

> **DRAFT ONLY — KHÔNG APPLY.** Provider: **PostgreSQL** — đây là convention của 22 migration hiện có (`TIMESTAMP(3)`, `ALTER TABLE … ADD CONSTRAINT … FOREIGN KEY`) và của `prisma/migrations/migration_lock.toml`. Xem §7 về provider để hiểu cách dev SQLite vẫn dùng chung `schema.prisma`.

**Tên file đề xuất (KHÔNG tạo):** `prisma/migrations/2026-11-26T0000_civilization_foundation/migration.sql`

```sql
-- A2 Kingdom Phase 3A — Civilization Foundation (DRAFT ONLY — DO NOT APPLY)
-- Baseline: PHASE3A-SCHEMA-BASELINE-001
-- Additive only: ADD COLUMN (có default/nullable) + CREATE TABLE.
-- Không DROP, không RENAME, không UPDATE/DELETE dữ liệu hiện có.

-- ── Bước 1: WorldBase — 2 cột mới (độc lập, không phụ thuộc bảng mới) ──
-- Row cũ: activeResearchType = 'WORLD' (do DEFAULT backfill),
--         activeResearchStartedAt = NULL (không tự suy diễn giá trị).
ALTER TABLE "WorldBase" ADD COLUMN "activeResearchType" TEXT NOT NULL DEFAULT 'WORLD';
ALTER TABLE "WorldBase" ADD COLUMN "activeResearchStartedAt" TIMESTAMP(3);

-- ── Bước 2: PlayerCivilization (1-1 với User; FK Cascade) ──
CREATE TABLE "PlayerCivilization" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "civilizationId" TEXT NOT NULL,
    "civilizationLevel" INTEGER NOT NULL DEFAULT 1,
    "selectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PlayerCivilization_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PlayerCivilization_userId_key" ON "PlayerCivilization"("userId");

ALTER TABLE "PlayerCivilization" ADD CONSTRAINT "PlayerCivilization_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Bước 3: CivilizationResearch (1-N với User; unique userId+techKey) ──
CREATE TABLE "CivilizationResearch" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "techKey" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 0,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CivilizationResearch_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CivilizationResearch_userId_techKey_key"
    ON "CivilizationResearch"("userId", "techKey");

ALTER TABLE "CivilizationResearch" ADD CONSTRAINT "CivilizationResearch_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Bước 4: CivilizationMilestoneProgress (1-N với User; unique userId+stageId) ──
CREATE TABLE "CivilizationMilestoneProgress" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "stageId" TEXT NOT NULL,
    "achievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rewardGranted" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CivilizationMilestoneProgress_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "CivilizationMilestoneProgress_userId_stageId_key"
    ON "CivilizationMilestoneProgress"("userId", "stageId");

ALTER TABLE "CivilizationMilestoneProgress" ADD CONSTRAINT "CivilizationMilestoneProgress_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
```

### 3.1 Thứ tự tạo bảng / foreign key

1. `ALTER TABLE WorldBase` — không phụ thuộc gì; chạy đầu để cột sẵn sàng cho code đọc snapshot sau này.
2. `CREATE TABLE PlayerCivilization` → `CREATE UNIQUE INDEX` → `ADD CONSTRAINT FK → User("id")`.
3. `CREATE TABLE CivilizationResearch` → unique index → FK.
4. `CREATE TABLE CivilizationMilestoneProgress` → unique index → FK.

Ba bảng mới **không phụ thuộc lẫn nhau** (không có FK giữa chúng — ownership theo `User`, D-01=A). `User` đã tồn tại. Không có vòng lặp FK. Có thể gộp chung một migration.

### 3.2 Default & nullable behavior

| Field | SQL | Hành vi |
|---|---|---|
| `activeResearchType` | `TEXT NOT NULL DEFAULT 'WORLD'` | Row cũ được backfill `'WORLD'`; không cần data backfill thủ công |
| `activeResearchStartedAt` | `TIMESTAMP(3)` (nullable) | Row cũ và row mới trước khi research = `NULL` |
| `civilizationLevel` | `INTEGER NOT NULL DEFAULT 1` | Giá trị khởi tạo đúng D-02=C (reset về 1) |
| `level` | `INTEGER NOT NULL DEFAULT 0` | Chưa research = 0 |
| `rewardGranted` | `BOOLEAN NOT NULL DEFAULT false` | Chưa grant = false |
| `selectedAt`, `achievedAt`, `createdAt` | `TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP` | Server-set (`@default(now())`) |
| `updatedAt` | `TIMESTAMP(3) NOT NULL` | Không có DB default — client-managed `@updatedAt` (khớp migration cũ) |
| `id` | `TEXT NOT NULL` + PK | `cuid()` do Prisma Client sinh, **không** có DB default (khớp convention cũ) |
| `completedAt` | `TIMESTAMP(3)` (nullable) | `NULL` đến khi hoàn thành |
| `userId`, `civilizationId`, `techKey`, `stageId` | `TEXT NOT NULL` | Do ứng dụng cung cấp; bảng mới rỗng nên không có row vi phạm |

### 3.3 Unique constraint conflicts

- Bảng mới **rỗng** tại thời điểm migrate → không có duplicate key.
- `PlayerCivilization_userId_key` đảm bảo 1 civilization/`User` (D-01=A). Trường hợp chọn lại (R-1) = **xóa row rồi tạo row mới** ở 3D, không phải `UPDATE` trùng key.
- `CivilizationResearch_userId_techKey_key` và `CivilizationMilestoneProgress_userId_stageId_key` chặn grant/research trùng; xử lý P2002 ở tầng ứng dụng (liên quan B-02), **không** `skipDuplicates` (SQLite không ủng hộ).
- Không tạo `@@index` riêng: unique index đã tạo prefix index cho truy vấn/xóa theo `userId`.

### 3.4 Index creation

Chỉ 3 unique index như §3. Không có `CREATE INDEX` thông thường nào khác — đúng baseline §6.

### 3.5 Referential integrity

- 3 FK tới `User("id")` với `ON DELETE CASCADE ON UPDATE CASCADE` — khớp `@relation(... onDelete: Cascade)` trong baseline và convention của 22 migration cũ.
- Xóa `User` → xóa toàn bộ civilization progress.
- **Không có FK tới `WorldBase`**: base reset/relocate trong PvP không xóa tiến trình (D-01=A). Reset theo D-02=C/R-1 là logic 3D (`deleteMany({ where: { userId } })`), không phải cascade DB.

---

## 4. Prisma Schema Change Preview

> **Preview trong tài liệu này — KHÔNG sửa `prisma/schema.prisma`.** Sau freeze, chỉ WP-2 (implementation) mới áp dụngpreview này.

```prisma
// ── Thêm vào model User (sau worldAdminAuditLogs) ──
playerCivilization       PlayerCivilization?
civilizationResearches   CivilizationResearch[]
civilizationMilestones   CivilizationMilestoneProgress[]

// ── Thêm vào model WorldBase ──
activeResearchType       String    @default("WORLD")
activeResearchStartedAt  DateTime?

// ── 3 model mới ──
model PlayerCivilization {
  id                 String   @id @default(cuid())
  userId             String   @unique
  civilizationId     String
  civilizationLevel  Int      @default(1)
  selectedAt         DateTime @default(now())
  createdAt          DateTime @default(now())
  updatedAt          DateTime @updatedAt
  user               User     @relation(fields: [userId], references: [id], onDelete: Cascade)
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

**Lưu ý generated schema:** `prisma/schema.postgresql.prisma` là file sinh bởi `scripts/prepare-postgres-schema.mjs` (chỉ đổi datasource). WP-2 chỉ sửa `prisma/schema.prisma`, sau đó regenerate bằng script/project script hiện có. Không sửa tay file generated.

---

## 5. Existing Data Impact

| Đối tượng | Trước | Sau | Đánh giá |
|---|---|---|---|
| `User` rows | hiện có | không đổi (chỉ thêm relation field, không cột SQL) | **Không ảnh hưởng** |
| `WorldBase` rows | hiện có | `activeResearchType='WORLD'`, `activeResearchStartedAt=NULL`; mọi field cũ giữ nguyên | **An toàn** — default/nullable, không overwrite |
| `WorldResearch` rows | hiện có | không đụng | **Không ảnh hưởng** |
| `WorldBuildingReward`, `WorldExploration`, `WorldScoutMission` | hiện có | không đụng | **Không ảnh hưởng** |
| 3 bảng Civilization | chưa tồn tại | rỗng | **Không có dữ liệu để mất** |
| Số lượng bản ghi | baseline | bằng baseline | verification ở §9 |
| Dữ liệu gameplay | hiện có | không bị xóa/sửa bởi migration | **An toàn** |

**Không có data backfill thủ công.** Không có câu `UPDATE` nào trong SQL draft.

---

## 6. Backward Compatibility

| Thành phần | Đánh giá |
|---|---|
| `GET /api/world` / snapshot | Field mới có thể lọt vào payload nếu serializer dùng `select *` — phải verification ở runtime; **không đổi logic trong draft** |
| Research completion (`processWorldResearch`) | Vẫn đọc `activeResearchKey`; draft **không** lọc theo `activeResearchType`. Guard B-01 vẫn là việc 3C |
| PvP defeat (`processWorldBaseAttacks`) | Flow cũ giữ nguyên ở 3A; reset/chọn lại theo D-02=C/R-1 là 3D |
| Scheduler (`processScheduledWorldJobs`) | 6 call sites giữ nguyên; B-14 đo sau |
| PvP power | D-05=B (Bật) là thay đổi 3B/3C; **không** nằm trong migration này |
| Frontend / UI | D-10=B gộp 5 màn hình ở 3E; không đổi ở 3A |
| API responses | Chưa có endpoint Civilization; contract hiện tại không đổi |
| 22 migration cũ | Không bị chỉnh sửa; draft là migration mới, chưa tạo file |
| Source code | Không sửa `src/**` |

---

## 7. Migration Risks

| Rủi ro | Mức | Phân loại | Xử lý |
|---|---|---|---|
| Provider/schema mismatch giữa `schema.prisma` (sqlite) và 22 migration Postgres | TRUNG BÌNH | **CONFIRMED TRỰC TIẾP — PostgreSQL** (§10) | `package.json`: `db:generate:postgres` + `db:migrate:deploy` chạy `prepare-postgres-schema.mjs` → `prisma/schema.postgresql.prisma` (postgresql) dùng với `prisma/migrations/` có `migration_lock.toml = postgresql`. Dev dùng SQLite/local. Draft dùng **PostgreSQL SQL** theo convention đó; Owner đã xác nhận trực tiếp PostgreSQL. |
| `ADD COLUMN ... NOT NULL DEFAULT 'WORLD'` trên bảng lớn | THẤP | ADDITIVE | PostgreSQL 11+ backfill không rewrite bảng; vẫn đo thời gian trên staging |
| Quên relation array trên `User` | TRUNG BÌNH | APPROVED BASELINE | `prisma validate` ở WP-2 (A-09) |
| Unique key trùng khi chọn lại civilization | THẤP | APPROVED BASELINE | Xử lý P2002 ở 3D (xóa row rồi tạo lại), không phải lỗi migration |
| `@updatedAt` không có DB default | THẤP | ADDITIVE | Khớp convention migration cũ; client-set đảm bảo not-null |
| Rollback bằng DROP | CAO | **BLOCKED** (tự động); policy **CONFIRMED TRỰC TIẾP** | Không tự thực hiện; chỉ khi có backup + xác nhận riêng (§8, §10) |
| B-01 / B-02 | CAO | **KHÔNG thuộc 3A** | Vẫn OPEN; resolve ở 3C trước khi bật `CivilizationResearch` |
| Apply migration trong phiên lập kế hoạch | — | **BLOCKED** | Không chạy migrate/dev/deploy/push |

---

## 8. Rollback Plan

| Mức | Hành động | Phân loại |
|---|---|---|
| **Code rollback** | Deploy code cũ, **giữ schema mới** (cột default/nullable vô hại, bảng mới rỗng hoặc có dữ liệu nhưng code cũ không đọc) | An toàn, tự động được phép |
| **Schema rollback (có dữ liệu Civilization)** | **KHÔNG drop bảng.** Dừng, backup, kiểm toán, lập Schema Change Request | **BLOCKED** — không tự làm |
| **Schema rollback (chưa có dữ liệu Civilization)** | `DROP TABLE "CivilizationMilestoneProgress"; DROP TABLE "CivilizationResearch"; DROP TABLE "PlayerCivilization"; ALTER TABLE "WorldBase" DROP COLUMN "activeResearchStartedAt"; ALTER TABLE "WorldBase" DROP COLUMN "activeResearchType";` | **BLOCKED** để tự thực hiện — policy đã được Owner xác nhận trực tiếp (§10); chỉ làm sau backup + xác nhận riêng. Không nằm trong draft được apply |
| **Data rollback** | Không có thao tác ghi vào dữ liệu cũ nên không cần; **không xóa progress người chơi** để "phục hồi" | Bắt buộc |

> Rollback SQL trên **chỉ là tài liệu tham khảo**, không được đưa vào migration và không được chạy trong phiên này.

---

## 9. Validation Checklist

### 9.1 Đã kiểm tra tĩnh (trong phiên lập kế hoạch — không ghi dữ liệu)

- [x] §4 → Baseline → SQL draft khớp từng field/type/default/nullable (§10 baseline).
- [x] 56 model dự kiến = 53 + 3; 4 enum giữ nguyên.
- [x] Relation hai chiều đầy đủ; mỗi cặp model là cặp duy nhất → không cần `@relation("Tên")`.
- [x] `onDelete: Cascade` / `onUpdate: Cascade` khớp baseline và convention migration cũ.
- [x] 3 unique index đúng tên convention `Model_field_key`; không có `@@index` thừa.
- [x] `@default(cuid())` không sinh DB default; `@updatedAt` không sinh DB default (đối chiếu `2026-11-03T1433_init` và `2026-11-06T0455_roadmap_stages`).
- [x] SQL không có `DROP`, `RENAME`, `UPDATE`, `DELETE`.
- [x] Không có FK giữa 3 bảng mới; không vòng lặp.
- [x] Provider SQL draft = PostgreSQL theo `migration_lock.toml` + script prepare (§7).
- [x] `prisma/schema.prisma` chưa thay đổi (vẫn 53 model, 4 enum, provider sqlite).
- [x] `git diff --stat` rỗng; không có file migration mới.

### 9.2 Sẽ kiểm tra ở WP-2/WP-4 (sau khi được phép implement — KHÔNG làm ở đây)

- [ ] `prisma validate` với schema đã cập nhật (`schema.prisma` cho dev, `schema.postgresql.prisma` đã regenerate cho prod).
- [ ] `npm run db:generate` / `db:generate:postgres` thành công.
- [ ] Pre-flight count: `User`, `WorldBase`, `WorldResearch`, `WorldBuildingReward` — ghi baseline.
- [ ] Post-flight count: bằng pre-flight.
- [ ] Mọi row cũ có `activeResearchType = 'WORLD'`; `activeResearchStartedAt = NULL`.
- [ ] `GET /api/world` load base cũ; response shape unchanged.
- [ ] Test unique: 2 lần tạo civ cùng `userId` → 1 thành công, 1 P2002.
- [ ] Test xóa `User` → cascade xóa 3 bảng Civilization (môi trường test).
- [ ] Không có dữ liệu World nào bị xóa bởi migration.

> Không chạy `prisma validate` trên schema **đề xuất** trong phiên này vì muốn validate phải sửa `schema.prisma` — bị cấm. Kiểm tra tĩnh ở trên là phạm vi cho phép.

---

## 10. Xác nhận trực tiếp từ Owner (không dùng Owner Review Checklist)

> Theo chỉ thị của Owner ("hỏi trực tiếp, không cần owner review"), các nội dung dưới đây đã được hỏi và trả lời **trực tiếp** ngày 2026-11-26. Không còn bước chờ review nào.

| # | Câu hỏi trực tiếp | Câu trả lời của Owner | Hệ quả |
|---|---|---|---|
| 1 | Giữ nguyên baseline `PHASE3A-SCHEMA-BASELINE-001` (đúng §4, không thêm/bớt field)? | **Giữ nguyên** | Baseline không đổi; không cần Schema Change Request |
| 2 | Provider đích khi apply migration? | **PostgreSQL** | Draft SQL §3 giữ nguyên cú pháp PostgreSQL; không cần đổi sang SQLite |
| 3 | R-1: xóa bản ghi `PlayerCivilization` rồi tạo lại, `civilizationId` giữ `String` NOT NULL? | **Xóa rồi tạo lại** | Đúng baseline §3.1; không cần field nullable |
| 4 | Chính sách rollback §8 (code rollback tự động; destructive schema rollback BLOCKED trừ khi có backup + xác nhận riêng)? | **Chấp nhận** | Giữ nguyên §8; không tự rollback destructive |

**Đã được Owner xác nhận trực tiếp từ trước (plan §2.0):** D-01=A, D-02=C, D-03=A, D-04=A, D-05=B, D-06=rule, D-07=A, D-08=A, D-09=A, D-10=B; R-1=xóa/chọn lại; R-2=chỉ `status = ACTIVE`.
**Tình trạng kỹ thuật (không phải lựa chọn):** B-01/B-02 vẫn OPEN ở 3C; migration này không giải quyết; chưa/không apply migration trong phiên này.

---

## 11. Final Migration Status

**SCHEMA FROZEN — MIGRATION FILE CREATED — NOT APPLIED**

- Baseline `PHASE3A-SCHEMA-BASELINE-001` đã **FROZEN**; §4 được giữ nguyên, không lệch (xem §10 baseline).
- Migration SQL draft ở §3 hoàn chỉnh về mặt nội dung: **additive-only**, đúng baseline, không DROP/RENAME/overwrite, thứ tự và FK hợp lệ.
- Draft §3 đã được hiện thực hóa thành file migration (xem §12). Nội dung câu lệnh SQL giữ nguyên so với draft đã duyệt; chỉ phần comment header được đổi để ghi nhận trạng thái tạo file.
- **KHÔNG** có nghĩa là đã apply — chưa chạy migrate/db push, chưa ghi database, chưa sửa `schema.prisma`, chưa đánh dấu Phase 3A COMPLETE.
- Các mục `BLOCKED` (§7–§8) chỉ áp dụng cho hành động destructive (rollback schema, migrate/apply), **không** làm thay đổi nội dung đã duyệt. Nếu sau này Owner yêu cầu chỉnh field/type/relation → lập **Schema Change Request** riêng, không sửa baseline âm thầm.

---

## 12. Migration File Creation Record

> Ghi nhận việc tạo file migration theo đúng draft đã được Owner xác nhận trực tiếp (§10). Không thay đổi baseline; không apply.

| Hạng mục | Giá trị |
|---|---|
| Migration ID | `2026-11-26T0000_civilization_foundation` |
| Đường dẫn | `prisma/migrations/2026-11-26T0000_civilization_foundation/migration.sql` |
| Ngày tạo | 2026-11-26 |
| Baseline | `PHASE3A-SCHEMA-BASELINE-001` (FROZEN 2026-11-26) — không đổi |
| Nguồn SQL | §3 của tài liệu này; đối chiếu plan V2 §4 + §10 baseline |
| Provider | PostgreSQL (`migration_lock.toml = postgresql`) |
| FINAL STATUS | **CREATED — STATIC VALIDATION PASSED** |

### 12.1 Các thay đổi được triển khai trong file

1. `ALTER TABLE "WorldBase"` — thêm `activeResearchType TEXT NOT NULL DEFAULT 'WORLD'` và `activeResearchStartedAt TIMESTAMP(3)` (nullable).
2. `CREATE TABLE "PlayerCivilization"` — 7 field, PK `id`, unique `userId`, FK `userId → User(id)` CASCADE.
3. `CREATE TABLE "CivilizationResearch"` — 7 field, PK `id`, unique `(userId, techKey)`, FK CASCADE.
4. `CREATE TABLE "CivilizationMilestoneProgress"` — 6 field (không `updatedAt`), PK `id`, unique `(userId, stageId)`, FK CASCADE.
5. Không có `DROP`, `RENAME`, `UPDATE`, `DELETE`, data backfill, `@@index` thừa, hay object ngoài baseline.

### 12.2 Quyết định Owner đã phê duyệt (ghi nhận — không tạo quyết định mới)

- **R-1 = CONFIRMED** (xóa/buộc chọn lại): `civilizationId` giữ `String NOT NULL`; xóa row rồi tạo lại là logic 3D, không phải migration này.
- **R-2 = CONFIRMED** (chỉ `status = "ACTIVE"`): dùng `WorldBaseOccupation` hiện có; **không** đổi schema 3A.
- Giữ nguyên baseline; provider đích **PostgreSQL**; rollback: code rollback tự động, destructive schema rollback **BLOCKED** trừ khi có backup + xác nhận riêng.

### 12.3 Kết quả static validation (không ghi database)

- SQL trong file **khớp từng câu lệnh** với draft §3 (so sánh sau khi loại comment) — PASS.
- Kiểm tra tĩnh 20/20 PASS: số lượng `ALTER TABLE ADD COLUMN` = 2, `CREATE TABLE` = 3, `CREATE UNIQUE INDEX` = 3, FK = 3 (đều `ON DELETE CASCADE ON UPDATE CASCADE` tới `User(id)`); field/type/default/nullable/PK/unique khớp baseline §3, §5, §6, §7, §8; không có tên object ngoài phạm vi; `schema.prisma` vẫn 53 model / 4 enum / 0 artifact Civilization; lịch sử migration = 22 cũ + 1 mới.
- `npx prisma validate --schema prisma/schema.prisma` → schema hiện tại **valid** (không sửa schema).
- Ghi chú: quét từ khóa destructive ban đầu khớp 6 lần tại `ON DELETE CASCADE` / `ON UPDATE CASCADE`; đây là referential action **bắt buộc** theo baseline §8, không phải thao tác destructive. Sau khi loại các clause này, không còn `DROP/RENAME/TRUNCATE/UPDATE/DELETE/ALTER COLUMN` nào.

### 12.4 Giới hạn chưa được kiểm chứng

- Chưa apply migration; chưa đo thời gian backfill của `ADD COLUMN ... NOT NULL DEFAULT 'WORLD'` trên staging.
- Chưa chạy `prisma validate` trên schema **đề xuất** (§4 preview) vì bị cấm sửa `schema.prisma` ở bước này — thuộc WP-2.
- Chưa có pre/post row count, chưa test cascade runtime, chưa kiểm tra response shape `GET /api/world`, chưa generate client theo schema mới.
- B-01/B-02 vẫn OPEN (xử lý ở 3C); D-05=B (B-08) vẫn là implementation OPEN ở 3B/3C; B-14 chưa đo.

### 12.5 Trạng thái

**CREATED — STATIC VALIDATION PASSED.** Migration **CREATED — NOT APPLIED**; Phase 3A **không** COMPLETE.
