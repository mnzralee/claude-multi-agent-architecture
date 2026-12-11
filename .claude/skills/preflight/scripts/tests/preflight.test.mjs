#!/usr/bin/env node
// Planted-case harness for preflight.mjs, run against the fixture hook in
// fixtures/pre-push.example. Every check builds a throwaway git repository under
// the OS temp folder (or $PREFLIGHT_TEST_TMP, which is then kept), installs the
// fixture as .husky/pre-push with a stub gate script, and runs preflight there.
// Nothing here touches a real repository.
//
//   node .claude/skills/preflight/scripts/tests/preflight.test.mjs
//
// It proves each status a run can report: PASS, FAIL (a dash on disk, a dash only
// in the staged copy, a failing script, a submodule pointer on no remote),
// EXCLUDED (over the budget, and again from the timing memo), COULD NOT MEASURE
// (the hook's could-not-look exit, and a variable preflight cannot supply), plus
// the usage and fail-open contracts. It also runs the fixture as a real pre-push
// hook, so the example a reader copies is known to refuse a dash and pass clean.
//
// Prints one 'ok  ' or 'FAIL' line per check, then '<passed> of <total> checks
// behaved as planted'. Exit 0 only when every check passes.
// No literal dash character appears in this file: they are built from code points.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const PREFLIGHT = join(HERE, '..', 'preflight.mjs')
const FIXTURE = join(HERE, 'fixtures', 'pre-push.example')
const EM = String.fromCharCode(0x2014)
const EN = String.fromCharCode(0x2013)
const KEEP = process.env.PREFLIGHT_TEST_TMP
const GIT_ENV = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'test', GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'test', GIT_COMMITTER_EMAIL: 'test@example.invalid',
}

// The stand-in for the project's own record-hash gate. Its behavior is chosen by
// PREFLIGHT_STUB, which preflight passes through to every gate it runs.
const STUB = `const mode = process.env.PREFLIGHT_STUB ?? 'pass'
const args = process.argv.slice(2)
if (mode === 'sleep') setTimeout(() => process.exit(0), 20000)
else if (mode === 'fail') { console.log('docs/workrecords/a/r.md:3: deadbeef resolves to no commit'); process.exit(1) }
else if (mode === 'skip') { console.log('record store unreadable, could not look'); process.exit(2) }
else { console.log('records ok; args: ' + args.join(' ')); process.exit(0) }
`

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, env: GIT_ENV, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

function put(root, files) {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), text)
  }
}

const made = []
function tempDir(prefix) {
  const base = KEEP ? (mkdirSync(KEEP, { recursive: true }), KEEP) : tmpdir()
  const dir = mkdtempSync(join(base, prefix))
  made.push(dir)
  return dir
}

// A repository with the fixture hook installed, the stub gate and one clean commit.
function repo() {
  const dir = tempDir('preflight-')
  git(dir, 'init', '-q', '-b', 'main')
  mkdirSync(join(dir, '.husky'), { recursive: true })
  copyFileSync(FIXTURE, join(dir, '.husky', 'pre-push'))
  put(dir, { 'scripts/check-record-hashes.mjs': STUB, 'README.md': 'clean text\n' })
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'init')
  return dir
}

function preflight(dir, args = [], stub = 'pass') {
  const r = spawnSync(process.execPath, [PREFLIGHT, '--root', dir, ...args], {
    cwd: dir, env: { ...GIT_ENV, PREFLIGHT_STUB: stub }, encoding: 'utf8', timeout: 90000,
  })
  return { code: r.status, out: `${r.stdout}${r.stderr}` }
}

// The status preflight printed for gate n, or null.
function statusOf(out, n) {
  const m = new RegExp(`^gate +${n} +(PASS|FAIL|EXCLUDED|SKIPPED|COULD NOT MEASURE|NOT APPLICABLE|NOT RUN) `, 'm').exec(out)
  return m ? m[1] : null
}

function expectGate(r, n, status, code) {
  assert.equal(statusOf(r.out, n), status, `gate ${n}: wanted ${status}\n${r.out}`)
  if (code !== undefined) assert.equal(r.code, code, `exit: wanted ${code}, got ${r.code}\n${r.out}`)
}

const checks = []
const check = (name, fn) => checks.push({ name, fn })

check('fixture: the example hook is valid sh', () => {
  const r = spawnSync('sh', ['-n', FIXTURE], { encoding: 'utf8' })
  assert.equal(r.status, 0, r.stderr)
})

