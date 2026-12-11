// measure-page.mjs: measure a rendered page or screen for the design-director rubric.
// Playwright is resolved from the working directory, so run it from a folder whose node_modules holds playwright
// (your frontend app), or set NODE_PATH to such a node_modules folder:
//   node <repo>/.claude/skills/design-director/scripts/measure-page.mjs <url> [options]
//   node <repo>/.claude/skills/design-director/scripts/measure-page.mjs --states <manifest.json> [options]
// Options:
//   --mode page|screen     page (default) scrolls and scores every viewport; screen scores one viewport
//   --width N --height N   viewport, default 1280 by 900 (ignored with --device)
//   --device NAME          a Playwright device, e.g. "iPhone 13", "iPhone SE", "Pixel 7", "Pixel 7 landscape"
//   --browser NAME         chromium, webkit or firefox; default the device's own engine (WebKit for an iPhone), else chromium
//   --touch                a touch, mobile context at --width and --height (for widths no device covers)
//   --selector CSS         measure only inside this element (a dialog, a card); default main, else body
//   --scroll-to N          screen mode: scroll the window to N px before measuring, or the --scroll-within element
//   --scroll-within CSS    screen mode: the scrolling element --scroll-to moves (a table container, a sheet)
//   --states FILE          a JSON manifest of states to capture, one run each (see the skill, "State capture")
//   --hide CSS             comma-separated selectors hidden before capture; default nextjs-portal (the dev badge)
//   --wait-until EVENT     load (default) or domcontentloaded, for a site whose load event never fires (a hung third-party request)
//   --wait-for CSS         wait for this selector before measuring (the app-ready condition); --selector is waited for too
//   --settle MS            extra wait after fonts load, default 1000
//   --max-reveal-steps N   page mode: half-viewport scroll steps before an unfinished reveal is refused, default 160
//   --storage-state FILE   a Playwright storage state for a signed-in session; keep it outside every repo
//   --motion reduce|no-preference   default reduce, so animation does not move the capture
//   --out DIR              default a new folder under the OS temp dir, never inside the repo being judged
// Writes <out>/metrics.json and one screenshot per viewport (per state with --states), and prints a summary of counts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { LAYOUT_SHIFT_INIT, applyScroll, captureWindows, decodeVisibleImages, prepare, revealAll, shoot } from './lib/capture.mjs';
import { collectContrast, installBackdrop, installContrastHelpers, resolveContrast } from './lib/contrast.mjs';
import * as collect from './lib/page-collectors.mjs';
import { evidenceCounts, heroHeadline, summarizeActions, summarizeText } from './lib/summarize.mjs';

const require = createRequire(join(process.cwd(), 'noop.js'));
const CONTRAST_SAMPLE_LIMIT = 300;
const NUMERIC_FLAGS = new Set(['width', 'height', 'settle', 'scrollTo', 'maxRevealSteps']);
const BOOLEAN_FLAGS = new Set(['touch']);
const ENGINES = ['chromium', 'webkit', 'firefox'];
const STATE_NAME = /^[a-z0-9][a-z0-9-]*$/;
const DEFAULTS = { mode: 'page', width: 1280, height: 900, hide: 'nextjs-portal', motion: 'reduce', settle: 1000 };

function parseArgs(argv) {
  const positional = argv[0] && !argv[0].startsWith('--');
  const args = { ...DEFAULTS, url: positional ? argv[0] : undefined, out: join(tmpdir(), `design-measure-${Date.now()}`) };
  for (let i = positional ? 1 : 0; i < argv.length; i += 1) {
    const key = argv[i].replace(/^--/, '').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    if (BOOLEAN_FLAGS.has(key)) { args[key] = true; continue; }
    i += 1;
    args[key] = NUMERIC_FLAGS.has(key) ? Number(argv[i]) : argv[i];
  }
  if ((!args.url && !args.states) || !['page', 'screen'].includes(args.mode)) throw new Error('usage: measure-page.mjs <url> | --states <file> [options]; see the header');
  if (args.waitUntil && !['load', 'domcontentloaded'].includes(args.waitUntil)) throw new Error('--wait-until must be load or domcontentloaded');
  if (args.browser && !ENGINES.includes(args.browser)) throw new Error(`--browser must be one of ${ENGINES.join(', ')}`);
  return args;
}

function engineOf(args, devices) {
  return args.browser || (args.device ? devices[args.device]?.defaultBrowserType : null) || 'chromium';
}

function contextOptions(args, devices, engine) {
  const base = args.device ? devices[args.device] : { viewport: { width: args.width, height: args.height } };
  if (!base) throw new Error(`unknown device "${args.device}"; see Object.keys(require('playwright').devices)`);
  const touch = args.touch ? { hasTouch: true, ...(engine === 'chromium' ? { isMobile: true } : {}) } : {};
  return { ...base, ...touch, reducedMotion: args.motion, ...(args.storageState ? { storageState: args.storageState } : {}) };
}

function overflowOf(selector) {
  const documentOverflow = document.documentElement.scrollWidth > innerWidth;
  if (!selector) return { horizontalOverflow: documentOverflow, documentOverflow };
  const el = document.querySelector(selector);
  const r = el.getBoundingClientRect();
  return { horizontalOverflow: el.scrollWidth > el.clientWidth + 1 || r.left < -1 || r.right > innerWidth + 1, documentOverflow };
}

