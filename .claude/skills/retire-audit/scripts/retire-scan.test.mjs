#!/usr/bin/env node
// Planted-case harness for the scoped retire audit's deterministic half (lib/retire-ledger.mjs,
// lib/retire-core.mjs, retire-scan.mjs, all next to this file). A standalone executable with no test
// framework, so it runs in any project that installs the skill.
//
//   node .claude/skills/retire-audit/scripts/retire-scan.test.mjs
//
// Prints one 'ok  ' or 'FAIL' line per check, then '<passed> of <total> checks behaved as planted'.
// Exit 0 only when every check passes. Each check builds its own throwaway repository under the OS
// temp folder and removes it.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import {
  candidateId, digestEvidence, emptyLedger, INCONCLUSIVE, ledgerStatus, recordResults, renewEntries, resultsFromRun,
} from './lib/retire-ledger.mjs'
import {
  bucketOf, candidatesFromKnip, citationsFor, citedName, classify, controlHolds, evidenceFor, importPattern, inScope,
  hotspotsFor, KnipOutputError, parseKnipOutput, rankAndCap,
} from './lib/retire-core.mjs'

const checks = []
const check = (name, fn) => checks.push({ name, fn })

const entry = (over = {}) => ({ verdict: 'KEEP', attack: 'SURVIVES', reason: 'r', class: 'DELETE_ELIGIBLE', digest: 'd1', auditedAt: '2026-11-04', headSha: 'abc', ...over })
const status = (e, over = {}) => ledgerStatus({ entry: e, digest: 'd1', today: '2026-11-04', maxAgeDays: 7, ...over })

check('ledger: a candidate never judged is NEW', () => assert.equal(status(undefined), 'NEW'))
check('ledger: same evidence inside the window is FRESH', () => assert.equal(status(entry({ auditedAt: '2026-10-28' })), 'FRESH'))
check('ledger: same evidence past the window is RENEW, not STALE', () => assert.equal(status(entry({ auditedAt: '2026-10-27' })), 'RENEW'))
check('ledger: changed evidence is STALE however recent', () => assert.equal(status(entry(), { digest: 'd2' }), 'STALE'))
check('ledger: an inconclusive verdict is never reused', () => assert.equal(status(entry({ verdict: INCONCLUSIVE })), 'STALE'))

check('digest: ignores key order and list order', () => {
  const a = digestEvidence({ counts: { prod: 1, test: 2 }, importers: { prod: ['b.ts', 'a.ts'] } })
  const b = digestEvidence({ importers: { prod: ['a.ts', 'b.ts'] }, counts: { test: 2, prod: 1 } })
  assert.equal(a, b)
})
check('digest: a new importer changes it', () => {
  const a = digestEvidence({ importers: { prod: ['a.ts'] } })
  const b = digestEvidence({ importers: { prod: ['a.ts', 'z.ts'] } })
  assert.notEqual(a, b)
})

check('record: merges, replaces, drops REMOVED and leaves the input alone', () => {
  const ledger = { ...emptyLedger('r'), entries: { x: entry(), gone: entry() } }
  const before = JSON.stringify(ledger)
  const stamp = { today: '2026-11-05', headSha: 'def' }
  const out = recordResults({ ledger, stamp, results: [
    { id: 'x', verdict: 'REMOVE', reason: 'dead', class: 'DELETE_ELIGIBLE', digest: 'd9', attack: 'SURVIVES' },
    { id: 'gone', verdict: 'REMOVED' },
    { id: 'n', verdict: 'KEEP', reason: 'used', class: 'REPORT_ONLY', digest: 'd2' },
  ] })
  assert.equal(JSON.stringify(ledger), before)
  assert.deepEqual(Object.keys(out.entries).sort(), ['n', 'x'])
  assert.equal(out.entries.x.auditedAt, '2026-11-05')
  assert.equal(out.entries.n.attack, 'UNATTACKED')
})
check('record: renewing re-stamps without touching the verdict', () => {
  const ledger = { ...emptyLedger('r'), entries: { x: entry({ verdict: 'HELD' }) } }
  const out = renewEntries({ ledger, ids: ['x'], stamp: { today: '2026-12-01', headSha: 'zzz' } })
  assert.equal(out.entries.x.verdict, 'HELD')
  assert.equal(out.entries.x.auditedAt, '2026-12-01')
})
check('id: stable for the same candidate', () => {
  assert.equal(candidateId({ repo: 'r', kind: 'unused-file', path: 'a/b.ts', symbol: null }), 'r:a/b.ts#*|unused-file')
})

