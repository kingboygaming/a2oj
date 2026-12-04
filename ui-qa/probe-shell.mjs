import { spawnSync } from 'node:child_process';

const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const SESSION = process.env.AGENT_BROWSER_SESSION || 'restoration-probe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';

function run(args) {
  const result = spawnSync(BIN, ['--session', SESSION, ...args], {
    encoding: 'utf8',
    maxBuffer: 24 * 1024 * 1024,
    timeout: 120000,
  });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  return result.stdout;
}

function json(args, input) {
  const raw = run(args, input);
  const parsed = JSON.parse(raw);
  if (!parsed.success) throw new Error(raw.slice(0, 400));
  return parsed.data;
}

const EXPR = `JSON.stringify((() => {
  const pick = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return {
      sel,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      display: s.display,
      position: s.position,
      font: s.fontFamily.slice(0, 80),
      fontSize: s.fontSize,
      radius: s.borderRadius,
      bg: s.backgroundColor,
      color: s.color,
      border: s.borderColor,
      marginLeft: s.marginLeft,
      paddingLeft: s.paddingLeft,
    };
  };
  const navLinks = [...document.querySelectorAll('.ds-nav-link')].filter((el) => getComputedStyle(el).display !== 'none').map((el) => ({
    text: (el.innerText || '').trim().replace(/\\s+/g, ' '),
    w: Math.round(el.getBoundingClientRect().width),
    h: Math.round(el.getBoundingClientRect().height),
    active: el.getAttribute('data-active'),
  }));
  return {
    viewport: { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight },
    doc: { scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight },
    bodyFont: getComputedStyle(document.body).fontFamily.slice(0, 90),
    bodyFontSize: getComputedStyle(document.body).fontSize,
    shell: [
      pick('.site-header'),
      pick('.site-header > div'),
      pick('.masthead-wire'),
      pick('.masthead-main'),
      pick('.ds-brand'),
      pick('.ds-primary-nav'),
      pick('.ds-header-actions'),
      pick('body > main'),
      pick('body > footer'),
      pick('.ds-rail'),
      pick('.ds-context'),
      pick('.ds-figures'),
      pick('.ds-figure'),
      pick('.ds-ledger'),
      pick('.ds-bottom-nav'),
    ],
    navLinks,
    h1: pick('h1'),
    h2: pick('h2'),
    panel: pick('.ds-panel'),
  };
})())`;

const [width, height] = (process.argv[2] || '1440x900').split('x').map(Number);
const route = process.argv[3] || '/';
json(['set', 'viewport', String(width), String(height), '--json']);
json(['open', `${BASE}${route}`, '--json']);
run(['wait', '--load', 'load', '--timeout', '25000']);
run(['wait', '500']);
const data = JSON.parse(json(['eval', '-b', Buffer.from(EXPR).toString('base64'), '--json']).result);
console.log(JSON.stringify(data, null, 2));
