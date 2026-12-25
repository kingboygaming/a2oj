# A2OJ Phase 11 — Submission Pipeline

## Trạng thái: PARTIAL

## Điều tra (bằng chứng)
- Code path (`src/app/api/submissions/route.ts`): validate/auth/contest access/registration checks → tạo submission (`RUNNING`) → gọi `judgeSubmission(...)` trực tiếp → cập nhật verdict → trả 201. Đây là đường đồng bộ trong request.
- Repro local temp DB (`JUDGE_MODE=mock`, port 3197): submit sau đăng ký trả 201, có record, verdict AC. Chứng minh path API + DB + status hoạt động ở mode mock.
- Phase 10 repro (không ép mock): request không hoàn tất/HTTP 000 khi dừng server; không quan sát thấy record trong temp DB. Nguyên nhân phù hợp: blocking judge path + môi trường judge chậm/không phù hợp; không có bằng chứng deadlock DB.

## Root cause
- **Primary:** Submission judging chạy đồng bộ trong API request (blocking). Không phù hợp contest tải thật.
- **Secondary:** không có same-origin guard nhất quán trên mutation submit/register (đã harden tối thiểu).

## Đã sửa
- Same-origin guard cho POST `/api/submissions` (và contest mutations liên quan).

## Chưa sửa (cần quyết định kiến trúc)
- Chuyển submit sang async: tạo record QUEUED → enqueue worker → trả 202; frontend poll status.
- Idempotency/dedupe key cho submit retry.
- Timeout/retry/dead-letter cho worker.
- Không chạy judge thật trên Next.js host process.

## Kết luận
- Submission API/persistence ở mock mode: PASS.
- Submission pipeline production-grade async: PARTIAL/BLOCKED (chưa refactor queue-first).