check('knip: the JSON is found after a config log line', () => {
  const issues = parseKnipOutput('[playwright] live specs IGNORED, missing: A, B\n{\n "issues": [{"file":"a.ts"}]\n}\n')
  assert.deepEqual(issues, [{ file: 'a.ts' }])
})
check('knip: output with no JSON is an error, not an empty audit', () => {
  assert.throws(() => parseKnipOutput('nothing here\n'), KnipOutputError)
})
check('scope: matches whole path segments only', () => {
  assert.equal(inScope('src/lib/format/a.ts', ['src/lib/format']), true)
  assert.equal(inScope('src/lib/format-extra/a.ts', ['src/lib/format']), false)
})

const ISSUES = [
  { file: 'src/dead.ts', files: [{ name: 'src/dead.ts' }], exports: [{ name: 'inDead', line: 3 }], types: [] },
  { file: 'src/live.ts', files: [], exports: [{ name: 'unusedFn', line: 9 }], types: [{ name: 'UnusedT', line: 2 }] },
  { file: 'src/__tests__/x.test.ts', files: [], exports: [{ name: 'fromTest', line: 1 }], types: [] },
  { file: 'src/out/of-scope.ts', files: [{ name: 'src/out/of-scope.ts' }], exports: [], types: [] },
]
check('candidates: a dead file covers its own exports; live files keep theirs', () => {
  const found = candidatesFromKnip({ repo: 'web-app', issues: ISSUES, paths: ['src/dead.ts', 'src/live.ts', 'src/__tests__'] })
  assert.deepEqual(found.map((c) => `${c.kind}:${c.symbol ?? c.path}`), ['unused-file:null'.replace('null', 'src/dead.ts'), 'unused-export:unusedFn', 'unused-type:UnusedT'])
})
check('candidates: nothing outside the scope and no test file is proposed', () => {
  const found = candidatesFromKnip({ repo: 'web-app', issues: ISSUES, paths: ['src'] })
  assert.equal(found.some((c) => c.path.includes('__tests__')), false)
  assert.equal(found.some((c) => c.path === 'src/out/of-scope.ts'), true)
  const narrow = candidatesFromKnip({ repo: 'web-app', issues: ISSUES, paths: ['src/live.ts'] })
  assert.equal(narrow.every((c) => c.path === 'src/live.ts'), true)
})
check('classify: risky paths are REPORT_ONLY, ordinary components are not', () => {
  assert.equal(classify('web-app', 'src/lib/billing/use-transfer-fee.ts').class, 'REPORT_ONLY')
  assert.equal(classify('api', 'db/prisma/schema.prisma').reason, 'data-schema')
  assert.equal(classify('api', 'contracts/Token.sol').reason, 'contract')
  assert.equal(classify('web-app', 'src/components/search/SearchBody.tsx').class, 'DELETE_ELIGIBLE')
})
check('rank: files first, the cap reports what it deferred', () => {
  const cs = [{ kind: 'unused-type', path: 'a' }, { kind: 'unused-file', path: 'b' }, { kind: 'unused-export', path: 'c' }]
  const { kept, deferred } = rankAndCap(cs, 2)
  assert.deepEqual(kept.map((c) => c.kind), ['unused-file', 'unused-export'])
  assert.equal(deferred.length, 1)
})

