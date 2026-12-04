import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SESSION = process.env.AGENT_BROWSER_SESSION || 'full-uiux-4dd60e2102e3';
const BIN = process.env.AGENT_BROWSER_BIN || 'C:/Users/ASUS/AppData/Roaming/npm/node_modules/agent-browser/bin/agent-browser-win32-x64.exe';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const OUT = path.resolve('ui-qa', 'motion-check');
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

const METRICS = `JSON.stringify((() => {
  const style = (selector) => {
    const el = document.querySelector(selector);
    if (!el) return null;
    const s = getComputedStyle(el);
    return {
      animationName: s.animationName,
      animationDuration: s.animationDuration,
      transitionProperty: s.transitionProperty,
      transitionDuration: s.transitionDuration,
      position: s.position,
      zIndex: s.zIndex,
    };
  };
  const forbidden = new Set([
    'width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'marginTop',
    'marginBottom', 'marginLeft', 'marginRight', 'padding', 'paddingTop',
    'paddingBottom', 'paddingLeft', 'paddingRight', 'maxHeight', 'minHeight',
    'boxShadow', 'backgroundPosition', 'borderWidth', 'gridTemplateRows',
  ]);
  const animatedProps = [...new Set(document.getAnimations().flatMap((a) => {
    const frames = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : [];
    return frames.flatMap((frame) => Object.keys(frame));
  }))];
  const secs = (value) => {
    const n = Number.parseFloat(value || '0');
    return Number.isFinite(n) ? n : 0;
  };
  const transitionAll = [...document.querySelectorAll('body *')]
    .map((el) => ({
      tag: el.tagName.toLowerCase(),
      cls: typeof el.className === 'string' ? el.className.slice(0, 100) : '',
      property: getComputedStyle(el).transitionProperty,
      duration: secs(getComputedStyle(el).transitionDuration),
    }))
    .filter(({ property }) => /(^|,)\s*all\s*(,|$)/.test(property));
  return {
    url: location.href,
    media: {
      reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    },
    header: style('.site-header'),
    route: style('.route-transition'),
    button: style('.ds-btn'),
    navLink: style('.ds-nav-link'),
    primaryNav: style('.ds-primary-nav'),
    animatedProps,
    forbiddenAnimatedProps: animatedProps.filter((p) => forbidden.has(p)),
    transitionAllCount: transitionAll.length,
    activeTransitionAllCount: transitionAll.filter(({ duration }) => duration > 0).length,
    activeTransitionAllSamples: transitionAll.filter(({ duration }) => duration > 0).slice(0, 10),
    maxTransitionDuration: Math.max(0, ...[...document.querySelectorAll('body *')]
      .map((el) => secs(getComputedStyle(el).transitionDuration))),
  };
})())`;

function collect() {
  json(['open', `${BASE}/`, '--json']);
  run(['wait', '--load', 'load', '--timeout', '25000']);
  run(['wait', '300']);
  return JSON.parse(json(['eval', '-b', Buffer.from(METRICS).toString('base64'), '--json']).result);
}

json(['set', 'viewport', '1440', '900', '--json']);
json(['set', 'media', 'light', '--json']);
const normal = collect();

json(['set', 'media', 'light', 'reduced-motion', '--json']);
const reduced = collect();
json(['set', 'media', 'light', '--json']);

const report = { generatedAt: new Date().toISOString(), normal, reduced };
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  normal: {
    header: normal.header,
    route: normal.route,
    forbiddenAnimatedProps: normal.forbiddenAnimatedProps,
    transitionAllCount: normal.transitionAllCount,
    activeTransitionAllCount: normal.activeTransitionAllCount,
    activeTransitionAllSamples: normal.activeTransitionAllSamples,
  },
  reduced: {
    media: reduced.media,
    routeDuration: reduced.route && reduced.route.animationDuration,
    buttonDuration: reduced.button && reduced.button.transitionDuration,
    maxTransitionDuration: reduced.maxTransitionDuration,
  },
}, null, 2));
console.log(`Wrote ${path.join(OUT, 'results.json')}`);
