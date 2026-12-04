# A2 Kingdom — Phase 3A Schema Baseline

> **Baseline ID:** `PHASE3A-SCHEMA-BASELINE-001`
> **Trạng thái:** **FROZEN** (đóng băng để làm nguồn duy nhất cho migration draft)
> **Ngày freeze:** 2026-11-26
> **Nguồn gốc duy nhất:** `A2_KINGDOM_PHASE3A_IMPLEMENTATION_PLAN_V2.md` **mục §4 — Proposed Civilization Data Model** (dòng 141–194), đối chiếu với §2.0–§2.3 (biên bản phê duyệt trực tiếp).
> **Quy tắc sau freeze:** Mọi thay đổi phải được ghi nhận thành **Schema Change Request** riêng. Không âm thầm sửa baseline này. Không tự phê duyệt Schema Change Request.

---

## 1. Nguồn gốc & cách xử lý yêu cầu đối chiếu Approval

| Hạng mục | Giá trị |
|---|---|
| Nguồn schema | `A2_KINGDOM_PHASE3A_IMPLEMENTATION_PLAN_V2.md` §4.1 (bảng model/field) + §4.2 (giải thích) |
| Nguồn quyết định | Câu trả lời **trực tiếp của Owner** ngày 2026-11-26, ghi tại §2.0–§2.1 của plan |
| "Owner Approval / Approval Matrix mới nhất" | Theo chỉ thị trực tiếp của Owner ("không sử dụng `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` nữa, hỏi trực tiếp"), bảng phê duyệt hợp lệ là **§2.0–§2.1 trong plan**, không phải file Approval cũ |
| Kiểm tra file Approval cũ | Đã kiểm tra: `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` vẫn ghi 10/10 `PENDING`, không có ô `[x]`, Change Log dòng 352 vẫn "Chưa có phản hồi". **Không dùng làm nguồn; không chỉnh sửa.** |
| Xử lý yêu cầu "nếu §4 mâu thuẫn với Owner Approval thì dừng" | Không có mâu thuẫn với nguồn phê duyệt **được Owner chỉ định dùng** (§2). File Approval cũ bị loại theo chỉ thị trực tiếp nên không phát sinh lệnh dừng. Phát hiện này được ghi rõ ở đây để minh bạch. |
| Đối chiếu schema hiện tại | `prisma/schema.prisma`: 53 models, 4 enums; chưa có model/cột Civilization; các field `User`/`WorldBase` hiện tại còn nguyên. Baseline chỉ **thêm**, không xóa/sửa field cũ. |

---

## 2. Owner decisions liên quan

| Decision | Lựa chọn trực tiếp | Ảnh hưởng tới baseline |
|---|---|---|
| D-01 = A | Civilization thuộc `User` | `userId` trên cả 3 model; FK → `User.id`; relation arrays trên `User` |
| D-02 = C | Reset toàn bộ sau PvP | Schema lưu đủ để xóa theo `userId`; `civilizationLevel @default(1)` |
| D-03 = A | Không hoàn tài nguyên | **Không** có `ResearchRefund` |
| D-04 = A | Chỉ `WorldResearch` dùng speed | `activeResearchType @default("WORLD")` bảo vệ row cũ |
| D-05 = B | Bật Rome infantry power vào PvP | **Không đổi schema**; thuộc 3B/3C |
| D-06 = rule | Thua + mất căn cứ → chọn lại | **Không** có `switchCount`, cooldown; `selectedAt` ghi thời điểm chọn lại |
| D-07 = A | Không bảng history | `level` + `completedAt` trên `CivilizationResearch`; giữ 3 model |
| D-08 = A | Visual Variant trước | **Không** thêm building type |
| D-09 = A | Thêm `activeResearchStartedAt` ngay | Cột `DateTime?` trên `WorldBase` thuộc baseline 3A |
| D-10 = B | Gộp 5 màn hình | **Không đổi schema**; thuộc 3E |
| R-1 = CONFIRMED | Xóa / buộc chọn lại `civilizationId` | Xóa bản ghi `PlayerCivilization` rồi tạo lại → `civilizationId` không cần nullable |
| R-2 = CONFIRMED | Chỉ occupation `status = "ACTIVE"` | Dùng `WorldBaseOccupation` hiện có; **không** thêm field |

---

## 3. Model inventory (field, type, nullable, default)

### 3.1 `PlayerCivilization` (model mới)

