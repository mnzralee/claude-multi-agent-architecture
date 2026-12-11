// Code pins for the paths tool (agents.mjs paths). In a citing file that holds one row
// '| Code pins | <repo> <40-hex>; <repo> <40-hex> |' (one or more entries, each <repo> a folder under the root that
// is its own git repository, for example a submodule), a path under <repo>/ is judged in that repository's tree at
// its pin, never in the working tree: existence by git cat-file -e, and the missing directories of a planned path by
// git ls-tree. Every git call is spawnSync with no shell. A pin its repository does not hold, and a git call that
// fails, is a problem naming git's stderr, never a pass.
import { spawnSync } from 'node:child_process';
import { join, posix } from 'node:path';

const ROW_START = '| Code pins |';
const ROW = /^\| Code pins \| (.+) \|$/;
const ENTRY = /^([A-Za-z0-9_][A-Za-z0-9_.-]*) ([0-9a-f]{40})$/;
const ROW_FORM = '"| Code pins | <repo> <40-hex>; <repo> <40-hex> |"';

// The entries of a row: [[repo, sha], ...], or null when any entry is malformed or a repo repeats.
function entriesOf(row) {
  const m = ROW.exec(row);
  if (!m) return null;
  const entries = m[1].split('; ').map((e) => ENTRY.exec(e));
  if (entries.some((e) => e === null)) return null;
  const repos = entries.map((e) => e[1]);
  return new Set(repos).size === repos.length ? entries.map((e) => [e[1], e[2]]) : null;
}

// git -C <dir> <args>: { ok, out, why }, where why names the command and git's stderr (or the spawn error).
function git(dir, args) {
  const r = spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' });
  const command = `git ${args.join(' ')} in ${dir}`;
  if (r.error) return { ok: false, out: '', why: `${command} could not run: ${r.error.message}` };
  return { ok: r.status === 0, out: r.stdout, why: `${command} exited ${r.status}: ${r.stderr.trim()}` };
}

function pinOf(root, repo, sha) {
  const pin = { repo, sha, dir: join(root, repo), problem: '', seen: new Map() };
  const opened = git(pin.dir, ['rev-parse', '--git-dir']);
  if (!opened.ok) pin.problem = opened.why;
  else if (!git(pin.dir, ['cat-file', '-e', `${sha}^{commit}`]).ok) pin.problem = `${repo} does not hold it as a commit`;
  return pin;
}

// The Code pins of a text: { pins, problem }. pins is a Map repo -> pin, or null when the text holds no row or a
// malformed one (then problem says why). Each pin carries its own problem when it cannot be judged.
export function readPins(text, root) {
  const rows = text.split('\n').filter((l) => l.startsWith(ROW_START));
  if (rows.length === 0) return { pins: null, problem: '' };
  const entries = rows.length === 1 ? entriesOf(rows[0]) : null;
  if (!entries) return { pins: null, problem: `the Code pins row appears ${rows.length} time(s) or is not ${ROW_FORM}` };
  return { pins: new Map(entries.map(([repo, sha]) => [repo, pinOf(root, repo, sha)])), problem: '' };
}

// git ls-tree of one path at the pin: { exists } (an entry is printed, or nothing), or { problem }.
function listed(pin, rel) {
  const r = git(pin.dir, ['ls-tree', pin.sha, '--', rel]);
  return r.ok ? { exists: r.out !== '' } : { problem: r.why };
}

// Existence by git cat-file -e; a path it does not find must also be absent from git ls-tree, else a problem.
function present(pin, rel) {
  if (pin.seen.has(rel)) return pin.seen.get(rel);
  let found = { exists: true };
  if (!git(pin.dir, ['cat-file', '-e', `${pin.sha}:${rel}`]).ok) {
    found = listed(pin, rel);
    if (found.exists) found = { problem: `git cat-file and git ls-tree disagree on ${rel} at ${pin.sha}` };
  }
  pin.seen.set(rel, found);
  return found;
}

// Missing directories from the parent of rel upward to the first that exists at the pin, and that directory.
function missingLevels(pin, rel) {
  let dir = posix.dirname(rel);
  let k = 0;
  while (dir !== '.') {
    const seen = listed(pin, dir);
    if (seen.problem) return seen;
    if (seen.exists) break;
    k += 1;
    dir = posix.dirname(dir);
  }
  return { k, ancestor: dir === '.' ? pin.repo : `${pin.repo}/${dir}` };
}

// The facts of a cited token, for stale.mjs judgeCitation. Null when the token is not under a pinned repository or
// the file has no Code pins row. Otherwise { where, exists } for a path at its pin, { where, exists: false, k,
// ancestor } for a missing one, or { where, problem } when it cannot be judged.
export function pinnedFacts(state, token) {
  if (state.pins === null && state.problem === '') return null;
  if (state.problem) return { where: '', problem: state.problem };
  const repo = [...state.pins.keys()].find((r) => token.startsWith(`${r}/`));
  if (!repo) return null;
  const pin = state.pins.get(repo);
  const where = ` at the ${repo} pin ${pin.sha}`;
  if (pin.problem) return { where, problem: pin.problem };
  const rel = token.slice(repo.length + 1).replace(/\/$/, '');
  const found = present(pin, rel);
  if (found.problem || found.exists) return { where, ...found };
  return { where, exists: false, ...missingLevels(pin, rel) };
}
