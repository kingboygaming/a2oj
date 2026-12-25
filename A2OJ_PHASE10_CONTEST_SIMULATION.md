# A2OJ Phase 10 — Contest Simulation

Ngày: 2026-12-24
Môi trường: local Next dev (`localhost:3198`) + SQLite temp DB `tmp/qa-phase10-contest.db` (biệt lập, dữ liệu test). Không production.

## Dữ liệu test tạo
- Admin: `contest_admin` (ADMIN)
- Student: `contest_user` (STUDENT)
- Contest: `phase10-final-contest` (public, started, no password, ICPC)
- Problem: `sum-a-b-phase10` (A+B, contestOnly, 1 sample + 1 hidden)

## Kịch bản chạy

| Bước | Kết quả | Bằng chứng |
|---|---|---|
| Admin/seed tạo contest+problem | PASS | `tmp/seed-phase10.js` output JSON ids |
| Danh sách contest | PASS | `GET /api/contests` 200 |
| Participant xem contest detail | PASS | `GET /api/contests/phase10-final-contest` 200 (student/anon) |
| Submit trước khi đăng ký | PASS (bị chặn đúng) | `POST /api/submissions` => 403 `Bạn cần đăng ký contest trước khi nộp bài.` |
| Đăng ký contest | PASS | `POST /api/contests/phase10-final-contest` action=register => 200 `{ok:true}` |
| Submit sau đăng ký | **BLOCKED/FAIL (chưa xác minh)** | Request POST `/api/submissions` không trả response trong thời gian chờ; khi server dừng còn HTTP 000. DB temp kiểm tra sau đó: không có submission record. |
| Hệ thống chấm và hiển thị kết quả | BLOCKED | không có submission hoàn tất |
| Kiểm tra quyền truy cập dữ liệu | PARTIAL PASS | registration gate + authz checks ở các API khác |
| UI desktop/mobile | BLOCKED | chưa chạy browser matrix |
| Tác vụ đồng thời | NOT RUN |  |

## Kết luận simulation
**PARTIAL / NOT PASS**. Luồng contest cơ bản (list/detail/register gate) hoạt động ở mức API. Luồng nộp bài->chấm->kết quả **chưa được xác minh end-to-end** trong môi trường local này (request treo/không hoàn tất). Cần debug judge path/staging trước contest.
