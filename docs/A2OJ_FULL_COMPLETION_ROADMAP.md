# A2OJ Full Completion Roadmap

## Status
**DRAFT ROADMAP (Phase 15 blockers unresolved; execution must respect safety gates)**

## Planning rules
- Priority: P0 correctness/security/release blockers -> P1 core workflows -> P2 UX/advanced.
- Do not rebuild COMPLETE/working judge. No production DB. No `.env` DB discovery.
- File ownership: one agent/workstream edits a file at a time.

## P0 — Blockers / Safety

| ID | Priority | Item | Owner | Dependencies | Acceptance | Tests |
|---|---|---|---|---|---|---|
| P0-001 | P0 | Close human login E2E (real submit) | Human tester + QA coord | Stage 5.1 guide | Real login evidence (teacher/student as required) | Manual browser |
| P0-002 | P0 | Close real progress toggle click + reload persistence | Human tester + QA coord | P0-001 | Real click + UI change + reload persisted evidence | Manual browser |
| P0-003 | P0 | Postgres non-prod dry-run | DB Engineer + Project Lead approval | Approval/env | Dry-run log/result/rollback note on approved non-prod | prisma migrate/db push on non-prod |
| P0-004 | P0 | Independent QA verdict | Independent reviewer | P0-001..003 evidence | Separate verdict report | Review only |
| P0-005 | P0 | Same-origin/CSRF audit for all mutation APIs | Security Engineer | none | All mutating endpoints have policy-consistent protection | API regression |
| P0-006 | P0 | AuthZ/IDOR audit for all resource APIs | Security+Backend | none | No unauthorized read/write/side effects | API tests |
| P0-007 | P0 | App test harness (minimal) | QA/Backend | none | Can run targeted API/unit tests locally | test command |

## P1 — Core workflows

| ID | Priority | Item | Owner | Dependencies | Acceptance |
|---|---|---|---|---|---|
| P1-001 | P1 | Student dashboard completeness | Frontend/Product | P0-006 | Dashboard shows real progress/contests/assignments; empty/loading/error states |
| P1-002 | P1 | Teacher dashboard completeness | Frontend/Product | P0-006 | Manage contest/study/report flows coherent |
| P1-003 | P1 | Admin dashboard + role management review | Backend/Frontend | P0-006 | Role/user controls server-enforced |
| P1-004 | P1 | Contest flow E2E (list/register/detail/submit/leaderboard) | QA+Frontend | P0-005/006 | End-to-end pass on temp env |
| P1-005 | P1 | StudyTrack flow E2E (manage/assign/progress/report) | QA+Frontend | P0-001/002 | Manual+API evidence |
| P1-006 | P1 | Problem bank UX (filter/search/status) | Frontend | none | Usable filters, responsive |
| P1-007 | P1 | Submission history/detail UX | Frontend | none | Clear states, no judge behavior change |
| P1-008 | P1 | Accessibility/responsive pass key pages | Frontend | P1-001..007 | 390/768/1280/1440 screenshots, keyboard/focus checks |
| P1-009 | P1 | Error handling/validation consistency | Backend/Frontend | P0-005/006 | Consistent API errors, no leaks |

## P2 — Improvements

| ID | Priority | Item | Owner | Dependencies |
|---|---|---|---|---|
| P2-001 | P2 | Notifications/announcements model+UI | Product/Backend/Frontend | P1 |
| P2-002 | P2 | Audit log for admin/teacher mutations | Backend/DB | P0-006 |
| P2-003 | P2 | Performance budgets/caching | Frontend/Backend | P1 |
| P2-004 | P2 | Visual regression baseline | QA | P1-008 |
| P2-005 | P2 | Observability/monitoring | Backend | P1 |

## Immediate next safe actions (no approval needed)
- Produce full completion docs/matrix.
- Run static checks (`tsc`, `prisma validate`) when code changes are made.
- Inventory mutation endpoints lacking same-origin/authz tests.
- Prepare Postgres dry-run command pack (no execution without approval).

## Blocked actions (need Project Lead/human)
- Human real-click E2E.
- Any DB connection/migration on non-prod/prod without explicit approval.
- Independent QA signoff.
