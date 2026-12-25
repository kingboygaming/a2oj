# A2OJ Phase 10 — Security & Access Control Report

Ngày: 2026-12-24

## Trạng thái: PARTIAL

## Phạm vi đã kiểm tra
- API: contests list/detail/register/password, submissions create/detail/status, judge signed endpoint, admin submission delete, lesson/seasonal APIs (kế thừa Phase 9).
- Local runtime smoke (temp DB): contest/submission/lesson/seasonal endpoints.

## Kết quả tích cực (có bằng chứng)
- `passwordHash` không trả về contest list/detail (`safeContest` loại passwordHash).
- Contest detail ẩn trước start trừ organizer/unlocked.
- Submission detail chỉ owner hoặc TEACHER/ADMIN (403 cho người khác).
- Submission tạo: yêu cầu đăng nhập; contest submission kiểm tra contest access/password, registration, time window, problem thuộc contest.
- Chưa đăng ký contest => submit bị chặn 403 (runtime local).
- Hidden lesson tests không lộ qua list/detail; hidden endpoint 403 cho non-owner (Phase 9 runtime).
- Judge submission endpoint xác minh QStash signature.
- Admin submission delete yêu cầu ADMIN.

## Rủi ro / gaps (chưa fix)
1. **Contest registration endpoint** (`POST /api/contests/[id]` action=register) không kiểm same-origin, không kiểm tra contest password access/start/end/capacity — có thể đăng ký ngoài UI/cross-site tùy bối cảnh.
2. **Submissions POST** không kiểm same-origin (các lesson mutations có).
3. **Rate limiting** in-memory (không global) — nguy cơ spam submit/register.
4. **Judge runtime chưa xác minh** end-to-end trong simulation (request submit bị treo/hủy); cần xác nhận không treo request production path.
5. **CORS/same-origin** chưa nhất quán cho mọi mutation.
6. Chưa pentest IDOR, XSS markdown/problem statement, CSRF-like flows, brute force contest password, log leakage.
7. Admin seasonal mutations chưa có same-origin guard (đã nêu Phase 9).

## Phạm vi chưa kiểm chứng
- Pentest thực tế, load/race, session fixation/CSRF đầy đủ, production config, secrets exposure trong bundle runtime.

## Khuyến nghị P0 trước contest
- Thêm same-origin cho mọi mutation (contest register/password/submit/admin).
- Với contest có password: yêu cầu access hợp lệ trước register (hoặc chấp nhận register nhưng vẫn chặn view/submit — quyết định rõ).
- Kiểm tra judge path timeout/failure trên staging; đảm bảo submission trả trạng thái QUEUED/RUNNING/ERROR rõ ràng, không treo request.
- Bật rate limit mạnh cho submit/login/password.
- Tắt/ẩn các tính năng không cần (lesson dynamic execution) nếu chưa an toàn.
