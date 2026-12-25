# A2OJ Phase 15 Stage 4 - CSRF / Same-Origin Remediation

## Status
**PASS (code + HTTP regression on isolated temp DB)**

## Scope
Study mutation APIs:
- `POST /api/study/tracks`
- `PATCH /api/study/tracks/[id]`
- `DELETE /api/study/tracks/[id]`
- `POST /api/study/assignments`
- `PATCH /api/study/assignments/[id]`
- `DELETE /api/study/assignments/[id]`
- `POST /api/study/assignments/[id]/problems`
- `DELETE /api/study/assignment-problems/[id]`
- `POST /api/study/progress`

## Change
- Added shared helper: `src/lib/same-origin.ts` (`isSameOrigin`, `sameOriginError`) matching existing project pattern.
- Applied same-origin guard at start of every study mutation handler before auth/DB work.
- Policy: reject when `Origin` missing or `Origin` host != `Host` header (same as hardened submission/contest routes).

## Evidence (real HTTP, temp DB `tmp/phase15-stage4.db`, Next dev 3198)
- Missing Origin + authenticated teacher POST /api/study/tracks => 403, DB unchanged (track count stayed 1). PASS.
- Cross-origin (`https://evil.example`) + authenticated teacher POST /api/study/tracks => 403, DB unchanged. PASS.
- Cross-origin + authenticated student POST /api/study/progress => 403, DB unchanged (progress count stayed 0). PASS.
- Cross-origin + authenticated teacher DELETE /api/study/tracks/:id => 403, track still existed. PASS.
- Same-origin + authenticated teacher POST /api/study/tracks => 200, track created. PASS.
- Same-origin + authenticated student POST /api/study/progress (self) => 200. PASS.
- Same-origin + authenticated teacher DELETE /api/study/tracks/:id => 200, track deleted. PASS.

## Limits / notes
- GET/HEAD unaffected (no GET study API routes exist; pages are GET).
- Guard relies on Origin/Host header presence; non-browser clients without Origin will be rejected (consistent with existing hardened routes).
- CSRF token not added (no existing project-wide CSRF token framework; same-origin + SameSite=lax cookies is the existing pattern).
- No rate limiting added.
