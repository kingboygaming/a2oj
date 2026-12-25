# A2OJ Phase 9 — Gemini Verification

Ngày: 2026-12-24

## Trạng thái: BLOCKED (real Gemini) / PARTIAL (code+stub)

## 1) Kiểm tra implementation (đã đọc code)
- `src/lib/lesson/provider.ts`: Gemini REST `POST {base}/models/{model}:generateContent`, header `x-goog-api-key` (server-side), body `systemInstruction + contents + generationConfig.responseMimeType="application/json"`. Có timeout 45s, response cap 512KB, retry có giới hạn (MAX_RETRIES=2), map lỗi 400/401/403/404/429/5xx/safety/invalid JSON/schema mismatch. Output parse JSON + Zod `llmLessonOutputSchema` + kiểm tra `referenceSolution.language`.
- `src/lib/lesson/generator.ts`: `llm` source yêu cầu AI configured; auto có fallback template khi provider unavailable/rate-limit/timeout.
- `src/app/api/lessons/generate/route.ts`: same-origin, auth, rate-limit, Zod request schema, trả mã lỗi provider.
- `src/app/api/lessons/config/route.ts`: chỉ trả config an toàn (không key).
- `.env.example`: có `GEMINI_API_KEY`, `GEMINI_MODEL`, `A2OJ_AI_PROVIDER` (server-only).

## 2) Secret handling
- PASS (static): key đọc từ env server-side (`GEMINI_API_KEY`/`A2OJ_AI_API_KEY`); không `NEXT_PUBLIC_*`; không log key; không trả key qua API; `.gitignore` có `.env*`.

## 3) Xác minh model/tài liệu chính thức
- **CHƯA XÁC MINH đầy đủ.** Đã thử webfetch tới docs Google (`ai.google.dev/gemini-api/docs/*`) nhưng bị redirect sang `aistudio.google.com` (JS-rendered; nội dung lấy được không ổn định/không đủ làm bằng chứng model list). Web search của môi trường trả 402.
- Do đó **không khẳng định** `gemini-2.0-flash` (default hiện tại) còn là model được hỗ trợ tại thời điểm chạy. Model được để cấu hình qua `GEMINI_MODEL`/`A2OJ_AI_MODEL` (đúng yêu cầu).

## 4) Real API smoke test
- **BLOCKED — GEMINI_API_KEY NOT CONFIGURED** (`GEMINI_API_KEY=False` trong shell env). Không gửi request thật tới Gemini. Không yêu cầu user gửi key qua chat.

## 5) Evidence local (stub, không phải real Gemini)
- `npx -y tsx tmp/test-gemini-integration2.mjs` (Phase 8, local HTTP stub) PASS: configured/ok/schema_missing/badkey_401/ratelimit_429/unavailable_503/safety_block/badjson/missing_key.
- Đây là bằng chứng code-path HTTP integration; **không được tính là Real Gemini API PASS**.

## 6) Kết luận
- Code integration: PARTIAL.
- Real Gemini verification: BLOCKED.
- Hành động cần người vận hành: đặt `GEMINI_API_KEY` server-side (không qua chat), chọn `GEMINI_MODEL` theo docs Google chính thức hiện hành, chạy 1 smoke test có kiểm soát quota.
