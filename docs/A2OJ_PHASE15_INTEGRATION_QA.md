# A2OJ Phase 15 - Integration QA (Branch C)

## Status
**PARTIAL (data/UI link implemented; runtime browser E2E limited)**

## Scope
- Link contest to WeeklyAssignment (optional `contestId`).
- Show related contest in study track detail.
- Allow selecting contest when creating assignment in Study Manager.
- Use contest AC submissions in progress calculation.

## Evidence
- Schema: `WeeklyAssignment.contestId` FK to Contest (additive). PASS validate/push.
- Smoke: assignment created with `contestId` = contest.id => `contestLinked:true`. PASS.
- UI: `StudyManager` has contest selector; track detail renders linked contest block with link to `/contests/{slug}`.
- Progress: completion uses any AC submission for the problem (`verdict=AC`), so contest AC naturally counts. No duplicate counting.

## Not tested
- Browser flow creating assignment with contest link: NOT RUN.
- Contest leaderboard/result page cross-link back to study track: NOT IMPLEMENTED.
- Automatic "contest completed" vs "assignment completed" distinction beyond problem-level AC: PARTIAL by design (assignment completion is problem-based).

## Risks
- Progress is problem-AC based, not "contest participation" based. This avoids false completion but may miss non-AC contest participation.
- No notifications.
