# A2OJ API Mutation Security Inventory

## Status
**Sprint 1 snapshot (code scan).** `Auth` = session/auth check present (heuristic). `SameOrigin` = guard present.

| Route | Methods | SameOrigin | Auth | Note |
|---|---|---|---|---|
| /api/admin/achievements | POST | yes | yes |  |
| /api/admin/achievements/[id] | DELETE | yes | yes |  |
| /api/admin/cards | POST | yes | yes |  |
| /api/admin/cards/[id] | PATCH | yes | yes |  |
| /api/admin/contests/[id] | DELETE | yes | yes |  |
| /api/admin/contests/[id]/publish-problems | POST | yes | yes |  |
| /api/admin/contests/[id]/rejudge | POST | yes | yes | webhook/qstash - excluded from same-origin |
| /api/admin/gacha/banners | POST | yes | yes |  |
| /api/admin/gacha/banners/[id] | PATCH,DELETE | yes | yes |  |
| /api/admin/gacha/cards | POST | yes | yes |  |
| /api/admin/news/[id] | DELETE | yes | yes |  |
| /api/admin/problems/[id] | PATCH,POST | yes | yes |  |
| /api/admin/problems/scoring-mode | PATCH | yes | yes |  |
| /api/admin/seasonal | GET,POST | yes | yes |  |
| /api/admin/seasonal/[id] | PATCH | yes | yes |  |
| /api/admin/submissions/[id] | DELETE | yes | yes |  |
| /api/admin/users/[id] | PATCH,DELETE | yes | yes |  |
| /api/admin/world/events | GET,POST | yes | yes |  |
| /api/admin/world/events/[id] | PATCH | yes | yes |  |
| /api/admin/world/redeem-codes | GET,POST | yes | yes |  |
| /api/admin/world/redeem-codes/[id] | PATCH,DELETE | yes | yes |  |
| /api/auth/login | POST | yes | NO |  |
| /api/auth/logout | POST | yes | NO |  |
| /api/auth/register | POST | yes | NO |  |
| /api/battle/deck | GET,PUT | yes | yes |  |
| /api/chess/matches | GET,POST | yes | yes |  |
| /api/chess/matches/[roomId]/action | POST | yes | yes |  |
| /api/contests | GET,POST | yes | yes |  |
| /api/contests/[id] | GET,PATCH,POST | yes | yes |  |
| /api/contests/[id]/password | POST | yes | NO |  |
| /api/contests/generate-output | POST | yes | yes |  |
| /api/gacha/featured | POST | yes | yes |  |
| /api/gacha/pull | POST | yes | yes |  |
| /api/ide/run | POST | yes | yes |  |
| /api/judge/submission | POST | NO | yes | webhook/qstash - excluded from same-origin |
| /api/judge/submission-failure | POST | NO | yes | webhook/qstash - excluded from same-origin |
| /api/lessons/[id] | GET,PATCH | yes | yes |  |
| /api/lessons/[id]/publish | POST | yes | yes |  |
| /api/lessons/[id]/regenerate | POST | yes | yes |  |
| /api/lessons/[id]/validate | POST | yes | yes |  |
| /api/lessons/generate | POST | yes | yes |  |
| /api/market | GET,POST | yes | yes |  |
| /api/market/[id]/buy | POST,DELETE | yes | yes |  |
| /api/market/[id]/trade | POST,GET | yes | yes |  |
| /api/market/convert | POST | yes | yes |  |
| /api/market/dismantle | POST | yes | yes |  |
| /api/news | GET,POST | yes | yes |  |
| /api/problem-statement-uploads | POST | yes | yes |  |
| /api/problems | GET,POST | yes | yes |  |
| /api/problems/[id] | GET,PATCH | yes | yes |  |
| /api/problems/[id]/generate-tests | POST | yes | yes |  |
| /api/profile | PATCH | yes | yes |  |
| /api/profile/avatar | POST,DELETE | yes | yes |  |
| /api/profile/email | POST,PATCH | yes | yes |  |
| /api/profile/name-color | PATCH | yes | yes |  |
| /api/profile/password | PATCH | yes | yes |  |
| /api/shop/purchase | POST | yes | yes |  |
| /api/study/assignment-problems/[id] | DELETE | yes | yes |  |
| /api/study/assignments | POST | yes | yes |  |
| /api/study/assignments/[id] | PATCH,DELETE | yes | yes |  |
| /api/study/assignments/[id]/problems | POST | yes | yes |  |
| /api/study/progress | POST | yes | yes |  |
| /api/study/tracks | POST | yes | yes |  |
| /api/study/tracks/[id] | PATCH,DELETE | yes | yes |  |
| /api/submissions | GET,POST | yes | yes |  |
| /api/wiki | POST | yes | yes |  |
| /api/wiki/[id] | PATCH,DELETE | yes | yes |  |
| /api/wiki/roadmap | POST | yes | yes |  |
| /api/wiki/roadmap/[id] | PATCH,DELETE | yes | yes |  |
| /api/world/actions | POST | yes | yes |  |
| /api/world/alliance | GET,POST | yes | yes |  |
| /api/world/buildings | POST | yes | yes |  |
| /api/world/map/actions | POST | yes | yes |  |
| /api/world/redeem | POST | yes | yes |  |
| /api/world/research | POST | yes | yes |  |

## Summary
- Mutation routes: 75
- Missing same-origin (after sprint patch): 2
- Missing auth heuristic (includes webhooks/public): 4

## Sprint 1 remediation applied
- Added same-origin guard to admin/profile/market/world/battle/chess/gacha/shop/wiki/news/problems/lessons/problem-statement-uploads/ide/contest-generate-output/auth(login,register,logout) mutation handlers.
- Judge webhook routes excluded (server-to-server).
- All changes require follow-up regression tests; this is not a full authz audit.
