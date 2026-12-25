# A2OJ Database Migration QA — Phase 8C

Ngày: 2026-12-24
Ràng buộc: không dùng DB production, không `db push` destructive trên DB thật, không sửa dữ liệu user.

## Trạng thái: PARTIAL

## Môi trường / phát hiện
- `DATABASE_URL` env: không set trong shell hiện tại (`False`).
- `.env.example` default: `DATABASE_URL="file:./dev.db"` (SQLite local). Có mẫu Postgres commented.
- Prisma schema datasource hiện tại: `provider="sqlite"` (`prisma/schema.prisma`).
- Migration lock: `prisma/migrations/migration_lock.toml` = `postgresql`; migration SQL `2026-12-24T0000_seasonal_lesson_generator/migration.sql` dùng cú pháp Postgres (`TIMESTAMP(3)`, quoted identifiers, enum type `"Language"`).
- `node scripts/prepare-postgres-schema.mjs --check` => PASS (schema Postgres checked-in đồng bộ).

## Lệnh đã chạy (DB tạm biệt lập)
1. Tạo DB tạm SQLite và áp schema:
```powershell
$env:DATABASE_URL='file:./tmp/qa-phase8-test.db'; npx prisma db push --schema prisma/schema.prisma --skip-generate --accept-data-loss
```
Kết quả: PASS. `SQLite database qa-phase8-test.db created at file:./tmp/qa-phase8-test.db`; `Your database is now in sync with your Prisma schema.`

2. Thử apply migration history (Postgres lock) lên SQLite tạm:
```powershell
$env:DATABASE_URL='file:./tmp/qa-phase8-migration.db'; npx prisma migrate deploy --schema prisma/schema.prisma
```
Kết quả: FAIL (expected incompatibility). `P3019: The datasource provider sqlite ... does not match ... migration_lock.toml postgresql`.

3. CRUD smoke trên DB tạm (Prisma Client, SQLite temp DB):
```powershell
$env:DATABASE_URL='file:./tmp/qa-phase8-test.db'; node tmp/qa-phase8-crud.js
```
Kết quả: PASS.
Output:
```json
{"ok":true,"hiddenBefore":1,"hiddenAfterCascade":0,"readHasHidden":1,"author":"qa_tmp_user"}
```
Đã kiểm tra:
- Tạo `SeasonalEvent` (DATE_RANGE) OK.
- Tạo `User`, `LessonDraft`, `LessonHiddenTest` OK.
- Quan hệ đọc draft + hiddenTests + author OK.
- Update draft status/validationStatus OK.
- Delete draft cascade xóa hidden tests OK (`hiddenAfterCascade:0`).

## Kiểm tra migration SQL (review tĩnh)
- Additive only: CREATE TABLE/INDEX/ADD CONSTRAINT; không DROP/RENAME/UPDATE/DELETE dữ liệu.
- Có bảng `SeasonalEvent`, `LessonDraft`, `LessonHiddenTest`.
- FK: `LessonDraft.authorId -> User.id` CASCADE; `LessonDraft.problemId -> Problem.id` SET NULL; `LessonHiddenTest.draftId -> LessonDraft.id` CASCADE.
- Unique/index: `SeasonalEvent.eventId`, `LessonDraft.problemId`, `LessonDraft(authorId,createdAt)`, `LessonHiddenTest(draftId,order)`.

## Chưa kiểm tra / Blocked
- **Apply migration SQL lên PostgreSQL tạm thực tế:** BLOCKED (không có PostgreSQL instance/credentials trong môi trường; không được dùng production).
- **`prisma migrate deploy` trên Postgres:** BLOCKED.
- **Transaction/rollback trên Postgres:** BLOCKED.
- **Kiểm tra tương thích runtime PostgreSQL bằng DB thật:** PARTIAL (schema check pass, migration SQL review pass, chưa chạy DB thật).

## Rủi ro
- Migration history đang lock Postgres; SQLite local dùng `db push`/schema sync, không dùng `migrate deploy` trực tiếp với history này.
- Cần quy trình rõ cho dev SQLite vs staging/prod Postgres.

## Kết luận
CRUD/schema cho models mới hoạt động trên SQLite tạm biệt lập (db push + Prisma client). Migration SQL additive và hợp lệ về mặt review, nhưng **chưa được chứng minh trên PostgreSQL tạm**. Không chạm DB thật.
