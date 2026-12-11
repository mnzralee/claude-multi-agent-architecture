// retire-core: the deterministic half of the scoped retire audit (skill retire-audit). It turns a knip report into
// candidates inside a named scope, classifies each by risk, and gathers the evidence a model would
// otherwise spend tokens finding: who imports it (production, test, docs, config), when it last
// changed, and how often. No model is called here and nothing is written.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const LIST_CAP = 8
const NEVER_CANDIDATE = /(\.d\.ts$|\/generated\/|^public\/|\/i18n\/messages\/|(^|\/)(next-env|vitest\.config|next\.config)\b)/
const TEST_PATH = /(__tests__|\.test\.|\.spec\.|(^|\/)e2e\/|(^|\/)test-utils\/|(^|\/)src\/test\/|(^|\/)mocks?\/)/
const CONFIG_PATH = /(package\.json$|\.config\.|^\.github\/|^\.husky\/|^scripts\/|tsconfig|knip\.json$)/
// [CUSTOMIZE: the REPORT_ONLY classes below. A path that matches one is audited but never planned for removal without an
// owner decision. Add your own money, identity or regulated-data words to SENSITIVE.]
const DATA_SCHEMA = /(^|\/)(prisma|schema\.prisma|migrations?|schema\.sql)\b/
const CONTRACT = /(^|\/)contracts\/|\.sol$/
const INFRA = /(^|\/)(infra|terraform|k8s|kubernetes|helm|deploy|ansible)\//
const SENSITIVE = /(^|[/_.-])(fee|fees|transfer|transfers|payment|payments|billing|kyc|liveness|credential|credentials|secret|secrets|pin|otp|stepup|step-up|keystore|crypto|auth|session|recovery|escrow|ledger|treasury|disburse|payout)([/_.-]|$)/i

export class KnipOutputError extends Error {}

/** knip prints the JSON after whatever a config logs first (a Playwright config that logs on load does). */
export function parseKnipOutput(text) {
  const lines = text.split('\n')
  const start = lines.findIndex((l) => l.startsWith('{'))
  if (start < 0) throw new KnipOutputError('knip printed no JSON object')
  const parsed = JSON.parse(lines.slice(start).join('\n'))
  if (!Array.isArray(parsed.issues)) throw new KnipOutputError('knip JSON has no issues array')
  return parsed.issues
}

export const isTestPath = (path) => TEST_PATH.test(path)

export function inScope(file, paths) {
  return paths.some((p) => file === p || file.startsWith(p.endsWith('/') ? p : `${p}/`))
}

/** REPORT_ONLY classes are audited but never planned for removal without an owner decision. The class comes from the path. */
export function classify(_repo, path) {
  if (DATA_SCHEMA.test(path)) return { class: 'REPORT_ONLY', reason: 'data-schema' }
  if (CONTRACT.test(path)) return { class: 'REPORT_ONLY', reason: 'contract' }
  if (INFRA.test(path)) return { class: 'REPORT_ONLY', reason: 'infra' }
  if (SENSITIVE.test(path)) return { class: 'REPORT_ONLY', reason: 'money, identity or credential path' }
  return { class: 'DELETE_ELIGIBLE', reason: null }
}

const KIND_OF = { files: 'unused-file', exports: 'unused-export', types: 'unused-type' }

/** Candidates inside the scope. An export of a file that is itself unused is covered by the file. */
export function candidatesFromKnip({ repo, issues, paths }) {
  const scoped = issues.filter((i) => inScope(i.file, paths) && !isTestPath(i.file) && !NEVER_CANDIDATE.test(i.file))
  const deadFiles = new Set(scoped.filter((i) => i.files.length > 0).map((i) => i.file))
  const out = []
  for (const issue of scoped) {
    if (issue.files.length > 0) out.push(build(repo, 'unused-file', issue.file, null, 0))
    if (deadFiles.has(issue.file)) continue
    for (const field of ['exports', 'types']) {
      for (const e of issue[field]) out.push(build(repo, KIND_OF[field], issue.file, e.name, e.line ?? 0))
    }
  }
  return out
}

