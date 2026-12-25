# A2OJ Phase 10 — Browser QA

Ngày: 2026-12-24

## Trạng thái: PARTIAL / BLOCKED

## Evidence thực tế
- Screenshot thật (OpenCode browser tool): `artifacts/qa-phase9/seasonal/home-desktop-default.png` (home desktop, badge mùa lễ Noel).
- Screenshot thật: `artifacts/qa-phase9/lesson-generator/generate-page-desktop.png`.
- Runtime page compile/access local: `/` 200, `/lessons/generate` 200, `/api/seasonal` 200, `/api/lessons/config` 200 (Phase 9 local run).

## Chưa đạt yêu cầu Phase 10
- Chưa có screenshot contest list/detail/problem/submit trên desktop+mobile.
- Chưa chạy 8 viewport bắt buộc.
- Chưa kiểm dark/light, reduced motion, navigation đầy đủ, form contest, console/network errors đầy đủ.
- Chưa có artifacts riêng trong `artifacts/qa-phase10/` (thư mục có thể tạo nhưng không có screenshot mới thật).

## Kết luận
**NOT PASS** cho browser QA contest. Cần chạy Playwright/manual QA trên staging/local với 8 viewport và lưu screenshot/console log thật.
