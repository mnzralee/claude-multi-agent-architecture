#!/usr/bin/env node
// Programme ledger checks for the deliver skill. Plain node, no dependencies.
// Exit 0 pass, 1 defect (each on stderr), 2 usage or unreadable input. `--self-test` plants each defect.
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { finish, ID_RE, main, parseJson, readJson, readText, replaceAtomically, requirePositional, showPath, submoduleRepos, utcNow, writeNew, REPO_ROOT, UsageError } from './lib/common.mjs';
import { closureDefects, closedDefects, uiApprovalDefects, validateTimeline } from './lib/timeline.mjs';
import { acceptedDefects, handoffDefects, lanesDefects, setStatus, validateRegister } from './lib/contracts.mjs';
import { approvalFor, configDefects, minimumTier, parseApprovals, TIER_ORDER, tierPolicy } from './lib/programme.mjs';
import { forecast, report, slipReport } from './lib/schedule.mjs';
import { findingsDefects, lessonsDefects, readFindings, roundDefects, rulingDefects } from './lib/records.mjs';
import { scopeDefects } from './lib/scope.mjs';
import { closeAll, itemDeps } from './lib/closure.mjs';
import { runLogged } from './lib/evidence.mjs';
import { findingsAppendCommand } from './lib/findings-append.mjs';

const USAGE = `ledger.mjs <subcommand>
  check <TIMELINE.json> [--closure] [--closed] [--contracts <CONTRACTS.json>] [--approvals <APPROVALS.md>]
  scope <state> [--tests <dir,dir>]       contracts <CONTRACTS.json> [--accepted]
  contracts-set <CONTRACTS.json> <id> <status> --evidence <file> [--sha <sha>]
  lanes <PLAN.json> [--contracts <CONTRACTS.json>]   config <state>   tier <state>
  round <round dir> --findings <FINDINGS.jsonl> --round <label>      findings <FINDINGS.jsonl>
  findings-append <FINDINGS.jsonl> --returns <returns_dir> --round <label> [--result <result.json>] [--owner <name>]
  slip <TIMELINE.json> [--now <UTC>]      forecast <state> --reason <id> [--now <UTC>]
  report <state> --by <cron|round|session> [--now <UTC>]
  lessons <lessons.md> [--since YYYY-MM-DD --findings <FINDINGS.jsonl>]   ruling <file>
  deps <state>   close <state>   init <state> [--small]
  run --repo <dir> --log <file> [--cwd <dir>] -- <command>`;

function loadJson(path) {
  const { value, defects } = readJson(path);
  return { value, defects };
}

function check(args) {
  const [path] = requirePositional(args, 1, USAGE);
  const { value, defects } = loadJson(path);
  if (defects.length > 0) return finish('check', defects);
  const out = validateTimeline(value);
  if (out.length > 0) return finish('check', out);
  const repos = submoduleRepos();
  if (args.flags.closure) out.push(...closureDefects(value, repos));
  if (args.flags.closed) out.push(...closedDefects(value));
  if (typeof args.flags.approvals === 'string') {
    const entries = parseApprovals(readText(args.flags.approvals));
    out.push(...uiApprovalDefects(value, (subject) => approvalFor(entries, subject) !== null));
  }
  if (typeof args.flags.contracts === 'string') {
    const reg = loadJson(args.flags.contracts);
    out.push(...reg.defects, ...(reg.value ? handoffDefects(value, reg.value, repos) : []));
  }
  return finish('check', out, [`items ${value.length}`]);
}

function scope(args) {
  const [state] = requirePositional(args, 1, USAGE);
  const timeline = loadJson(join(state, 'TIMELINE.json'));
  const reqs = loadJson(join(state, 'REQUIREMENTS.json'));
  const defects = [...timeline.defects, ...reqs.defects];
  if (defects.length > 0) return finish('scope', defects);
  if (!reqs.value || !Array.isArray(reqs.value.requirements)) return finish('scope', ['REQUIREMENTS.json has no "requirements" array']);
  const dirs = typeof args.flags.tests === 'string' ? args.flags.tests.split(',').map((d) => d.trim()) : [];
  return finish('scope', scopeDefects({ state, items: timeline.value, requirements: reqs.value.requirements, testDirs: dirs }));
}