check('importPattern: matches the specifiers a file is reached by, and no lookalike', () => {
  const re = new RegExp(importPattern('src/components/Foo.tsx'))
  for (const s of ["from './Foo'", "from '@/components/Foo'", 'from "../Foo.js"', "import('./Foo')"]) assert.match(s, re, s)
  for (const s of ["from './FooBar'", "from './MyFoo'", "from './Foo/inner'"]) assert.doesNotMatch(s, re, s)
  assert.match("from '@app/lib/format'", new RegExp(importPattern('src/lib/format/index.ts')))
})
check('bucket: tests, docs, config and production are told apart', () => {
  assert.deepEqual(['a/__tests__/x.test.ts', 'docs/a.md', 'package.json', 'src/a.ts'].map(bucketOf), ['test', 'docs', 'config', 'prod'])
})

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'retire-scan-'))
  const files = {
    'src/a.ts': 'export const live = 1\nexport const dead = 2\n',
    'src/b.ts': 'export const orphan = 3\n',
    'src/c.ts': "import { live } from './a'\nexport const c = live\n",
    'src/__tests__/b.test.ts': "import { orphan } from '../b'\nexport const t = orphan\n",
    'docs/note.md': 'The helper dead is discussed here.\n',
    'src/big.ts': Array.from({ length: 700 }, (_, i) => (i % 90 === 0 ? `// TODO fix ${i}` : `export const v${i} = ${i}`)).join('\n'),
  }
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' })
  git('init', '-q')
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  git('add', '.')
  git('-c', 'user.name=t', '-c', 'user.email=t@example.test', 'commit', '-q', '-m', 'fixture')
  return dir
}
// A stand-in for the project whose documents are searched for citations: plans, skills, baselines, and the
// history (work records, audit registers, the ledger, this skill's own examples) that must not count.
function projectFixture() {
  const dir = mkdtempSync(join(tmpdir(), 'retire-project-'))
  const sh = (cwd, ...args) => execFileSync('git', args, { cwd, stdio: 'ignore' })
  const put = (root, files) => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true })
      writeFileSync(join(root, path), text)
    }
  }
  const commit = (root) => { sh(root, 'init', '-q'); sh(root, 'add', '.'); sh(root, '-c', 'user.name=t', '-c', 'user.email=t@example.test', 'commit', '-q', '-m', 'v') }
  put(dir, {
    'docs/plans/p.md': 'The orphanage helper is slated for removal.\n',
    '.claude/skills/s/SKILL.md': 'Teach the orphanage helper.\n',
    'baselines/b.json': '{"row":"orphanage helper"}\n',
    'docs/workrecords/alice/work-record-2026-11-04.md': 'I saw the orphanage helper today.\n',
    'docs/audits/RETIRE-REGISTER-x-2026-11-04.md': 'orphanage helper again\n',
    'docs/audits/retire/web-app.ledger.json': '{"note":"orphanage helper"}\n',
    '.claude/skills/retire-audit/references/example.md': 'The orphanage helper is this skill\'s worked example.\n',
  })
  commit(dir)
  return dir
}
const withFixture = (fn) => () => {
  const dir = fixture()
  const project = projectFixture()
  try { fn(dir, project) } finally { rmSync(dir, { recursive: true, force: true }); rmSync(project, { recursive: true, force: true }) }
}
const cand = (kind, path, symbol) => ({ repo: 'web-app', kind, path, symbol, line: 1 })

check('evidence: an export nothing imports shows only its document mention', withFixture((cwd, project) => {
  const ev = evidenceFor({ cwd, project, candidate: cand('unused-export', 'src/a.ts', 'dead') })
  assert.deepEqual(ev.counts, { prod: 0, test: 0, docs: 1, config: 0, cited: 0 })
  assert.equal(ev.control, true)
}))
check('evidence: a used export shows its production importer', withFixture((cwd, project) => {
  const ev = evidenceFor({ cwd, project, candidate: cand('unused-export', 'src/a.ts', 'live') })
  assert.deepEqual(ev.importers.prod, ['src/c.ts'])
}))
check('evidence: a file reached only by a test shows test importers and no production one', withFixture((cwd, project) => {
  const ev = evidenceFor({ cwd, project, candidate: cand('unused-file', 'src/b.ts', null) })
  assert.deepEqual(ev.counts, { prod: 0, test: 1, docs: 0, config: 0, cited: 0 })
}))
check('evidence: the control fails when the symbol is not declared there', withFixture((cwd) => {
  assert.equal(controlHolds({ cwd, candidate: cand('unused-export', 'src/a.ts', 'ghost') }), false)
}))
check('evidence: a symbol that is not a plain identifier is skipped, never passed to git', withFixture((cwd, project) => {
  const ev = evidenceFor({ cwd, project, candidate: cand('unused-export', 'src/a.ts', 'a b;rm') })
  assert.ok(ev.skipped)
}))
check('evidence: the digest moves when an importer is added', withFixture((cwd, project) => {
  const before = digestEvidence(evidenceFor({ cwd, project, candidate: cand('unused-export', 'src/a.ts', 'dead') }))
  writeFileSync(join(cwd, 'src/d.ts'), "import { dead } from './a'\nexport const d = dead\n")
  execFileSync('git', ['add', '.'], { cwd, stdio: 'ignore' })
  const after = digestEvidence(evidenceFor({ cwd, project, candidate: cand('unused-export', 'src/a.ts', 'dead') }))
  assert.notEqual(before, after)
}))

