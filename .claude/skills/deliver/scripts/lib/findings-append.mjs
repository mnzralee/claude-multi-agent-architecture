// findings-append (references/round.md section 4, return shape C2 and interface I-6): every seat,
// verifier, review, security and critic finding of a round, every paused item of a seat or of the verifier, every
// verify item that is not CONFIRMED, every FAILED seat, every seat whose brief is still owed and a verification still
// owed after a Verify stop becomes one OPEN row of FINDINGS.jsonl. Every input is read and checked first: one malformed
// finding string or return refuses the whole append. A row already present with identical content is skipped, so a
// stopped run and its continue runs append under one label; the same id with other content refuses.
// The append itself goes through appendJsonRows (lib/common.mjs), which never rewrites the file's earlier bytes.
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { basename, join, resolve, sep } from 'node:path';
import { appendJsonRows, finish, ID_RE, parseJson, requirePositional, sha256, showId, showPath, UsageError } from './common.mjs';
import { SEVERITIES } from './records.mjs';

const FIX_FILE = /^fix-(.+)\.json$/;
// "<SEVERITY> <where> <text>" or "<SEVERITY> <where> (anchor: "<anchor>") <text>"; where is <path>:<n>,
// <path>:<n>-<m>, <path>:0 or commit:<sha>, and the anchor takes \" and \\ escapes (interface I-2).
const FINDING = /^(BLOCKING|CRITICAL|MAJOR|MINOR) (commit:[0-9a-f]{7,40}|\S+:\d+(?:-\d+)?) (?:\(anchor: "((?:[^"\\\n]|\\["\\])*)"\) )?(.+)$/;
const RESULT_STAGES = ['review', 'security', 'critic'];
const RETURNED = ['DONE', 'FAILED', 'PAUSE'];
const OWED = ['NO RETURN', 'NOT RUN'];
const VERIFY_STOP = 'Verify did not finish: ';
const VERIFY_STATUSES = ['NO RETURN', 'FAILED', 'PAUSE'];
const EXTRAS = ['anchor', 'ticket', 'evidence_request', 'item'];
const NO_FIX = 'not stated in the return; the owner states it before FIXED';
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isVerifyStop = (body) => typeof body.stopped === 'string' && body.stopped.startsWith(VERIFY_STOP);

// ids are <label>-<stage>-<source>-<h>-<n>: h is the first 8 hex digits of the source file's SHA-256, and n counts
// from 1 within that file and stage, so a continue run's new return file never collides with the stopped run's.
function row(ctx, n, f) {
  const out = { id: `${ctx.round}-${ctx.stage}-${ctx.source}-${ctx.hash}-${n}`, round: ctx.round, stage: ctx.stage, source: ctx.source,
    severity: f.severity, status: 'OPEN', owner: f.owner === undefined ? ctx.owner : f.owner, where: f.where, evidence: f.evidence, issue: f.issue, fix: f.fix };
  for (const key of EXTRAS) if (f[key] !== undefined) out[key] = f[key];
  return out;
}

function loadFile(path, defects) {
  const text = readFileSync(path, 'utf8');
  const parsed = parseJson(text, showPath(path));
  defects.push(...parsed.defects);
  if (parsed.defects.length > 0) return null;
  if (isObject(parsed.value)) return { body: parsed.value, hash: sha256(text).slice(0, 8) };
  defects.push(`${showPath(path)}: is not a JSON object`);
  return null;
}

// a return file in --returns is a regular file, never a symbolic link, and is named by file name only.
function refusedFile(path, stat, defects) {
  if (stat.isFile()) return false;
  defects.push(`${showPath(basename(path))} in --returns is ${stat.isSymbolicLink() ? 'a symbolic link' : 'not a regular file'}; refused`);
  return true;
}

