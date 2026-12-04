import fs from 'node:fs';
const f = process.argv[2];
const d = JSON.parse(fs.readFileSync(f, 'utf8'));
const r = d.results;
const v = r.filter(x => x.a11y && x.a11y.violations && x.a11y.violations.length);
const counts = {};
for (const x of v) for (const vv of x.a11y.violations) counts[vv.id] = (counts[vv.id] || 0) + 1;
console.log(JSON.stringify({ observationsWithViolations: v.length, counts, samples: v.slice(0, 8).map(x => ({ slug: x.slug, violations: x.a11y.violations.map(vv => ({ id: vv.id, impact: vv.impact, nodeCount: vv.nodeCount })) })) }, null, 2));
