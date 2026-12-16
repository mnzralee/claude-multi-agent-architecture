// Captures a page in every size, with motion frames, and prints faults a picture can hide.
// Use:     node capture-states.mjs <origin> <outDir> <path?query> [more paths] [--frames] [--wide] [--reduced]
// Example: node capture-states.mjs http://localhost:3000 /tmp/out "/done?state=ok" "/done?state=refused" --frames
// --frames  five pictures of the first 1.8 seconds, with motion on
// --wide    adds 320, 768, a phone held sideways, 200 percent zoom and 1920
// --reduced the page as someone with reduced motion sees it
// Run it from a folder whose node_modules holds playwright. It never submits a form.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(`${process.cwd()}/package.json`)('playwright');
const a = process.argv.slice(2); const flags = new Set(a.filter((x) => x.startsWith('--'))); const [origin, out, ...paths] = a.filter((x) => !x.startsWith('--'));
if (!paths.length) { console.error('Use: node capture-states.mjs <origin> <outDir> <path> [more paths]'); process.exit(2); }
mkdirSync(out, { recursive: true });
const sizes = [['phone', 390, 664], ['desk', 1440, 900], ...(flags.has('--wide') ? [['s320', 320, 568], ['tab', 768, 1024], ['land', 844, 390], ['zoom200', 640, 360], ['big', 1920, 1080]] : [])];
const b = await chromium.launch();
for (const p of paths) for (const [n, w, h] of sizes) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: w < 900, hasTouch: w < 900, reducedMotion: flags.has('--reduced') ? 'reduce' : 'no-preference' });
  const pg = await c.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(e.message.slice(0, 200))); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
  await pg.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  const name = `${out}/${p.replace(/^\//, '').replace(/\W+/g, '_')}-${n}`;
  await pg.goto(`${origin}${p}`, { waitUntil: 'domcontentloaded' });
  await pg.addStyleTag({ content: 'nextjs-portal{display:none}' });
  if (flags.has('--frames')) for (const [i, t] of [0, 150, 250, 500, 900].entries()) { await pg.waitForTimeout(t); await pg.screenshot({ path: `${name}-f${i}.png` }); }
  await pg.waitForTimeout(2500); await pg.screenshot({ path: `${name}.png` });
  const f = await pg.evaluate(() => { const v = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const m = document.querySelector('main') ?? document.body;
    return { cls: +window.__cls.toFixed(3), overflowX: document.documentElement.scrollWidth - innerWidth, h1: [...document.querySelectorAll('h1')].filter(v).map((e) => e.innerText), belowFold: [...m.querySelectorAll('h1,a,button')].filter(v).filter((e) => e.getBoundingClientRect().bottom > innerHeight).map((e) => e.innerText.slice(0, 30)), small: [...m.querySelectorAll('a,button')].filter(v).filter((e) => e.getBoundingClientRect().height < 44).map((e) => e.innerText.slice(0, 30)), focus: document.activeElement?.tagName }; });
  console.log(n, p, JSON.stringify(f), errs.length ? 'ERRORS ' + JSON.stringify([...new Set(errs)].slice(0, 3)) : 'no errors'); await c.close();
}
await b.close();
