import { spawnSync } from "node:child_process";

const BIN = "C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe";
const SESSION = "task5-filter-check";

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
function evalJson(expr) {
  const encoded = Buffer.from(expr).toString("base64");
  const out = json(["eval", "-b", encoded, "--json"]);
  return JSON.parse(out.result);
}

json(["set", "viewport", "1440", "900", "--json"]);
json(["open", "http://localhost:3000/problems?difficulty=EASY&q=a", "--json"]);
run(["wait", "--load", "load", "--timeout", "25000"]);
run(["wait", "400"]);

const chips = evalJson(`JSON.stringify((() => {
  const bar = [...document.querySelectorAll('section')].find((s) => s.textContent?.includes('Đang lọc'));
  const links = bar ? [...bar.querySelectorAll('a')].map((a) => ({ text: (a.innerText||'').trim(), href: a.getAttribute('href'), w: Math.round(a.getBoundingClientRect().width) })) : [];
  const h1 = document.querySelector('h1');
  return {
    eyebrow: document.querySelector('.ds-eyebrow')?.textContent?.trim(),
    h1: h1?.textContent?.trim(),
    chips: links,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
  };
})())`);
console.log("FILTERS", JSON.stringify(chips, null, 2));

json(["open", "http://localhost:3000/problems/a-cong-b", "--json"]);
run(["wait", "--load", "load", "--timeout", "25000"]);
run(["wait", "400"]);

const detail = evalJson(`JSON.stringify((() => {
  const md = document.querySelector('.problem-statement .problem-md');
  const h1 = document.querySelector('h1');
  const sampleHeadings = [...document.querySelectorAll('h2, .ds-badge')].map((e) => (e.textContent||'').trim()).filter((t) => /Ví dụ|Sample|Input|Output/.test(t)).slice(0, 8);
  return {
    h1: h1?.textContent?.trim(),
    statementWidth: md ? Math.round(md.getBoundingClientRect().width) : null,
    measure: md ? getComputedStyle(md).maxWidth : null,
    sampleHeadings,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
  };
})())`);
console.log("DETAIL", JSON.stringify(detail, null, 2));
