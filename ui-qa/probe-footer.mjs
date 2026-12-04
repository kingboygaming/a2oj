import { spawnSync } from 'node:child_process';

const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const SESSION = process.env.AGENT_BROWSER_SESSION || 'restoration-footer';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const [width, height] = (process.argv[2] || '1440x900').split('x').map(Number);
const route = process.argv[3] || '/';

function run(args) {
  const result = spawnSync(BIN, ['--session', SESSION, ...args], {
    encoding: 'utf8',
    maxBuffer: 24 * 1024 * 1024,
    timeout: 120000,
  });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout);
  return result.stdout;
}

function json(args) {
  const raw = run(args);
  const parsed = JSON.parse(raw);
  if (!parsed.success) throw new Error(raw.slice(0, 400));
  return parsed.data;
}

const EXPR = `JSON.stringify((() => {
  const rect = (el) => el ? { x: Math.round(el.getBoundingClientRect().x), y: Math.round(el.getBoundingClientRect().y), w: Math.round(el.getBoundingClientRect().width), h: Math.round(el.getBoundingClientRect().height) } : null;
  const footer = document.querySelector('body > footer');
  const groups = [...document.querySelectorAll('.a2-footer-group')].map((el) => ({ label: el.querySelector('h2')?.innerText || '', rect: rect(el), links: el.querySelectorAll('a').length }));
  const sections = [...document.querySelectorAll('.a2-home > *')].map((el) => ({ cls: el.className.slice(0, 60), rect: rect(el) }));
  return {
    viewport: { w: document.documentElement.clientWidth, h: document.documentElement.clientHeight },
    doc: { scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight },
    footer: rect(footer),
    footerCols: footer ? getComputedStyle(footer.firstElementChild || footer).gridTemplateColumns : null,
    groups,
    main: rect(document.querySelector('body > main')),
    home: rect(document.querySelector('.a2-home')),
    sections,
  };
})())`;

json(['set', 'viewport', String(width), String(height), '--json']);
json(['open', `${BASE}${route}`, '--json']);
run(['wait', '--load', 'load', '--timeout', '25000']);
run(['wait', '500']);
const data = json(['eval', '-b', Buffer.from(EXPR).toString('base64'), '--json']);
const payload = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
console.log(JSON.stringify(payload, null, 2));
