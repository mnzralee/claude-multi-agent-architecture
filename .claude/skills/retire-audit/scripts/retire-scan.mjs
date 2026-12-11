#!/usr/bin/env node
// retire-scan: the zero-model-token half of the scoped retire audit (skill retire-audit).
//
//   node retire-scan.mjs --repo <work tree> --paths src/features/billing,src/lib/format \
//        [--out FILE] [--max-files 400 [--allow-large]] [--max-candidates 40] [--max-age-days 7] [--refresh-knip]
//   node retire-scan.mjs record --repo <work tree> --scan SCAN.json --workflow WORKFLOW-OUTPUT.json
//   node retire-scan.mjs --help
// Both modes take --ledger-dir DIR (default <project>/docs/audits/retire) so a test never touches the real ledger, and
// --project DIR, the repository whose plans, skills and baselines are searched for citations (default: the work tree of
// the current directory, which may be the scanned repository itself).
//
// scan: names the candidates inside ONE scope (a repository plus path prefixes), gathers the evidence a model would
// otherwise search for, and sorts each candidate against the committed ledger so that only NEW and STALE ones are left
// for a model to judge. Exit 0 with a JSON document; exit 2 on a usage or scope error. The knip report is cached by HEAD
// and by the hash of the working-tree changes, so a second scope in the same repository costs no second analysis.
// Prerequisite: knip installed in the scanned repository (node_modules/.bin/knip); a floating npx knip is never used.
// record: joins a finished workflow run to the scan it ran on and merges it into the ledger (<ledger-dir>/<name>.ledger.json).
// Self-test: node retire-scan.test.mjs (next to this file).
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import {
  candidatesFromKnip, evidenceFor, hotspotsFor, historyOf, parseKnipOutput, rankAndCap,
} from './lib/retire-core.mjs'
import {
  candidateId, digestEvidence, emptyLedger, ledgerStatus, recordResults, renewEntries, resultsFromRun,
} from './lib/retire-ledger.mjs'

// [CUSTOMIZE: where the committed verdict ledgers live, relative to the project root.]
const DEFAULT_LEDGER_DIR = join('docs', 'audits', 'retire')
const CACHE_DIR = join(homedir(), '.cache', 'retire-audit')
const NAME = /^[A-Za-z0-9_.-]+$/
const HELP = `retire-scan: the zero-model-token half of the scoped retire audit (skill retire-audit).

  node retire-scan.mjs --repo DIR --paths p1,p2 [--out FILE] [--max-files 400 [--allow-large]]
       [--max-candidates 40] [--max-hotspots 8] [--max-age-days 7] [--refresh-knip] [--today YYYY-MM-DD]
  node retire-scan.mjs record --repo DIR --scan SCAN.json --workflow WORKFLOW-OUTPUT.json

  --repo DIR        the top of the git work tree to scan (required, validated)
  --name NAME       the repository's name in ids and the ledger file (default: the folder name)
  --project DIR     the project whose documents are searched for citations (default: the work tree of the current directory)
  --ledger-dir DIR  where <name>.ledger.json lives (default: <project>/docs/audits/retire)

Prerequisite: knip installed in the scanned repository (a pinned devDependency, then npm ci).
Exit 0 with a JSON document, 2 on a usage or scope error, 1 on anything else.`
const DEFAULTS = { maxFiles: 400, maxCandidates: 40, maxAgeDays: 7, maxHotspots: 8 }

class UsageError extends Error {}

function parseArgs(argv) {
  if (argv.includes('--help') || argv.includes('-h')) return { mode: 'help', flags: {} }
  const mode = argv[0] === 'record' ? 'record' : 'scan'
  const flags = {}
  const rest = mode === 'record' ? argv.slice(1) : argv
  for (let i = 0; i < rest.length; i++) {
    if (!rest[i].startsWith('--')) throw new UsageError(`unexpected argument ${rest[i]}`)
    const next = rest[i + 1]
    flags[rest[i].slice(2)] = next === undefined || next.startsWith('--') ? true : (i++, next)
  }
  return { mode, flags }
}

const sh = (args, cwd) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })

