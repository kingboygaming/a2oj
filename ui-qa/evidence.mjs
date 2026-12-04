import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SESSION = process.env.AGENT_BROWSER_SESSION || 'ledger-evidence';
const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const ROOT = path.resolve('artifacts', 'a2oj-design-redesign');
const OUT = path.join(ROOT, process.env.EVIDENCE_DIR || 'design-exploration');
fs.mkdirSync(OUT, { recursive: true });

function run(args, input) {
  let last = '';
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const result = spawnSync(BIN, ['--session', SESSION, ...args], {
      encoding: 'utf8',
      input,
      maxBuffer: 24 * 1024 * 1024,
      timeout: 120000,
    });
    if (result.status === 0) return result.stdout;
    last = result.error ? String(result.error) : (result.stderr || result.stdout);
    if (!/Failed to read|connection attempt|ECONN|timed out|daemon|outcome_unknown/i.test(last)) break;
    spawnSync(BIN, ['--session', SESSION, 'close'], { encoding: 'utf8', timeout: 20000 });
    const until = Date.now() + 1500;
    while (Date.now() < until) { /* backoff */ }
  }
  throw new Error(`agent-browser ${args.join(' ')} failed: ${last}`);
}

function json(args, input) {
  const raw = run(args, input);
  const parsed = JSON.parse(raw);
  if (!parsed.success) throw new Error(`agent-browser ${args.join(' ')}: ${raw.slice(0, 400)}`);
  return parsed.data;
}

const local = (value) => Buffer.from(value).toString('base64');
const evalExpr = (expr) => JSON.parse(json(['eval', '-b', local(expr), '--json']).result);

const METRICS = `JSON.stringify((() => {
  const de = document.documentElement;
  const q = (s) => document.querySelector(s);
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }; };
  const style = (el) => el ? getComputedStyle(el) : null;
  const rail = q('.ds-rail');
  const header = q('.site-header');
  const main = q('body > main');
  const activeRail = [...document.querySelectorAll('.ds-rail-link[data-active="true"]')].map((el) => (el.innerText || '').trim().replace(/\\s+/g, ' '));
  const activeTab = [...document.querySelectorAll('.ds-tab[data-active="true"]')].map((el) => (el.innerText || '').trim().replace(/\\s+/g, ' '));
  const drawer = q('#mobile-nav-panel');
  const h1 = q('h1');
  return {
    url: location.href,
    theme: de.getAttribute('data-theme') || 'dark',
    viewport: { w: de.clientWidth, h: de.clientHeight },
    doc: { scrollW: de.scrollWidth, scrollH: de.scrollHeight, bodyScrollW: document.body.scrollWidth },
    overflow: de.scrollWidth > de.clientWidth + 2 || document.body.scrollWidth > de.clientWidth + 2,
    header: rect(header),
    rail: rect(rail),
    railVisible: rail ? style(rail).display !== 'none' : false,
    railScroll: rail ? (() => { const s = q('.ds-rail-scroll'); return s ? { scrollH: s.scrollHeight, clientH: s.clientHeight, scrollable: s.scrollHeight > s.clientHeight } : null; })() : null,
    main: rect(main),
    mainMarginLeft: main ? style(main).marginLeft : null,
    activeRail,
    activeTab,
    drawerVisible: drawer ? style(drawer).display !== 'none' : false,
    bodyFont: style(document.body).fontFamily,
    h1Font: h1 ? style(h1).fontFamily : null,
    h1Size: h1 ? style(h1).fontSize : null,
    h1Text: h1 ? (h1.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 80) : null,
  };
})())`;

