// The maintenance sweep (references/agent-template.md section 5): project line rules from
// scripts/stale-patterns.json (retired names, a retired technology named as active, a command form the project
// forbids), cited paths that do not exist, bare git add then commit, agent byte budget.
// Existing hits live in scripts/stale-baseline.json, which may only shrink; a new hit is a defect.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { sha256, submoduleRepos, UsageError } from './common.mjs';
import { agentFile, agentNames, budgetDefects, readBaselineFile } from './agentfiles.mjs';
import { pinnedFacts, readPins } from './pins.mjs';

// A cited repository path starts with one of these folders. [CUSTOMIZE: add your own top-level folders in
// stale-patterns.json "path_prefixes" so their citations are judged too.]
const BUILTIN_PREFIXES = ['.claude/', 'scripts/', 'docs/'];
const SKIP_TOKEN = /[<>*{}$[\]|]|\.\.\.|path\/to\/|kebab-case\/|YYYY/;
// A [CUSTOMIZE: ...] placeholder names a value the adopting project supplies, so a path inside one is not judged. adopt-scan: ignore
const CUSTOMIZE_SPAN = /\[CUSTOMIZE:[^\]]*\]/g; // adopt-scan: ignore
const blankCustomize = (line) => line.replace(CUSTOMIZE_SPAN, (span) => ' '.repeat(span.length));
const PLANNED_MARKER = ' (planned)';
const NEW_DIR_MARKER = ' (planned, new directory)';
const MAX_NEW_LEVELS = 2;

const escaped = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function regexOf(value, where) {
  if (typeof value !== 'string' || value === '') throw new UsageError(`stale-patterns.json ${where} must be a non-empty regular expression string`);
  try {
    return new RegExp(value, 'i');
  } catch (error) {
    throw new UsageError(`stale-patterns.json ${where} is not a valid regular expression (${error instanceof Error ? error.name : typeof error})`);
  }
}

// One line rule: { id, pattern (regex), unless (optional regex), agents_only (optional boolean) }.
function ruleOf(rule, i) {
  const where = `rules[${i}]`;
  if (rule === null || typeof rule !== 'object' || typeof rule.id !== 'string' || !/^[a-z0-9-]+$/.test(rule.id)) throw new UsageError(`stale-patterns.json ${where} needs an id of lower-case letters, digits and dashes`);
  return { id: rule.id, re: regexOf(rule.pattern, `${where}.pattern`), unless: rule.unless === undefined ? null : regexOf(rule.unless, `${where}.unless`), agentsOnly: rule.agents_only === true };
}

// The project's sweep patterns, scripts/stale-patterns.json. Absent, empty or with empty lists, only the built-in
// checks run. retired: names that must not appear unless the line marks them retired (retired_markers).
export function readPatterns(root) {
  const path = join(root, '.claude', 'skills', 'deliver', 'scripts', 'stale-patterns.json');
  const body = existsSync(path) ? readBaselineFile(path) : {};
  const list = (key) => (body[key] === undefined ? [] : body[key]);
  for (const key of ['retired', 'rules', 'path_prefixes']) if (!Array.isArray(list(key))) throw new UsageError(`stale-patterns.json ${key} must be an array`);
  if (!list('retired').every((n) => typeof n === 'string' && n !== '')) throw new UsageError('stale-patterns.json retired must hold non-empty strings');
  if (!list('path_prefixes').every((n) => typeof n === 'string' && /^[A-Za-z0-9_.-]+\/$/.test(n))) throw new UsageError('stale-patterns.json path_prefixes must hold folder names ending in a slash');
  const markers = body.retired_markers === undefined ? 'retired|stale|no longer|does not exist|never|do not' : body.retired_markers;
  const prefixes = [...BUILTIN_PREFIXES, ...list('path_prefixes')];
  return {
    retired: list('retired'),
    retiredMarkers: regexOf(markers, 'retired_markers'),
    rules: list('rules').map(ruleOf),
    pathRe: new RegExp(`(?:^|[\\s\`'"(=])((?:${prefixes.map(escaped).join('|')})[^\\s\`'")\\],;]*)`, 'g'),
  };
}

const DEFAULT_PATH_RE = new RegExp(`(?:^|[\\s\`'"(=])((?:${BUILTIN_PREFIXES.map(escaped).join('|')})[^\\s\`'")\\],;]*)`, 'g');

