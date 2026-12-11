// The token budget (references/round.md, I-7): one BUDGET.jsonl row per round from the
// round's workflow run folders, and a projection of the next rounds against a daily token limit. processed = input +
// cache creation + cache read tokens, per assistant turn, de-duplicated by requestId. Host capacity is not judged here.
import { existsSync } from 'node:fs';
import { appendJsonRows, finish, parseTime, readJson, readJsonLines, UsageError, utcNow } from './common.mjs';
import { metaPath, readJournal, transcriptIds, transcriptPath } from './runfolder.mjs';

// Mean processed tokens per round by lane, measured over one project's rounds before a lane has rows of its own
// (references/timeline.md section 3). [CUSTOMIZE: replace with your own lane names and means once BUDGET.jsonl
// holds a few rounds per lane; a lane with rows always uses its rows.]
export const SEED_MEANS = Object.freeze({ backend: 127000000, frontend: 234000000, testing: 76000000, documents: 114000000, infrastructure: 139000000 });
const SEED_SOURCE = 'the measured seed in lib/budget.mjs SEED_MEANS';

export const BUDGET_USAGE = `session-cost.mjs budget --run <workflow run dir>[,<workflow run dir>...] --round <label> --lane <lane> --out <BUDGET.jsonl>
    run once per round, after its last run: a stopped run and its continue runs go in one comma list and make one row
    { round, lane, utc, appended_utc, runs, processed, agents: [...] }. utc is the newest assistant turn time in the
    runs (when the tokens were spent), appended_utc the time of the append. A second row for the same round and lane
    is refused, a held BUDGET.jsonl.lock is refused, and earlier bytes are never rewritten
  session-cost.mjs project --budget-file <BUDGET.jsonl> --lanes <lane>[,<lane>] --daily <tokens> [--now <UTC>]
    each lane's mean processed tokens per round (its rows, else the seed of ${SEED_SOURCE}),
    the tokens spent on the current UTC day, and exit 1 when spent plus projection exceeds --daily.
    The budget file must exist (create it empty first). Host capacity is not judged here: see the
    host-capacity step of references/dispatch.md "Fan-out budget".`;

function required(args, command, names) {
  const out = {};
  for (const name of names) {
    const value = args.flags[name];
    if (typeof value !== 'string' || value === '') throw new UsageError(`${command} needs --${name} <value>.\n${BUDGET_USAGE}`);
    out[name] = value;
  }
  return out;
}

// The last copy of a streamed turn carries its final output count, so a later copy replaces an earlier one.
// A turn with no requestId is counted on its own.
function turnsOf(entries) {
  const byRequest = new Map();
  entries.forEach((e, i) => {
    const usage = e && e.type === 'assistant' && e.message && e.message.usage;
    if (usage) byRequest.set(typeof e.requestId === 'string' ? e.requestId : `line ${i + 1}`, usage);
  });
  return [...byRequest.values()];
}