// --repo must be the TOP of a git work tree, so scope paths, ids and the ledger all mean the same tree. The name defaults
// to the folder name and must be a plain name, because it becomes part of a file name and of every candidate id.
function resolveRepo(flags) {
  if (typeof flags.repo !== 'string') throw new UsageError('--repo DIR is required: the top of the git work tree to scan')
  const dir = resolve(flags.repo)
  if (!existsSync(dir)) throw new UsageError(`--repo ${flags.repo} does not exist`)
  let top
  try { top = sh(['rev-parse', '--show-toplevel'], dir).trim() } catch { throw new UsageError(`--repo ${flags.repo} is not inside a git work tree`) }
  if (realpathSync(top) !== realpathSync(dir)) throw new UsageError(`--repo ${flags.repo} is not the top of its work tree; pass ${top}`)
  try { sh(['rev-parse', '-q', '--verify', 'HEAD^{commit}'], dir) } catch { throw new UsageError(`--repo ${flags.repo} has no commit yet: the ledger is keyed by HEAD`) }
  const repo = typeof flags.name === 'string' ? flags.name : basename(top)
  if (!NAME.test(repo)) throw new UsageError(`the repository name "${repo}" must match ${NAME}; pass --name`)
  return { repo, cwd: realpathSync(top) }
}

function projectOf(flags) {
  if (typeof flags.project === 'string') return realpathSync(resolve(flags.project))
  try { return realpathSync(sh(['rev-parse', '--show-toplevel'], process.cwd()).trim()) } catch { return process.cwd() }
}

function resolveScope(flags) {
  const { repo, cwd } = resolveRepo(flags)
  const paths = String(flags.paths ?? '').split(',').map((p) => p.trim()).filter(Boolean)
  if (paths.length === 0) throw new UsageError('--paths is required: a scoped audit never runs over a whole repository')
  const tracked = []
  for (const p of paths) {
    if (p.startsWith('/') || p.split('/').includes('..')) throw new UsageError(`scope path ${p} must be repository-relative`)
    const files = sh(['ls-files', '--', p], cwd).split('\n').filter(Boolean)
    if (files.length === 0) throw new UsageError(`scope path ${p} matches no tracked file in ${repo}`)
    tracked.push(...files)
  }
  const max = Number(flags['max-files'] ?? DEFAULTS.maxFiles)
  if (tracked.length > max && flags['allow-large'] !== true) {
    throw new UsageError(`scope holds ${tracked.length} files, over the cap of ${max}: narrow --paths, or pass --allow-large and say why`)
  }
  return { repo, paths, cwd, files: tracked.length, tracked }
}

function repoState(cwd) {
  const head = sh(['rev-parse', '--short=9', 'HEAD'], cwd).trim()
  const dirty = sh(['status', '--porcelain'], cwd)
  const diff = dirty === '' ? '' : sh(['diff', 'HEAD'], cwd)
  const key = createHash('sha1').update(head + dirty + diff).digest('hex').slice(0, 12)
  return { head, dirty: dirty.split('\n').filter(Boolean), key }
}

function retireKnipConfig(cwd) {
  const own = join(cwd, 'knip.json')
  const base = existsSync(own) ? JSON.parse(readFileSync(own, 'utf8')) : { project: ['src/**/*.{ts,tsx}'] }
  const entry = (base.entry ?? []).filter((e) => !/__tests__|e2e|\.spec|\.test|mocks/.test(e))
  const ignore = [...(base.ignore ?? []), '**/__tests__/**', '**/test-utils/**', '**/test/**', '**/mocks/**', 'e2e/**']
  return { ...base, entry, ignore, vitest: false, playwright: false, jest: false, engine: existsSync(own) ? 'knip.json' : 'synthesized' }
}

function runKnip(cwd, config) {
  const bin = join(cwd, 'node_modules/.bin/knip')
  if (!existsSync(bin)) throw new UsageError(`knip is not installed in ${cwd}: add it as a pinned devDependency and run npm ci there (a floating npx knip is never used)`)
  const file = Object.fromEntries(Object.entries(config).filter(([k]) => k !== 'engine'))
  const cfg = join(CACHE_DIR, `knip.${basename(cwd)}.${pathKey(cwd)}.json`)
  mkdirSync(dirname(cfg), { recursive: true })
  writeFileSync(cfg, JSON.stringify(file))
  const args = ['--config', cfg, '--no-progress', '--reporter', 'json', '--include', 'files,exports,types']
  try {
    return execFileSync(bin, args, { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })
  } catch (error) {
    if (error.status === 1 && typeof error.stdout === 'string') return error.stdout
    throw error
  }
}

