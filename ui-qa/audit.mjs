import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SESSION = process.env.AGENT_BROWSER_SESSION || 'ledger-qa-final';
const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const CYCLE = Number(process.argv[2] || 1);
const LABEL = process.env.LABEL || `cycle-${CYCLE}`;
const EXTENDED = process.env.EXTENDED_ROUTES === '1';
const MODE = EXTENDED ? 'extended' : 'core';
const ROUTE_FILTER = process.env.ROUTES ? new Set(process.env.ROUTES.split(',')) : null;
const VIEWPORT_FILTER = process.env.VIEWPORTS ? new Set(process.env.VIEWPORTS.split(',')) : null;
const OUT = path.resolve('ui-qa', LABEL);
fs.mkdirSync(OUT, { recursive: true });

const viewports = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [360, 800],
];

const routes = [
  ['home', '/'],
  ['problems', '/problems'],
  ['problem-detail', '/problems/a-cong-b'],
  ['problem-submissions', '/problems/a-cong-b/submissions'],
  ['contests', '/contests'],
  ['contest-detail', '/contests/luyen-tap-tuan-1'],
  ['contest-problems', '/contests/luyen-tap-tuan-1/problems'],
  ['contest-submissions', '/contests/luyen-tap-tuan-1/submissions'],
  ['contest-leaderboard', '/contests/luyen-tap-tuan-1/leaderboard'],
  ['submissions', '/status'],
  ['standings', '/leaderboard'],
  ['users', '/users'],
  ['login', '/login'],
  ['register', '/register'],
  ['profile', '/profile'],
  ['settings', '/settings'],
  ['settings-graphics', '/settings/graphics'],
  ['user-profile', '/users/gv'],
  ['submissions-page', '/submissions'],
];

const extendedRoutes = [
  ['gacha', '/gacha'],
  ['world', '/world'],
  ['market', '/market'],
  ['chess', '/chess'],
  ['chess-leaderboard', '/chess/leaderboard'],
  ['battle', '/battle'],
  ['battle-deck', '/battle/deck'],
  ['wiki', '/wiki'],
  ['wiki-new', '/wiki/new'],
  ['wiki-roadmap', '/wiki/roadmap'],
  ['settings-profile', '/settings/profile'],
  ['settings-security', '/settings/security'],
  ['settings-email', '/settings/email'],
  ['settings-graphics', '/settings/graphics'],
  ['account-verify-email', '/account/verify-email'],
  ['admin', '/admin'],
  ['admin-problems', '/admin/problems'],
  ['admin-users', '/admin/users'],
  ['admin-contests', '/admin/contests'],
  ['admin-news', '/admin/news'],
  ['admin-cards', '/admin/cards'],
  ['admin-achievements', '/admin/achievements'],
  ['admin-gacha', '/admin/gacha'],
  ['admin-world', '/admin/world'],
  ['admin-submissions', '/admin/submissions'],
];

const coreNames = new Set(routes.map(([name]) => name));
const activeRoutes = EXTENDED
  ? [...routes, ...extendedRoutes.filter(([name]) => !coreNames.has(name))]
  : routes;
const visitedRoutes = ROUTE_FILTER
  ? activeRoutes.filter(([name]) => ROUTE_FILTER.has(name))
  : activeRoutes;

function run(args, input) {
  let lastDetail = '';
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = spawnSync(BIN, ['--session', SESSION, ...args], {
      encoding: 'utf8',
      input,
      maxBuffer: 24 * 1024 * 1024,
      timeout: 120000,
    });
    if (result.status === 0) return result.stdout;
    const detail = result.error ? String(result.error) : (result.stderr || result.stdout);
    lastDetail = detail;
    const transient = /Failed to read|connection attempt|ECONN|timed out|daemon|outcome_unknown/i.test(detail);
    if (!transient) break;
    // Reset a wedged session before retrying.
    spawnSync(BIN, ['--session', SESSION, 'close'], { encoding: 'utf8', timeout: 20000 });
    const waitUntil = Date.now() + 1500;
    while (Date.now() < waitUntil) { /* short backoff without timers */ }
  }
  throw new Error(`agent-browser ${args.join(' ')} failed: ${lastDetail}`);
}

function softRun(args, input) {
  try {
    return run(args, input);
  } catch {
    return '';
  }
}

function json(args, input) {
  const raw = run(args, input);
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`agent-browser ${args.join(' ')} returned non-JSON: ${raw.slice(0, 400)}`);
  }
  if (!parsed.success) throw new Error(`agent-browser ${args.join(' ')}: ${raw.slice(0, 400)}`);
  return parsed.data;
}

