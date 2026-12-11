export const meta = {
  name: 'retire-audit',
  description: 'Scoped retire audit: judge the candidates a deterministic scan left over (audit, adversary, optional lens review of hotspot files, optional removal plan); every agent has a fixed model, siblings share one cached prompt prefix, and nothing outside the named scope is read',
  phases: [{ title: 'Audit' }, { title: 'Attack' }, { title: 'Lens' }, { title: 'Plan' }],
}

// Input is the output of .claude/skills/retire-audit/scripts/retire-scan.mjs (skill retire-audit): the scan is free, this
// is where tokens are spent, and only on candidates the committed ledger could not settle. Read-only: no agent here edits a
// file; removal is a later, separate, gated step. The blind-spot ids below are mirrored in
// .claude/skills/retire-audit/references/evidence-ladder.md and __tests__/retire-audit.test.mjs fails when the two differ
// (one source of knowledge, a test where it must be repeated).
// Runs under a Workflow tool that provides agent(), phase(), parallel() and args, and returns the object at the end.
const DEPTHS = ['verify', 'attack', 'plan']
const LENSES = ['duplicate-logic', 'complexity', 'redundant-calls', 'legacy-and-debt']
const HARD_MAX_CANDIDATES = 80
const MIN_TECHNIQUES = 6
const BLIND_SPOTS = {
  B1: 'test importers: tests import it, so a removal must also pass the test configuration type check',
  B2: 'barrel re-exports and same-name twins: reachability gates match by symbol name, so a duplicate can hide behind its twin',
  B3: 'computed imports, dynamic import(), convention-resolved routes (file-system routing pages, route handlers, special files)',
  B4: 'configuration: package scripts, hooks, workflows, test and lint configs, glob patterns',
  B5: 'documents and skills that teach it: agent instructions, rules, specifications that tell a reader to use it',
  B6: 'other repositories, sibling clones and shared packages that import it',
  B7: 'runtime use: deployed workers, the service worker precache, request or application logs over a stated window with a positive control',
  B8: 'owner decisions, plans and register acceptance rows that name it',
  B9: 'cascade: what its removal strands (exports, helpers, tests, translation keys, baseline rows)',
  B10: 'shrink-only ratchet baselines and dead-export registers that name it (removal needs a deliberate tighten, never a regenerate)',
  B11: 'generated code, codegen entry points and catalog keys',
  B12: 'a credential-class, money-path or step-up function filed as harmless: reclassify and hold',
}
const STR = { type: 'string' }
const LIST = { type: 'array', items: STR }
const INT = { type: 'integer' }
const AUDIT_VERDICTS = ['REMOVE', 'REMOVE_AFTER_CONDITIONS', 'KEEP', 'NEEDS_OWNER', 'COULD_NOT_ESTABLISH']

const AUDIT = { type: 'object', required: ['results'], properties: { results: { type: 'array', items: { type: 'object',
  required: ['id', 'verdict', 'why', 'live_consumers', 'conditions', 'impact', 'risks', 'blind_spots_checked'],
  properties: { id: STR, verdict: { type: 'string', enum: AUDIT_VERDICTS }, why: STR, live_consumers: LIST, conditions: LIST,
    impact: { type: 'object', required: ['files', 'lines', 'tests'], properties: { files: INT, lines: INT, tests: INT } },
    risks: LIST, blind_spots_checked: LIST } } } } }
const ATTACK = { type: 'object', required: ['results'], properties: { results: { type: 'array', items: { type: 'object',
  required: ['id', 'attack', 'techniques_used', 'missed_consumers', 'corrected_conditions', 'note'],
  properties: { id: STR, attack: { type: 'string', enum: ['SURVIVES', 'PARTIAL', 'REFUTED'] }, techniques_used: LIST,
    missed_consumers: LIST, corrected_conditions: LIST, note: STR } } } } }
const LENS = { type: 'object', required: ['findings'], properties: { findings: { type: 'array', items: { type: 'object',
  required: ['path', 'line', 'lens', 'finding', 'action', 'effort', 'risk', 'needs_ruling'],
  properties: { path: STR, line: INT, lens: { type: 'string', enum: LENSES }, finding: STR, action: STR,
    effort: { type: 'string', enum: ['S', 'M', 'L'] }, risk: { type: 'string', enum: ['LOW', 'MED', 'HIGH'] }, needs_ruling: { type: 'boolean' } } } } } }
