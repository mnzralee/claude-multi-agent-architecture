// Page preparation, scrolling and screenshots for measure-page.mjs.
import { join } from 'node:path';

const SETTLE_MS = 300;
export const MAX_REVEAL_STEPS = 160;
const DECODE_LIMIT_MS = 5000; // an image whose decode never settles is counted as failed, not waited on forever

export class IncompleteRevealError extends Error {
  constructor(steps, state) {
    super(`page reveal incomplete: after ${steps} steps the page was still growing or the bottom was not reached `
      + `(scrollY ${state.y}, height ${state.h}); the measurement would miss content, so it is refused`);
    this.name = 'IncompleteRevealError';
  }
}

// Collected from page load, so layout shifts during the settle time are seen (Chromium only; null elsewhere).
export const LAYOUT_SHIFT_INIT = `(() => {
  window.__dmShift = null;
  if (!('PerformanceObserver' in window) || !PerformanceObserver.supportedEntryTypes?.includes('layout-shift')) return;
  window.__dmShift = 0;
  new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) window.__dmShift += e.value; })
    .observe({ type: 'layout-shift', buffered: true });
})();`;

export async function prepare(page, args) {
  await page.goto(args.url, { waitUntil: args.waitUntil || 'load', timeout: 60000 });
  for (const sel of [args.waitFor, args.selector].filter(Boolean)) await page.waitForSelector(sel, { state: 'visible', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(args.settle);
  const hidden = args.hide ? `${args.hide} { visibility: hidden !important; }` : '';
  await page.addStyleTag({ content: `html, body { scroll-behavior: auto !important; scroll-snap-type: none !important; } ${hidden}` });
}

export async function decodeVisibleImages(page) {
  return page.evaluate(async (limitMs) => {
    const imgs = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
    const timeout = () => new Promise((_, reject) => setTimeout(() => reject(new Error('decode timeout')), limitMs));
    const results = await Promise.allSettled(imgs.map((i) => Promise.race([i.decode(), timeout()])));
    return results.filter((r) => r.status === 'rejected').length;
  }, DECODE_LIMIT_MS);
}

const scrollState = (page) => page.evaluate(() => ({ y: Math.round(scrollY), vh: innerHeight, h: document.documentElement.scrollHeight }));

// Scroll until the bottom is reached and the height has stopped growing, so lazy content renders. Not reaching that
// is a refused run, never a partial measurement.
export async function revealAll(page, maxSteps = MAX_REVEAL_STEPS) {
  let failedDecodes = 0;
  let lastHeight = -1;
  for (let step = 0; step < maxSteps; step += 1) {
    const state = await scrollState(page);
    failedDecodes += await decodeVisibleImages(page);
    if (state.y + state.vh >= state.h - 1 && state.h === lastHeight) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(SETTLE_MS * 2);
      return failedDecodes;
    }
    lastHeight = state.h;
    await page.evaluate(() => window.scrollBy(0, Math.round(innerHeight / 2)));
    await page.waitForTimeout(SETTLE_MS);
  }
  throw new IncompleteRevealError(maxSteps, await scrollState(page));
}

// Screen mode: scroll the window (--scroll-to) or one scrolling element (--scroll-within, by --scroll-to pixels).
export async function applyScroll(page, args) {
  if (!args.scrollTo) return;
  const moved = await page.evaluate(({ within, by }) => {
    const target = within ? document.querySelector(within) : null;
    if (within && !target) return null;
    if (target) { target.scrollTop = by; return target.scrollTop; }
    window.scrollTo(0, by);
    return scrollY;
  }, { within: args.scrollWithin || null, by: args.scrollTo });
  if (moved === null) throw new Error(`--scroll-within "${args.scrollWithin}" matched nothing`);
  await page.waitForTimeout(SETTLE_MS * 2);
}

// The capture windows are the real screenshot positions. The browser cannot scroll past the end, so the last page
// window starts at height minus viewport and overlaps the one before; overlapPx says by how much.
export async function captureWindows(page, mode) {
  const { y, vh, h } = await scrollState(page);
  if (mode === 'screen') return [{ index: 0, top: y, height: vh, overlapPx: 0 }];
  const maxTop = Math.max(0, h - vh);
  const tops = [];
  for (let top = 0; top < maxTop; top += vh) tops.push(top);
  if (!tops.length || tops[tops.length - 1] !== maxTop) tops.push(maxTop);
  return tops.map((top, index) => ({ index, top, height: vh, overlapPx: index ? Math.max(0, tops[index - 1] + vh - top) : 0 }));
}

// One viewport screenshot per window. In screen mode with --selector, an extra crop of the element is saved beside
// it; the viewport screenshot is always what the user sees and is the one the rubric reads.
export async function shoot(page, args, windows) {
  const shots = [];
  for (const w of windows) {
    if (args.mode === 'page') await page.evaluate((top) => window.scrollTo(0, top), w.top);
    else await applyScroll(page, args);
    await page.waitForTimeout(SETTLE_MS * 2);
    const name = `screen-${String(w.index + 1).padStart(2, '0')}`;
    const file = join(args.out, `${name}.png`);
    await page.screenshot({ path: file });
    const shot = { window: w.index + 1, file, requestedY: w.top, actualY: await page.evaluate(() => Math.round(scrollY)) };
    if (args.mode === 'screen' && args.selector) {
      shot.elementFile = join(args.out, `${name}-element.png`);
      await page.locator(args.selector).first().screenshot({ path: shot.elementFile });
    }
    shots.push(shot);
  }
  return shots;
}
