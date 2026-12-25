# A2OJ Architecture Target

## Goal
A stable, secure, role-aware learning + contest platform for students/teachers/admins with consistent UX and verifiable workflows.

## Current shape (observed)
- Next.js App Router app (`src/app`) with route handlers under `src/app/api/*`.
- Prisma ORM (`prisma/schema.prisma`, SQLite default; Postgres scripts present).
- Role model includes ADMIN/TEACHER/STUDENT.
- Domains present: auth, problems, contests, submissions/judge, study tracks, wiki/roadmap/lessons, gacha/market/battle/chess/world.

## Target boundaries

### 1) AuthN/AuthZ
- Single server-side auth source (`getCurrentUser`/session).
- Centralized policy helpers per resource (contest, study, user-admin).
- Every mutation: auth + role/ownership + validation + same-origin/CSRF policy + safe errors.
- No UI-only authorization.

### 2) Domain modules
- Contest: lifecycle, registration/access gate, problems, leaderboard, operations.
- Study: tracks/assignments/problem sets/progress/reporting; explicit cohort scope before cross-student teacher mutation.
- Problems/Submissions: preserve judge pipeline; isolate from platform refactors.
- Content: wiki/roadmap/lessons with publish/role controls.
- Admin: user/role/config/audit.

### 3) Data integrity
- Additive migrations.
- Explicit FK/onDelete semantics.
- Unique/index coverage for access patterns.
- No destructive migration without backup/approval.

### 4) UI/UX
- Shared design tokens/components.
- Consistent loading/empty/error/success states.
- Responsive (390/768/1280/1440) and keyboard-accessible.
- No decorative glass/glow effects.

### 5) Verification
- App-level automated tests (API/unit/integration) added.
- Security regression suite for mutation endpoints.
- Browser E2E for critical flows (real human where required).
- Postgres dry-run on approved non-prod before release.

## Safety constraints
- Judge pipeline is immutable unless separately approved.
- No production DB/env access. No `.env` secret harvesting. No destructive ops.
