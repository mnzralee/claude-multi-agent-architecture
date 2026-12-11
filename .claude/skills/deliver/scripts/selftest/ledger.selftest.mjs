// ledger.mjs --self-test, part 1: timeline, closure evidence, contracts and lanes.
// Every planted defect must exit or report red; every control must stay green.
import { join } from 'node:path';
import { createHarness, fixtureRepo, realCommits } from './harness.mjs';
import { runLogged } from '../lib/evidence.mjs';
import { closureDefects, closedDefects, uiApprovalDefects, validateTimeline } from '../lib/timeline.mjs';
import { acceptedDefects, handoffDefects, lanesDefects, validateRegister } from '../lib/contracts.mjs';
import { runLedgerSelfTestPart2 } from './ledger2.selftest.mjs';
import { runLedgerSelfTestPart3 } from './ledger3.selftest.mjs';


export function item(id, over = {}) {
  return { id, kind: 'package', title: `title ${id}`, owner: 'orchestrator', depends_on: [], planned_start: '2026-10-20T06:51Z',
    planned_end: '2026-10-20T10:00Z', p50_end: '2026-10-21T00:00Z', p80_end: '2026-10-22T00:00Z', status: 'OPEN',
    actual_start: null, actual_end: null, slip_days: 0, forecast_history: [], ...over };
}

function timelineCli(h) {
  const good = [item('A'), item('B', { depends_on: ['A'] })];
  h.cli('control ledger', 'ledger.mjs')(['check', h.file('good.json', good)], 0);
  h.cli('missing dependency id', 'ledger.mjs')(['check', h.file('dep.json', [item('A'), item('B', { depends_on: ['NOPE'] })])], 1, 'depends_on id "NOPE" does not exist');
  h.cli('end before start', 'ledger.mjs')(['check', h.file('end.json', [item('A', { planned_end: '2026-10-19T00:00Z' })])], 1, 'is before planned_start');
  h.cli('p80 before p50', 'ledger.mjs')(['check', h.file('p80.json', [item('A', { p80_end: '2026-10-20T23:00Z' })])], 1, 'is earlier than p50_end');
  h.cli('unparsable JSON', 'ledger.mjs')(['check', h.file('bad.json', '[{"id": "A",')], 1, 'unparsable JSON');
  h.cli('missing file is usage', 'ledger.mjs')(['check', join(h.dir, 'absent.json')], 2);
}

function timelineLib(h) {
  h.red('dependency cycle', validateTimeline([item('A', { depends_on: ['B'] }), item('B', { depends_on: ['A'] })]), 'dependency cycle');
  h.red('duplicate id', validateTimeline([item('A'), item('A')]), 'duplicate id A');
  h.red('lenient timestamp', validateTimeline([item('A', { p50_end: 'Oct 21 2026' })]), 'is not a UTC timestamp');
  h.red('unknown status word', validateTimeline([item('A', { status: 'FINISHED' })]), 'does not start with one of');
  h.red('actual end before actual start', validateTimeline([item('A', { actual_start: '2026-10-21T00:00Z', actual_end: '2026-10-20T00:00Z' })]), 'is before actual_start');
  h.red('owner item marked not external', validateTimeline([item('A', { owner: 'owner', external: false })]), 'is external but external is false');
  h.red('orchestrator item marked external', validateTimeline([item('A', { external: true })]), 'external is true but owner is orchestrator');
  h.red('key present, value wrong type', validateTimeline([item('A', { slip_days: '0' })]), 'is not a finite number');
  h.green('owner item with no external key', validateTimeline([item('A', { owner: 'owner' })]));
  const screen = item('UI', { status: 'ACTIVE', ui_contract: 'UX-7 v2' });
  h.red('screen WP started with no UI approval', uiApprovalDefects([screen], () => false), 'has no APPROVALS.md entry');
  h.green('screen WP started after approval', uiApprovalDefects([screen], (s) => s === 'ui-contract UX-7 v2'));
  h.green('screen WP not started yet', uiApprovalDefects([item('UI', { ui_contract: 'UX-7 v2' })], () => false));
}

function closureLib(h, BC) {
  const sha = realCommits(BC).head;
  const repos = [BC];
  h.red('DONE with no evidence', closureDefects([item('A', { status: 'DONE' })], repos), 'DONE with no evidence');
  h.red('DONE with a made-up SHA', closureDefects([item('A', { status: `DONE ${'a'.repeat(40)}` })], repos), 'neither a commit');
  h.red('OPEN item at closure', closureDefects([item('A')], repos), 'is not DONE');
  h.green('DONE with a real SHA', closureDefects([item('A', { status: `DONE ${sha}` })], repos));
  h.red('closed ledger with null actuals', closedDefects([item('A')]), 'actual_start or actual_end is null');
  const late = item('A', { actual_start: '2026-10-20T07:00Z', actual_end: '2026-10-24T00:00Z', slip_days: 0 });
  h.red('slip_days not computed', closedDefects([late]), 'is not the computed 2');
  h.green('slip_days computed', closedDefects([{ ...late, slip_days: 2 }]));
}

