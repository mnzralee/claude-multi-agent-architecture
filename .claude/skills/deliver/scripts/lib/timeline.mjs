// Timeline ledger checks. The 14 required keys are the TIMELINE.json keys of references/timeline.md section 1;
// every other key is optional. Checks read field VALUES, not key names.
import { existsSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { parseTime, SHA_RE, commitExists, REPO_ROOT } from './common.mjs';

export const REQUIRED_KEYS = ['id', 'kind', 'title', 'owner', 'depends_on', 'planned_start', 'planned_end',
  'p50_end', 'p80_end', 'status', 'actual_start', 'actual_end', 'slip_days', 'forecast_history'];
export const STATUS_WORDS = ['OPEN', 'ACTIVE', 'BLOCKED', 'DONE'];
// Owners whose items keep their durations whatever the lane count (references/timeline.md section 2).
// [CUSTOMIZE: the owner names your ledger uses for people and teams outside the agent lanes.]
export const EXTERNAL_OWNERS = ['owner', 'ops', 'external'];
const TIERS = ['S', 'F', 'P', 'I', 'M'];
const DAY_MS = 86400000;

export function statusWord(item) {
  return typeof item.status === 'string' ? item.status.split(/\s+/)[0] : '';
}

export function isExternal(item) {
  return item.external === true || EXTERNAL_OWNERS.includes(item.owner);
}

function nonEmptyString(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function checkTimes(item, where) {
  const defects = [];
  const t = {};
  for (const key of ['planned_start', 'planned_end', 'p50_end', 'p80_end']) {
    t[key] = parseTime(item[key]);
    if (t[key] === null) defects.push(`${where}: ${key} "${item[key]}" is not a UTC timestamp`);
  }
  if (t.planned_start !== null && t.planned_end !== null && t.planned_end < t.planned_start) defects.push(`${where}: planned_end ${item.planned_end} is before planned_start ${item.planned_start}`);
  if (t.planned_start !== null && t.p50_end !== null && t.p50_end < t.planned_start) defects.push(`${where}: p50_end ${item.p50_end} is before planned_start ${item.planned_start}`);
  if (t.p50_end !== null && t.p80_end !== null && t.p80_end < t.p50_end) defects.push(`${where}: p80_end ${item.p80_end} is earlier than p50_end ${item.p50_end}`);
  return defects;
}

function checkActuals(item, where) {
  const defects = [];
  const start = item.actual_start === null ? null : parseTime(item.actual_start);
  const end = item.actual_end === null ? null : parseTime(item.actual_end);
  if (item.actual_start !== null && start === null) defects.push(`${where}: actual_start "${item.actual_start}" is neither null nor a UTC timestamp`);
  if (item.actual_end !== null && end === null) defects.push(`${where}: actual_end "${item.actual_end}" is neither null nor a UTC timestamp`);
  if (end !== null && item.actual_start === null) defects.push(`${where}: actual_end is set but actual_start is null`);
  if (start !== null && end !== null && end < start) defects.push(`${where}: actual_end ${item.actual_end} is before actual_start ${item.actual_start}`);
  return defects;
}

function checkHistory(item, where) {
  if (!Array.isArray(item.forecast_history)) return [`${where}: forecast_history is not an array`];
  const defects = [];
  item.forecast_history.forEach((entry, i) => {
    const ok = entry && parseTime(entry.at) !== null && nonEmptyString(entry.reason) && parseTime(entry.p50_end) !== null && parseTime(entry.p80_end) !== null;
    if (!ok) defects.push(`${where}: forecast_history[${i}] needs at, reason, p50_end and p80_end with UTC timestamps`);
  });
  return defects;
}

function checkScalars(item, where) {
  const defects = [];
  if (!['package', 'milestone'].includes(item.kind)) defects.push(`${where}: kind "${item.kind}" is not package or milestone`);
  if (!nonEmptyString(item.title)) defects.push(`${where}: title is empty`);
  if (!nonEmptyString(item.owner)) defects.push(`${where}: owner is empty`);
  if (!STATUS_WORDS.includes(statusWord(item))) defects.push(`${where}: status "${item.status}" does not start with one of ${STATUS_WORDS.join(', ')}`);
  if (typeof item.slip_days !== 'number' || !Number.isFinite(item.slip_days)) defects.push(`${where}: slip_days "${item.slip_days}" is not a finite number`);
  if (item.tier !== undefined && !TIERS.includes(item.tier)) defects.push(`${where}: tier "${item.tier}" is not one of ${TIERS.join(', ')}`);
  return defects;
}

// An external item is marked so, and an orchestrator item is never external.
function checkExternal(item, where) {
  if (item.external === undefined) return [];
  if (typeof item.external !== 'boolean') return [`${where}: external "${item.external}" is not a boolean`];
  if (EXTERNAL_OWNERS.includes(item.owner) && item.external !== true) return [`${where}: owner ${item.owner} is external but external is false`];
  if (item.external === true && item.owner === 'orchestrator') return [`${where}: external is true but owner is orchestrator`];
  return [];
}

function checkArrays(item, where) {
  const defects = [];
  if (item.ui_contract !== undefined && !nonEmptyString(item.ui_contract)) defects.push(`${where}: ui_contract is not a non-empty string`);
  for (const key of ['acceptance', 'contracts', 'evidence', 'layers']) {
    if (item[key] === undefined) continue;
    if (!Array.isArray(item[key]) || item[key].some((v) => !nonEmptyString(v))) defects.push(`${where}: ${key} is not an array of non-empty strings`);
  }
  return defects;
}

function checkItem(item, index) {
  const where = `item ${index} (${item && nonEmptyString(item.id) ? item.id : 'no id'})`;
  if (!item || typeof item !== 'object' || Array.isArray(item)) return [`${where}: not an object`];
  const missing = REQUIRED_KEYS.filter((key) => !(key in item));
  if (missing.length > 0) return [`${where}: missing required key(s) ${missing.join(', ')}`];
  return [...checkScalars(item, where), ...checkTimes(item, where), ...checkActuals(item, where),
    ...checkHistory(item, where), ...checkExternal(item, where), ...checkArrays(item, where)];
}

function checkIds(items) {
  const defects = [];
  const seen = new Set();
  for (const item of items) {
    if (!nonEmptyString(item.id)) { defects.push('an item has an empty id'); continue; }
    if (seen.has(item.id)) defects.push(`duplicate id ${item.id}`);
    seen.add(item.id);
  }
  return { defects, ids: seen };
}

function checkDependencies(items, ids) {
  const defects = [];
  for (const item of items) {
    if (!Array.isArray(item.depends_on)) { defects.push(`${item.id}: depends_on is not an array`); continue; }
    for (const dep of item.depends_on) {
      if (dep === item.id) defects.push(`${item.id}: depends on itself`);
      else if (!ids.has(dep)) defects.push(`${item.id}: depends_on id "${dep}" does not exist`);
    }
  }
  return defects;
}

export function findCycle(items) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const state = new Map();
  const visit = (id, path) => {
    if (state.get(id) === 'done') return null;
    if (state.get(id) === 'open') return [...path, id];
    state.set(id, 'open');
    const deps = (byId.get(id) || { depends_on: [] }).depends_on || [];
    for (const dep of deps.filter((d) => byId.has(d))) {
      const cycle = visit(dep, [...path, id]);
      if (cycle) return cycle;
    }
    state.set(id, 'done');
    return null;
  };
  for (const item of items) {
    const cycle = visit(item.id, []);
    if (cycle) return cycle;
  }
  return null;
}

export function validateTimeline(items) {
  if (!Array.isArray(items)) return ['the ledger is not a JSON array'];
  const itemDefects = items.flatMap((item, i) => checkItem(item, i));
  const { defects: idDefects, ids } = checkIds(items.filter((i) => i && typeof i === 'object'));
  const usable = items.filter((i) => i && Array.isArray(i.depends_on));
  const depDefects = checkDependencies(usable, ids);
  const cycle = depDefects.length === 0 ? findCycle(usable) : null;
  return [...itemDefects, ...idDefects, ...depDefects, ...(cycle ? [`dependency cycle: ${cycle.join(' -> ')}`] : [])];
}

// A WP that builds a screen may not start until the owner approved its UI contract.
export function uiApprovalDefects(items, hasApproval) {
  const started = (i) => statusWord(i) === 'ACTIVE' || statusWord(i) === 'DONE' || i.actual_start !== null;
  return items.filter((i) => typeof i.ui_contract === 'string' && started(i) && !hasApproval(`ui-contract ${i.ui_contract}`))
    .map((i) => `${i.id}: started, but UI contract ${i.ui_contract} has no APPROVALS.md entry with a quoted owner line`);
}

export function evidenceOf(item) {
  const fromStatus = typeof item.status === 'string' ? item.status.split(/\s+/).slice(1).filter((t) => SHA_RE.test(t)) : [];
  return [...fromStatus, ...(Array.isArray(item.evidence) ? item.evidence : [])];
}

// Closure item 1 and lesson L-005: every item DONE, and every DONE item carries resolvable evidence.
function resolves(ref, repos) {
  return SHA_RE.test(ref) ? commitExists(ref, repos) : existsSync(isAbsolute(ref) ? ref : join(REPO_ROOT, ref));
}

function itemClosureDefects(item, repos) {
  if (statusWord(item) !== 'DONE') return [`${item.id}: status "${item.status}" is not DONE`];
  const evidence = evidenceOf(item);
  if (evidence.length === 0) return [`${item.id}: DONE with no evidence (no SHA in status, no evidence array)`];
  return evidence.filter((ref) => !resolves(ref, repos))
    .map((ref) => `${item.id}: evidence "${ref}" is neither a commit git cat-file accepts nor an existing path`);
}

export function closureDefects(items, repos) {
  return items.flatMap((item) => itemClosureDefects(item, repos));
}

export function slipDays(item) {
  const end = parseTime(item.actual_end);
  const p80 = parseTime(item.p80_end);
  if (end === null || p80 === null) return null;
  return Math.round(Math.max(0, (end - p80) / DAY_MS) * 100) / 100;
}

// Closure item 7: the ledger is closed with actuals, and slip_days equals the computed value.
export function closedDefects(items) {
  const defects = [];
  for (const item of items) {
    if (item.actual_start === null || item.actual_end === null) { defects.push(`${item.id}: actual_start or actual_end is null`); continue; }
    const expected = slipDays(item);
    if (expected === null || Math.abs(expected - item.slip_days) > 0.01) defects.push(`${item.id}: slip_days ${item.slip_days} is not the computed ${expected}`);
  }
  return defects;
}
