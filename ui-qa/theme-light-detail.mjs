import { spawnSync } from "node:child_process";

const SESSION = "theme-light-detail";
const BIN = "C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe";
const BASE = "http://localhost:3000";

function run(args) {
  const r = spawnSync(BIN, ["--session", SESSION, ...args], { encoding: "utf8", maxBuffer: 24 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
  return r.stdout;
}
function json(args) {
  const raw = run(args);
  const p = JSON.parse(raw);
  if (!p.success) throw new Error(raw.slice(0, 400));
  return p.data;
}
function evalJson(expr) {
  return JSON.parse(json(["eval", "-b", Buffer.from(expr).toString("base64"), "--json"]).result);
}

json(["set", "viewport", "1440", "900", "--json"]);
json(["open", `${BASE}/`, "--json"]);
run(["wait", "--load", "load", "--timeout", "25000"]);
evalJson(`JSON.stringify((() => { localStorage.setItem('a2oj:bg', JSON.stringify({ type: 'default', themeMode: 'light', ledEnabled: true })); return true; })())`);

for (const [name, route] of [["problems", "/problems"], ["user-profile", "/users/gv"], ["home", "/"]]) {
  json(["open", `${BASE}${route}`, "--json"]);
  run(["wait", "--load", "load", "--timeout", "25000"]);
  run(["wait", "300"]);
  const a11y = json(["a11y", "--json"]);
  console.log("=====", name);
  for (const v of a11y.violations || []) {
    console.log("VIOLATION", v.id, v.impact, "nodes", v.nodeCount);
    for (const n of v.nodes || []) {
      console.log("  target:", JSON.stringify(n.target));
      console.log("  html:", String(n.html || "").slice(0, 240));
      console.log("  summary:", String(n.failureSummary || "").slice(0, 260));
    }
  }
}
