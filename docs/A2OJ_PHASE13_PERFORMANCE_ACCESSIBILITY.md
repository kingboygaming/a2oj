# A2OJ Phase 13 — Performance & Accessibility

## Trạng thái: PARTIAL (static)

## Static checks
- Seasonal CSS giữ guard reduced-motion và data-led suppression.
- Seasonal layer dùng `pointer-events:none`, fixed overlay, không chặn nội dung.
- Shield cho code/editor/problem-md có trong CSS.
- Preview control có nút bấm; mode buttons có role radio/radiogroup (đã có từ trước).

## NOT RUN
- Đo Lighthouse/CLS/LCP.
- Kiểm tra keyboard navigation thực tế trên browser.
- Kiểm tra contrast thực tế cho theme mới bằng screenshot/axe.
- Kiểm tra animation performance trên mobile.

## Ghi chú
- Theme mới dùng token/motif nhẹ, không thêm JS animation nặng.
