import fs from 'node:fs';
const f = process.argv[2];
if (!fs.existsSync(f)) { console.log(f, 'pending'); process.exit(0); }
const d = JSON.parse(fs.readFileSync(f, 'utf8'));
const r = d.results;
const bad = r.filter(x => x.failure || (x.consoleErrors && x.consoleErrors.length) || (x.pageErrors && x.pageErrors.length));
console.log(f, JSON.stringify({
  mode: d.mode,
  routeCount: d.routeCount,
  observations: r.length,
  failures: r.filter(x => x.failure).length,
  overflow: r.filter(x => x.metrics && x.metrics.horizontalOverflow).length,
  consoleErrors: r.reduce((n, x) => n + ((x.consoleErrors || []).length), 0),
  pageErrors: r.reduce((n, x) => n + ((x.pageErrors || []).length), 0),
  axeScans: r.filter(x => x.a11y).length,
  axeViolations: r.filter(x => x.a11y).reduce((n, x) => n + ((x.a11y.violations || []).length), 0),
  badSamples: bad.slice(0, 5).map(x => ({ slug: x.slug, failure: x.failure || null, console: (x.consoleErrors || [])[0] || null, page: (x.pageErrors || [])[0] || null })),
}, null, 2));
