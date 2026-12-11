#!/usr/bin/env node
// Premise check a cheap grounding pass before the prompt-writer runs.
// Exit 0 pass, 1 defect (one stderr line each), 2 usage. `--self-test` loads selftest/premise-check.selftest.mjs
// by dynamic import only. Cited paths resolve as lib/stale.mjs resolves them (candidatePaths, judgeCitation).
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { finish, REPO_ROOT, showId, showPath, UsageError } from './lib/common.mjs';
import { readFindings } from './lib/records.mjs';
import { candidatePaths, citedPathUses, judgeCitation } from './lib/stale.mjs';

const USAGE = `premise-check.mjs <task text | FINDINGS.jsonl>... | --self-test
  Every cited file exists, every path:line or path:line-line is within its file, and an anchor appears on
  the cited lines. In a task text the anchor is ' (anchor: "<text>")' right after the citation, with \\" and
  \\\\ escapes; in a FINDINGS.jsonl (a .jsonl file) it is a row's "anchor" field beside its "where". An empty
  anchor is a defect. path:0 cites the whole file: without an anchor it is checked for existence only, with one
  the anchor must appear somewhere in the file. A commit:<sha> where is not a path citation and is only counted.
  A path cited in a task text without a line follows the agents.mjs paths rule, its ' (planned)' markers
  included. An anchor is never printed, only its length; a cited token holding @, or any token outside
  [A-Za-z0-9_./-], is withheld, and so is a row id outside [A-Za-z0-9_.-].`;

// ':' is in the lookbehind so DSN user-info (u:secret@host:port) is never read as a citation.
const LINE_CITE = /(?<![\w/.$@:-])((?:\/|\.{1,2}\/)?(?:[\w@.+-]+\/)*[\w@+-][\w@.+-]*\.[A-Za-z0-9]+):(\d+)(?:-(\d+))?/g;
// A citation needs a path-like token before the colon: a slash, or a file extension holding a letter. So a
// contrast ratio such as 4.5:1 or 4.83:1 (a digits-only "extension") is prose, never a path:line citation.
const PATH_LIKE = /\/|\.[A-Za-z0-9]*[A-Za-z][A-Za-z0-9]*$/;
const ANCHOR_AFTER = /^ \(anchor: "((?:[^"\\\n]|\\["\\])*)"\)/;
const WHERE = /^(\S+?):(\d+)(?:-(\d+))?$/;
const COMMIT_WHERE = /^commit:[0-9a-f]{7,40}$/;
// The no-echo rule: a token, path or id is printed only inside its class (lib/common.mjs showPath and
// showId), an anchor never. Two local words stay: a token holding @ and a row with no id.
const WITHHELD = '<token withheld: contains @>';
const shown = (token) => (token.includes('@') ? WITHHELD : showPath(token));
const shownId = (id) => (id === undefined || id === null || id === '' ? 'no id' : showId(id));

function resolveCited(token, from) {
  return candidatePaths(token, REPO_ROOT, from).find((c) => existsSync(c) && statSync(c).isFile()) || null;
}

function lineCount(lines) {
  return lines[lines.length - 1] === '' ? lines.length - 1 : lines.length;
}

// The cited text: the whole file for path:0, else the cited lines; a string is a defect.
function citedSpan(path, cite, label) {
  const text = readFileSync(path, 'utf8');
  if (cite.start === 0 && cite.end === 0) return { span: text };
  const lines = text.split('\n');
  if (cite.start < 1 || cite.end < cite.start) return { defect: `cites ${label}, which is not a valid line range` };
  if (cite.end > lineCount(lines)) return { defect: `cites ${label}, past the end of the file (${lineCount(lines)} lines)` };
  return { span: lines.slice(cite.start - 1, cite.end).join('\n') };
}

