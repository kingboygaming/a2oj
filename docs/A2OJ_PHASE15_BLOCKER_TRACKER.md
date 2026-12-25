# A2OJ Phase 15 - Blocker Tracker

## Status
**NOT READY — AWAITING PROJECT LEAD**
Last updated: 2026-12-25 (monitoring pass)

## Baseline
- Source: `docs/A2OJ_PHASE15_BLOCKER_CLOSURE_REPORT.md`, `docs/A2OJ_PHASE15_PROJECT_LEAD_HANDOFF.md`.
- No new Project Lead evidence/approval found this pass.
- Git working tree dirty (pre-existing); preserved.

## Tracker

| ID | Blocker | Current status | Owner (confirmed) | Evidence required | Close condition | Next action | Updated |
|---|---|---|---|---|---|---|---|
| P15-BLK-001 | Human login E2E (real browser submit) | BLOCKED | Unassigned (Project Lead to assign tester) | Screenshots/log of real manual login submit + redirect/session (teacher/student as required), browser/version/time/URL | Real human login E2E PASS with traceable evidence; no automation/JS/API substitute | Project Lead assigns tester; tester executes guide Test 1/3 | 2026-12-25 |
| P15-BLK-002 | Progress toggle real click + reload persistence | BLOCKED | Unassigned (Project Lead to assign tester) | Before-click/after-click/after-reload screenshots; network/log showing POST `/api/study/progress` 200 on real click; DB/state note if available | Real click changes UI and persisted state remains after reload in same flow | Run guide Test 4 after login; capture evidence | 2026-12-25 |
| P15-BLK-003 | PostgreSQL migration dry-run (non-prod) | BLOCKED | Unassigned (Project Lead/DB owner) | Explicit approval record; non-prod env confirmation (no prod data); dry-run command/log/result; schema before/after; backup/rollback note | Approved non-prod dry-run completed with PASS evidence (or documented approved blocker) | Project Lead provides approval/env; then run dry-run only on approved target | 2026-12-25 |
| P15-BLK-004 | Independent QA verdict | UNAVAILABLE | Unassigned (Project Lead to assign reviewer) | Separate independent audit report with verdict (PASS/PARTIAL/FAIL) and evidence refs for security/authz/ownership/data integrity/migration/E2E | Independent reviewer issues acceptable verdict; no unresolved severe blocker | Project Lead assigns independent reviewer (read-only) | 2026-12-25 |

## Release gate
Remain **NOT READY** until:
- P15-BLK-001 PASS with real evidence.
- P15-BLK-002 PASS with real evidence.
- P15-BLK-003 approved and dry-run PASS evidence.
- P15-BLK-004 independent acceptable verdict.
- No unresolved severe findings.

## Notes
- No names/deadlines assigned (not confirmed by Project Lead).
- No blockers marked PASS.
- No Stage 6 / no code changes.