function contracts(args) {
  const [path] = requirePositional(args, 1, USAGE);
  const { value, defects } = loadJson(path);
  if (defects.length > 0) return finish('contracts', defects);
  const out = validateRegister(value);
  if (out.length === 0 && args.flags.accepted) out.push(...acceptedDefects(value));
  return finish('contracts', out);
}

function contractsSet(args) {
  const [path, id, to] = requirePositional(args, 3, USAGE);
  if (typeof args.flags.evidence !== 'string') throw new UsageError('contracts-set needs --evidence <file>');
  const { value, defects } = loadJson(path);
  if (defects.length > 0) return finish('contracts-set', defects);
  const shape = validateRegister(value);
  if (shape.length > 0) return finish('contracts-set', shape);
  const sha = typeof args.flags.sha === 'string' ? args.flags.sha : undefined;
  return finish('contracts-set', setStatus(path, value, { id, to, evidence: args.flags.evidence, sha }));
}

function lanes(args) {
  const [path] = requirePositional(args, 1, USAGE);
  const plan = loadJson(path);
  const reg = typeof args.flags.contracts === 'string' ? loadJson(args.flags.contracts) : { value: null, defects: [] };
  const defects = [...plan.defects, ...reg.defects];
  return finish('lanes', defects.length > 0 ? defects : lanesDefects(plan.value, reg.value));
}

function config(args) {
  const [state] = requirePositional(args, 1, USAGE);
  const programme = loadJson(join(state, 'PROGRAMME.json'));
  if (programme.defects.length > 0) return finish('config', programme.defects);
  const approvals = existsSync(join(state, 'APPROVALS.md')) ? readText(join(state, 'APPROVALS.md')) : '';
  const notes = TIER_ORDER.includes(programme.value.tier) ? [`tier ${programme.value.tier}`] : [];
  return finish('config', configDefects(programme.value, approvals), notes);
}

function tier(args) {
  const [state] = requirePositional(args, 1, USAGE);
  const plan = loadJson(join(state, 'PLAN.json'));
  const programme = loadJson(join(state, 'PROGRAMME.json'));
  const defects = [...plan.defects, ...programme.defects];
  if (defects.length > 0) return finish('tier', defects);
  const shape = lanesDefects(plan.value, null).filter((d) => d.startsWith('PLAN.json') || d.startsWith('lane #'));
  if (shape.length > 0) return finish('tier', shape);
  const min = minimumTier(plan.value, tierPolicy(programme.value));
  const stated = programme.value.tier;
  const low = TIER_ORDER.indexOf(stated) < TIER_ORDER.indexOf(min.tier);
  return finish('tier', low ? [`stated tier ${stated} is below the computed minimum ${min.tier}: ${min.why}`] : [], [`computed minimum tier ${min.tier} (${min.why}); stated ${stated}`]);
}

const isPointer = (v) => v !== null && typeof v === 'object' && !Array.isArray(v.per_item) && typeof v.return_path === 'string';
const VERIFY_STATUSES = ['FAILED', 'PAUSE', 'NO RETURN'];

// a pointer whose status is present and not DONE fails the gate, whatever its file holds.
function pointerStatusDefects(verify, name) {
  if (verify.status === undefined || verify.status === 'DONE') return [];
  return [VERIFY_STATUSES.includes(verify.status) ? `${name} status ${verify.status} is not DONE` : `${name} status is not DONE`];
}

function resolvePointer(verify, name) {
  const status = pointerStatusDefects(verify, name);
  if (status.length > 0) return { defects: status };
  const path = verify.return_path;
  if (!existsSync(path)) return { defects: [`${name} return ${showPath(path)} does not exist`] };
  const file = parseJson(readText(path), showPath(path));
  if (file.defects.length > 0) return { defects: file.defects };
  if (file.value === null || !Array.isArray(file.value.per_item)) return { defects: [`${name} return ${showPath(path)} has no per_item array`] };
  return { verify: { ...verify, per_item: file.value.per_item }, defects: [] };
}