function build(repo, kind, path, symbol, line) {
  return { repo, kind, path, symbol, line, ...classify(repo, path) }
}

/** Files first, then exports, then types; a cap is reported by the caller, never silent. */
export function rankAndCap(candidates, max) {
  const order = { 'unused-file': 0, 'unused-export': 1, 'unused-type': 2 }
  const sorted = [...candidates].sort((a, b) => order[a.kind] - order[b.kind] || a.path.localeCompare(b.path))
  return { kept: sorted.slice(0, max), deferred: sorted.slice(max) }
}

/** The import specifiers a file can be reached by: a quoted path ending in its stem. */
export function importPattern(path) {
  const base = path.split('/').pop().replace(/\.(ts|tsx|js|jsx|mjs|cjs)$/, '')
  const stem = base === 'index' ? path.split('/').slice(-2, -1)[0] : base
  const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return `['"\`][^'"\`]*[/.]${escaped}(\\.[a-z]+)?['"\`]`
}

export function bucketOf(path) {
  if (isTestPath(path)) return 'test'
  if (/\.mdx?$/.test(path)) return 'docs'
  if (CONFIG_PATH.test(path)) return 'config'
  return 'prod'
}

function git(args, cwd, run = defaultRun) {
  return run(args, cwd)
}

function defaultRun(args, cwd) {
  try {
    return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] })
  } catch (error) {
    if (error.status === 1) return ''
    throw error
  }
}

function grepFiles(cwd, flags, pattern, run) {
  const out = git(['grep', '-l', ...flags, '-e', pattern, '--'], cwd, run)
  return out.split('\n').filter(Boolean)
}

function bucketize(paths, self) {
  const buckets = { prod: [], test: [], docs: [], config: [] }
  for (const p of paths) if (p !== self) buckets[bucketOf(p)].push(p)
  return buckets
}

/** Who refers to the candidate. A symbol is matched as a whole word, a file by its import specifier. */
export function referrers({ cwd, candidate, run }) {
  const isFile = candidate.kind === 'unused-file'
  const hits = isFile
    ? grepFiles(cwd, ['-E'], importPattern(candidate.path), run)
    : grepFiles(cwd, ['-w', '-F'], candidate.symbol, run)
  return bucketize(hits, candidate.path)
}

/** A symbol grep proves nothing unless it can find the declaration it is looking for. */
export function controlHolds({ cwd, candidate, run }) {
  if (candidate.kind === 'unused-file') return true
  const own = git(['grep', '-c', '-w', '-F', '-e', candidate.symbol, '--', candidate.path], cwd, run)
  return own.trim() !== ''
}

// Where a plan, a register, a baseline or a skill can name a candidate: [directory under the project, search roots,
// excluded pathspecs]. Work records, audit registers and the ledger itself are history that changes every day, so they are
// left out, and so is the skill that holds this audit's own worked examples: counting them would make every audit
// invalidate its own evidence. A root that does not exist is simply not searched.
// [CUSTOMIZE: your plan, decision and baseline folders; add a row per nested repository, for example
// ['ops', ['baselines', 'runbooks'], []].]
export const CITED_IN = [
  ['.', ['.claude', 'docs', 'scripts', 'baselines'], [':(exclude)docs/workrecords', ':(exclude)docs/audits/RETIRE-REGISTER*', ':(exclude)docs/audits/retire', ':(exclude).claude/skills/retire-audit']],
]

/** The name a document would use for the candidate: the symbol, else the file stem (the folder for an index file). */
export function citedName(candidate) {
  if (candidate.symbol !== null) return candidate.symbol
  const parts = candidate.path.split('/')
  const stem = parts[parts.length - 1].replace(/\.[a-z]+$/, '')
  return stem === 'index' ? parts[parts.length - 2] : stem
}

