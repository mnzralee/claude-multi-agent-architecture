// Shared helpers for the deliver scripts. Plain node, no dependencies.
// Exit codes for every script: 0 pass, 1 defect (each defect on stderr), 2 usage or unreadable input.
import { appendFileSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmdirSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export class UsageError extends Error {}

export const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPO_ROOT = resolve(SKILL_DIR, '..', '..', '..');

// A defect, error or log line never echoes text an agent or a transcript can shape. An id prints only
// inside ID_RE and a path only inside PATH_RE; anything else prints as a fixed word.
export const ID_RE = /^[A-Za-z0-9_.-]+$/;
const PATH_RE = /^[A-Za-z0-9_./-]+$/;
export const showId = (value) => (typeof value === 'string' && ID_RE.test(value) ? value : '<id withheld>');
export const showPath = (value) => (typeof value === 'string' && PATH_RE.test(value) ? value : '<path withheld>');

export function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') { positional.push(...argv.slice(i + 1)); break; }
    if (!arg.startsWith('--')) { positional.push(arg); continue; }
    const eq = arg.indexOf('=');
    if (eq > 0) { flags[arg.slice(2, eq)] = arg.slice(eq + 1); continue; }
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) { flags[arg.slice(2)] = next; i += 1; } else { flags[arg.slice(2)] = true; }
  }
  return { positional, flags };
}

export function readText(path) {
  if (!existsSync(path)) throw new UsageError(`unreadable input: ${path} does not exist`);
  return readFileSync(path, 'utf8');
}

// A parse defect names the error class only: V8's SyntaxError message quotes the input around the bad token, and an
// input can be a transcript holding tool output or a finding quoting evidence.
function nameOfError(error) {
  return error instanceof Error ? error.name : typeof error;
}

// Unparsable JSON is a defect of the input, not a usage error, so it returns a defect string.
export function parseJson(text, label) {
  try {
    return { value: JSON.parse(text), defects: [] };
  } catch (error) {
    return { value: null, defects: [`${label}: unparsable JSON (${nameOfError(error)})`] };
  }
}

export function readJson(path) {
  return parseJson(readText(path), path);
}

// The one JSONL reader of the deliver scripts: every non-empty line parsed, an unparsable line a defect
// naming the label and the line. With partialTail, a last line with no newline yet (a file still being written) is
// left out rather than judged. lineNumbers[i] is the file line of rows[i].
export function parseJsonLines(text, label, { partialTail = false } = {}) {
  const lines = text.split('\n');
  if (partialTail && !text.endsWith('\n')) lines.pop();
  const out = { rows: [], defects: [], lineNumbers: [] };
  lines.forEach((line, i) => {
    if (line.trim() === '') return;
    const parsed = parseJson(line, `${label} line ${i + 1}`);
    out.defects.push(...parsed.defects);
    if (parsed.defects.length === 0) { out.rows.push(parsed.value); out.lineNumbers.push(i + 1); }
  });
  return out;
}

export function readJsonLines(path, options = {}) {
  return parseJsonLines(readText(path), path, options);
}

function lockAge(lock) {
  try {
    return `${Math.round((Date.now() - statSync(lock).mtimeMs) / 1000)} s`;
  } catch (error) {
    return `unknown, ${nameOfError(error)} on stat`;
  }
}

// One mkdirSync attempt: a held lock is a defect naming it and its age, never a wait, and never removed here.
function takeLock(lock) {
  try {
    mkdirSync(lock);
    return null;
  } catch (error) {
    const code = error instanceof Error && 'code' in error ? error.code : nameOfError(error);
    if (code !== 'EEXIST') return `cannot take the lock ${showPath(lock)} (${code})`;
    return `${showPath(lock)} is held (age ${lockAge(lock)}): another append is running or was cut short; this command never removes it`;
  }
}

function appendUnderLock(path, rows, rule) {
  const before = existsSync(path) ? readFileSync(path, 'utf8') : '';
  if (before !== '' && !before.endsWith('\n')) return { defects: [`${showPath(path)} does not end with a newline; refusing to append`], notes: [], appended: 0 };
  const existing = parseJsonLines(before, showPath(path));
  if (existing.defects.length > 0) return { defects: existing.defects, notes: [], appended: 0 };
  const decided = rule(existing.rows, rows);
  if (decided.defects.length > 0) return { defects: decided.defects, notes: [], appended: 0 };
  if (decided.rows.length > 0) appendFileSync(path, decided.rows.map((r) => `${JSON.stringify(r)}\n`).join(''), { mode: 0o600 });
  return { defects: [], notes: decided.notes, appended: decided.rows.length };
}

