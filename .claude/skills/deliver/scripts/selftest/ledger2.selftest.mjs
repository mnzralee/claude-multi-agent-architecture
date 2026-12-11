// ledger.mjs --self-test, part 2: programme config and tier, round, findings, findings-append, lessons,
// rulings, slip and forecast, and the closure gate's heavy-log and dependency items.
import { join } from 'node:path';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { runLogged } from '../lib/evidence.mjs';
import { configDefects, minimumTier, REQUIRED_GATES, tierPolicy } from '../lib/programme.mjs';
import { findingsDefects, lessonsDefects, roundDefects, rulingDefects } from '../lib/records.mjs';
import { forecast } from '../lib/schedule.mjs';
import { closeAll, itemDeps } from '../lib/closure.mjs';

export const rowsOf = (path) => (existsSync(path) ? readFileSync(path, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
export const textOf = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');

function programmeLib(h) {
  const gates = REQUIRED_GATES.P;
  const approvals = '# a\n### A-001 2026-10-20T07:00Z\n- subject: plan abc123\n> "I approve the plan as listed."\n';
  h.red('gate left out', configDefects({ tier: 'P', gates: gates.filter((g) => g !== 'dependency'), plan_sha: 'abc123' }, approvals), 'requires gate "dependency"');
  h.red('plan with no owner approval', configDefects({ tier: 'P', gates, plan_sha: 'zzz999' }, approvals), 'no entry with "- subject: plan zzz999"');
  h.red('approval with no quoted line', configDefects({ tier: 'P', gates, plan_sha: 'abc123' }, approvals.replace(/^> .*$/m, 'approved')), 'quoted owner line');
  h.green('approved plan with every gate', configDefects({ tier: 'P', gates, plan_sha: 'abc123' }, approvals));
  h.green('tier S without plan mode needs no approval', configDefects({ tier: 'S', gates: REQUIRED_GATES.S }, ''));
  h.red('tier S in plan mode needs SERB', configDefects({ tier: 'S', gates: REQUIRED_GATES.S, plan_mode: true, plan_sha: 'abc123' }, approvals), 'requires gate "serb"');
  const policy = tierPolicy({ tier: 'P', tier_paths: { money: ['apps/payments/**'] } });
  const plan = { lanes: [{ id: 'backend', files: ['apps/payments/src/x.ts'], acceptance: [] }] };
  h.red('money path planned', [minimumTier(plan, policy).tier === 'M' ? 'tier M' : 'not M'], 'tier M');
  const schema = { lanes: [{ id: 'data', files: ['packages/db/prisma/schema.prisma'], acceptance: [] }] };
  h.red('schema path planned', [minimumTier(schema, policy).tier], 'I');
  const three = { lanes: [{ id: 'backend', files: ['apps/a/src/x.ts', 'apps/b/src/x.ts', 'apps/c/src/x.ts'], acceptance: [] }] };
  h.red('three services planned in one lane', [minimumTier(three, policy).tier], 'P');
  h.green('one plain source file is tier S', minimumTier({ lanes: [{ id: 'a', files: ['apps/a/src/x.ts'], acceptance: [] }] }, policy).tier === 'S' ? [] : ['not S']);
  let refused = '';
  try { tierPolicy({ tier_paths: { money: 'apps/**' } }); } catch (error) { refused = error instanceof Error ? error.message : ''; }
  h.red('tier_paths.money that is not an array is refused', [refused], 'tier_paths.money must be an array');
}

const finding = (over) => ({ severity: 'MAJOR', ticket: 'T', where: 'a.ts:1', evidence: 'out', issue: 'i', fix: 'f', ...over });
const EMPTY = { blocking_or_critical: 0, findings: [] };

function roundLib(h) {
  const verify = { per_item: [{ item: 'claim-1', verdict: 'CONFIRMED', note: '' }] };
  h.red('review with an open CRITICAL', roundDefects({ verify, review: { blocking_or_critical: 1, findings: [finding({ severity: 'CRITICAL' })] } }, [], new Set()), 'BLOCKING or CRITICAL finding(s) open');
  h.red('count disagrees with list', roundDefects({ verify, review: { blocking_or_critical: 0, findings: [finding({ severity: 'BLOCKING' })] } }, [], new Set()), 'disagrees with 1');
  h.red('finding with no evidence', roundDefects({ verify, review: { blocking_or_critical: 0, findings: [finding({ evidence: '' })] } }, [], new Set()), 'inadmissible');
  const hollow = { per_item: [{ item: 'claim-2', verdict: 'HOLLOW', note: '' }] };
  h.red('a HOLLOW item not tracked is named by index', roundDefects({ verify: hollow, review: EMPTY }, [], new Set()), 'verify per_item[0] (7 characters) is HOLLOW');
  h.green('HOLLOW item tracked', roundDefects({ verify: hollow, review: EMPTY }, [], new Set(['claim-2'])));
  const asked = { verify, review: { blocking_or_critical: 0, findings: [finding({ evidence_request: ['grep -rn X src'] })] } };
  h.red('evidence request unanswered', roundDefects(asked, [], new Set()), 'not answered by the verifier');
  h.green('evidence request answered', roundDefects(asked, [{ command: 'grep -rn X src', exit: 0, output: 'x' }], new Set()));
  const critic = { verify, review: EMPTY, critic: { blocking_or_critical: 1, findings: [finding({ severity: 'BLOCKING', evidence_request: ['never-answered'] })] } };
  h.red('a critic BLOCKING blocks the round', roundDefects(critic, [], new Set()), 'critic: 1 BLOCKING or CRITICAL finding(s) open');
  h.red('a critic evidence request must be answered, named by index', roundDefects(critic, [], new Set()), 'critic.findings[0].evidence_request[0] (14 characters)');
}

export const pointer = (path) => ({ status: 'DONE', digest: 'd', return_path: path });

// The round gate on a deliver-round result, whose verify is a pointer to the verifier's return file.
function roundCli(h) {
  const round = (label, name, result) => (code, needle) => {
    h.file(`rc/${name}/result.json`, result);
    return h.cli(label, 'ledger.mjs')(['round', join(h.dir, 'rc', name), '--findings', h.file(`rc/${name}/F.jsonl`, ''), '--round', 'RC'], code, needle);
  };
  const confirmed = h.file('rc/returns/verify-R.json', { per_item: [{ item: 'claim-1', verdict: 'CONFIRMED', note: '' }], summary_lines: [], findings: [] });
  const critic = { ...EMPTY, attack_list: ['1 Premise: no finding'] };
  round('a verify pointer to a CONFIRMED return passes', 'ok', { seats: {}, verify: pointer(confirmed), review: EMPTY, critic })(0);
  const absent = round('a verify pointer to an absent file is a named defect', 'absent', { verify: pointer(join(h.dir, 'rc/returns/verify-X.json')), review: EMPTY })(1, 'does not exist');
  h.green('an absent verify return gives no TypeError', absent.stderr.includes('TypeError') ? ['TypeError on stderr'] : []);
  const empty = h.file('rc/returns/verify-E.json', { summary_lines: [] });
  round('a verify return with no per_item array is a named defect', 'noitems', { verify: pointer(empty), review: EMPTY })(1, 'has no per_item array');
  round('a critic with no findings array is a named defect', 'nocritic', { verify: { per_item: [] }, review: EMPTY, critic: { blocking_or_critical: 0 } })(1, 'result.json: critic.findings is missing or not an array');
  round('a result with no review is a named defect', 'noreview', { verify: { per_item: [] } })(1, 'result.json: review is missing');
  const red = h.file('rc/c06/verify-R6.json', { per_item: [{ item: 'claim-9', verdict: 'RED', note: 'the test survives a revert' }], summary_lines: [], findings: [] });
  const ledger = h.file('rc/c06-F.jsonl', '');
  h.cli('a RED verify item is appended', 'ledger.mjs')(['findings-append', ledger, '--returns', join(h.dir, 'rc/c06'), '--round', 'R6'], 0);
  const rows = rowsOf(ledger);
  const good = rows.length === 1 && rows[0].item === 'claim-9' && rows[0].stage === 'item' && rows[0].severity === 'MAJOR' && rows[0].owner === 'orchestrator' && rows[0].issue === 'verify verdict RED: the test survives a revert';
  h.green('the RED item row carries item, stage item, MAJOR and owner orchestrator', good ? [] : [JSON.stringify(rows).slice(0, 300)]);
  h.file('rc/c06r/result.json', { verify: pointer(red), review: EMPTY, critic: EMPTY });
  h.cli('the appended row tracks the RED item at the round gate', 'ledger.mjs')(['round', join(h.dir, 'rc/c06r'), '--findings', ledger, '--round', 'R6'], 0);
  closingCli(round, confirmed, critic, h);
}

// I-2a: the closing batch and the touch are judged as the round is (their verify pointers and the closing review).
function closingCli(round, confirmed, critic, h) {
  const item = (verdict) => ({ per_item: [{ item: 'fix-1', verdict, note: '' }], summary_lines: [], findings: [] });
  const closing = (verify) => ({ lane: 'a', findings: 1, verify, review: EMPTY });
  const base = { verify: pointer(confirmed), review: EMPTY, critic };
  round('I-2a a closing.verify pointer to a RED item is a defect', 'clred', { ...base, closing: closing(pointer(h.file('rc/cl/verify-R-closing.json', item('RED')))) })(1, 'closing.verify per_item[0]');
  round('I-2a a touch.verify pointer to a HOLLOW item is a defect', 'tohollow', { ...base, closing: closing(pointer(confirmed)), touch: { lane: 'a', verify: pointer(h.file('rc/cl/verify-R-touch.json', item('HOLLOW'))) } })(1, 'touch.verify per_item[0]');
  round('I-2a a closing.verify pointer not DONE is a defect', 'clfailed', { ...base, closing: closing({ ...pointer(confirmed), status: 'FAILED' }) })(1, 'closing.verify status FAILED is not DONE');
  round('I-2a control: a CONFIRMED closing verify and a clean closing review pass', 'clok', { ...base, closing: closing(pointer(confirmed)) })(0);
}

function recordsLib(h) {
  const row = (over) => JSON.stringify({ id: 'F-1', severity: 'MAJOR', status: 'TRACKED', owner: 'o', where: 'a', evidence: 'e', issue: 'i', fix: 'f', ...over });
  h.red('CRITICAL not fixed', findingsDefects(h.file('f1.jsonl', `${row({ severity: 'CRITICAL', status: 'OPEN' })}\n`)), 'CRITICAL is OPEN');
  h.red('FIXED without fixed_by', findingsDefects(h.file('f2.jsonl', `${row({ status: 'FIXED' })}\n`)), 'no fixed_by');
  h.red('unparsable findings line', findingsDefects(h.file('f3.jsonl', '{"id":\n')), 'unparsable JSON');
  const leak = findingsDefects(h.file('f4.jsonl', `${row({})}\n{"id": PLANTEDrow}\n`));
  h.green('a parse defect names the line and quotes no input', leak.some((d) => d.includes('line 2: unparsable JSON')) && !leak.some((d) => d.includes('PLANTED')) ? [] : leak);
  const lesson = (over) => `### L-001 name\n${Object.entries({ date: '2026-10-20', lanes: 'all', source: 'a:1', mistake: 'm', cause: 'c', rule: 'r', detector: '`grep -c x f`', escalation: 'none', ...over }).map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`;
  h.red('lesson missing cause', lessonsDefects(lesson({ cause: '' }), {}), 'field "cause"');
  h.red('lesson with unknown escalation', lessonsDefects(lesson({ escalation: 'sometimes' }), {}), 'is not none, preflight or gate');
  h.red('lesson detector with no command', lessonsDefects(lesson({ detector: 'look at it' }), {}), 'names no command');
  h.red('process finding with no new lesson', lessonsDefects(lesson({ date: '2026-10-01' }), { since: '2026-10-15', findingsRows: [{ class: 'process', date: '2026-10-16' }] }), 'no lesson dated since');
  h.green('complete lesson', lessonsDefects(lesson({}), {}));
  const marked = lessonsDefects(lesson({ date: 'MARKERDATE7', escalation: 'MARKERESC7' }), {});
  h.red('a bad lesson date is named by its length', marked, 'L-001: date (11 characters) is not YYYY-MM-DD');
  h.red('a bad lesson escalation is named by its length', marked, 'L-001: escalation (10 characters) is not none, preflight or gate');
  h.green('neither lesson marker reaches a defect', marked.filter((d) => d.includes('MARKERDATE7') || d.includes('MARKERESC7')));
  h.red('the stopped text brief set not DONE prints whole', roundDefects({ stopped: 'brief set not DONE' }, [], new Set()), 'round stopped: brief set not DONE');
  const base = { verify: { per_item: [] }, review: EMPTY };
  h.red('I-2a item 3 a result that owes a next scoped round', roundDefects({ ...base, next: { findings: [finding({}), finding({})] } }, [], new Set()), 'round owes a next scoped round (stopping rule item 3): 2 finding(s)');
  h.red('I-2a item 7 a result that reopens its lane', roundDefects({ ...base, reopen: { findings: [finding({})] } }, [], new Set()), 'lane reopens with a scoped round (stopping rule item 7): 1 finding(s)');
  h.red('I-2a the closing stopped text prints whole', roundDefects({ stopped: 'Closing did not finish: verify FAILED' }, [], new Set()), 'round stopped: Closing did not finish: verify FAILED');
  const asked = { blocking_or_critical: 0, findings: [finding({ severity: 'MINOR', evidence_request: ['grep -rn Y src'] })] };
  h.red('I-2a closing.review an unanswered evidence request', roundDefects({ ...base, closing: { verify: base.verify, review: asked } }, [], new Set()), 'closing.review.findings[0].evidence_request[0]');
  h.red('I-2a closing.review an open BLOCKING', roundDefects({ ...base, closing: { verify: base.verify, review: { blocking_or_critical: 1, findings: [finding({ severity: 'BLOCKING' })] } } }, [], new Set()), 'closing.review: 1 BLOCKING or CRITICAL finding(s) open');
  h.red('I-2a a closing batch with no verify is a defect', roundDefects({ ...base, closing: { review: EMPTY } }, [], new Set()), 'result.json: closing.verify is missing');
  h.red('ruling list with no quote after it', rulingDefects('1. item one\n2. item two\n', 'r.md'), 'no quoted owner line');
  h.red('quote before the list only', rulingDefects('> "confirm"\n1. item one\n', 'r.md'), 'no quoted owner line');
  h.green('ruling with quote after the list', rulingDefects('1. item one\n2. item two\n> "I confirm items 1 and 2."\n', 'r.md'));
}

function scheduleCli(h, item) {
  const ledger = [item('A', { critical: true }), item('B', { depends_on: ['A'] })];
  const path = h.file('slip.json', ledger);
  h.cli('critical item past P80', 'ledger.mjs')(['slip', path, '--now', '2026-10-25T00:00Z'], 1, 'past its P80');
  h.cli('nothing past P80 yet', 'ledger.mjs')(['slip', path, '--now', '2026-10-20T12:00Z'], 0);
  const items = [item('A', { status: 'DONE', actual_start: '2026-10-20T07:00Z', actual_end: '2026-10-23T00:00Z' }), item('B', { depends_on: ['A'] })];
  const moved = forecast(items, { now: Date.parse('2026-10-23T00:00Z'), reason: 'change request approved' });
  h.red('late dependency moves its dependant', [moved.includes('B') && items[1].forecast_history.length === 1 ? 'B moved with history' : `moved ${moved}`], 'B moved with history');
}

function closeLib(h, { BC, fixtures, item, contract }) {
  const state = join(h.dir, 'state');
  mkdirSync(join(state, 'closure'), { recursive: true });
  h.file('state/TIMELINE.json', [item('A', { status: `DONE ${fixtures.head}` })]);
  h.file('state/CONTRACTS.json', { contracts: [contract('CT-1')] });
  h.file('state/FINDINGS.jsonl', '');
  const cmd = 'node -e "process.exit(0)"';
  runLogged({ repo: BC, cwd: h.dir, log: join(state, 'closure', 'good.log'), command: cmd });
  h.file('state/closure/typed.log', `SHA=${'b'.repeat(40)} CMD=${cmd} START=2026-10-20T07:00:00Z\nall green\nEXIT=0\n`);
  const release = (log) => ({ released_at: '2000-01-01T00:00Z', repos: { bc: { path: 'repo', sha: fixtures.head, base: fixtures.docParent } },
    heavy: [{ repo: 'bc', cwd: '.', cmd, log: `closure/${log}` }], cheap: [{ cwd: '.', cmd }], committed: { paths: [] } });
  h.file('state/RELEASE.json', release('typed.log'));
  const typed = closeAll(state, { root: h.dir, repos: [BC], pick: () => 0 }).results[2];
  h.red('hand-typed heavy log with a wrong SHA', typed.defects, 'is not the release SHA');
  h.file('state/RELEASE.json', release('good.log'));
  h.green('heavy log written by ledger.mjs run', closeAll(state, { root: h.dir, repos: [BC], pick: () => 0 }).results[2].defects);
  const deps = (base, sha) => itemDeps({ state, root: h.dir, release: { repos: { bc: { path: 'repo', base, sha } } } });
  h.red('lockfile changed with no dependency report', deps(fixtures.lockParent, fixtures.lockChange), 'deps-bc.log');
  h.file('state/PROGRAMME.json', { tier: 'P', gates: [] });
  h.file('state/RELEASE.json', { ...release('good.log'), released: false });
  h.red('tier P closing without a release', closeAll(state, { root: h.dir, repos: [BC], pick: () => 0 }).results[3].defects, 'only tier S');
  h.file('state/PROGRAMME.json', { tier: 'S', gates: [] });
  h.green('tier S closing without a release', closeAll(state, { root: h.dir, repos: [BC], pick: () => 0 }).results[3].defects);
  h.file('state/RELEASE.json', release('good.log'));
  h.red('released programme with no live gate logs', closeAll(state, { root: h.dir, repos: [BC], pick: () => 0 }).results[3].defects, 'Gate 6 has no command and log');
  h.green('no manifest or lockfile changed', deps(fixtures.docParent, fixtures.docChange));
  h.file('state/closure/deps-bc.log', `SHA=${fixtures.lockChange} CMD=npm audit --omit=dev START=2026-10-20T07:00:00Z\nfound 0 vulnerabilities\nEXIT=0\n`);
  h.green('lockfile changed with an audit log at the release SHA', deps(fixtures.lockParent, fixtures.lockChange));
}

// findings-append: one row per finding and per paused item, append only.
function plantReturns(h) {
  h.file('fa/returns/fix-A.json', { status: 'PAUSE', commits: [], summary_lines: [], out_of_list_files: [],
    findings: ['MAJOR apps/a/a.ts:12 the guard is missing', 'MINOR c.ts:3-5 a name is unclear'], paused_items: [{ item: 'item 4', reason: 'premise false' }] });
  h.file('fa/returns/verify-L1.json', { per_item: [], summary_lines: [], findings: ['CRITICAL d.ts:7 the test survives a revert'] });
  const f = (severity, ticket) => ({ severity, ticket, where: `${ticket}.ts:2`, evidence: 'logs/x.log EXIT=1', issue: `issue ${ticket}`, fix: `fix ${ticket}`, evidence_request: [`cmd ${ticket}`] });
  h.file('fa/result.json', { review: { blocking_or_critical: 0, findings: [f('MAJOR', 'T-1')] }, critic: { blocking_or_critical: 1, findings: [f('BLOCKING', 'C-1')], attack_list: ['1 Premise: C-1'] } });
  h.file('fa/bad/fix-B.json', { status: 'DONE', findings: ['MAJOR x.ts:1 fine', 'MAJOR no line here'], paused_items: [] });
  const first = JSON.stringify({ id: 'OLD-1', severity: 'MINOR', status: 'OPEN', owner: 'orchestrator', where: 'z.ts:1', evidence: 'e', issue: 'i', fix: 'f' });
  return { path: h.file('fa/FINDINGS.jsonl', `${first}\n`), first };
}

function appendedRowChecks(h, rows) {
  const by = (pred) => rows.filter(pred).length;
  const shape = [by((r) => r.stage === 'fix' && r.source === 'A') === 2 && by((r) => r.stage === 'pause' && r.source === 'A') === 1 ? '' : 'two fix rows and one pause row from seat A',
    by((r) => r.stage === 'verify') === 1 ? '' : 'one verify row', by((r) => r.stage === 'review') === 1 && by((r) => r.stage === 'critic') === 1 ? '' : 'one review and one critic row',
    rows.every((r) => r.round === 'L1' && r.status === 'OPEN') ? '' : 'round L1 and status OPEN on every row',
    by((r) => r.owner === 'A' && r.severity === 'MAJOR' && r.issue.includes('premise false')) === 1 ? '' : 'the paused item owned by seat A at MAJOR',
    by((r) => r.owner === 'orchestrator') === 5 ? '' : 'owner orchestrator on the five findings'].filter(Boolean);
  h.green('six rows carry stage, source, owner, severity and status', shape.map((x) => `missing: ${x}`));
  const carried = ['review', 'critic'].every((s) => rows.some((r) => r.stage === s && /^[TC]-1$/.test(r.ticket) && r.evidence_request[0] === `cmd ${r.ticket}`));
  h.green('review and critic rows carry ticket and evidence_request', carried ? [] : [JSON.stringify(rows.filter((r) => r.stage === 'critic')).slice(0, 300)]);
  const light = rows.filter((r) => ['MAJOR', 'MINOR'].includes(r.severity));
  const shapeDefects = findingsDefects(h.file('fa/light.jsonl', light.map((r) => `${JSON.stringify(r)}\n`).join('')));
  h.green('the four appended MAJOR and MINOR rows pass the findings shape rules', light.length === 4 ? shapeDefects : [`${light.length} MAJOR or MINOR rows`, ...shapeDefects]);
}

function findingsAppendChecks(h) {
  const { path, first } = plantReturns(h);
  const append = (label, args) => (code, needle) => h.cli(label, 'ledger.mjs')(['findings-append', ...args], code, needle);
  append('fix, verify and result returns', [path, '--returns', join(h.dir, 'fa/returns'), '--round', 'L1', '--result', join(h.dir, 'fa/result.json')])(0);
  const lines = textOf(path).split('\n').filter(Boolean);
  h.green('exactly six rows appended after the existing line', lines.length === 7 ? [] : [`${lines.length} lines`]);
  h.green('the first existing line is byte-identical', lines[0] === first ? [] : [`first line ${lines[0]}`]);
  appendedRowChecks(h, lines.slice(1).map((l) => JSON.parse(l)));
  const size = textOf(path).length;
  append('a malformed finding string', [path, '--returns', join(h.dir, 'fa/bad'), '--round', 'L2'])(1, 'fix-B.json findings[1]');
  append('the same id with different content refuses the whole append', [path, '--returns', join(h.dir, 'fa/returns'), '--round', 'L1', '--owner', 'seat-z'])(1, 'different content');
  h.green('a refused append leaves the file size unchanged', textOf(path).length === size ? [] : ['the file changed']);
  append('no arguments', [])(2);
}

// a stopped run and its continuation share one label and write to two returns folders.
function continueChecks(h) {
  const file = h.file('c04/F.jsonl', '');
  const append = (label, dir) => (code, needle) => h.cli(label, 'ledger.mjs')(['findings-append', file, '--returns', join(h.dir, 'c04', dir), '--round', 'L4'], code, needle);
  h.file('c04/run1/fix-A.json', { status: 'PAUSE', findings: ['MAJOR a.ts:1 first run'], paused_items: [{ item: 'step 2', reason: 'stopped' }] });
  h.file('c04/run1/fix-B.json', { status: 'DONE', findings: ['MINOR b.ts:2 kept'], paused_items: [] });
  h.file('c04/run2/fix-A.json', { status: 'DONE', findings: ['MAJOR a.ts:1 second run'], paused_items: [] });
  h.file('c04/run2/verify-L4.json', { per_item: [], summary_lines: [], findings: ['MINOR v.ts:3 verified'] });
  h.file('c04/run2/verify-OLD.json', { per_item: [], summary_lines: [], findings: ['MINOR old.ts:1 another round'] });
  append('the stopped run', 'run1')(0);
  const before = rowsOf(file).length;
  append('the continue run under the same label', 'run2')(0);
  const rows = rowsOf(file);
  h.green('the continue run adds only its own two rows', before === 3 && rows.length === 5 ? [] : [`${before} then ${rows.length} rows`]);
  h.green('only verify-<label>.json is read', rows.some((r) => r.where === 'old.ts:1') ? ['verify-OLD.json was read'] : []);
  const again = append('the continue run appended again', 'run2')(0);
  h.green('a repeated append skips identical rows and says so', again.stdout.includes('skipped 2 identical row(s)') && rowsOf(file).length === 5 ? [] : [again.stdout.slice(0, 200)]);
}

// with --result, every seat return file must be inside --returns and parse; an owed seat gets a row.
function containmentChecks(h) {
  const file = h.file('c05/F.jsonl', '');
  const dir = join(h.dir, 'c05/returns');
  h.file('c05/returns/fix-A.json', { status: 'DONE', findings: [], paused_items: [] });
  h.file('c05/outside/fix-C.json', { status: 'FAILED', findings: [], paused_items: [] });
  const seat = (id, status, path) => ({ id, status, digest: 'd', return_path: path });
  const result = h.file('c05/result.json', { stopped: 'Fix did not finish: B, C', owes_verification: true,
    seats: { A: seat('A', 'DONE', join(dir, 'fix-A.json')), B: seat('B', 'PAUSE', join(dir, 'fix-B.json')), C: seat('C', 'FAILED', join(h.dir, 'c05/outside/fix-C.json')) } });
  const out = h.cli('an absent seat return file is named', 'ledger.mjs')(['findings-append', file, '--returns', dir, '--round', 'L5', '--result', result], 1, 'fix-B.json');
  h.green('a seat return outside --returns is named and nothing is appended', out.stderr.includes('is outside --returns') && textOf(file) === '' ? [] : [out.stderr.slice(0, 300)]);
  const owed = h.file('c05/owed.json', { stopped: 'Fix did not finish: D', seats: { A: seat('A', 'DONE', join(dir, 'fix-A.json')), D: seat('D', 'NOT RUN', '') } });
  h.cli('a NOT RUN seat is appended as owed', 'ledger.mjs')(['findings-append', file, '--returns', dir, '--round', 'L5', '--result', owed], 0);
  const rows = rowsOf(file);
  const ok = rows.length === 1 && rows[0].stage === 'owed' && rows[0].owner === 'D' && rows[0].severity === 'MAJOR' && rows[0].issue === 'seat D NOT RUN: its brief is still owed';
  h.green('the owed row is MAJOR and owned by its seat', ok ? [] : [JSON.stringify(rows).slice(0, 300)]);
}

// The finding string grammar and the append guard.
function grammarChecks(h) {
  const doc = h.file('c07/doc.txt', 'one\nalpha "beta"\n');
  const file = h.file('c07/F.jsonl', '');
  const append = (label, dir, more = []) => (code, needle) => h.cli(label, 'ledger.mjs')(['findings-append', file, '--returns', join(h.dir, dir), '--round', 'L7', ...more], code, needle);
  h.file('c07/returns/fix-A.json', { status: 'DONE', paused_items: [], findings: [`MAJOR ${doc}:2 (anchor: "nope") the anchor drifted`,
    `MINOR ${doc}:2 (anchor: "alpha \\"beta\\"") an escaped quote`, `MINOR ${doc}:0 the whole file`, 'MINOR commit:ed2efce4 a subject over the limit'] });
  append('an anchor, a whole-file and a commit where', 'c07/returns')(0);
  const rows = rowsOf(file);
  h.green('the anchor is written as its own field', rows.some((r) => r.anchor === 'nope' && r.where === `${doc}:2` && r.issue === 'the anchor drifted') ? [] : [JSON.stringify(rows).slice(0, 300)]);
  h.green('an escaped quote in an anchor is stored unescaped', rows.some((r) => r.anchor === 'alpha "beta"') ? [] : ['no unescaped anchor']);
  h.green('<path>:0 and commit:<sha> are where forms', rows.some((r) => r.where === `${doc}:0`) && rows.some((r) => r.where === 'commit:ed2efce4') ? [] : ['a where form was refused']);
  h.cli('premise-check refuses the ledger row whose anchor is wrong', 'premise-check.mjs')([file], 1, 'is not on those lines');
  h.file('c25/fix-A.json', { status: 'DONE', paused_items: [], findings: [`MAJOR ${doc}:2 (anchor: "") empty`] });
  append('an empty anchor in a finding string is malformed', 'c25')(1, 'findings[0]');
  h.file('s05/fix-A.json', { status: 'DONE', paused_items: [], findings: ['MAJOR no line here PLANTEDfinding'] });
  const leak = append('a malformed finding is named by file and index', 's05')(1, 'findings[0]');
  h.green('the malformed text reaches no output', `${leak.stdout}${leak.stderr}`.includes('PLANTEDfinding') ? ['the finding text was echoed'] : []);
  append('--owner with no value', 'c07/returns', ['--owner'])(2, '--owner');
  append('--owner with an empty value', 'c07/returns', ['--owner='])(2, '--owner');
  const locked = h.file('s07/F.jsonl', '');
  mkdirSync(`${locked}.lock`);
  h.cli('a held lock refuses findings-append', 'ledger.mjs')(['findings-append', locked, '--returns', join(h.dir, 'c07/returns'), '--round', 'L7'], 1, 'F.jsonl.lock');
  h.green('a refused append under a held lock leaves the file unchanged', textOf(locked) === '' ? [] : ['the file changed']);
}

export function runLedgerSelfTestPart2(h, ctx) {
  programmeLib(h);
  roundLib(h);
  roundCli(h);
  recordsLib(h);
  findingsAppendChecks(h);
  continueChecks(h);
  containmentChecks(h);
  grammarChecks(h);
  scheduleCli(h, ctx.item);
  closeLib(h, ctx);
}