check('--list derives three gates from the markers: two built in, one script', () => {
  const r = preflight(repo(), ['--list'])
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /^gate {2}1 {2}builtin +em and en dash sweep$/m)
  assert.match(r.out, /^gate {2}2 {2}builtin +submodule pointers are on a remote$/m)
  assert.match(r.out, /^gate {2}3 {2}script +commit hashes in work records resolve$/m)
  assert.match(r.out, /node scripts\/check-record-hashes\.mjs/)
})

check('PASS: a clean change passes every gate, and the summary says it is not the full pre-push gate', () => {
  const dir = repo()
  put(dir, { 'docs/note.md': 'clean, with commas: and colons.\n' })
  const r = preflight(dir)
  for (const n of [1, 2, 3]) expectGate(r, n, 'PASS')
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /3 gates derived, all 3 chosen; 3 ran \(3 PASS, 0 FAIL\)/)
  assert.match(r.out, /This is NOT the full pre-push gate/)
})

check('FAIL: an em dash in an untracked file is found and names the working-tree copy', () => {
  const dir = repo()
  put(dir, { 'docs/a b.md': `one\ntwo ${EM} three\n` })
  const r = preflight(dir)
  expectGate(r, 1, 'FAIL', 1)
  assert.match(r.out, /docs\/a b\.md: line\(s\) 2 \(in the working tree\)/)
})

check('FAIL: a dash removed on disk but still staged is reported against the staged copy', () => {
  const dir = repo()
  put(dir, { 'x.md': `staged ${EN} dash\n` })
  git(dir, 'add', 'x.md')
  put(dir, { 'x.md': 'cleaned on disk only\n' })
  const r = preflight(dir, ['--', 'x.md'])
  expectGate(r, 1, 'FAIL', 1)
  assert.match(r.out, /x\.md: line\(s\) 1 \(in the index, staged\)/)
  assert.doesNotMatch(r.out, /in the working tree/)
})

check('PASS: a dash in a file outside the derived path filter is not judged', () => {
  const dir = repo()
  put(dir, { 'table.csv': `a,${EM},b\n` })
  expectGate(preflight(dir), 1, 'PASS', 0)
})

check('FAIL: a gate script that exits 1 is a FAIL and its output is shown', () => {
  const r = preflight(repo(), [], 'fail')
  expectGate(r, 3, 'FAIL', 1)
  assert.match(r.out, /deadbeef resolves to no commit/)
})

check('EXCLUDED: a gate over the per-gate budget is killed, reported EXCLUDED, and is not a failure', () => {
  const t0 = Date.now()
  const r = preflight(repo(), ['--timeout', '1'], 'sleep')
  expectGate(r, 3, 'EXCLUDED', 0)
  assert.match(r.out, /over the 1s budget, killed/)
  assert.match(r.out, /1 excluded over budget/)
  assert.ok(Date.now() - t0 < 15000, 'the killed gate held the run past its budget')
})

check('EXCLUDED: the timing memo excludes the same slow gate up front on the next run', () => {
  const dir = repo()
  preflight(dir, ['--timeout', '1'], 'sleep')
  const memo = join(git(dir, 'rev-parse', '--absolute-git-dir').trim(), 'preflight-timings.json')
  assert.ok(existsSync(memo), 'no preflight-timings.json in the git dir')
  const r = preflight(dir, ['--timeout', '1'], 'sleep')
  expectGate(r, 3, 'EXCLUDED', 0)
  assert.match(r.out, /run it with --only 3 --timeout \d+, or --remeasure/)
})

