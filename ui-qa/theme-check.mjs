import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const SESSION = process.env.AGENT_BROWSER_SESSION || "theme-check";
const BIN = process.env.AGENT_BROWSER_BIN || "C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe";
const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT = path.resolve("ui-qa", "theme-check");
fs.mkdirSync(OUT, { recursive: true });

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

const themes = ["dark", "light", "lgbt"];
const viewports = [[1440, 900], [390, 844]];
const routes = [["home", "/"], ["problems", "/problems"], ["user-profile", "/users/gv"]];
const results = [];

json(["open", `${BASE}/`, "--json"]);
run(["wait", "--load", "load", "--timeout", "25000"]);

for (const theme of themes) {
  evalJson(`JSON.stringify((() => { localStorage.setItem('a2oj:bg', JSON.stringify({ type: 'default', themeMode: '${theme}', ledEnabled: true })); return true; })())`);
  for (const [width, height] of viewports) {
    json(["set", "viewport", String(width), String(height), "--json"]);
    for (const [name, route] of routes) {
      json(["open", `${BASE}${route}`, "--json"]);
      run(["wait", "--load", "load", "--timeout", "25000"]);
      run(["wait", "300"]);
      const meta = evalJson(`JSON.stringify((() => ({
        theme: document.documentElement.getAttribute('data-theme'),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
        h1: document.querySelectorAll('h1').length,
      }))())`);
      const a11y = json(["a11y", "--json"]);
      const violations = (a11y.violations || []).map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodeCount }));
      results.push({ theme, viewport: `${width}x${height}`, route: name, meta, violations });
      console.log(`${theme} ${width}x${height} ${name}: applied=${meta.theme} overflow=${meta.overflow} h1=${meta.h1} violations=${violations.length}`);
    }
  }
}

fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2));
console.log("Wrote", path.relative(process.cwd(), path.join(OUT, "results.json")));
