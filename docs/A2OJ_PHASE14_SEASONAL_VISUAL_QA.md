# A2OJ Phase 14 — Seasonal Visual QA

## Trạng thái: PARTIAL

## Bằng chứng browser thực tế (local, 2026-12-25)
- Home desktop (1440x900) lúc mở trang thật: `document.documentElement.dataset.seasonal === "noel"` (Christmas auto-active). Screenshot: `artifacts/phase14/home-desktop-1440x900-default-or-seasonal.png`.
- Home mobile (390x844) Christmas auto-active: `artifacts/phase14/home-mobile-390x844-christmas.png`.
- Default/off (localStorage mode=off, reload): `data-seasonal=null`. Screenshots: `artifacts/phase14/home-desktop-1440x900-seasonal-off-default.png`, `artifacts/phase14/home-mobile-390x844-seasonal-off-default.png`.
- New Year preview (localStorage previewThemeId=new-year): `data-seasonal="new-year"`. Screenshots: `artifacts/phase14/home-desktop-1440x900-new-year-preview.png`, `artifacts/phase14/home-mobile-390x844-new-year-preview.png`.

## Bằng chứng API/runtime
- `GET /api/seasonal` trả 200 trong session chạy thật (server log).

## Calendar logic (đã PASS từ Phase 13 + tái xác nhận)
- 24-25/12 => noel; 26/12 => null; 31/12-01/01 => new-year; 02/01 => null. (tsx smoke, Phase 13).

## NOT RUN / PARTIAL
- Không giả lập clock trực tiếp trong browser cho mốc 26/12, 31/12, 01/01, 02/01 (đã xác minh bằng resolver smoke + preview/off UI).
- Chưa chụp Valentine/8/3/Halloween browser screenshots.
- Chưa kiểm tra reduced-motion thực tế, contrast đo đạc, performance.
- Console có lỗi cũ từ lần chạy DB lỗi trước đó (không phải regression của seasonal).

## Kết luận
Christmas render thật PASS ngày 25/12/2026. New Year render bằng preview PASS. Default/off PASS. Chuyển ngày tự động đã PASS ở resolver smoke; browser clock-injection chưa làm.
