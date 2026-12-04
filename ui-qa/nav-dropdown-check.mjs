import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SESSION = process.env.AGENT_BROWSER_SESSION || 'nav-dropdown-uiux-4dd60e2102e3';
const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = path.resolve('ui-qa', 'nav-dropdown-check');
fs.mkdirSync(OUT, { recursive: true });

function run(args) {
  const result = spawnSync(BIN, ['--session', SESSION, ...args], { encoding: 'utf8', maxBuffer: 24 * 1024 * 1024 });
  if (result.status !== 0) throw new Error(`agent-browser ${args.join(' ')} failed: ${result.error || result.stderr || result.stdout}`);
  return result.stdout;
}

function json(args) {
  const raw = run(args);
  let parsed;
  try { parsed = JSON.parse(raw); } catch { throw new Error(`agent-browser ${args.join(' ')} returned non-JSON: ${raw.slice(0, 300)}`); }
  if (!parsed.success) throw new Error(`agent-browser ${args.join(' ')}: ${raw.slice(0, 300)}`);
  return parsed.data;
}

function evalJs(script) {
  return JSON.parse(json(['eval', '-b', Buffer.from(script).toString('base64'), '--json']).result);
}

json(['set', 'viewport', '1440', '900', '--json']);
json(['open', `${BASE}/`, '--json']);
run(['wait', '--load', 'load', '--timeout', '25000']);
run(['wait', '300']);

const before = evalJs(`JSON.stringify({
  primary: [...document.querySelectorAll('.ds-primary-nav > a.ds-nav-link')].map((a) => ({ href: a.getAttribute('href'), label: a.textContent.trim() })),
  hasGacha: [...document.querySelectorAll('.ds-primary-nav > a.ds-nav-link')].some((a) => a.getAttribute('href') === '/gacha'),
  hasContribute: [...document.querySelectorAll('.ds-primary-nav > a.ds-nav-link')].some((a) => a.getAttribute('href') === '/problems/new'),
})`);

evalJs(`(() => {
  const button = [...document.querySelectorAll('button.ds-nav-link')].find((b) => b.textContent.includes('Giải trí'));
  if (!button) throw new Error('Entertainment button not found');
  button.click();
  return true;
})()`);
run(['wait', '150']);

const dropdown = evalJs(`JSON.stringify((() => {
  const panel = document.querySelector('.ds-mobile-panel');
  const header = document.querySelector('.site-header');
  const rect = panel ? panel.getBoundingClientRect() : null;
  const headerRect = header ? header.getBoundingClientRect() : null;
  return {
    open: [...document.querySelectorAll('button.ds-nav-link')].some((b) => b.textContent.includes('Giải trí') && b.getAttribute('aria-expanded') === 'true'),
    panelTop: rect ? Math.round(rect.top) : 0,
    panelBottom: rect ? Math.round(rect.bottom) : 0,
    headerBottom: headerRect ? Math.round(headerRect.bottom) : 0,
    links: [...document.querySelectorAll('.ds-mobile-panel a')].map((a) => ({ href: a.getAttribute('href'), label: a.textContent.trim().slice(0, 80) })),
  };
})())`);

json(['open', `${BASE}/gacha`, '--json']);
run(['wait', '--load', 'load', '--timeout', '25000']);
run(['wait', '200']);
const gachaPage = evalJs(`JSON.stringify({
  entertainmentActive: [...document.querySelectorAll('button.ds-nav-link')].some((b) => b.textContent.includes('Giải trí') && b.getAttribute('data-active') === 'true'),
})`);

json(['open', `${BASE}/login`, '--json']);
run(['wait', '--load', 'load', '--timeout', '25000']);
run(['wait', '200']);
const duplicateIds = evalJs(`JSON.stringify((() => {
  const counts = new Map();
  for (const el of document.querySelectorAll('[id]')) counts.set(el.id, (counts.get(el.id) || 0) + 1);
  return [...counts.entries()].filter(([, count]) => count > 1).map(([id, count]) => ({ id, count }));
})())`);

const report = {
  generatedAt: new Date().toISOString(),
  before,
  dropdown,
  gachaPage,
  duplicateIds,
  checks: {
    noDuplicateIdsOnLogin: duplicateIds.length === 0,
    gachaActiveOnGachaPage: gachaPage.entertainmentActive,
    gachaRemovedFromPrimary: !before.hasGacha,
    contributeRemovedFromPrimary: !before.hasContribute,
    entertainmentOpened: dropdown.open,
    dropdownNotClipped: dropdown.panelBottom > dropdown.headerBottom + 20,
    gachaInEntertainment: dropdown.links.some((link) => link.href === '/gacha'),
    noContributeInEntertainment: !dropdown.links.some((link) => link.href === '/problems/new'),
  },
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
