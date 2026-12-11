// Contrast for measure-page.mjs, in two passes.
// 1. collectContrast (in the page) computes a ratio only where the text color and every layer behind it are plain
//    colors it can compose. A failure there is established. Anything else (an image, a gradient, a filter, a blend
//    mode, a pseudo-element background, a translucent layer) is UNKNOWN, with the reason.
// 2. resolveContrast (in Node) hides the text of each unknown, screenshots the area under it, and compares the text
//    color with the lightest, darkest and median pixel. The result is a candidate the critic confirms on the
//    screenshot, never an established failure: the worst pixel may sit where no glyph is drawn.

// In the page: the color helpers collectContrast uses, on window.__dmc.
export function installContrastHelpers() {
  const { visible } = window.__dm;
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  // The canvas converts any CSS color (lab, oklab, color-mix) to sRGB bytes.
  const toRgba = (color) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = '#000';
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const lum = ([r, g, b]) => {
    const c = [r, g, b].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const blend = (top, under) => top.slice(0, 3).map((v, i) => Math.round(v * top[3] + under[i] * (1 - top[3])));
  const media = [...document.querySelectorAll('img, video, canvas, iframe')].filter(visible).map((m) => m.getBoundingClientRect());
  const overMedia = (r) => media.some((m) => r.left < m.right && r.right > m.left && r.top < m.bottom && r.bottom > m.top);
  const pseudoFill = (p) => ['::before', '::after'].some((k) => {
    const s = getComputedStyle(p, k);
    return s.content !== 'none' && (s.backgroundImage !== 'none' || toRgba(s.backgroundColor)[3] > 0);
  });
  window.__dmc = { toRgba, ratio, blend, overMedia, pseudoFill };
}

// In the page: walks up from the text, composing plain background colors. Returns { bg, fgAlpha } or { reason }.
export function installBackdrop() {
  const { toRgba, blend, pseudoFill } = window.__dmc;
  window.__dmc.backdrop = (el) => {
    let stack = [0, 0, 0, 0];
    let fgAlpha = 1;
    for (let p = el; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.filter !== 'none' || s.backdropFilter !== 'none' || s.mixBlendMode !== 'normal') return { reason: 'filter or blend mode' };
      if (s.backgroundImage !== 'none') return { reason: 'background image or gradient' };
      if (pseudoFill(p)) return { reason: 'pseudo-element background' };
      const bg = toRgba(s.backgroundColor);
      if (bg[3] > 0) stack = stack[3] > 0 ? [...blend(stack, bg), Math.min(1, stack[3] + bg[3] * (1 - stack[3]))] : bg;
      const opacity = parseFloat(s.opacity);
      if (opacity < 1 && stack[3] > 0) return { reason: 'translucent layer' };
      if (opacity < 1) fgAlpha *= opacity;
      if (stack[3] >= 0.99) return { bg: stack.slice(0, 3), fgAlpha };
    }
    return { bg: stack[3] > 0 ? blend(stack, [255, 255, 255]) : [255, 255, 255], fgAlpha };
  };
}

export function collectContrast() {
  const { root, visible, docY, windowsAt, describe } = window.__dm;
  const { toRgba, ratio, blend, overMedia, backdrop } = window.__dmc;
  const out = { checked: 0, failures: [], exempt: [], unknown: [] };
  let id = 0;
  for (const el of root.querySelectorAll('*')) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!own || !visible(el)) continue;
    const s = getComputedStyle(el);
    const px = parseFloat(s.fontSize);
    const rect = el.getBoundingClientRect();
    const large = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
    const fg = toRgba(s.color);
    const entry = {
      element: describe(el), text: (el.innerText ?? el.textContent).trim().slice(0, 50), px: Math.round(px),
      windows: windowsAt(docY(rect.top + rect.height / 2)).map((w) => w + 1), needs: large ? 3 : 4.5,
    };
    const clipped = s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text';
    const found = clipped ? { reason: 'gradient text' } : overMedia(rect) ? { reason: 'over an image or video' } : backdrop(el);
    const fgSeen = [...fg.slice(0, 3), fg[3] * (found.fgAlpha ?? 1)];
    const tag = () => { id += 1; el.setAttribute('data-dm-contrast', String(id)); return id; };
    if (found.reason) { out.unknown.push({ ...entry, id: tag(), reason: found.reason, fg: fgSeen }); continue; }
    out.checked += 1;
    const value = +ratio(blend(fgSeen, found.bg), found.bg).toFixed(2);
    if (value >= entry.needs) continue;
    // WCAG 1.4.3 exempts text of an inactive control; it is reported, not counted.
    const inactive = el.closest(':disabled, [aria-disabled="true"], [inert]');
    if (inactive) out.exempt.push({ ...entry, ratio: value, reason: 'inactive control' });
    else out.failures.push({ ...entry, id: tag(), ratio: value, fg: fgSeen });
  }
  return out;
}

