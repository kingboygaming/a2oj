# A2OJ Phase 14 — Bug Fixes

## Trạng thái: NO CODE FIX

Không phát hiện lỗi code mới cần sửa trong phạm vi đã chạy.

## Sự cố môi trường đã xử lý (không phải sửa product code)
- Temp DB copy sai schema gây lỗi 500 Prisma `table does not exist` khi chạy browser QA lần đầu. Khắc phục: tạo temp DB mới + `prisma db push` trên temp DB + seed dữ liệu test.
- Agent-browser `fill/click` cú pháp bị PowerShell/@ parsing; khắc phục bằng quote args.

## Không thay đổi
- Không sửa judge/submission pipeline.
- Không sửa schema/migration.
- Không sửa code product.
