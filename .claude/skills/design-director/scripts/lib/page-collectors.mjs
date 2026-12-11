// In-page collectors for measure-page.mjs. Each function is serialized into the page by page.evaluate, so it may use
// only its argument, browser globals and the helpers installHelpers puts on window.__dm. Positions are in document
// coordinates (viewport rect plus scrollY), so they hold whatever the scroll position was when collected.

export function installHelpers({ rootSelector, windows }) {
  const root = rootSelector ? document.querySelector(rootSelector) : document.querySelector('main') || document.body;
  if (!root) throw new Error(`--selector "${rootSelector}" matched nothing`);
  // An element with display: contents has no box of its own; its first ancestor with a box decides visibility.
  const boxOf = (el) => { let p = el; while (p && getComputedStyle(p).display === 'contents') p = p.parentElement; return p; };
  // checkVisibility also sees an ancestor's opacity 0, visibility hidden or content-visibility. It cannot see
  // occlusion, so a true here means "rendered", not "seen"; screenshots settle the rest.
  const visible = (el) => {
    const box = boxOf(el);
    if (!box) return false;
    const r = box.getBoundingClientRect();
    return r.width > 1 && r.height > 1 && box.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  // The boxes that clip this element (overflow other than visible), so text scrolled out of a container is not seen.
  const clipCache = new Map();
  const clipsOf = (el) => {
    if (clipCache.has(el)) return clipCache.get(el);
    const clips = [];
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') clips.push(p);
    }
    clipCache.set(el, clips);
    return clips;
  };
  const insideClips = (el, x, y) => clipsOf(el).every((c) => {
    const r = c.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  });
  const onScreenX = (rect) => rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth;
  const words = (t) => (t || '').split(/\s+/).filter(Boolean).length;
  const docY = (viewportY) => viewportY + window.scrollY;
  // Every capture window (one per screenshot) whose span holds this document y; the last page window may overlap.
  const windowsAt = (y) => windows.filter((w) => y >= w.top && y < w.top + w.height).map((w) => w.index);
  const describe = (el) => {
    const cls = typeof el.className === 'string' ? el.className.split(/\s+/).filter(Boolean)[0] : '';
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${cls ? `.${cls}` : ''}`.slice(0, 60);
  };
  const isHeading = (el) => !!el.closest('h1,h2,h3,h4,h5,h6,[role="heading"]');
  const describedIds = new Set([...document.querySelectorAll('[aria-describedby],[aria-errormessage]')]
    .flatMap((el) => `${el.getAttribute('aria-describedby') || ''} ${el.getAttribute('aria-errormessage') || ''}`.split(/\s+/))
    .filter(Boolean));
  const ANNOTATED = { meta: 'meta', explanatory: 'explanatory', control: 'control', primary: 'control', secondary: 'control' };
  // An annotation from the component wins. Inference is conservative: an alert, a live region or a field's
  // description is never meta, and inferred meta is a candidate the critic confirms on the screenshot.
  const textRole = (el, px, count) => {
    const tagged = el.closest('[data-design-role]')?.getAttribute('data-design-role');
    if (tagged && ANNOTATED[tagged]) return { role: ANNOTATED[tagged], roleSource: 'annotation' };
    const essential = el.closest('[role="alert"],[role="status"],[aria-live],[aria-invalid="true"]')
      || [...describedIds].some((id) => el.closest(`[id="${CSS.escape(id)}"]`));
    if (essential) return { role: 'explanatory', roleSource: 'inferred: alert, live region or field description' };
    if (el.closest('label, button, a, nav, [role="button"], [role="tab"], [role="menuitem"]')) return { role: 'control', roleSource: 'inferred' };
    if (el.closest('time, sup, figcaption, footer, small') || (px <= 12 && count <= 3)) return { role: 'meta', roleSource: 'inferred' };
    return { role: 'explanatory', roleSource: 'inferred' };
  };
  window.__dm = { root, includeShell: !rootSelector, windows, visible, boxOf, insideClips, onScreenX, words, docY, windowsAt, describe, isHeading, textRole };
}

// Words are placed one by one from their own glyph boxes, so a line of eight words and a line of two are counted
// as they are, and a paragraph that crosses a window edge is split where it really splits.
export function collectText() {
  const { root, windows, visible, insideClips, onScreenX, docY, windowsAt, describe, isHeading, textRole } = window.__dm;
  const perWindow = windows.map(() => ({ words: 0, small: 0, sizes: {} }));
  const scopeSizes = {};
  const small = new Map();
  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const el = node.parentElement;
    if (!el || !/\S/.test(node.textContent) || !visible(el)) continue;
    const px = Math.round(parseFloat(getComputedStyle(el).fontSize));
    const isSmall = px < 16 && !isHeading(el);
    for (const m of node.textContent.matchAll(/\S+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const rect = [...range.getClientRects()].find(onScreenX);
      if (!rect || !insideClips(el, rect.left + rect.width / 2, rect.top + rect.height / 2)) continue;
      const seenIn = windowsAt(docY(rect.top + rect.height / 2));
      if (!seenIn.length) continue;
      scopeSizes[px] = (scopeSizes[px] || 0) + 1;
      for (const w of seenIn) {
        const bin = perWindow[w];
        bin.words += 1;
        bin.sizes[px] = (bin.sizes[px] || 0) + 1;
        if (isSmall) bin.small += 1;
      }
      if (!isSmall) continue;
      const entry = small.get(el) || { element: describe(el), text: '', px, words: 0, windows: new Set() };
      entry.words += 1;
      seenIn.forEach((w) => entry.windows.add(w + 1));
      if (entry.text.length < 80) entry.text = `${entry.text} ${m[0]}`.trim().slice(0, 80);
      small.set(el, entry);
    }
  }
  const smallText = [...small.entries()].filter(([, f]) => /\p{L}/u.test(f.text))
    .map(([el, f]) => ({ ...f, windows: [...f.windows], ...textRole(el, f.px, f.words) }));
  return { perWindow, scopeSizes, smallText };
}

export function collectHeadings() {
  const { root, visible, words, docY, windowsAt, isHeading } = window.__dm;
  // Sentence case capitalizes the first word anyway, and a proper noun is capitalized in either case, so the first
  // word is skipped and the flag is a candidate the critic confirms against the words.
  const titleCase = (text) => {
    const rest = text.split(' ').slice(1).map((x) => x.replace(/^[^\p{L}]+/u, '')).filter((x) => /^\p{L}{4,}/u.test(x) && x !== x.toUpperCase());
    return rest.length > 1 && rest.every((x) => x[0] === x[0].toUpperCase());
  };
  const firstWindow = (el) => (windowsAt(docY(el.getBoundingClientRect().top))[0] ?? -1) + 1;
  const heads = [...root.querySelectorAll('h1,h2,h3,h4,h5,h6,[role="heading"]')].filter(visible).map((h) => {
    const s = getComputedStyle(h);
    const text = (h.innerText ?? h.textContent).trim().replace(/\s+/g, ' ');
    const level = /^H\d$/.test(h.tagName) ? Number(h.tagName[1]) : Number(h.getAttribute('aria-level') || 2);
    return {
      level, text: text.slice(0, 90), words: words(text), px: Math.round(parseFloat(s.fontSize)),
      weight: Number(s.fontWeight), viewport: firstWindow(h),
      lines: Math.round(h.getBoundingClientRect().height / (parseFloat(s.lineHeight) || parseFloat(s.fontSize))),
      titleCase: titleCase(text),
    };
  });
  const large = [...root.querySelectorAll('*')].filter((el) => {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    return own && visible(el) && !isHeading(el) && parseFloat(getComputedStyle(el).fontSize) >= 28;
  }).map((el) => {
    const text = (el.innerText ?? el.textContent).trim().replace(/\s+/g, ' ');
    return { text: text.slice(0, 60), words: words(text), px: Math.round(parseFloat(getComputedStyle(el).fontSize)), viewport: firstWindow(el) };
  });
  return { headings: heads, largeTextNotHeading: large };
}

export function collectActions() {
  const { root, includeShell, visible, docY, windowsAt, describe } = window.__dm;
  const shell = (el) => !root.contains(el) && !!el.closest('header, nav');
  // With --selector (a dialog, a card) the application shell around it is not part of what is judged.
  const all = [...document.querySelectorAll('a[href], button, [role="button"], input[type="submit"], select')]
    .filter((el) => visible(el) && (root.contains(el) || (includeShell && shell(el))));
  return all.map((el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const label = (el.innerText || el.value || '').trim().replace(/\s+/g, ' ');
    return {
      element: describe(el), label: (label || el.getAttribute('aria-label') || '').slice(0, 40),
      scope: shell(el) ? 'shell' : 'root', role: el.getAttribute('data-design-role') || 'unclassified', iconOnly: !label,
      filled: s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none',
      width: Math.round(r.width), height: Math.round(r.height), inline: s.display === 'inline' && !!el.closest('p, li'),
      windows: windowsAt(docY(r.top + r.height / 2)).map((w) => w + 1),
      fullyInViewport: r.top >= 0 && r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth,
    };
  });
}

// inclusiveWords counts a region with its nested regions; ownWords subtracts them, so the two never get added.
export function collectRegions() {
  const { root, visible, words, docY, windowsAt } = window.__dm;
  const sel = 'section, article, aside, header, footer, [role="region"]';
  const regions = [...root.querySelectorAll(sel)].filter(visible);
  const inclusive = regions.map((el) => words(el.innerText));
  return regions.map((el, i) => {
    const r = el.getBoundingClientRect();
    const parent = el.parentElement?.closest(sel);
    let depth = 0;
    for (let p = parent; p && root.contains(p); p = p.parentElement?.closest(sel)) depth += 1;
    const children = regions.filter((c) => c.parentElement?.closest(sel) === el).map((c) => inclusive[regions.indexOf(c)]);
    return {
      index: i, depth, parent: regions.indexOf(parent),
      heading: (el.querySelector('h1,h2,h3,[role="heading"]')?.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 60),
      height: Math.round(r.height), viewports: +(r.height / window.innerHeight).toFixed(2),
      inclusiveWords: inclusive[i], ownWords: Math.max(0, inclusive[i] - children.reduce((a, b) => a + b, 0)),
      startViewport: (windowsAt(docY(r.top))[0] ?? -1) + 1,
    };
  });
}

// For rubric C21: is each table's header row in view at the current scroll, and is it pinned?
export function collectTableHeaders() {
  const { root, visible, describe, insideClips } = window.__dm;
  return [...root.querySelectorAll('table, [role="table"], [role="grid"]')].filter(visible).map((t) => {
    const cells = [...t.querySelectorAll('thead th, [role="columnheader"]')].filter(visible);
    const inView = cells.length > 0 && cells.every((c) => {
      const r = c.getBoundingClientRect();
      return r.top >= 0 && r.bottom <= window.innerHeight && insideClips(c, r.left + r.width / 2, r.top + r.height / 2);
    });
    const pinned = cells.some((c) => [c, c.parentElement, c.closest('thead')].some((x) => x && ['sticky', 'fixed'].includes(getComputedStyle(x).position)));
    return { table: describe(t), headerCells: cells.length, headerInView: inView, headerPinned: pinned };
  });
}
