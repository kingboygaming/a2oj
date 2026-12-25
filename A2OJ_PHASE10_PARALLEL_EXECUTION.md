# A2OJ Phase 10 — Parallel Execution

Ngày: 2026-12-24
Điều phối: single coordinator (Fable). `improve-agent` skill không khả dụng trong env; không có subagent/independent QA thật (hạn chế công cụ/quota trước đó). Không giả lập.

## Workstream A — Contest Core & Backend (P0)
**Trạng thái: PARTIAL**
- Đọc/audit: `src/app/api/contests/route.ts`, `src/app/api/contests/[id]/route.ts`, `src/app/api/contests/[id]/password/route.ts`, `src/app/api/submissions/route.ts`, `src/app/api/submissions/[id]/route.ts`, `src/app/api/submissions/status/route.ts`, `src/app/api/judge/submission/route.ts`, `src/app/api/admin/submissions/[id]/route.ts`.
- Smoke local (temp DB `tmp/qa-phase10-contest.db`, Next dev port 3198):
  - `GET /api/contests` 200.
  - `GET /api/contests/phase10-final-contest` (student + anon) 200 (contest public/no password, đã bắt đầu).
  - `POST /api/submissions` trước khi đăng ký contest => 403 `Bạn cần đăng ký contest trước khi nộp bài.` (đúng).
  - `POST /api/contests/phase10-final-contest` action register (student) => 200 `{ok:true}`.
  - `POST /api/submissions` sau đăng ký: request không hoàn tất trong ~10s; server bị dừng để cleanup => HTTP 000; DB temp kiểm tra không thấy submission record. **Chưa xác minh end-to-end judge/result.**
- Không sửa code contest (chỉ audit/smoke).

## Workstream B — Database & Migration (P1)
**Trạng thái: PARTIAL / BLOCKED (Postgres)**
- Tạo DB temp biệt lập `tmp/qa-phase10-contest.db` + seed contest/problem/users mẫu.
- Prisma validate PASS; postgres schema check PASS.
- Postgres temp migration/CRUD: BLOCKED (không có PostgreSQL temp DB/credentials; không dùng production).

## Workstream C — Browser QA & UI (P0/P1)
**Trạng thái: PARTIAL / BLOCKED matrix**
- Screenshot thật (Phase 9, cùng codebase): `artifacts/qa-phase9/seasonal/home-desktop-default.png`, `artifacts/qa-phase9/lesson-generator/generate-page-desktop.png`.
- Không chạy đủ matrix 8 viewport, console/network đầy đủ, dark/light/reduced-motion/full contest flow. Không tạo screenshot giả.
- `artifacts/qa-phase10/` chưa có screenshot mới (chưa có session browser ổn định cho contest flow).

## Workstream D — Security & Access Control (P0)
**Trạng thái: PARTIAL**
- Kiểm tra static: submission detail chỉ owner/staff; admin submission delete chỉ ADMIN; judge endpoint có QStash signature verify; contest detail ẩn trước start trừ organizer/unlocked; passwordHash không trả ra.
- Quan sát runtime: đăng ký/nộp bài bị chặn đúng khi chưa đăng ký; admin/lesson hidden endpoints đã smoke Phase 9 (403/401/422 đúng).
- Rủi ro còn lại: contest register endpoint không kiểm same-origin/password-gated registration; submissions POST không có same-origin check; rate limit in-memory; chưa pentest IDOR/XSS/race.

## Workstream E — Gemini & AI Integration (P1/P2)
**Trạng thái: BLOCKED (real) / PARTIAL (code)**
- Không có `GEMINI_API_KEY` trong env; không gọi API thật.
- Code integration đã có; fallback template có. AI không bắt buộc cho contest core.

## Workstream F — Sandbox & Lesson Generator (P2 cho contest)
**Trạng thái: BLOCKED**
- No Docker / no proven safe sandbox. Không chạy untrusted code trên server chính. Dynamic validation phải giữ UNVERIFIED/BLOCKED.
- Khuyến nghị: không dùng tính năng dynamic validation/judge untrusted cho contest.

## Workstream G — Integration & Release QA (P0)
**Trạng thái: PARTIAL**
- Chạy lại typecheck/prisma validate/schema check PASS.
- Contest simulation API-level một phần (xem `A2OJ_PHASE10_CONTEST_SIMULATION.md`).
- Không claim PASS end-to-end do judge runtime chưa hoàn tất.
