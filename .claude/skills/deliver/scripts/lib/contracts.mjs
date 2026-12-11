// Contract register ($STATE/CONTRACTS.json) and lane plan ($STATE/PLAN.json) checks.
// `setStatus` is the only writer of CONTRACTS.json (references/integration-lane.md).
import { existsSync } from 'node:fs';
import { git, globToRegExp, replaceAtomically, SHA_RE } from './common.mjs';
import { checkLog } from './evidence.mjs';
import { evidenceOf, statusWord } from './timeline.mjs';

export const ORDER = ['PROPOSED', 'FROZEN', 'PRODUCER-GREEN', 'CONSUMER-GREEN', 'ACCEPTED'];
export const KINDS = ['API', 'schema', 'event', 'chain-abi', 'metrics', 'storage'];
const SERIALIZE = [/(^|\/)container\.ts$/, /(^|\/)index\.ts$/, /(^|\/)schema\.prisma$/, /(^|\/)eslint\.config\.(js|mjs)$/,
  /(^|\/)package\.json$/, /(^|\/)CLAUDE[^/]*\.md$/, /^\.claude\/rules\/[^/]+\.md$/, /\/workrecords\/work-record-[^/]+\.md$/];

function stringList(value) {
  return Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'string' && v.trim() !== '');
}

function checkEntry(entry, where) {
  const defects = [];
  if (!KINDS.includes(entry.kind)) defects.push(`${where}: kind "${entry.kind}" is not one of ${KINDS.join(', ')}`);
  for (const key of ['producer_lane', 'producer_test', 'consumer_test', 'fixture']) {
    if (typeof entry[key] !== 'string' || entry[key].trim() === '') defects.push(`${where}: ${key} is empty`);
  }
  if (!stringList(entry.consumer_lanes)) defects.push(`${where}: consumer_lanes is not a non-empty list`);
  if (!ORDER.includes(entry.status)) defects.push(`${where}: status "${entry.status}" is not one of ${ORDER.join(', ')}`);
  const paths = entry.paths || {};
  if (!stringList(paths.producer) || !stringList(paths.consumer)) defects.push(`${where}: paths.producer and paths.consumer must both list globs`);
  if (!Array.isArray(entry.history)) defects.push(`${where}: history is not an array`);
  return defects;
}

export function validateRegister(register) {
  if (!register || !Array.isArray(register.contracts)) return ['CONTRACTS.json has no "contracts" array'];
  const seen = new Set();
  const defects = [];
  register.contracts.forEach((entry, i) => {
    const where = `contract ${entry && entry.id ? entry.id : `#${i}`}`;
    if (!entry || typeof entry.id !== 'string' || entry.id === '') { defects.push(`${where}: no id`); return; }
    if (seen.has(entry.id)) defects.push(`${where}: duplicate id`);
    seen.add(entry.id);
    defects.push(...checkEntry(entry, where));
  });
  return defects;
}

export function acceptedDefects(register) {
  const defects = [];
  for (const entry of register.contracts) {
    if (entry.status !== 'ACCEPTED') { defects.push(`${entry.id}: status ${entry.status}, not ACCEPTED`); continue; }
    const last = entry.history[entry.history.length - 1];
    if (!last || last.to !== 'ACCEPTED') defects.push(`${entry.id}: no history entry records the move to ACCEPTED`);
    else defects.push(...checkLog(last.evidence).map((d) => `${entry.id}: ${d}`));
  }
  return defects;
}

function expectedCommand(entry, to) {
  if (to === 'PRODUCER-GREEN') return entry.producer_test;
  if (to === 'CONSUMER-GREEN') return entry.consumer_test;
  return null;
}

// Forward one step at a time; PROPOSED from anywhere re-opens a changed contract.
export function transitionDefects(entry, to, evidence) {
  if (!ORDER.includes(to)) return [`status "${to}" is not one of ${ORDER.join(', ')}`];
  const from = ORDER.indexOf(entry.status);
  if (to !== 'PROPOSED' && ORDER.indexOf(to) !== from + 1) return [`${entry.id}: ${entry.status} to ${to} skips or reverses a status; next is ${ORDER[from + 1] || 'none'}`];
  if (to === 'PROPOSED' || to === 'FROZEN') return existsSync(evidence) ? [] : [`evidence file missing: ${evidence}`];
  return checkLog(evidence, { cmd: expectedCommand(entry, to) || undefined }).map((d) => `${entry.id}: ${d}`);
}