// deliver-round.js returns verify as a pointer { status, digest, return_path }, and the verifier's per_item
// lives in that return file. An inline { per_item } (older round scripts) is judged as it stands. The path is
// agent-written, so it prints only inside its class. I-2a: closing.verify and touch.verify resolve the same way.
function withVerifyItems(result) {
  if (result === null || typeof result !== 'object' || result.stopped) return { result, defects: [] };
  let out = result;
  for (const key of ['', 'closing', 'touch']) {
    const holder = key === '' ? out : out[key];
    if (holder === null || typeof holder !== 'object' || !isPointer(holder.verify)) continue;
    const resolved = resolvePointer(holder.verify, key === '' ? 'verify' : `${key}.verify`);
    if (resolved.defects.length > 0) return { result, defects: resolved.defects };
    out = key === '' ? { ...out, verify: resolved.verify } : { ...out, [key]: { ...holder, verify: resolved.verify } };
  }
  return { result: out, defects: [] };
}

// the gate judges one round, named by a required label in the id class.
function roundLabel(flags) {
  if (typeof flags.round !== 'string' || !ID_RE.test(flags.round)) throw new UsageError(`round needs --round <label> (letters, digits, dot, dash and underscore).\n${USAGE}`);
  return flags.round;
}

function round(args) {
  const [dir] = requirePositional(args, 1, USAGE);
  if (typeof args.flags.findings !== 'string') throw new UsageError('round needs --findings <FINDINGS.jsonl>');
  const label = roundLabel(args.flags);
  const result = loadJson(join(dir, 'result.json'));
  const answers = existsSync(join(dir, 'evidence.json')) ? loadJson(join(dir, 'evidence.json')) : { value: [], defects: [] };
  const findings = readFindings(args.flags.findings);
  const defects = [...result.defects, ...answers.defects, ...findings.defects];
  if (defects.length > 0) return finish('round', defects);
  const resolved = withVerifyItems(result.value);
  if (resolved.defects.length > 0) return finish('round', resolved.defects);
  // A non-CONFIRMED verify item is tracked only by a row of this round naming it; rows of other rounds never count.
  const tracked = new Set(findings.rows.filter((r) => r !== null && typeof r === 'object' && typeof r.item === 'string')
    .filter((r) => r.round === label).map((r) => r.item));
  return finish('round', roundDefects(resolved.result, answers.value, tracked));
}

function slip(args) {
  const [path] = requirePositional(args, 1, USAGE);
  const { value, defects } = loadJson(path);
  const shape = defects.length > 0 ? defects : validateTimeline(value);
  if (shape.length > 0) return finish('slip', shape);
  const { rows, criticalSlips } = slipReport(value, utcNow(args.flags));
  const notes = rows.map((r) => `slip ${r.id} ${r.slip}d${r.critical ? ' critical' : ''}${r.external ? ' external' : ''}`);
  return finish('slip', criticalSlips.map((r) => `${r.id} on the critical path is ${r.slip} day(s) past its P80`), notes);
}

function forecastCmd(args) {
  const [state] = requirePositional(args, 1, USAGE);
  if (typeof args.flags.reason !== 'string') throw new UsageError('forecast needs --reason <CR id or trigger>');
  const path = join(state, 'TIMELINE.json');
  const { value, defects } = loadJson(path);
  const shape = defects.length > 0 ? defects : validateTimeline(value);
  if (shape.length > 0) return finish('forecast', shape);
  const moved = forecast(value, { now: utcNow(args.flags), reason: args.flags.reason });
  replaceAtomically(path, `${JSON.stringify(value, null, 1)}\n`);
  return finish('forecast', [], [`moved ${moved.length} item(s): ${moved.slice(0, 40).join(', ')}`]);
}