// Every status judgeCitation returns (trimmed of its alignment padding); agents.mjs states each in its usage.
export const CITATION_STATUSES = ['exists', 'planned', 'planned-new', 'MISSING', 'MARKED', 'UNJUDGED'];

export function scanFiles(root) {
  const files = [];
  const agents = join(root, '.claude', 'agents');
  const skills = join(root, '.claude', 'skills');
  const prompts = join(root, '.claude', 'prompts');
  if (existsSync(agents)) for (const name of agentNames(root)) files.push(agentFile(root, name));
  if (existsSync(skills)) for (const d of readdirSync(skills)) files.push(join(skills, d, 'SKILL.md'));
  const refs = join(skills, 'deliver', 'references');
  if (existsSync(refs)) for (const f of readdirSync(refs)) files.push(join(refs, f));
  if (existsSync(prompts)) for (const f of readdirSync(prompts).filter((n) => n.endsWith('.md'))) files.push(join(prompts, f));
  return files.filter((f) => existsSync(f));
}

function cleanToken(token) {
  return token.replace(/[.:,]+$/, '').replace(/:\d+(-\d+)?$/, '').replace(/#.*$/, '');
}

// Where a cited token may live: absolute as given; else from the root, beside the citing file, one level up,
// or under a submodule of the root (its .gitmodules). premise-check.mjs resolves its citations with the same list.
export function candidatePaths(token, root, fromFile) {
  if (token.startsWith('/')) return [token];
  const submodules = submoduleRepos(root).slice(1);
  return [join(root, token), join(dirname(fromFile), token), join(dirname(fromFile), '..', token),
    ...submodules.map((s) => join(s, token))];
}

export function pathExists(token, root, fromFile) {
  return candidatePaths(token, root, fromFile).some((c) => existsSync(c));
}

// Every citation with its line number and the text after the token, for the planned-path convention.
export function citedPathUses(text, pathRe = DEFAULT_PATH_RE) {
  const uses = [];
  text.replace(/\r\n/g, '\n').split('\n').map(blankCustomize).forEach((line, i) => {
    for (const m of line.matchAll(pathRe)) {
      const token = cleanToken(m[1]);
      if (!SKIP_TOKEN.test(token) && token.length > 3 && !token.endsWith('-')) uses.push({ token, line: i + 1, after: line.slice(m.index + m[0].length) });
    }
  });
  return uses;
}

export function citedPaths(text, pathRe = DEFAULT_PATH_RE) {
  return [...new Set(citedPathUses(text, pathRe).map((u) => u.token))];
}

// Missing directories from the parent upward to the first one that exists, least over the candidate roots.
function missingLevels(token, root, fromFile) {
  const depth = (candidate) => {
    let dir = dirname(candidate);
    let k = 0;
    while (!existsSync(dir) && dir !== dirname(dir)) { dir = dirname(dir); k += 1; }
    return { k, ancestor: dir };
  };
  return candidatePaths(token, root, fromFile).map(depth).reduce((best, c) => (c.k < best.k ? c : best));
}

// ' (planned)' or ' (planned, new directory)' right after the token, past an optional closing backtick.
function markerAfter(after) {
  const rest = after.startsWith('`') ? after.slice(1) : after;
  if (rest.startsWith(NEW_DIR_MARKER)) return 'new';
  return rest.startsWith(PLANNED_MARKER) ? 'planned' : 'none';
}

function shown(path, root) {
  return path === root ? '.' : path.replace(`${root}/`, '');
}

function planned(status, ancestor, where) {
  return { ok: true, status, detail: `; existing ancestor ${ancestor}${where}`, reason: '' };
}

function refused(reason, status = 'MISSING') {
  return { ok: false, status, detail: '', reason };
}

// The Code pins of each citing file, read once per file (lib/pins.mjs).
const PINS_BY_FILE = new Map();
function pinsOf(fromFile, root) {
  if (!PINS_BY_FILE.has(fromFile)) PINS_BY_FILE.set(fromFile, readPins(readFileSync(fromFile, 'utf8'), root));
  return PINS_BY_FILE.get(fromFile);
}

// What a citation names: a path under a repository its file's Code pins row names is judged at its
// pin; every other path in the working tree.
function factsOf(use, root, fromFile) {
  const pinned = pinnedFacts(pinsOf(fromFile, root), use.token);
  if (pinned) return pinned;
  if (pathExists(use.token, root, fromFile)) return { where: '', exists: true };
  const { k, ancestor } = missingLevels(use.token, root, fromFile);
  return { where: '', exists: false, k, ancestor: shown(ancestor, root) };
}

function existing(marker, where) {
  if (marker === 'planned') return refused(`marked (planned) but it exists${where}; remove the marker`, 'MARKED ');
  if (marker === 'new') return refused(`marked (planned, new directory) but it exists${where}; remove the marker`, 'MARKED ');
  return { ok: true, status: 'exists ', detail: where ? `;${where}` : '', reason: '' };
}

function missing(marker, { k, ancestor, where }) {
  if (marker === 'planned') {
    return k === 0 ? planned('planned', ancestor, where) : refused(`marked (planned) but its parent directory is missing${where} (${k} missing level(s) below ${ancestor})`);
  }
  if (marker === 'new') {
    if (k === 0) return refused(`marked (planned, new directory) but its parent directory exists${where}; use (planned)`);
    return k <= MAX_NEW_LEVELS ? planned('planned-new', ancestor, where) : refused(`marked (planned, new directory) but ${k} directories are missing${where}, which is too deep (at most ${MAX_NEW_LEVELS})`);
  }
  return refused(`which does not exist${where}`);
}

// The planned-path convention: (planned) needs its parent directory to exist (k = 0); (planned, new directory)
// needs k of 1 or 2. Any other missing path is a defect. A marker covers only the token it follows, and the
// marker is read before existence: a path that exists and still carries a marker is a defect, with status MARKED.
// A pinned path that cannot be judged (a pin its repository does not hold, a git failure) is a defect, UNJUDGED.
export function judgeCitation(use, root, fromFile) {
  const marker = markerAfter(use.after);
  const facts = factsOf(use, root, fromFile);
  if (facts.problem) return refused(`which cannot be judged${facts.where}: ${facts.problem}`, 'UNJUDGED');
  return facts.exists ? existing(marker, facts.where) : missing(marker, facts);
}

function lineHits(line, isAgent, patterns) {
  const hits = [];
  if (patterns.retired.some((name) => line.includes(name)) && !patterns.retiredMarkers.test(line)) hits.push('retired-name');
  for (const rule of patterns.rules) {
    if ((isAgent || !rule.agentsOnly) && rule.re.test(line) && !(rule.unless && rule.unless.test(line))) hits.push(rule.id);
  }
  return hits;
}

function bareCommitHits(lines) {
  const hits = [];
  lines.forEach((line, i) => {
    if (!/\bgit add\b/.test(line)) return;
    const next = lines.slice(i, i + 4).find((l) => /git commit -m (["'])[^"']*\1\s*$/.test(l));
    if (next) hits.push({ check: 'bare-commit', line: next });
  });
  return hits;
}

export function fileHits(file, root, patterns = readPatterns(root)) {
  const rel = relative(root, file);
  const isAgent = rel.startsWith('.claude/agents/');
  const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const hits = lines.flatMap((line) => lineHits(line, isAgent, patterns).map((check) => ({ check, line })));
  if (isAgent) hits.push(...bareCommitHits(lines));
  for (const token of citedPaths(lines.join('\n'), patterns.pathRe)) {
    if (!pathExists(token, root, file)) hits.push({ check: 'missing-path', line: token });
  }
  return hits.map((h) => ({ ...h, file: rel, key: `${h.check}|${rel}|${sha256(h.line.trim()).slice(0, 16)}` }));
}

// The one reader of stale-baseline.json: body is the parsed file, which agents.mjs --shrink-baseline
// rewrites, so no second parser exists.
export function readBaseline(root) {
  const path = join(root, '.claude', 'skills', 'deliver', 'scripts', 'stale-baseline.json');
  if (!existsSync(path)) return { path, keys: new Set(), exists: false, body: null };
  const body = readBaselineFile(path);
  return { path, keys: new Set(body.keys), exists: true, body };
}

export function staleDefects(root) {
  const patterns = readPatterns(root);
  const hits = scanFiles(root).flatMap((f) => fileHits(f, root, patterns));
  const baseline = readBaseline(root);
  const live = new Set(hits.map((h) => h.key));
  const fresh = hits.filter((h) => !baseline.keys.has(h.key));
  const defects = fresh.map((h) => `${h.file}: ${h.check}: ${h.line.trim().slice(0, 160)}`);
  defects.push(...budgetDefects(root));
  const gone = [...baseline.keys].filter((k) => !live.has(k));
  return { defects, hits, gone, baseline };
}