const pathKey = (cwd) => createHash('sha1').update(cwd).digest('hex').slice(0, 8)

function knipIssues({ repo, cwd, state, refresh }) {
  const cache = join(CACHE_DIR, `${repo}-${pathKey(cwd)}-${state.key}.json`)
  const config = retireKnipConfig(cwd)
  if (!refresh && existsSync(cache)) return { issues: JSON.parse(readFileSync(cache, 'utf8')), cached: true, engine: config.engine }
  const issues = parseKnipOutput(runKnip(cwd, config))
  mkdirSync(dirname(cache), { recursive: true })
  writeFileSync(cache, JSON.stringify(issues))
  return { issues, cached: false, engine: config.engine }
}

function gather({ scope, found, flags, today }) {
  const ledger = readLedger(scope.repo, ledgerDirOf(flags))
  const project = projectOf(flags)
  const maxAgeDays = Number(flags['max-age-days'] ?? DEFAULTS.maxAgeDays)
  const out = { audit: [], reused: [], renew: [] }
  for (const c of found) {
    const evidence = evidenceFor({ cwd: scope.cwd, project, candidate: c })
    const digest = digestEvidence({ kind: c.kind, path: c.path, symbol: c.symbol, ...pick(evidence) })
    const id = candidateId(c)
    const verdict = ledgerStatus({ entry: ledger.entries[id], digest, today, maxAgeDays })
    const row = { id, ...c, digest, evidence, history: historyOf({ cwd: scope.cwd, path: c.path }), ledger: verdict }
    if (verdict === 'FRESH') out.reused.push({ id, ...pickEntry(ledger.entries[id]) })
    else if (verdict === 'RENEW') out.renew.push(id)
    else out.audit.push(row)
  }
  return out
}

function triageHotspots({ scope, flags, today }) {
  const ledger = readLedger(scope.repo, ledgerDirOf(flags))
  const maxAgeDays = Number(flags['max-age-days'] ?? DEFAULTS.maxAgeDays)
  const ranked = hotspotsFor({ cwd: scope.cwd, paths: scope.paths, files: scope.tracked })
  const kept = ranked.slice(0, Number(flags['max-hotspots'] ?? DEFAULTS.maxHotspots))
  const lens = { audit: [], reused: [], renew: [], deferred: ranked.length - kept.length }
  for (const h of kept) {
    const blob = sh(['hash-object', '--', h.path], scope.cwd).trim()
    const digest = digestEvidence({ kind: 'hotspot', path: h.path, blob })
    const id = candidateId({ repo: scope.repo, kind: 'hotspot', path: h.path, symbol: null })
    const verdict = ledgerStatus({ entry: ledger.entries[id], digest, today, maxAgeDays })
    if (verdict === 'FRESH') lens.reused.push({ id, ...pickEntry(ledger.entries[id]) })
    else if (verdict === 'RENEW') lens.renew.push(id)
    else lens.audit.push({ id, repo: scope.repo, kind: 'hotspot', digest, ledger: verdict, ...h })
  }
  return lens
}

const pick = (e) => ({ importers: e.importers, counts: e.counts, citations: e.citations, blob: e.blob, skipped: e.skipped })
const pickEntry = ({ verdict, attack, reason, auditedAt }) => ({ verdict, attack, reason, auditedAt })

const ledgerPath = (repo, dir) => join(dir, `${repo}.ledger.json`)
const readLedger = (repo, dir) => (existsSync(ledgerPath(repo, dir)) ? JSON.parse(readFileSync(ledgerPath(repo, dir), 'utf8')) : emptyLedger(repo))
const ledgerDirOf = (flags) => resolve(typeof flags['ledger-dir'] === 'string' ? flags['ledger-dir'] : join(projectOf(flags), DEFAULT_LEDGER_DIR))

