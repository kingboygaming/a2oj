# A2OJ — Complete Visual Identity & UI/UX Transformation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete the visual identity and UI/UX transformation of A2OJ (reference: https://a2oj-cltt.vercel.app/) — from a generic functional dashboard into a coherent, professionally designed competitive-programming product — through creative direction, design system reconstruction, UX architecture, implementation of every major page, browser QA cycles, and final deliverables, while preserving all functional/backend behavior.

**Architecture:** Design-first transformation layered onto the existing Next.js app: creative direction + foundation (`A2OJ_DESIGN_SYSTEM.md`) → UX architecture/page blueprint (`A2OJ_PAGE_ARCHITECTURE.md`) → implementation against the design system via additive classes (`src/app/ui-system.css`, `src/app/globals.css`) → browser-driven QA cycles → final overhaul report.

**Tech Stack:** Next.js 16.4.3 (App Router, React 19, Tailwind v4) + custom CSS design system (`src/app/globals.css`, `src/app/ui-system.css`) + vanilla CSS custom properties; components in `src/components/`; dev/QA via `ui-qa/` scripts against dev server on :3000.

**Spec:** The mission brief pasted on 2026-12-03 ("A2OJ — COMPLETE VISUAL IDENTITY & UI/UX TRANSFORMATION — Full-Scale Redesign | Design System Reconstruction | Multi-Agent Autonomous Engineering", sections #1–#15, directive "START NOW").

## Global Constraints

- Preserve: framework, architecture, auth, authorization, API contracts, DB integration, problem submission workflow, judge integration, contest logic, user statistics, backend functionality. No backend changes, no mocks, no separate demo app, no deleting functionality to simplify redesign.
- Preserve product features: dark/light/LGBTQ+ themes, LED toggle, background picker, sound, entertainment links, real APIs/data. No auth bypass, no destructive DB actions, no secrets, no production data changes.
- Motion: purposeful only; transform/opacity only; no `transition: all`; reduced-motion respected; deliberate durations/easings; smooth (transform/opacity-only, reduced-motion-safe) animations.
- Quality: lint/typecheck/build + browser QA; factual `A2OJ_UI_UX_OVERHAUL_REPORT.md`; no commit/push.
- Responsive QA set: 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844, 360×800.
- At least two final visual QA cycles; fix critical defects; smooth animations.
- Vietnamese UI copy preserved; no functional regressions.

## Review Focus

1. Motion regressions on action overlays (EntertainmentMenu #413 spring, PrimaryNav #417 sliding indicator, dialogs, toasts) — transform-only must hold.
2. Theme/LED/background-picker regressions introduced by shell redesign.
3. Responsive overflow regressions at the eight QA viewports.
4. A11y regressions (keyboard, focus-visible, contrast, reduced motion) from new shell/components.
5. Functional regressions via `ui-qa/functional-regression.mjs`.

---

## Tasks

### Task 1: Creative Direction & Design System Foundation

**Files:**
- Create: `A2OJ_DESIGN_SYSTEM.md`
- Read: `src/app/ui-system.css`, `src/app/globals.css`, `src/app/page.tsx`, `src/components/PrimaryNav.tsx`, `src/components/EntertainmentMenu.tsx`

**Interfaces:**
- Consumes: existing design tokens/classes in `ui-system.css` (reference only; direction must not blindly copy).
- Produces: chosen creative direction, rationale, design system foundation draft (color/typography/spatial/motion).

- [x] **Step 1: Creative direction selection** — Creative Director (Agent A) studies reference app + existing product, explores the brief's directions (editorial technical / modern CP / minimalist workspace / high-density pro / academic tech), picks one coherent direction.
- [x] **Step 2: Write foundation draft** — Agent A writes chosen direction + rationale + foundation (color architecture, typography hierarchy, spatial system, motion principles) into `A2OJ_DESIGN_SYSTEM.md`.
- [x] **Step 3: Design System Engineer ratification** — Agent C reviews/extends token values, finalizes `A2OJ_DESIGN_SYSTEM.md`.
- [x] **Step 4: Cross-agent consistency check** — Agent A vs Agent C; record rulings.
- [x] **Step 5: Verification** — design doc contains direction + foundation; no source-code edits in this task.

**Completion Criteria:** `A2OJ_DESIGN_SYSTEM.md` committed to disk with creative direction, rationale, and design system foundation; consistency ruling recorded; src tree untouched by this task.

---

### Task 2: UX Architecture & Page Blueprint

**Files:**
- Create: `A2OJ_PAGE_ARCHITECTURE.md`
- Read: all accessible route pages (`src/app/**/page.tsx`), `src/components/*`

**Interfaces:** none (documentation phase).

- [x] **Step 1:** Agent B (Product UX Architect) maps every accessible page → primary user objective / most important / secondary info.
- [x] **Step 2:** Produce page blueprint: content hierarchy per redesigned page (dashboard, problemset, problem detail, contests, profile, admin, entertainment/long-tail).
- [x] **Step 3:** IA + navigation between related tasks; quick actions per page.
- [x] **Step 4:** Hand blueprint to implementation agents as source of truth.

**Completion Criteria:** `A2OJ_PAGE_ARCHITECTURE.md` covers all accessible pages with hierarchy; ready for implementation tasks.

---

### Task 3: Global Application Shell Redesign

**Files:**
- Modify: `src/app/layout.tsx`, `src/components/PrimaryNav.tsx`, header/sidebar/footer/breadcrumb components, `src/app/globals.css`, `src/app/ui-system.css`

**Interfaces:**
- Produces: design-system shell classes consumed by Tasks 4–7.

- [x] **Step 1:** Rebuild header/nav/sidebar/main container/breadcrumbs/footer per design system.
- [x] **Step 2:** Responsive nav patterns (desktop/tablet/mobile).
- [x] **Step 3:** Reduced-motion + a11y hooks; motion policy compliance.
- [x] **Step 4:** `npx tsc --noEmit` passes; nav QA scripts pass.

**Completion Criteria:** Shell implemented; typecheck + nav checks green; no behavior regressions.

---

### Task 4: Dashboard Redesign

**Files:**
- Modify: `src/app/page.tsx`, dashboard components (`src/components/*Dashboard*`, home sections)

**Interfaces:** consumes shell classes from Task 3.

- [x] **Step 1:** Information hierarchy: one engaging overview — activity, problem-solving progress, recent submissions, contest info, quick actions.
- [x] **Step 2:** Implement per blueprint.
- [x] **Step 3:** Responsive + motion + a11y verification for dashboard.

---

### Task 5: Problemset + Problem Detail Redesign

**Files:**
- Modify: `src/app/problems/**` (list + `[slug]` detail), submission/status components

**Interfaces:** consumes design system + shell.

- [x] **Step 1:** Problemset: discovery experience — search, filters, sorting, difficulty indicators, topic tags, submission status, pagination, density.
- [x] **Step 2:** Problem detail: statement readability, constraints, examples, input/output presentation, editor integration (preserve Monaco), submission controls, results, submission history.

---

### Task 6: Contests + Profile Redesign

**Files:**
- Modify: `src/app/contests/**`, `src/app/profile/**`, `src/app/leaderboard/**`

**Interfaces:** consumes design system + shell.

- [x] **Step 1:** Contests: overview, status, countdown, problem navigation, standings, statistics.
- [x] **Step 2:** Profile: presentation, statistics, solved problems, submission history, achievements.

---

### Task 7: Admin + Long-Tail Pages Redesign

**Files:**
- Modify: `src/app/admin/**`, plus long-tail routes: `src/app/market/**`, `src/app/gacha/**`, `src/app/battle/**`, `src/app/chess/**`, `src/app/roadmap/**`, `src/app/wiki/**`, `src/app/world/**`, `src/app/status/**`, `src/app/submissions/**`, `src/app/users/**`, `src/app/settings/**`, `src/app/account/**`, auth pages.

**Interfaces:** consumes design system + shell.

- [x] **Step 1:** Admin: management dashboards, tables, forms, filters, dialogs, admin nav — respect role permissions.
- [x] **Step 2:** Long-tail entertainment/content pages: consistent shell + design system, no functional changes.

---

### Task 8: Visual QA Cycle 1 → Critical Fixes

**Files:** none required (QA); fixes flow into Tasks 3–7 files.

**Interfaces:** QA scripts in `ui-qa/`, browser via agent-browser against dev server :3000.

- [x] **Step 1:** Run dev server; browser visual inspection of redesigned pages at required viewports.
- [x] **Step 2:** Capture critical visual defects; fix criticals (overflow, contrast, motion violations, a11y regressions).

---

### Task 9: Final Visual QA Cycle 2 + Deliverables

**Files:**
- Create/Update: `A2OJ_DESIGN_SYSTEM.md` (final), `A2OJ_UI_UX_OVERHAUL_REPORT.md` (final)

**Interfaces:** none.

- [x] **Step 1:** Final visual QA cycle (browser, ≥2 completed final cycles); re-verify critical fixes.
- [x] **Step 2:** Final verification: lint/typecheck/build + factual report update; remaining issues listed.

---

## Verification

- TypeScript: `npx tsc --noEmit` exit 0.
- ESLint on changed files: no new errors.
- Production build: compiles (security gate may block final exit — known Next.js 16.4.3 advisory; upgrade decision pending).
- Browser QA: dev server + agent-browser; required viewports; ≥2 final visual cycles.
- Functional regression: `ui-qa/functional-regression.mjs` pass/fail baseline.
- Motion: `ui-qa/motion-check.mjs` — no forbidden props, no active `transition: all`, reduced-motion safe.

---

## Mission Coverage Check (self-review)

- #1 Mission ✓ → Goal + Tasks 3–9.
- #2 Creative direction ✓ → Task 1.
- #3 Design exploration ✓ → Task 1.
- #4 Design system ✓ → Tasks 1–2 (foundation/blueprint) + implementation via tokens.
- #5 Reconstruct entire application experience ✓ → Tasks 3–7.
- #6 Information architecture ✓ → Task 2.
- #7 Multi-agent workforce ✓ → Agents A–E dispatched per task.
- #8 Mandatory skills ✓ → frontend-design, ui-ux-pro-max, design-taste-frontend, animation-performance, agent-browser, subagent-driven-development, writing-plans, verification-before-completion, accessibility loaded/used this mission.
- #9 Implementation principles ✓ → Global Constraints.
- #10 Browser-driven development ✓ → Tasks 8, 9.
- #11 Responsive design ✓ → Global Constraints + QA.
- #12 Quality requirements ✓ → Verification.
- #13 Final verification ✓ → Verification + Task 9.
- #14 Deliverables ✓ → `A2OJ_DESIGN_SYSTEM.md` (T1), `A2OJ_UI_UX_OVERHAUL_REPORT.md` (T9).
- #15 Final directive ✓ → Tasks 9–10.

**Plan self-review:** spec coverage complete; task granularity deemed acceptable for design-driven multi-agent execution (design tasks are doc-shaped, implementation tasks are code-shaped, QA tasks are browser-shaped); no step left ambiguous.
