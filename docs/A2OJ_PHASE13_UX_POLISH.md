# A2OJ Phase 13 — UX Polish

## Trạng thái: PARTIAL

## Thay đổi đã làm
- `src/components/ContributeForm.tsx`: thêm preview Markdown cho đề bài và gợi ý cấu trúc (Mô tả/Input/Output/Giới hạn/Ví dụ). Mục tiêu: giảm lỗi format khi đăng bài nhanh.

## Không thay đổi
- Không redesign form.
- Không đổi API/schema.
- Không sửa judge/submission flow.

## Cần làm tiếp (cần browser QA)
- Kiểm tra overflow mobile cho form dài.
- Kiểm tra trạng thái lỗi upload ZIP/PDF trên UI thật.
- Kiểm tra keyboard/focus cho preview toggle.