async function collectAll(page, args, windows) {
  await page.evaluate(collect.installHelpers, { rootSelector: args.selector || null, windows });
  await page.evaluate(installContrastHelpers);
  await page.evaluate(installBackdrop);
  const heads = await page.evaluate(collect.collectHeadings);
  return {
    ...summarizeText(await page.evaluate(collect.collectText), args.mode),
    heroHeadline: heroHeadline(heads), skim: heads.headings.filter((h) => h.level <= 2).map((h) => h.text), ...heads,
    ...summarizeActions(await page.evaluate(collect.collectActions)),
    regions: await page.evaluate(collect.collectRegions),
    tableHeaders: await page.evaluate(collect.collectTableHeaders),
    ...(await page.evaluate(overflowOf, args.selector || null)),
    layoutShift: await page.evaluate(() => window.__dmShift),
    contrast: await page.evaluate(collectContrast),
  };
}

async function measure({ page, decoder, args, engine }) {
  await prepare(page, args);
  const failedImageDecodes = args.mode === 'page' ? await revealAll(page, args.maxRevealSteps) : await decodeVisibleImages(page);
  if (args.mode === 'screen') await applyScroll(page, args);
  const windows = await captureWindows(page, args.mode);
  const found = await collectAll(page, args, windows);
  found.contrast = await resolveContrast({ page, decoder, contrast: found.contrast, limit: CONTRAST_SAMPLE_LIMIT });
  found.gradientTextPerViewport = found.contrast.unknown.filter((u) => u.reason === 'gradient text')
    .reduce((m, u) => { for (const w of u.windows) m[w] = (m[w] || 0) + 1; return m; }, {});
  const context = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, dpr: devicePixelRatio, touch: navigator.maxTouchPoints > 0, ua: navigator.userAgent }));
  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const metrics = {
    url: args.url, mode: args.mode, selector: args.selector || null, device: args.device || null, state: args.stateName || null,
    context: { ...context, engine }, reducedMotion: args.motion, scrollTo: args.scrollTo || null, scrollWithin: args.scrollWithin || null,
    failedImageDecodes, pageHeight, viewports: windows.length, windows, ...found, screenshots: await shoot(page, args, windows),
  };
  return { ...metrics, evidence: evidenceCounts(metrics) };
}

async function runOne(browser, devices, args) {
  const engine = engineOf(args, devices);
  if (browser.browserType().name() !== engine) throw new Error(`internal: ${engine} run on a ${browser.browserType().name()} browser`);
  mkdirSync(args.out, { recursive: true });
  const context = await browser.newContext(contextOptions(args, devices, engine));
  await context.addInitScript(LAYOUT_SHIFT_INIT);
  const decoder = await browser.newPage();
  try {
    const metrics = await measure({ page: await context.newPage(), decoder, args, engine });
    writeFileSync(join(args.out, 'metrics.json'), `${JSON.stringify(metrics, null, 2)}\n`);
    const { url, mode, state, context: ctx, viewports, medianWordsPerViewport, maxWordsPerViewport, readingShare16to24, horizontalOverflow, evidence } = metrics;
    return { url, mode, state, context: ctx, viewports, medianWordsPerViewport, maxWordsPerViewport, readingShare16to24, horizontalOverflow, evidence, out: args.out };
  } finally {
    await decoder.close();
    await context.close();
  }
}

// A manifest names each state the UX contract lists and how to reach it deterministically (a component-showcase
// fixture, a seeded test account). Each state gets its own folder; any state that fails makes the whole run fail.
function loadStates(args) {
  const manifest = JSON.parse(readFileSync(args.states, 'utf8'));
  if (!Array.isArray(manifest.states) || !manifest.states.length) throw new Error(`${args.states}: "states" must be a non-empty array`);
  return manifest.states.map((s) => {
    if (!STATE_NAME.test(s.name || '')) throw new Error(`${args.states}: state name "${s.name}" must match ${STATE_NAME}`);
    const url = new URL(s.url, manifest.base || args.url).href;
    return { ...args, ...(manifest.defaults || {}), ...s, url, stateName: s.name, states: undefined, out: join(args.out, s.name) };
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { devices, ...engines } = require('playwright');
  const runs = args.states ? loadStates(args) : [args];
  const engine = engineOf(args, devices);
  if (runs.some((r) => engineOf(r, devices) !== engine)) throw new Error('every state in one run must use the same browser engine');
  mkdirSync(args.out, { recursive: true });
  const browser = await engines[engine].launch();
  const results = [];
  try {
    for (const run of runs) {
      try { results.push({ status: 'ok', ...(await runOne(browser, devices, run)) }); }
      catch (err) { results.push({ status: 'error', state: run.stateName || null, url: run.url, error: err instanceof Error ? err.message : String(err) }); }
    }
  } finally {
    await browser.close();
  }
  if (args.states) writeFileSync(join(args.out, 'states.json'), `${JSON.stringify(results, null, 2)}\n`);
  console.log(JSON.stringify(args.states ? { out: args.out, states: results } : results[0], null, 2));
  if (results.some((r) => r.status !== 'ok')) process.exit(1);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
