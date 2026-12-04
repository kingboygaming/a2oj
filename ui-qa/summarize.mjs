import fs from 'node:fs';

const file = process.argv[2] || 'ui-qa/ledger-full/results.json';
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const runs = data.results || [];
const ok = runs.filter((r) => !r.failure && r.metrics);
const bad = runs.filter((r) => r.failure || !r.metrics);

const byWidth = new Map();
for (const r of runs) {
  const w = `${r.viewport.width}x${r.viewport.height}`;
  const cur = byWidth.get(w) || { total: 0, ok: 0, overflow: 0, h1bad: 0, console: 0, page: 0, axe: 0, clipped: 0, small: 0, smallHard: 0 };
  cur.total += 1;
  if (!r.failure && r.metrics) {
    cur.ok += 1;
    if (r.metrics.horizontalOverflow) cur.overflow += 1;
    if (r.metrics.h1Count !== 1) cur.h1bad += 1;
    if ((r.consoleErrors || []).length) cur.console += 1;
    if ((r.pageErrors || []).length) cur.page += 1;
    if (r.a11y && (r.a11y.violations || []).length) cur.axe += 1;
    if ((r.metrics.clippedText || []).length) cur.clipped += 1;
    if ((r.metrics.smallTargets || []).length) cur.small += 1;
    if ((r.metrics.smallTargets || []).some((c) => c.display !== 'inline')) cur.smallHard += 1;
  }
  byWidth.set(w, cur);
}

console.log(`FILE ${file}`);
console.log(`generated ${data.generatedAt} routes ${data.routeCount} runs ${runs.length} ok ${ok.length} failed ${bad.length}`);
console.log('');
console.log('| Viewport | Runs | OK | Overflow | h1 != 1 | Console err | Page err | Axe pages w/ violations | Pages w/ clipped text | Pages w/ sub-24px non-inline targets |');
console.log('|---|---|---|---|---|---|---|---|---|---|');
for (const [w, c] of byWidth) {
  console.log(`| ${w} | ${c.total} | ${c.ok} | ${c.overflow} | ${c.h1bad} | ${c.console} | ${c.page} | ${c.axe} | ${c.clipped} | ${c.smallHard} |`);
}
console.log('');
console.log('FAILURES');
if (!bad.length) console.log('- none');
for (const r of bad) console.log(`- ${r.slug}: ${r.failure || 'missing metrics'}`);
console.log('');
const over = ok.filter((r) => r.metrics.horizontalOverflow);
console.log('OVERFLOW RUNS');
if (!over.length) console.log('- none');
for (const r of over) console.log(`- ${r.slug}: ${JSON.stringify(r.metrics.overflowRight)}`);
console.log('');
console.log('CLIPPED TEXT (unique class)');
const clips = new Map();
for (const r of ok) for (const c of r.metrics.clippedText || []) clips.set(c.cls, (clips.get(c.cls) || 0) + 1);
if (!clips.size) console.log('- none');
for (const [cls, n] of [...clips.entries()].sort((a, b) => b[1] - a[1])) console.log(`- ${n}x ${cls}`);
console.log('');
const nonInline = new Map();
const inline = new Map();
for (const r of ok) for (const c of r.metrics.smallTargets || []) {
  const key = c.cls || c.tag;
  if (c.display === 'inline') inline.set(key, (inline.get(key) || 0) + 1);
  else nonInline.set(key, (nonInline.get(key) || 0) + 1);
}
console.log('SUB-24px NON-INLINE TARGETS');
if (!nonInline.size) console.log('- none');
for (const [cls, n] of [...nonInline.entries()].sort((a, b) => b[1] - a[1])) console.log(`- ${n}x ${cls}`);
console.log('');
console.log('SUB-24px INLINE-LINK EXCEPTIONS (WCAG 2.2 SC 2.5.8 inline exception)');
if (!inline.size) console.log('- none');
for (const [cls, n] of [...inline.entries()].sort((a, b) => b[1] - a[1])) console.log(`- ${n}x ${cls}`);
console.log('');
console.log('AXE');
const axe = ok.filter((r) => r.a11y);
const axeBad = axe.filter((r) => (r.a11y.violations || []).length);
console.log(`scanned ${axe.length} pages, pages with violations: ${axeBad.length}`);
for (const r of axeBad) console.log(`- ${r.slug}: ${r.a11y.violations.map((v) => `${v.id}(${v.impact})x${v.nodeCount}`).join(', ')}`);
console.log('');
console.log('UNLABELED INPUTS');
const ui = ok.filter((r) => (r.metrics.unlabeledInputs || []).length);
console.log(ui.length ? ui.map((r) => `${r.slug}: ${r.metrics.unlabeledInputs.length}`).join('\n') : '- none');
console.log('');
console.log('MISSING ALT');
const alt = ok.filter((r) => (r.metrics.imgMissingAlt || []).length);
console.log(alt.length ? alt.map((r) => `${r.slug}: ${r.metrics.imgMissingAlt.length}`).join('\n') : '- none');
