# A2OJ Phase 11 — Database QA

## Trạng thái: PARTIAL / BLOCKED

## Đã xác minh
- `npx prisma validate --schema prisma/schema.prisma` PASS.
- `node scripts/prepare-postgres-schema.mjs --check` PASS.
- SQLite temp DB contest (`tmp/qa-phase10-contest.db`) push+seed PASS.
- Mock submission tạo record thật và lưu verdict trong local temp DB (Phase 11 repro).

## Chưa xác minh
- PostgreSQL temporary migration/CRUD/transaction/rollback: BLOCKED (không có Postgres temp).
- Backup/restore drill.
- Duplicate submission/idempotency dưới concurrent load.
- Worker retry/lock behavior trên DB thật.

## Rủi ro
- Không có backup/restore drill => rủi ro dữ liệu contest.
- Submission sync path có thể tạo record nhưng request treo khi judge chậm.