export function citationsFor({ project, candidate, run = defaultRun, citedIn = CITED_IN }) {
  const name = citedName(candidate)
  const lonelyWord = /^[a-z]+$/.test(name) && name.length < 8
  if (!/^[\w$-]{4,}$/.test(name) || lonelyWord) return { count: 0, paths: [], skipped: 'a short plain word would match prose everywhere, so documents are not searched for it' }
  const found = []
  for (const [dir, roots, excludes] of citedIn) {
    const present = roots.filter((r) => existsSync(join(project, dir, r)))
    if (present.length === 0) continue
    const hits = git(['grep', '-l', '-w', '-F', '-e', name, '--', ...present, ...excludes], join(project, dir), run).split('\n').filter(Boolean)
    found.push(...hits.map((h) => (dir === '.' ? h : `${dir}/${h}`)))
  }
  return { count: found.length, paths: found.sort().slice(0, LIST_CAP) }
}

export function evidenceFor({ cwd, project, candidate, run = defaultRun }) {
  if (candidate.symbol !== null && !/^[\w$]+$/.test(candidate.symbol)) return { skipped: 'symbol is not a plain identifier' }
  const buckets = referrers({ cwd, candidate, run })
  const counts = Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, v.length]))
  const lists = Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, [...v].sort().slice(0, LIST_CAP)]))
  const blob = git(['hash-object', '--', candidate.path], cwd, run).trim()
  const citations = citationsFor({ project, candidate, run })
  return { importers: lists, counts: { ...counts, cited: citations.count }, citations: citations.paths, blob, control: controlHolds({ cwd, candidate, run }) }
}

/** Facts that change with time but not with the verdict; kept out of the digest. */
export function historyOf({ cwd, path, run = defaultRun }) {
  const last = git(['log', '-1', '--format=%cs', '--', path], cwd, run).trim()
  const recent = git(['rev-list', '--count', '--since=90.days', 'HEAD', '--', path], cwd, run).trim()
  return { lastTouched: last, commits90d: Number(recent) }
}

const SOURCE = /\.(ts|tsx|js|jsx|mjs)$/
const MARKERS = 'TODO|FIXME|@deprecated|eslint-disable|legacy|LEGACY'

function churnByFile({ cwd, paths, run }) {
  const out = git(['log', '--since=90.days', '--name-only', '--pretty=format:', '--', ...paths], cwd, run)
  const churn = new Map()
  for (const line of out.split('\n').filter(Boolean)) churn.set(line, (churn.get(line) ?? 0) + 1)
  return churn
}

function markerCounts({ cwd, files, run }) {
  const out = git(['grep', '-c', '-E', '-e', MARKERS, '--', ...files], cwd, run)
  const counts = new Map()
  for (const line of out.split('\n').filter(Boolean)) {
    const at = line.lastIndexOf(':')
    counts.set(line.slice(0, at), Number(line.slice(at + 1)))
  }
  return counts
}

function scoreOf({ lines, commits90d, markers }) {
  const reasons = []
  if (lines > 600) reasons.push('over 600 lines')
  else if (lines > 300) reasons.push('over 300 lines')
  if (commits90d > 20) reasons.push('over 20 commits in 90 days')
  else if (commits90d > 10) reasons.push('over 10 commits in 90 days')
  if (markers > 5) reasons.push('over 5 TODO, legacy or suppression markers')
  const score = (lines > 600 ? 2 : lines > 300 ? 1 : 0) + (commits90d > 20 ? 2 : commits90d > 10 ? 1 : 0) + (markers > 5 ? 1 : 0)
  return { score, reasons }
}

/** Files worth a maintainability lens: big, busy or marked. Free to compute, ranked, capped by the caller. */
export function hotspotsFor({ cwd, paths, files, run = defaultRun }) {
  const sources = files.filter((f) => SOURCE.test(f) && !isTestPath(f) && !/\.d\.ts$/.test(f))
  if (sources.length === 0) return []
  const churn = churnByFile({ cwd, paths, run })
  const markers = markerCounts({ cwd, files: sources, run })
  const rows = sources.map((path) => {
    const lines = readFileSync(join(cwd, path), 'utf8').split('\n').length
    const facts = { lines, commits90d: churn.get(path) ?? 0, markers: markers.get(path) ?? 0 }
    return { path, ...facts, ...scoreOf(facts) }
  })
  return rows.filter((r) => r.score >= 2).sort((a, b) => b.score - a.score || b.lines - a.lines)
}
