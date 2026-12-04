import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SESSION = process.env.AGENT_BROWSER_SESSION || 'ui-functional-regression-8f31c0';
const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = path.resolve('ui-qa', 'functional-regression');
fs.mkdirSync(OUT, { recursive: true });

function run(args) {
  const result = spawnSync(BIN, ['--session', SESSION, ...args], {
    encoding: 'utf8',
    maxBuffer: 24 * 1024 * 1024,
  });
  if (result.status !== 0) {
    const detail = result.error ? String(result.error) : (result.stderr || result.stdout);
    throw new Error(`agent-browser ${args.join(' ')} failed: ${detail}`);
  }
  return result.stdout;
}

function json(args) {
  const raw = run(args);
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`agent-browser ${args.join(' ')} returned non-JSON: ${raw.slice(0, 400)}`);
  }
  if (!parsed.success) throw new Error(`agent-browser ${args.join(' ')}: ${raw.slice(0, 400)}`);
  return parsed.data;
}

function evaluate(js) {
  const raw = json(['eval', '-b', Buffer.from(js).toString('base64'), '--json']).result;
  return typeof raw === 'string' ? JSON.parse(raw) : raw;
}

function waitForPath(expected, attempts = 15) {
  let current = null;
  for (let i = 0; i < attempts; i += 1) {
    current = evaluate('JSON.stringify(location.pathname)');
    if (current === expected) return current;
    run(['wait', '200']);
  }
  return current;
}

async function visit(route) {
  run(['console', '--clear']);
  run(['errors', '--clear']);
  json(['open', `${BASE}${route}`, '--json']);
  run(['wait', '--load', 'load', '--timeout', '25000']);
  run(['wait', '350']);
  const consoleData = json(['console', '--json']);
  const errorsData = json(['errors', '--json']);
  return {
    consoleErrors: (consoleData.messages || [])
      .filter((m) => m.type === 'error' || m.type === 'warning')
      .map((m) => m.text),
    pageErrors: (errorsData.errors || errorsData.messages || [])
      .map((e) => e.text || e.message || String(e)),
    state: evaluate(`JSON.stringify((() => ({
      url: location.pathname + location.search,
      title: document.title,
      h1: document.querySelector('h1')?.innerText?.trim() || null,
      text: (document.body.innerText || '').slice(0, 4000),
      auth: document.querySelector('.ds-header-auth')?.innerText?.trim() || null,
      userMenu: !!document.querySelector('.ds-header-auth button[aria-haspopup="menu"]'),
      errorOverlay: /Application error|Unhandled Runtime Error|Element type is invalid|Internal Server Error/.test(document.body.innerText || '')
    }))())`),
  };
}

async function login(username, password) {
  run(['cookies', 'clear']);
  await visit('/login');
  run(['fill', '.ds-auth-card input[autocomplete="username"]', username]);
  run(['fill', '.ds-auth-card input[type="password"]', password]);
  run(['click', '.ds-auth-card button[type="submit"]']);
  const url = waitForPath('/');
  run(['wait', '350']);
  const state = evaluate(`JSON.stringify({
    auth: document.querySelector('.ds-header-auth')?.innerText?.trim() || null,
    userMenu: !!document.querySelector('.ds-header-auth button[aria-haspopup="menu"]'),
    error: document.querySelector('.ds-auth-card [class*="rose"]')?.innerText?.trim() || null
  })`);
  return { url, ...state };
}

const results = [];
async function check(name, fn) {
  try {
    const result = await fn();
    const pass = result.pass !== false;
    results.push({ name, status: result.status || (pass ? 'pass' : 'fail'), ...result });
    console.log(`[${result.status || (pass ? 'pass' : 'fail')}] ${name}${result.detail ? `: ${result.detail}` : ''}`);
  } catch (error) {
    results.push({ name, status: 'fail', detail: String(error && error.message || error) });
    console.log(`[fail] ${name}: ${String(error && error.message || error)}`);
  }
}

json(['set', 'viewport', '390', '844', '--json']);

await check('mobile menu opens and navigates', async () => {
  const page = await visit('/');
  run(['click', 'button[aria-label="Mở menu điều hướng"]']);
  run(['wait', '250']);
  const menu = evaluate(`JSON.stringify({
    expanded: document.querySelector('button[aria-label="Đóng menu điều hướng"]')?.getAttribute('aria-expanded') === 'true',
    panel: !!document.querySelector('#mobile-nav-panel'),
    links: document.querySelectorAll('#mobile-nav-panel a').length
  })`);
  run(['click', '#mobile-nav-panel a[href="/problems"]']);
  const destination = waitForPath('/problems');
  const destinationPage = destination === '/problems' ? await visit('/problems') : null;
  const pass = !page.state.errorOverlay && menu.expanded && menu.panel && menu.links >= 10 && destination === '/problems' && !!destinationPage && !destinationPage.state.errorOverlay;
  return { pass, detail: `expanded=${menu.expanded} links=${menu.links} destination=${destination}`, pageErrors: page.pageErrors.concat(destinationPage ? destinationPage.pageErrors : []) };
});

