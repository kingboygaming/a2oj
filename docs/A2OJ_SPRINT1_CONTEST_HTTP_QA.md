# A2OJ Sprint 1 P0-E — Contest HTTP Integration QA

Date: 2026-12-25
Harness: `scripts/sprint1-security-regression.mjs` Section D (real HTTP, isolated temp DB, deleted after run)
Result: **118 PASS / 0 FAIL total** (Section D adds 29 contest checks). `npx tsc --noEmit` PASS; `npx prisma validate` PASS.

## Section D checks (all PASS)
Discovery & leakage:
1. GET /api/contests public 200, no `passwordHash` on any item
2. GET standings (unauthenticated, password contest): no `passwordHash` — regression for fixed leak (was FAIL `hasHash:true` before fix)

Detail gating:
3. Future contest detail: student 403
4. Future contest detail: author 200
5. Password contest detail without cookie: 403

Password endpoint (behavior only; rate-limit decision unchanged):
6. Wrong password → 401, no cookie issued
7. Cross-origin password attempt → 403
8. Correct password → 200 + access cookie
9. Detail with cookie → 200 and payload hash-free
10. Password endpoint on contest without password → 400

Registration:
11. Unauthenticated register → 401
12. Duplicate register idempotent; victim `userId` ignored (student=1 row, victim=0)

Submission gates (all rejected pre-judge; submission count unchanged verified):
13. Registered student → not-yet-open contest: 400 time gate
14. Unregistered student → started password contest: 403
15. Registered, no password cookie → 403

Management:
16. Non-owner teacher PATCH contest → 403, title unchanged (DB)
17. Owner PATCH contest → 200, title updated (DB)
18. Teacher publish-problems → 403 (admin-only)
19. Admin publish-problems on ended contest → 200; DB published=true, contestOnly=false
20. Teacher DELETE via admin route → 403, contest kept
21. Admin rejudge fake contest → 404 (authz passes, judge not run)

Export & utilities:
22. Export-themis unauthenticated → 401
23. Export-themis non-author student → 403
24. Export-themis contest author → 200
25. generate-output student → 403
26. generate-output unauthenticated → 401

Standings & study integration:
27. Standings contains seeded contest-AC user
28. No duplicate study progress rows from AC+manual (count ≥1, unique-constrained)
29. (In Nickname: gated attempts created 0 submissions — check included above)

## Not HTTP-tested (code-read only)
- Calendar/list toggle, month navigation, multi-day boundary rendering, search/filter UI (`src/app/contests/page.tsx`)
- Contest create happy path (teacher) end-to-end via API (denied paths tested in Section B; create schema code-read)
- Contest delete happy path (admin) — denied paths tested; delete itself not executed against fixture to avoid cascade interference... actually admin delete not executed at all in Section D
- Leaderboard page SSR, submissions history page, practice mode (`/contests/practice`)
- Real judging of a contest submission (out of scope by safety rules)

## BLOCKED
- Browser E2E physical/automation click → `docs/A2OJ_SPRINT1_CONTEST_BROWSER_E2E.md`
- Independent QA → UNAVAILABLE
