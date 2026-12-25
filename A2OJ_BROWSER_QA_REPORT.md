# A2OJ Browser QA Report — Phase 8E

Ngày: 2026-12-24

## Trạng thái: BLOCKED

## Phạm vi yêu cầu
- Desktop: 1920x1080, 1440x900, 1366x768
- Tablet: 1024x768, 768x1024
- Mobile: 430x932, 390x844, 360x800
- Seasonal: Noel/Valentine/Tết/default, chuyển theme, tắt hiệu ứng, dark/light, reduced motion.
- Lesson Generator: generate/preview/edit/save/validate/publish/error/loading.
- Console/network/overflow/keyboard/focus/Tiếng Việt/Monaco/problem shield/navigation.

## Thực tế đã thử / ràng buộc
- Không chạy Docker. Không có server dev đang chạy sẵn được xác nhận trong phiên.
- Workspace có browser namespace (Code Mode) nhưng không có bằng chứng phiên chạy browser automation hoàn chỉnh với screenshot lưu artifact trong lần này; không tạo screenshot giả.
- Do rủi ro chiếm tài nguyên/port và thiếu xác nhận app runtime ổn định trong môi trường hiện tại, QA browser thực tế chưa được thực hiện.

## Bằng chứng
- Không có screenshot thật. Thư mục `artifacts/qa-phase8/{seasonal,lesson-generator,responsive,errors}/` được tạo nhưng trống.

## Kết quả theo hạng mục
| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Seasonal theme switching | BLOCKED | cần browser run |
| Seasonal reduced motion/dark-light | BLOCKED | cần browser run |
| Lesson generator flow UI | BLOCKED | cần browser run |
| Responsive 8 viewports | BLOCKED | cần screenshots |
| Console/network errors | BLOCKED | cần browser run |
| Keyboard/focus | BLOCKED | cần browser run |
| Vietnamese text rendering | PARTIAL (static) | file-level UTF-8 scan PASS ở Phase 6; chưa xác nhận render |
| Monaco/problem shield | BLOCKED | cần browser run |

## Cần làm tiếp (an toàn)
1. Chạy `npm run dev` local (DB tạm), đăng nhập test user/admin.
2. Dùng Playwright/browser tool chạy 8 viewport, lưu screenshot vào `artifacts/qa-phase8/`.
3. Ghi console/network logs và lỗi UI thực tế.