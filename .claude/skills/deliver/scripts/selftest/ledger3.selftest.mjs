// ledger.mjs --self-test, part 3 (seat D): the Verify-stopped append and its owed row, the FAILED
// seat row, the round gate's label and verify status, real-path containment, the lock
// under a second spelling and withheld values.
import { mkdirSync, readFileSync, symlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { sha256 } from '../lib/common.mjs';
import { pointer, rowsOf, textOf } from './ledger2.selftest.mjs';

const EMPTY = { blocking_or_critical: 0, findings: [] };
const NO_FIX = 'not stated in the return; the owner states it before FIXED';
const OWED_FIX = 're-dispatch the verifier in a continue run with seats [] and prior naming every finished seat';
const ESC = '\u001b';
const seat = (id, status, path) => ({ id, status, digest: 'd', return_path: path });
const h8 = (path) => sha256(readFileSync(path, 'utf8')).slice(0, 8);
const noPlanted = (out) => [ESC, 'PLANTED'].filter((m) => `${out.stdout}${out.stderr}`.includes(m)).map((m) => `${m === ESC ? 'an ESC byte' : m} on the output`);

// append(h, { label, file, returns, round, result })(code, needle): one findings-append call.
function append(h, o) {
  const more = o.result === undefined ? [] : ['--result', o.result];
  return (code, needle) => h.cli(o.label, 'ledger.mjs')(['findings-append', o.file, '--returns', o.returns, '--round', o.round, ...more], code, needle);
}

// The fields of a row that differ from the wanted values, named with what the row holds.
function mismatch(row, want) {
  if (row === undefined) return ['no such row'];
  return Object.entries(want).filter(([k, v]) => row[k] !== v).map(([k]) => `${k} is ${JSON.stringify(row[k])}`);
}

function link(h, target, rel) {
  const path = join(h.dir, rel);
  mkdirSync(dirname(path), { recursive: true });
  symlinkSync(target, path);
  return path;
}

// a Verify-stopped run whose verify file has no per_item files every row.
function verifyStopChecks(h) {
  const returns = join(h.dir, 'k2/ret');
  h.file('k2/ret/fix-A.json', { status: 'DONE', findings: ['MAJOR .claude/skills/deliver/scripts/ledger.mjs:1 planted'], paused_items: [] });
  const verify = h.file('k2/ret/verify-L3.json', { summary_lines: [], findings: [], paused_items: [{ item: 'V9', reason: 'planted' }] });
  const result = h.file('k2/result.json', { stopped: 'Verify did not finish: PAUSE', verify: { status: 'PAUSE', digest: 'd', return_path: verify },
    seats: { A: seat('A', 'DONE', join(returns, 'fix-A.json')) }, owes_verification: true });
  const file = h.file('k2/F.jsonl', '');
  append(h, { label: 'a Verify-stopped run with no per_item appends', file, returns, round: 'L3', result })(0);
  const rows = rowsOf(file);
  h.green('exactly three rows: the seat finding, the verify pause and the owed verification', rows.length === 3 ? [] : [`${rows.length} rows`]);
  h.green('the seat A finding row', mismatch(rows.find((r) => r.stage === 'fix'), { source: 'A', severity: 'MAJOR', round: 'L3' }));
  h.green('the verify pause row', mismatch(rows.find((r) => r.stage === 'pause'), { source: 'L3', severity: 'MAJOR', owner: 'orchestrator',
    where: 'paused item "V9" of verify L3', evidence: `${verify} paused_items[0]`, issue: 'paused: planted' }));
  h.green('the owed-verification row', mismatch(rows.find((r) => r.stage === 'owed'), { id: `L3-owed-verify-${h8(result)}-1`, source: 'verify',
    severity: 'MAJOR', owner: 'orchestrator', where: 'owed verification of round L3', evidence: `${result} stopped`,
    issue: "verify PAUSE: the round's verification is still owed", fix: OWED_FIX }));
  const control = h.file('k2/F2.jsonl', '');
  append(h, { label: 'control: without --result a verify file with no per_item is a defect', file: control, returns, round: 'L3' })(1, 'per_item is missing');
  h.green('control: the refused append leaves the file empty', textOf(control) === '' ? [] : ['the file changed']);
}

// the verifier's paused_items become stage-pause rows owned by the orchestrator.
function verifyPausedChecks(h) {
  const verify = h.file('k1/ret/verify-L1.json', { per_item: [], summary_lines: [], findings: [],
    paused_items: [{ item: 'V2 suite', reason: 'host saturated' }, { item: 'V3', reason: 'no time' }] });
  const file = h.file('k1/F.jsonl', '');
  append(h, { label: 'verify paused_items append', file, returns: join(h.dir, 'k1/ret'), round: 'L1' })(0);
  const pause = rowsOf(file).filter((r) => r.stage === 'pause');
  const owned = pause.length === 2 && pause.every((r) => r.owner === 'orchestrator' && r.source === 'L1' && r.severity === 'MAJOR');
  h.green('two verify paused items give two MAJOR stage-pause rows owned by the orchestrator', owned ? [] : [JSON.stringify(pause).slice(0, 300)]);
  h.green('the second pause row names its item and index', mismatch(pause[1], { where: 'paused item "V3" of verify L1',
    evidence: `${verify} paused_items[1]`, issue: 'paused: no time' }));
  h.file('k1/bad/verify-L1.json', { per_item: [], summary_lines: [], findings: [], paused_items: [{ item: 'PLANTEDpi' }] });
  const out = append(h, { label: 'a malformed verify paused item is named by index', file, returns: join(h.dir, 'k1/bad'), round: 'L1' })(1, 'paused_items[0]');
  h.green('the malformed paused item reaches no output', noPlanted(out));
}

// a NO RETURN stop has no verify file and still leaves the owed-verification row.
function noReturnChecks(h) {
  const returns = join(h.dir, 'k2n/ret');
  h.file('k2n/ret/fix-A.json', { status: 'DONE', findings: [], paused_items: [] });
  const stop = (name, stopped) => h.file(`k2n/${name}.json`, { stopped, verify: null, seats: { A: seat('A', 'DONE', join(returns, 'fix-A.json')) }, owes_verification: true });
  const result = stop('result', 'Verify did not finish: NO RETURN');
  const file = h.file('k2n/F.jsonl', '');
  append(h, { label: 'a NO RETURN stop appends', file, returns, round: 'L2', result })(0);
  const rows = rowsOf(file);
  h.green('a NO RETURN stop gives one owed-verification row', rows.length === 1
    ? mismatch(rows[0], { id: `L2-owed-verify-${h8(result)}-1`, issue: "verify NO RETURN: the round's verification is still owed" }) : [`${rows.length} rows`]);
  const odd = stop('odd', 'Verify did not finish: PLANTEDst');
  const out = append(h, { label: 'a Verify stop with an unknown status appends', file, returns, round: 'L2', result: odd })(0);
  const issue = mismatch(rowsOf(file).at(-1), { issue: "verify not DONE: the round's verification is still owed" });
  h.green('an unknown verify status reads "not DONE" and is not echoed', [...issue, ...noPlanted(out), ...(textOf(file).includes('PLANTED') ? ['the status is in a row'] : [])]);
}

// a FAILED seat that lists no findings still keeps one MAJOR row.
function failedSeatChecks(h) {
  const ret = h.file('k3/ret/fix-F.json', { status: 'FAILED', findings: [], paused_items: [] });
  const result = h.file('k3/result.json', { stopped: 'Fix did not finish: F', paused: [], owes_verification: true, seats: { F: seat('F', 'FAILED', ret) } });
  const file = h.file('k3/F.jsonl', '');
  append(h, { label: 'a FAILED seat with no findings appends', file, returns: join(h.dir, 'k3/ret'), round: 'L22', result })(0);
  const rows = rowsOf(file);
  h.green('a FAILED seat gives one row', rows.length === 1 ? mismatch(rows[0], { id: `L22-failed-F-${h8(result)}-1`, stage: 'failed', source: 'F',
    severity: 'MAJOR', owner: 'F', where: 'failed seat F', evidence: `${result} seats.F`, issue: 'seat F FAILED: its return file holds the detail', fix: NO_FIX }) : [`${rows.length} rows`]);
}

// the critic's cross-round collision; only a row of the judged round tracks a verify item.
function roundLabelChecks(h) {
  h.file('k4/r/result.json', { verify: { per_item: [{ item: 'V1 shared', verdict: 'RED', note: 'n' }] }, review: EMPTY });
  const old = JSON.stringify({ id: 'OLD-item-x-1', round: 'OLD', item: 'V1 shared', severity: 'MAJOR', status: 'OPEN', owner: 'o', where: 'w', evidence: 'e', issue: 'i', fix: 'f' });
  const gate = (label, findings, more) => (code, needle) => h.cli(label, 'ledger.mjs')(['round', join(h.dir, 'k4/r'), '--findings', findings, ...more], code, needle);
  const file = h.file('k4/F.jsonl', `${old}\n`);
  gate('a row of another round never tracks the item', file, ['--round', 'NEW'])(1, 'per_item[0]');
  gate('the row of the same round tracks the item', file, ['--round', 'OLD'])(0);
  gate('no --round is a usage error', file, [])(2, '--round');
  gate('an empty --round is a usage error', file, ['--round='])(2, '--round');
  gate('a --round outside the label class is a usage error', file, ['--round', 'a;b'])(2, '--round');
  const bare = h.file('k4/F2.jsonl', `${old.replace('"round":"OLD",', '')}\n`);
  gate('a row with no round never tracks the item', bare, ['--round', 'OLD'])(1, 'per_item[0]');
}

// a verify pointer whose status is present and not DONE fails the gate.
function verifyStatusChecks(h) {
  const confirmed = h.file('k5/ret/verify-R.json', { per_item: [{ item: 'claim-1', verdict: 'CONFIRMED', note: '' }], summary_lines: [], findings: [] });
  const gate = (label, name, status) => (code, needle) => {
    h.file(`k5/${name}/result.json`, { seats: {}, verify: { ...pointer(confirmed), status }, review: EMPTY });
    return h.cli(label, 'ledger.mjs')(['round', join(h.dir, 'k5', name), '--findings', h.file('k5/F.jsonl', ''), '--round', 'R5'], code, needle);
  };
  gate('a PAUSE pointer with an all-CONFIRMED file fails the gate', 'pause', 'PAUSE')(1, 'verify status PAUSE is not DONE');
  const odd = gate('an unknown pointer status fails the gate unnamed', 'odd', 'PLANTEDvs')(1, 'verify status is not DONE');
  h.green('the unknown status reaches no output', noPlanted(odd));
  gate('control: a DONE pointer with an all-CONFIRMED file passes', 'done', 'DONE')(0);
}

// Containment by real path; a symbolic link is refused and named by file name only.
function realPathChecks(h) {
  const outside = h.file('s5/outside/fix-B.json', { status: 'DONE', findings: ['MAJOR a.ts:1 from outside'], paused_items: [] });
  const outDir = dirname(outside);
  const verifyOut = h.file('s5/outside/verify-L5.json', { per_item: [], summary_lines: [], findings: ['MAJOR v.ts:1 from outside'] });
  const file = h.file('s5/F.jsonl', '');
  const refused = (label, o, needle) => {
    const out = append(h, { label, file, round: 'L5', ...o })(1, needle);
    h.green(`${label}: the file name only, and nothing appended`, out.stderr.includes(outDir) || textOf(file) !== '' ? [out.stderr.slice(0, 300)] : []);
  };
  link(h, outside, 's5/r1/fix-B.json');
  refused('a fix-*.json in --returns that is a symlink to a file outside', { returns: join(h.dir, 's5/r1') }, 'fix-B.json in --returns is a symbolic link');
  const viaLink = link(h, outside, 's5/r2/link-C.json');
  const r2 = h.file('s5/r2.json', { stopped: 'Fix did not finish: X', seats: { C: seat('C', 'DONE', viaLink) } });
  refused('a result return_path that is a symlink inside --returns', { returns: join(h.dir, 's5/r2'), result: r2 }, 'link-C.json is a symbolic link');
  link(h, outDir, 's5/r3/sub');
  const r3 = h.file('s5/r3.json', { stopped: 'Fix did not finish: X', seats: { D: seat('D', 'DONE', join(h.dir, 's5/r3/sub/fix-B.json')) } });
  refused('a return_path under a symlinked folder of --returns', { returns: join(h.dir, 's5/r3'), result: r3 }, 'fix-B.json is outside --returns by its real path');
  link(h, verifyOut, 's5/r4/verify-L5.json');
  refused('a verify-<label>.json in --returns that is a symlink', { returns: join(h.dir, 's5/r4') }, 'verify-L5.json in --returns is a symbolic link');
}

// a crafted return_path and a crafted seats key are withheld, never echoed.
function withheldAppendChecks(h) {
  const returns = join(h.dir, 's4/ret');
  h.file('s4/ret/fix-A.json', { status: 'DONE', findings: [], paused_items: [] });
  const seats = { A: seat('A', 'DONE', `/x/PLANTEDp\n${ESC}[31m/fix-A.json`), [`B${ESC}[2JPLANTEDk`]: { status: 'BOGUS' } };
  const result = h.file('s4/result.json', { stopped: 'Fix did not finish: B', seats });
  const out = append(h, { label: 'a crafted return_path is withheld', file: h.file('s4/F.jsonl', ''), returns, round: 'L4', result })(1, '<path withheld>');
  h.green('a crafted seats key is withheld', out.stderr.includes('<id withheld>') ? [] : [out.stderr.slice(0, 300)]);
  h.green('no planted byte reaches stdout or stderr', noPlanted(out));
}

// the lock is named after the file's real path, so a second spelling finds it held.
function lockSpellingChecks(h) {
  const returns = join(h.dir, 's7/ret');
  h.file('s7/ret/fix-A.json', { status: 'DONE', findings: ['MINOR a.ts:1 one row'], paused_items: [] });
  const real = h.file('s7/real/F.jsonl', '');
  mkdirSync(`${real}.lock`);
  const viaFolder = join(link(h, dirname(real), 's7/folder'), 'F.jsonl');
  append(h, { label: 'a FINDINGS file reached through a symlinked folder finds its lock held', file: viaFolder, returns, round: 'L7' })(1, 'F.jsonl.lock');
  const viaFile = link(h, real, 's7/alias.jsonl');
  append(h, { label: 'a FINDINGS file reached through a symlinked file finds its lock held', file: viaFile, returns, round: 'L7' })(1, 'F.jsonl.lock is held');
  h.green('neither spelling appended under the held lock', textOf(real) === '' ? [] : ['the file changed']);
}

// item texts, verdicts, tickets, commands, stopped texts, severities, statuses and ids are withheld.
function withheldGateChecks(h) {
  const gate = (label, name, result) => (code, needle) => {
    h.file(`s10/${name}/result.json`, result);
    return h.cli(label, 'ledger.mjs')(['round', join(h.dir, 's10', name), '--findings', h.file('s10/F.jsonl', ''), '--round', 'R10'], code, needle);
  };
  const items = { per_item: [{ item: `PLANTEDitem${ESC}[2J`, verdict: 'RED', note: '' }, { item: 'V2', verdict: 'PLANTEDverdict', note: '' }] };
  const item = gate('an untracked item is named by index and length', 'item', { verify: items, review: EMPTY })(1, 'verify per_item[0] (15 characters) is RED');
  h.green('an item text and an unknown verdict reach no output', noPlanted(item));
  const finding = { severity: 'MAJOR', ticket: 'PLANTED tk', where: 'a:1', evidence: '', issue: 'i', fix: 'f', evidence_request: ['PLANTEDcmd'] };
  const req = gate('an unanswered request is named by index', 'req', { verify: { per_item: [] }, review: { blocking_or_critical: 0, findings: [finding] } })(1,
    'review.findings[0].evidence_request[0] (10 characters) is not answered');
  h.green('a ticket outside the id class and a command reach no output', noPlanted(req));
  const stop = gate('a crafted stopped text is withheld', 'stop', { stopped: `PLANTEDstop${ESC}[2J` })(1, 'round stopped');
  h.green('the stopped text reaches no output', noPlanted(stop));
  const row = (over) => JSON.stringify({ id: `F${ESC}PLANTEDid`, owner: 'o', where: 'w', evidence: 'e', issue: 'i', fix: 'f', ...over });
  const rows = h.file('s10/rows.jsonl', `${row({ severity: 'PLANTEDsev', status: 'PLANTEDstat' })}\n${row({ severity: 'CRITICAL', status: 'PLANTEDst2' })}\n`);
  const shape = h.cli('a bad severity and status are named by field', 'ledger.mjs')(['findings', rows], 1, 'severity is not one of');
  h.green('a severity, a status and an id reach no output', noPlanted(shape));
}

export function runLedgerSelfTestPart3(h) {
  verifyStopChecks(h);
  verifyPausedChecks(h);
  noReturnChecks(h);
  failedSeatChecks(h);
  roundLabelChecks(h);
  verifyStatusChecks(h);
  realPathChecks(h);
  withheldAppendChecks(h);
  lockSpellingChecks(h);
  withheldGateChecks(h);
}
