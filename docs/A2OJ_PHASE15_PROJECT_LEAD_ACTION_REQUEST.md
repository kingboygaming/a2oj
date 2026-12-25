# A2OJ Phase 15 - Project Lead Action Request

## Status
**NOT READY — AWAITING PROJECT LEAD**

## Baseline verified
- Read: `docs/A2OJ_PHASE15_BLOCKER_CLOSURE_REPORT.md`, `docs/A2OJ_PHASE15_PROJECT_LEAD_HANDOFF.md`.
- Evidence docs checked: `docs/A2OJ_PHASE15_STAGE5_1_HUMAN_E2E_GUIDE.md`, `docs/A2OJ_PHASE15_STAGE5_1_BROWSER_EVIDENCE.md`, `docs/A2OJ_PHASE15_STAGE5_1_POSTGRES_DRY_RUN.md`, `docs/A2OJ_PHASE15_STAGE5_1_INDEPENDENT_REVIEW.md`.
- No new Project Lead evidence/approval found.
- `git status` checked; dirty working tree preserved (no commit/reset/checkout/stash/push).

## Required actions (Project Lead)

### A. Human Browser E2E (BLOCKED)
Project Lead action:
- Chỉ định người kiểm thử (human tester).
- Xác nhận môi trường test riêng (local `D:\a2clttoj`, temp DB theo guide; không production DB).

Tester must do (real browser, no automation/JS dispatch/API substitute):
1. Đăng nhập bằng trình duyệt (manual typing + real submit) cho flow teacher/student theo guide.
2. Mở `/study/manage` (teacher) và xác minh quyền truy cập/phạm vi report.
3. Mở track/assignment (student), click thật `Đánh dấu xong`.
4. Reload trang và xác nhận trạng thái progress được lưu (persistence).
5. Xác nhận student bị từ chối `/study/manage`.

Evidence to provide:
- Screenshot/log: login success, manage page, track/report, denied manage, before click, after click, after reload.
- Ghi rõ tester, thời gian, browser/version, URL, account role test (không password thật).

Constraints:
- Không dùng tài khoản/mật khẩu production.
- Không dùng JS dispatch/API call để thay click thật.

PASS condition:
- Human login E2E PASS + real toggle click PASS + reload persistence PASS, có bằng chứng truy vết.

### B. PostgreSQL non-production dry-run (BLOCKED)
Project Lead action (required before any technical run):
- Xác nhận môi trường PostgreSQL non-production được phê duyệt.
- Xác nhận database không chứa dữ liệu production.
- Xác nhận quyền kết nối và phạm vi dry-run.
- Xác nhận quyền reset dữ liệu test nếu cần.
- Xác nhận backup/snapshot + rollback expectation.

After explicit approval only:
- Lập/execute dry-run trên môi trường đã duyệt; ghi schema before/after, command/log/result, rollback note.
- Không đọc `.env` để tìm connection string. Không kết nối khi chưa có approval.

PASS condition:
- Dry-run PASS trên non-prod được duyệt với evidence (log/result/rollback) hoặc BLOCKED lý do rõ ràng.

### C. Independent QA (UNAVAILABLE)
Project Lead action:
- Chỉ định reviewer độc lập (không phải người thực hiện fix trong cùng session).

Reviewer scope (read-only, no code edits):
- Security, authorization, same-origin/CSRF, ownership, data integrity, migration safety, regression, E2E evidence.
- Tự đưa verdict PASS/PARTIAL/FAIL/UNAVAILABLE với dẫn chứng.

Evidence to provide:
- Báo cáo độc lập riêng (ví dụ `docs/A2OJ_PHASE15_STAGE5_2_INDEPENDENT_REVIEW.md`) có verdict + evidence refs.

PASS condition:
- Có verdict độc lập chấp nhận được và không còn blocker nghiêm trọng chưa xử lý.

## What this request does NOT do
- No feature work, no code changes, no migration, no DB connection, no `.env` read.
- No judge changes.
- No fake evidence / no self-assigned PASS.
