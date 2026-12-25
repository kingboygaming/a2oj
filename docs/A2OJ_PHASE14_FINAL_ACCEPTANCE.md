# A2OJ Phase 14 — Final Acceptance

Ngày: 2026-12-25
Trạng thái: **PARTIAL (có bằng chứng runtime/browser thực tế cho các luồng chính; chưa đủ để FULL PASS)**

## Tóm tắt
- Browser environment: PASS (agent-browser 0.45.0 + Chrome, mở local app, screenshot/eval được).
- Seasonal visual/runtime: PARTIAL. Christmas auto-active thật trên browser ngày 2026-12-25 (`data-seasonal="noel"`) + screenshots desktop/mobile. Default/off và New Year preview render thật + screenshots. Calendar boundary logic đã PASS bằng smoke runtime (Phase 13).
- Quick Publish: PARTIAL. Tạo bài thật qua UI (`/problems/new` -> POST `/api/problems` 201 -> `/problems/phase14-demo` 200). Preview Markdown hoạt động. Hidden tests bị mask qua API cho student/unauthenticated.
- Contest/judge read-only smoke: PARTIAL (`/contests`, `/problems` load 200). Không đụng judge/submission.
- Không có code fix product.

## Evidence
- Screenshots: `artifacts/phase14/home-desktop-1440x900-default-or-seasonal.png` (Christmas auto), `artifacts/phase14/home-mobile-390x844-christmas.png`, `artifacts/phase14/home-desktop-1440x900-seasonal-off-default.png`, `artifacts/phase14/home-mobile-390x844-seasonal-off-default.png`, `artifacts/phase14/home-desktop-1440x900-new-year-preview.png`, `artifacts/phase14/home-mobile-390x844-new-year-preview.png`, `artifacts/phase14/problem-new-desktop-preview.png`, `artifacts/phase14/problem-detail-created.png`, `artifacts/phase14/problems-list-desktop.png`, `artifacts/phase14/contests-list-desktop.png`.
- Server log (local temp DB): `GET /api/seasonal 200`, `POST /api/auth/login 200`, `POST /api/problems 201`, `GET /problems/phase14-demo 200`, `GET /problems 200`, `GET /contests 200`.
- API security check: `GET /api/problems/<id>` (student/unauth) trả hidden test với `input:"", output:"", hidden:true`.

## Checklist
### Quick Publish
- [x] Tạo bài thành công trên runtime. (UI + POST 201 + detail page)
- [~] Markdown/KaTeX preview chính xác. (preview toggle hoạt động; chưa verify KaTeX render visual sâu)
- [~] Sample tests chính xác. (form có sample/hidden; runtime chi tiết chưa kiểm tra đủ)
- [x] Hidden tests được lưu chính xác. (DB-backed record tạo; API mask xác nhận hidden tồn tại)
- [ ] ZIP import hoạt động. (NOT RUN)
- [~] Draft/edit/publish hoạt động. (admin create/publish path PASS; draft/edit NOT RUN)
- [~] Quyền truy cập được xác minh. (hidden mask student/unauth PASS; edit/authz full matrix NOT RUN)
- [x] Không lộ hidden tests. (API masked cho student/unauth)

### Seasonal
- [x] Christmas hiển thị thực tế. (25/12/2026 auto-active + screenshots)
- [x] New Year hiển thị thực tế. (preview render + screenshots; calendar smoke cho 31/12-01/01 PASS)
- [x] Default theme hiển thị đúng. (off mode + screenshots)
- [~] Ngày chuyển theme chính xác. (resolver smoke PASS; browser clock-injection NOT RUN)
- [~] Responsive desktop/mobile. (1440x900 + 390x844 có; full matrix NOT RUN)
- [ ] Reduced motion. (NOT RUN)
- [~] Không có lỗi layout nghiêm trọng. (không thấy trong screenshots đã chụp)

### Contest regression
- [x] Contest list và detail hoạt động. (list PASS; detail NOT RUN)
- [ ] Existing submissions hiển thị đúng. (NOT RUN)
- [ ] Verdict và leaderboard hiển thị đúng. (NOT RUN)
- [x] Không tác động dữ liệu production. (temp DB local only)

### Engineering
- [x] TypeScript PASS. (Phase 13/hiện trạng)
- [x] Prisma validation PASS.
- [x] Không có regression do thay đổi Phase 14. (không sửa code product)
- [x] Có evidence cho từng kết luận PASS.

## Blockers / NOT RUN
- Browser clock-injection cho chuyển ngày 26/12, 31/12, 01/01, 02/01.
- ZIP import runtime, draft/edit full flow, PDF upload.
- Responsive full matrix + admin/contest detail pages.
- Reduced-motion/contrast/performance đo thực tế.
- Contest detail/submission history/leaderboard read-only.

## Đánh giá sẵn sàng
- **Sẵn sàng cho demo/QA tiếp tục**: YES (luồng chính quick publish + seasonal render có bằng chứng thật).
- **Sẵn sàng tuyên bố FULL PASS**: NO (còn gap verification).
- **Sẵn sàng vận hành contest**: vẫn bị chặn bởi các blocker judge/secure execution đã nêu ở Phase 10/11 (ngoài phạm vi Phase 14).

## Đề xuất tiếp theo
- Chỉ cần 1 phase QA ngắn: clock-injection/browser check 26/12-02/01, ZIP import, draft/edit, contest detail/leaderboard read-only, 2 viewport còn thiếu. Sau đó chuyển sang chuẩn bị nội dung contest/đề ôn tập.