| Field | Type (Prisma) | Nullable | Default | Ghi chú |
|---|---|---|---|---|
| `id` | `String` | No | `@default(cuid())` | `@id` |
| `userId` | `String` | No | — | `@unique`; FK → `User.id` |
| `civilizationId` | `String` | No | — | Mã nền hiện tại; không nullable (R-1: xóa row, chọn lại) |
| `civilizationLevel` | `Int` | No | `1` | Reset về 1 khi defeat (D-02=C) |
| `selectedAt` | `DateTime` | No | `@default(now())` | Thời điểm chọn/chọn lại (D-06) |
| `createdAt` | `DateTime` | No | `@default(now())` | Audit |
| `updatedAt` | `DateTime` | No | `@updatedAt` | Audit |

**Không có:** `switchCount`, cooldown, `version`, `lastSwitchAt`, `baseId`.

### 3.2 `CivilizationResearch` (model mới)

| Field | Type (Prisma) | Nullable | Default | Ghi chú |
|---|---|---|---|---|
| `id` | `String` | No | `@default(cuid())` | `@id` |
| `userId` | `String` | No | — | FK → `User.id`; một phần của `@@unique([userId, techKey])` |
| `techKey` | `String` | No | — | Config key (không enum) |
| `level` | `Int` | No | `0` | Level cao nhất (D-07=A) |
| `completedAt` | `DateTime` | Yes | `null` | Lần hoàn thành gần nhất (D-07=A) |
| `createdAt` | `DateTime` | No | `@default(now())` | Audit |
| `updatedAt` | `DateTime` | No | `@updatedAt` | Audit |

**Không có:** `startedAt`, `completesAt`, `baseId`, bảng history.

### 3.3 `CivilizationMilestoneProgress` (model mới)

| Field | Type (Prisma) | Nullable | Default | Ghi chú |
|---|---|---|---|---|
| `id` | `String` | No | `@default(cuid())` | `@id` |
| `userId` | `String` | No | — | FK → `User.id`; một phần của `@@unique([userId, stageId])` |
| `stageId` | `String` | No | — | Config key (không enum) |
| `achievedAt` | `DateTime` | No | `@default(now())` | Thời điểm đạt cấp |
| `rewardGranted` | `Boolean` | No | `false` | Idempotency thưởng |
| `createdAt` | `DateTime` | No | `@default(now())` | Audit |

**Không có:** `updatedAt` (§4 không liệt kê → không tự thêm), `baseId`.

### 3.4 `User` (model hiện có — chỉ bổ sung relation field)

| Field (mới) | Type | Ghi chú |
|---|---|---|
| `playerCivilization` | `PlayerCivilization?` | Relation array/optional, **không sinh cột SQL** |
| `civilizationResearches` | `CivilizationResearch[]` | **Không sinh cột SQL** |
| `civilizationMilestones` | `CivilizationMilestoneProgress[]` | **Không sinh cột SQL** |

Không sửa/xóa field `User` hiện có (đã có `worldBase WorldBase?`, `worldBaseOccupations`, v.v.).

### 3.5 `WorldBase` (model hiện có — chỉ bổ sung 2 cột)

| Field (mới) | Type | Nullable | Default | Ghi chú |
|---|---|---|---|---|
| `activeResearchType` | `String` | No | `"WORLD"` | D-04=A; row cũ tự động `"WORLD"` |
| `activeResearchStartedAt` | `DateTime` | Yes | `null` | D-09=A; row cũ `NULL`, không backfill |

Không đổi `activeResearchKey`, `activeResearchLevel`, `researchCompletesAt`, `version`, `marchActive` hay bất kỳ field/index cũ nào.

---

## 4. Relations và cardinality

| Relation | Cardinality | Prisma khai báo | Phía ngược lại |
|---|---|---|---|
| `User` ↔ `PlayerCivilization` | 1 : 0..1 | `PlayerCivilization.user User @relation(fields: [userId], references: [id], onDelete: Cascade)` | `User.playerCivilization PlayerCivilization?` |
| `User` ↔ `CivilizationResearch` | 1 : 0..N | `CivilizationResearch.user User @relation(fields: [userId], references: [id], onDelete: Cascade)` | `User.civilizationResearches CivilizationResearch[]` |
| `User` ↔ `CivilizationMilestoneProgress` | 1 : 0..N | `CivilizationMilestoneProgress.user User @relation(fields: [userId], references: [id], onDelete: Cascade)` | `User.civilizationMilestones CivilizationMilestoneProgress[]` |
| `WorldBase` ↔ civilization models | **Không có edge trực tiếp** | Ownership theo `User` (D-01=A); `WorldBase.userId` là cầu nối gameplay | — |
| `PlayerCivilization` ↔ `CivilizationResearch` / `CivilizationMilestoneProgress` | **Không có FK trực tiếp** | Cùng thuộc `User`; reset/xóa theo `userId` (D-02=C, R-1) | — |

> Mỗi cặp model ở trên là cặp quan hệ **duy nhất**, nên không cần `@relation("Tên")` phân biệt. Không tự thêm named relation.