function reportCmd(args) {
  const [state] = requirePositional(args, 1, USAGE);
  if (!['cron', 'round', 'session'].includes(args.flags.by)) throw new UsageError('report needs --by cron|round|session');
  const { value, defects } = loadJson(join(state, 'TIMELINE.json'));
  const shape = defects.length > 0 ? defects : validateTimeline(value);
  if (shape.length > 0) return finish('report', shape);
  const findingsPath = join(state, 'FINDINGS.jsonl');
  const rows = existsSync(findingsPath) ? readFindings(findingsPath).rows : [];
  const openBlocking = rows.filter((r) => ['BLOCKING', 'CRITICAL'].includes(r.severity) && r.status !== 'FIXED').length;
  const text = report(value, { now: utcNow(args.flags), by: args.flags.by, openBlocking });
  replaceAtomically(join(state, 'STATUS.md'), text);
  process.stdout.write(text);
  return 0;
}

function lessons(args) {
  const [path] = requirePositional(args, 1, USAGE);
  const findingsRows = typeof args.flags.findings === 'string' ? readFindings(args.flags.findings).rows : null;
  const since = typeof args.flags.since === 'string' ? args.flags.since : null;
  return finish('lessons', lessonsDefects(readText(path), { since, findingsRows }));
}

function deps(args) {
  const [state] = requirePositional(args, 1, USAGE);
  const release = loadJson(join(state, 'RELEASE.json'));
  if (release.defects.length > 0) return finish('deps', release.defects);
  return finish('deps', itemDeps({ state, root: REPO_ROOT, release: release.value }));
}

function close(args) {
  const [state] = requirePositional(args, 1, USAGE);
  const { results, notes } = closeAll(state, { root: REPO_ROOT });
  for (const r of results) process.stdout.write(`${r.defects.length === 0 ? 'PASS' : 'FAIL'} closure item ${r.label}\n`);
  return finish('close', results.flatMap((r) => r.defects.map((d) => `item ${r.label.split(' ')[0]}: ${d}`)), notes);
}

function init(args) {
  const [state] = requirePositional(args, 1, USAGE);
  if (existsSync(join(state, 'TIMELINE.json'))) throw new UsageError(`${state} already holds TIMELINE.json; init never overwrites`);
  for (const dir of ['briefs', 'workflows', 'rounds', 'logs', 'serb', 'trace', 'design', 'closure', 'worktrees']) mkdirSync(join(state, dir), { recursive: true });
  writeNew(join(state, 'TIMELINE.json'), '[]\n');
  writeNew(join(state, 'CONTRACTS.json'), '{\n  "contracts": []\n}\n');
  writeNew(join(state, 'FINDINGS.jsonl'), '');
  writeNew(join(state, 'CHANGES.md'), '# Change requests (append-only, cat >>)\n');
  writeNew(join(state, 'APPROVALS.md'), '# Owner approvals (append-only, cat >>)\n');
  process.stdout.write(`initialized ${state}${args.flags.small ? ' (tier S: add the one item with its P50 and P80 before the first round)' : ''}\n`);
  return 0;
}

function runCmd(args) {
  if (typeof args.flags.repo !== 'string' || typeof args.flags.log !== 'string' || args.positional.length === 0) throw new UsageError(USAGE);
  const command = args.positional.join(' ');
  return runLogged({ repo: args.flags.repo, cwd: typeof args.flags.cwd === 'string' ? args.flags.cwd : args.flags.repo, log: args.flags.log, command });
}

async function selfTest() {
  const { runLedgerSelfTest } = await import('./selftest/ledger.selftest.mjs');
  process.exitCode = runLedgerSelfTest();
}

if (process.argv[2] === '--self-test') {
  await selfTest();
} else {
  main({ check, scope, contracts, 'contracts-set': contractsSet, lanes, config, tier, round, findings: (a) => finish('findings', findingsDefects(requirePositional(a, 1, USAGE)[0])),
    slip, forecast: forecastCmd, report: reportCmd, lessons, ruling: (a) => { const [f] = requirePositional(a, 1, USAGE); return finish('ruling', rulingDefects(readText(f), f)); },
    deps, close, init, run: runCmd, 'findings-append': (a) => findingsAppendCommand(a, USAGE) }, USAGE);
}
