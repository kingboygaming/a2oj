import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BIN = process.env.AGENT_BROWSER_BIN || "C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe";
const SESSION = process.env.AGENT_BROWSER_SESSION || "template-layout-check-2f0a9c";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = path.resolve("ui-qa", "template-layout-check");
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [360, 800],
];

function run(args) {
  const result = spawnSync(BIN, ["--session", SESSION, ...args], {
    encoding: "utf8",
    maxBuffer: 24 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error(result.stderr || result.stdout || String(result.error));
  return result.stdout;
}

function json(args) {
  const raw = run(args);
  const parsed = JSON.parse(raw);
  if (!parsed.success) throw new Error(raw.slice(0, 500));
  return parsed.data;
}

function evaluate(js) {
  const raw = json(["eval", "-b", Buffer.from(js).toString("base64"), "--json"]).result;
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}

const CHECK = `JSON.stringify((() => {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const rect = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
  };
  const header = document.querySelector('.site-header > div');
  const headerVisibleChildren = header
    ? [...header.children]
        .filter((el) => getComputedStyle(el).display !== 'none')
        .map((el) => ({ cls: typeof el.className === 'string' ? el.className.slice(0, 80) : el.tagName, ...rect(el) }))
    : [];
  const headerOverlaps = [];
  for (let i = 0; i < headerVisibleChildren.length; i += 1) {
    for (let j = i + 1; j < headerVisibleChildren.length; j += 1) {
      const a = headerVisibleChildren[i];
      const b = headerVisibleChildren[j];
      if (a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom) headerOverlaps.push([a.cls, b.cls]);
    }
  }
  const main = document.querySelector('body > main');
  const page = document.querySelector('.ds-page');
  const bottom = document.querySelector('.ds-bottom-nav');
  const controls = [...document.querySelectorAll('.ds-btn, .ds-input, .ds-select')]
    .filter((el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== 'none' && s.visibility !== 'hidden' && Number(s.opacity) > 0 && r.height > 0;
    })
    .map((el) => ({ cls: typeof el.className === 'string' ? el.className.slice(0, 70) : '', h: Math.round(el.getBoundingClientRect().height) }))
    .filter((c) => c.h < 44);
  const tokens = getComputedStyle(document.documentElement);
  window.scrollTo(0, document.documentElement.scrollHeight);
  const bottomRect = bottom && getComputedStyle(bottom).display !== 'none' ? rect(bottom) : null;
  return {
    viewport: { width: vw, height: vh },
    docScrollWidth: document.documentElement.scrollWidth,
    header: rect(header),
    headerVisibleChildren,
    headerOverlaps,
    main: rect(main),
    page: rect(page),
    contentEdges: {
      mainLeft: rect(main)?.x,
      mainRightInset: vw - (rect(main)?.right || 0),
      pageLeft: rect(page)?.x,
      pageRightInset: vw - (rect(page)?.right || 0),
    },
    bottomNav: bottomRect,
    controlsUnder44: controls.slice(0, 10),
    tokens: {
      accent: tokens.getPropertyValue('--ds-accent').trim(),
      bg: tokens.getPropertyValue('--ds-bg').trim(),
      surface: tokens.getPropertyValue('--ds-surface').trim(),
      headerH: tokens.getPropertyValue('--ds-header-h').trim(),
      radius: tokens.getPropertyValue('--ds-radius').trim(),
      bodyFont: getComputedStyle(document.body).fontFamily,
    },
  };
})())`;

const results = [];
for (const [width, height] of VIEWPORTS) {
  json(["set", "viewport", String(width), String(height), "--json"]);
  json(["open", `${BASE}/problems`, "--json"]);
  run(["wait", "--load", "load", "--timeout", "25000"]);
  run(["wait", "250"]);
  const metrics = evaluate(CHECK);
  const checks = {
    noOverflow: metrics.docScrollWidth <= width + 2,
    noHeaderOverlap: metrics.headerOverlaps.length === 0,
    centeredContent:
      metrics.contentEdges.pageLeft === metrics.contentEdges.pageRightInset &&
      (width <= 1200 || metrics.contentEdges.mainLeft === metrics.contentEdges.mainRightInset),
    bottomNavFixed:
      !metrics.bottomNav ||
      (metrics.bottomNav.y === height - metrics.bottomNav.h && metrics.bottomNav.bottom === height),
    controlsAtLeast44: metrics.controlsUnder44.length === 0,
    templateTokens:
      metrics.tokens.accent === "#3cc8f2" &&
      metrics.tokens.bg === "#0b1220" &&
      metrics.tokens.surface === "#111a2e" &&
      metrics.tokens.headerH === (width <= 680 ? "60px" : "64px") &&
      metrics.tokens.radius === "16px" &&
      metrics.tokens.bodyFont.includes("Inter"),
  };
  const pass = Object.values(checks).every(Boolean);
  results.push({ viewport: `${width}x${height}`, pass, checks, metrics });
  console.log(`[${pass ? "pass" : "fail"}] ${width}x${height}: ${JSON.stringify(checks)}`);
}

const summary = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  session: SESSION,
  totals: { pass: results.filter((r) => r.pass).length, fail: results.filter((r) => !r.pass).length },
  results,
};
fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify(summary, null, 2));
console.log(`Wrote ${path.join(OUT, "results.json")}`);
if (summary.totals.fail) process.exitCode = 1;
