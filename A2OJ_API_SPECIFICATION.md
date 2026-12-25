# A2OJ API Specification — Seasonal Engine & Lesson Generator

Quy ước chung (kế thừa `src/app/api/**`): `runtime = "nodejs"`, `maxDuration = 60` cho route có sinh/chạy code, Zod v4 `.safeParse`, `NextResponse.json`, lỗi tiếng Việt, `getCurrentUser()` từ `src/lib/auth.ts`, same-origin check cho route có thực thi/tạo nội dung, rate limit per-user.

## 1. Module A — Seasonal

### `GET /api/seasonal`
- Public. Trả lịch sự kiện đã resolve tại thời điểm request (server theo timezone từng event).
- Response `200`:
```json
{
  "active": { "eventId": "noel", "name": "Noel", "themeId": "noel", "priority": 50, "motionProfile": "snow", "endsAt": "2026-12-26T23:59:59+07:00" } | null,
  "upcoming": [{ "eventId": "tet-nguyen-dan", "name": "Tết Nguyên Đán", "startsAt": "2027-02-05T00:00:00+07:00" }],
  "themes": ["noel", "valentine", "tet-nguyen-dan"],
  "resolvedAt": "2026-12-24T..."
}
```
- `404/503` không được dùng để báo "không có lễ"; không có lễ → `active: null` (fallback mặc định).

### `GET /api/admin/seasonal` · `POST /api/admin/seasonal` · `PATCH /api/admin/seasonal/[id]`
- Yêu cầu `ADMIN` (`403` nếu không). `POST` tạo `SeasonalEvent` `DATE_RANGE` hoặc override built-in; `themeId` phải thuộc catalog; `startAt < endAt`; `priority` 0..1000; timezone phải là IANA hợp lệ (kiểm tra bằng `Intl.DateTimeFormat`).
- Không nhận CSS/HTML/JS tùy ý; không cho xóa cứng (chỉ `enabled: false` → rollback dễ).

## 2. Module B — Instant Lesson Generator

### `GET /api/lessons/config`
- Public. Trả khả năng thực tế, **không giả lập**:
```json
{
  "aiConfigured": false,
  "aiProvider": null,
  "sandboxConfigured": false,
  "sandboxMode": null,
  "fallbackAvailable": true,
  "message": "Chưa cấu hình AI/sandbox — có thể tạo bài theo chế độ mẫu (Template); trạng thái kiểm chứng là UNVERIFIED."
}
```
- `sandboxMode`: `"docker" | "cloud" | null`.

### `GET /api/lessons`
- Auth bắt buộc (`401`). Trả danh sách `LessonDraft` của chính user (staff thấy tất cả), mỗi item gồm `id, topic, title, language, difficulty, status, validationStatus, generationMethod, createdAt, updatedAt, problemId, sampleTestCount, hiddenTestCount`. **Không trả** nội dung hidden test.

### `POST /api/lessons/generate`
- Auth bắt buộc. Same-origin check. Content-length ≤ 32 KB. Rate limit: 6 request/phút/người (per-instance, ghi rõ).
- Request:
```json
{
  "topic": "Tổng của mảng số nguyên",
  "language": "CPP",
  "difficulty": null,
  "mode": "QUICK",
  "guidedNotes": "",
  "source": "auto"          // auto | template | llm
}
```
- `source: "auto"` → dùng LLM nếu `aiConfigured`, ngược lại dùng `TEMPLATE` với `generationMethod: "TEMPLATE"` rõ ràng; `source: "llm"` khi chưa cấu hình → `503 NOT_CONFIGURED` (không âm thầm fallback).
- Tạo `LessonDraft` + `LessonHiddenTest` trong DB, chạy validator tĩnh (và động nếu sandbox sẵn sàng), trả `201`:
```json
{
  "id": "...",
  "content": { "...LessonContent không chứa hiddenTests..." },
  "sampleTests": [{ "input": "...", "output": "..." }],
  "hiddenTestCount": 6,
  "validationStatus": "UNVERIFIED",
  "validationReport": { "checks": [...], "reason": "SANDBOX_NOT_CONFIGURED" },
  "generationMethod": "TEMPLATE"
}
```

