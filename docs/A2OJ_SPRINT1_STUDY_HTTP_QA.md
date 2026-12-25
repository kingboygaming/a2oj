# A2OJ Sprint 1 P0-D — Study HTTP Integration QA

Date: 2026-12-25
Harness: `scripts/sprint1-security-regression.mjs` Section C (real HTTP, isolated temp DB on D:, deleted after run)
Result: **89 PASS / 0 FAIL total harness** (54 pre-existing + 35 study-specific). `npx tsc --noEmit` PASS; `npx prisma validate` PASS.

## Study-specific checks (35, all PASS)
AuthN/Z & validation:
1. Unauthenticated track create → 403, track count unchanged
2. Student track create → 403, count unchanged
3. Duplicate track slug → 409
4. Teacher track create → 200, `createdById` = session teacher, slug correct after slugify fix
5. Student PATCH track → 403, title unchanged in DB
6. Owner PATCH track → 200
7. Student assignment create → 403
8. Assignment with fake track → 404
9. Assignment with fake contestId → 400
10. Contest-linked assignment create → 200, `contestId` persisted
11. Attach published problem → 200
12. Duplicate attach → 409
13. Attach fake problem → 404
14. Attach unpublished problem by teacher → 200 (current behavior; leak contained at render)
15. Student detach → 403, item kept
16. Cross-user progress (`userId` of victim) → 403, no row for victim
17. Teacher mutating student progress → 403 (self-only even for staff)
18. Progress fake assignmentProblemId → 404
19. Unauthenticated progress → 401
20. Self progress → 200, exactly 1 row

SSR page behavior (GET /study/[slug] with real session cookies):
21. Student page shows "Đã AC" from judge-stored AC submission (contest-linked)
22. Student page does NOT contain unpublished attached problem title (leak fix regression)
23. Student page has no report section
24. Contest title/link rendered for contest-linked assignment
25. Other-student manual progress on AC problem → 200 (self)
26. Track creator page contains report section
27. Creator (manager) page still shows unpublished attached problem
28. Report counts manual-OR-AC once per problem (other student = 1/2 despite manual+AC)
29. Admin page contains report
30. Draft track: student receives no track content (see status-quirk note in verification doc)
31. Draft track: manager receives 200

Mutation completion & cascade:
32. Toggle off (`completed:false`) → 200, own row deleted
33. Owner detach → 200, row gone
34. Student track DELETE → 403, track kept
35. Owner track DELETE → 200; assignment, assignment-problem and progress rows cascade-deleted (DB-verified)

## Side-effect verification
Denied requests were DB-checked for: track count/title, assignment-problem count, progress rows (victim and self), report counts. No unauthorized side effects observed.

## Not HTTP-tested (code-read only)
- Non-owner *teacher* PATCH/DELETE (policy identical code path as student-denied cases; single-teacher harness)
- Track list page (`/study`) and manage UI flows
- Ordering of assignment problems beyond attach acceptance
- AC via real judging (judge pipeline intentionally untouched; AC row seeded as judge-stored data)

## BLOCKED
- Physical browser click E2E → see `docs/A2OJ_SPRINT1_STUDY_BROWSER_E2E.md`.
- Independent QA verdict → UNAVAILABLE.
