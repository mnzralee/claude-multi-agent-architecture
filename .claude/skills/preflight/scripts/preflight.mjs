#!/usr/bin/env node
// preflight: run the pre-push gates that are FAST and CLUSTER-FREE against the
// current change, so an agent can see a red before it claims COMPLETE rather
// than after somebody else's push trips over it. Skill: .claude/skills/preflight.
//
// NOTHING HERE IS RETYPED FROM THE HOOK. Every gate, its number, its label, its
// command and its exit contract are DERIVED from the `echo "[pre-push] (N/M) ..."`
// markers in the pre-push hook (default .husky/pre-push, --hook to change it) at
// run time, so a gate added to the hook appears here without anybody editing this
// file. `--list` prints what was derived. The marker convention is documented in
// the skill, and tests/fixtures/pre-push.example is a working three-gate hook.
//
// WHAT IT RUNS AND WHAT IT DOES NOT, printed on every run:
//   cluster gates      NOT run. A gate is a cluster gate when its hook block is
//                      wrapped in run-cluster-guard.sh or counts itself in
//                      cluster_gates_skipped, or when its script (comments
//                      stripped) names kubectl, helm, crictl, psql, systemctl,
//                      journalctl or sudo. Conservative on purpose: a false
//                      "cluster" only skips a gate, a false "disk" would query
//                      a live environment from an agent's pre-completion check.
//   slow gates         killed at --timeout (default 30s) and reported EXCLUDED,
//                      which is neither a pass nor a failure. The whole run is
//                      also bounded by --deadline (default 55s), so it ends in
//                      under a minute whatever the host load. A gate over budget
//                      last run is excluded up front for 24 hours (timing memo,
//                      below); `--only N` or `--remeasure` runs it anyway.
//   built-in gates     a hook block with no script whose label names a dash
//                      sweep or submodule pointers is reimplemented here over
//                      the CURRENT CHANGE (the checkout plus every checked-out
//                      submodule), because the hook versions judge one committed
//                      object and would not see uncommitted work. The current
//                      change is the union of four views, and the dash gate
//                      reads the copy each view is about: the HEAD blob for a
//                      path in the unpushed commits (base..HEAD, what the push
//                      gate reads), the INDEX blob for a staged path (what the
//                      next commit ships), and the file on disk for an unstaged
//                      or untracked one. A finding names the copy that holds it.
//   push variables     PREFLIGHT JUDGES THE CURRENT CHANGE ON DISK; the hook
//                      judges the pushed commit. So when the hook runs a gate
//                      with "$PUSH_SHA" or "$PUSH_BASE" (`--ref=` and the like)
//                      and answers an exit status by running the same script
//                      again WITHOUT them (ref mode could not run, so the
//                      working tree is judged), preflight runs THAT working-tree
//                      form, and only it, and never the ref form. `--list` shows
//                      both. A gate with a push variable and no such fallback is
//                      run with HEAD for $PUSH_SHA and the upstream commit
//                      (empty when there is none) for $PUSH_BASE, what a push of
//                      HEAD would judge, so it sees COMMITTED state only. Any
//                      other variable the hook passes makes the gate COULD NOT
//                      MEASURE rather than run with a guessed value.
//   exit codes         an exit status the hook's own block counts in
//                      gates_skipped (`-eq 2` in the fixture) is COULD NOT
//                      MEASURE here. A status the block answers by running the
//                      gate's script AGAIN, when preflight is not already
//                      running that second form, is answered the same way:
//                      preflight runs the second command and reports its
//                      verdict. Every other non-zero status is FAIL, exactly as
//                      the hook blocks, including a working-tree form's exit 3.
//
// USAGE (from anywhere inside the checkout; P = .claude/skills/preflight/scripts)
//   node P/preflight.mjs                    every eligible gate
//   node P/preflight.mjs -- <path> ...      scope the dash and record gates to YOUR files
//   node P/preflight.mjs --paths-from F     same, NUL- or newline-delimited
//   node P/preflight.mjs --only 1,3         only these gate numbers
//   node P/preflight.mjs --timeout 120      raise the per-gate budget
//   node P/preflight.mjs --deadline 55      whole-run budget (default 55s, or --timeout plus 5)
//   node P/preflight.mjs --remeasure        ignore the timing memo, time every gate again
//   node P/preflight.mjs --jobs 4           concurrent gates (default 4)
//   node P/preflight.mjs --list             print the derived table, run nothing
//   node P/preflight.mjs --root DIR         operate on another checkout
//   node P/preflight.mjs --hook FILE        derive the gates from FILE instead of
//                                           <root>/.husky/pre-push (a proposed hook)
// Self-test: node P/tests/preflight.test.mjs
//
// EXIT 1 when any gate FAILS. 0 otherwise, INCLUDING runs where gates were
// skipped, excluded or could not measure; the summary says so and never calls
// such a run clean. 2 on a usage error, including an --only number the hook
// does not have and a --paths-from file that cannot be read. 0 with a WARNING
// on preflight's OWN internal error, because a broken helper must never wedge
// anybody's work.
//
// SHARED CHECKOUT. The script gates read the whole working tree, which may carry
// other sessions' work. A FAIL is not proof the defect is yours: read the named
// path before fixing anything, and never fix another session's file.