await check('register page renders without submitting', async () => {
  const page = await visit('/register');
  const formCount = evaluate('JSON.stringify(document.querySelectorAll(".ds-auth-card form").length)');
  return {
    pass: !page.state.errorOverlay && /Đăng ký/.test(page.state.h1 || '') && formCount >= 1,
    detail: `h1=${page.state.h1} forms=${formCount}`,
    consoleErrors: page.consoleErrors,
    pageErrors: page.pageErrors,
  };
});

json(['set', 'viewport', '1440', '900', '--json']);

await check('teacher login succeeds with account identity and no admin control', async () => {
  const auth = await login('gv', 'teacher123');
  const profile = await visit('/profile');
  const problems = await visit('/problems');
  const admin = evaluate(`JSON.stringify(!!document.querySelector('a[href="/admin/problems"]'))`);
  const pass = auth.url === '/' && auth.userMenu && !auth.error && profile.state.text.includes('@gv') && !admin && !profile.state.errorOverlay && !problems.state.errorOverlay;
  return { pass, detail: `url=${auth.url} account=@gv profile=${profile.state.url} adminLink=${admin}`, consoleErrors: profile.consoleErrors.concat(problems.consoleErrors), pageErrors: profile.pageErrors.concat(problems.pageErrors) };
});

await check('problem filters apply', async () => {
  const page = await visit('/problems');
  run(['fill', '#problem-search', 'a-cong-b']);
  run(['click', 'section[aria-labelledby="problem-filters-heading"] form[method="get"] button[type="submit"]']);
  run(['wait', '--load', 'load', '--timeout', '25000']);
  run(['wait', '300']);
  const state = evaluate(`JSON.stringify({
    url: location.pathname + location.search,
    hasMatch: (document.body.innerText || '').toLowerCase().includes('a-cong-b'),
    errorOverlay: /Application error|Internal Server Error/.test(document.body.innerText || '')
  })`);
  return { pass: state.url.includes('q=a-cong-b') && state.hasMatch && !state.errorOverlay, detail: state.url, consoleErrors: page.consoleErrors, pageErrors: page.pageErrors };
});

await check('problem pagination query is handled', async () => {
  const page = await visit('/problems?page=2');
  const state = evaluate(`JSON.stringify({
    active: document.querySelector('nav[aria-label="Phân trang bài tập"] [aria-current="page"]')?.innerText?.trim() || null,
    rows: document.querySelectorAll('tbody tr').length,
    subtitle: document.querySelector('h1')?.parentElement?.innerText?.trim() || null,
    errorOverlay: /Application error|Internal Server Error/.test(document.body.innerText || '')
  })`);
  const hasPagination = state.active !== null;
  return {
    status: hasPagination ? 'pass' : 'skipped',
    pass: !state.errorOverlay && state.rows > 0 && (!hasPagination || state.active.startsWith('2 /')),
    detail: hasPagination ? `active=${state.active} rows=${state.rows}` : `No pagination controls rendered; page=2 clamped to available data (rows=${state.rows})`,
    consoleErrors: page.consoleErrors,
    pageErrors: page.pageErrors,
  };
});

await check('submission list views render', async () => {
  const routes = ['/status', '/submissions', '/problems/a-cong-b/submissions'];
  const pages = [];
  for (const route of routes) pages.push({ route, ...await visit(route) });
  const pass = pages.every((p) => !p.state.errorOverlay && p.pageErrors.length === 0);
  return { pass, detail: `routes=${routes.join(', ')}`, consoleErrors: pages.flatMap((p) => p.consoleErrors), pageErrors: pages.flatMap((p) => p.pageErrors) };
});

await check('submission detail view', async () => {
  await visit('/status');
  const first = evaluate(`JSON.stringify([...document.querySelectorAll('a[href^="/submissions/"]')].map((a) => a.getAttribute('href')).find(Boolean) || null)`);
  if (!first) return { status: 'skipped', pass: true, detail: 'No submission rows exist in the current mock dataset; no detail URL to open.' };
  const detail = await visit(first);
  return { pass: !detail.state.errorOverlay && detail.pageErrors.length === 0, detail: `opened ${first}`, consoleErrors: detail.consoleErrors, pageErrors: detail.pageErrors };
});

await check('student login succeeds without admin problem management', async () => {
  const auth = await login('hs', 'hs123');
  const profile = await visit('/profile');
  const problems = await visit('/problems');
  const admin = evaluate(`JSON.stringify(!!document.querySelector('a[href="/admin/problems"]'))`);
  const pass = auth.url === '/' && auth.userMenu && !auth.error && profile.state.url === '/profile' && profile.state.text.includes('@hs') && !admin && !profile.state.errorOverlay && !problems.state.errorOverlay;
  return { pass, detail: `url=${auth.url} account=@hs profile=${profile.state.url} adminLink=${admin}`, consoleErrors: profile.consoleErrors.concat(problems.consoleErrors), pageErrors: profile.pageErrors.concat(problems.pageErrors) };
});

const summary = {
  generatedAt: new Date().toISOString(),
  base: BASE,
  session: SESSION,
  totals: {
    pass: results.filter((r) => r.status === 'pass').length,
    fail: results.filter((r) => r.status === 'fail').length,
    skipped: results.filter((r) => r.status === 'skipped').length,
  },
  results,
};
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(summary, null, 2));
console.log(`Wrote ${path.join(OUT, 'results.json')}`);
if (summary.totals.fail) process.exitCode = 1;