---

## 5. Unique constraints

| Đối tượng | Constraint | SQL index tương ứng |
|---|---|---|
| `PlayerCivilization.userId` | `@unique` | `PlayerCivilization_userId_key` |
| `CivilizationResearch` | `@@unique([userId, techKey])` | `CivilizationResearch_userId_techKey_key` |
| `CivilizationMilestoneProgress` | `@@unique([userId, stageId])` | `CivilizationMilestoneProgress_userId_stageId_key` |

Không có `@@unique` bổ sung. Không dùng `@@id` composite.

---

## 6. Indexes

| Model | Index | Nguồn |
|---|---|---|
| `PlayerCivilization` | `PlayerCivilization_userId_key` (unique) | `@unique` trên `userId` |
| `CivilizationResearch` | `CivilizationResearch_userId_techKey_key` (unique) | `@@unique([userId, techKey])` |
| `CivilizationMilestoneProgress` | `CivilizationMilestoneProgress_userId_stageId_key` (unique) | `@@unique([userId, stageId])` |

**Không** tạo `@@index` riêng: unique đã tạo index prefix phục vụ truy vấn/xóa theo `userId`. Không thêm index ngoài baseline (§4 không đề xuất).

---

## 7. Nullable / default values (tổng hợp)

| Field | Nullable | Default hành vi |
|---|---|---|
| `PlayerCivilization.id` | No | client `cuid()` |
| `PlayerCivilization.userId` | No | do client cung cấp |
| `PlayerCivilization.civilizationId` | No | do client cung cấp |
| `PlayerCivilization.civilizationLevel` | No | `1` |
| `PlayerCivilization.selectedAt` | No | `now()` |
| `PlayerCivilization.createdAt` | No | `now()` |
| `PlayerCivilization.updatedAt` | No | `@updatedAt` (client-managed) |
| `CivilizationResearch.id` | No | client `cuid()` |
| `CivilizationResearch.userId` / `techKey` | No | do client cung cấp |
| `CivilizationResearch.level` | No | `0` |
| `CivilizationResearch.completedAt` | **Yes** | `null` |
| `CivilizationResearch.createdAt` | No | `now()` |
| `CivilizationResearch.updatedAt` | No | `@updatedAt` |
| `CivilizationMilestoneProgress.id` | No | client `cuid()` |
| `CivilizationMilestoneProgress.userId` / `stageId` | No | do client cung cấp |
| `CivilizationMilestoneProgress.achievedAt` | No | `now()` |
| `CivilizationMilestoneProgress.rewardGranted` | No | `false` |
| `CivilizationMilestoneProgress.createdAt` | No | `now()` |
| `WorldBase.activeResearchType` | No | `"WORLD"` (backfill row cũ) |
| `WorldBase.activeResearchStartedAt` | **Yes** | `null` (row cũ `NULL`) |

---

## 8. Referential actions

| FK | onDelete | onUpdate | Lý do |
|---|---|---|---|
| `PlayerCivilization.userId → User.id` | `Cascade` | `Cascade` (mặc định Prisma/PostgreSQL) | D-01=A; xóa user → xóa civilization |
| `CivilizationResearch.userId → User.id` | `Cascade` | `Cascade` | D-01=A |
| `CivilizationMilestoneProgress.userId → User.id` | `Cascade` | `Cascade` | D-01=A |

**Không** có FK tới `WorldBase`: base reset/relocate (PvP) không xóa civilization progress (D-01=A). Việc xóa progress sau defeat là **logic 3D** theo D-02=C + R-1, thực hiện bằng `deleteMany({ where: { userId } })` — không phải referential action.

---

## 9. Những nội dung nằm ngoài phạm vi (KHÔNG thuộc baseline)

| Nội dung | Lý do loại |
|---|---|
| `ResearchRefund` ledger | D-03=A (không hoàn) |
| Bảng research history | D-07=A |
| `switchCount`, cooldown field, `version`, `lastSwitchAt` trên `PlayerCivilization` | D-06 = thua/chọn lại, không switching có cooldown/giới hạn |
| Building type mới / gameplay effect | D-08=A |
| `Civilization`, `CivilizationTechnology`, `CivilizationMilestone`, `PlayerCivilizationProgress` | Thuộc bản V2.1, không được Owner chọn (§2.3 của plan) |
| `activeCivilizationResearchKey`, `baseId` ownership | Bị loại bởi D-01=A / bản refine |
| API `/api/world/civilization/*`, Bonus Engine, `calculateCounterPower` | 3B/3C (D-05=B) |
| Reset/xóa/chọn lại sau defeat, milestone reward | 3D (D-02=C, R-1, R-2) |
| UI 5 màn hình, Visual Variant render | 3E (D-10=B, D-08=A) |
| March capacity multiplier | B-03; D-08=A không có Unique Building |
| Sửa `src/**`, chạy migration, apply migration | Ngoài phạm vi PLAN ONLY |

