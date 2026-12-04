# A2OJ — Design Skill Matrix

**Deliverable:** 4 of 6 — which skills/tools informed the redesign, and how
**Date:** 2026-12-04

> **Transparency note.** This matrix separates **runtime tools** (things that actually executed and produced evidence) from **design guidance** (approved reference skills whose principles are reflected in the implementation). It does not claim that every skill was invoked as a separate runtime instruction. The `browser` skill's capability was exercised through the `agent-browser` CLI harness (`ui-qa/audit.mjs`), not through the in-app `browser` tool.

---

## 1. Matrix

| Skill / tool | Status | What it contributed | Evidence in this redesign |
|---|---|---|---|
| **agent-browser** | **Applied — runtime** | Drove the real Chromium QA: 152 runs across 19 routes × 8 viewports; screenshots, DOM metrics, console/page error capture, axe accessibility scans. | `ui-qa/audit.mjs`, `ui-qa/ledger-full/results.json`, `artifacts/a2oj-design-redesign/` |
| **browser** (in-app) | **Not separately invoked** | Its purpose (open/read/click/fill/screenshot/profile) was covered by the `agent-browser` CLI, which is the audit harness's engine. No second browser stack was needed. | `ui-qa/audit.mjs` (agent-browser binary) |
| **ui-ux-pro-max** | **Applied — guidance** | Palette reasoning, typography pairing, UX/accessibility heuristics, responsive and chart/table guidance. Informed brass-on-ink palette, mono/sans split, table-first data presentation, 8-viewport checks. | `record.css` token set; `A2OJ_DESIGN_SYSTEM.md`; responsive matrix |
| **frontend-design** | **Applied — guidance** | Anti-template visual direction, typographic intent, distinctive surface language. Informed the rejection of rounded-SaaS/card defaults and the ruled ledger grammar. | `A2OJ_CREATIVE_DIRECTION.md`; 2px radius system; ruled leaves |
| **design-taste-frontend** | **Applied — guidance** | "One system, one section per screen, equal edges, real content, quiet micro-interactions" discipline. Informed the single accent system, chapter rhythm, restrained motion, and real-data-only pages. | `record.css` motion + surfaces; hero/chapter rules; no fake data |
| **fable** | **Applied — guidance** | Proportional planning, verification-before-completion, epistemic honesty, and separation of design/implementation/QA. Informed the six-report structure and the explicit limitations. | These six reports; measured-evidence discipline |
| **using-superpowers** | **Applied — guidance** | Skill-first workflow and verification discipline; use the right specialist capability before acting, and prove the result. | Audit-first workflow; targeted ESLint; build gate; honest QA report |
| **ESLint (targeted)** | **Applied — runtime** | `npx eslint` on every changed TSX file; clean. | Changed-file lint log |
| **Next.js build** | **Applied — runtime** | `npm run build` compiled successfully (exit 0 after the security-advisory retry). | `build-ledger2.log` |
| **Accessibility audit (axe via agent-browser)** | **Applied — runtime** | Scanned 1440 and 390 on every route; 0 violations on the audited public routes. | `ui-qa/ledger-full/results.json` → `a11y` |
| **Contrast arithmetic** | **Applied — runtime** | Measured theme contrast: light muted 5.60:1, light accent 5.04:1; LGBT accent 7.41:1, muted 6.95:1. | `A2OJ_VISUAL_QA_REPORT.md` |
| **DOM geometry probes** | **Applied — runtime** | Header height, rail position/width, main offset, scrollHeight vs clientHeight, active states, computed fonts. | `A2OJ_VISUAL_QA_REPORT.md` |

---

## 2. How each guidance skill shows up (concrete)

### 2.1 ui-ux-pro-max → system decisions

- **Palette:** one brass identity accent, separate semantic success/warning/danger/info. Dark, light and LGBT each get full token overrides rather than filters.
- **Typography:** JetBrains Mono for interface and data; Inter reserved for long-form prose. Vietnamese subsets loaded for both.
- **Data presentation:** ledger tables with tabular numerals, stamps for state, figure strips with relational context.
- **Responsive:** 8 explicit viewports, a documented 4-tier navigation matrix, no horizontal overflow.
- **Accessibility:** one `h1`, `aria-current`, skip link, focus-visible, Escape-to-close drawer, reduced motion.

### 2.2 frontend-design → identity decisions

- Rejected the generic rounded-card dashboard and the magazine-serif direction.
- Chose a **ruled ledger** surface grammar with a 2px corner language.
- Made the **rail** the brand carrier at large widths, so the header could become a thin instrument strip.
- Used numbering (`00`–`05`, `CH.01`) as a structural motif rather than decoration.

### 2.3 design-taste-frontend → restraint decisions

- **One system:** no per-section palettes; legacy `--paper/--navy/--teal` aliased into `--ds-*`.
- **Equal edges:** 2px radius on panels, buttons, inputs, badges, pills.
- **Real content:** no fabricated problems, users, contests or verdicts.
- **Quiet interaction:** 140–460ms, once-only entrances; no looping glow or scroll-jacking.
- **Section rhythm:** chapter ticks and ruled dividers create one clear idea per band.

### 2.4 fable → process decisions

- Diagnose → direction → system → implement → verify → report, with each stage producing evidence.
- Verification before completion: build, targeted lint, runtime audit, contrast math, geometry probes.
- Epistemic integrity: the PNG-viewing limitation, the admin fixture gap and the stale-doc correction are disclosed rather than hidden.

### 2.5 using-superpowers → workflow decisions

- Consult the approved capability set before acting; do not invent a parallel process.
- Prefer measured evidence over assertion; save the evidence in the repo.
- Keep changes uncommitted and preserve unrelated user work.

---

## 3. What was deliberately **not** used

| Not used | Reason |
|---|---|
| A supplied "dark portfolio template" | Searched the repository; no such file exists. No template was invented. |
| Fake admin/auth fixtures | Would violate the no-fake-data constraint; admin remains source-level + shared-shell verified. |
| New UI dependencies | The existing stack (Next.js, React, CSS) was sufficient. |
| A second stylesheet / CSS-in-JS layer | `record.css` already loads last; adding a layer would fragment the system. |
| Image-generation or stock photography | The product's material is data; no decorative imagery was needed. |
| In-app `browser` tool as a separate pass | `agent-browser` already produced the required screenshots and metrics. |

---

## 4. Evidence index

| Artefact | Path |
|---|---|
| Pre-redesign baseline (80 PNG + results) | `artifacts/a2oj-design-redesign/baseline/`, `ui-qa/round2-after/` |
| Post-redesign runtime (152 PNG + results) | `ui-qa/ledger-full/`, copied to `artifacts/a2oj-design-redesign/final/` |
| Implementation screenshots | `artifacts/a2oj-design-redesign/implementation/` |
| Theme / breakpoint exploration | `artifacts/a2oj-design-redesign/design-exploration/` |
| Before/after comparisons | `artifacts/a2oj-design-redesign/comparisons/` |
| Build log | `build-ledger2.log` |
| Audit log | `ui-qa/ledger-full.log` |