const PLAN = { type: 'object', required: ['commits', 'owner_questions', 'not_planned'], properties: {
  commits: { type: 'array', items: { type: 'object', required: ['order', 'title', 'files', 'gates', 'depends_on', 'rollback'],
    properties: { order: INT, title: STR, files: LIST, gates: LIST, depends_on: LIST, rollback: STR } } },
  owner_questions: LIST,
  not_planned: { type: 'array', items: { type: 'object', required: ['id', 'reason'], properties: { id: STR, reason: STR } } } } }

const isText = (v) => typeof v === 'string' && v.length > 0
const isName = (v) => isText(v) && /^[A-Za-z0-9_.:+-]+$/.test(v)
const isMap = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n))

function need(name, ok, what) {
  if (!ok) throw new Error('retire-audit: args.' + name + ' ' + what)
}

function checkArgs(a) {
  need('(object)', isMap(a), 'must be an object')
  need('label', isName(a.label), 'must be a short name')
  need('depth', DEPTHS.includes(a.depth), 'must be one of ' + DEPTHS.join(', '))
  need('today', isText(a.today) && /^\d{4}-\d{2}-\d{2}$/.test(a.today), 'must be YYYY-MM-DD (a workflow cannot read the clock)')
  need('scope', isMap(a.scope) && isName(a.scope.repo) && !a.scope.repo.includes('..') && Array.isArray(a.scope.paths) && a.scope.paths.length > 0 && a.scope.paths.every(isText) && isText(a.scope.headSha),
    'must be { repo, paths[], headSha } from the scan, repo a plain name: a scoped audit never runs over a whole repository')
  need('candidates', Array.isArray(a.candidates), 'must be the "candidates" array of the scan')
  need('candidates', a.candidates.length <= HARD_MAX_CANDIDATES, 'holds ' + a.candidates.length + ' candidates, over ' + HARD_MAX_CANDIDATES + ': narrow the scope instead')
  need('candidates', a.candidates.every((c) => isMap(c) && isText(c.id) && isText(c.path) && isMap(c.evidence) && (c.class === 'DELETE_ELIGIBLE' || c.class === 'REPORT_ONLY')),
    'must each carry id, path, class and evidence as the scan writes them')
  need('candidates', new Set(a.candidates.map((c) => c.id)).size === a.candidates.length, 'holds a repeated id')
  need('hotspots', a.hotspots === undefined || Array.isArray(a.hotspots), 'must be the "hotspots" array of the scan')
  need('lenses', a.lenses === undefined || (Array.isArray(a.lenses) && a.lenses.every((l) => LENSES.includes(l))), 'must be a subset of ' + LENSES.join(', '))
  need('auditor_model', ['haiku', 'sonnet'].includes(a.auditor_model ?? 'sonnet'), 'must be haiku or sonnet')
  need('adversary_model', ['sonnet', 'opus'].includes(a.adversary_model ?? 'opus'), 'must be sonnet or opus')
  need('batch_size', a.batch_size === undefined || (Number.isInteger(a.batch_size) && a.batch_size >= 1 && a.batch_size <= 10), 'must be an integer from 1 to 10')
}

checkArgs(args)
const CFG = {
  size: args.batch_size ?? 8, prime: args.prime !== false, auditor: args.auditor_model ?? 'sonnet', adversary: args.adversary_model ?? 'opus',
  lenses: args.lenses ?? [], hotspots: (args.hotspots ?? []).slice(0, 8),
}
const problems = []
let agentsRun = 0

