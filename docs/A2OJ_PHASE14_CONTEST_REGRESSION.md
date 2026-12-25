# A2OJ Phase 14 — Contest/Judge Regression (Read-only)

## Trạng thái: PARTIAL (read-only smoke)

## Đã chạy
- `/contests` load thành công trên local temp DB (HTTP 200, screenshot `artifacts/phase14/contests-list-desktop.png`).
- `/problems` load thành công (HTTP 200, screenshot `artifacts/phase14/problems-list-desktop.png`).

## NOT RUN
- Contest detail, leaderboard, submission history, verdict display (chưa mở trang cụ thể).
- Production contest data (không được phép).
- Judge/submission runtime (không chạm code, không test write flow).

## Kết luận
Read-only smoke cơ bản PASS. Regression sâu NOT RUN.
