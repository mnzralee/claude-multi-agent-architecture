// session-cost.mjs --self-test: the transcript form (references/dispatch.md section 2, "Session-start budget"), and the budget and project
// subcommands. Every case runs the real CLI on planted files under the harness folder.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHarness, TRANSCRIPT_HUMAN_ROLE } from './harness.mjs';

const use = (name) => JSON.stringify({ message: { content: [{ type: 'tool_use', name }] } });
const res = (text) => JSON.stringify({ message: { content: [{ type: 'tool_result', content: text }] } });
const readIf = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');
const jsonl = (rows) => `${rows.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n')}\n`;

function transcriptChecks(h) {
  const cost = ({ label, lines, code, needle }) => h.cli(label, 'session-cost.mjs')([h.file(`t-${code}-${label.length}.jsonl`, jsonl(lines))], code, needle);
  const out = cost({ label: 'two calls then a dispatch', lines: [use('Read'), res('abcd'), use('Bash'), res('xy'), use('Workflow'), use('Read'), res('zzzz')], code: 0 });
  const seen = out.stdout.trim();
  h.green('two calls then a dispatch counts 2 calls and 6 bytes', seen === '{"callsBefore":2,"bytesBefore":6,"dispatched":true}' ? [] : [`stdout ${seen}`]);
  cost({ label: 'no dispatch is red', lines: [use('Read'), res('abcd')], code: 1, needle: 'no Task, Agent or Workflow dispatch found' });
  cost({ label: 'unparsable line is red', lines: ['{"message":', use('Agent')], code: 1, needle: 'unparsable JSON' });
  const leak = cost({ label: 'an unparsable transcript line', lines: [use('Read'), '{"message": PLANTEDline}', use('Agent')], code: 1, needle: 'line 2: unparsable JSON' });
  h.green('the unparsable transcript line reaches no output', `${leak.stdout}${leak.stderr}`.includes('PLANTED') ? ['the line was echoed'] : []);
}

const turn = (requestId, [input, creation, read, output], timestamp = '2026-10-22T01:00:00.000Z') => ({ type: 'assistant', requestId, timestamp,
  message: { usage: { input_tokens: input, cache_creation_input_tokens: creation, cache_read_input_tokens: read, output_tokens: output } } });

// Two agents; agent A repeats request r1 (the streamed copy carries the final output count) and has r2.
function plantRun(h, name, { journal = true } = {}) {
  if (journal) {
    h.file(`${name}/journal.jsonl`, jsonl([{ type: 'launched' }, { type: 'started', agentId: 'aaa1', label: 'fix:A' },
      { type: 'started', agentId: 'bbb2', label: 'verify:L' }, { type: 'result', agentId: 'aaa1' }, { type: 'result', agentId: 'bbb2' }]));
  }
  h.file(`${name}/agent-aaa1.jsonl`, jsonl([{ type: TRANSCRIPT_HUMAN_ROLE, timestamp: '2026-10-22T09:00:00.000Z' }, turn('r1', [2, 100, 1000, 5]),
    turn('r1', [2, 100, 1000, 50]), turn('r2', [3, 10, 2000, 7], '2026-10-22T03:30:00.000Z')]));
  h.file(`${name}/agent-aaa1.meta.json`, { agentType: 'implementer' });
  h.file(`${name}/agent-bbb2.jsonl`, jsonl([turn('r3', [1, 0, 500, 9], '2026-10-22T02:00:00.000Z')]));
  h.file(`${name}/agent-bbb2.meta.json`, { agentType: 'verifier' });
  return join(h.dir, name);
}