import { execFileSync, spawn } from 'node:child_process'
import { existsSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'

const MARKER = /^echo "\[pre-push\] \((\d+)\/\d+\) (.+?)(?:\.\.\.)?"\s*$/
const INVOKE = /(?:\(\s*cd\s+([^\s&()]+)\s*&&\s*)?\b(node|bash)\s+([^\s;|&()<>]+\.(?:mjs|cjs|js|sh))(?=[\s;|&()<>]|$)/
const SKIP_BRANCH = /-eq\s+(\d+)\s*\]\s*;?\s*then\b([\s\S]*?)(?:\belif\b|\belse\b|\bfi\b)/g
const VAR_REF = /\$\{(\w+)(?::-([^}]*))?\}|\$(\w+)/g
// [CUSTOMIZE: the variable names your pre-push hook passes a gate for the pushed
// commit and for what the remote already has.]
const PUSH_SHA_VAR = 'PUSH_SHA'
const PUSH_BASE_VAR = 'PUSH_BASE'
const PUSH_VAR = new RegExp(`\\$\\{?(?:${PUSH_SHA_VAR}|${PUSH_BASE_VAR})\\b`)
// [CUSTOMIZE: the hook path, relative to the checkout root.]
const DEFAULT_HOOK = join('.husky', 'pre-push')
const CLUSTER_WORD = /\b(kubectl|helm|crictl|psql|systemctl|journalctl)\b|["'`]sudo\b|\bsudo\s+-?\w/
// A gate whose script matches RECORD_GATE is handed the named work records when
// paths are named after --, so it judges YOUR records, not every record.
// [CUSTOMIZE: your record-checking script and where work records live; the
// defaults follow .claude/rules/work-records.md.]
const RECORD_GATE = /(^|\/)check-record-hashes\.(mjs|js|sh)$/
const RECORD_PATH = /^docs\/workrecords\/[^/]+\/[^/]+\.md$/
const EM = Buffer.from([0xe2, 0x80, 0x94])
const EN = Buffer.from([0xe2, 0x80, 0x93])
const COPY_NAME = { head: 'in HEAD, committed and not pushed', index: 'in the index, staged', disk: 'in the working tree' }
const TAIL_LINES = 30
const USAGE = 'usage: preflight.mjs [--list] [--remeasure] [--only N,N] [--timeout S] [--deadline S] [--jobs N] [--root DIR] [--hook FILE] [--paths-from F] [-- path ...]'

class UsageError extends Error {}

// ---------------------------------------------------------------- arguments

function takeValue(argv, i, flag) {
  const a = argv[i]
  if (a.startsWith(`${flag}=`)) return [a.slice(flag.length + 1), i]
  if (i + 1 >= argv.length) throw new UsageError(`${flag} needs a value`)
  return [argv[i + 1], i + 1]
}

function positiveInt(text, flag) {
  const n = Number(text)
  if (!Number.isInteger(n) || n < 1) throw new UsageError(`${flag} must be a positive integer, got "${text}"`)
  return n
}

// A path list nobody could read is a mistyped argument, not preflight breaking,
// so it is a usage error (exit 2) rather than the fail-open internal error.
function readPathList(file) {
  try { return readFileSync(file, 'utf8').split(/[\0\n]/).filter(Boolean) } catch (err) {
    throw new UsageError(`--paths-from: cannot read ${file} (${err instanceof Error ? err.message : String(err)})`)
  }
}

function parseArgs(argv) {
  const o = { list: false, remeasure: false, only: null, timeout: 30, deadline: null, jobs: null, root: null, hook: null, paths: null }
  const flags = {
    '--only': (v) => { o.only = new Set(v.split(',').map((x) => positiveInt(x.trim(), '--only'))) },
    '--timeout': (v) => { o.timeout = positiveInt(v, '--timeout') },
    '--deadline': (v) => { o.deadline = positiveInt(v, '--deadline') },
    '--jobs': (v) => { o.jobs = positiveInt(v, '--jobs') },
    '--root': (v) => { o.root = resolve(v) },
    '--hook': (v) => { o.hook = resolve(v) },
    '--paths-from': (v) => { o.paths = (o.paths ?? []).concat(readPathList(v)) },
  }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--') { o.paths = (o.paths ?? []).concat(argv.slice(i + 1)); break }
    if (a === '--list') { o.list = true; continue }
    if (a === '--remeasure') { o.remeasure = true; continue }
    const name = Object.keys(flags).find((f) => a === f || a.startsWith(`${f}=`))
    if (!name) throw new UsageError(`unknown argument: ${a}`)
    const [value, next] = takeValue(argv, i, name)
    flags[name](value)
    i = next
  }
  return o
}

// ---------------------------------------------------------------- git helpers

function git(cwd, args) {
  return execFileSync('git', ['-C', cwd, ...args], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 << 20 })
}

function nulList(buf) {
  return buf.toString('utf8').split('\0').filter(Boolean)
}

function tryGit(cwd, args) {
  try { return git(cwd, args).toString('utf8').trim() } catch { return '' }
}

// The checkout preflight judges: the superproject when run from inside a
// submodule, else the work tree of the current directory. The script itself may
// live anywhere (a plugin cache, a skills folder), so its own path is not used.
function defaultRoot() {
  const cwd = process.cwd()
  return tryGit(cwd, ['rev-parse', '--show-superproject-working-tree']) || tryGit(cwd, ['rev-parse', '--show-toplevel']) || cwd
}