function parseFinding(text) {
  const m = typeof text === 'string' ? FINDING.exec(text.trim()) : null;
  if (m === null || m[3] === '' || (m[3] === undefined && m[4].startsWith('(anchor:'))) return null;
  const fields = { severity: m[1], where: m[2], issue: m[4] };
  return m[3] === undefined ? fields : { ...fields, anchor: m[3].replace(/\\(["\\])/g, '$1') };
}

// A malformed string is named by file, index and length only: its text may quote evidence.
function stringRows(ctx, findings, defects) {
  if (!Array.isArray(findings)) { defects.push(`${showPath(ctx.path)}: findings is not an array`); return []; }
  return findings.flatMap((text, i) => {
    const parsed = parseFinding(text);
    if (parsed !== null) return [row(ctx, i + 1, { ...parsed, evidence: `${ctx.path} findings[${i}]`, fix: NO_FIX })];
    const length = typeof text === 'string' ? text.length : 0;
    defects.push(`${showPath(ctx.path)} findings[${i}]: malformed finding string of length ${length}, want "<SEVERITY> <where> [(anchor: \\"...\\")] <text>"`);
    return [];
  });
}

// A paused item is MAJOR: a seat's is owned by the seat, the verifier's by the orchestrator; ctx.pause names
// the owner and what paused. A return written without paused_items has no paused_items, and that gives no row.
function pausedRows(ctx, items, defects) {
  if (items === undefined) return [];
  if (!Array.isArray(items)) { defects.push(`${showPath(ctx.path)}: paused_items is not an array`); return []; }
  return items.flatMap((p, i) => {
    if (isObject(p) && typeof p.item === 'string' && p.item !== '' && typeof p.reason === 'string' && p.reason !== '') {
      return [row(ctx, i + 1, { severity: 'MAJOR', owner: ctx.pause.owner, where: `paused item "${p.item}" of ${ctx.pause.of}`,
        evidence: `${ctx.path} paused_items[${i}]`, issue: `paused: ${p.reason}`, fix: NO_FIX })];
    }
    defects.push(`${showPath(ctx.path)} paused_items[${i}]: needs a non-empty item and reason`);
    return [];
  });
}

// A verify item that is not CONFIRMED is tracked by its item text, which `ledger.mjs round` matches within its round
//. After a Verify stop a missing per_item is owed work, not a defect.
function itemRows(ctx, items, defects) {
  if (!Array.isArray(items)) {
    if (!ctx.verifyStop) defects.push(`${showPath(ctx.path)}: per_item is missing or not an array`);
    return [];
  }
  const open = items.map((x, i) => ({ x, i })).filter(({ x, i }) => {
    const ok = isObject(x) && typeof x.item === 'string' && x.item !== '' && typeof x.verdict === 'string';
    if (!ok) defects.push(`${showPath(ctx.path)} per_item[${i}]: needs a non-empty item and a verdict`);
    return ok && x.verdict !== 'CONFIRMED';
  });
  return open.map(({ x, i }, k) => row(ctx, k + 1, { severity: 'MAJOR', owner: 'orchestrator', where: `verify item ${i + 1} of round ${ctx.round}`,
    evidence: `${ctx.path} per_item[${i}]`, issue: `verify verdict ${x.verdict}: ${typeof x.note === 'string' ? x.note : '(no note)'}`, fix: NO_FIX, item: x.item }));
}

function verifyRows(dir, ctx, defects) {
  const path = join(dir, `verify-${ctx.round}.json`);
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (stat === undefined || refusedFile(path, stat, defects)) return [];
  const loaded = loadFile(path, defects);
  if (loaded === null) return [];
  const c = { ...ctx, path, hash: loaded.hash, source: ctx.round };
  return [...stringRows({ ...c, stage: 'verify' }, loaded.body.findings, defects),
    ...pausedRows({ ...c, stage: 'pause', pause: { owner: 'orchestrator', of: `verify ${ctx.round}` } }, loaded.body.paused_items, defects),
    ...itemRows({ ...c, stage: 'item' }, loaded.body.per_item, defects)];
}

function returnRows(dir, ctx, defects) {
  const rows = [];
  for (const name of readdirSync(dir).sort()) {
    const m = FIX_FILE.exec(name);
    const loaded = m === null || refusedFile(join(dir, name), lstatSync(join(dir, name)), defects) ? null : loadFile(join(dir, name), defects);
    if (loaded === null) continue;
    const c = { ...ctx, path: join(dir, name), hash: loaded.hash, source: m[1] };
    rows.push(...stringRows({ ...c, stage: 'fix' }, loaded.body.findings, defects),
      ...pausedRows({ ...c, stage: 'pause', pause: { owner: m[1], of: `seat ${m[1]}` } }, loaded.body.paused_items, defects));
  }
  return [...rows, ...verifyRows(dir, ctx, defects)];
}

function objectRows(ctx, findings, defects) {
  if (!Array.isArray(findings)) { defects.push(`${showPath(ctx.path)} ${ctx.stage}: findings is not an array`); return []; }
  return findings.flatMap((f, i) => {
    const missing = ['where', 'evidence', 'issue', 'fix'].filter((k) => !isObject(f) || typeof f[k] !== 'string' || f[k] === '');
    if (isObject(f) && SEVERITIES.includes(f.severity) && missing.length === 0) {
      return [row(ctx, i + 1, { severity: f.severity, where: f.where, evidence: f.evidence, issue: f.issue, fix: f.fix, ticket: f.ticket, evidence_request: f.evidence_request })];
    }
    defects.push(`${showPath(ctx.path)} ${ctx.stage}.findings[${i}]: malformed finding (a severity of ${SEVERITIES.join(', ')} and a non-empty where, evidence, issue and fix)`);
    return [];
  });
}

// A return the result names lies inside --returns by its real path, is no symbolic
// link and parses, or its findings would vanish unseen. A Verify stop may lack its verify file (missingOk).
function returnPathDefects({ label, path, returns, missingOk = false }) {
  if (typeof path !== 'string' || path === '') return [`${label} has no return_path`];
  if (!resolve(path).startsWith(`${resolve(returns)}${sep}`)) return [`${label} return_path ${showPath(path)} is outside --returns ${showPath(returns)}`];
  if (!existsSync(path)) return missingOk ? [] : [`${label} return_path ${showPath(path)} does not exist`];
  if (lstatSync(path).isSymbolicLink()) return [`${label} return_path file ${showPath(basename(path))} is a symbolic link; refused`];
  if (!realpathSync(path).startsWith(`${realpathSync(returns)}${sep}`)) return [`${label} return_path file ${showPath(basename(path))} is outside --returns by its real path`];
  return parseJson(readFileSync(path, 'utf8'), showPath(path)).defects;
}

// a FAILED seat keeps one MAJOR row, so its verdict outlives result.json once a continue run replaces it.
function failedRow(ctx, id) {
  return row({ ...ctx, stage: 'failed', source: id }, 1, { severity: 'MAJOR', owner: id, where: `failed seat ${id}`,
    evidence: `${ctx.path} seats.${id}`, issue: `seat ${id} FAILED: its return file holds the detail`, fix: NO_FIX });
}

function seatRows(ctx, seats, defects) {
  if (seats === undefined) return [];
  if (!isObject(seats)) { defects.push(`${showPath(ctx.path)}: seats is not an object`); return []; }
  const owed = [];
  const failed = [];
  for (const [id, seat] of Object.entries(seats)) {
    const status = isObject(seat) ? seat.status : undefined;
    if (RETURNED.includes(status)) defects.push(...returnPathDefects({ label: `seat ${showId(id)}`, path: seat.return_path, returns: ctx.returns }));
    else if (OWED.includes(status)) owed.push({ id, status });
    else defects.push(`${showPath(ctx.path)} seats.${showId(id)}: status is not one of ${[...RETURNED, ...OWED].join(', ')}`);
    if (status === 'FAILED') failed.push(failedRow(ctx, id));
  }
  return [...owed.map(({ id, status }, k) => row({ ...ctx, source: id }, k + 1, { severity: 'MAJOR', owner: id, where: `owed brief of seat ${id}`,
    evidence: `${ctx.path} seats.${id}`, issue: `seat ${id} ${status}: its brief is still owed`, fix: 'run the seat in a continue run, or record why its brief is dropped' })), ...failed];
}

// a Verify stop leaves one owed-verification row, whatever its verify file holds; the status prints in its enum.
function owedVerifyRow(ctx, stopped) {
  const status = stopped.slice(VERIFY_STOP.length);
  return row({ ...ctx, stage: 'owed', source: 'verify' }, 1, { severity: 'MAJOR', owner: 'orchestrator', where: `owed verification of round ${ctx.round}`,
    evidence: `${ctx.path} stopped`, issue: `verify ${VERIFY_STATUSES.includes(status) ? status : 'not DONE'}: the round's verification is still owed`,
    fix: 're-dispatch the verifier in a continue run with seats [] and prior naming every finished seat' });
}

function resultRows(result, ctx, defects) {
  const c = { ...ctx, path: result.path, hash: result.hash };
  const { body } = result;
  if (isObject(body.verify) && body.verify.return_path !== undefined) {
    defects.push(...returnPathDefects({ label: 'verify', path: body.verify.return_path, returns: ctx.returns, missingOk: ctx.verifyStop }));
  }
  const reviews = RESULT_STAGES.filter((stage) => isObject(body[stage])).flatMap((stage) => objectRows({ ...c, stage, source: stage }, body[stage].findings, defects));
  const owedVerify = ctx.verifyStop ? [owedVerifyRow(c, body.stopped)] : [];
  return [...seatRows({ ...c, stage: 'owed' }, body.seats, defects), ...owedVerify, ...reviews];
}

const canonical = (r) => JSON.stringify(r, Object.keys(r).sort());

// The duplicate rule given to appendJsonRows: an id already present with identical content is skipped and counted.
function sameContentRule(file) {
  return (existing, rows) => {
    const seen = new Map(existing.filter(isObject).map((r) => [r.id, canonical(r)]));
    const fresh = rows.filter((r) => !seen.has(r.id));
    const clash = rows.filter((r) => seen.has(r.id) && seen.get(r.id) !== canonical(r)).map((r) => `${showPath(file)} already holds ${showId(r.id)} with different content; nothing was appended`);
    return { rows: fresh, defects: clash, notes: [`skipped ${rows.length - fresh.length} identical row(s)`] };
  };
}

function input(path, label) {
  if (!existsSync(path)) throw new UsageError(`unreadable input: ${label} ${showPath(path)} does not exist`);
  return path;
}

// A flag given with no value is refused, never defaulted.
function commandContext(args, usage) {
  for (const flag of ['returns', 'round']) if (typeof args.flags[flag] !== 'string' || args.flags[flag] === '') throw new UsageError(`findings-append needs --${flag} <value>.\n${usage}`);
  for (const flag of ['owner', 'result']) {
    if (Object.hasOwn(args.flags, flag) && (typeof args.flags[flag] !== 'string' || args.flags[flag] === '')) throw new UsageError(`findings-append --${flag} needs a non-empty value.\n${usage}`);
  }
  if (!ID_RE.test(args.flags.round)) throw new UsageError('findings-append --round takes letters, digits, dot, dash and underscore only');
  return { round: args.flags.round, owner: Object.hasOwn(args.flags, 'owner') ? args.flags.owner : 'orchestrator', returns: args.flags.returns };
}

// The result is read first, so the returns are judged knowing whether it is a Verify stop.
function loadResult(args, defects) {
  if (!Object.hasOwn(args.flags, 'result')) return null;
  const path = input(args.flags.result, '--result');
  const loaded = loadFile(path, defects);
  return loaded === null ? null : { ...loaded, path };
}

export function findingsAppendCommand(args, usage) {
  const [file] = requirePositional(args, 1, usage);
  const ctx = commandContext(args, usage);
  const defects = [];
  const result = loadResult(args, defects);
  const run = { ...ctx, verifyStop: result !== null && isVerifyStop(result.body) };
  const rows = returnRows(input(ctx.returns, '--returns'), run, defects);
  if (result !== null) rows.push(...resultRows(result, run, defects));
  if (defects.length > 0) return finish('findings-append', [...defects, 'nothing was appended']);
  const out = appendJsonRows(input(file, 'FINDINGS file'), rows, sameContentRule(file));
  return finish('findings-append', out.defects, out.defects.length > 0 ? [] : [`appended ${out.appended} row(s) of round ${ctx.round} to ${showPath(file)}`, ...out.notes]);
}