function rowDefects(row) {
  const [a, b] = row.agents || [];
  const want = { round: 'R1', lane: 'documents', processed: 3616 };
  const defects = Object.entries(want).filter(([k, v]) => row[k] !== v).map(([k, v]) => `${k} ${row[k]}, want ${v}`);
  const aWant = { agentId: 'aaa1', label: 'fix:A', agentType: 'implementer', turns: 2, new: 5, cache_creation: 110, cache_read: 3000, output: 57, processed: 3115 };
  for (const [k, v] of Object.entries(aWant)) if (!a || a[k] !== v) defects.push(`agent A ${k} ${a && a[k]}, want ${v}`);
  if (!b || b.label !== 'verify:L' || b.agentType !== 'verifier' || b.processed !== 501) defects.push(`agent B ${JSON.stringify(b)}`);
  if (typeof row.utc !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(row.utc)) defects.push(`utc ${row.utc}`);
  return defects;
}

function budgetChecks(h) {
  const run = plantRun(h, 'run');
  const out = join(h.dir, 'BUDGET.jsonl');
  const budget = ({ label, args, code, needle }) => h.cli(label, 'session-cost.mjs')(['budget', ...args], code, needle);
  const flags = (dir, round) => ['--run', dir, '--round', round, '--lane', 'documents', '--out', out];
  budget({ label: 'a planted run appends one row', args: flags(run, 'R1'), code: 0 });
  const first = readIf(out);
  const lines = first.split('\n').filter(Boolean);
  const row = lines.length === 1 ? JSON.parse(lines[0]) : {};
  h.green('one row, a repeated requestId counted once, label from the journal, type from meta', lines.length === 1 ? rowDefects(row) : [`${lines.length} rows`]);
  const stamped = row.utc === '2026-10-22T03:30:00Z' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(row.appended_utc);
  h.green('utc is the newest assistant turn time and appended_utc the append time', stamped ? [] : [`utc ${row.utc}, appended_utc ${row.appended_utc}`]);
  budget({ label: 'a second round appends', args: flags(run, 'R2'), code: 0 });
  const after = readIf(out);
  h.green('the earlier bytes are kept after an append', after.startsWith(first) && after.split('\n').filter(Boolean).length === 2 ? [] : ['earlier bytes changed or row count wrong']);
  budget({ label: 'the same round and lane twice', args: flags(run, 'R1'), code: 1, needle: 'already holds round R1' });
  budget({ label: 'a run with no journal', args: flags(plantRun(h, 'nojournal', { journal: false }), 'R3'), code: 1, needle: 'journal.jsonl' });
  const bad = plantRun(h, 'unparsable');
  h.file('unparsable/agent-bbb2.jsonl', '{"type":"assistant",\n');
  budget({ label: 'an unparsable transcript line', args: flags(bad, 'R4'), code: 1, needle: 'unparsable JSON' });
  h.green('a refused append leaves the file unchanged', readIf(out) === after ? [] : ['file changed']);
  budget({ label: 'no --out', args: ['--run', run, '--round', 'R5', '--lane', 'documents'], code: 2, needle: '--out' });
  budget({ label: 'the usage names the comma list of runs', args: ['--round', 'R5'], code: 2, needle: '--run <workflow run dir>[,<workflow run dir>...]' });
  guardChecks(h, run);
}