const SPOTS = Object.entries(BLIND_SPOTS).map(([id, text]) => id + ' ' + text).join('\n')
const COMMON = 'You are one seat of a scoped retire audit of one repository. The aim is a smaller, clearer codebase, reached aggressively but safely: nothing is removed on a hunch.\n\nRULES\n' +
  '1. Read-only. Never edit, move, delete or create a file in a repository; never git add, commit, stash, checkout or reset; never run a build, install, test run, container, cluster, sudo or database command; never open an .env or credential file. Scratch notes go under $HOME/retire-scratch/ only, never /tmp.\n' +
  '2. Evidence or nothing. Every claim cites path:line or the verbatim output of a command you ran. A search that could not have matched proves nothing: answer COULD_NOT_ESTABLISH, not "absent".\n' +
  '3. Each candidate carries a packet gathered by a deterministic scan inside ONE repository: importers by production, test, docs and config (names capped at 8, counts exact). It does not cover other repositories, deployed workers, the precache, logs or runtime use: those are yours to check. A packet with control false or skipped has no usable evidence: answer COULD_NOT_ESTABLISH.\n' +
  '4. Search from a different angle than the scan did: the import specifier and the bare symbol, across every repository and package you can reach, test and configuration files included. Any static search is blind to runtime use, so a negative from it is a candidate to check, not proof.\n' +
  '5. Write plainly. No em or en dashes in anything you write.\n\nBLIND SPOTS A SEARCH CANNOT SEE (name the ids you checked)\n' + SPOTS + '\n\n'

const AUDIT_JOB = 'YOUR JOB: AUDIT. Decide one verdict per candidate: REMOVE (nothing live uses it; one commit, no condition); REMOVE_AFTER_CONDITIONS (list each condition: tests to delete or rewrite, a baseline to tighten, doc lines to edit, a cascade it takes with it); KEEP (something live uses it, or it is a deliberate guard or contract: say what); NEEDS_OWNER (an owner decision, a plan or a risk class decides it, not code); COULD_NOT_ESTABLISH.' +
  ' A candidate of class REPORT_ONLY may never be REMOVE or REMOVE_AFTER_CONDITIONS. Test-only use is not live use: a component only its own test renders is dead and the test goes with it. A symbol used only inside its own file is still used there: the action is to drop export, not to delete.' +
  ' Give why in one cited sentence, live_consumers (paths of production consumers you confirmed, empty only if none), impact (files, lines, tests), risks (what could break, who would notice) and blind_spots_checked. Return one entry per candidate id: none missing, none invented.\n\n'
const ATTACK_JOB = 'YOUR JOB: ATTACK. The auditor says each candidate below can be removed. Try to refute it where a grep is blind. Use at least ' + MIN_TECHNIQUES + ' DISTINCT blind-spot ids per candidate and list them in techniques_used. Result per candidate: SURVIVES (no live consumer found), PARTIAL (removable but its conditions need correcting: give corrected_conditions) or REFUTED. Any consumer the auditor missed goes in missed_consumers with a citation, and then the result cannot be SURVIVES. Return one entry per candidate id.\n\n'
const LENS_JOB = 'YOUR JOB: LENS REVIEW of hotspot files. Lenses requested: ' + CFG.lenses.join(', ') + '. duplicate-logic: one piece of knowledge kept in two places (name both; two pieces of code that look alike but change for different reasons are coincidence, not duplication). complexity: a function or file over the complexity limits whose size is accidental, not essential. redundant-calls: a query or API call repeated where its result is already in hand (name the call sites). legacy-and-debt: superseded paths, shims, rolled-out flags, TODOs. Report only findings you can anchor at path and line; propose the smallest change, never a rewrite; say whether it needs a ruling. No anchor, no finding.\n\n'
const PLAN_JOB = 'YOUR JOB: PLAN the removal of the survivors below. One logical change per commit, subject type(scope): subject under 72 characters, imperative. Order: tests and baseline rows that pin the thing first only when they must change in the same commit as the code they pin; remove leaves before what they strand; un-export before delete only when a cascade needs it; tighten a ratchet baseline only deliberately, as its own named step. Give each commit its files, gates to run (type check, the touched workspace knip, the repository ratchet checks), depends_on and a rollback. Put every item that needs an owner decision in owner_questions and every item you refuse to plan in not_planned with the reason.\n\n'

// The scope line sits after the constant text, so siblings and later runs share the longest possible cached prefix.
const SCOPE = 'SCOPE: ' + args.scope.repo + ':' + args.scope.paths.join(',') + ' at ' + args.scope.headSha + '\n'
const packet = (c) => JSON.stringify({ id: c.id, kind: c.kind, path: c.path, symbol: c.symbol, line: c.line, class: c.class, reason: c.reason,
  importers: c.evidence.importers, counts: c.evidence.counts, control: c.evidence.control, skipped: c.evidence.skipped, history: c.history })
