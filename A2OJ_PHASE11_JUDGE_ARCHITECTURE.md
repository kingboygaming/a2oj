# A2OJ Phase 11 — Judge Architecture

## Trạng thái: PARTIAL

## Kiến trúc hiện có (đọc code)
- `src/app/api/submissions/route.ts`: nhận submit; nhánh Vercel+QStash enqueue (`QUEUED`) có tồn tại; nhánh thường tạo `RUNNING` và judge đồng bộ.
- `src/lib/submission-queue.ts`: QStash publish tới `/api/judge/submission`, retries=3, dedup `submission-{id}`, flow control parallelism 2.
- `src/app/api/judge/submission/route.ts`: verify QStash signature, claim submission atomically, gọi `gradeStoredSubmission`, cập nhật kết quả; lỗi tạm trả 503 để retry.
- `src/lib/submission-grading.ts`: chọn test set (contest limit/hidden tests), gọi `judgeSubmission`.
- `src/lib/judge.ts`: local compiler/runner (g++/python) qua `runTimed`; có timeout, output limit, normalize compare, heuristic. Cũng có path cloud/interactive qua `ide-runner`.
- `src/lib/ide-runner.ts`: remote runner có HMAC signature; local Docker runner (`docker run --network=none --read-only --cap-drop=ALL ...`) nhưng Docker bị cấm bởi ràng buộc phase.

## Đánh giá
- Có nền tảng queue/worker (QStash) nhưng phụ thuộc cấu hình env + endpoint public.
- Local compiler path (`g++/python` trực tiếp host) **không phải sandbox an toàn**.
- Docker runner có hardening tốt hơn nhưng bị cấm dùng trong phase này.
- Verdict statuses tồn tại trong schema/UI một phần (AC/WA/CE/RTE/TLE...), cần kiểm tra đầy đủ MLE/OLE/System Error.

## Quyết định
- Không tuyên bố secure execution PASS.
- Không dùng child_process local compiler làm sandbox an toàn.
- Nếu không có remote isolated runner được chứng minh: judge E2E BLOCKED.
