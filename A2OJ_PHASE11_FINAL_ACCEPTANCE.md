# A2OJ Phase 11 — Final Acceptance

Ngày: 2026-12-24
Trạng thái: **NOT READY FOR CONTEST**

## Bảng trạng thái
| Hạng mục | Trạng thái | Evidence |
|---|---|---|
| Submission API | PARTIAL | Mock submit trả 201 + record; path đồng bộ vẫn rủi ro |
| Submission persistence | PASS (mock/local temp) | record tạo + verdict lưu trong temp DB |
| Queue/worker | PARTIAL | QStash code path có; chưa verify env thật |
| C++ compilation | PARTIAL | local g++ path tồn tại; không chứng minh sandboxed E2E |
| Secure execution | BLOCKED | no proven non-Docker sandbox; local compiler không an toàn |
| Verdict engine | PARTIAL | mock/verdict logic có; chưa verify đủ case thật |
| Hidden-test isolation | PARTIAL | lesson hidden isolation PASS smoke; contest judge test-data isolation chưa pentest |
| Contest E2E | BLOCKED | chưa có judge thật an toàn |
| Browser QA | BLOCKED/PARTIAL | chỉ 2 screenshots cũ |
| Security | PARTIAL | same-origin hardening thêm; còn rate-limit/CSRF/pentest gaps |

## P0 còn mở
1. Secure sandbox non-Docker cho C++ execution chưa có bằng chứng.
2. Submission path còn blocking (cần queue-first async).
3. Judge E2E thật chưa PASS.
4. Postgres temp migration/backup-restore chưa xác minh.
5. Browser QA contest flow chưa đủ.

## Files changed Phase 11
- `src/app/api/submissions/route.ts` (same-origin guard)
- `src/app/api/contests/[id]/route.ts` (same-origin guard POST/PATCH)
- `src/app/api/contests/route.ts` (same-origin guard POST)
- `src/app/api/contests/[id]/password/route.ts` (same-origin guard POST)
- Reports: `A2OJ_PHASE11_*.md`

## Verification
- `npx tsc --noEmit` PASS (sau hardening).
- `npx prisma validate` PASS.
- `node scripts/prepare-postgres-schema.mjs --check` PASS.
- Mock contest submission local PASS.

## Quyết định
**NOT READY FOR CONTEST.** Không hạ tiêu chuẩn an toàn. Cần sandbox cô lập được chứng minh + queue-first submission + staging E2E + DB backup drill trước khi mở contest.