---

## 10. Traceability §4 → Baseline (kiểm tra không lệch)

| §4 dòng | Nội dung | Baseline mục | Khớp |
|---|---|---|---|
| 149–155 | `PlayerCivilization` + 7 field | §3.1 | ✅ |
| 156–162 | `CivilizationResearch` + 7 field | §3.2 | ✅ |
| 163–169 | `CivilizationMilestoneProgress` + 6 field (không `updatedAt`) | §3.3 | ✅ |
| 170 | 3 relation arrays trên `User` | §3.4, §4 | ✅ |
| 171–172 | 2 cột `WorldBase` | §3.5 | ✅ |
| 174–180 | Danh sách bị loại | §9 | ✅ |
| 151, 158, 165 | `@unique`, `@@unique`, cascade | §5, §6, §8 | ✅ |

**Không tự thêm/xóa field; không đổi kiểu dữ liệu; không đổi relation; không tối ưu ngoài thiết kế đã duyệt.**

---

## 11. Change control

- Baseline này là **duy nhất** cho Phase 3A. Mọi sai lệch sau đây phải đi qua **Schema Change Request** (tài liệu riêng, có lý do + Owner approval):
  - thêm/xóa field hoặc model;
  - đổi kiểu dữ liệu/default/nullable;
  - đổi relation/cardinality/referential action;
  - đổi unique/index;
  - đổi provider hoặc chiến lược migration.
- Không tự phê duyệt Schema Change Request.
- Không ghi đè baseline này âm thầm; mỗi lần cập nhật ghi rõ Schema Change Request ID và ngày.

---

## 12. Freeze statement

`PHASE3A-SCHEMA-BASELINE-001` được **FROZEN** tại thời điểm 2026-11-26 làm nguồn duy nhất để soạn migration draft. Trạng thái **CHƯA** apply migration, **CHƯA** đổi `schema.prisma`, **CHƯA** đổi database, **CHƯA** đánh dấu Phase 3A COMPLETE.

---

## 13. Xác nhận trực tiếp sau freeze (ghi nhận — không sửa baseline)

> Theo chỉ thị của Owner ("hỏi trực tiếp, không cần owner review"), các nội dung dưới đây đã được hỏi và trả lời trực tiếp ngày 2026-11-26. **Baseline ở §1–§12 không thay đổi**; các dòng này chỉ ghi nhận xác nhận.

| Câu hỏi trực tiếp | Câu trả lời của Owner | Hệ quả |
|---|---|---|
| Giữ nguyên baseline `PHASE3A-SCHEMA-BASELINE-001` (đúng §4)? | **Giữ nguyên** | Không cần Schema Change Request |
| Provider đích khi apply migration? | **PostgreSQL** | SQL draft giữ cú pháp PostgreSQL |
| R-1: xóa `PlayerCivilization` rồi tạo lại, `civilizationId` vẫn `String` NOT NULL? | **Xóa rồi tạo lại** | Đúng §3.1; không đổi nullable |
| Chính sách rollback §8 (code rollback tự động; destructive BLOCKED)? | **Chấp nhận** | Giữ nguyên §8; không tự rollback destructive |

Không còn bước Owner Review Checklist chờ duyệt cho baseline này. Mọi thay đổi sau này vẫn phải đi qua Schema Change Request riêng (§11).

---

## 14. Ghi nhận tạo file migration — KHÔNG sửa baseline

> Mục này **chỉ ghi nhận sự kiện** tạo file migration từ baseline đã đóng băng. Nội dung §1–§13 giữ nguyên; đây **không phải** Schema Change Request và không làm thay đổi field/model/relation/index/constraint nào.

| Hạng mục | Giá trị |
|---|---|
| Migration ID | `2026-11-26T0000_civilization_foundation` |
| Đường dẫn | `prisma/migrations/2026-11-26T0000_civilization_foundation/migration.sql` |
| Ngày tạo | 2026-11-26 |
| Baseline áp dụng | `PHASE3A-SCHEMA-BASELINE-001` (nguyên vẹn) |
| Đối chiếu | SQL khớp §3 review + §3/§5/§6/§7/§8 baseline; static validation 20/20 PASS |
| Thay đổi baseline | **KHÔNG** (không thêm/xóa/sửa field, model, relation, unique, index) |
| FINAL STATUS | **CREATED — STATIC VALIDATION PASSED** (migration CREATED — NOT APPLIED; chưa ghi database; `schema.prisma` chưa đổi; Phase 3A chưa COMPLETE) |
