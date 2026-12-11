#!/usr/bin/env node
// Enforced standards for the deliver skill: one runnable checker (references/rubric.md).
// Exit 0 pass, 1 defect (each on stderr), 2 usage or unreadable input. `--self-test` plants each defect.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { finish, git, main, readJson, requirePositional, run, UsageError } from './lib/common.mjs';
import { checkLog } from './lib/evidence.mjs';
import { boundaries, boyscout, layering, observability, scan } from './lib/checks.mjs';

const USAGE = `standards.mjs <subcommand> [--base <sha>] <files...>
  scan | layering | boundaries | observability <files...>   (with --base: added lines only; a file
    git does not track counts every line as added)
  rubric [--base <sha>] [--logs <dir> --sha <head sha>] <files...>   rubric --all <dir>
  boyscout <eslint-base.json> <eslint-head.json>
  control --cmd '<command>' [--reads 7] [--interval 10]`;
const SOURCE = /\.(ts|tsx|js|jsx|mjs|cjs|sh|md)$/;
// Criteria judged from an evidence log c<n>-*.log written by `ledger.mjs run` (references/rubric.md).
const LOG_CRITERIA = { 1: 'complexity (lint run)', 4: 'attributable tests', 6: 'security suites', 8: 'dead-code scan and duplicate search', 9: 'scope and red-first commit order', 10: 'boyscout and anti-entropy' };
const CRITERIA = 10;

const numbered = (all) => all.map((text, i) => ({ n: i + 1, text }));

// The lines added since base. A file git does not track (untracked or ignored) has no diff, so every line of it
// counts as added; a tracked file with no diff has none.
function addedLines(file, base, all) {
  const repo = git(dirname(resolve(file)), ['rev-parse', '--show-toplevel']);
  if (repo.code !== 0) throw new UsageError(`${file} is not inside a git repository: ${repo.stderr}`);
  const tracked = git(repo.stdout, ['ls-files', '--', resolve(file)]);
  if (tracked.code !== 0) throw new UsageError(`git ls-files failed for ${file}: ${tracked.stderr}`);
  if (tracked.stdout === '') return numbered(all);
  // Fixed flags, so no .gitattributes (tracked or not), color setting or external driver can hide an added line.
  const diff = git(repo.stdout, ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--text', '-U0', base, '--', resolve(file)]);
  if (diff.code !== 0) throw new UsageError(`git diff ${base} failed for ${file}: ${diff.stderr}`);
  const lines = [];
  let n = 0;
  for (const line of diff.stdout.split('\n')) {
    const hunk = /^@@ -\S+ \+(\d+)/.exec(line);
    if (hunk) { n = Number(hunk[1]); continue; }
    if (line.startsWith('+') && !line.startsWith('+++')) { lines.push({ n, text: line.slice(1) }); n += 1; }
  }
  return lines;
}

function subject(file, base) {
  if (!existsSync(file)) throw new UsageError(`${file} does not exist`);
  const text = readFileSync(file, 'utf8');
  const all = text.split('\n');
  const lines = typeof base === 'string' ? addedLines(file, base, all) : numbered(all);
  return { file, text, all, lines };
}

function each(check, label) {
  return (args) => {
    const files = requirePositional(args, 1, USAGE);
    return finish(label, files.flatMap((f) => check(subject(f, args.flags.base))));
  };
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (['node_modules', 'dist', '.next', 'coverage'].includes(name) || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (SOURCE.test(name)) out.push(path);
  }
  return out;
}

function logCriterion(n, logs, sha) {
  if (typeof logs !== 'string') return [`criterion ${n} (${LOG_CRITERIA[n]}): NOT RUN, no --logs directory with its evidence log`];
  const found = existsSync(logs) ? readdirSync(logs).filter((f) => f.startsWith(`c${n}-`) && f.endsWith('.log')) : [];
  if (found.length === 0) return [`criterion ${n} (${LOG_CRITERIA[n]}): NOT RUN, no c${n}-*.log in ${logs}`];
  return found.flatMap((f) => checkLog(join(logs, f), { sha: typeof sha === 'string' ? sha : undefined }));
}

function rubricScores(subjects, flags) {
  const internal = {
    2: subjects.flatMap(layering), 3: subjects.flatMap(scan), 5: subjects.flatMap(boundaries),
    7: subjects.flatMap(observability),
  };
  internal[4] = internal[3].filter((d) => /catch-typed-wide/.test(d));
  const scores = [];
  for (let n = 1; n <= CRITERIA; n += 1) {
    const defects = LOG_CRITERIA[n] && !flags.all ? [...(internal[n] || []), ...logCriterion(n, flags.logs, flags.sha)] : (internal[n] || []);
    scores.push({ n, score: Math.max(0, 10 - defects.length), defects });
  }
  return scores;
}

function rubric(args) {
  const files = typeof args.flags.all === 'string' ? walk(args.flags.all) : requirePositional(args, 1, USAGE);
  const scores = rubricScores(files.map((f) => subject(f, args.flags.base)), args.flags);
  const notes = scores.map((s) => `criterion ${s.n}: ${s.score}/10${s.defects.length ? ` (${s.defects.length} finding(s))` : ''}`);
  if (args.flags.all) notes.push('whole-area audit: criteria 1, 4 (suite part), 6, 8, 9 and 10 need their commands run over the area and are not scored here');
  return finish('rubric', scores.flatMap((s) => s.defects.map((d) => `criterion ${s.n}: ${d}`)), notes);
}

function boyscoutCmd(args) {
  const [baseFile, headFile] = requirePositional(args, 2, USAGE);
  const base = readJson(baseFile);
  const head = readJson(headFile);
  const defects = [...base.defects, ...head.defects];
  return finish('boyscout', defects.length > 0 ? defects : boyscout(base.value, head.value));
}

function sleepSeconds(seconds) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, seconds * 1000);
}

// Lesson L-003: a positive control must be present at every read, not most reads.
function control(args) {
  if (typeof args.flags.cmd !== 'string') throw new UsageError(USAGE);
  const reads = Number(args.flags.reads || 7);
  const interval = Number(args.flags.interval || 10);
  if (!Number.isInteger(reads) || reads < 2 || !Number.isFinite(interval) || interval < 0) throw new UsageError('--reads must be an integer of at least 2 and --interval a non-negative number');
  const defects = [];
  for (let i = 1; i <= reads; i += 1) {
    const out = run(args.flags.cmd, process.cwd());
    if (out.code !== 0 || out.stdout.trim() === '') defects.push(`read ${i} of ${reads}: exit ${out.code}, ${out.stdout.trim() === '' ? 'empty output' : 'output present'}`);
    if (i < reads) sleepSeconds(interval);
  }
  return finish('control', defects, [`${reads} reads at ${interval}s`]);
}

if (process.argv[2] === '--self-test') {
  const { runStandardsSelfTest } = await import('./selftest/standards.selftest.mjs');
  process.exitCode = runStandardsSelfTest();
} else {
  main({ scan: each(scan, 'scan'), layering: each(layering, 'layering'), boundaries: each(boundaries, 'boundaries'),
    observability: each(observability, 'observability'), rubric, boyscout: boyscoutCmd, control }, USAGE);
}