### `GET /api/lessons/[id]`
- Auth bắt buộc; chỉ owner hoặc staff (`403/404`).
- Trả `content` (với `referenceSolution` chỉ cho owner/staff), `sampleTests`, `hiddenTestCount`, `validationStatus`, `validationReport`, `status`, `problemId`.
- **Không bao giờ** trả `input`/`output` của `LessonHiddenTest` cho user thường; staff/owner có endpoint riêng `GET /api/lessons/[id]/hidden` kiểm tra quyền tường minh.

### `PATCH /api/lessons/[id]`
- Auth + owner (hoặc staff). Cập nhật từng phần `content`, `sampleTests`, `hiddenTests` (thay thế transaction), `language`, `difficulty`. Mỗi chỉnh sửa thủ công đặt lại `validationStatus = "UNVERIFIED"` trừ khi gọi validate ngay; **không bao giờ tự nâng lên VERIFIED khi chỉnh sửa xong chưa chạy lại validation**.

### `POST /api/lessons/[id]/regenerate`
- Body `{ section: "statement" | "samples" | "hidden" | "solution" | "explanation" }`. Chỉ thay phần được chọn, giữ nguyên các phần khác và ghi log trong `validationReport`. Sau regenerate → `UNVERIFIED` cho tới khi validate lại.

### `POST /api/lessons/[id]/validate`
- Auth + owner/staff. Rate limit 4/phút/người, same-origin. Chạy lại toàn bộ validator tĩnh + động (nếu sandbox sẵn sàng), cập nhật `validationStatus` + `validationReport`, trả về báo cáo. Không thực thi code nếu sandbox chưa bật → trả `UNVERIFIED` kèm `SANDBOX_NOT_CONFIGURED`.

### `POST /api/lessons/[id]/publish`
- Auth + `canPublish(user.role)` (`TEACHER`/`ADMIN`, `403` nếu `STUDENT`). Same-origin.
- Kiểm tra: có ≥1 sample, ≥1 hidden, slug hợp lệ/chưa tồn tại, `validationStatus !== "FAILED"`.
- Mặc định **yêu cầu `validationStatus === "VERIFIED"`**. Chỉ `ADMIN` được phép xuất bản nội dung chưa kiểm chứng (`SAMPLE_VERIFIED`/`UNVERIFIED`) khi gửi `{ confirmUnverified: true, overrideReason: "..." }`; lý do được lưu vào `LessonDraft.validationReport` và bài hiển thị `Đã xuất bản · CHƯA KIỂM CHỨNG`. `TEACHER` gửi `confirmUnverified` → `403`. `FAILED` → `422` với mọi vai trò.
- Transaction: tạo `Problem` (`published: true` cho staff, `statement` ghép từ `problem_statement + input_format + output_format + constraints`, `difficulty`, `timeLimitMs`, `memoryLimitMb`, `authorId`), tạo `TestCase` cho sample & hidden, cập nhật `LessonDraft.status = "PUBLISHED"`, `problemId`. Trả `{ problemId, slug, validationStatus, published: true }`.

### Mã lỗi chuẩn
| Code | HTTP | Ý nghĩa |
|---|---|---|
| `UNAUTHORIZED` | 401 | Chưa đăng nhập |
| `FORBIDDEN` | 403 | Sai quyền / sai origin |
| `NOT_CONFIGURED` | 503 | AI provider chưa có key |
| `SANDBOX_NOT_CONFIGURED` | 200 (trong report) | Không chạy code → `UNVERIFIED` |
| `PROVIDER_ERROR` / `TIMEOUT` / `INVALID_SCHEMA` | 502 / 504 / 422 | Lỗi LLM |
| `VALIDATION_FAILED` | 200 (trong report) | Check thất bại → `FAILED` |
| `RATE_LIMITED` | 429 | Vượt giới hạn per-user |