function scan(flags) {
  const scope = resolveScope(flags)
  const state = repoState(scope.cwd)
  const today = String(flags.today ?? new Date().toISOString().slice(0, 10))
  const knip = knipIssues({ repo: scope.repo, cwd: scope.cwd, state, refresh: flags['refresh-knip'] === true })
  const all = candidatesFromKnip({ repo: scope.repo, issues: knip.issues, paths: scope.paths })
  const { kept, deferred } = rankAndCap(all, Number(flags['max-candidates'] ?? DEFAULTS.maxCandidates))
  const sorted = gather({ scope, found: kept, flags, today })
  const lens = triageHotspots({ scope, flags, today })
  const dirtyInScope = state.dirty.filter((l) => scope.paths.some((p) => l.slice(3).startsWith(p)))
  return {
    scope: { repo: scope.repo, paths: scope.paths, key: `retire:${scope.repo}:${scope.paths.join('+')}`, files: scope.files, headSha: state.head, dirtyInScope },
    engine: knip.engine, knipCached: knip.cached, today,
    totals: { found: all.length, toAudit: sorted.audit.length, reused: sorted.reused.length, renew: sorted.renew.length + lens.renew.length, deferred: deferred.length, hotspots: lens.audit.length },
    candidates: sorted.audit, reused: sorted.reused, renew: [...sorted.renew, ...lens.renew],
    hotspots: lens.audit, hotspotsReused: lens.reused, hotspotsDeferred: lens.deferred,
    deferred: deferred.map(({ kind, path, symbol }) => ({ kind, path, symbol })),
    notes: notesFor({ dirtyInScope, knip, deferred }),
  }
}

function notesFor({ dirtyInScope, knip, deferred }) {
  const notes = []
  if (dirtyInScope.length > 0) notes.push(`${dirtyInScope.length} path(s) in scope have uncommitted changes: the evidence reads the working tree, not HEAD`)
  if (knip.engine === 'synthesized') notes.push('this repository has no knip.json: the analysis used a synthesized config, so findings are LOW confidence until a config is added')
  if (deferred.length > 0) notes.push(`${deferred.length} candidate(s) were deferred by --max-candidates; narrow the scope or run again, nothing was silently dropped`)
  notes.push('importers were searched inside this repository only; other repositories, deployed workers and the request logs are for the auditor to check')
  return notes
}

function record(flags) {
  const { repo } = resolveRepo(flags)
  if (typeof flags.scan !== 'string' || typeof flags.workflow !== 'string') throw new UsageError('record needs --scan FILE and --workflow FILE')
  const parsed = JSON.parse(readFileSync(flags.workflow, 'utf8'))
  const run = typeof parsed.result === 'string' ? JSON.parse(parsed.result) : (parsed.result ?? parsed)
  const scanDoc = JSON.parse(readFileSync(flags.scan, 'utf8'))
  if (scanDoc.scope?.repo !== repo) throw new UsageError(`the scan is of ${scanDoc.scope?.repo}, not ${repo}`)
  const input = resultsFromRun({ scan: scanDoc, run })
  const stamp = { today: input.today, headSha: input.headSha }
  const dir = ledgerDirOf(flags)
  let ledger = recordResults({ ledger: readLedger(repo, dir), results: input.results ?? [], stamp })
  ledger = renewEntries({ ledger, ids: input.renewIds ?? [], stamp })
  mkdirSync(dir, { recursive: true })
  const tmp = `${ledgerPath(repo, dir)}.tmp`
  writeFileSync(tmp, `${JSON.stringify(ledger, null, 1)}\n`)
  renameSync(tmp, ledgerPath(repo, dir))
  return { repo, entries: Object.keys(ledger.entries).length, path: ledgerPath(repo, dir) }
}

try {
  const { mode, flags } = parseArgs(process.argv.slice(2))
  if (mode === 'help') { process.stdout.write(`${HELP}\n`); process.exit(0) }
  const result = mode === 'record' ? record(flags) : scan(flags)
  const text = `${JSON.stringify(result, null, 1)}\n`
  if (typeof flags.out === 'string') writeFileSync(flags.out, text)
  else process.stdout.write(text)
  if (mode === 'scan') console.error(`retire-scan: ${JSON.stringify(result.totals)} engine=${result.engine} knipCached=${result.knipCached}`)
} catch (error) {
  console.error(`retire-scan: ${error.message}`)
  process.exit(error instanceof UsageError ? 2 : 1)
}
