# A2OJ — Skill Usage Matrix

**Phase 3** | Date 2026-12-04. "Used" = actually invoked/read applied. Not claiming unavailable.

| Skill ID | Installed? | Intended responsibility | Actually used? | Why not / notes |
|---|---|---|---|---|
| `@ui-ux-pro-max` | yes | design intelligence: a11y, touch, color, layout, motion | **yes (read; applied)** | advisory; identity not overridden |
| `@lucian-uxui` | **no** | supplied elements #403/#069/#439 | **no** | **not installed; references absent**; implemented described behavior; **BLOCKED verbatim** |
| `@frontend-design` | yes | distinctive UI | read | advisory; not used to replace A2OJ |
| `@design-taste-frontend` | yes | polish; **advisory only** | read | its "no scroll fade/scroll-jack" mostly aligns; but **task explicitly requires bidirectional reveal**; **no new global token import; no photograph mandate** (Judge identity; no new assets); user identity wins |
| `@animation-performance` | yes | transform/opacity; reduced-motion; no `transition:all`; cleanup | **yes** | applied; **not** run its rAF/perf profiler; not claimed frames |
| `@accessibility` | yes | WCAG | read/applied | axe + manual source; not full SR test |
| `@browser` | yes (re-added after restart) | in-app browser | **yes via `execute`** | catalog shifted across restarts; **can't read pixels** |
| `@agent-browser` | yes | CLI automation | **yes** | read core; `open/wait/eval/screenshot/a11y/console`; **load `agent-browser skills get core`**; can't read pixels |
| `@subagent-driven-development` | yes | per-task fresh subagent + review | **not used** | references unavailable + inline verification; no commits; no parallel file conflicts; **not claimed** |
| `@ponytail` | yes | smallest change | read | applied pragmatically; not fully invoked |
| `@fable`/improve-agent | yes | orchestration | **yes** | methodology |
| `@prisma-cli` | yes | Prisma CLI | read; **no Prisma command** | no schema/data change |
| `@using-superpowers` | yes | invoke skills | **yes** | |
| `@verification-before-completion` | yes | verify before claim | **yes** | build+lint+axe before claiming |
| `@test-driven-development` | yes | tests | read | no test suite added; not claimed |
| `@systematic-debugging` | yes | root cause | applied | fixed `Map`/JSX/React-lint |

## Agent responsibilities
Single inline executor + self-review. **No subagents dispatched**; not claimed. (Harness supports `subagent`; skipped due unavailable references + shared-file risk + verification flow.)

## Unavailable capabilities
- `@lucian-uxui` + #403/#069/#439 + supplied screenshot (absent).
- PNG pixel reading; frame/theme-device recording; reduced-motion physical device.
- Authenticated user/admin fixture; seed credentials; real avatar persistence test; live login round-trip.
- No `@subagent-driven-development` actually delegated.

## Conflicts honored
- **Task** (real auth, real upload, no fake, no backend rewrite, no new deps, preserve identity, **bidirectional reveal**, reduced-motion, no hidden SR content) **> skills.** `@design-taste-frontend` anti-scroll/scroll-fade & "once-only" reveal **not** applied; task explicitly requires repeatable bidirectional reveal. User identity preserved.