// A stopped run and its continuation make one row; parse defects and the lock.
function guardChecks(h, run) {
  const budget = (label, args) => (code, needle) => h.cli(label, 'session-cost.mjs')(['budget', ...args], code, needle);
  h.file('run-b/journal.jsonl', jsonl([{ type: 'started', agentId: 'ccc3', label: 'verify:L' }, { type: 'result', agentId: 'ccc3' }]));
  h.file('run-b/agent-ccc3.jsonl', jsonl([turn('r9', [4, 0, 100, 1], '2026-10-22T04:00:00.000Z')]));
  h.file('run-b/agent-ccc3.meta.json', { agentType: 'verifier' });
  const out = join(h.dir, 'BUDGET-2.jsonl');
  const flags = (dirs) => ['--run', dirs, '--round', 'R9', '--lane', 'documents', '--out', out];
  budget('two runs of one round', flags(`${run},${join(h.dir, 'run-b')}`))(0);
  const rows = readIf(out).split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const one = rows.length === 1 && rows[0].runs.length === 2 && rows[0].agents.length === 3 && rows[0].processed === 3720 && rows[0].agents[2].run === join(h.dir, 'run-b');
  h.green('the two runs make one row with runs, every agent and the summed tokens', one ? [] : [JSON.stringify(rows).slice(0, 300)]);
  h.green('utc is the newest turn across both runs', rows.length === 1 && rows[0].utc === '2026-10-22T04:00:00Z' ? [] : ['utc is not 04:00']);
  budget('a second row for the same round is refused', flags(join(h.dir, 'run-b')))(1, 'already holds round R9');
  const corrupt = plantRun(h, 'corrupt');
  h.file('corrupt/agent-bbb2.jsonl', jsonl([turn('r3', [1, 0, 500, 9]), '{"type":"assistant","x": PLANTEDturn}', turn('r4', [1, 0, 1, 1])]));
  const leak = budget('a corrupt middle transcript line', ['--run', corrupt, '--round', 'R10', '--lane', 'documents', '--out', out])(1, 'line 2: unparsable JSON');
  h.green('the corrupt transcript line reaches no output', `${leak.stdout}${leak.stderr}`.includes('PLANTED') ? ['the line was echoed'] : []);
  const locked = join(h.dir, 'BUDGET-L.jsonl');
  mkdirSync(`${locked}.lock`);
  budget('a held lock refuses the budget append', ['--run', run, '--round', 'R11', '--lane', 'documents', '--out', locked])(1, 'BUDGET-L.jsonl.lock');
  h.green('a refused budget append under a held lock writes nothing', existsSync(locked) ? ['the file was written'] : []);
}

const brow = (utc, processed) => ({ round: `R-${utc}`, lane: 'documents', utc, processed, agents: [] });

function projectChecks(h) {
  const file = h.file('P-BUDGET.jsonl', jsonl([brow('2026-10-22T01:00:00Z', 1000), brow('2026-10-21T01:00:00Z', 3000)]));
  const project = ({ label, lanes, daily, code, needle }) => h.cli(label, 'session-cost.mjs')(['project', '--budget-file', file, '--lanes', lanes, '--daily', String(daily), '--now', '2026-10-22T12:00Z'], code, needle);
  const has = (label, out, text) => h.green(label, out.stdout.includes(text) ? [] : [`no "${text}" in ${out.stdout.slice(0, 300)}`]);
  const one = project({ label: 'a lane with rows', lanes: 'documents', daily: 10 ** 12, code: 0 });
  has('the lane mean comes from its rows', one, 'lane documents: mean 2000 processed tokens per round over 2 row(s)');
  has('only the current UTC day counts as spent', one, 'spent today 2026-10-22: 1000');
  const seed = project({ label: 'a lane with no rows', lanes: 'backend', daily: 10 ** 12, code: 0 });
  has('a lane with no rows uses and names the seed', seed, 'lane backend: mean 127000000 processed tokens per round (seed');
  const two = project({ label: 'two lanes at exactly the daily limit', lanes: 'documents,backend', daily: 127003000, code: 0 });
  has('two lanes add', two, 'projection documents,backend: 127002000');
  project({ label: 'one token over the daily limit', lanes: 'documents,backend', daily: 127002999, code: 1, needle: 'exceeds --daily 127002999' });
  project({ label: 'an unknown lane', lanes: 'nowhere', daily: 10 ** 12, code: 2, needle: 'lane nowhere has neither rows nor a seed' });
  h.cli('no flags', 'session-cost.mjs')(['project'], 2, 'Fan-out budget');
}

export function runSessionCostSelfTest() {
  const h = createHarness('cost');
  transcriptChecks(h);
  budgetChecks(h);
  projectChecks(h);
  return h.finish();
}