// ---------------------------------------------------------------- deriving gates

function splitBlocks(lines) {
  const gates = []
  for (const [i, line] of lines.entries()) {
    if (/^gate_total=/.test(line) && gates.length) { gates.at(-1).end = i; break }
    const m = MARKER.exec(line)
    if (!m) continue
    if (gates.length) gates.at(-1).end = i
    gates.push({ n: Number(m[1]), label: m[2], start: i, end: lines.length })
  }
  return gates.map((g) => ({ ...g, body: lines.slice(g.start + 1, g.end) }))
}

function codeOnly(body) {
  return body.filter((l) => !/^\s*#/.test(l)).join('\n').replace(/\\\n\s*/g, ' ')
}

function scriptClusterWord(file) {
  const lines = readFileSync(file, 'utf8').split('\n')
  for (const [i, l] of lines.entries()) {
    if (/^\s*(\/\/|\*|\/\*|#)/.test(l)) continue
    const m = CLUSTER_WORD.exec(l)
    if (m) return `script names "${m[0].trim()}" at line ${i + 1}`
  }
  return null
}

function classify(g, code, root) {
  if (code.includes('run-cluster-guard.sh')) return 'hook wraps it in run-cluster-guard.sh'
  if (/cluster_gates_skipped=\$\(\(/.test(code)) return 'hook counts it in cluster_gates_skipped'
  const file = join(root, g.cwd ?? '', g.script)
  return existsSync(file) ? scriptClusterWord(file) : null
}

function builtinFor(label) {
  if (/dash/i.test(label)) return 'dashes'
  if (/submodule pointer/i.test(label)) return 'pointers'
  return null
}

// The exit statuses the hook's block counts as a gate that DID NOT RUN: a branch
// `-eq N ]; then ... gates_skipped=` (or cluster_gates_skipped). Every other
// non-zero status falls to the hook's `exit 1`, so it is a FAIL here too.
function skipCodes(code) {
  const out = new Set()
  for (const m of code.matchAll(SKIP_BRANCH)) if (/gates_skipped=/.test(m[2])) out.add(Number(m[1]))
  return out
}

// A branch `-eq N ]; then` that runs the gate's OWN script again is the hook's
// fallback for status N (a ref mode that could not run, so the tree is judged
// instead), and the second run's verdict is the gate's verdict. Map N -> words.
function fallbacks(code, script) {
  const out = new Map()
  for (const m of code.matchAll(SKIP_BRANCH)) {
    const inv = INVOKE.exec(m[2])
    if (inv && inv[3] === script) out.set(Number(m[1]), shellWords(m[2].slice(inv.index + inv[0].length)))
  }
  return out
}

// The words after the script, split and unquoted the way sh would, up to the
// first operator or redirection. `$VAR` is kept for expandWords. `quoted`
// records whether an empty word must survive as an empty argument ("").
function shellWords(text) {
  const words = []
  let i = 0
  for (;;) {
    while (text[i] === ' ' || text[i] === '\t') i++
    if (i >= text.length || /[;|&)<>\n#]/.test(text[i])) return words
    let w = ''
    let quoted = false
    while (i < text.length && !/[\s;|&)<>]/.test(text[i])) {
      const q = text[i]
      const end = q === '"' || q === "'" ? text.indexOf(q, i + 1) : -1
      if (end === -1) { w += q; i++; continue }
      w += text.slice(i + 1, end)
      quoted = true
      i = end + 1
    }
    if (!quoted && /^\d+$/.test(w) && /[<>]/.test(text[i] ?? '')) return words
    words.push({ w, quoted })
  }
}

function hookPath(root, hook) {
  return hook ?? join(root, DEFAULT_HOOK)
}

// The working-tree form preflight runs INSTEAD of a ref form: the first fallback
// that re-runs the gate's script with no push variable, when the hook's own
// command carries one. null when the hook's command already judges the tree.
function treeForm(hookWords, fallback) {
  const pushed = (words) => words.some(({ w }) => PUSH_VAR.test(w))
  if (!pushed(hookWords)) return null
  const hit = [...fallback].find(([, words]) => !pushed(words))
  return hit ? { exit: hit[0], words: hit[1] } : null
}

function deriveGates(root, hook) {
  const lines = readFileSync(hookPath(root, hook), 'utf8').split('\n')
  return splitBlocks(lines).map((b) => {
    const code = codeOnly(b.body)
    const m = INVOKE.exec(code)
    const g = { n: b.n, label: b.label, skip: skipCodes(code), code }
    if (!m) return { ...g, kind: builtinFor(b.label) ? 'builtin' : 'inline', builtin: builtinFor(b.label) }
    const hookWords = shellWords(code.slice(m.index + m[0].length))
    const fallback = fallbacks(code, m[3])
    const tree = treeForm(hookWords, fallback)
    const words = tree ? tree.words : hookWords
    Object.assign(g, { cwd: m[1] ?? null, interp: m[2], script: m[3], words, args: words.map((x) => x.w), hookWords, treeExit: tree?.exit ?? null, fallback: tree ? new Map() : fallback })
    const reason = classify(g, code, root)
    return { ...g, kind: reason ? 'cluster' : 'script', reason }
  })
}

// ---------------------------------------------------------------- push variables
//
// A hook may pass some gates the commit being pushed and what the remote already
// has. A preflight run has no push, so it answers for a push of HEAD: HEAD, and
// the upstream commit (empty when there is none).

function pushVars(root) {
  const head = tryGit(root, ['rev-parse', '-q', '--verify', 'HEAD^{commit}'])
  const base = tryGit(root, ['rev-parse', '-q', '--verify', '@{u}^{commit}'])
  return { [PUSH_SHA_VAR]: head, [PUSH_BASE_VAR]: base }
}

function expandWords(words, vars) {
  const missing = new Set()
  const argv = []
  for (const { w, quoted } of words) {
    const out = w.replace(VAR_REF, (_, braced, dflt, bare) => {
      const name = braced ?? bare
      if (Object.hasOwn(vars, name)) return vars[name] || (dflt ?? '')
      missing.add(`$${name}`)
      return ''
    })
    if (out !== '' || quoted) argv.push(out)
  }
  return { argv, missing: [...missing] }
}

// ---------------------------------------------------------------- the current change

// What the remote already has: the upstream, else the merge base with the
// remote's default branch, else nothing (HEAD, so no unpushed commits).
function deltaBase(repo) {
  return tryGit(repo, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']) ||
    tryGit(repo, ['merge-base', 'HEAD', 'origin/HEAD']) || 'HEAD'
}

// The three copies a changed path can have, and which paths each view lists:
// head = the unpushed commits (base..HEAD), index = staged (index against HEAD),
// disk = unstaged plus untracked. Their union is the current change; a path in
// none of base..HEAD, the index diff and the working-tree diff is identical in
// all three places to what the remote has.
function repoViews(repo) {
  const base = deltaBase(repo)
  const diff = (args) => new Set(nulList(git(repo, ['diff', '-z', '--name-only', '--diff-filter=d', '--ignore-submodules=all', ...args])))
  const untracked = nulList(git(repo, ['ls-files', '-z', '--others', '--exclude-standard']))
  return {
    head: base === 'HEAD' ? new Set() : diff([base, 'HEAD']),
    index: diff(['--cached']),
    disk: new Set([...diff([]), ...untracked]),
  }
}

function repoChanges(repo) {
  const v = repoViews(repo)
  const all = new Set([...v.head, ...v.index, ...v.disk])
  return [...all].map((rel) => ({ rel, copies: ['head', 'index', 'disk'].filter((c) => v[c].has(rel)) }))
}

function gitlinks(root) {
  return nulList(git(root, ['ls-files', '-s', '-z']))
    .filter((l) => l.startsWith('160000 '))
    .map((l) => ({ path: l.slice(l.indexOf('\t') + 1), sha: l.split(' ')[1] }))
}

// One unreadable submodule must not blind the whole run, so it is named and
// skipped; the checkout itself failing is an internal error (fail open).
function currentChange(root) {
  const out = repoChanges(root).map((p) => ({ repo: '', ...p }))
  for (const { path } of gitlinks(root)) {
    const dir = join(root, path)
    if (!existsSync(join(dir, '.git'))) continue
    try {
      for (const p of repoChanges(dir)) out.push({ repo: path, ...p })
    } catch (err) {
      process.stdout.write(`[preflight] WARNING: could not read the current change in ${path} (${err instanceof Error ? err.message.split('\n')[0] : String(err)}); its files are not in scope\n`)
    }
  }
  return out
}

// A named path is always read on disk, and ALSO as its index or HEAD blob when
// it is staged or in an unpushed commit, so naming a file cannot hide a dash
// that only the staged or committed copy carries.
function explicitScope(root, paths) {
  const subs = gitlinks(root).map((s) => s.path).sort((a, b) => b.length - a.length)
  const views = new Map()
  const viewsOf = (repo) => {
    if (!views.has(repo)) {
      try { views.set(repo, repoViews(join(root, repo))) } catch { views.set(repo, null) }
    }
    return views.get(repo)
  }
  const realRoot = realish(root)
  return paths.map((p) => {
    const full = relative(realRoot, realish(isAbsolute(p) ? p : resolve(process.cwd(), p)))
    const repo = subs.find((s) => full === s || full.startsWith(`${s}/`)) ?? ''
    const rel = repo ? full.slice(repo.length + 1) : full
    const v = rel.startsWith('..') ? null : viewsOf(repo)
    return { repo, rel, copies: ['disk', ...(v ? ['head', 'index'].filter((c) => v[c].has(rel)) : [])] }
  })
}

// The real path, symlinks resolved, so a root given through a symlink (macOS
// /var is /private/var, and process.cwd() returns the real one) and a path named
// from the real directory compare as the same tree. A path that does not exist
// (a deleted file, a typo) keeps its own name under its nearest real parent.
function realish(p) {
  try { return realpathSync(p) } catch {
    const up = dirname(p)
    return up === p ? p : join(realish(up), basename(p))
  }
}

function isFile(p) {
  try { return statSync(p).isFile() } catch { return false }
}

// ---------------------------------------------------------------- built-in gates: dashes and pointers

function dashFilter(gate) {
  const m = /grep -zE '([^']+)'/.exec(gate.code)
  return m ? new RegExp(m[1]) : null
}

function lineOf(buf, idx) {
  let n = 1
  for (let i = 0; i < idx; i++) if (buf[i] === 0x0a) n++
  return n
}

function dashHits(buf) {
  const hits = []
  for (const needle of [EM, EN]) {
    let at = buf.indexOf(needle)
    while (at !== -1 && hits.length < 5) { hits.push(lineOf(buf, at)); at = buf.indexOf(needle, at + 1) }
  }
  return hits.sort((a, b) => a - b)
}

// One copy of a path as bytes, or null when that copy does not exist (a path
// deleted on disk, a blob git cannot produce). `:path` is the index blob.
function readCopy(root, s, copy) {
  if (copy === 'disk') {
    const abs = join(root, s.repo, s.rel)
    return isFile(abs) ? readFileSync(abs) : null
  }
  try { return git(join(root, s.repo), ['cat-file', 'blob', `${copy === 'head' ? 'HEAD' : ''}:${s.rel}`]) } catch { return null }
}

function runDashes(gate, ctx) {
  const ext = dashFilter(gate)
  if (!ext) return { status: 'COULD NOT MEASURE', detail: ['could not derive the path filter from the hook block'] }
  const inScope = ctx.scope.filter((s) => !s.rel.startsWith('node_modules/') && ext.test(s.rel))
  const bad = []
  let examined = 0
  let copies = 0
  for (const s of inScope) {
    const read = s.copies.map((c) => [c, readCopy(ctx.root, s, c)]).filter(([, buf]) => buf)
    if (read.length) examined++
    copies += read.length
    for (const [copy, buf] of read) {
      const hits = dashHits(buf)
      if (hits.length) bad.push(`${join(s.repo, s.rel)}: line(s) ${hits.join(', ')} (${COPY_NAME[copy]})`)
    }
  }
  const note = `${examined} of ${ctx.scope.length} in-scope path(s) examined, ${copies} copy(ies) read (filter ${ext.source})`
  return bad.length ? { status: 'FAIL', detail: [note, ...bad] } : { status: 'PASS', detail: [note] }
}

function runPointers(_gate, ctx) {
  const bad = []
  let checked = 0
  for (const { path, sha } of gitlinks(ctx.root)) {
    const dir = join(ctx.root, path)
    if (!existsSync(join(dir, '.git'))) continue
    checked++
    if (!tryGit(dir, ['rev-parse', '-q', '--verify', `${sha}^{commit}`])) { bad.push(`${path}: recorded pointer ${sha} does not exist even locally`); continue }
    if (!tryGit(dir, ['branch', '-r', '--contains', sha])) bad.push(`${path}: pointer ${sha} is on no remote-tracking branch (push the submodule first; if a peer pushed it, git -C ${path} fetch and re-run)`)
  }
  const note = `${checked} checked-out submodule pointer(s) in the index checked against remote-tracking refs, no fetch`
  return bad.length ? { status: 'FAIL', detail: [note, ...bad] } : { status: 'PASS', detail: [note] }
}

// ---------------------------------------------------------------- script gates

function scopedArgs(gate, ctx) {
  if (!RECORD_GATE.test(gate.script) || !ctx.explicit) return []
  return ctx.scope.filter((s) => !s.repo && RECORD_PATH.test(s.rel) && isFile(join(ctx.root, s.rel))).map((s) => s.rel)
}

function verdict(gate, code, timedOut) {
  if (timedOut) return 'EXCLUDED'
  if (code === 0) return 'PASS'
  return gate.skip.has(code) ? 'COULD NOT MEASURE' : 'FAIL'
}

function preconditions(gate, ctx, missing) {
  const cwd = join(ctx.root, gate.cwd ?? '')
  if (!existsSync(cwd)) return { status: 'NOT APPLICABLE', detail: [`${gate.cwd} is not checked out`], measured: false }
  if (!existsSync(join(cwd, gate.script))) return { status: 'FAIL', detail: [`instrument missing: ${join(gate.cwd ?? '', gate.script)} (absence is not a pass)`], measured: false }
  if (missing.length) return { status: 'COULD NOT MEASURE', detail: [`the hook passes ${missing.join(', ')}, which preflight cannot supply; the gate runs at push only`], measured: false }
  if (ctx.deadlineAt - Date.now() < 1000) return { status: 'EXCLUDED', detail: [`not started: the run's ${ctx.deadline}s deadline had passed`], measured: false }
  return null
}

// One run of the gate's script. The budget is the smaller of the per-gate
// --timeout and what is left of the run's --deadline, and `byDeadline` records
// that the deadline, not the gate's own budget, cut it short.
function spawnGate(gate, ctx, argv) {
  const budgetMs = Math.min(ctx.timeout * 1000, ctx.deadlineAt - Date.now())
  const byDeadline = budgetMs < ctx.timeout * 1000
  return new Promise((done) => {
    const child = spawn(gate.interp, [gate.script, ...argv], { cwd: join(ctx.root, gate.cwd ?? ''), env: ctx.env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] })
    const chunks = []
    let timedOut = false
    const keep = (c) => { chunks.push(c); if (chunks.length > 400) chunks.splice(0, 100) }
    child.stdout.on('data', keep)
    child.stderr.on('data', keep)
    const timer = setTimeout(() => { timedOut = true; try { process.kill(-child.pid, 'SIGKILL') } catch { child.kill('SIGKILL') } }, budgetMs)
    child.on('error', (err) => { clearTimeout(timer); done({ error: err.message }) })
    child.on('close', (code) => {
      clearTimeout(timer)
      done({ code, timedOut, byDeadline, tail: Buffer.concat(chunks).toString('utf8').trimEnd().split('\n').slice(-TAIL_LINES) })
    })
  })
}

// A gate cut short by the DEADLINE did not get its budget, so it is reported as
// such and kept out of the timing memo.
function report(gate, ctx, run, extra, notice) {
  if (run.error) return { status: 'COULD NOT MEASURE', detail: [`could not start: ${run.error}`], notice }
  const status = verdict(gate, run.code, run.timedOut)
  if (status !== 'EXCLUDED') return { status, detail: run.tail, extra, notice }
  if (run.byDeadline) return { status, detail: [`killed at the run's ${ctx.deadline}s deadline, before its own ${ctx.timeout}s budget ran out`], measured: false, notice }
  return { status, detail: [`over the ${ctx.timeout}s budget, killed; raise --timeout to run it`], notice }
}

// Says which object a working-tree form judged, beside the verdict, because the
// hook judges a different one for the same gate.
function treeNotice(gate) {
  if (!Number.isInteger(gate.treeExit)) return null
  return [`judged the working tree: the hook runs \`${[gate.script, ...gate.hookWords.map((x) => x.w)].join(' ')}\` over what is pushed and, on exit ${gate.treeExit}, this form; preflight runs only this form`]
}

// When the first run exits with a status the hook answers by running the gate
// again (its fallback), preflight runs the same second command and reports THAT
// verdict, because it is the one that decides the push.
async function runScript(gate, ctx) {
  const { argv, missing } = expandWords(gate.words, ctx.vars)
  const early = preconditions(gate, ctx, missing)
  if (early) return early
  const extra = scopedArgs(gate, ctx)
  const first = await spawnGate(gate, ctx, [...argv, ...extra])
  const words = !first.error && !first.timedOut ? gate.fallback.get(first.code) : undefined
  if (!words) return report(gate, ctx, first, extra, treeNotice(gate))
  const second = expandWords(words, ctx.vars)
  if (second.missing.length) return { status: 'COULD NOT MEASURE', detail: [`exit ${first.code}: the hook's fallback passes ${second.missing.join(', ')}, which preflight cannot supply`] }
  const notice = [`exit ${first.code} from \`${[gate.script, ...argv].join(' ')}\`: the hook then runs \`${[gate.script, ...second.argv].join(' ')}\` and its verdict decides, so preflight did the same:`, ...first.tail.slice(-3)]
  return report(gate, ctx, await spawnGate(gate, ctx, [...second.argv, ...extra]), extra, notice)
}

// ---------------------------------------------------------------- timing memo
//
// The 30-second budget is judged per gate on every run, and a killed gate is
// EXCLUDED. Measured 2026-09-23 on one shared host: one reachability gate took
// 46.8s alone, and under four-way parallel load three more gates crossed 30s, so
// the run spent its first half waiting for four gates that were then killed. The
// memo records each gate's last wall time so the next run (a) excludes up front,
// for 24 hours, a gate that was over budget last time, and (b) starts the slowest
// survivors first. It is an ORDERING and EXCLUSION hint, never a verdict: nothing
// is ever passed from it. It lives in the git dir, so it is never committed.

const MEMO_NAME = 'preflight-timings.json'
const MEMO_TTL_MS = 24 * 3600 * 1000

function gateKey(g) {
  return [`${g.cwd ?? '.'}|${g.script}`, ...g.args].join(' ')
}

function memoPath(root) {
  const dir = tryGit(root, ['rev-parse', '--absolute-git-dir'])
  return dir ? join(dir, MEMO_NAME) : null
}

function readMemo(path) {
  // An unreadable memo only costs one slower run, so it is reported, not fatal.
  try { return path && existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {} } catch (err) {
    process.stderr.write(`[preflight] note: timing memo unreadable (${err instanceof Error ? err.message : String(err)}), measuring every gate\n`)
    return {}
  }
}

function writeMemo(path, memo, results) {
  if (!path || !results.some((r) => r.gate.kind === 'script' && r.measured)) return
  for (const r of results) {
    if (r.gate.kind === 'script' && r.measured) memo[gateKey(r.gate)] = { secs: r.secs, at: Date.now(), killed: r.status === 'EXCLUDED' }
  }
  try {
    const tmp = `${path}.${process.pid}.tmp`
    writeFileSync(tmp, `${JSON.stringify(memo, null, 1)}\n`)
    renameSync(tmp, path)
  } catch (err) {
    process.stderr.write(`[preflight] note: could not save the timing memo (${err instanceof Error ? err.message : String(err)})\n`)
  }
}

function memoExclusion(g, ctx) {
  if (g.kind !== 'script' || ctx.remeasure || ctx.named.has(g.n)) return null
  const m = ctx.memo[gateKey(g)]
  if (!m) return null
  if (Date.now() - m.at > MEMO_TTL_MS || m.secs <= ctx.timeout) return null
  const when = new Date(m.at).toISOString().slice(0, 16).replace('T', ' ')
  const took = m.killed ? `killed at ${m.secs.toFixed(1)}s` : `took ${m.secs.toFixed(1)}s`
  const raise = m.killed ? ctx.timeout * 4 : Math.ceil(m.secs) + 15
  return { status: 'EXCLUDED', fromMemo: true, detail: [`last run ${when} UTC ${took}, over the ${ctx.timeout}s budget; run it with --only ${g.n} --timeout ${raise}, or --remeasure`] }
}

function expectedSecs(g, memo) {
  if (g.kind !== 'script') return 0
  return memo[gateKey(g)]?.secs ?? (g.args.includes('--baseline') ? 20 : 5)
}

// ---------------------------------------------------------------- concurrency
//
// A fixed default of four gates at once, never more than --jobs. Several agents
// finishing at once and each starting four CPU-bound gates is how a shared host
// gets oversubscribed, so lower it with --jobs on a busy machine
// (.claude/skills/deliver/references/dispatch.md, "Fan-out budget").

const DEFAULT_JOBS = 4

// Slowest first finishes soonest when the lanes can absorb the work. When they
// cannot (one lane on a busy host), slowest first spends the whole deadline on
// two slow gates and starves every cheap one, which measured 2026-09-23 left six
// sub-second gates unrun. So: shortest first when the
// expected work will not fit before the deadline, which runs the most gates.
function runOrder(gates, ctx, jobs) {
  const cost = (g) => (memoExclusion(g, ctx) ? 0 : expectedSecs(g, ctx.memo))
  const total = gates.reduce((sum, g) => sum + cost(g), 0)
  const dir = total / jobs <= ctx.deadline * 0.8 ? -1 : 1
  return [...gates].sort((a, b) => dir * (cost(a) - cost(b)) || a.n - b.n)
}

// ---------------------------------------------------------------- orchestration

async function pool(items, n, fn) {
  const out = new Array(items.length)
  let next = 0
  const lane = async () => { while (next < items.length) { const k = next++; out[k] = await fn(items[k]) } }
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, lane))
  return out
}

async function dispatch(gate, ctx) {
  const skip = memoExclusion(gate, ctx)
  if (skip) return skip
  if (gate.kind === 'cluster') return { status: 'SKIPPED', detail: [`cluster gate: ${gate.reason}`] }
  if (gate.kind === 'inline') return { status: 'NOT RUN', detail: ['inline shell in the hook with no preflight equivalent'] }
  if (gate.kind === 'builtin') return gate.builtin === 'dashes' ? runDashes(gate, ctx) : runPointers(gate, ctx)
  return { measured: true, ...(await runScript(gate, ctx)) }
}

// One gate's preflight bug must not discard every other gate's verdict, so an
// internal error is reported against that gate as COULD NOT MEASURE, never PASS.
async function runOne(gate, ctx) {
  const t0 = Date.now()
  let r
  try { r = await dispatch(gate, ctx) } catch (err) {
    r = { status: 'COULD NOT MEASURE', detail: [`preflight internal error on this gate: ${err instanceof Error ? err.message : String(err)}`] }
  }
  return { gate, ...r, secs: r.fromMemo ? 0 : (Date.now() - t0) / 1000 }
}

function shellQuote(a) {
  return /^[\w./:=@,+-]+$/.test(a) ? a : `'${a.replaceAll("'", "'\\''")}'`
}

// The command preflight RUNS, push variables substituted, and beneath it what
// the hook passes when the two differ, so --list shows both objects.
function describe(g, vars) {
  if (g.kind !== 'script' && g.kind !== 'cluster') return g.kind === 'builtin' ? `built in: ${g.builtin} over the current change` : 'inline shell'
  const { argv, missing } = expandWords(g.words, vars)
  const run = `${g.cwd ? `(cd ${g.cwd} && ` : ''}${g.interp} ${[g.script, ...argv].map(shellQuote).join(' ')}${g.cwd ? ')' : ''}`
  if (Number.isInteger(g.treeExit)) return `${run}\n    hook passes: ${g.hookWords.map((x) => x.w).join(' ')} (it judges what is pushed), and on exit ${g.treeExit} runs the form above over the working tree; preflight runs only the form above`
  if (!g.args.some((a) => a.includes('$'))) return run
  const note = missing.length ? `cannot supply ${missing.join(', ')}` : `push variables: HEAD for $${PUSH_SHA_VAR}, the upstream for $${PUSH_BASE_VAR}`
  const again = [...g.fallback].map(([n, w]) => `\n    on exit ${n} the hook runs it again: ${[g.script, ...w.map((x) => x.w)].join(' ')}`).join('')
  return `${run}\n    hook passes: ${g.args.join(' ')} (${note})${again}`
}

function printList(gates, vars) {
  for (const g of gates) process.stdout.write(`gate ${String(g.n).padStart(2)}  ${g.kind.padEnd(8)} ${g.label}\n    ${describe(g, vars)}${g.reason ? `\n    ${g.reason}` : ''}\n`)
}

function printResult(r) {
  const head = `gate ${String(r.gate.n).padStart(2)}  ${r.status.padEnd(17)} ${r.secs.toFixed(1).padStart(5)}s  ${r.gate.label}`
  process.stdout.write(`${head}\n`)
  if (r.notice) for (const l of r.notice) process.stdout.write(`      ${l}\n`)
  const show = r.status !== 'PASS' || r.gate.kind === 'builtin'
  if (show) for (const l of r.detail) process.stdout.write(`      ${l}\n`)
  if (r.extra?.length) process.stdout.write(`      scoped to: ${r.extra.join(', ')}\n`)
}

function summarize(results, secs, derived) {
  const count = (s) => results.filter((r) => r.status === s).length
  const failed = count('FAIL')
  const chosen = results.length === derived ? `all ${derived} chosen` : `${results.length} chosen with --only`
  process.stdout.write(`\n[preflight] ${derived} gates derived, ${chosen}; ${count('PASS') + failed} ran (${count('PASS')} PASS, ${failed} FAIL); ` +
    `${count('SKIPPED')} cluster gates skipped; ${count('EXCLUDED')} excluded over budget; ${count('COULD NOT MEASURE')} could not measure; ` +
    `${count('NOT RUN') + count('NOT APPLICABLE')} not run or not applicable. ${secs.toFixed(1)}s\n`)
  if (failed) {
    process.stdout.write('[preflight] FAIL. Before fixing, confirm the finding is in YOUR change; on a shared checkout it may be another session\'s work.\n')
    return 1
  }
  process.stdout.write('[preflight] no gate failed. This is NOT the full pre-push gate: every gate not marked PASS above did not run.\n')
  return 0
}

function scopeLine(root, scope, explicit) {
  const what = explicit ? 'named on the command line' : 'working tree, index, unpushed commits and untracked files, the checkout plus its submodules; may include other sessions\' work'
  let out = `[preflight] root ${root}; ${scope.length} path(s) in the current change (${what})\n`
  if (!explicit) return out
  // A named path that is not there must not turn into a quiet PASS over nothing.
  const outside = scope.filter((s) => s.rel.startsWith('..'))
  const absent = scope.filter((s) => !s.rel.startsWith('..') && !existsSync(join(root, s.repo, s.rel)))
  if (outside.length) out += `[preflight] WARNING: ${outside.length} named path(s) are outside ${root} and are ignored (relative paths resolve from the current directory): ${outside.map((s) => s.rel).join(', ')}\n`
  if (absent.length) out += `[preflight] note: ${absent.length} named path(s) are not on disk (deleted, or a typo): ${absent.map((s) => join(s.repo, s.rel)).join(', ')}\n`
  return out
}

// A gate number the hook does not have would otherwise select nothing and end
// in "no gate failed", a pass over nothing, so it is refused as a usage error.
function chooseGates(gates, only) {
  if (!only) return gates
  const unknown = [...only].filter((n) => !gates.some((g) => g.n === n))
  if (unknown.length) throw new UsageError(`--only: no gate ${unknown.join(', ')}; the hook has gates ${gates[0].n} to ${gates.at(-1).n} (see --list)`)
  return gates.filter((g) => only.has(g.n))
}

// A hook that names its push variables exports them to every gate, so the
// children see them here too, and only then. PREFLIGHT_ROOT tells a gate script
// which checkout is being judged when --root points elsewhere.
function gateEnv(opts, root, hookText, vars) {
  const env = opts.root ? { ...process.env, PREFLIGHT_ROOT: root } : { ...process.env }
  return hookText.includes(PUSH_SHA_VAR) ? { ...env, ...vars } : env
}

async function main(argv) {
  const opts = parseArgs(argv)
  const root = opts.root ?? defaultRoot()
  const gates = deriveGates(root, opts.hook)
  if (gates.length === 0) throw new Error(`no gate markers found in ${hookPath(root, opts.hook)}`)
  const vars = pushVars(root)
  if (opts.list) { printList(gates, vars); return 0 }
  const chosen = chooseGates(gates, opts.only)
  const explicit = opts.paths !== null
  const scope = explicit ? explicitScope(root, opts.paths) : currentChange(root)
  process.stdout.write(scopeLine(root, scope, explicit))
  const mpath = memoPath(root)
  const memo = readMemo(mpath)
  const env = gateEnv(opts, root, readFileSync(hookPath(root, opts.hook), 'utf8'), vars)
  const deadline = opts.deadline ?? Math.max(55, opts.timeout + 5)
  const ctx = { root, scope, explicit, env, vars, memo, timeout: opts.timeout, deadline, remeasure: opts.remeasure, named: opts.only ?? new Set() }
  const jobs = opts.jobs ?? DEFAULT_JOBS
  const order = runOrder(chosen, ctx, jobs)
  const t0 = Date.now()
  ctx.deadlineAt = t0 + deadline * 1000
  const results = (await pool(order, jobs, (g) => runOne(g, ctx))).sort((a, b) => a.gate.n - b.gate.n)
  results.forEach(printResult)
  writeMemo(mpath, memo, results)
  return summarize(results, (Date.now() - t0) / 1000, gates.length)
}

main(process.argv.slice(2)).then((code) => { process.exitCode = code }, (err) => {
  if (err instanceof UsageError) { process.stderr.write(`[preflight] ${err.message}\n${USAGE}\n`); process.exitCode = 2; return }
  const message = err instanceof Error ? err.message : String(err)
  process.stderr.write(`[preflight] WARNING: internal error, preflight DID NOT RUN, failing open (exit 0): ${message}\n`)
  process.exitCode = 0
})