const lines = (items) => items.map((x) => '- ' + JSON.stringify(x)).join('\n')

async function runBatches(batches, call) {
  if (batches.length === 0) return []
  agentsRun += batches.length
  if (CFG.prime && batches.length > 2) {
    const first = await call(batches[0], 0)
    return [first, ...(await parallel(batches.slice(1).map((b, i) => () => call(b, i + 1))))]
  }
  return parallel(batches.map((b, i) => () => call(b, i)))
}

function callAudit(batch, i) {
  return agent(COMMON + AUDIT_JOB + SCOPE + 'CANDIDATES (' + batch.length + '):\n' + batch.map(packet).join('\n'),
    { label: 'audit:' + args.label + ':' + i, phase: 'Audit', schema: AUDIT, agentType: 'researcher', model: CFG.auditor, effort: 'medium' })
}

function collect({ batches, returns, stage }) {
  const byId = new Map()
  returns.forEach((ret, i) => {
    const wanted = new Set(batches[i].map((c) => c.id))
    if (ret === null || ret === undefined) problems.push(stage + ' batch ' + i + ' returned nothing')
    for (const r of ret?.results ?? []) {
      if (!wanted.has(r.id)) problems.push(stage + ' returned an id that was not asked: ' + r.id)
      else byId.set(r.id, r)
    }
  })
  return byId
}

function judge(c, a) {
  const missing = { verdict: 'COULD_NOT_ESTABLISH', why: 'the auditor returned no verdict for this candidate', live_consumers: [], conditions: [], risks: [], impact: { files: 0, lines: 0, tests: 0 }, blind_spots_checked: [] }
  if (a === undefined) return { ...missing, forced: 'no-verdict' }
  const removing = a.verdict === 'REMOVE' || a.verdict === 'REMOVE_AFTER_CONDITIONS'
  if (c.evidence.control === false || c.evidence.skipped) return { ...a, verdict: 'COULD_NOT_ESTABLISH', forced: 'no-usable-evidence' }
  if (removing && c.class === 'REPORT_ONLY') return { ...a, verdict: 'NEEDS_OWNER', forced: 'report-only-class' }
  if (removing && a.live_consumers.length > 0) return { ...a, verdict: 'KEEP', forced: 'live-consumers-named' }
  return a
}

// judge() is the one place a REPORT_ONLY class is kept from a removal verdict, so only a removal verdict reaches the adversary.
const canAttack = (c, a) => a.verdict === 'REMOVE' || a.verdict === 'REMOVE_AFTER_CONDITIONS'

function callAttack(batch, i, audits) {
  const rows = batch.map((c) => ({ candidate: JSON.parse(packet(c)), auditor: { verdict: audits.get(c.id).verdict, why: audits.get(c.id).why, conditions: audits.get(c.id).conditions, checked: audits.get(c.id).blind_spots_checked } }))
  return agent(COMMON + ATTACK_JOB + SCOPE + 'CANDIDATES AND THE AUDITOR CLAIM (' + batch.length + '):\n' + lines(rows),
    { label: 'attack:' + args.label + ':' + i, phase: 'Attack', schema: ATTACK, agentType: 'researcher', model: CFG.adversary, effort: 'high' })
}

function settleAttack(r) {
  if (r === undefined) return { attack: 'INSUFFICIENT', corrected: [], why: 'the adversary returned no result' }
  const valid = new Set((r.techniques_used ?? []).filter((t) => Object.hasOwn(BLIND_SPOTS, t)))
  const corrected = r.corrected_conditions ?? []
  if (r.attack === 'REFUTED' || (r.missed_consumers ?? []).length > 0) return { attack: r.attack === 'REFUTED' ? 'REFUTED' : 'PARTIAL', corrected, missed: r.missed_consumers, why: r.note }
  if (valid.size < MIN_TECHNIQUES) return { attack: 'INSUFFICIENT', corrected, why: 'only ' + valid.size + ' distinct blind spots were checked, ' + MIN_TECHNIQUES + ' are required' }
  return { attack: r.attack, corrected, why: r.note }
}

