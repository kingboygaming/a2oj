# A2OJ Quick Problem Publishing

## Kết luận
**VERIFIED (đã có sẵn, hoạt động theo code) + cải thiện UX nhỏ.** Không tạo hệ thống mới song song.

## Luồng hiện có
1. User đăng nhập mở `/problems/new`.
2. Điền form `ContributeForm` và submit POST `/api/problems`.
3. API validate Zod, kiểm tra slug trùng, kiểm tra PDF, tạo Problem + TestCase.
4. Teacher/Admin: `published=true`; Student: `published=false` (chờ duyệt).
5. Owner/Admin chỉnh sửa tại `/problems/[slug]/edit` (PATCH `/api/problems/[id]`).
6. Admin quản lý tại `/admin/problems`.

## Trường dữ liệu hỗ trợ (đã có)
- Tên bài: `title`.
- Đề bài: `statement` Markdown+KaTeX; có thể đính kèm PDF (`statementPdfPath`).
- Sample/hidden tests: `testCases[]` với `isSample`, `points`, input/output; import ZIP.
- Điểm/giới hạn: `timeLimitMs`, `memoryLimitMb`, `scoringMode`, test points.
- Tags/chủ đề/độ khó: `tags`, `difficulty`.
- Khác: judge type, interactor, IO mode FILE/STDIO, gacha reward, special card, heuristic badge.

## Thay đổi đã triển khai (phase này)
- `src/components/ContributeForm.tsx`: thêm nút **Xem preview/Ẩn preview** cho statement Markdown (dùng `Markdown` component có sẵn), thêm gợi ý mục Input/Output/Giới hạn/Ví dụ.
- Không đổi schema/API/judge contract.

## Bảo mật/đúng dữ liệu
- Hidden tests không trả cho non-staff/non-author ở GET problem API; trang detail chỉ query sample tests.
- Không lộ hidden tests qua UI form cho học sinh khác (edit chỉ owner unpublished/admin).
- PDF upload được verify server-side.

## Kiểm thử
- `npx tsc --noEmit`: PASS (sau sửa).
- Browser QA tạo/chỉnh sửa/xuất bản thực tế: **CHƯA CHẠY** (chưa có bằng chứng UI).

## Khoảng trống còn lại
- Chưa có field tách riêng Input/Output/Constraints/Sample Explanation (đang dùng Markdown template) — chấp nhận được, không đổi schema.
- Chưa có bulk import full problem package.
- Cần browser QA cho flow tạo/sửa/duyệt.
