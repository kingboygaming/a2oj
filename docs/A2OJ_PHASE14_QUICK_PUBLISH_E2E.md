# A2OJ Phase 14 — Quick Publish E2E

## Trạng thái: PARTIAL

## Đã chạy (runtime/browser thật)
- Đăng nhập admin test (`admin14`) trên local app: PASS (redirect về home).
- Mở `/problems/new`: PASS (trang load, form hiển thị đầy đủ các trường chính).
- Preview Markdown: PASS (click "Xem preview" trên browser; screenshot `artifacts/phase14/problem-new-desktop-preview.png`).
- Tạo bài tối thiểu: PASS. Nhập slug `phase14-demo`, title `Phase14 Demo`, giữ statement mặc định, click "Đăng đề" => redirect `/problems/phase14-demo`.
- Trang chi tiết bài mới tạo: PASS (screenshot `artifacts/phase14/problem-detail-created.png`).

## Hidden test security (runtime API)
- API `GET /api/problems/cmy1tvxad00017xo4qkbrgyxj` với student cookie: hidden test trả `input:"", output:"", hidden:true`; sample test hiển thị bình thường. PASS.
- API same endpoint unauthenticated: cũng mask hidden test. PASS.

## NOT RUN / PARTIAL
- Import ZIP testcase qua UI: NOT RUN.
- ZIP sai/duplicate/encoding/newline validation: NOT RUN.
- Draft save/reopen/edit/publish đầy đủ: PARTIAL (đã tạo + publish path admin; chưa test draft student flow).
- PDF attachment: NOT RUN.
- Kiểm tra keyboard/responsive của form: NOT RUN.

## Lỗi phát hiện
- Không phát hiện lỗi blocker mới trong flow đã chạy.
