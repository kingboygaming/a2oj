# A2OJ Phase 11 — Security Report

## Trạng thái: PARTIAL

## Đã harden (Phase 11)
- Same-origin guard thêm cho: `POST /api/submissions`, `POST/PATCH /api/contests/[id]` (register/update), `POST /api/contests`, `POST /api/contests/[id]/password`.
- `npx tsc --noEmit` PASS sau thay đổi.

## Đã có từ trước (đã xác minh một phần)
- Auth required cho submit; contest access/registration/time window checks.
- Hidden lesson tests không lộ qua API thường; hidden endpoint owner/staff only.
- Judge QStash endpoint có signature verification.
- Admin submission delete role-guarded.

## Còn thiếu
- Rate limit mạnh cho submit/register/login/password.
- Same-origin nhất quán cho mọi mutation còn lại (admin routes, etc).
- CSRF/session hardening (`secure` cookie production), audit logs.
- Pentest IDOR/XSS/race/upload abuse.
- Sandbox isolation cho code execution (P0 blocker).