function tally(usages, label, defects) {
  const sum = (key) => usages.reduce((n, u) => n + (u[key] === undefined ? 0 : u[key]), 0);
  const t = { turns: usages.length, new: sum('input_tokens'), cache_creation: sum('cache_creation_input_tokens'), cache_read: sum('cache_read_input_tokens'), output: sum('output_tokens') };
  t.processed = t.new + t.cache_creation + t.cache_read;
  if (!Object.values(t).every(Number.isFinite)) defects.push(`${label}: a usage field is not a number`);
  return t;
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isoSeconds = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');

function agentTypeOf(dir, id, defects) {
  const path = metaPath(dir, id);
  if (!existsSync(path)) { defects.push(`${path} does not exist`); return null; }
  const meta = readJson(path);
  defects.push(...meta.defects);
  if (meta.defects.length > 0) return null;
  if (isObject(meta.value) && typeof meta.value.agentType === 'string' && meta.value.agentType !== '') return meta.value.agentType;
  defects.push(`${path} names no agentType`);
  return null;
}

// The times of the assistant turns, when the tokens were spent; other entries are not spend.
function turnTimes(entries) {
  return entries.filter((e) => isObject(e) && e.type === 'assistant').map((e) => parseTime(e.timestamp)).filter((t) => t !== null);
}

function agentRow(run, { id, label }, defects) {
  const agentType = agentTypeOf(run, id, defects);
  const transcript = readJsonLines(transcriptPath(run, id));
  defects.push(...transcript.defects);
  const row = { run, agentId: id, label, agentType, ...tally(turnsOf(transcript.rows), `agent-${id}.jsonl`, defects) };
  return { row, times: turnTimes(transcript.rows) };
}

function runAgents(run, defects) {
  const journal = readJournal(run);
  if (journal.defects.length > 0) { defects.push(...journal.defects); return []; }
  const ids = transcriptIds(run);
  defects.push(...ids.filter((id) => !journal.started.has(id)).map((id) => `${run}: agent-${id}.jsonl has no "started" line in journal.jsonl`));
  for (const id of journal.started.keys()) if (!ids.includes(id)) defects.push(`agent ${id} started in journal.jsonl but ${run} has no agent-${id}.jsonl`);
  return ids.filter((id) => journal.started.has(id)).map((id) => agentRow(run, { id, label: journal.started.get(id) }, defects));
}

// One row for every run of a round: a stopped run and its continue runs are one round's cost.
export function budgetRow({ runs, round, lane, appendedUtc }) {
  const defects = [];
  const agents = runs.flatMap((run) => runAgents(run, defects));
  if (defects.length > 0) return { row: null, defects };
  const times = agents.flatMap((a) => a.times);
  if (times.length === 0) return { row: null, defects: [`no assistant turn in ${runs.join(', ')} carries a timestamp`] };
  const utc = isoSeconds(times.reduce((a, b) => Math.max(a, b)));
  const rows = agents.map((a) => a.row);
  return { row: { round, lane, utc, appended_utc: appendedUtc, runs, processed: rows.reduce((n, a) => n + a.processed, 0), agents: rows }, defects: [] };
}

function oneRowPerRound(out) {
  return (existing, rows) => {
    const [row] = rows;
    const held = existing.some((r) => isObject(r) && r.round === row.round && r.lane === row.lane);
    return held ? { rows: [], defects: [`${out} already holds round ${row.round} of lane ${row.lane}; one row per round`], notes: [] } : { rows, defects: [], notes: [] };
  };
}

function runDirs(text) {
  const runs = text.split(',').map((r) => r.trim());
  if (runs.some((r) => r === '')) throw new UsageError(`--run has an empty run folder in its list.\n${BUDGET_USAGE}`);
  const twice = runs.find((r, i) => runs.indexOf(r) !== i);
  if (twice !== undefined) throw new UsageError(`--run names ${twice} twice`);
  return runs;
}

export function budgetCommand(args) {
  const f = required(args, 'budget', ['run', 'round', 'lane', 'out']);
  const { row, defects } = budgetRow({ runs: runDirs(f.run), round: f.round, lane: f.lane, appendedUtc: isoSeconds(Date.now()) });
  if (defects.length > 0) return finish('budget', defects);
  const out = appendJsonRows(f.out, [row], oneRowPerRound(f.out));
  return finish('budget', out.defects, out.defects.length > 0 ? [] : [`round ${row.round} lane ${row.lane}: ${row.runs.length} run(s), ${row.agents.length} agent(s), ${row.processed} processed tokens`]);
}

function rowShapeDefects(row, i) {
  const ok = row && typeof row.lane === 'string' && Number.isFinite(row.processed) && row.processed >= 0 && parseTime(row.utc) !== null;
  return ok ? [] : [`budget row ${i + 1} lacks a lane, a processed count of 0 or more, or a UTC time`];
}

function laneMean(rows, lane) {
  const mine = rows.filter((r) => r.lane === lane);
  if (mine.length > 0) {
    const mean = Math.round(mine.reduce((n, r) => n + r.processed, 0) / mine.length);
    return { mean, line: `lane ${lane}: mean ${mean} processed tokens per round over ${mine.length} row(s)` };
  }
  if (!Object.hasOwn(SEED_MEANS, lane)) throw new UsageError(`lane ${lane} has neither rows nor a seed (seeded lanes: ${Object.keys(SEED_MEANS).join(', ')})`);
  return { mean: SEED_MEANS[lane], line: `lane ${lane}: mean ${SEED_MEANS[lane]} processed tokens per round (seed, ${SEED_SOURCE})` };
}

function dailyLimit(text) {
  const daily = Number(text);
  if (!Number.isSafeInteger(daily) || daily <= 0) throw new UsageError(`--daily must be a positive whole number of tokens, got ${text}`);
  return daily;
}

export function projectCommand(args) {
  const f = required(args, 'project', ['budget-file', 'lanes', 'daily']);
  const daily = dailyLimit(f.daily);
  const lanes = f.lanes.split(',').map((l) => l.trim());
  if (lanes.some((l) => l === '')) throw new UsageError(`--lanes has an empty lane name: ${f.lanes}`);
  if (!existsSync(f['budget-file'])) throw new UsageError(`unreadable input: ${f['budget-file']} does not exist`);
  const { rows, defects } = readJsonLines(f['budget-file']);
  const shape = [...defects, ...rows.flatMap(rowShapeDefects)];
  if (shape.length > 0) return finish('project', shape);
  const means = lanes.map((lane) => laneMean(rows, lane));
  const day = new Date(utcNow(args.flags)).toISOString().slice(0, 10);
  const spent = rows.filter((r) => r.utc.slice(0, 10) === day).reduce((n, r) => n + r.processed, 0);
  const projection = means.reduce((n, m) => n + m.mean, 0);
  const notes = [...means.map((m) => m.line), `spent today ${day}: ${spent}`, `projection ${lanes.join(',')}: ${projection}`, `spent plus projection: ${spent + projection} against --daily ${daily}`];
  const over = spent + projection > daily ? [`spent ${spent} plus projection ${projection} is ${spent + projection}, which exceeds --daily ${daily}`] : [];
  return finish('project', over, notes);
}