check('citations: a plan, a skill and a baseline count; work records, audit registers, the ledger and this skill do not', withFixture((cwd, project) => {
  const found = citationsFor({ project, candidate: cand('unused-export', 'src/a.ts', 'orphanage') })
  assert.deepEqual(found.paths, ['.claude/skills/s/SKILL.md', 'baselines/b.json', 'docs/plans/p.md'])
  assert.equal(found.count, 3)
}))
check('citations: a name too short to search for in documents is skipped, not matched everywhere', withFixture((cwd, project) => {
  const found = citationsFor({ project, candidate: cand('unused-export', 'src/a.ts', 'dead') })
  assert.equal(found.count, 0)
  assert.ok(found.skipped)
}))
check('citations: an index file is cited by its folder, any other file by its stem', () => {
  assert.equal(citedName(cand('unused-file', 'src/lib/format/index.ts', null)), 'format')
  assert.equal(citedName(cand('unused-file', 'src/components/Foo.tsx', null)), 'Foo')
  assert.equal(citedName(cand('unused-export', 'src/a.ts', 'dead')), 'dead')
})
check('citations: a new document that names the candidate moves the evidence digest, one that does not leaves it', withFixture((cwd, project) => {
  writeFileSync(join(cwd, 'src/orphanage.ts'), 'export const o = 1\n')
  const evidence = () => evidenceFor({ cwd, project, candidate: cand('unused-file', 'src/orphanage.ts', null) })
  const before = digestEvidence(evidence())
  assert.equal(evidence().counts.cited, 3)
  const add = (name, text) => {
    writeFileSync(join(project, 'docs/plans', name), text)
    execFileSync('git', ['add', '.'], { cwd: project, stdio: 'ignore' })
  }
  add('unrelated.md', 'nothing to see here\n')
  assert.equal(digestEvidence(evidence()), before, 'a document that does not name the candidate moved it')
  add('about.md', 'the orphanage file is cited here\n')
  assert.notEqual(digestEvidence(evidence()), before)
}))

const scanDoc = (over = {}) => ({ scope: { headSha: 'h1' }, renew: ['old'], candidates: [{ id: 'a', class: 'DELETE_ELIGIBLE', digest: 'dig-a' }], hotspots: [{ id: 'hs', digest: 'dig-h' }], ...over })
const runDoc = (over = {}) => ({ scope: { headSha: 'h1' }, today: '2026-11-04', results: [{ id: 'a', verdict: 'KEEP', attack: 'UNATTACKED', reason: 'used', class: 'FORGED', digest: 'FORGED' }], lensed: ['hs'], lensCount: 2, ...over })
check('record: class and digest come from the scan, whatever the run says', () => {
  const out = resultsFromRun({ scan: scanDoc(), run: runDoc() })
  assert.deepEqual(out.results.map((r) => [r.id, r.class, r.digest]), [['a', 'DELETE_ELIGIBLE', 'dig-a'], ['hs', null, 'dig-h']])
  assert.deepEqual(out.renewIds, ['old'])
  assert.equal(out.results[1].verdict, 'LENSED')
})
check('record: a run at another head than its scan is refused', () => {
  assert.throws(() => resultsFromRun({ scan: scanDoc(), run: runDoc({ scope: { headSha: 'h2' } }) }), /h1.*h2/)
})
check('record: a verdict for a candidate the scan never listed is refused', () => {
  assert.throws(() => resultsFromRun({ scan: scanDoc(), run: runDoc({ results: [{ id: 'ghost', verdict: 'KEEP' }] }) }), /ghost/)
})

check('hotspots: a big, marked file is ranked and small or test files are not', withFixture((cwd) => {
  const files = ['src/a.ts', 'src/b.ts', 'src/big.ts', 'src/__tests__/b.test.ts']
  const found = hotspotsFor({ cwd, paths: ['src'], files })
  assert.deepEqual(found.map((h) => h.path), ['src/big.ts'])
  assert.ok(found[0].reasons.includes('over 600 lines'))
}))
check('hotspots: a scope with no source files has none', withFixture((cwd) => {
  assert.deepEqual(hotspotsFor({ cwd, paths: ['docs'], files: ['docs/note.md'] }), [])
}))

let passed = 0
for (const { name, fn } of checks) {
  try {
    fn()
    passed += 1
    console.log(`ok   ${name}`)
  } catch (error) {
    console.log(`FAIL ${name}\n     ${String(error.message).split('\n')[0]}`)
  }
}
console.log(`${passed} of ${checks.length} checks behaved as planted`)
process.exit(passed === checks.length ? 0 : 1)
