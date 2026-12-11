// scene-offsets.mjs: print the absolute top (window scrollY) of every [data-scene] element, so the design-critic can
// turn a storyboard's beat expressions (scene top plus offset) into the --scroll-to numbers MO4 needs.
// Run it from any folder whose node_modules holds playwright (usually the app under test), once per run type, with
// the same --motion and --device (or --width and --height) as the measure-page.mjs capture. It mirrors that script's
// defaults (viewport, the device's own engine, load, fonts, settle) but has no --browser, --touch, --storage-state,
// --wait-for or --hide:
//   node <repo>/.claude/skills/motion-director/scripts/scene-offsets.mjs <url> [--motion reduce|no-preference]
//        [--device NAME | --width N --height N] [--settle MS] [--wait-until load|domcontentloaded]
// Playwright is resolved from the current folder first, then from NODE_PATH and this script's own folders.
// Prints JSON { url, motion, device, viewport, engine, scenes: [{ scene, top }] }. Exit 0 with scenes, 3 when the page
// has no data-scene element (MO4 is then UNMEASURED), 1 on any other error (with no URL it prints usage and exits 1).
//   --help        print usage and exit 0
//   --self-test   check the argument parser (no browser), then, when Playwright resolves, measure a fixture page with
//                 two scenes at known offsets. Exit 0 when every check ran and passed, 1 on a failed check, 2 when the
//                 parser checks passed but the browser check could not run (Playwright or its Chromium not found).
import { createRequire } from 'node:module';
import { join } from 'node:path';

const USAGE = 'usage: scene-offsets.mjs <url> [--motion reduce|no-preference] [--device NAME | --width N --height N] [--settle MS] [--wait-until load|domcontentloaded] | --help | --self-test';

function parseArgs(argv) {
  const args = { url: null, motion: 'reduce', device: null, width: 1280, height: 900, settle: 1000, waitUntil: 'load' };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--motion') args.motion = argv[++i];
    else if (a === '--device') args.device = argv[++i];
    else if (a === '--width') args.width = Number(argv[++i]);
    else if (a === '--height') args.height = Number(argv[++i]);
    else if (a === '--settle') args.settle = Number(argv[++i]);
    else if (a === '--wait-until') args.waitUntil = argv[++i];
    else if (!a.startsWith('--') && args.url === null) args.url = a;
    else throw new Error(`unknown argument "${a}"; ${USAGE}`);
  }
  if (args.url === null) throw new Error(USAGE);
  if (!['reduce', 'no-preference'].includes(args.motion)) throw new Error('--motion must be reduce or no-preference');
  if (!['load', 'domcontentloaded'].includes(args.waitUntil)) throw new Error('--wait-until must be load or domcontentloaded');
  for (const key of ['width', 'height', 'settle']) {
    if (!Number.isFinite(args[key]) || args[key] < 0) throw new Error(`--${key} must be a number of 0 or more`);
  }
  return args;
}

function loadPlaywright() {
  const bases = [join(process.cwd(), 'noop.js'), import.meta.url];
  const errors = [];
  for (const base of bases) {
    try {
      return createRequire(base)('playwright');
    } catch (err) {
      errors.push(err instanceof Error ? err.message.split('\n')[0] : String(err));
    }
  }
  throw new Error(`playwright not found from ${process.cwd()} or NODE_PATH (${errors[0]}); run from a folder whose node_modules holds playwright`);
}

async function measure(args, playwright) {
  const { devices, ...engines } = playwright;
  const base = args.device ? devices[args.device] : { viewport: { width: args.width, height: args.height } };
  if (!base) throw new Error(`unknown device "${args.device}"`);
  const engine = (args.device && base.defaultBrowserType) || 'chromium';
  const browser = await engines[engine].launch();
  try {
    const context = await browser.newContext({ ...base, reducedMotion: args.motion });
    const page = await context.newPage();
    await page.goto(args.url, { waitUntil: args.waitUntil });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(args.settle);
    const scenes = await page.$$eval('[data-scene]', (els) => els.map((el) => ({
      scene: el.getAttribute('data-scene'),
      top: Math.round(el.getBoundingClientRect().top + window.scrollY),
    })));
    return { url: args.url, motion: args.motion, device: args.device, viewport: page.viewportSize(), engine, scenes };
  } finally {
    await browser.close();
  }
}