const HIDE_TEXT_CSS = '[data-dm-hide-text], [data-dm-hide-text] * { color: transparent !important; '
  + '-webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; }';

// In the page: scroll the element to the center, hide its text, return the box of its own text in viewport pixels.
function textBoxOf(id) {
  const el = document.querySelector(`[data-dm-contrast="${id}"]`);
  if (!el) return null;
  el.scrollIntoView({ block: 'center', inline: 'nearest' });
  el.setAttribute('data-dm-hide-text', '');
  const range = document.createRange();
  const rects = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim())
    .flatMap((n) => { range.selectNodeContents(n); return [...range.getClientRects()]; });
  const x = Math.max(0, Math.min(...rects.map((r) => r.left)));
  const y = Math.max(0, Math.min(...rects.map((r) => r.top)));
  const right = Math.min(innerWidth, Math.max(...rects.map((r) => r.right)));
  const bottom = Math.min(innerHeight, Math.max(...rects.map((r) => r.bottom)));
  return right - x >= 1 && bottom - y >= 1 ? { x, y, width: right - x, height: bottom - y } : null;
}

// In a blank page (no site CSP): decode the PNG and compare the text color with its lightest, darkest and median pixel.
async function pixelRatios({ png, fg, needs }) {
  const img = new Image();
  img.src = `data:image/png;base64,${png}`;
  await img.decode();
  const c = document.createElement('canvas');
  [c.width, c.height] = [img.naturalWidth, img.naturalHeight];
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height).data;
  const lin = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  const lum = (p) => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2]);
  const pixels = [];
  for (let i = 0; i < data.length; i += 4) pixels.push([data[i], data[i + 1], data[i + 2]]);
  pixels.sort((a, b) => lum(a) - lum(b));
  const against = (bg) => {
    const f = fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
    const [x, y] = [lum(f), lum(bg)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const [dark, mid, light] = [pixels[0], pixels[Math.floor(pixels.length / 2)], pixels[pixels.length - 1]];
  const worst = Math.min(against(dark), against(light));
  const typical = against(mid);
  return { worstRatio: +worst.toFixed(2), typicalRatio: +typical.toFixed(2), status: worst >= needs ? 'pass' : 'fail-candidate' };
}

async function sampleAreas({ page, decoder, items, limit }) {
  const sampled = [];
  for (const u of items.filter((x) => x.reason !== 'gradient text').slice(0, limit)) {
    const clip = await page.evaluate(textBoxOf, u.id);
    if (!clip) { sampled.push({ ...u, status: 'not sampled: no text box in view' }); continue; }
    await page.waitForTimeout(60);
    const png = (await page.screenshot({ clip, animations: 'disabled' })).toString('base64');
    await page.evaluate((id) => document.querySelector(`[data-dm-contrast="${id}"]`)?.removeAttribute('data-dm-hide-text'), u.id);
    sampled.push({ ...u, ...(await decoder.evaluate(pixelRatios, { png, fg: u.fg, needs: u.needs })) });
  }
  return sampled;
}

// A computed failure is re-checked on pixels too: a layer that is not an ancestor of the text (a positioned sibling,
// a canvas effect) is invisible to the computation. When the rendered median pixel passes, the failure was not
// established and moves to unknown, sampled, for the critic.
export async function resolveContrast({ page, decoder, contrast, limit }) {
  await page.addStyleTag({ content: HIDE_TEXT_CSS });
  const rechecked = await sampleAreas({ page, decoder, items: contrast.failures, limit });
  const disputed = rechecked.filter((f) => f.typicalRatio >= f.needs)
    .map(({ ratio, ...f }) => ({ ...f, computedRatio: ratio, reason: 'rendered background differs from the computed one' }));
  const failures = rechecked.filter((f) => !(f.typicalRatio >= f.needs))
    .map(({ worstRatio, typicalRatio, status, ...f }) => ({ ...f, pixelTypicalRatio: typicalRatio ?? null }));
  const sampled = await sampleAreas({ page, decoder, items: contrast.unknown, limit });
  return { ...contrast, failures, unknown: [...contrast.unknown, ...disputed], sampled: [...sampled, ...disputed] };
}
