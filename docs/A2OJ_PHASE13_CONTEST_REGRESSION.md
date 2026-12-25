# A2OJ Phase 13 — Contest & Judge Regression

## Trạng thái: NOT RUN (code not touched)

## Phạm vi kiểm tra
- Không sửa `src/app/api/submissions*`, `src/lib/judge.ts`, `src/lib/submission-queue.ts`, `src/lib/submission-grading.ts`.
- Không sửa contest registration/leaderboard logic.

## Evidence
- Static: chỉ thay đổi seasonal UI/catalog và ContributeForm preview.
- Runtime regression contest/submission/judge: **NOT RUN**.

## Rủi ro
- Rủi ro regression thấp do không chạm judge path, nhưng vẫn chưa có smoke runtime xác nhận.
