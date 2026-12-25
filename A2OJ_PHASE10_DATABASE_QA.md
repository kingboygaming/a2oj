# A2OJ Phase 10 — Database QA

Ngày: 2026-12-24

## Trạng thái: PARTIAL / BLOCKED (Postgres)

## Đã làm
- Prisma schema validate: PASS (`npx prisma validate --schema prisma/schema.prisma`).
- Postgres schema check: PASS (`node scripts/prepare-postgres-schema.mjs --check`).
- DB temp biệt lập (SQLite): `tmp/qa-phase10-contest.db` tạo bằng `prisma db push --force-reset --skip-generate --accept-data-loss` (DATABASE_URL chỉ trỏ file temp).
- Seed dữ liệu contest test (temp DB): tạo admin/student/problem/contest/contestProblem thành công bằng script `tmp/seed-phase10.js` (output JSON ids). Không đụng DB production/user.

## Kiểm tra quan sát
- Quan hệ contest-problem tạo được.
- Submission chưa được tạo trong lần thử submit bị treo (DB check trả `[]`) — không có bằng chứng mất dữ liệu, nhưng cũng chưa chứng minh lưu submission thành công end-to-end.

## Chưa kiểm tra / Blocked
- PostgreSQL temp migration apply/CRUD/transaction/rollback: **BLOCKED — POSTGRESQL TEMP DATABASE NOT AVAILABLE**.
- Backup/restore drill cho DB contest.
- Concurrency/load trên DB thật.

## Khuyến nghị vận hành contest
- Dùng PostgreSQL staging/production đã backup trước contest.
- Chạy migration trên DB tạm Postgres trước khi áp dụng thật.
- Snapshot/backup trước giờ mở contest; có quy trình restore.