const shots = [
  // Themes at desktop
  { name: 'theme-dark-home-1440', route: '/', w: 1440, h: 900, theme: 'dark' },
  { name: 'theme-light-home-1440', route: '/', w: 1440, h: 900, theme: 'light' },
  { name: 'theme-lgbt-home-1440', route: '/', w: 1440, h: 900, theme: 'lgbt' },
  { name: 'theme-light-problems-1440', route: '/problems', w: 1440, h: 900, theme: 'light' },
  { name: 'theme-lgbt-problems-1440', route: '/problems', w: 1440, h: 900, theme: 'lgbt' },

  // Breakpoints
  { name: 'rail-1920-home', route: '/', w: 1920, h: 1080 },
  { name: 'rail-1280-home', route: '/', w: 1280, h: 800 },
  { name: 'breakpoint-1279-home', route: '/', w: 1279, h: 800 },
  { name: 'breakpoint-1150-home', route: '/', w: 1150, h: 800 },
  { name: 'breakpoint-1100-home', route: '/', w: 1100, h: 800 },
  { name: 'mobile-768-home', route: '/', w: 768, h: 1024 },
  { name: 'mobile-430-home', route: '/', w: 430, h: 932 },
  { name: 'mobile-390-home', route: '/', w: 390, h: 844 },
  { name: 'mobile-360-home', route: '/', w: 360, h: 800 },

  // Mobile drawer
  { name: 'mobile-drawer-390-home', route: '/', w: 390, h: 844, action: 'drawer' },
  { name: 'mobile-drawer-360-home', route: '/', w: 360, h: 800, action: 'drawer' },

  // Rail active states and breadcrumbs
  { name: 'rail-active-problems-1440', route: '/problems', w: 1440, h: 900 },
  { name: 'rail-active-problem-detail-1440', route: '/problems/a-cong-b', w: 1440, h: 900 },
  { name: 'rail-active-roadmap-1440', route: '/wiki/roadmap', w: 1440, h: 900 },
  { name: 'rail-active-contest-practice-1440', route: '/contests/practice', w: 1440, h: 900 },
  { name: 'rail-active-contest-leaderboard-1440', route: '/contests/luyen-tap-tuan-1/leaderboard', w: 1440, h: 900 },
  { name: 'rail-active-user-1440', route: '/users/gv', w: 1440, h: 900 },
  { name: 'rail-active-wiki-1440', route: '/wiki', w: 1440, h: 900 },
  { name: 'rail-active-settings-1440', route: '/settings', w: 1440, h: 900 },

  // Page-level implementation evidence
  { name: 'home-1440', route: '/', w: 1440, h: 900 },
  { name: 'problems-1440', route: '/problems', w: 1440, h: 900 },
  { name: 'problem-detail-1440', route: '/problems/a-cong-b', w: 1440, h: 900 },
  { name: 'contest-leaderboard-1440', route: '/contests/luyen-tap-tuan-1/leaderboard', w: 1440, h: 900 },
  { name: 'roadmap-1440', route: '/wiki/roadmap', w: 1440, h: 900 },
  { name: 'market-1440', route: '/market', w: 1440, h: 900 },
  { name: 'profile-390', route: '/profile', w: 390, h: 844 },
  { name: 'problem-detail-390', route: '/problems/a-cong-b', w: 390, h: 844 },
  { name: 'contest-leaderboard-390', route: '/contests/luyen-tap-tuan-1/leaderboard', w: 390, h: 844 },
];

const results = [];
for (const shot of shots) {
  try {
    json(['set', 'viewport', String(shot.w), String(shot.h), '--json']);
    const theme = shot.theme || 'dark';
    {
      json(['open', `${BASE}/`, '--json']);
      run(['wait', '--load', 'load', '--timeout', '30000']);
      json(['eval', '-b', local(`localStorage.setItem('a2oj:bg', JSON.stringify({type:'default',themeMode:'${theme}'})); localStorage.setItem('tinoj-theme','${theme}');`), '--json']);
    }
    json(['open', `${BASE}${shot.route}`, '--json']);
    run(['wait', '--load', 'load', '--timeout', '30000']);
    run(['wait', '450']);
    if (shot.action === 'drawer') {
      const opened = evalExpr(`(() => { const b = document.querySelector('button[aria-controls="mobile-nav-panel"]'); if (!b) return false; b.click(); return true; })()`);
      if (!opened) throw new Error('drawer trigger not found');
      run(['wait', '350']);
    }
    const metrics = evalExpr(METRICS);
    const file = path.join(OUT, `${shot.name}.png`);
    json(['screenshot', '--full', file, '--json']);
    results.push({ ...shot, metrics, screenshot: path.relative(process.cwd(), file).replace(/\\/g, '/') });
    console.log(`[evidence] ${shot.name}: theme=${metrics.theme} overflow=${metrics.overflow} rail=${metrics.railVisible} active=${JSON.stringify(metrics.activeRail)}`);
  } catch (error) {
    results.push({ ...shot, failure: String(error && error.message || error) });
    console.log(`[evidence] ${shot.name}: FAILED ${String(error && error.message || error)}`);
  }
}

// Reset to dark so the development session is left in its default theme.
try {
  json(['open', `${BASE}/`, '--json']);
  run(['wait', '--load', 'load', '--timeout', '30000']);
  json(['eval', '-b', local(`localStorage.setItem('a2oj:bg', JSON.stringify({type:'default',themeMode:'dark'})); localStorage.setItem('tinoj-theme','dark');`), '--json']);
} catch { /* best effort */ }

fs.writeFileSync(path.join(OUT, 'evidence.json'), JSON.stringify({ generatedAt: new Date().toISOString(), base: BASE, results }, null, 2));
console.log(`Wrote ${path.join(OUT, 'evidence.json')}`);
