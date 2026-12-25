# A2OJ Phase 9 — PostgreSQL Temporary Migration QA

Ngày: 2026-12-24

## Trạng thái: BLOCKED (Postgres temp) / PARTIAL (static + SQLite temp evidence)

## 1) Kiểm tra schema/migration
- `prisma/schema.prisma` datasource: sqlite (local default).
- `prisma/schema.postgresql.prisma`: checked-in Postgres schema.
- `prisma/migrations/migration_lock.toml`: `provider = "postgresql"`.
- Migration đích: `prisma/migrations/2026-12-24T0000_seasonal_lesson_generator/migration.sql` (Postgres SQL, additive: CREATE TABLE/INDEX/CONSTRAINT; có rollback comment).
- `node scripts/prepare-postgres-schema.mjs --check` => PASS (`Prepared PostgreSQL Prisma schema; using checked-in versioned migrations.`)
- `npx prisma validate --schema prisma/schema.prisma` => PASS.

## 2) Thử nghiệm trên DB tạm (đã chạy, không production)
### SQLite temp (biệt lập)
Lệnh:
```powershell
$env:DATABASE_URL='file:./tmp/qa-phase9-browser.db'; npx prisma db push --schema prisma/schema.prisma --skip-generate --accept-data-loss
```
Kết quả: PASS (`SQLite database qa-phase9-browser.db created... in sync`).

CRUD smoke (Phase 8 evidence, DB temp `tmp/qa-phase8-test.db`):
```powershell
$env:DATABASE_URL='file:./tmp/qa-phase8-test.db'; node tmp/qa-phase8-crud.js
```
Kết quả: PASS `{"ok":true,"hiddenBefore":1,"hiddenAfterCascade":0,"readHasHidden":1,"author":"qa_tmp_user"}`.

### PostgreSQL migration apply
- Không có PostgreSQL temporary database/credentials trong env (`DATABASE_URL/DIRECT_URL` không set).
- Không thể `migrate deploy` Postgres migration lên SQLite (đã chứng minh Phase 8: P3019 provider mismatch).
- Không dùng/không yêu cầu production DB.

## 3) Chưa kiểm tra (Blocked)
- Apply migration trên PostgreSQL tạm thật.
- FK/index/constraints trên Postgres runtime.
- CRUD/transaction/cascade/Prisma Client trên Postgres thật.
- Ẩn hidden tests qua API trên Postgres-backed runtime.

## 4) Kết luận
- **BLOCKED — POSTGRESQL TEMP DATABASE NOT AVAILABLE**.
- Static/migration review và SQLite temp smoke không thay thế cho Postgres migration verification.
