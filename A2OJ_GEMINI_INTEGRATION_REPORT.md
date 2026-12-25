# A2OJ Gemini Integration Report — Phase 8A

Ngày: 2026-12-24
Phạm vi: `src/lib/lesson/provider.ts`, `src/lib/lesson/generator.ts`, `src/lib/lesson/service.ts`, `.env.example`

## Trạng thái: PARTIAL

## Mục tiêu
Tích hợp Google Gemini API làm provider thực tế cho Instant Lesson Generator, giữ abstraction hiện có, không hardcode secret, có timeout/retry/validation.

## Thay đổi đã thực hiện
- `src/lib/lesson/provider.ts` (sửa): thêm provider kind `gemini | openai-compatible`.
  - Gemini dùng `GEMINI_API_KEY` (ưu tiên), fallback `A2OJ_AI_API_KEY` chỉ cho tương thích; OpenAI-compatible dùng `A2OJ_AI_API_KEY`.
  - Endpoint Gemini REST: `POST {base}/models/{model}:generateContent` với header `x-goog-api-key` (server-side only), body `systemInstruction` + `contents` + `generationConfig.responseMimeType="application/json"`, `temperature=0.3`, `maxOutputTokens=6000`.
  - Model configurable: `GEMINI_MODEL` / `A2OJ_AI_MODEL`; default `gemini-2.0-flash` (có thể override). Không hardcode bắt buộc.
  - Provider selection configurable: `A2OJ_AI_PROVIDER=gemini|openai-compatible` (mặc định tự nhận theo key, fallback gemini).
  - Timeout 45s (`AbortController`), capped response 512KB, retry có giới hạn (`MAX_RETRIES=2`, tổng tối đa 3 lần) cho timeout/invalid schema/rate-limit/unavailable; không retry vô hạn.
  - Xử lý lỗi: 401/403 => key không hợp lệ/quyền; 404 => model không tồn tại/hỗ trợ; 429 => `RATE_LIMITED`; 5xx => `UNAVAILABLE`; safety block/finishReason => báo từ chối an toàn.
  - Output vẫn bị parse JSON + validate bằng Zod (`llmLessonOutputSchema`) + kiểm tra `referenceSolution.language` khớp yêu cầu trước khi chấp nhận. Nội dung LLM không được tin cậy.
  - Không log/return API key; `getAiProviderLabel()` chỉ trả `gemini`/hostname.
  - Sửa bug: `guidedNotes` có thể undefined (`(params.guidedNotes ?? "").trim()`).
- `src/lib/lesson/generator.ts`: message NOT_CONFIGURED nêu rõ `GEMINI_API_KEY/A2OJ_AI_API_KEY`.
- `src/lib/lesson/service.ts`: config message nêu trạng thái Gemini key (`GEMINI_API_KEY` server-side) và provider label.
- `.env.example`: thêm `GEMINI_API_KEY`, `GEMINI_MODEL`, `A2OJ_AI_PROVIDER`, ghi chú server-only.
- `.gitignore`: đã có `.env*` (đã kiểm tra) — PASS.

## Kiểm thử thực tế đã chạy (local stub, KHÔNG phải Gemini thật)
Lệnh:
```powershell
npx -y tsx tmp/test-gemini-integration2.mjs
```
Stub HTTP local mô phỏng Gemini `generateContent` (port 127.0.0.1:58617). Kết quả:
- `configured` PASS: `{configured:true,label:"gemini"}`
- `ok` PASS: `{provider:"gemini",model:"gemini-test-model",title:"Tổng hai số",hidden:2,lang:"CPP"}`
- `schema_missing` PASS: `{code:"INVALID_SCHEMA",status:422}`
- `badkey_401` PASS: `{code:"PROVIDER_ERROR",status:502,...}`
- `ratelimit_429` PASS: `{code:"RATE_LIMITED",status:429}`
- `unavailable_503` PASS: `{code:"UNAVAILABLE",status:503}`
- `safety_block` PASS: `{code:"PROVIDER_ERROR",status:502, msg:"Gemini dừng phản hồi do chính sách an toàn (SAFETY)..."}`
- `badjson` PASS: `{code:"INVALID_SCHEMA",status:422}`
- `missing_key` PASS: `{code:"NOT_CONFIGURED",status:503,...}`

## Kiểm thử thực tế Gemini API (bắt buộc theo spec)
- **BLOCKED.** `GEMINI_API_KEY` không có trong môi trường (`GEMINI_API_KEY=False`).
- Không gửi request thật tới Gemini.
- Không dùng mock/stub để tuyên bố Gemini API đã hoạt động.

## Các case theo yêu cầu
| Case | Trạng thái | Bằng chứng |
|---|---|---|
| Generation thành công | PARTIAL (stub) / BLOCKED (real) | stub `ok` PASS |
| Prompt ngắn | BLOCKED (real) | code path nhận topic ngắn hợp lệ |
| Prompt chi tiết | BLOCKED (real) | guidedNotes được truyền/sanitize |
| Output không đúng schema | PASS (stub) | `schema_missing` -> INVALID_SCHEMA |
| Nội dung thiếu trường | PASS (stub) | Zod reject |
| Timeout | PARTIAL | AbortController + code path có; timeout thực 45s chưa đợi hết trong test |
| Rate limit | PASS (stub) | 429 -> RATE_LIMITED |
| API key không hợp lệ | PASS (stub) | 401 -> PROVIDER_ERROR |
| Provider unavailable | PASS (stub) | 503 -> UNAVAILABLE |
| Nội dung bị từ chối | PASS (stub) | SAFETY finishReason |
| Retry sau lỗi tạm thời | PARTIAL | code có retry (MAX_RETRIES=2) cho retryable; chưa đo số lần retry bằng counter thực tế |

## Rủi ro / còn thiếu
- Chưa xác minh model ID mặc định (`gemini-2.0-flash`) bằng tài liệu chính thức trong phiên này (web search bị paywall 402; docs fetch redirect/JS-rendered). Model phải được xác nhận/cấu hình qua `GEMINI_MODEL`.
- Chưa test với Gemini API thật (thiếu key).
- Chưa test prompt thật tiếng Việt dài / structured output thực tế từ Gemini.
- Không có retry backoff jitter (chỉ retry loop đơn giản); đủ cho giới hạn hiện tại nhưng nên theo dõi quota.
- Generate route không phân biệt 429 từ provider vs local rate-limit ở message (nhưng status code được giữ).

## Kết luận
Tích hợp code-level hoàn tất và có bằng chứng chạy thật với endpoint HTTP tương thích Gemini (stub local). **Không được coi là Gemini real PASS.** Cần đặt `GEMINI_API_KEY` server-side và chạy smoke test thật trước staging.
