// retire-ledger: the per-repository verdict memo of the scoped retire audit.
// A verdict is reusable while the evidence it was judged on is unchanged, so the audit
// never spends model tokens twice on code nobody touched. Pure functions, no I/O.
//
// Entry shape (one per candidate id):
//   { verdict, attack, reason, class, digest, auditedAt, headSha }
import { createHash } from 'node:crypto'

export const INCONCLUSIVE = 'COULD_NOT_ESTABLISH'

export function emptyLedger(repo) {
  return { schema: 1, repo, entries: {} }
}

export function candidateId({ repo, kind, path, symbol }) {
  return `${repo}:${path}#${symbol ?? '*'}|${kind}`
}

function canonical(value) {
  if (Array.isArray(value)) {
    const items = value.map(canonical)
    return items.every((i) => typeof i === 'string') ? [...items].sort() : items
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]))
  }
  return value
}

export function digestEvidence(evidence) {
  return createHash('sha256').update(JSON.stringify(canonical(evidence))).digest('hex').slice(0, 16)
}

export function daysBetween(from, to) {
  return Math.floor((Date.parse(to) - Date.parse(from)) / 86_400_000)
}

/**
 * NEW: never judged. STALE: the evidence changed, or the earlier run was inconclusive, so a model
 * must judge again. RENEW: the evidence is identical but the verdict is older than maxAgeDays, so
 * the deterministic scan alone re-stamps it. FRESH: reuse as is, no model call.
 */
export function ledgerStatus({ entry, digest, today, maxAgeDays }) {
  if (entry === undefined) return 'NEW'
  if (entry.verdict === INCONCLUSIVE || entry.digest !== digest) return 'STALE'
  return daysBetween(entry.auditedAt, today) > maxAgeDays ? 'RENEW' : 'FRESH'
}

/** Merge audit results into a copy of the ledger. A REMOVED candidate leaves no tombstone. */
export function recordResults({ ledger, results, stamp }) {
  const entries = { ...ledger.entries }
  for (const r of results) {
    if (r.verdict === 'REMOVED') {
      delete entries[r.id]
      continue
    }
    entries[r.id] = {
      verdict: r.verdict, attack: r.attack ?? 'UNATTACKED', reason: r.reason, class: r.class,
      digest: r.digest, auditedAt: stamp.today, headSha: stamp.headSha,
    }
  }
  return { ...ledger, entries }
}

/** Re-stamp RENEW entries: same verdict, new date and head, no model call. */
export function renewEntries({ ledger, ids, stamp }) {
  const entries = { ...ledger.entries }
  for (const id of ids) entries[id] = { ...entries[id], auditedAt: stamp.today, headSha: stamp.headSha }
  return { ...ledger, entries }
}

/** Join a finished run to the scan it ran on, taking class and digest from the scan so nothing is retyped. */
export function resultsFromRun({ scan, run }) {
  if (scan.scope.headSha !== run.scope.headSha) throw new Error(`the scan is at ${scan.scope.headSha} but the run audited ${run.scope.headSha}`)
  const byId = new Map([...scan.candidates, ...scan.hotspots].map((c) => [c.id, c]))
  const known = (id) => {
    const c = byId.get(id)
    if (c === undefined) throw new Error(`the run judged ${id}, which the scan did not list`)
    return c
  }
  const judged = run.results.map((r) => ({ id: r.id, verdict: r.verdict, attack: r.attack, reason: r.reason, class: known(r.id).class, digest: known(r.id).digest }))
  const lensed = (run.lensed ?? []).map((id) => ({ id, verdict: 'LENSED', attack: 'UNATTACKED', reason: `reviewed through ${run.lensCount ?? 0} lens finding(s) on ${run.today}`, class: null, digest: known(id).digest }))
  return { today: run.today, headSha: run.scope.headSha, results: [...judged, ...lensed], renewIds: scan.renew }
}