// One citation: { token, start, end, anchor, from }. Returns the defect text, or null when it holds. The anchor is
// named by its length only.
function citationDefect(cite) {
  const label = `${shown(cite.token)}:${cite.start}${cite.end === cite.start ? '' : `-${cite.end}`}`;
  const path = resolveCited(cite.token, cite.from);
  if (path === null) return `cites ${label}, which does not exist`;
  if (cite.anchor === '') return `cites ${label}, but the anchor is empty`;
  if (cite.anchor === null && cite.start === 0 && cite.end === 0) return null;
  const { span, defect } = citedSpan(path, cite, label);
  if (defect !== undefined) return defect;
  if (cite.anchor !== null && !span.includes(cite.anchor)) return `cites ${label}, but the anchor (${cite.anchor.length} characters) is not on those lines`;
  return null;
}

function lineCitations(text, from) {
  const cites = [];
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(LINE_CITE)) {
      if (!PATH_LIKE.test(m[1])) continue;
      const anchor = ANCHOR_AFTER.exec(line.slice(m.index + m[0].length));
      cites.push({ at: i + 1, token: m[1], start: Number(m[2]), end: Number(m[3] ?? m[2]), anchor: anchor ? anchor[1].replace(/\\(["\\])/g, '$1') : null, from });
    }
  });
  return cites;
}

function taskDefects(file) {
  const text = readFileSync(file, 'utf8');
  const cites = lineCitations(text, file);
  const covered = new Set(cites.map((c) => `${c.at}|${c.token}`));
  const defects = cites.map((c) => [c.at, citationDefect(c)]).filter(([, d]) => d !== null).map(([at, d]) => `${file}:${at}: ${d}`);
  const paths = citedPathUses(text).filter((u) => !covered.has(`${u.line}|${u.token}`));
  for (const use of paths) {
    const verdict = judgeCitation(use, REPO_ROOT, file);
    if (!verdict.ok) defects.push(`${file}:${use.line}: cites ${shown(use.token)}, ${verdict.reason.split(use.token).join(shown(use.token))}`);
  }
  return { defects, note: `${file}: ${cites.length} line citation(s), ${paths.length} path citation(s)` };
}

const isCommit = (row) => typeof row.where === 'string' && COMMIT_WHERE.test(row.where.trim());

function rowDefect(row, file) {
  const where = typeof row.where === 'string' && !isCommit(row) ? WHERE.exec(row.where.trim()) : null;
  if (!where) return null;
  const anchor = typeof row.anchor === 'string' ? row.anchor : null;
  return citationDefect({ token: where[1], start: Number(where[2]), end: Number(where[3] ?? where[2]), anchor, from: file });
}

function findingsFileDefects(file) {
  const { rows: all, defects } = readFindings(file);
  const rows = all.filter((row) => row !== null && typeof row === 'object');
  const commits = rows.filter(isCommit).length;
  const cited = rows.filter((row) => typeof row.where === 'string' && !isCommit(row) && WHERE.test(row.where.trim()));
  rows.forEach((row, i) => {
    const defect = rowDefect(row, file);
    if (defect !== null) defects.push(`${file}: row ${i + 1} (${shownId(row.id)}) ${defect}`);
  });
  return { defects, note: `${file}: ${cited.length} of ${rows.length} row(s) carry a path:line where, ${commits} commit citation(s); the others are not citations` };
}

function check(args) {
  if (args.length === 0 || args.some((a) => a.startsWith('--'))) throw new UsageError(USAGE);
  const defects = [];
  const notes = [];
  for (const arg of args) {
    const file = resolve(arg);
    if (!existsSync(file)) throw new UsageError(`unreadable input: ${file} does not exist`);
    const out = file.endsWith('.jsonl') ? findingsFileDefects(file) : taskDefects(file);
    defects.push(...out.defects);
    notes.push(out.note);
  }
  return finish('premise-check', defects, notes);
}

async function run(args) {
  if (args[0] !== '--self-test') return check(args);
  const { runPremiseCheckSelfTest } = await import('./selftest/premise-check.selftest.mjs');
  return runPremiseCheckSelfTest();
}

try { process.exitCode = await run(process.argv.slice(2)); } catch (error) {
  if (!(error instanceof UsageError)) throw error;
  process.stderr.write(`USAGE ${error.message}\n`);
  process.exitCode = 2;
}
