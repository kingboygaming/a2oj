# A2OJ — Page Architecture & UX Blueprint

**Task 2 deliverable of the A2OJ Complete Visual Identity & UI/UX Transformation** (mission directive "START NOW", mission sections #1–#15).
- **Status:** Draft v0.1 — produced by Agent B (Product UX Architect) on 2026-12-03.
- **Design system consumed:** `A2OJ_DESIGN_SYSTEM.md` (Draft v0.2, ratified by Agent C).
- **Plan source:** `docs/superpowers/plans/2026-12-03-a2oj-complete-visual-identity.md` (Task 2).
- **Scope of this deliverable:** this file (`A2OJ_PAGE_ARCHITECTURE.md`) only. Docs phase; **no source files were edited**.

---

## 1. Purpose and boundary of this document

This blueprint is the **UX architecture source of truth** for the redesign wave that follows Task 1 (design system foundation) and precedes Task 3 (global shell implementation).

It inventories every accessible page under `src/app`, assigns per-page user objectives, defines content hierarchy for the major redesign pages, maps IA/navigation between related tasks, and sketches cross-page task flows.

**Boundary:** documentation deliverable only. It does not prescribe visual treatment beyond the ratified design system; it does not change behavior, data, or backend contracts.

---

## 2. Source material reviewed

- Route files enumerated under `src/app/**/page.tsx` (App Router), including nested dynamic routes, loading states, and the root dashboard.
- Components read for IA context: `src/components/PrimaryNav.tsx`, `src/components/EntertainmentMenu.tsx`, `src/components/Header.tsx`, `src/components/MobileNav.tsx`, `src/components/UserMenu.tsx`, `src/components/SettingsNavigation.tsx`.
- Feature components read for flow context: `src/components/SubmitPanel.tsx` (solve → run → submit → pending/verdict → detail loop), `src/app/page.tsx` (dashboard composition).
- Design system: `A2OJ_DESIGN_SYSTEM.md` (Draft v0.2) — tokens, hierarchy, spatial, motion, IA stance.
- Prior overhaul evidence: `UI_UX_OVERHAUL_REPORT.md`.

---

## 3. Accessible page inventory & per-page objective map

### 3.1 Auth, public, and system surfaces

| Route | Page / H1 | Primary user objective | Most important information | Secondary information |
|---|---|---|---|---|
| `/login` | Đăng nhập A2OJ | Re-authenticate / enter protected areas | Credentials form, error state, post-login redirect | Register link, header login dialog |
| `/register` | Đăng ký tài khoản | Create a new account | Register form, verification expectation | Login link, verify-email route |
| `/account/verify-email` | Xác minh email | Complete email verification | Verify form / verification state | Login/register recovery paths |
| `/status` | Nhật ký chấm bài (public) / Lịch sử nộp bài (`?myself=1`) / Yêu cầu đăng nhập | Read judge activity or personal history | Submission table (time, solver, problem, language, verdict, score, runtime), totals, pagination, auto-update note | Scope toggle (mine/public), empty state, login-required state |
| `/not-found` | 404 — Không tìm thấy trang | Error recovery | Not-found content, return-home path | Nav recovery links |

### 3.2 Core loop — dashboard and problem solving

| Route | Page / H1 | Primary user objective | Most important information | Secondary information |
|---|---|---|---|---|
| `/` | Tổng quan A2OJ / Chào {displayName} | Orientation + quick re-entry into practice/compete | Announcements (pinned), Lịch A2OJ, quick links, stat strip, AC leaderboard highlights, active coders, new problems, recent submissions | Full news list, refresh action |
| `/problems` | Danh sách bài tập | Discover / filter problems to solve next | Search (`q`), difficulty, tag, solved-state filters; results table (title, badges: CHƯA DUYỆT / CHỈ CONTEST / FILE I/O / Heuristic / VNOI / ICPC, slug, difficulty, solved status, submission count); pagination | Staff-only "Quản lý đề" link, tag cloud |
| `/problems/new` | Đóng góp bài tập | Contribute a new problem | Contribute form, draft/publish flow hooks | — |
| `/problems/[slug]` | {problem / custom contest title} | Read statement and submit solution | Statement (markdown), samples, constraints/examples, judge context (STANDARD / Heuristic / Interactive), I/O mode (STDIO / FILE), Live IDE (code, input, run, run-all-samples, submit), pending→polling→verdict result, gacha reward notice, submission history | Edit link (staff/author), statement PDF, contest context / practice flag |
| `/problems/[slug]/submissions` | {problem title} | Inspect submissions for one problem | Submission history rows | — |
| `/problems/[slug]/edit` | Chỉnh sửa bài tập | Edit problem content | Problem form state | — |

### 3.3 Core loop — contests, leaderboards, submissions, profile, users

| Route | Page / H1 | Primary user objective | Most important information | Secondary information |
|---|---|---|---|---|
| `/contests` | Kỳ thi | Browse contests / find practice | Practice Contest card, contest table (title, status, scoring VNOI / ICPC, #problems, registrations, start/end, author), create link (staff) | Status badges + countdown |
| `/contests/practice` | Practice Contest | Practice with past contest content | Practice contest problems | — |
| `/contests/new` | Tạo kỳ thi mới | Create contest (teacher/admin) | Contest creation form | — |
| `/contests/[id]` | {contest title} | Contest status + participation | Countdown, scoring mode, schedule, gacha rewards, password gate, registration state, problem entry | Organizer panel (rejudge), edit |
| `/contests/[id]/problems` | {contest title} | Work contest problem set | Problem list with letters (practice flag aware) | — |
| `/contests/[id]/leaderboard` | {contest title} | View contest standings | Standings table / podium | — |
| `/contests/[id]/submissions` | {contest title} | Review contest submissions | Submission log context | — |
| `/contests/[id]/edit` | Chỉnh sửa kỳ thi | Edit contest (organizer) | Contest form | — |
| `/leaderboard` | Bảng xếp hạng ACM | View global ranking | Podium (top 3), table (rank, user, solved, penalty), search, pagination | Stats (solved totals) |
| `/submissions` | Bài nộp của tôi | Personal submission history | List of own submissions, verdict, score, runtime | — |
| `/submissions/[id]` | Chi tiết bài nộp | Read verdict detail | Verdict, score, runtime, judge log, gacha reward | — |
| `/users` | Danh sách thí sinh | Browse community players | User list | — |
| `/users/[username]` | {displayName} | View public profile | Stats, solved set, activity | — |
| `/profile` | Hồ sơ của tôi | Personal performance narrative | Avatar, bio/school, rank summary, solved problems, contest ACs, submissions, contributed problems, recent submissions | Public profile link, settings link |

### 3.4 Learning surfaces — wiki and roadmap

| Route | Page / H1 | Primary user objective | Most important information | Secondary information |
|---|---|---|---|---|
| `/wiki` | A2OJ Wiki | Read knowledge base / contribute | Roadmap CTA card, article grid (category, title, summary, author, updated), resource groups | "Soạn bài mới" (staff) |
| `/wiki/[slug]` | {article title} | Read an article | Category eyebrow, title, summary, author/updated, content, source reference | Edit/delete for staff |
| `/wiki/[slug]/edit` | Sửa bài Wiki | Edit article | WikiArticleForm | — |
| `/wiki/new` | Soạn bài Wiki | Create article | WikiArticleForm, draft/publish | — |
| `/wiki/roadmap` | Lộ trình học thuật toán | Follow learning path | Stages (level, topics, checkpoint, resources) | — |
| `/wiki/roadmap/new` | Thêm chặng học | Create roadmap stage | Stage form | — |
| `/wiki/roadmap/[id]` | Bài học lộ trình | Study a stage | Stage content + lessons | — |
| `/wiki/roadmap/[id]/edit` | Sửa chặng học | Edit stage | Stage form | — |
| `/wiki/roadmap/manage` | Quản lý lộ trình | Manage stages | Stage management UI | — |

### 3.5 Account settings

| Route | Page / H1 | Primary user objective | Most important information | Secondary information |
|---|---|---|---|---|
| `/settings` | Cài đặt | Hub for account preferences | SettingsNavigation groups (profile, security, email, graphics) | — |
| `/settings/profile` | Cài đặt hồ sơ | Manage public identity | Profile fields, display name, bio | — |
| `/settings/security` | Bảo mật tài khoản | Manage credentials | Password management | — |
| `/settings/email` | Email liên kết | Manage linked email | Email linking state | — |
| `/settings/graphics` | Đồ họa 3D | Manage 3D background/graphics preference | Graphics/background preference | — |

### 3.6 Entertainment and long-tail surfaces

| Route | Page / H1 | Primary user objective | Most important information | Secondary information |
|---|---|---|---|---|
| `/gacha` | Gacha | Engage with reward loop | Banner, card collection, draws | Tickets/AC rewards |
| `/market` | Chợ thẻ & Shop | Trade cards / currency | Marketplace tabs (market/inventory/history, trade offers) | — |
| `/world` | Thế giới 3D | Explore game world | 3D world scene, events, alliance panel | — |
| `/chess` | Chess Arena | Play chess | Chess lobby / arena | — |
| `/chess/leaderboard` | Bảng xếp hạng Elo cờ vua | View chess rankings | Chess standings | — |
| `/battle` | Đấu bài PvP | Start/join PvP battle | Battle lobby, deck context | — |
| `/battle/[roomId]` | Phòng {roomId} | In-room PvP session | Live battle surface | — |
| `/battle/deck` | Bộ bài PvP | Manage battle deck | Deck management | — |

### 3.7 Admin surfaces

| Route | Page / H1 | Primary user objective | Most important information | Secondary information |
|---|---|---|---|---|
| `/admin` | Bảng điều khiển | Ops overview + triage | Stat strip, pending-problem review queue, module grid (problems, news, users, submissions, contests, achievements, gacha, card studio, cards, world events) | — |
| `/admin/problems` | Quản lý bài tập | Content moderation / management | Problem table, publish/unpublish, edit, create | AdminProblemReview component |
| `/admin/problems/[id]/edit` | Chỉnh sửa bài tập | Edit problem | Problem form | — |
| `/admin/contests` | Quản lý contest | Contest operations | Contest list/management | — |
| `/admin/submissions` | Lịch sử bài nộp | Submission oversight | Submission data | — |
| `/admin/news` | Đăng tin A2OJ | Publish announcements | News management | — |
| `/admin/users` | Quản lý tài khoản | Account oversight | User management | — |
| `/admin/achievements` | Thành tựu | Manage achievement badges | Badge/condition config | — |
| `/admin/gacha` | Gacha và thẻ | Manage gacha/banners/cards | Gacha admin panel | — |
| `/admin/cards` | Quản lý thẻ | Card oversight | Card list | — |
| `/admin/cards/new` | Tạo thẻ bài | Create card | CardStudio | — |
| `/admin/cards/[id]/edit` | Chỉnh sửa thẻ bài | Edit card | Card edit form | — |
| `/admin/world` | Lịch sự kiện | World event management | World event admin | — |

**Total accessible routes covered in this inventory:** 59 App Router `page.tsx` files under `src/app` plus the root `src/app/not-found.tsx` error surface (60 accessible route-level surfaces), plus sibling loading states (`/contests`, `/contests/[id]`, `/leaderboard`, `/problems`, `/problems/[slug]`) that become skeleton/loading-state blueprint inputs.

> Note: dynamic route params (e.g. `/problems/[slug]`) are treated as one logical page family; concrete slugs come from content data, not from new code routes.

---

## 4. Content hierarchy blueprints — major redesign pages

### 4.1 Dashboard — `/`

- **Primary screen should communicate:** current state of the user (or community) — what needs attention today (announcements, ongoing contest, pending results) and the single most likely next action (solve a problem / check standings).
- **Ordering of information:**
  1. Hero: greeting + contextual date line + primary action (`Giải bài tập`) + refresh.
  2. Announcements panel (pinned first, details/summary).
  3. Right rail: Lịch A2OJ + Truy cập nhanh (Bài tập / Contest / Bài nộp / Góp đề).
  4. Stat strip: available problems, contests, submissions, active coders.
  5. Highlights: global AC leaderboard, active coders, new problems, recent contests.
  6. Recent submissions table.
- **Quick actions:** primary CTA `Giải bài tập`; quick links; refresh.
- **Related-task IA:** every section cross-links to its owning destination (problems, contests, status, leaderboard).

### 4.2 Problemset — `/problems`

- **Primary screen should communicate:** "what can I solve / what have I solved" — the fastest path from intent to a problem.
- **Ordering:** header (count + context) → filter panel (search, difficulty, tag, solved-state) → results table → pagination.
- **Quick actions:** search submit; tag click-through (`/problems?tag=…`); empty-state recovery actions.
- **Hierarchy decision:** filters are primary controls above results; results table is the working surface; density stays data-density (compact rows) per design system §6.

### 4.3 Problem detail — `/problems/[slug]`

- **Primary screen should communicate:** read → judge → iterate. One screen owns the full loop.
- **Ordering of information:**
  1. Context row: problem title (or contest `customTitle`), difficulty (EASY/MEDIUM/HARD → success/warning/danger + 3-dot meter), badges (CHƯA DUYỆT, CHỈ CONTEST, FILE I/O, Heuristic, VNOI / ICPC), metadata.
  2. Statement panel (editorial reading measure ~68ch, prose rhythm) — includes samples.
  3. Action rail — Live IDE panel: source editor, input + sample selector, `Chạy thử`, `Chạy tất cả sample (n)`, `Nộp bài`; result area (verdict badge, score, runtime, judge log, pending states QUEUED/RUNNING, gacha reward, deep link to `/submissions/[id]`).
  4. Submission history for the problem (recent submissions context).
- **Quick actions:** run / run-all / submit; after submit → verdict → `Chi tiết submission`.
- **Related-task IA:** back to `/problems`; contest problem list (`/contests/[id]/problems?practice=1`); standings.

### 4.4 Contests — `/contests`, `/contests/[id]`, sub-pages

- **`/contests`:** primary screen communicates contest calendar + status. Ordering: Practice Contest card (prominent, low-pressure) → contest table → (staff) create.
- **`/contests/[id]`:** primary screen communicates participation state. Ordering: header + countdown → navigation tabs (overview / problems / leaderboard / submissions per existing `ContestNavigation`) → info panel (schedule, scoring, rewards, password gate, registration) → organizer tools.
- **Sub-pages:** problems (letters, practice flag), leaderboard (podium + table), submissions (contest-scoped log).

### 4.5 Leaderboard — `/leaderboard`, `/contests/[id]/leaderboard`

- **Primary screen should communicate:** ranking context — top of board + user lookup.
- **Ordering:** podium top-3 → searchable/paginated table (rank, user, solved, penalty) → stats.
- **Quick actions:** search; row → user profile.

### 4.6 Profile & user pages — `/profile`, `/users/[username]`, `/submissions`, `/submissions/[id]`

- **Primary screen should communicate:** identity → proof → history.
- **Ordering (profile):** identity header → stat blocks → solved set → contest ACs → recent submissions → contributed problems.
- **Submission detail:** verdict → score/runtime → judge log → reward.

### 4.7 Admin — `/admin` and management children

- **Primary screen should communicate:** operational triage — what needs attention (pending problems) and where modules live.
- **Ordering:** stat strip → pending problem review → module grid → (deep management pages).
- **Quick actions:** module shortcuts; pending review actions.

### 4.8 Wiki, roadmap, settings, entertainment — long-tail hierarchy

- **Wiki/article:** reading measure ~68ch, editorial hierarchy (eyebrow category → H1 → summary → content → source). Staff: create/edit/delete.
- **Roadmap:** stage tree → stage detail; staff: manage/new/edit.
- **Settings:** grouped sub-navigation, one concern per page.
- **Entertainment:** game surfaces keep shell + design system, focus on session context (battle room, chess arena, gacha, market, world).

---

## 5. Navigation & information architecture map

### 5.1 Current IA (as implemented, to be preserved during redesign)

- **Primary nav group:** `Bài tập` → `/problems`, `Bài nộp` → `/status`, `Contest` → `/contests`, `Wiki` → `/wiki`, `Xếp hạng` → `/leaderboard`.
- **Entertainment group:** `Giải trí` dropdown → `Thế giới` → `/world`, `Chess Arena` → `/chess`, `Đấu bài PvP` → `/battle`, `Chợ thẻ & Shop` → `/market`, `Gacha` → `/gacha`.
- **Mobile:** drawer with `Chính` / `Giải trí` groups + tools/auth; bottom tab bar: `Tổng quan` → `/`, `Bài tập` → `/problems`, `Bài nộp` → `/status`, `Contest` → `/contests`, `Hồ sơ` → `/profile`.
- **User menu:** `Hồ sơ` → `/profile`, `Cài đặt trang cá nhân` → `/settings/profile`, `Lịch sử bài nộp` → `/status?myself=1`, `Đóng góp đề` → `/problems/new`, `Contest` → `/contests`, `Quản trị` → `/admin` (ADMIN only).
- **Breadcrumbs/back:** `PreviousPageButton` on detail surfaces; contest sub-navigation tabs.

### 5.2 Nav IA ratification (Task 3 shell baseline)

**Status:** Ratified (2026-12-03, Task 3 fix round 1; Executive/Controller ruling recorded in `.superpowers/sdd/a2oj-complete-visual-identity/task-3-report.md`).

Task 2 proposed an editorial regrouping around the design-system journey arc (**Learn → Practice → Compete → Play**):
- **Learn:** `Bài tập`, `Wiki`, `Lộ trình học thuật toán` (`/wiki/roadmap`).
- **Compete:** `Contest`, `Bài nộp`, `Xếp hạng`.
- **Play:** existing `Giải trí` dropdown, kept visually secondary.

**Ruling:** adopt the **flat IA fallback** as the Task 3 shell baseline. Rationale: preserves existing nav behavior/labels/routes and avoids IA/product churn during shell stabilization; #413/#417 motion contracts and nav QA behavior remain intact. The editorial regrouping remains a valid future IA direction but is **deferred** to a separate IA/product-approved task (not silently dropped, not implemented in Task 3).

### 5.3 IA between related tasks (task adjacency)

- Solve → submit → result → contest: `/problems` → `/problems/[slug]` → `/submissions/[id]` ↔ `/contests/[id]/leaderboard`.
- Learn → practice → compete: `/wiki/roadmap` → `/problems` → `/contests`.
- Contribute → review → publish → browse: `/problems/new` → `/admin/problems` → `/problems`.
- Community: `/leaderboard` / `/users/[username]` ↔ `/status` / `/submissions`.

---

## 6. Quick-action patterns

- **Dashboard:** primary `Giải bài tập`; secondary quick links (Bài tập, Contest, Bài nộp, Góp đề).
- **Problem detail:** `Chạy thử`, `Chạy tất cả sample`, `Nộp bài`; contextual deep link after verdict (`Chi tiết submission`).
- **Contest:** `Đăng ký` / password unlock; `Luyện tập contest này`; `Xem bảng xếp hạng`.
- **Profile:** `Cài đặt trang cá nhân`, `Hồ sơ công khai`, contributed-problems review.
- **Admin:** module shortcuts from dashboard; deep links into management pages.

---

## 7. Cross-page task flows

### Flow 1 — Solve a problem (SOLVE-1)
`/problems` (filter) → `/problems/[slug]` (read + IDE) → `Chạy thử` / `Chạy tất cả sample` → `Nộp bài` → pending (QUEUED/RUNNING) → polling → verdict (AC/WA/CE/TLE) → `Chi tiết submission` → `/submissions/[id]`.

### Flow 2 — Contest participation (CONTEST-1)
`/contests` → `/contests/[id]` (register / password / countdown) → `/contests/[id]/problems` (practice flag) → solve → submit → `/contests/[id]/leaderboard` (standings update).

### Flow 3 — Practice mode (PRACTICE-1)
`/contests` → Practice Contest card → `/contests/[id]?practice=1` → `/contests/[id]/problems?practice=1` → solve → submit (no ranking impact).

### Flow 4 — Contribution loop (CONTRIBUTE-1)
`/problems/new` → (teacher/admin) → `/admin/problems` review → publish → appears in `/problems`.

### Flow 5 — Learning loop (LEARN-1)
`/wiki/roadmap` → stage/article → `/problems` practice set → `/leaderboard`.

### Flow 6 — Entertainment reward loop (REWARD-1)
AC verdict → gacha reward notice (tickets / special card) → `/gacha`.

---

## 8. Assumptions & open items (no fabricated product facts)

- Verdict vocabulary and semantics (AC / WA / CE / TLE / RTE, OK, QUEUED, RUNNING) are taken from implementation; scoring modes `VNOI` (per-test points) vs `ICPC` (AC + penalty) are product facts from code.
- Judge types `STANDARD` / `HEURISTIC` / `INTERACTIVE` and I/O modes `STDIO` / `FILE` are implementation-level facts; blueprint treats them as contextual badges.
- Auth/permission assumptions: admin routes require `ADMIN`; teacher (`TEACHER`) manages contests and sees unpublished problems; `/status?myself=1` requires login.
- Dashboard greeting/attribution is user-personalized when authenticated; unauthenticated visitors see community-wide view.
- Loading skeletons for routes with sibling `loading.tsx` (`/contests`, `/contests/[id]`, `/leaderboard`, `/problems`, `/problems/[slug]`) are in scope for Task 3 shell.

---

## 9. Deliverables mapping (Task 2)

- **Created:** `A2OJ_PAGE_ARCHITECTURE.md` (this file, Draft v0.1).
- **Consumes:** design system draft, route inventory, feature components.
- **Produces:** per-page objective map, content hierarchy blueprints, IA map, quick actions, task flows.
- **Next tasks:** Task 3 (global shell implementation consuming this blueprint), Tasks 4–7 (page redesigns), Task 9 (final deliverables).

---

*End of A2OJ Page Architecture & UX Blueprint (Task 2).*
