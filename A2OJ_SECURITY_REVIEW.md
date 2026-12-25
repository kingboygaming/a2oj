# A2OJ Security Review — Seasonal Engine & Instant Lesson Generator

Ngày: 2026-12-24 · Phạm vi: thiết kế bảo mật trước triển khai (sẽ cập nhật kết quả kiểm thử ở `A2OJ_SECURITY_AUDIT.md`).

## 1. Mô hình tin cậy

| Bề mặt | Tin cậy | Kiểm soát |
|---|---|---|
| `oj_session` HMAC cookie | Tin cậy đã xác thực | `getCurrentUser()`, `sessionVersion`, `httpOnly`, `sameSite:lax` (`src/lib/auth.ts`) |
| Input chủ đề / nội dung bài do người dùng | **Không tin cậy** | Zod v4, giới hạn kích thước, escape/render qua `Markdown.tsx` (ReactMarkdown, không `dangerouslySetInnerHTML`) |
| Output LLM / template (statement, lời giải, test) | **Không tin cậy** | Schema validation, không tự tin là đúng, **không thực thi ngoài sandbox** |
| Admin seasonal config | Tin cậy có điều kiện (ADMIN) | `themeId` allowlist; **không** nhận CSS/JS/URL ảnh tùy ý |
| `localStorage` seasonal preference | Không tin cậy | Parse an toàn, fallback `auto`, chỉ lấy `themeId` từ catalog |

## 2. Thực thi code — Ranh giới đỏ (Critical)

- **Cấm** gọi `gradeWithCompiler` / `runTimed` (`src/lib/judge.ts:114-222`, `spawn` trực tiếp trên server chính, không rlimit/Docker) cho bất kỳ code nào do LLM/template/người dùng nhập trong Lesson Generator.
- **Chỉ cho phép** hai đường đã cô lập:
  1. `ENABLE_IDE_DOCKER_RUN === "true"` → `runCodeOnSamples` (`src/lib/ide-runner.ts:287-311`): remote runner HTTPS + HMAC-SHA256 (`timestamp ±60s`, `nonce` chống replay) hoặc local Docker `--network=none --memory=768m --memory-swap=768m --cpus=1 --pids-limit=64 --read-only --cap-drop=ALL --security-opt=no-new-privileges:true --user=65534:65534 --tmpfs=/tmp:...`, timeout 1–3s, output 2MB (`src/lib/ide-runner.ts:153-180`; `docker/ide-runner/server.py:38-73,157-239`).
  2. `JUDGE_MODE ∈ {cloud, judge0, wandbox}` hoặc `VERCEL === "1"` → `runReferenceCodeWithFallback(..., false)` (`src/lib/judge.ts:1186`) chạy Wandbox/Judge0 ngoài server.
- Khi cả hai không bật: **không chạy code**, `validation_status = "UNVERIFIED"`, lý do `SANDBOX_NOT_CONFIGURED`. Không có external call tới dịch vụ trả phí khi chưa có key.
- Giới hạn tài nguyên bổ sung: mỗi lần validate tối đa 20 test/đợt (`MAX_SAMPLE_RUNS`), source ≤64KB, input/output ≤24KB, rate limit 4 validate/phút/người + 6 generate/phút/người (per-instance, không phải global quota trên Vercel — ghi rõ).

## 3. Bảo vệ hidden test cases & dữ liệu riêng tư

- `LessonHiddenTest` là bảng riêng; `LessonDraft.content` không chứa hidden input/output.
- `GET /api/lessons/[id]` trả `hiddenTestCount`, **không trả** hidden input/output; endpoint riêng kiểm tra `owner || TEACHER || ADMIN`.
- Khi publish, hidden test đi vào `TestCase(isSample:false)` và được bảo vệ sẵn bởi `src/app/api/problems/[id]/route.ts:73-87` (trả `{input:"", output:"", hidden:true}` cho user thường).
- Không trả `SESSION_SECRET`, `A2OJ_AI_API_KEY`, `IDE_RUNNER_SECRET`, `DATABASE_URL` ra client; `.env.example` chỉ đặt tên biến, comment rõ "server-only".
- Không log nội dung hidden test hay source code người dùng ra console production.

## 4. LLM / Secret / Chi phí

- Mọi khóa AI đọc duy nhất trên server từ `A2OJ_AI_API_KEY` (không `NEXT_PUBLIC_*`); timeout `AbortController`, giới hạn response size, retry tối đa 1 lần khi sai schema.
- Không tự đăng ký dịch vụ trả phí; không gọi API ngoài khi chưa có key; UI thể hiện rõ `aiConfigured: false`.
- Chống prompt injection trong chủ đề người dùng: chủ đề chỉ là dữ liệu bao trong JSON message có phân tách ranh giới, output bắt buộc qua Zod; **không** cho output LLM chỉ định lệnh chạy, đường dẫn file hay quyền admin.

## 5. XSS / CSRF / Abuse

- Statement/explanation render bằng ReactMarkdown + KaTeX (không `dangerouslySetInnerHTML`); CSS seasonal chỉ là token & SVG tĩnh từ catalog, không inject style/user HTML.
- Same-origin check (`origin.host === host`) cho mọi POST có tạo nội dung/chạy code, theo mẫu `src/app/api/ide/run/route.ts:31-44`.
- Cookie `sameSite: "lax"` + origin check giảm CSRF; không dùng cookie seasonal cho quyền.
- Rate limit chống lạm dụng tài nguyên (lưu ý `src/lib/rate-limit.ts` per-instance → cần Redis/Vercel KV nếu cần global quota; ghi nhận là hạn chế vận hành).
- Admin seasonal: chỉ `ADMIN`, zod strict, không cho chuyển `enabled` của built-in thành cấu hình tùy ý ngoài allowlist.

## 6. Rủi ro còn lại (đã xác minh, không giấu)

1. **`Problem.memoryLimitMb` không được judge áp dụng** (`src/lib/judge.ts`) → bài xuất bản từ Lesson Generator có thể vượt RAM khai báo khi chấm thật. Cần sửa judge ở phase sau (ngoài phạm vi module; không tự nâng cấp hệ thống chấm).
2. **Docker runner chưa bật trên máy dev hiện tại** (`docker` CLI missing; `.env` chỉ có `ENABLE_IDE_DOCKER_RUN` name) → validation động không thể kiểm chứng live ở môi trường này; mọi trạng thái vẫn `UNVERIFIED`.
3. **Rate limit in-memory per-instance** → không phải hàng đợi toàn cục trên serverless.
