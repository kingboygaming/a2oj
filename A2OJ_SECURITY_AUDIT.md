# A2OJ Security Audit — Phase 6

Ngày: 2026-12-24
Phạm vi: Seasonal Engine + Instant Lesson Generator (code review tĩnh + kiểm tra cấu hình).
Không thực hiện pentest xâm nhập thực tế lên hệ thống production; không chạy code không tin cậy.

## 1. Tóm tắt
- **Không phát hiện lỗ hổng CRITICAL đã xác nhận bằng khai thác** trong phạm vi code review tĩnh.
- Có các kiểm soát an toàn quan trọng đã có mặt: auth/role checks, same-origin cho mutating lesson endpoints, rate limit per-user, Zod validation, hidden tests tách bảng, không lộ hidden qua API thường, không dùng `gradeWithCompiler`/`runTimed` cho lesson-generated code.
- Nhiều hạng mục vẫn **BLOCKED/PARTIAL** do thiếu môi trường (Docker sandbox, AI key, browser/runtime test, DB test).

## 2. Findings

| ID | Mức độ | Khu vực | Mô tả | Bằng chứng | Khuyến nghị | Trạng thái |
|---|---|---|---|---|---|---|
| SEC-001 | LOW | Rate limiting | Rate limit là in-memory per-instance (`checkRateLimit`/local maps), không global trên serverless/multi-instance. | `src/lib/rate-limit.ts`, lesson routes dùng `checkRateLimit` | Dùng Redis/KV cho quota global nếu deploy multi-instance; giữ rate limit hiện tại như lớp cơ bản. | OPEN (accepted limitation) |
| SEC-002 | INFO | Sandbox validation | Dynamic validation không chạy khi thiếu Docker/cloud judge; trạng thái sẽ là UNVERIFIED. Đây là hạn chế vận hành, không phải bypass. | `src/lib/lesson/validator.ts`, `/api/lessons/config` | Cấu hình Docker runner hoặc cloud judge trước khi dùng VERIFIED cho nội dung sinh ra. | BLOCKED (config) |
| SEC-003 | LOW | AI provider | Chưa có AI key thật để test timeout/retry/quota/error handling thực tế. Code path có timeout/AbortController + schema checks. | `src/lib/lesson/provider.ts`, `generate` route | Test thực tế với key test + mock server timeout/invalid JSON; monitor cost/rate. | BLOCKED (config) |
| SEC-004 | INFO | Auth/session hardening | Session cookie có `httpOnly`, `sameSite:lax`, không đặt `secure` tường minh trong session cookie (contest cookie có secure ở prod). Không phải lỗ hổng mới do feature này. | `src/lib/auth.ts` | Cân nhắc `secure: process.env.NODE_ENV==="production"` cho session cookie. | OPEN (pre-existing) |
| SEC-005 | INFO | CSRF/origin | Lesson mutating routes kiểm tra same-origin; seasonal admin routes dùng role check nhưng không same-origin check tường minh. Cùng site cookie lax giảm rủi ro. | `src/app/api/lessons/*`, `src/app/api/admin/seasonal/*` | Thêm same-origin check nhất quán cho admin seasonal POST/PATCH. | OPEN (low-risk hardening) |
| SEC-006 | MEDIUM | Browser/XSS runtime | Chưa có browser test thực tế với payload Markdown/XSS trong lesson content. UI dùng ReactMarkdown/Markdown component hiện có; không thấy `dangerouslySetInnerHTML` trong module mới. | static review | Chạy browser QA với payload XSS mẫu; giữ Markdown renderer không render raw HTML nguy hiểm. | PARTIAL |
| SEC-007 | INFO | Hidden test leakage | Static review cho thấy không trả hidden test qua list/detail/generate/validate responses; endpoint `/hidden` có auth owner/staff. | `service.serializeDraft`, lesson routes | Thêm automated tests cho response shape; thêm logging redaction guard. | PASS (static) |
| SEC-008 | INFO | Migration safety | Migration additive-only; chưa áp dụng. | migration SQL | Chỉ áp dụng sau backup + test DB tạm; không db push destructive. | BLOCKED (ops) |

## 3. Kiểm soát đã xác nhận (static)
- Admin seasonal APIs: role ADMIN bắt buộc.
- Lesson publish: `canPublish` (TEACHER/ADMIN) + same-origin + rate limit + validation status rules.
- Hidden tests: bảng riêng `LessonHiddenTest`, count-only trong API thường.
- No unsafe local judge for generated code: không có `gradeWithCompiler`/`runTimed` trong lesson code.
- No secret exposure by config API: chỉ trả boolean/mode/message.

## 4. Không thể kiểm tra
- Sandbox container escape/isolation thực tế (no Docker runtime).
- LLM prompt injection/resilience thực tế (no API key/provider).
- Browser DOM XSS/rendering thực tế (no browser automation run).
- DB migration trên PostgreSQL/SQLite thật.
- Load/rate-limit behavior multi-instance.

## 5. Kết luận
**Security status: PARTIAL / BLOCKED.** Không có bằng chứng cho production-ready security; có baseline kiểm soát hợp lý ở mức code. Cần staging + sandbox + AI config test + browser QA trước khi nâng cấp trạng thái.
