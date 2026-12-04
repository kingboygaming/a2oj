import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = path.resolve('ui-qa', process.env.LABEL || 'link-audit');
fs.mkdirSync(OUT, { recursive: true });

const seeds = [
  '/',
  '/problems',
  '/problems/a-cong-b',
  '/problems/a-cong-b/submissions',
  '/contests',
  '/contests/luyen-tap-tuan-1',
  '/contests/luyen-tap-tuan-1/problems',
  '/contests/luyen-tap-tuan-1/submissions',
  '/contests/luyen-tap-tuan-1/leaderboard',
  '/status',
  '/leaderboard',
  '/users',
  '/users/gv',
  '/login',
  '/register',
  '/profile',
  '/settings',
  '/settings/profile',
  '/settings/security',
  '/settings/email',
  '/settings/graphics',
  '/submissions',
  '/wiki',
  '/wiki/roadmap',
  '/wiki/new',
  '/contests/practice',
  '/gacha',
  '/world',
  '/market',
  '/chess',
  '/chess/leaderboard',
  '/battle',
  '/battle/deck',
  '/account/verify-email',
  '/admin',
  '/admin/problems',
  '/admin/users',
  '/admin/contests',
  '/admin/news',
  '/admin/cards',
  '/admin/achievements',
  '/admin/gacha',
  '/admin/world',
  '/admin/submissions',
];

const decode = (value) =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

function extractLinks(html) {
  const links = new Set();
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const raw = decode(match[1]).trim();
    if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) continue;
    if (/^(javascript|data):/i.test(raw)) continue;
    if (/^https?:\/\//i.test(raw) && !raw.startsWith(BASE)) continue;
    try {
      const url = new URL(raw, BASE);
      if (url.origin !== new URL(BASE).origin) continue;
      links.add(url.pathname + url.search + url.hash);
    } catch {
      // ignore malformed
    }
  }
  return [...links];
}

async function request(url, method = 'GET') {
  try {
    const res = await fetch(url, { method, redirect: 'manual' });
    const location = res.headers.get('location') || '';
    return { status: res.status, location };
  } catch (error) {
    return { status: 0, location: String(error?.message || error) };
  }
}

const pageResults = [];
const allLinks = new Map();

for (const seed of seeds) {
  try {
    const res = await fetch(BASE + seed, { redirect: 'manual' });
    const html = await res.text();
    const links = res.status === 200 ? extractLinks(html) : [];
    pageResults.push({ route: seed, status: res.status, links: links.length });
    for (const link of links) {
      if (!allLinks.has(link)) allLinks.set(link, new Set());
      allLinks.get(link).add(seed);
    }
    process.stdout.write(`${seed} -> ${res.status}, ${links.length} links\n`);
  } catch (error) {
    pageResults.push({ route: seed, status: 0, links: 0, error: String(error?.message || error) });
    process.stdout.write(`${seed} -> ERROR ${error}\n`);
  }
}

const linkResults = [];
for (const [link, sources] of allLinks) {
  const target = link.split('#')[0];
  const result = await request(BASE + target);
  linkResults.push({
    href: link,
    status: result.status,
    location: result.location,
    sources: [...sources].slice(0, 5),
  });
}

linkResults.sort((a, b) => a.href.localeCompare(b.href));
const summary = {
  base: BASE,
  generatedAt: new Date().toISOString(),
  pages: pageResults,
  uniqueLinks: linkResults.length,
  links: linkResults,
  failures: linkResults.filter((item) => item.status >= 400 || item.status === 0),
};

fs.writeFileSync(path.join(OUT, 'links.json'), JSON.stringify(summary, null, 2));

const lines = [];
lines.push('# Internal link audit');
lines.push('');
lines.push(`Generated: ${summary.generatedAt}`);
lines.push('');
lines.push(`Pages crawled: ${pageResults.length}; unique internal links: ${linkResults.length}; failures: ${summary.failures.length}.`);
lines.push('');
lines.push('| Status | Link | Sources |');
lines.push('| --- | --- | --- |');
for (const item of linkResults) {
  lines.push(`| ${item.status}${item.location ? ` -> ${item.location}` : ''} | \`${item.href}\` | ${item.sources.map((s) => `\`${s}\``).join(', ')} |`);
}
fs.writeFileSync(path.join(OUT, 'links.md'), lines.join('\n'));

process.stdout.write(`\nUnique links: ${linkResults.length}; failures: ${summary.failures.length}\n`);
for (const failure of summary.failures) {
  process.stdout.write(`FAIL ${failure.status} ${failure.href} (from ${failure.sources.join(', ')})\n`);
}