export function setStatus(path, register, { id, to, evidence, sha }) {
  const entry = register.contracts.find((c) => c.id === id);
  if (!entry) return [`contract ${id} is not in ${path}`];
  if (sha !== undefined && !SHA_RE.test(sha)) return [`--sha "${sha}" is not a 40-hex commit`];
  const defects = transitionDefects(entry, to, evidence);
  if (defects.length > 0) return defects;
  entry.history.push({ at: new Date().toISOString(), from: entry.status, to, evidence, sha: sha || null });
  entry.status = to;
  entry.evidence = [...(Array.isArray(entry.evidence) ? entry.evidence : []), evidence];
  replaceAtomically(path, `${JSON.stringify(register, null, 2)}\n`);
  return [];
}

function touchedPaths(sha, repos) {
  for (const repo of repos) {
    const out = git(repo, ['show', '--name-only', '--format=', sha]);
    if (out.code === 0) return out.stdout.split('\n').filter(Boolean);
  }
  return [];
}

export function contractsTouched(item, register, repos) {
  const declared = new Set(Array.isArray(item.contracts) ? item.contracts : []);
  const files = evidenceOf(item).filter((ref) => SHA_RE.test(ref)).flatMap((sha) => touchedPaths(sha, repos));
  for (const entry of register.contracts) {
    const globs = [...entry.paths.producer, ...entry.paths.consumer].map(globToRegExp);
    if (files.some((file) => globs.some((re) => re.test(file)))) declared.add(entry.id);
  }
  return [...declared];
}

// a WP that touches a contract cannot be DONE until that contract is ACCEPTED.
export function handoffDefects(items, register, repos) {
  const byId = new Map(register.contracts.map((c) => [c.id, c]));
  const defects = [];
  for (const item of items.filter((i) => statusWord(i) === 'DONE')) {
    for (const id of contractsTouched(item, register, repos)) {
      const entry = byId.get(id);
      if (!entry) defects.push(`${item.id}: names contract ${id}, which is not in the register`);
      else if (entry.status !== 'ACCEPTED') defects.push(`${item.id}: DONE but contract ${id} is ${entry.status}, not ACCEPTED`);
    }
  }
  return defects;
}

function overlap(a, b) {
  return a === b || (a.endsWith('/') && b.startsWith(a)) || (b.endsWith('/') && a.startsWith(b));
}

function parallelPairs(lanes) {
  return lanes.flatMap((a, i) => lanes.slice(i + 1)
    .filter((b) => a.parallel_group && a.parallel_group === b.parallel_group)
    .map((b) => [a, b]));
}

function pairDefects([a, b]) {
  const isSerial = (f) => SERIALIZE.some((re) => re.test(f));
  const shared = a.files.flatMap((fa) => b.files.filter((fb) => overlap(fa, fb)).map((fb) => (fa === fb ? fa : `${fa} and ${fb}`)));
  const defects = shared.map((f) => `lanes ${a.id} and ${b.id} run in parallel and both plan ${f}`);
  const serialA = a.files.filter(isSerial);
  if (serialA.length > 0 && b.files.some(isSerial)) defects.push(`lanes ${a.id} and ${b.id} run in parallel and both plan an always-serialize file (${serialA.join(', ')})`);
  return defects;
}

function laneFileDefects(lanes) {
  return parallelPairs(lanes).flatMap(pairDefects);
}

function laneHasTests(entry, laneId, lane) {
  if (!lane) return [`${entry.id}: lane ${laneId} is not in PLAN.json`];
  return [entry.producer_test, entry.consumer_test].filter((cmd) => !lane.acceptance.includes(cmd))
    .map((cmd) => `${entry.id}: lane ${laneId} acceptance lacks "${cmd}"`);
}

function laneContractDefects(lanes, register) {
  const byId = new Map(lanes.map((lane) => [lane.id, lane]));
  return register.contracts.flatMap((entry) => [entry.producer_lane, ...entry.consumer_lanes]
    .flatMap((laneId) => laneHasTests(entry, laneId, byId.get(laneId))));
}

export function lanesDefects(plan, register) {
  if (!plan || !Array.isArray(plan.lanes) || plan.lanes.length === 0) return ['PLAN.json has no "lanes" array'];
  const shape = plan.lanes.flatMap((lane, i) => (lane && typeof lane.id === 'string' && stringList(lane.files) && Array.isArray(lane.acceptance)
    ? [] : [`lane #${i}: needs id, a non-empty files list and an acceptance list`]));
  if (shape.length > 0) return shape;
  return [...laneFileDefects(plan.lanes), ...(register ? laneContractDefects(plan.lanes, register) : [])];
}
