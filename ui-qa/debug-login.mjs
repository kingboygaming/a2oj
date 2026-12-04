import { spawnSync } from "node:child_process";

const BIN = "C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe";
const SESSION = `task4-login-debug-${process.argv[2] || "1440"}`;

function run(args) {
  const r = spawnSync(BIN, ["--session", SESSION, ...args], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  return r.stdout;
}
function json(args) {
  const raw = run(args);
  const p = JSON.parse(raw);
  if (!p.success) throw new Error(raw);
  return p.data;
}

const width = process.argv[2] || "1440";
const height = process.argv[3] || "900";
json(["set", "viewport", width, height, "--json"]);
json(["open", "http://localhost:3000/login", "--json"]);
run(["wait", "--load", "load", "--timeout", "25000"]);
const loginExpr = `(async () => {
  const r = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'gv', password: 'teacher123' }),
  });
  return r.status;
})()`;
const loginEncoded = Buffer.from(loginExpr).toString("base64");
const loginOut = json(["eval", "-b", loginEncoded, "--json"]);
console.log("login status:", loginOut.result);
json(["open", "http://localhost:3000/", "--json"]);
run(["wait", "--load", "load", "--timeout", "25000"]);
run(["wait", "500"]);

const expr = `JSON.stringify((() => {
  const de = document.documentElement;
  const progressWrap = document.querySelector('.ds-hero-progress');
  const progress = document.querySelector('.ds-progress');
  const bar = document.querySelector('.ds-progress-bar');
  const hero = document.querySelector('.ds-hero');
  const contest = document.querySelector('a[href^="/contests/"]');
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), text: (el.innerText||'').trim().slice(0,120) }; };
  return {
    loggedIn: !!document.querySelector('a[href="/profile"]'),
    hero: box(hero),
    progressWrap: box(progressWrap),
    progress: box(progress),
    barWidth: bar ? getComputedStyle(bar).width : null,
    progressAria: progress ? { role: progress.getAttribute('role'), now: progress.getAttribute('aria-valuenow'), max: progress.getAttribute('aria-valuemax'), label: progress.getAttribute('aria-label') } : null,
    viewport: { w: de.clientWidth, h: de.clientHeight },
    contestLink: box(contest),
    clipped: [...document.querySelectorAll('body *')].filter(el => el.children.length === 0 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'auto').slice(0,10).map(el => ({ tag: el.tagName, cls: typeof el.className === 'string' ? el.className.slice(0,100) : '', scroll: el.scrollWidth, client: el.clientWidth, text: (el.innerText||'').trim().slice(0,60) })),
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
  };
})())`;
const encoded = Buffer.from(expr).toString("base64");
const out = json(["eval", "-b", encoded, "--json"]);
console.log(JSON.stringify(JSON.parse(out.result), null, 2));
