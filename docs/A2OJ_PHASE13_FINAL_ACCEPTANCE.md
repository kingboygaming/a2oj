# A2OJ Phase 13 — Final Acceptance

Ngày: 2026-12-24
Trạng thái: **PARTIAL / NOT READY TO CLAIM FULL PASS**

## Tóm tắt
- Seasonal calendar logic được smoke thực tế bằng `tsx` cho các mốc yêu cầu (Giáng sinh, năm mới, 2027 boundary, Valentine/8-3/1-4/1-5/2-9/Halloween, Tết 2026/2027): **PASS**.
- Quick Problem Publishing: chức năng chính đã có theo code; thêm preview markdown; hidden tests được mask ở API/detail. Runtime browser E2E: **NOT RUN**.
- Contest/judge: không chạm code; regression runtime **NOT RUN**.
- Browser QA/screenshots/responsive/console/network: **BLOCKED/NOT RUN**.

## Checklist
### Quick Problem Publishing
- [ ] Tạo bài thành công. (NOT RUN runtime)
- [~] Markdown + KaTeX hoạt động. (code path có; browser NOT RUN)
- [~] Sample tests chính xác. (schema/UI/API có; runtime NOT RUN)
- [~] Hidden tests chính xác và được bảo vệ. (static/code PASS; runtime pentest NOT RUN)
- [~] ZIP import hoạt động. (code path có; runtime NOT RUN)
- [~] Draft/edit/publish hoạt động. (code path có; runtime NOT RUN)
- [~] API authorization đúng. (static PASS; runtime NOT RUN)
- [~] Không regression judge compatibility. (no code touch; runtime NOT RUN)

### Seasonal Engine
- [x] Christmas hoạt động đúng ngày. (resolver smoke PASS)
- [x] New Year hoạt động đúng ngày. (resolver smoke PASS)
- [x] Các theme khác hoạt động đúng lịch. (resolver smoke PASS cho event đã cấu hình)
- [x] Timezone Việt Nam chính xác. (Asia/Ho_Chi_Minh trong config/smoke)
- [~] Admin control hoạt động. (code có; runtime NOT RUN)
- [~] Fallback hoạt động. (code có; runtime NOT RUN)
- [ ] Responsive. (NOT RUN)
- [~] Reduced motion. (CSS static PASS; browser NOT RUN)
- [~] Không ảnh hưởng giao diện mặc định. (static PASS; browser NOT RUN)

### Browser QA
- [ ] Các viewport được kiểm tra. (NOT RUN)
- [ ] Có screenshot thực tế. (NOT RUN)
- [ ] Không có lỗi nghiêm trọng trên console. (NOT RUN)
- [ ] Các luồng chính hoạt động. (NOT RUN)

### Contest Regression
- [ ] Registration. (NOT RUN)
- [ ] Submission. (NOT RUN)
- [ ] Judge verdict. (NOT RUN)
- [ ] Leaderboard. (NOT RUN)
- [~] Hidden-test protection. (code/static PASS; runtime NOT RUN)

## Blockers
- Không có browser E2E evidence (screenshots/console/network).
- Không có runtime smoke cho create/edit/publish/import ZIP.
- Không có contest regression runtime sau các phase gần đây.

## Đề xuất phase tiếp theo
- Phase 14: Browser QA + runtime smoke có bằng chứng (ưu tiên `/problems/new`, seasonal screenshots 6 theme, contest regression read-only). Không mở rộng tính năng mới.