function disposition(c, a, atk) {
  if (a.verdict === 'KEEP' || a.verdict === 'NEEDS_OWNER' || a.verdict === 'COULD_NOT_ESTABLISH') return a.verdict
  if (atk === null) return 'UNATTACKED'
  if (atk.attack === 'SURVIVES') return 'READY'
  return atk.attack === 'PARTIAL' ? 'READY_WITH_CORRECTIONS' : 'HELD'
}

function callLens(batch, i) {
  return agent(COMMON + LENS_JOB + SCOPE + 'HOTSPOT FILES (' + batch.length + '):\n' + lines(batch.map(({ path, lines: n, commits90d, markers, reasons }) => ({ path, lines: n, commits90d, markers, reasons }))),
    { label: 'lens:' + args.label + ':' + i, phase: 'Lens', schema: LENS, agentType: 'researcher', model: CFG.auditor, effort: 'medium' })
}

function anchored(f) {
  return isText(f.path) && Number.isInteger(f.line) && f.line > 0 && isText(f.finding)
}

function callPlan(survivors) {
  return agent(COMMON + PLAN_JOB + SCOPE + 'SURVIVORS (' + survivors.length + '):\n' + lines(survivors),
    { label: 'plan:' + args.label, phase: 'Plan', schema: PLAN, agentType: 'architect', model: CFG.auditor, effort: 'medium' })
}

phase('Audit')
const auditBatches = chunk(args.candidates, CFG.size)
const auditReturns = await runBatches(auditBatches, callAudit)
const audits = new Map()
for (const [id, a] of collect({ batches: auditBatches, returns: auditReturns, stage: 'audit' })) audits.set(id, a)
for (const c of args.candidates) audits.set(c.id, judge(c, audits.get(c.id)))

const attackable = args.depth === 'verify' ? [] : args.candidates.filter((c) => canAttack(c, audits.get(c.id)))
phase('Attack')
const attackBatches = chunk(attackable, CFG.size)
const attackReturns = await runBatches(attackBatches, (b, i) => callAttack(b, i, audits))
const attacks = new Map()
for (const [id, r] of collect({ batches: attackBatches, returns: attackReturns, stage: 'attack' })) attacks.set(id, settleAttack(r))
for (const c of attackable) if (!attacks.has(c.id)) attacks.set(c.id, settleAttack(undefined))

const results = args.candidates.map((c) => {
  const a = audits.get(c.id)
  const atk = attacks.get(c.id) ?? null
  return { id: c.id, kind: c.kind, path: c.path, symbol: c.symbol, class: c.class, digest: c.digest, verdict: disposition(c, a, atk), attack: atk === null ? 'UNATTACKED' : atk.attack,
    reason: a.why, conditions: atk === null ? a.conditions : [...a.conditions, ...atk.corrected], impact: a.impact, risks: a.risks, forced: a.forced ?? null, attackNote: atk === null ? null : atk.why }
})

phase('Lens')
const lensBatches = CFG.lenses.length === 0 ? [] : chunk(CFG.hotspots, 3)
const lensReturns = await runBatches(lensBatches, callLens)
const lensAll = lensReturns.flatMap((r) => r?.findings ?? [])
const lens = lensAll.filter((f) => anchored(f) && CFG.lenses.includes(f.lens))
if (lensAll.length > lens.length) problems.push((lensAll.length - lens.length) + ' lens finding(s) had no path:line anchor, or named a lens that was not requested, and were dropped')

phase('Plan')
const ready = results.filter((r) => r.verdict === 'READY' || r.verdict === 'READY_WITH_CORRECTIONS')
const plan = args.depth === 'plan' && ready.length > 0 ? await callPlan(ready) : null
if (plan !== null) agentsRun += 1

const count = (v) => results.filter((r) => r.verdict === v).length
return {
  label: args.label, scope: args.scope, depth: args.depth, today: args.today, results, lens, plan, problems, agentsRun,
  lensed: lensReturns.some((r) => r !== null && r !== undefined) ? CFG.hotspots.map((h) => h.id) : [], lensCount: lens.length,
  counts: { candidates: results.length, ready: count('READY'), readyWithCorrections: count('READY_WITH_CORRECTIONS'), held: count('HELD'), unattacked: count('UNATTACKED'),
    keep: count('KEEP'), needsOwner: count('NEEDS_OWNER'), couldNotEstablish: count('COULD_NOT_ESTABLISH'), lensFindings: lens.length },
}