const METRICS = `JSON.stringify((() => {
  const de = document.documentElement;
  const vw = de.clientWidth;
  const vh = de.clientHeight;
  const visible = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0 && r.width > 0 && r.height > 0;
  };
  const label = (el) => {
    const t = (el.innerText || el.textContent || '').trim().replace(/\\s+/g, ' ');
    return (t || el.getAttribute('aria-label') || el.tagName.toLowerCase()).slice(0, 80);
  };
  const overflowRight = [...document.querySelectorAll('body *')]
    .filter((el) => visible(el))
    .filter((el) => el.getBoundingClientRect().right > vw + 2)
    .slice(0, 15)
    .map((el) => ({ tag: el.tagName.toLowerCase(), cls: typeof el.className === 'string' ? el.className.slice(0, 120) : '', right: Math.round(el.getBoundingClientRect().right), label: label(el) }));
  const clippedText = [...document.querySelectorAll('body *')]
    .filter((el) => visible(el) && el.children.length === 0 && !el.closest('.sr-only') && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'auto')
    .slice(0, 15)
    .map((el) => ({ tag: el.tagName.toLowerCase(), cls: typeof el.className === 'string' ? el.className.slice(0, 120) : '', scroll: el.scrollWidth, client: el.clientWidth, label: label(el) }));
  const smallTargets = [...document.querySelectorAll('a,button,input,select,textarea,[role="button"]')]
    .filter((el) => visible(el))
    .map((el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return { tag: el.tagName.toLowerCase(), cls: typeof el.className === 'string' ? el.className.slice(0, 120) : '', w: Math.round(r.width), h: Math.round(r.height), display: s.display, label: label(el) };
    })
    .filter((c) => c.w > 0 && c.h > 0 && (c.w < 24 || c.h < 24))
    .slice(0, 15);
  const unlabeledInputs = [...document.querySelectorAll('input,select,textarea')]
    .filter((el) => visible(el))
    .filter((el) => !(el.labels && el.labels.length) && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.getAttribute('placeholder'))
    .map((el) => ({ tag: el.tagName.toLowerCase(), type: el.getAttribute('type') || '', cls: typeof el.className === 'string' ? el.className.slice(0, 120) : '' }))
    .slice(0, 15);
  const imgMissingAlt = [...document.images]
    .filter((img) => !img.hasAttribute('alt'))
    .map((img) => (img.currentSrc || img.src || '').slice(0, 160))
    .slice(0, 15);
  const headings = [...document.querySelectorAll('h1,h2,h3')]
    .filter(visible)
    .slice(0, 20)
    .map((el) => ({ level: el.tagName, text: label(el) }));
  const errorOverlay = /Application error|Unhandled Runtime Error|Element type is invalid|Internal Server Error/.test(document.body.innerText || '');
  return {
    title: document.title,
    url: location.href,
    viewport: { width: vw, height: vh },
    doc: { scrollWidth: de.scrollWidth, scrollHeight: de.scrollHeight, bodyScrollWidth: document.body.scrollWidth },
    horizontalOverflow: de.scrollWidth > vw + 2 || document.body.scrollWidth > vw + 2,
    overflowRight,
    clippedText,
    smallTargets,
    unlabeledInputs,
    imgMissingAlt,
    h1Count: headings.filter((h) => h.level === 'H1').length,
    headings,
    errorOverlay,
  };
})())`;

const results = [];

for (const [width, height] of viewports) {
  if (VIEWPORT_FILTER && !VIEWPORT_FILTER.has(`${width}x${height}`)) continue;
  json(['set', 'viewport', String(width), String(height), '--json']);
  for (const [name, route] of activeRoutes) {
    if (ROUTE_FILTER && !ROUTE_FILTER.has(name)) continue;
    const slug = `${name}-${width}x${height}`;
    softRun(['console', '--clear']);
    softRun(['errors', '--clear']);
    try {
      json(['open', `${BASE}${route}`, '--json']);
      run(['wait', '--load', 'load', '--timeout', '25000']);
      run(['wait', '400']);
      const metrics = JSON.parse(json(['eval', '-b', Buffer.from(METRICS).toString('base64'), '--json']).result);
      const consoleData = json(['console', '--json']);
      const errorsData = json(['errors', '--json']);
      const consoleErrors = (consoleData.messages || []).filter((m) => m.type === 'error' || m.type === 'warning').map((m) => m.text);
      const pageErrors = (errorsData.errors || errorsData.messages || []).map((e) => e.text || e.message || String(e));
      const screenshot = path.join(OUT, `${slug}.png`);
      json(['screenshot', '--full', screenshot, '--json']);
      let a11y = null;
      if (width === 1440 || width === 390) {
        a11y = json(['a11y', '--json']);
        const ids = (a11y.violations || []).map((v) => v.id);
        // A blank/transitional document produces this telltale quartet. Re-open and rescan once.
        if (ids.includes('document-title') || ids.includes('html-has-lang')) {
          json(['open', `${BASE}${route}`, '--json']);
          run(['wait', '--load', 'load', '--timeout', '25000']);
          run(['wait', '600']);
          a11y = json(['a11y', '--json']);
        }
      }
      results.push({
        slug,
        route,
        viewport: { width, height },
        metrics,
        consoleErrors,
        pageErrors,
        a11y: a11y ? { counts: a11y.counts, violations: (a11y.violations || []).map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodeCount: v.nodeCount })) } : null,
        screenshot: path.relative(process.cwd(), screenshot).replace(/\\/g, '/'),
      });
      console.log(`[cycle ${CYCLE}/${MODE}] ${slug}: overflow=${metrics.horizontalOverflow} h1=${metrics.h1Count} consoleErrors=${consoleErrors.length} pageErrors=${pageErrors.length}`);
    } catch (error) {
      results.push({ slug, route, viewport: { width, height }, failure: String(error && error.message || error) });
      console.log(`[cycle ${CYCLE}/${MODE}] ${slug}: FAILED ${String(error && error.message || error)}`);
    }
  }
}

fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify({ cycle: CYCLE, mode: MODE, routeCount: visitedRoutes.length, base: BASE, generatedAt: new Date().toISOString(), results }, null, 2));
console.log(`Wrote ${path.join(OUT, 'results.json')}`);
