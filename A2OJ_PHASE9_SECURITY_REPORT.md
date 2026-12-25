# A2OJ Phase 9 — Security Runtime/Static Review

Ngày: 2026-12-24

## Trạng thái: PARTIAL

## Phạm vi
- `/api/seasonal`, `/api/admin/seasonal/*`, `/api/lessons/*`
- `src/lib/lesson/provider.ts`, `src/lib/lesson/service.ts`, `src/lib/lesson/validator.ts`

## Kiểm tra static (code)
- **Auth/Admin:** admin seasonal routes kiểm tra `getCurrentUser()` + role ADMIN. Lesson mutating routes có auth; publish yêu cầu `canPublish` (TEACHER/ADMIN) + same-origin.
- **Same-origin:** lesson mutating routes kiểm tra `isSameOrigin`/request origin. (Admin seasonal nên có same-origin nhất quán — hardening đề xuất.)
- **Hidden tests:** `serializeDraft()` không trả hidden test content; chỉ `hiddenTestCount`. `/api/lessons/[id]/hidden` kiểm tra owner hoặc TEACHER/ADMIN. Validator/response không chứa hidden test values.
- **AI secret:** Gemini key đọc env server-side; không NEXT_PUBLIC; config endpoint không trả key.
- **AI output untrusted:** parse JSON + Zod schema + language match; không execute output trực tiếp.
- **Unsafe execution:** lesson validation không dùng `gradeWithCompiler`/`runTimed`; dynamic chỉ sandbox docker/cloud. Sandbox không cấu hình => UNVERIFIED.
- **Rate limit:** có per-user in-memory rate limit (giới hạn instance-level).

## Kiểm tra runtime local (dev temp DB, 2026-12-24)
Bằng chứng từ Next dev log (localhost:3199, temp DB):
- `POST /api/lessons/generate` without proper origin/session context => 403/401 (observed 403 then 401 cases).
- `GET /api/lessons` unauth => 401.
- `POST /api/lessons/generate` unauth with Origin => 401 body `UNAUTHORIZED`.
- `GET/POST /api/admin/seasonal` unauth => 403.
- Authenticated admin template generate => 201; response có `hiddenTestCount` nhưng không có hidden test objects.
- `GET /api/lessons/:id` owner/admin => 200, không có trường hiddenTests.
- `GET /api/lessons/:id/hidden` owner/admin => 200.
- `GET /api/lessons/:id/hidden` khác user => 403 `FORBIDDEN`.
- `POST /api/lessons/:id/publish` khi validation FAILED => 422 `VALIDATION_FAILED`.

## Rủi ro / chưa kiểm chứng
- Chưa pentest đầy đủ XSS/IDOR/rate-limit exhaustion/prompt-injection runtime.
- Rate limit in-memory không global cho multi-instance.
- Admin seasonal POST/PATCH chưa có same-origin guard rõ ràng như lesson routes.
- Session cookie chưa đặt `secure` explicit (pre-existing).
- Cần kiểm tra browser bundle thực tế để xác nhận không lộ env secret.

## Kết luận
Không phát hiện lộ hidden test qua API thường trong smoke runtime. Các kiểm soát auth/validation cơ bản hoạt động. Vẫn **PARTIAL** (chưa pentest/runtime đầy đủ).
