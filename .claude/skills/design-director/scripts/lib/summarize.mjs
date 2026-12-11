// Turns the raw collections into the metrics.json fields the rubric reads. Nothing is truncated here: every list is
// complete in metrics.json, and the console summary prints only counts.

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

export function median(xs) {
  const s = [...xs].sort((a, b) => a - b);
  if (!s.length) return 0;
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

const countBy = (items, key) => items.reduce((m, x) => { for (const k of [].concat(x[key])) m[k] = (m[k] || 0) + 1; return m; }, {});

function typeStats(sizes) {
  const total = sum(Object.values(sizes));
  const reading = sum(Object.entries(sizes).filter(([px]) => px >= 16 && px <= 24).map(([, w]) => w));
  const levels = Object.entries(sizes).filter(([, w]) => w >= 3).map(([px]) => Number(px)).sort((a, b) => b - a);
  const body = levels.find((px) => px >= 14 && px <= 18) || 16;
  return {
    words: total, readingShare16to24: total ? +(reading / total).toFixed(2) : 0,
    typeLevels: levels, displayToBody: levels.length ? +(levels[0] / body).toFixed(1) : 0, wordsBySize: sizes,
  };
}

// The collector counts only words inside a capture window, so in page mode the type statistics cover the whole
// document and in screen mode only the one viewport: the same scope as the word count, never a mix.
export function summarizeText(text, mode) {
  const per = text.perWindow.map((w) => w.words);
  const stats = typeStats(text.scopeSizes);
  const small = sum(text.perWindow.map((w) => w.small));
  const smallText = [...text.smallText].sort((a, b) => (a.role === 'explanatory' ? 0 : 1) - (b.role === 'explanatory' ? 0 : 1));
  return {
    textScope: mode === 'screen' ? 'viewport' : 'document', ...stats,
    wordsPerViewport: per, averageWordsPerViewport: Math.round(sum(per) / per.length),
    medianWordsPerViewport: median(per), maxWordsPerViewport: Math.max(...per),
    smallTextShare: sum(per) ? +(small / sum(per)).toFixed(2) : 0,
    smallTextSharePerViewport: text.perWindow.map((w) => (w.words ? +(w.small / w.words).toFixed(2) : 0)),
    smallText,
  };
}

// The hero headline is the largest heading starting in the first window, else the largest non-heading display text there.
export function heroHeadline(heads) {
  const first = [...heads.headings, ...heads.largeTextNotHeading].filter((h) => h.viewport === 1).sort((a, b) => b.px - a.px);
  return first[0] ? { text: first[0].text, words: first[0].words, px: first[0].px } : null;
}

export function summarizeActions(actions) {
  const textFilled = actions.filter((a) => a.filled && !a.iconOnly && !a.inline);
  return {
    filledTextActionsPerViewport: countBy(textFilled, 'windows'),
    primaryActionsPerViewport: countBy(actions.filter((a) => a.role === 'primary'), 'windows'),
    classifiedRoles: countBy(actions.filter((a) => a.role !== 'unclassified'), 'role'),
    targetsUnder44: actions.filter((a) => !a.inline && (a.width < 44 || a.height < 44)),
    actions,
  };
}

export function evidenceCounts(metrics) {
  const lists = ['smallText', 'targetsUnder44', 'actions', 'regions', 'headings', 'largeTextNotHeading'];
  const counts = Object.fromEntries(lists.map((k) => [k, metrics[k].length]));
  const c = metrics.contrast;
  return { ...counts, contrastFailures: c.failures.length, contrastExempt: c.exempt.length, contrastUnknown: c.unknown.length,
    contrastSampled: c.sampled.length, contrastFailCandidates: c.sampled.filter((s) => s.status === 'fail-candidate').length,
    contrastUnsampled: c.unknown.length - c.sampled.length };
}