// the lock is named after the file's real path, or its real folder when the file is new, so every
// spelling of one file, a symbolic link to it included, takes the one lock. A missing folder keeps the spelling, and
// mkdirSync then refuses the lock by name.
function lockPathOf(path) {
  if (existsSync(path)) return `${realpathSync(path)}.lock`;
  return existsSync(dirname(path)) ? `${join(realpathSync(dirname(path)), basename(path))}.lock` : `${path}.lock`;
}

// The one append guard of the deliver ledgers, FINDINGS.jsonl and BUDGET.jsonl. It holds the
// lock directory <real path>.lock while it reads, applies the caller's duplicate rule, rule(existingRows, newRows) =>
// { rows, defects, notes }, and appends with appendFileSync only; the earlier bytes are never rewritten.
export function appendJsonRows(path, rows, rule) {
  const lock = lockPathOf(path);
  const busy = takeLock(lock);
  if (busy !== null) return { defects: [busy], notes: [], appended: 0 };
  try {
    return appendUnderLock(path, rows, rule);
  } finally {
    rmdirSync(lock);
  }
}

export function writeNew(path, content) {
  writeFileSync(path, content, { flag: 'wx' });
}

export function replaceAtomically(path, content) {
  const temp = `${path}.tmp-${process.pid}`;
  writeFileSync(temp, content, { flag: 'wx' });
  renameSync(temp, path);
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex');
}

export function run(command, cwd) {
  const out = spawnSync('bash', ['-c', command], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (out.error) return { code: 127, stdout: '', stderr: out.error.message };
  return { code: out.status === null ? 128 : out.status, stdout: out.stdout, stderr: out.stderr };
}

export function git(repo, args) {
  const out = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
  if (out.error) return { code: 127, stdout: '', stderr: out.error.message };
  return { code: out.status === null ? 128 : out.status, stdout: out.stdout.trim(), stderr: out.stderr.trim() };
}

export const SHA_RE = /^[0-9a-f]{40}$/;
export const TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?Z$/;

export function parseTime(value) {
  if (typeof value !== 'string' || !TS_RE.test(value)) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

export function utcNow(flags) {
  if (typeof flags.now === 'string') {
    const ms = parseTime(flags.now);
    if (ms === null) throw new UsageError(`--now must be a UTC timestamp like 2026-10-20T06:51Z, got ${flags.now}`);
    return ms;
  }
  return Date.now();
}

export function finish(label, defects, notes = []) {
  for (const note of notes) process.stdout.write(`${note}\n`);
  if (defects.length === 0) {
    process.stdout.write(`PASS ${label}\n`);
    return 0;
  }
  for (const defect of defects) process.stderr.write(`DEFECT ${label}: ${defect}\n`);
  process.stdout.write(`FAIL ${label}: ${defects.length} defect(s)\n`);
  return 1;
}

export function main(handlers, usage) {
  const [command, ...rest] = process.argv.slice(2);
  const handler = handlers[command];
  try {
    if (!handler) throw new UsageError(`unknown or missing subcommand.\n${usage}`);
    process.exitCode = handler(parseArgs(rest));
  } catch (error) {
    if (error instanceof UsageError) {
      process.stderr.write(`USAGE ${error.message}\n`);
      process.exitCode = 2;
      return;
    }
    throw error;
  }
}

export function requirePositional(args, count, usage) {
  if (args.positional.length < count) throw new UsageError(usage);
  return args.positional;
}

// The root repository first, then every submodule its .gitmodules names that exists on disk.
export function submoduleRepos(root = REPO_ROOT) {
  const repos = [root];
  const modules = join(root, '.gitmodules');
  if (!existsSync(modules)) return repos;
  for (const match of readFileSync(modules, 'utf8').matchAll(/^\s*path\s*=\s*(.+)$/gm)) {
    const path = join(root, match[1].trim());
    if (existsSync(path)) repos.push(path);
  }
  return repos;
}

export function commitExists(sha, repos) {
  return repos.some((repo) => git(repo, ['cat-file', '-e', `${sha}^{commit}`]).code === 0);
}

export function globToRegExp(glob) {
  let out = '';
  for (let i = 0; i < glob.length; i += 1) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') { out += '.*'; i += 1; continue; }
    if (c === '*') { out += '[^/]*'; continue; }
    out += /[.+?^${}()|[\]\\]/.test(c) ? `\\${c}` : c;
  }
  return new RegExp(`^${out}$`);
}
