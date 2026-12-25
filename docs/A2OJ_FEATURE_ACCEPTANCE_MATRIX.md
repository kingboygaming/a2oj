# A2OJ Feature Acceptance Matrix

## Status
**INITIAL MATRIX (evidence-based where available; many items NEEDS_REVIEW)**

| Feature ID | Area | Feature | Status | Priority | Acceptance criteria | Evidence | Owner | Next action |
|---|---|---|---|---|---|---|---|---|
| F-AUTH-001 | Auth | Login/register/session | NEEDS_REVIEW | P0 | Valid login/logout/register; invalid creds handled; session enforced server-side | routes exist; no full E2E | Backend/QA | API+browser E2E |
| F-STUDY-001 | Study | StudyTrack CRUD | PARTIAL | P0/P1 | Teacher/admin manage own scope; student blocked; same-origin enforced | P0-D HTTP: create/dup-409/PATCH-403-owner-works/delete-cascade PASS; slugify bug fixed | Backend | non-owner-teacher HTTP case |
| F-STUDY-002 | Study | WeeklyAssignment/problem attach | PARTIAL | P1 | CRUD/attach/detach authorized; no orphan side effects on reject | P0-D HTTP: fake track/contest/problem, dup-attach 409, student detach 403 PASS | Backend | ordering checks |
| F-STUDY-003 | Study | Student progress self-toggle | PARTIAL | P0 | Student toggles own progress; persists reload; no cross-user mutation | P0-D HTTP: self-only proven (cross-user/teacher 403, no rows); real click BLOCKED | Frontend/QA | human real-click evidence |
| F-STUDY-004 | Study | Progress report scope | PARTIAL | P0 | Only admin/track creator see report (current policy) | P0-D HTTP/SSR PASS incl. manual-OR-AC no double-count; unpublished-problem leak fixed | Backend/Product | product decision on cohort scope |
| F-CONTEST-001 | Contest | Contest list/calendar | PARTIAL | P1 | Filters/calendar/mobile render correctly; data accurate | P0-E: API list hash-free PASS; calendar UI code-read only | Frontend | browser/responsive QA |
| F-CONTEST-002 | Contest | Contest manage dashboard | PARTIAL | P1 | Teacher/admin manage; unauthorized blocked | P0-E HTTP: owner PATCH, non-owner 403, publish-problems, export permissions PASS | Frontend/Backend | broaden auth tests |
| F-CONTEST-003 | Contest | Registration/password/time gate | PARTIAL | P0 | Server enforces access rules; no bypass | P0-E HTTP PASS: register idempotent/session-bound, password flow, submission gates; standings passwordHash leak FIXED | Security/QA | rate-limit decision (P1); rotate exposed passwords |
| F-CONTEST-004 | Contest | Standings payload hygiene | PARTIAL | P0 | No credential material in public payloads | Leak reproduced then fixed + regression PASS | Security | audit other public GETs for hash fields |
| F-PROBLEM-001 | Problems | Problem bank/detail | NEEDS_REVIEW | P1 | Browse/search/filter; detail renders | routes exist | Frontend | UX audit |
| F-SUB-001 | Submissions | Submit code/history | NEEDS_REVIEW | P0 | Auth required; judge unaffected; history accurate | routes exist; judge not touched | QA | regression only |
| F-JUDGE-001 | Judge | Grading pipeline | COMPLETE (historical) / NEEDS_REVIEW | P0 | Existing contest judging remains correct | user-reported real contests | Release Mgr | no-change regression only |
| F-UI-001 | UI/UX | Responsive key pages | NEEDS_REVIEW | P1 | 390/768/1280/1440 usable; no overflow | partial screenshots | Frontend | screenshot audit |
| F-SEC-001 | Security | Same-origin on mutations | PARTIAL | P0 | All state-changing endpoints protected consistently | Sprint 1: 57 routes patched; inventory shows 2 webhook exceptions; regression 15/15 PASS | Security | full authz/IDOR audit + broader tests |
| F-SEC-002 | Security | AuthZ/IDOR on priority mutation domains | PARTIAL | P0 | Role/ownership enforced server-side on admin/world/market/gacha/battle/chess/problems/contests | P0-B deep-read 44 routes; fixed rejudge ADMIN guard (runtime-tested) + problem-upload role guard; rest verified-by-design (code-read) | Security | per-route HTTP authz suite; contest-password rate limit; audit log |
| F-SEC-003 | Security | Per-route HTTP authz verification (P0-B.1) | PARTIAL | P0 | HTTP tests prove deny/allow + no DB side effects per route policy | 18 routes HTTP-tested, 54/54 PASS incl. IDOR/mass-assignment probes; remaining routes code-read/prior-evidence only | Security/QA | extend suite to remaining routes; contest-password rate-limit decision (P1) |
| F-SEC-004 | Security | Extended coverage: wiki/news/lessons/ide/shop/profile (Sprint2 WS-A) | PARTIAL | P0 | Role/ownership/same-origin proven HTTP-level for remaining priority routes | Section E PASS (153 total); email success + IDE execution env-blocked | Security/QA | happy-paths for lessons/generate etc. |
| F-DATA-001 | Platform | PostgreSQL non-prod readiness | BLOCKED | P0 | Migrations verified on non-prod PG | Sprint3: schema regenerated (63/63, validate PASS); migrations lack study tables; runtime BLOCKED (no approved env) | Release Eng | approve env; study migration/baseline; dry-run |
| F-DATA-002 | Platform | Study PG migration artifact | PARTIAL | P0 | Migration SQL complete & reviewed; applied on non-prod | Sprint4: `2026-12-25T1200_study_models/migration.sql` authored (static review PASS); not applied anywhere | Release Eng | dry-run on approved PG |
| F-QA-003 | QA | Browser automation flows | PARTIAL | P0 | Login/toggle/register/password/calendar flows via automation | Sprint3+4 automation PASS incl. password wrong/correct + month nav; physical BLOCKED | QA | human physical pass + responsive shots |
| F-QA-001 | QA | Browser E2E (study toggle, contest flows) | PARTIAL | P0 | Real-click flows + reload persistence + responsive | Sprint3 automation-click PASS (login/toggle+reload/register, DB-verified); physical click BLOCKED | QA/Human | assign operator; responsive screenshots |
| F-QA-002 | QA | Vitest unit suite | PARTIAL | P1 | Pure-logic unit coverage grows; harness stays baseline | 13/13 PASS (security primitives + standings/scoring) | QA | grow pure-logic tests; CI entrypoint later |
| F-SEC-002 | Security | AuthZ/IDOR | PARTIAL | P0 | All resources enforce server-side ownership/role | study subset PASS | Security | endpoint audit |
| F-DB-001 | DB | Postgres migration readiness | BLOCKED | P0 | Non-prod dry-run passes; rollback plan | static review only | DB/Lead | approval + dry-run |
| F-QA-001 | QA | Independent QA | UNAVAILABLE | P0 | Independent verdict report | none | Project Lead | assign reviewer |
