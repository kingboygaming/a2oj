import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SESSION = process.env.AGENT_BROWSER_SESSION || 'full-uiux-4dd60e2102e3';
const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = path.resolve('ui-qa', 'nav-overflow-check');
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

const METRICS = `JSON.stringify((() => {
  const nav = document.querySelector('.ds-primary-nav');
  const links = [...document.querySelectorAll('.ds-nav-link')];
  const rects = links.map((el) => {
    const r = el.getBoundingClientRect();
    const span = el.querySelector('span');
    return {
      label: span ? span.textContent.trim() : el.textContent.trim(),
      left: Math.round(r.left),
      right: Math.round(r.right),
      width: Math.round(r.width),
      textScroll: span ? span.scrollWidth : 0,
      textClient: span ? span.clientWidth : 0,
    };
  });
  const overlaps = rects.slice(1).flatMap((cur, i) => {
    const prev = rects[i];
    return cur.left < prev.right - 1 ? [{ a: prev.label, b: cur.label, overlap: prev.right - cur.left }] : [];
  });
  const clippedText = rects.filter((r) => r.textScroll > r.textClient + 1);
  const navRect = nav ? nav.getBoundingClientRect() : null;
  const headerRect = document.querySelector('.site-header > div')?.getBoundingClientRect() || null;
  return {
    navVisible: nav ? getComputedStyle(nav).display !== 'none' : false,
    navClientWidth: nav ? nav.clientWidth : 0,
    navScrollWidth: nav ? nav.scrollWidth : 0,
    navRight: navRect ? Math.round(navRect.right) : 0,
    headerRight: headerRect ? Math.round(headerRect.right) : 0,
    links: rects,
    overlaps,
    clippedText,
  };
})())`;

const viewports = [[1920, 1080], [1440, 900], [1280, 800], [1101, 800], [1100, 800], [768, 1024], [390, 844]];
const results = [];
for (const [width, height] of viewports) {
  json(['set', 'viewport', String(width), String(height), '--json']);
  json(['open', `${BASE}/`, '--json']);
  run(['wait', '--load', 'load', '--timeout', '25000']);
  run(['wait', '300']);
  const metrics = JSON.parse(json(['eval', '-b', Buffer.from(METRICS).toString('base64'), '--json']).result);
  results.push({ viewport: `${width}x${height}`, ...metrics });
  console.log(`${width}x${height}: navVisible=${metrics.navVisible} scroll=${metrics.navScrollWidth}/${metrics.navClientWidth} overlaps=${metrics.overlaps.length} clipped=${metrics.clippedText.length}`);
}

const report = { generatedAt: new Date().toISOString(), results };
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));
console.log(`Wrote ${path.join(OUT, 'results.json')}`);
