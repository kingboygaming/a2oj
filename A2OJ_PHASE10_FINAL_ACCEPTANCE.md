# A2OJ Phase 10 — Final Acceptance (Contest Readiness)

Ngày: 2026-12-24
Branch: `main...origin/main` (dirty). Không commit/push/reset. Không đụng production DB.

## 1) Tổng số blocker
- **Kế thừa Phase 9:** 6 blocker (Gemini real key, safe sandbox, Postgres temp, browser QA đầy đủ, security runtime đầy đủ, repo-wide lint pre-existing).
- **Mới phát hiện Phase 10:** 3 blocker/rủi ro P0-P1
  1. Contest submission end-to-end chưa xác minh: POST submit sau đăng ký bị treo/không hoàn tất trong local simulation.
  2. Contest registration mutation thiếu same-origin/password-gate chặt (rủi ro bảo mật).
  3. Submission mutation thiếu same-origin/rate-limit đủ mạnh (rủi ro spam/CSRF-like).
- **Đã xử lý hoàn toàn:** 0 blocker code (không sửa code production trong Phase 10; chỉ audit/smoke/báo cáo).

## 2) Workstream status
| Workstream | Trạng thái |
|---|---|
| A Contest Core & Backend | PARTIAL |
| B Database & Migration | PARTIAL / BLOCKED (Postgres temp) |
| C Browser QA & UI | PARTIAL / BLOCKED |
| D Security & Access Control | PARTIAL |
| E Gemini & AI Integration | BLOCKED (real) / PARTIAL (code) |
| F Sandbox & Lesson Generator | BLOCKED |
| G Integration & Release QA | PARTIAL |

## 3) Files thay đổi (Phase 10)
- Báo cáo: `A2OJ_PHASE10_TRIAGE.md`, `A2OJ_PHASE10_PARALLEL_EXECUTION.md`, `A2OJ_PHASE10_DATABASE_QA.md`, `A2OJ_PHASE10_BROWSER_QA.md`, `A2OJ_PHASE10_SECURITY_REPORT.md`, `A2OJ_PHASE10_CONTEST_SIMULATION.md`, `A2OJ_PHASE10_FINAL_ACCEPTANCE.md`.
- Artifacts: `artifacts/qa-phase10/` (tạo; không có screenshot mới thật). Có screenshots Phase 9 cũ.
- Temp scripts/db (local): `tmp/seed-phase10.js`, `tmp/qa-phase10-contest.db` (không production).

## 4) Tests đã chạy và kết quả thật
- `npx prisma validate --schema prisma/schema.prisma` → PASS.
- `npx tsc --noEmit` → PASS.
- `node scripts/prepare-postgres-schema.mjs --check` → PASS.
- Prisma db push temp DB `tmp/qa-phase10-contest.db` → PASS.
- Seed contest data temp DB → PASS.
- API smoke local (port 3198, temp DB): `GET /api/contests` 200; `GET /api/contests/phase10-final-contest` 200; submit trước đăng ký 403; register 200. Submit sau đăng ký: không hoàn tất (HTTP 000 khi dừng).
- Phase 9 runtime evidence còn hợp lệ: hidden tests không lộ, lesson publish gate 422 khi FAILED, auth/admin guards 401/403.

## 5) Lỗi còn tồn tại / chưa xác minh
- Submission->judge->result end-to-end chưa PASS.
- Postgres temp migration chưa chạy.
- Browser QA matrix 8 viewport chưa chạy.
- Gemini real chưa xác minh.
- Dynamic sandbox an toàn chưa có.
- Repo-wide lint pre-existing FAIL.
- Same-origin/rate-limit gaps trên một số mutation.

## 6) Rủi ro nếu mở contest ngay
- **Cao:** nếu judge path treo/lỗi như simulation local, thí sinh không nhận kết quả nộp bài.
- **Cao:** chưa có backup/restore drill DB contest.
- **Trung bình:** thiếu rate-limit/same-origin nhất quán có thể bị spam/abuse.
- **Trung bình:** chưa QA browser mobile đầy đủ cho luồng contest.
- **Thấp cho contest core (nếu tắt):** Gemini/sandbox lesson generator chưa an toàn nhưng không cần cho contest.

## 7) Tính năng cần tạm vô hiệu hóa / cô lập
- Tắt public access cho Instant Lesson Generator dynamic validation/AI generation nếu chưa cần contest (hoặc giữ rõ UNVERIFIED, không chạy untrusted code).
- Không bật sandbox/local compiler cho untrusted code.
- Không quảng bá tính năng Gemini là "đã xác minh" nếu chưa có key smoke thật.

## 8) Checklist vận hành contest (tối thiểu)
- [ ] Backup DB trước contest; xác minh restore trên bản sao.
- [ ] Chạy migration trên Postgres temp/staging rồi mới production.
- [ ] Smoke test staging: login, vào contest, xem đề, đăng ký, nộp bài, thấy verdict.
- [ ] Xác nhận judge worker/queue chạy và có timeout/error rõ ràng.
- [ ] Kiểm tra rate limit submit/login.
- [ ] Tài khoản admin + 2 tài khoản thí sinh test.
- [ ] Theo dõi logs/API 5xx trong 15 phút đầu.
- [ ] Kế hoạch tạm dừng nhận bài / thông báo sự cố.
- [ ] Không mở tính năng chưa xác minh (Gemini real, sandbox).

## 9) Quyết định
- **READY FOR INTERNAL TEST:** NO (chưa pass submit->judge E2E).
- **READY FOR STAGING:** NO.
- **READY FOR CONTEST:** **NOT READY**.
- **PRODUCTION READY:** NO.

## 10) Cần Project Lead phê duyệt / cung cấp
1. Cung cấp PostgreSQL temp DB (không production) để chạy migration QA.
2. Quyết định có dùng Gemini thật cho contest không; nếu có, cấu hình `GEMINI_API_KEY` server-side (không qua chat).
3. Quyết định phạm vi contest: có cần judge tự động không (nếu có thì phải fix/xác minh judge path trước).
4. Chấp thuận cửa sổ staging để chạy browser QA 8 viewport + contest simulation thật.
5. Chấp thuận hardening code P0 (same-origin/rate-limit/register gate) trước khi mở contest.
