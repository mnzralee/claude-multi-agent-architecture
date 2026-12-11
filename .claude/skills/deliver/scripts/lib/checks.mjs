// Static checks behind `standards.mjs` and rubric criteria 2, 3, 4, 5 and 7 (references/rubric.md).
// Each takes { file, lines } where lines are the added lines (with --base) or every line, and
// returns defects as "file:line: reason". Grep strength: the reviewer confirms each with file:line.
import { bannedHits } from './patterns.mjs';

const at = (file, n, reason) => `${file}:${n}: ${reason}`;
const CODE_FILE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;

// a catch block, or a .catch( callback with a block body, that holds
// no throw and returns a literal is a silent fallback, however many lines it spans. String contents and line comments
// are blanked first, keeping every column, so braces and words inside them count for nothing.
const TRY_CATCH_OPEN = /(?<![.\w])catch\s*(?:\([^)]*\)\s*)?\{/g;
const PROMISE_CATCH_OPEN = /\.catch\(\s*(?:async\s+)?(?:function\b[^{]*|(?:\([^)]*\)|\w+)\s*=>\s*)\{/g;
const STRING_LITERAL = /(['"`])(?:\\.|(?!\1)[^\\])*\1/g;
const LITERAL_RETURN = /\breturn\s+(?:null|undefined|true|false|-?\d[\d_]*(?:\.\d+)?|''|""|``|\[\s*\]|\{\s*\})\s*(?:;|\}|$)/m;
const SILENT_CATCH = 'silent-catch-block: a catch that never throws returns a literal (silent fallback)';
const BRACE_STEP = { '{': 1, '}': -1 };

function blanked(text) {
  const plain = text.replace(STRING_LITERAL, (m) => `${m[0]}${' '.repeat(m.length - 2)}${m[m.length - 1]}`);
  const comment = plain.indexOf('//');
  return comment < 0 ? plain : `${plain.slice(0, comment)}${' '.repeat(plain.length - comment)}`;
}

// The block whose opening brace is at clean[n - 1][col]: its body text and the line of its closing brace, or null
// when the file ends first.
function blockFrom(clean, n, col) {
  let depth = 0;
  let body = '';
  for (let i = n - 1; i < clean.length; i += 1) {
    for (let j = i === n - 1 ? col : 0; j < clean[i].length; j += 1) {
      depth += BRACE_STEP[clean[i][j]] ?? 0;
      if (depth === 0) return { end: i + 1, body };
      body += clean[i][j];
    }
    body += '\n';
  }
  return null;
}

// Every catch opening as { n, col }: its 1-based line and the column of its opening brace.
function catchOpenings(clean) {
  const openings = (text, i) => [TRY_CATCH_OPEN, PROMISE_CATCH_OPEN].flatMap((re) => [...text.matchAll(re)]).map((m) => ({ n: i + 1, col: m.index + m[0].length - 1 }));
  return clean.flatMap(openings);
}

// Reported at the catch line when any line from it to the block's closing brace is among the scanned lines.
function silentCatchBlocks({ file, lines, all }) {
  if (!CODE_FILE.test(file)) return [];
  const clean = all.map(blanked);
  const scanned = lines.map((l) => l.n);
  return catchOpenings(clean).map((o) => ({ n: o.n, block: blockFrom(clean, o.n, o.col) }))
    .filter(({ n, block }) => block !== null && !/\bthrow\b/.test(block.body) && LITERAL_RETURN.test(block.body) && scanned.some((k) => k >= n && k <= block.end))
    .map(({ n }) => at(file, n, SILENT_CATCH));
}

export function scan(subject) {
  const hits = subject.lines.flatMap(({ n, text }) => bannedHits(text).map((p) => at(subject.file, n, `${p.id}: ${p.why}`)));
  return [...hits, ...silentCatchBlocks(subject)];
}

export function layering({ file, lines }) {
  const domain = /\/src\/domain\//.test(file);
  const application = /\/src\/application\//.test(file);
  if (!domain && !application) return [];
  const outward = domain ? /from '[^']*\/(infrastructure|interface|presentation|application)\// : /from '[^']*\/(infrastructure|interface|presentation)\//;
  return lines.filter(({ text }) => outward.test(text)).map(({ n }) => at(file, n, `${domain ? 'domain' : 'application'} imports an outer layer (clean-architecture.md Dependency Rule)`));
}

export function boundaries({ file, text }) {
  const isHandler = /\/(routes?|controllers?)\/[^/]+\.ts$|\/app\/api\/.+\/route\.ts$/.test(file) && !/\.(spec|test)\.ts$/.test(file);
  if (!isHandler) return [];
  return /from ['"]zod['"]|\.safeParse\(|\.parse\(/.test(text) ? [] : [at(file, 1, 'route or controller with no Zod import and no .parse or .safeParse (security-standards.md section 2)')];
}

function windowHas(all, { n, re, span }) {
  return all.slice(Math.max(0, n - 1), n - 1 + span).some((t) => re.test(t));
}

export function observability({ file, lines, all }) {
  if (!CODE_FILE.test(file)) return [];
  const defects = [];
  for (const { n, text } of lines) {
    if (/\bfetch\(|\baxios\.(get|post|put|patch|delete|request)\(|\bhttps?\.request\(/.test(text) && !windowHas(all, { n, re: /signal|timeout/i, span: 5 })) defects.push(at(file, n, 'outbound call with no timeout or abort signal (error-observability.md Rule 5)'));
    if (/\b(logger|log|console)\.error\(/.test(text) && !windowHas(all, { n, re: /requestId|correlationId|traceId|reqId/, span: 3 })) defects.push(at(file, n, 'error log with no request or correlation id (Rule 1)'));
    if (/if\s*\(\s*!\s*\w+\.ok\b/.test(text) && !windowHas(all, { n, re: /logger|metric|emit|counter|\.inc\(/, span: 5 })) defects.push(at(file, n, 'non-2xx branch with no event or metric (Rule 3)'));
  }
  const entry = /\/src\/(index|main|server)\.ts$/.test(file);
  if (entry && !(all.some((t) => t.includes('unhandledRejection')) && all.some((t) => t.includes('uncaughtException')))) defects.push(at(file, 1, 'entrypoint without unhandledRejection and uncaughtException handlers (Rule 6)'));
  return defects;
}

export function boyscout(baseReport, headReport) {
  const count = (r) => (r.warningCount || 0) + (r.errorCount || 0);
  const base = new Map(baseReport.map((r) => [r.filePath, count(r)]));
  return headReport.filter((r) => base.has(r.filePath) && count(r) > base.get(r.filePath))
    .map((r) => `${r.filePath}: eslint findings rose from ${base.get(r.filePath)} to ${count(r)} (anti-entropy.md Rule 1)`);
}
