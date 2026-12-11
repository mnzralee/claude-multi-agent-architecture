// Slip, critical path, re-forecast and the owner report over a valid timeline.
// The forecast is a deterministic propagation of actuals through depends_on, keeping each item's
// own P50 and P80 durations. External items keep their durations whatever the lane count.
import { parseTime } from './common.mjs';
import { isExternal, statusWord } from './timeline.mjs';

const DAY_MS = 86400000;
const iso = (ms) => new Date(ms).toISOString().replace(/:\d{2}\.\d{3}Z$/, 'Z');

export function criticalPath(items) {
  const flagged = items.filter((i) => i.critical === true).map((i) => i.id);
  if (flagged.length > 0) return new Set(flagged);
  const byId = new Map(items.map((i) => [i.id, i]));
  const end = (i) => parseTime(i.actual_end) || parseTime(i.p80_end);
  let cursor = items.reduce((a, b) => (end(b) > end(a) ? b : a), items[0]);
  const path = new Set();
  while (cursor && !path.has(cursor.id)) {
    path.add(cursor.id);
    const deps = cursor.depends_on.map((d) => byId.get(d)).filter(Boolean);
    cursor = deps.length === 0 ? null : deps.reduce((a, b) => (end(b) > end(a) ? b : a));
  }
  return path;
}

export function slipOf(item, now) {
  const p80 = parseTime(item.p80_end);
  const done = statusWord(item) === 'DONE';
  const end = done ? parseTime(item.actual_end) : now;
  if (end === null) return 0;
  return Math.max(0, Math.round(((end - p80) / DAY_MS) * 100) / 100);
}

export function slipReport(items, now) {
  const critical = criticalPath(items);
  const rows = items.map((i) => ({ id: i.id, slip: slipOf(i, now), critical: critical.has(i.id), external: isExternal(i) }))
    .filter((r) => r.slip > 0);
  return { rows, criticalSlips: rows.filter((r) => r.critical) };
}

function topological(items) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const done = new Set();
  const order = [];
  const visit = (item) => {
    if (done.has(item.id)) return;
    done.add(item.id);
    item.depends_on.map((d) => byId.get(d)).filter(Boolean).forEach(visit);
    order.push(item);
  };
  items.forEach(visit);
  return order;
}

function shiftItem(item, ends, now) {
  const start = parseTime(item.planned_start);
  const dur50 = parseTime(item.p50_end) - start;
  const dur80 = parseTime(item.p80_end) - start;
  const ready50 = Math.max(start, ...item.depends_on.map((d) => ends.get(d).p50));
  const ready80 = Math.max(start, ...item.depends_on.map((d) => ends.get(d).p80));
  return { p50: Math.max(ready50 + dur50, now), p80: Math.max(ready80 + dur80, now) };
}

// Returns the ids whose dates moved; items are updated in place and gain a forecast_history entry.
export function forecast(items, { now, reason }) {
  const ends = new Map();
  const moved = [];
  for (const item of topological(items)) {
    const actual = parseTime(item.actual_end);
    if (statusWord(item) === 'DONE') {
      const at = actual === null ? parseTime(item.p50_end) : actual;
      ends.set(item.id, { p50: at, p80: actual === null ? parseTime(item.p80_end) : actual });
      continue;
    }
    const next = shiftItem(item, ends, now);
    ends.set(item.id, next);
    if (next.p50 === parseTime(item.p50_end) && next.p80 === parseTime(item.p80_end)) continue;
    item.p50_end = iso(next.p50);
    item.p80_end = iso(next.p80);
    item.forecast_history.push({ at: iso(now), reason, p50_end: item.p50_end, p80_end: item.p80_end });
    moved.push(item.id);
  }
  return moved;
}

function nextOpenMilestone(items) {
  const open = items.filter((i) => i.kind === 'milestone' && statusWord(i) !== 'DONE');
  return open.sort((a, b) => parseTime(a.p80_end) - parseTime(b.p80_end))[0] || null;
}

export function report(items, { now, by, openBlocking }) {
  const { rows, criticalSlips } = slipReport(items, now);
  const next = nextOpenMilestone(items);
  const ga = items.find((i) => i.id === 'GA');
  const critical = criticalPath(items);
  const asks = items.filter((i) => isExternal(i) && statusWord(i) !== 'DONE' && critical.has(i.id));
  const outcome = criticalSlips.length === 0 ? 'On plan: no critical-path item has slipped past its P80.' : `Slipping: ${criticalSlips.length} critical-path item(s) past P80, worst ${Math.max(...criticalSlips.map((r) => r.slip))} day(s).`;
  return [
    '# Programme status', '', outcome, '',
    `- Produced by: ${by} at ${iso(now)}`,
    next ? `- Next gate ${next.id}: P50 ${next.p50_end}, P80 ${next.p80_end}` : '- Next gate: none open',
    ga ? `- GA: P50 ${ga.p50_end}, P80 ${ga.p80_end}` : '- GA: no item with id GA',
    `- Open BLOCKING or CRITICAL findings: ${openBlocking}`,
    '', '## Slipped items', ...(rows.length ? rows.map((r) => `- ${r.id}: ${r.slip} day(s)${r.critical ? ', critical path' : ''}${r.external ? ', external' : ''}`) : ['- none']),
    '', '## Supplies needed on the critical path (owner, ops, external)',
    ...(asks.length ? asks.map((i) => `- ${i.id} (${i.owner}): ${i.title}; P80 ${i.p80_end}`) : ['- none']),
    '', '## Calendar', '- Durations are elapsed time on the estimate calendar; external durations are held as stated, never shortened by adding lanes.', '',
  ].join('\n');
}
