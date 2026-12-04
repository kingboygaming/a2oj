const fs = require('fs');
const p = 'A2OJ_PAGE_ARCHITECTURE.md';
let s = fs.readFileSync(p, 'utf8');
const old = '### 5.2 Editorial grouping stance proposed by Task 2 (pending Task 3 ratification)';
const start = s.indexOf(old);
const endMarker = 'This is a **proposal** to be ratified in Task 3 shell work; the current flat grouping is the fallback.';
const end = s.indexOf(endMarker);
if (start < 0 || end < 0) { console.error('not found', start, end); process.exit(1); }
const before = s.slice(0, start);
const after = s.slice(end + endMarker.length);
const repl = [
  '### 5.2 Nav IA ratification (Task 3 shell baseline)',
  '',
  '**Status:** Ratified (2026-12-03, Task 3 fix round 1; Executive/Controller ruling recorded in `.superpowers/sdd/a2oj-complete-visual-identity/task-3-report.md`).',
  '',
  'Task 2 proposed an editorial regrouping around the design-system journey arc (**Learn → Practice → Compete → Play**):',
  '- **Learn:** `Bài tập`, `Wiki`, `Lộ trình học thuật toán` (`/wiki/roadmap`).',
  '- **Compete:** `Contest`, `Bài nộp`, `Xếp hạng`.',
  '- **Play:** existing `Giải trí` dropdown, kept visually secondary.',
  '',
  '**Ruling:** adopt the **flat IA fallback** as the Task 3 shell baseline. Rationale: preserves existing nav behavior/labels/routes and avoids IA/product churn during shell stabilization; #413/#417 motion contracts and nav QA behavior remain intact. The editorial regrouping remains a valid future IA direction but is **deferred** to a separate IA/product-approved task (not silently dropped, not implemented in Task 3).',
].join('\n');
fs.writeFileSync(p, before + repl + after, 'utf8');
console.log('ok');
