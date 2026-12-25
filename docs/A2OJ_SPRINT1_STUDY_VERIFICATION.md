# A2OJ Sprint 1 P0-D — Study Platform Verification Summary

Date: 2026-12-25
Status: **PARTIAL** (API/SSR behavior HTTP-verified; physical-click browser E2E BLOCKED). Release NOT READY.

## Scope verified
StudyTrack, WeeklyAssignment, AssignmentProblem, StudentProgress, contest-linked assignments, AC-submission reflection, teacher report visibility — via real HTTP against isolated temp DB (harness Section C, 35 study-specific checks within 89 total, all PASS).

## Confirmed findings & remediation
1. **Unpublished-problem leak in track page (fixed).** `src/app/study/[slug]/page.tsx` listed every attached problem (title/difficulty/slug) regardless of `published`. A student could see titles of unpublished problems a teacher attached. Fix: server-side filter — non-manager viewers only see problems that are published or authored by them; managers keep full view. HTTP regression: student page no longer contains the unpublished problem title; creator page still does.
2. **Broken slugify in track creation (fixed).** `src/app/api/study/tracks/route.ts` regexes lost their backslashes (`[^a-z0-9s-]`, `/s+/g`), so slugs starting with "s" were mangled (evidence: created slug `print1-track2` for input `sprint1-track2`). Restored `\s` classes. Regression: slug now `sprint1-track2` as intended.
3. **Draft-track status quirk (observed, not changed).** Student GET on a draft track returns HTTP 200 with the not-found UI instead of 404 (streaming SSR sends status before `notFound()` completes). Content is NOT leaked (title absent; test asserts content, not status). Cosmetic/UX only; recorded for awareness.

## Verified behavior (HTTP evidence)
- Track create: unauthenticated 403, student 403, duplicate slug 409; teacher create binds `createdById` to session user.
- Track PATCH/DELETE: student denied 403 with title/row unchanged; owner works; delete cascades assignments, assignment-problems and student progress (DB-verified).
- Assignment create: student 403; fake track 404; fake contestId 400; contest-linked assignment stores `contestId` and renders contest title/link on track page.
- AssignmentProblem attach: duplicate 409; fake problem 404; student detach 403 (item kept); owner detach works.
- Progress: cross-user `userId` → 403 with no row created (also teacher→student denied, self-only policy); fake item 404; unauthenticated 401; self toggle on/off persists/deletes exactly one row (unique constraint, no duplicates on repeat).
- AC integration: a judge-stored AC `Submission` (seeded row incl. `contestId`; judge pipeline untouched) renders "Đã AC" on the student's track page; manual completion on the same problem does not double-count in the teacher report (manual OR AC per problem, Set-based).
- Report visibility: student page has no report section; track creator and admin do (server-side `canViewReport`, not UI-only hiding).
- Draft track: student receives not-found UI (no content); manager sees it.

## Observations (no change; for backlog)
- Any teacher/admin (`canManageContests`) can view a draft track page, though the report remains creator/admin-only. Attach endpoint accepts unpublished problems by design (teacher action); the leak fix above contains student visibility.
- Progress API allows manual toggle even when AC exists; UI disables it ("Tự động từ AC"). Harmless OR-semantics; aligning API is optional.
- Second-teacher (non-owner teacher) PATCH/DELETE denial is code-read (`createdById !== user.id` → 403), not separately HTTP-tested (harness has one teacher fixture).

## Evidence map
- HTTP integration detail: `docs/A2OJ_SPRINT1_STUDY_HTTP_QA.md`
- Browser E2E: `docs/A2OJ_SPRINT1_STUDY_BROWSER_E2E.md` (BLOCKED — human steps listed)
- Files changed: `src/app/study/[slug]/page.tsx` (visibility filter), `src/app/api/study/tracks/route.ts` (slugify), `scripts/sprint1-security-regression.mjs` (Section C + fixtures).

Independent QA: **UNAVAILABLE**. Judge pipeline untouched; no production DB; dirty tree preserved.
