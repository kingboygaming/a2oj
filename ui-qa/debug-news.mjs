import { spawnSync } from "node:child_process";

const BIN = "C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe";
const SESSION = `task4-debug-${process.argv[2] || "1440"}`;

function run(args, input) {
  const r = spawnSync(BIN, ["--session", SESSION, ...args], { encoding: "utf8", input, maxBuffer: 8 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  return r.stdout;
}
function json(args, input) {
  const raw = run(args, input);
  const p = JSON.parse(raw);
  if (!p.success) throw new Error(raw);
  return p.data;
}

const width = process.argv[2] || "1440";
const height = process.argv[3] || "900";
json(["set", "viewport", width, height, "--json"]);
json(["open", "http://localhost:3000/", "--json"]);
run(["wait", "--load", "load", "--timeout", "25000"]);
run(["wait", "300"]);

const expr = `JSON.stringify((() => {
  const rows = [...document.querySelectorAll('details.group > summary')];
  return rows.map((s) => {
    const outer = s.querySelector(':scope > span');
    const inner = outer ? outer.querySelector(':scope > span.truncate') : null;
    const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { w: Math.round(r.width), x: Math.round(r.x), scroll: el.scrollWidth, client: el.clientWidth, display: getComputedStyle(el).display, flex: getComputedStyle(el).flex, minW: getComputedStyle(el).minWidth }; };
    return { text: (s.innerText || '').trim().slice(0, 40), summary: box(s), outer: box(outer), inner: box(inner), children: [...s.children].map(c => ({ tag: c.tagName, cls: typeof c.className === 'string' ? c.className.slice(0, 50) : '', w: Math.round(c.getBoundingClientRect().width), flex: getComputedStyle(c).flex })) };
  });
})())`;

const encoded = Buffer.from(expr).toString("base64");
const out = json(["eval", "-b", encoded, "--json"]);
console.log(JSON.stringify(JSON.parse(out.result), null, 2));
