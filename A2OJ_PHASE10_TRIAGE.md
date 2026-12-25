# A2OJ Phase 10 — Triage (Contest Readiness)

Ngày: 2026-12-24
Branch: `main...origin/main` (dirty, 53+ mục thay đổi chưa commit). **Không reset/checkout/commit/push.**

## Nguồn sự thật đã đọc
- `A2OJ_PHASE9_BASELINE.md`, `A2OJ_PHASE9_GEMINI_VERIFICATION.md`, `A2OJ_PHASE9_SANDBOX_DECISION.md`, `A2OJ_PHASE9_POSTGRES_QA.md`, `A2OJ_PHASE9_BROWSER_QA.md`, `A2OJ_PHASE9_SECURITY_REPORT.md`, `A2OJ_PHASE9_FINAL_ACCEPTANCE.md`.

## Baseline kỹ thuật (đã kiểm)
- `npx prisma validate --schema prisma/schema.prisma` PASS.
- `npx tsc --noEmit` PASS.
- `node scripts/prepare-postgres-schema.mjs --check` PASS.
- Runtime smoke local temp DB (Phase 9) PASS cho các API được kiểm.

## Mục tiêu Phase 10
Đưa A2OJ đến trạng thái có thể mở contest ôn tập cuối kỳ an toàn/ổn định/vận hành được. Không yêu cầu giải quyết mọi blocker không thuộc phạm vi contest.

## Phân loại
### P0 — Bắt buộc trước contest
- Auth/login/session, phân quyền. (đã có smoke PASS một phần)
- Tạo/list/detail/join contest, password access. (API có; smoke local PASS một phần)
- Xem đề, nộp bài đúng quy tắc (registration/time window/contest access). (code path có; judge runtime chưa xác minh end-to-end)
- Không lộ hidden tests/đáp án/private data. (smoke PASS cho lesson/hidden endpoint; submission detail giới hạn owner/staff)
- Không mất dữ liệu contest/submission. (chưa có backup/restore drill)
- UI desktop/mobile cho luồng contest chính. (BLOCKED/PARTIAL)
- Quy trình vận hành/sự cố.

### P1 — Song song
- Browser QA đầy đủ 8 viewport + console/network.
- PostgreSQL temp migration/CRUD/transaction.
- Kiểm thử tải phù hợp quy mô contest.
- Log/lỗi API bất thường.
- Gemini chỉ nếu AI nằm trong phạm vi contest.

### P2 — Trì hoãn nếu không ảnh hưởng contest
- Safe sandbox cho Instant Lesson Generator (không Docker). **Không dùng cho contest core.**
- AI nâng cao / lint pre-existing / refactor.

## Dependency graph
- Workstream A (Contest core) ↔ D (Security) ↔ G (Integration/QA): phụ thuộc nhau ở API contest/submission.
- Workstream B (Postgres temp) độc lập.
- Workstream C (Browser QA) phụ thuộc server chạy được; độc lập với B/E/F.
- Workstream E (Gemini) độc lập, BLOCKED nếu thiếu key.
- Workstream F (Sandbox) độc lập, BLOCKED (no Docker/no proven safe env).

## Workstreams giao (inline coordinator; không có subagent thật)
- **A Contest Core/Backend:** kiểm tra API contest/submission/judge. Owner: `src/app/api/contests/*`, `src/app/api/submissions/*` (read-only audit + smoke).
- **B DB/Migration:** SQLite temp + Postgres blocked evidence. Owner: báo cáo DB.
- **C Browser QA:** screenshots thực tế tối thiểu. Owner: `artifacts/qa-phase10/*`.
- **D Security:** authz/same-origin/hidden-test leakage/rate-limit review. Owner: báo cáo security.
- **E Gemini:** chỉ xác minh cấu hình; BLOCKED nếu không key. Owner: báo cáo.
- **F Sandbox/Lesson:** giữ BLOCKED/tắt dynamic execution. Owner: báo cáo.
- **G Integration/QA:** tổng hợp, không claim PASS giả.

## Blockers ban đầu (kế thừa)
1. Gemini API key thật thiếu (P1/P2 theo phạm vi contest).
2. Safe sandbox không Docker thiếu (P2 nếu không dùng AI lesson execution).
3. PostgreSQL temp DB thiếu (P1).
4. Browser QA chưa đủ (P0/P1).
5. Security runtime pentest chưa đủ (P0/P1).
6. Repo-wide lint pre-existing (P2).

## Quyết định triage
- Contest core có thể kiểm chứng một phần trên local temp DB. Gemini/sandbox không chặn contest nếu bị vô hiệu hóa/không dùng.
- Không bật/tuyên bố dynamic validation hay Gemini real PASS.
