// Minimal self-test harness: every planted defect must be seen red, every control seen green.
// Its folder lives under DELIVER_TEST_TMP when that is set (an absolute path), else under the repository's ignored
// tmp/deliver-selftest, never under the shared system temporary folder.
import { chmodSync, mkdtempSync, readdirSync, rmdirSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPO_ROOT, UsageError } from '../lib/common.mjs';

export const SCRIPTS = join(dirname(fileURLToPath(import.meta.url)), '..');

// The role value a session transcript gives a human turn: an external transcript field value.
export const TRANSCRIPT_HUMAN_ROLE = 'user';

function recorder(results) {
  return (label, ok, detail) => {
    results.push({ label, ok });
    process.stdout.write(`${ok ? 'ok  ' : 'FAIL'} ${label}${ok ? '' : `: ${detail}`}\n`);
  };
}

function fileWriter(dir) {
  return (rel, content) => {
    const path = join(dir, rel);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, typeof content === 'string' ? content : `${JSON.stringify(content, null, 1)}\n`);
    return path;
  };
}

// cli(label, script, env)(args, wantCode, needle): the script must exit wantCode, with needle on stderr when given.
// env, when given, is laid over this process's environment for the child only (brief.mjs reads HOME).
function cliRunner(record) {
  return (label, script, env) => (args, wantCode, needle) => {
    const out = spawnSync(process.execPath, [join(SCRIPTS, script), ...args], { encoding: 'utf8', env: { ...process.env, ...env } });
    const ok = out.status === wantCode && (!needle || out.stderr.includes(needle));
    record(`cli ${script} ${args[0]}: ${label} exits ${wantCode}`, ok, `status ${out.status}, stderr ${out.stderr.slice(0, 300)}`);
    return out;
  };
}

function finisher(dir, results) {
  return () => {
    rmSync(dir, { recursive: true, force: true });
    removeEmptyDefaultRoot();
    const failed = results.filter((r) => !r.ok).length;
    process.stdout.write(`${results.length - failed} of ${results.length} self-test checks behaved as planted\n`);
    return failed === 0 ? 0 : 1;
  };
}

// The default root and its tmp/ parent are removed once empty, so a run leaves no folder behind. Only the default
// root is touched (never a DELIVER_TEST_TMP override), only when empty, and never recursively.
function removeEmptyDefaultRoot() {
  for (const folder of [DEFAULT_TEST_ROOT, dirname(DEFAULT_TEST_ROOT)]) {
    try {
      if (readdirSync(folder).length > 0) return;
      rmdirSync(folder);
    } catch {
      return; // absent, not empty, or in use by a parallel run: leave it
    }
  }
}

// The default root: inside the repository, ignored by the tmp/ line of .gitignore, private to its owner.
// [CUSTOMIZE: if your .gitignore does not ignore tmp/, set DELIVER_TEST_TMP to an absolute folder of your own.]
export const DEFAULT_TEST_ROOT = join(REPO_ROOT, 'tmp', 'deliver-selftest');

// The self-test temporary root. DELIVER_TEST_TMP set and non-empty is the root and must be absolute; unset or empty,
// DEFAULT_TEST_ROOT is used, created and kept at mode 0700. An override is the operator's choice: a root it names
// that is missing is created at mode 0700, and an existing one keeps its mode and is never chmodded. Each case
// folder inside it comes from mkdtempSync, which is private to its owner.
export function harnessRoot() {
  const root = process.env.DELIVER_TEST_TMP;
  if (root === undefined || root === '') {
    mkdirSync(DEFAULT_TEST_ROOT, { recursive: true, mode: 0o700 });
    chmodSync(DEFAULT_TEST_ROOT, 0o700);
    return DEFAULT_TEST_ROOT;
  }
  if (!isAbsolute(root)) throw new UsageError(`DELIVER_TEST_TMP must be an absolute path, got "${root}"`);
  mkdirSync(root, { recursive: true, mode: 0o700 });
  return root;
}

export function createHarness(name) {
  const dir = mkdtempSync(join(harnessRoot(), `deliver-${name}-`));
  const results = [];
  const record = recorder(results);
  return {
    dir,
    file: fileWriter(dir),
    red: (label, defects, needle) => record(`red: ${label}`, defects.some((d) => d.includes(needle)), `expected a defect containing "${needle}", got ${JSON.stringify(defects).slice(0, 300)}`),
    green: (label, defects) => record(`green: ${label}`, defects.length === 0, JSON.stringify(defects).slice(0, 300)),
    cli: cliRunner(record),
    finish: finisher(dir, results),
  };
}

class GitReadError extends Error {
  constructor(message) {
    super(message);
    this.name = 'GitReadError';
  }
}

// One git read; a failure throws GitReadError carrying git's stderr, never an empty string (lesson L-002).
// Exported for every git read of the self-tests.
export function gitRead(repo, args) {
  const out = spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
  if (out.error) throw new GitReadError(`git ${args.join(' ')} in ${repo} could not run: ${out.error.message}`);
  if (out.status !== 0) throw new GitReadError(`git ${args.join(' ')} in ${repo} exited ${out.status}: ${out.stderr.trim()}`);
  return out.stdout.trim();
}

const FIXTURE_IDENTITY = ['-c', 'user.name=selftest', '-c', 'user.email=selftest@invalid', '-c', 'commit.gpgsign=false'];

// A fresh fixture repository at dir: a first commit with README.md and package-lock.json, then one commit that
// changes only package-lock.json, then one that changes only README.md. A fresh git init has no hooks.
export function fixtureRepo(dir) {
  mkdirSync(dir, { recursive: true });
  const g = (...args) => gitRead(dir, args);
  const commit = (message) => g(...FIXTURE_IDENTITY, 'commit', '-q', '-m', message);
  g('init', '-q');
  writeFileSync(join(dir, 'README.md'), '# fixture\n');
  writeFileSync(join(dir, 'package-lock.json'), '{"lockfileVersion": 3}\n');
  writeFileSync(join(dir, 'package.json'), '{"name": "fixture"}\n');
  g('add', 'README.md', 'package-lock.json', 'package.json');
  commit('chore: first commit');
  writeFileSync(join(dir, 'package-lock.json'), '{"lockfileVersion": 3, "packages": {}}\n');
  g('add', 'package-lock.json');
  commit('chore: change the lockfile');
  writeFileSync(join(dir, 'README.md'), '# fixture\n\nA second line.\n');
  g('add', 'README.md');
  commit('docs: change the readme');
  return dir;
}

// Commit facts of a repository (a fixture from fixtureRepo): HEAD, the last lockfile and readme commits and parents.
export function realCommits(repo) {
  const g = (...args) => gitRead(repo, args);
  const head = g("rev-parse", "HEAD");
  const lockChange = g("log", "-1", "--format=%H", "--", "package-lock.json");
  const docChange = g("log", "-1", "--format=%H", "--", "README.md");
  return { head, lockChange, lockParent: lockChange ? g("rev-parse", `${lockChange}^`) : "", docChange, docParent: docChange ? g("rev-parse", `${docChange}^`) : "" };
}