export function contract(id, over = {}) {
  return { id, kind: 'API', producer_lane: 'backend', consumer_lanes: ['frontend'], producer_test: 'node -e "process.exit(0)"',
    consumer_test: 'node -e "process.exit(0)" # consumer', fixture: 'fixtures/x.json', paths: { producer: ['apps/x/**'], consumer: ['src/x/**'] },
    status: 'PROPOSED', evidence: [], history: [], ...over };
}

function contractsCli(h, BC) {
  const path = h.file('CONTRACTS.json', { contracts: [contract('CT-1')] });
  const frozenEvidence = h.file('freeze-note.md', 'frozen at review\n');
  const wrongLog = join(h.dir, 'wrong.log');
  runLogged({ repo: BC, cwd: h.dir, log: wrongLog, command: 'node -e "process.exit(0)" # other command' });
  const rightLog = join(h.dir, 'right.log');
  runLogged({ repo: BC, cwd: h.dir, log: rightLog, command: 'node -e "process.exit(0)"' });
  h.cli('skip PROPOSED to ACCEPTED', 'ledger.mjs')(['contracts-set', path, 'CT-1', 'ACCEPTED', '--evidence', rightLog], 1, 'skips or reverses');
  h.cli('PROPOSED to FROZEN', 'ledger.mjs')(['contracts-set', path, 'CT-1', 'FROZEN', '--evidence', frozenEvidence], 0);
  h.cli('PRODUCER-GREEN with another command log', 'ledger.mjs')(['contracts-set', path, 'CT-1', 'PRODUCER-GREEN', '--evidence', wrongLog], 1, 'is not the registered command');
  h.cli('PRODUCER-GREEN with the producer log', 'ledger.mjs')(['contracts-set', path, 'CT-1', 'PRODUCER-GREEN', '--evidence', rightLog], 0);
  h.cli('register not all ACCEPTED', 'ledger.mjs')(['contracts', path, '--accepted'], 1, 'not ACCEPTED');
  h.red('unknown contract kind', validateRegister({ contracts: [contract('CT-2', { kind: 'rpc' })] }), 'kind "rpc"');
  h.red('accepted without a history entry', acceptedDefects({ contracts: [contract('CT-3', { status: 'ACCEPTED' })] }), 'no history entry');
}

function handoffLib(h, BC) {
  const { lockChange } = realCommits(BC);
  const register = { contracts: [contract('CT-LOCK', { status: 'FROZEN', paths: { producer: ['package-lock.json'], consumer: ['src/none/**'] } })] };
  const derived = item('A', { status: `DONE ${lockChange}` });
  h.red('DONE item whose commit touches a FROZEN contract path', handoffDefects([derived], register, [BC]), 'contract CT-LOCK is FROZEN');
  h.red('DONE item naming an unknown contract', handoffDefects([item('B', { status: `DONE ${lockChange}`, contracts: ['CT-NONE'] })], { contracts: [] }, [BC]), 'not in the register');
  register.contracts[0].status = 'ACCEPTED';
  h.green('same item once the contract is ACCEPTED', handoffDefects([derived], register, [BC]));
}

function lanesLib(h) {
  const lane = (id, files, { group = null, acceptance = [] } = {}) => ({ id, files, parallel_group: group, acceptance });
  h.red('two parallel lanes plan one file', lanesDefects({ lanes: [lane('a', ['x/a.ts'], { group: 'g1' }), lane('b', ['x/a.ts'], { group: 'g1' })] }, null), 'both plan x/a.ts');
  h.red('directory overlaps a file', lanesDefects({ lanes: [lane('a', ['x/'], { group: 'g1' }), lane('b', ['x/a.ts'], { group: 'g1' })] }, null), 'both plan x/ and x/a.ts');
  h.red('two parallel lanes plan always-serialize files', lanesDefects({ lanes: [lane('a', ['p/package.json'], { group: 'g1' }), lane('b', ['q/package.json'], { group: 'g1' })] }, null), 'always-serialize');
  h.green('same file in serial lanes', lanesDefects({ lanes: [lane('a', ['x/a.ts'], { group: 'g1' }), lane('b', ['x/a.ts'], { group: 'g2' })] }, null));
  const reg = { contracts: [contract('CT-1')] };
  const both = ['node -e "process.exit(0)"', 'node -e "process.exit(0)" # consumer'];
  h.red('consumer lane lacks the producer test', lanesDefects({ lanes: [lane('backend', ['a'], { acceptance: both }), lane('frontend', ['b'], { acceptance: [both[1]] })] }, reg), 'lane frontend acceptance lacks');
  h.green('both lanes carry both tests', lanesDefects({ lanes: [lane('backend', ['a'], { acceptance: both }), lane('frontend', ['b'], { acceptance: both })] }, reg));
}

export function runLedgerSelfTest() {
  const h = createHarness('ledger');
  const BC = fixtureRepo(join(h.dir, 'repo'));
  const fixtures = realCommits(BC);
  timelineCli(h);
  timelineLib(h);
  closureLib(h, BC);
  contractsCli(h, BC);
  handoffLib(h, BC);
  lanesLib(h);
  runLedgerSelfTestPart2(h, { BC, fixtures, item, contract });
  runLedgerSelfTestPart3(h);
  return h.finish();
}