check('COULD NOT MEASURE: the exit status the hook counts in gates_skipped is never a pass', () => {
  const r = preflight(repo(), [], 'skip')
  expectGate(r, 3, 'COULD NOT MEASURE', 0)
  assert.match(r.out, /1 could not measure/)
  assert.doesNotMatch(r.out, /3 ran \(3 PASS/)
})

check('COULD NOT MEASURE: a hook variable preflight cannot supply is refused, not guessed', () => {
  const dir = repo()
  const hook = join(dir, 'proposed-pre-push')
  writeFileSync(hook, readFileSync(FIXTURE, 'utf8').replace('node scripts/check-record-hashes.mjs', 'node scripts/check-record-hashes.mjs "$RELEASE_TAG"'))
  const r = preflight(dir, ['--hook', hook])
  expectGate(r, 3, 'COULD NOT MEASURE', 0)
  assert.match(r.out, /the hook passes \$RELEASE_TAG, which preflight cannot supply/)
})

check('FAIL: a gate script the hook names but nobody committed is an instrument missing, not a pass', () => {
  const dir = repo()
  rmSync(join(dir, 'scripts', 'check-record-hashes.mjs'))
  const r = preflight(dir)
  expectGate(r, 3, 'FAIL', 1)
  assert.match(r.out, /instrument missing/)
})

check('scope: named work records are handed to the record gate, other named files are not', () => {
  const dir = repo()
  put(dir, { 'docs/workrecords/alice/work-record-2026-01-01.md': 'record\n', 'src/a.ts': 'export const a = 1\n' })
  const r = preflight(dir, ['--', 'docs/workrecords/alice/work-record-2026-01-01.md', 'src/a.ts'])
  expectGate(r, 3, 'PASS', 0)
  assert.match(r.out, /scoped to: docs\/workrecords\/alice\/work-record-2026-01-01\.md$/m)
})

check('FAIL: a submodule pointer that is on no remote-tracking branch', () => {
  const dir = repo()
  const upstream = tempDir('preflight-sub-')
  git(upstream, 'init', '-q', '-b', 'main')
  put(upstream, { 'lib.md': 'library\n' })
  git(upstream, 'add', '-A')
  git(upstream, 'commit', '-q', '-m', 'lib')
  git(dir, '-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', upstream, 'sub')
  git(dir, 'commit', '-q', '-m', 'add sub')
  expectGate(preflight(dir), 2, 'PASS', 0)
  put(join(dir, 'sub'), { 'lib.md': 'library, edited locally and never pushed\n' })
  git(join(dir, 'sub'), 'commit', '-q', '-am', 'local only')
  git(dir, 'add', 'sub')
  const r = preflight(dir)
  expectGate(r, 2, 'FAIL', 1)
  assert.match(r.out, /sub: pointer [0-9a-f]{40} is on no remote-tracking branch/)
})

check('usage: --only with a gate number the hook does not have exits 2', () => {
  const r = preflight(repo(), ['--only', '7'])
  assert.equal(r.code, 2, r.out)
  assert.match(r.out, /no gate 7; the hook has gates 1 to 3/)
})

check('usage: --only runs just the chosen gates and the summary says so', () => {
  const r = preflight(repo(), ['--only', '1'])
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /3 gates derived, 1 chosen with --only/)
  assert.equal(statusOf(r.out, 3), null)
})

check('fail open: a hook that cannot be read prints DID NOT RUN and exits 0', () => {
  const dir = repo()
  const r = preflight(dir, ['--hook', join(dir, 'no-such-hook')])
  assert.equal(r.code, 0, r.out)
  assert.match(r.out, /preflight DID NOT RUN/)
})

// The fixture as git would run it: remote name and url as arguments, one ref line on stdin.
function pushHook(dir) {
  const sha = git(dir, 'rev-parse', 'HEAD').trim()
  return spawnSync('sh', ['.husky/pre-push', 'origin', 'file:///nowhere'], {
    cwd: dir, env: { ...GIT_ENV, PREFLIGHT_STUB: 'pass' }, encoding: 'utf8',
    input: `refs/heads/main ${sha} refs/heads/main ${'0'.repeat(40)}\n`,
  })
}

check('fixture as a real hook: a clean push passes all three gates', () => {
  const r = pushHook(repo())
  assert.equal(r.status, 0, `${r.stdout}${r.stderr}`)
  assert.match(r.stdout, /\[pre-push\] 3 gates; 0 could not look/)
})

check('fixture as a real hook: a committed dash is refused with its path and line', () => {
  const dir = repo()
  put(dir, { 'notes/n.md': `fine\nbad ${EM} here\n` })
  git(dir, 'add', '-A')
  git(dir, 'commit', '-q', '-m', 'dash')
  const r = pushHook(dir)
  assert.equal(r.status, 1, `${r.stdout}${r.stderr}`)
  assert.match(r.stdout, /notes\/n\.md:2:/)
})

let passed = 0
for (const { name, fn } of checks) {
  try {
    fn()
    passed += 1
    console.log(`ok   ${name}`)
  } catch (error) {
    console.log(`FAIL ${name}\n     ${String(error.message).split('\n').slice(0, 6).join('\n     ')}`)
  }
}
if (!KEEP) for (const dir of made) rmSync(dir, { recursive: true, force: true })
console.log(`${passed} of ${checks.length} checks behaved as planted`)
process.exit(passed === checks.length ? 0 : 1)