function parserCases() {
  const ok = (argv, check) => ({ argv, check, throws: false });
  const bad = (argv) => ({ argv, throws: true });
  return [
    ok(['http://x'], (a) => a.motion === 'reduce' && a.width === 1280 && a.height === 900 && a.settle === 1000),
    ok(['http://x', '--motion', 'no-preference'], (a) => a.motion === 'no-preference'),
    ok(['http://x', '--device', 'iPhone 13'], (a) => a.device === 'iPhone 13'),
    ok(['http://x', '--width', '390', '--height', '844', '--settle', '0'], (a) => a.width === 390 && a.height === 844 && a.settle === 0),
    ok(['http://x', '--wait-until', 'domcontentloaded'], (a) => a.waitUntil === 'domcontentloaded'),
    bad([]),
    bad(['http://x', '--motion', 'fast']),
    bad(['http://x', '--wait-until', 'networkidle']),
    bad(['http://x', '--width', 'wide']),
    bad(['http://x', '--scheme']),
    bad(['http://x', 'http://y']),
  ];
}

async function selfTest() {
  let failed = 0;
  for (const c of parserCases()) {
    let pass;
    try {
      const a = parseArgs(c.argv);
      pass = !c.throws && c.check(a);
    } catch {
      pass = c.throws;
    }
    if (!pass) failed += 1;
    console.log(`${pass ? 'PASS' : 'FAIL'} parse ${JSON.stringify(c.argv)}${c.throws ? ' (expects an error)' : ''}`);
  }
  let playwright;
  try {
    playwright = loadPlaywright();
  } catch (err) {
    console.log(`COULD-NOT-RUN browser check: ${err instanceof Error ? err.message : String(err)}`);
    console.log(`SUMMARY parser ${parserCases().length - failed}/${parserCases().length} passed; browser check could not run`);
    return failed ? 1 : 2;
  }
  const html = '<!doctype html><html><body style="margin:0">'
    + '<div style="height:300px"></div><section data-scene="one" style="height:500px"></section>'
    + '<section data-scene="two" style="height:400px"></section><div style="height:2000px"></div></body></html>';
  const url = `data:text/html,${encodeURIComponent(html)}`;
  try {
    const out = await measure({ ...parseArgs([url, '--settle', '0']) }, playwright);
    const got = JSON.stringify(out.scenes);
    const want = JSON.stringify([{ scene: 'one', top: 300 }, { scene: 'two', top: 800 }]);
    const pass = got === want && out.engine === 'chromium' && out.viewport.width === 1280;
    if (!pass) failed += 1;
    console.log(`${pass ? 'PASS' : 'FAIL'} browser fixture scenes ${got} (want ${want}), engine ${out.engine}`);
  } catch (err) {
    console.log(`COULD-NOT-RUN browser check: ${err instanceof Error ? err.message.split('\n')[0] : String(err)}`);
    console.log(`SUMMARY parser ${parserCases().length - failed}/${parserCases().length} passed; browser check could not run`);
    return failed ? 1 : 2;
  }
  console.log(`SUMMARY ${failed === 0 ? 'all checks passed' : `${failed} check(s) failed`}`);
  return failed ? 1 : 0;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(USAGE);
    return;
  }
  if (argv.includes('--self-test')) {
    process.exitCode = await selfTest();
    return;
  }
  const args = parseArgs(argv);
  const out = await measure(args, loadPlaywright());
  console.log(JSON.stringify(out, null, 2));
  if (out.scenes.length === 0) process.exitCode = 3;
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
