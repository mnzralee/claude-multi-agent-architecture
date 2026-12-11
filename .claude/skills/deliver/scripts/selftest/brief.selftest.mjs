// brief.mjs --self-test: a brief only counts when a prompt-writer return in a journal produced it.
import { join } from 'node:path';
import { mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { createHarness } from './harness.mjs';
import { parseArgs, sha256, UsageError } from '../lib/common.mjs';

const MARKER = 'PLANTEDJOURNAL7';
const STACK_FRAME = /^\s+at /m;
const OUTSIDE = 'journal is outside the workflow runs root';
// every journal sits in a workflow run folder under a planted home, whose runs root is
// <h.dir>/home/.claude/projects. brief.mjs hands this self-test an in-process hook that sets
// that root, and the checks run through its handlers; without the hook they spawn the CLI with HOME, as before.
const WORKFLOWS = 'home/.claude/projects/p/s/subagents/workflows';
const RUN = `${WORKFLOWS}/wf_t`;
const cli = (h, label) => h.brief(label);
const forgedHome = (h, label) => h.cli(label, 'brief.mjs', { HOME: join(h.dir, 'home') });

// One handler call with stdout and stderr captured; a UsageError is status 2, as main() in lib/common.mjs maps it.
function inProcess(handlers, [command, ...rest]) {
  const out = { status: null, stdout: '', stderr: '' };
  const saved = { stdout: process.stdout.write, stderr: process.stderr.write };
  process.stdout.write = (chunk) => { out.stdout += String(chunk); return true; };
  process.stderr.write = (chunk) => { out.stderr += String(chunk); return true; };
  try {
    if (typeof handlers[command] !== 'function') throw new UsageError(`unknown or missing subcommand ${command}`);
    out.status = handlers[command](parseArgs(rest));
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    process.stderr.write(`USAGE ${error.message}\n`);
    out.status = 2;
  } finally {
    process.stdout.write = saved.stdout;
    process.stderr.write = saved.stderr;
  }
  return out;
}

// The runner every check below uses: in-process under the hook, else the spawned CLI with HOME at the planted home.
function briefRunner(h, hook) {
  const hooked = hook !== null && typeof hook === 'object' && typeof hook.setRunsRoot === 'function' && hook.handlers !== null && typeof hook.handlers === 'object';
  h.green('brief.mjs hands its self-test the runs-root hook', hooked ? [] : ['runBriefSelfTest got no { handlers, setRunsRoot } hook']);
  if (!hooked) return (label) => forgedHome(h, label);
  hook.setRunsRoot(join(h.dir, 'home', '.claude', 'projects'));
  return (label) => (args, wantCode, needle) => {
    const out = inProcess(hook.handlers, args);
    const ok = out.status === wantCode && (!needle || out.stderr.includes(needle));
    h.green(`in-process brief.mjs ${args[0]}: ${label} exits ${wantCode}`, ok ? [] : [`status ${out.status}, stderr ${out.stderr.slice(0, 300)}`]);
    return out;
  };
}

function journal(h) {
  const lines = [
    { type: 'started', agentId: 'aa11', label: 'brief:backend', phase: 'Brief' },
    { type: 'result', agentId: 'aa11', result: { status: 'DONE', brief: 'Fix WP-1. Acceptance: npx vitest run a.spec.ts; expect EXIT=0.\n' } },
    { type: 'result', agentId: 'bb22', result: { status: 'DONE', brief: 'Typed by a general seat.\n' } },
    { type: 'result', agentId: 'cc33', result: { status: 'DONE', brief: 'Verify round r1.\n' } },
    { type: 'result', agentId: 'dd44', result: { status: 'DONE', brief: 'Review round r1.\n' } },
  ];
  const path = h.file(`${RUN}/journal.jsonl`, `${lines.map((l) => JSON.stringify(l)).join('\n')}\n`);
  h.file(`${RUN}/agent-aa11.meta.json`, { agentType: 'prompt-writer' });
  h.file(`${RUN}/agent-bb22.meta.json`, { agentType: 'general-purpose' });
  h.file(`${RUN}/agent-cc33.meta.json`, { agentType: 'prompt-writer' });
  h.file(`${RUN}/agent-dd44.meta.json`, { agentType: 'prompt-writer' });
  return path;
}

function buildAndCheck(h, path) {
  const good = join(h.dir, 'briefs', 'wp1.md');
  h.file('briefs/.keep', '');
  cli(h, 'build from a prompt-writer return')(['build', '--journal', path, '--agent', 'aa11', '--out', good], 0);
  cli(h, 'engineered brief')(['check', good], 0);
  const general = cli(h, 'build from a general seat')(['build', '--journal', path, '--agent', 'bb22', '--out', join(h.dir, 'x.md')], 1, 'not prompt-writer');
  h.green('the agent type read from a meta file is named by length only', general.stderr.includes('general-purpose') ? ['the agent type was echoed'] : []);
  const forged = h.file('forged.md', `Engineered-by: prompt-writer\nJournal: ${path}\nAgent: ee55\nReturn-SHA256: ${sha256('x')}\n---\nHand-typed brief.\n`);
  cli(h, 'hand-typed brief with the header')(['check', forged], 1, 'is not in this run');
  const header = readFileSync(good, 'utf8').split('---\n')[0];
  const tampered = h.file('tampered.md', `${header}---\nFix WP-1 differently.\n`);
  cli(h, 'engineered brief edited afterwards')(['check', tampered], 1, 'body differs');
  cli(h, 'brief with no header')(['check', h.file('plain.md', 'Just a prompt.\n')], 1, 'no prompt-writer header');
  return good;
}

function workflow(h, path, good) {
  const verify = join(h.dir, 'briefs', 'verify.md');
  const review = join(h.dir, 'briefs', 'review.md');
  cli(h, 'build verify brief')(['build', '--journal', path, '--agent', 'cc33', '--out', verify], 0);
  cli(h, 'build review brief')(['build', '--journal', path, '--agent', 'dd44', '--out', review], 0);
  const seats = h.file('seats.json', [{ id: 'wp1', brief: good, agentType: 'backend-impl', model: 'sonnet', effort: 'high' }]);
  const prefix = h.file('briefs/PREFIX-backend.md', 'Programme preamble.\n');
  const out = join(h.dir, 'round.js');
  const config = ({ label, seatsFile, target, code, needle }) => cli(h, label)(['config', '--round', 'r1', '--prefix', prefix, '--seats', seatsFile, '--verify', verify, '--review', review, '--out', target], code, needle);
  config({ label: 'workflow from engineered briefs', seatsFile: seats, target: out, code: 0 });
  cli(h, 'generated workflow')(['check-workflow', out, join(h.dir, 'briefs')], 0);
  const fixCall = readFileSync(out, 'utf8').split('\n').filter((l) => l.includes("label: 'fix:'") || l.includes('agent(C.prefix + s.task')).join('\n');
  const tdd = readFileSync(out, 'utf8');
  h.green('every fix seat prompt in the generated workflow carries the two-commit rule',
    tdd.includes('The two-commit rule for agent work') && tdd.includes('commit the test alone') && /agent\(C\.prefix \+ s\.task \+ TDD_RULE/.test(fixCall) ? [] : ['the fix seat prompt lacks the two-commit rule']);
  const text = readFileSync(out, 'utf8').replace('Fix WP-1.', 'Fix WP-1 quickly.');
  writeFileSync(join(h.dir, 'edited.js'), text);
  const edited = cli(h, 'workflow task edited after generation is named by index and length')(['check-workflow', join(h.dir, 'edited.js'), join(h.dir, 'briefs')], 1, 'task 0 (');
  h.green('the edited task text reaches no output', `${edited.stdout}${edited.stderr}`.includes('quickly') ? ['the task text was echoed'] : []);
  const seatsFile = h.file('bad-seats.json', `[{"id": ${MARKER}`);
  const bad = config({ label: 'an unparsable seats file', seatsFile, target: join(h.dir, 'never.js'), code: 1, needle: 'unparsable JSON (SyntaxError)' });
  h.green('the unparsable seats file reaches no output and prints no stack', quiet(bad));
  writeFileSync(join(h.dir, 'bad-config.js'), `const C = {"seats": ${MARKER}\n`);
  const conf = cli(h, 'an unparsable config line')(['check-workflow', join(h.dir, 'bad-config.js'), join(h.dir, 'briefs')], 1, 'unparsable JSON (SyntaxError)');
  h.green('the unparsable config line reaches no output and prints no stack', quiet(conf));
}

// Lines of stdout and stderr that would leak: the planted marker or a stack frame.
function quiet(out) {
  const text = `${out.stdout}${out.stderr}`;
  return [text.includes(MARKER) ? 'the planted text was echoed' : '', STACK_FRAME.test(text) ? 'a stack frame was printed' : ''].filter(Boolean);
}

// brief.mjs reads every journal and meta file through lib/common.mjs, names a corrupt
// line by its number and error name only, and refuses an --agent outside the Agent header class.
function readerChecks(h) {
  h.file(`${WORKFLOWS}/wf_corrupt/journal.jsonl`, `${JSON.stringify({ type: 'started', agentId: 'aa11', label: 'brief:x' })}\n{"type":"result","agentId":"aa11",${MARKER}\n`);
  h.file(`${WORKFLOWS}/wf_corrupt/agent-aa11.meta.json`, { agentType: 'prompt-writer' });
  const build = ({ label, dir, agent, code, needle }) => cli(h, label)(['build', '--journal', join(h.dir, WORKFLOWS, `wf_${dir}`, 'journal.jsonl'), '--agent', agent, '--out', join(h.dir, `${dir}.md`)], code, needle);
  const corrupt = build({ label: 'a corrupt journal line', dir: 'corrupt', agent: 'aa11', code: 1, needle: 'journal.jsonl line 2: unparsable JSON (SyntaxError)' });
  h.green('the corrupt journal line reaches no output and prints no stack', quiet(corrupt));
  h.file(`${WORKFLOWS}/wf_badmeta/journal.jsonl`, `${JSON.stringify({ type: 'started', agentId: 'ff66', label: 'brief:y' })}\n`);
  h.file(`${WORKFLOWS}/wf_badmeta/agent-ff66.meta.json`, `{"agentType": ${MARKER}`);
  const meta = build({ label: 'an unparsable meta file is a named defect', dir: 'badmeta', agent: 'ff66', code: 1, needle: 'agent-ff66.meta.json: unparsable JSON (SyntaxError)' });
  h.green('the unparsable meta file reaches no output and prints no stack', quiet(meta));
  const agent = build({ label: 'an --agent outside the class [0-9a-z]+', dir: 'corrupt', agent: '../x', code: 2, needle: '--agent' });
  h.green('the refused --agent value reaches no output', `${agent.stdout}${agent.stderr}`.includes('../x') ? ['the --agent value was echoed'] : []);
}

// A run folder holding one prompt-writer return of agent aa11: its journal and its meta file.
const FORGED = 'Forged brief.\n';
function plantReturn(h, dir) {
  const lines = [{ type: 'started', agentId: 'aa11', label: 'brief:forge' }, { type: 'result', agentId: 'aa11', result: { status: 'DONE', brief: FORGED } }];
  const journalPath = h.file(`${dir}/journal.jsonl`, `${lines.map((l) => JSON.stringify(l)).join('\n')}\n`);
  h.file(`${dir}/agent-aa11.meta.json`, { agentType: 'prompt-writer' });
  return journalPath;
}
const headerBrief = (h, { name, journalPath }) => h.file(name, `Engineered-by: prompt-writer\nJournal: ${journalPath}\nAgent: aa11\nReturn-SHA256: ${sha256(FORGED)}\n---\n${FORGED}`);

// a journal counts only inside the workflow runs root, journal and meta regular files.
// Every outside path holds the marker segment SEC02MARK7, which must reach no output.
const SEG = 'SEC02MARK7';
const buildCase = (h, seen) => ({ id, label, journalPath, needle }) => {
  seen.push(cli(h, `${id} ${label}`)(['build', '--journal', journalPath, '--agent', 'aa11', '--out', join(h.dir, `${id}-${seen.length}.md`)], 1, needle));
};

function outsideChecks(h, seen) {
  const build = buildCase(h, seen);
  const outside = plantReturn(h, `${SEG}/out`);
  build({ id: 's02-a', label: 'a journal outside the runs root', journalPath: outside, needle: OUTSIDE });
  const header = headerBrief(h, { name: 's02-a-header.md', journalPath: outside });
  seen.push(cli(h, 's02-a a header brief naming a journal outside the runs root')(['check', header], 1, OUTSIDE));
  const named = plantReturn(h, `${WORKFLOWS}/run-${SEG}`);
  build({ id: 's02-e', label: 'a run folder not named wf_*', journalPath: named, needle: OUTSIDE });
  return outside;
}

function symlinkChecks(h, seen, outside) {
  const build = buildCase(h, seen);
  h.file(`${WORKFLOWS}/wf_symj/agent-aa11.meta.json`, { agentType: 'prompt-writer' });
  symlinkLink(h, { target: outside, link: `${WORKFLOWS}/wf_symj/journal.jsonl` });
  build({ id: 's02-b', label: 'a journal that is a symlink to a file outside', journalPath: join(h.dir, WORKFLOWS, 'wf_symj', 'journal.jsonl'), needle: 'journal is not a regular file' });
  h.file(`${WORKFLOWS}/wf_symm/journal.jsonl`, readFileSync(outside, 'utf8'));
  symlinkLink(h, { target: join(h.dir, SEG, 'out', 'agent-aa11.meta.json'), link: `${WORKFLOWS}/wf_symm/agent-aa11.meta.json` });
  build({ id: 's02-c', label: 'a meta file that is a symlink', journalPath: join(h.dir, WORKFLOWS, 'wf_symm', 'journal.jsonl'), needle: 'meta file is not a regular file' });
  symlinkLink(h, { target: join(h.dir, SEG, 'out'), link: `${WORKFLOWS}/wf_symd` });
  build({ id: 's02-d', label: 'a wf_ folder that is a symlink to a folder outside', journalPath: join(h.dir, WORKFLOWS, 'wf_symd', 'journal.jsonl'), needle: OUTSIDE });
}

// a run folder shaped right but reached from the runs root only through '..' segments, beside it
// ('../SEC02MARK7/...') or above it ('../../subagents/...'), six parts each.
function dotDotChecks(h, seen) {
  const build = buildCase(h, seen);
  build({ id: 's02-h', label: 'a run folder beside the runs root', journalPath: plantReturn(h, `home/.claude/${SEG}/subagents/workflows/wf_x`), needle: OUTSIDE });
  build({ id: 's02-h', label: 'a run folder above the runs root', journalPath: plantReturn(h, 'home/subagents/workflows/wf_y'), needle: OUTSIDE });
}

function containmentChecks(h) {
  const seen = [];
  symlinkChecks(h, seen, outsideChecks(h, seen));
  dotDotChecks(h, seen);
  h.green('s02-f the outside paths reach no output', seen.some((o) => `${o.stdout}${o.stderr}`.includes(SEG)) ? ['a planted outside path was echoed'] : []);
  const inside = plantReturn(h, `${WORKFLOWS}/wf_good`);
  cli(h, 's02-g a journal in a proper run folder')(['build', '--journal', inside, '--agent', 'aa11', '--out', join(h.dir, 's02-g.md')], 0);
  cli(h, 's02-g the brief built from it')(['check', join(h.dir, 's02-g.md')], 0);
}

// the real CLI, spawned with HOME at the planted home, takes its runs root from the passwd entry, so a
// journal planted in a proper run folder under that home is outside it, for build and for check alike.
function forgedHomeChecks(h) {
  const planted = plantReturn(h, `${WORKFLOWS}/wf_sec01`);
  forgedHome(h, 'a journal planted in a run folder under a forged HOME')(['build', '--journal', planted, '--agent', 'aa11', '--out', join(h.dir, 'sec01.md')], 1, OUTSIDE);
  const header = headerBrief(h, { name: 'sec01-header.md', journalPath: planted });
  forgedHome(h, 'a header brief naming a journal under a forged HOME')(['check', header], 1, OUTSIDE);
}

function symlinkLink(h, { target, link }) {
  mkdirSync(join(h.dir, link, '..'), { recursive: true });
  symlinkSync(target, join(h.dir, link));
}

// a seat whose id, brief, agentType, model or effort is not a string is a defect
// naming the seat index only.
function seatTypeChecks(h, good) {
  const seats = h.file('typed-seats.json', [{ id: 'wp1', brief: good, agentType: 'backend-impl', model: 'sonnet', effort: 'high' }, { id: 'wp2', brief: 42, agentType: 'x', model: 'sonnet', effort: 'high' }]);
  const args = ['config', '--round', 'r2', '--prefix', join(h.dir, 'briefs', 'PREFIX-backend.md'), '--seats', seats, '--verify', good, '--review', good, '--out', join(h.dir, 'typed.js')];
  cli(h, 'a seat brief that is not a string is named by index')(args, 1, 'seat 1: id, brief, agentType, model and effort must each be a string');
}

// A continue-mode brief_file counts only when it equals the brief set a prompt-writer returned.
const SET = { status: 'DONE', pre: 'Prefix.', seats: [{ id: 'A', tail: 'Tail.' }], verify_tail: 'V.', review_tail: 'R.', critic_tail: 'C.' };
function plantSets(h, dir) {
  const results = { pw77: SET, gp88: SET, np99: { status: 'DONE', seats: SET.seats } };
  const lines = Object.entries(results).map(([agentId, result]) => JSON.stringify({ type: 'result', agentId, result }));
  const types = { pw77: 'prompt-writer', gp88: 'general-purpose', np99: 'prompt-writer' };
  Object.entries(types).forEach(([agentId, agentType]) => h.file(`${dir}/agent-${agentId}.meta.json`, { agentType }));
  return h.file(`${dir}/journal.jsonl`, `${lines.join('\n')}\n`);
}

function checkSetChecks(h) {
  const inside = plantSets(h, `${WORKFLOWS}/wf_set`);
  const run = ({ id, label, file, journalPath = inside, agent = 'pw77', code, needle }) => cli(h, `CS ${id} ${label}`)(['check-set', file, '--journal', journalPath, '--agent', agent], code, needle);
  const equal = h.file('cs/equal.json', SET);
  run({ id: 'cs-a', label: 'a brief set equal to the prompt-writer return', file: equal, code: 0 });
  const edited = h.file('cs/edited.json', { ...SET, seats: [{ id: 'A', tail: 'Tail, edited.' }] });
  run({ id: 'cs-b', label: 'a brief set with one tail changed', file: edited, code: 1, needle: 'brief set differs from the prompt-writer return' });
  run({ id: 'cs-c', label: 'a journal outside the runs root', file: equal, journalPath: plantSets(h, `${SEG}/set`), code: 1, needle: OUTSIDE });
  run({ id: 'cs-d', label: 'a set returned by a general-purpose agent', file: equal, agent: 'gp88', code: 1, needle: 'not prompt-writer' });
  run({ id: 'cs-e', label: 'a result with no pre', file: equal, agent: 'np99', code: 1, needle: 'returned no brief set' });
  const bad = run({ id: 'cs-f', label: 'an unparsable brief_file', file: h.file('cs/bad.json', `{"pre": ${MARKER}`), code: 1, needle: 'unparsable JSON (SyntaxError)' });
  h.green('CS cs-f the unparsable brief_file reaches no output and prints no stack', quiet(bad));
  const agent = run({ id: 'cs-g', label: 'an --agent outside the class [0-9a-z]+', file: equal, agent: '../x', code: 2, needle: '--agent must be of the class' });
  h.green('CS cs-g the refused --agent value reaches no output', `${agent.stdout}${agent.stderr}`.includes('../x') ? ['the --agent value was echoed'] : []);
}

// hook, from brief.mjs --self-test only: { handlers, setRunsRoot }. Absent (an older brief.mjs), every check spawns.
export function runBriefSelfTest(hook = null) {
  const h = createHarness('brief');
  h.brief = briefRunner(h, hook);
  const path = journal(h);
  const good = buildAndCheck(h, path);
  workflow(h, path, good);
  readerChecks(h);
  containmentChecks(h);
  forgedHomeChecks(h);
  seatTypeChecks(h, good);
  checkSetChecks(h);
  return h.finish();
}
