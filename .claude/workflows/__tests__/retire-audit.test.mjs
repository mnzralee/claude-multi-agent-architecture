#!/usr/bin/env node
// Planted-case harness for the scoped retire audit workflow (.claude/workflows/retire-audit.js).
// Usage: node .claude/workflows/__tests__/retire-audit.test.mjs
// The script is evaluated in the full Node realm against stub agent/phase/parallel/args: this harness is not a sandbox.
// Prints one 'ok  ' or 'FAIL' line per check, then '<passed> of <total> checks behaved as planted'.
// Exit 0 only when every check passes; 1 otherwise.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REPO = realpathSync(fileURLToPath(new URL('../../..', import.meta.url)));
const SCRIPT = fileURLToPath(new URL('../retire-audit.js', import.meta.url));
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const BODY = readFileSync(SCRIPT, 'utf8').replace(/^export const meta/m, 'const meta');
const REFERENCE = `${REPO}/.claude/skills/retire-audit/references/evidence-ladder.md`;

const cand = (n, over = {}) => ({
  id: `web-app:src/c${n}.ts#*|unused-file`, repo: 'web-app', kind: 'unused-file', path: `src/c${n}.ts`, symbol: null, line: 0,
  class: 'DELETE_ELIGIBLE', reason: null, digest: `d${n}`, history: { lastTouched: '2026-10-01', commits90d: 1 },
  evidence: { importers: { prod: [], test: [`src/__tests__/c${n}.test.ts`], docs: [], config: [] }, counts: { prod: 0, test: 1, docs: 0, config: 0 }, control: true }, ...over,
});
const many = (n) => Array.from({ length: n }, (_, i) => cand(i + 1));
const BASE = { label: 'T1', depth: 'attack', today: '2026-11-04', scope: { repo: 'web-app', paths: ['src'], headSha: 'abc123def' }, candidates: many(3) };

const audit = (c, over = {}) => ({ id: c.id, verdict: 'REMOVE', why: 'only its test imports it', live_consumers: [], conditions: [], impact: { files: 2, lines: 40, tests: 1 }, risks: [], blind_spots_checked: ['B1', 'B2'], ...over });
const attack = (c, over = {}) => ({ id: c.id, attack: 'SURVIVES', techniques_used: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'], missed_consumers: [], corrected_conditions: [], note: 'nothing found', ...over });
const idsIn = (prompt) => [...prompt.matchAll(/"id":"([^"]+)"/g)].map((m) => m[1]);

// answers: { audit(prompt, label), attack(prompt, label), lens(...), plan(...) }; each returns the stage result or null.
async function run(args, answers = {}) {
  const calls = [];
  let live = 0;
  const agent = async (prompt, opts) => {
    const call = { label: opts.label, prompt, opts, startedAfter: calls.filter((c) => c.done).length };
    calls.push(call);
    live += 1;
    call.liveAtStart = live;
    const stage = opts.label.split(':')[0];
    const handler = answers[stage] ?? defaults[stage];
    await new Promise((resolve) => setTimeout(resolve, 5));
    const ret = handler(prompt, opts.label);
    live -= 1;
    call.done = true;
    return ret;
  };
  const parallel = (thunks) => Promise.all(thunks.map((t) => t()));
  try {
    const result = await new AsyncFunction('agent', 'phase', 'parallel', 'pipeline', 'log', 'args', 'budget', BODY)(agent, () => {}, parallel, async () => [], () => {}, args, { total: null, spent: () => 0, remaining: () => Infinity });
    return { calls, result, error: null };
  } catch (error) {
    return { calls, result: null, error };
  }
}
const byId = (cs) => new Map(cs.map((c) => [c.id, c]));
const defaults = {
  audit: (prompt) => ({ results: idsIn(prompt.split('CANDIDATES')[1] ?? prompt).map((id) => audit({ id })) }),
  attack: (prompt) => ({ results: idsIn(prompt.split('CANDIDATES AND')[1] ?? prompt).filter((id, i, a) => a.indexOf(id) === i).map((id) => attack({ id })) }),
  lens: () => ({ findings: [] }),
  plan: () => ({ commits: [{ order: 1, title: 'chore(x): remove y', files: ['a'], gates: ['tsc'], depends_on: [], rollback: 'revert' }], owner_questions: [], not_planned: [] }),
};
const called = (r, stage) => r.calls.filter((c) => c.label.startsWith(`${stage}:`));
const refused = (r, text) => r.error !== null && r.calls.length === 0 && (text === undefined || r.error.message.includes(text));
const verdictOf = (r, id) => r.result.results.find((x) => x.id === id).verdict;

const checks = [];
const check = (name, fn) => checks.push({ name, fn });

check('refuses a missing label, an unknown depth and a missing clock date', async () => {
  for (const [key, bad] of [['label', undefined], ['depth', 'deep'], ['today', undefined]]) {
    const r = await run({ ...BASE, [key]: bad });
    if (!refused(r, `args.${key}`)) throw new Error(`${key} was not refused`);
  }
});
check('refuses a scope that is not a repository plus paths, and a repository name that is not a plain name', async () => {
  for (const scope of [undefined, { repo: 'web-app', paths: [], headSha: 'a' }, { repo: '../elsewhere', paths: ['src'], headSha: 'a' }, { repo: 'two words', paths: ['src'], headSha: 'a' }]) {
    if (!refused(await run({ ...BASE, scope }), 'args.scope')) throw new Error('scope accepted');
  }
});
check('refuses more candidates than the hard cap, so a large audit has to be narrowed', async () => {
  if (!refused(await run({ ...BASE, candidates: many(81) }), 'narrow the scope')) throw new Error('81 candidates accepted');
});
check('refuses a repeated id, a candidate without evidence and an unknown class', async () => {
  for (const candidates of [[cand(1), cand(1)], [cand(1, { evidence: undefined })], [cand(1, { class: 'MAYBE' })]]) {
    if (!refused(await run({ ...BASE, candidates }), 'args.candidates')) throw new Error('bad candidates accepted');
  }
});
check('refuses an unknown model for either tier and an oversized batch', async () => {
  for (const over of [{ auditor_model: 'opus' }, { adversary_model: 'haiku' }, { batch_size: 11 }, { lenses: ['vibes'] }]) {
    if (!refused(await run({ ...BASE, ...over }))) throw new Error(`${Object.keys(over)[0]} accepted`);
  }
});

check('every agent has a fixed model, a phase and a read-or-plan agent type', async () => {
  const r = await run({ ...BASE, lenses: ['complexity'], hotspots: [{ path: 'src/big.ts', lines: 700, commits90d: 3, markers: 0, reasons: ['over 600 lines'] }], depth: 'plan' });
  if (r.error) throw r.error;
  for (const c of r.calls) {
    if (!['haiku', 'sonnet', 'opus'].includes(c.opts.model)) throw new Error(`${c.label} has model ${c.opts.model}`);
    if (!['researcher', 'architect'].includes(c.opts.agentType)) throw new Error(`${c.label} has agentType ${c.opts.agentType}`);
    if (!c.opts.phase || !c.opts.schema) throw new Error(`${c.label} lacks phase or schema`);
  }
});
check('the tiers: audit on sonnet by default, the adversary on opus, both overridable', async () => {
  const r = await run(BASE);
  if (called(r, 'audit')[0].opts.model !== 'sonnet' || called(r, 'attack')[0].opts.model !== 'opus') throw new Error('default tiers wrong');
  const h = await run({ ...BASE, auditor_model: 'haiku', adversary_model: 'sonnet' });
  if (called(h, 'audit')[0].opts.model !== 'haiku' || called(h, 'attack')[0].opts.model !== 'sonnet') throw new Error('override ignored');
});

check('batches candidates by batch_size', async () => {
  const r = await run({ ...BASE, candidates: many(20), depth: 'verify' });
  const sizes = called(r, 'audit').map((c) => idsIn(c.prompt.split('CANDIDATES')[1]).length).sort((a, b) => b - a);
  if (sizes.join() !== '8,8,4') throw new Error(`batches were ${sizes}`);
});
check('siblings share the whole constant prefix and differ only after the scope line', async () => {
  const r = await run({ ...BASE, candidates: many(20), depth: 'verify' });
  const heads = called(r, 'audit').map((c) => c.prompt.split('SCOPE:')[0]);
  if (new Set(heads).size !== 1 || heads[0].length < 2500) throw new Error('prefix differs or is too short to be worth caching');
  const tails = new Set(called(r, 'audit').map((c) => c.prompt.split('SCOPE:')[1]));
  if (tails.size !== 3) throw new Error('tails should differ per batch');
});
check('with three or more batches the first runs alone so the rest read its cached prefix', async () => {
  const r = await run({ ...BASE, candidates: many(20), depth: 'verify' });
  const [first, ...rest] = called(r, 'audit');
  if (first.liveAtStart !== 1 || rest.some((c) => c.startedAfter < 1)) throw new Error('first batch was not primed');
  const two = await run({ ...BASE, candidates: many(12), depth: 'verify' });
  if (called(two, 'audit').some((c) => c.startedAfter !== 0)) throw new Error('two batches should run together');
});

check('depth verify never attacks: a removable candidate is UNATTACKED and may not be removed', async () => {
  const r = await run({ ...BASE, depth: 'verify' });
  if (called(r, 'attack').length !== 0 || r.result.counts.unattacked !== 3) throw new Error('verify attacked or mislabeled');
});
check('depth attack: a surviving candidate is READY', async () => {
  const r = await run(BASE);
  if (r.result.counts.ready !== 3 || called(r, 'attack').length !== 1) throw new Error(JSON.stringify(r.result.counts));
});
check('a REPORT_ONLY candidate is never attacked and a REMOVE verdict on it becomes NEEDS_OWNER', async () => {
  const c = cand(1, { class: 'REPORT_ONLY', reason: 'money, identity or credential path' });
  const r = await run({ ...BASE, candidates: [c] });
  if (called(r, 'attack').length !== 0 || verdictOf(r, c.id) !== 'NEEDS_OWNER') throw new Error(verdictOf(r, c.id));
});
check('a REMOVE verdict that names a live consumer is turned into KEEP', async () => {
  const r = await run(BASE, { audit: (p) => ({ results: idsIn(p.split('CANDIDATES')[1]).map((id) => audit({ id }, { live_consumers: ['src/app/page.tsx'] })) }) });
  if (r.result.counts.keep !== 3 || called(r, 'attack').length !== 0) throw new Error(JSON.stringify(r.result.counts));
});
check('a candidate whose evidence control failed cannot be removed whatever the auditor says', async () => {
  const c = cand(1, { evidence: { importers: {}, counts: {}, control: false } });
  const r = await run({ ...BASE, candidates: [c] });
  if (verdictOf(r, c.id) !== 'COULD_NOT_ESTABLISH' || called(r, 'attack').length !== 0) throw new Error(verdictOf(r, c.id));
});
check('an id the auditor did not answer becomes COULD_NOT_ESTABLISH and is reported, not dropped', async () => {
  const r = await run({ ...BASE, depth: 'verify' }, { audit: (p) => ({ results: idsIn(p.split('CANDIDATES')[1]).slice(1).map((id) => audit({ id })) }) });
  if (r.result.counts.couldNotEstablish !== 1) throw new Error(JSON.stringify(r.result.counts));
});
check('an id nobody asked about is ignored and reported', async () => {
  const r = await run({ ...BASE, depth: 'verify' }, { audit: (p) => ({ results: [...idsIn(p.split('CANDIDATES')[1]).map((id) => audit({ id })), audit({ id: 'invented' })] }) });
  if (r.result.results.some((x) => x.id === 'invented') || !r.result.problems.some((x) => x.includes('invented'))) throw new Error('invented id kept or not reported');
});
check('an agent that returns nothing is a reported problem, never a silent pass', async () => {
  const r = await run({ ...BASE, depth: 'verify' }, { audit: () => null });
  if (r.result.counts.couldNotEstablish !== 3 || r.result.problems.length === 0) throw new Error(JSON.stringify(r.result.counts));
});

check('the adversary needs six distinct real blind spots; five is INSUFFICIENT and holds the candidate', async () => {
  const five = (p) => ({ results: [...new Set(idsIn(p.split('CANDIDATES AND')[1]))].map((id) => attack({ id }, { techniques_used: ['B1', 'B2', 'B3', 'B4', 'B4', 'Bx'] })) });
  const r = await run({ ...BASE, candidates: [cand(1)] }, { attack: five });
  if (verdictOf(r, cand(1).id) !== 'HELD' || r.result.results[0].attack !== 'INSUFFICIENT') throw new Error(verdictOf(r, cand(1).id));
});
check('a missed consumer turns SURVIVES into READY_WITH_CORRECTIONS and keeps the corrections', async () => {
  const partial = (p) => ({ results: [...new Set(idsIn(p.split('CANDIDATES AND')[1]))].map((id) => attack({ id }, { missed_consumers: ['src/sw.js:4'], corrected_conditions: ['update the precache list'] })) });
  const r = await run({ ...BASE, candidates: [cand(1)] }, { attack: partial });
  const row = r.result.results[0];
  if (row.verdict !== 'READY_WITH_CORRECTIONS' || !row.conditions.includes('update the precache list')) throw new Error(JSON.stringify(row));
});
check('a refuted candidate is HELD', async () => {
  const refute = (p) => ({ results: [...new Set(idsIn(p.split('CANDIDATES AND')[1]))].map((id) => attack({ id }, { attack: 'REFUTED', missed_consumers: ['x:1'] })) });
  const r = await run({ ...BASE, candidates: [cand(1)] }, { attack: refute });
  if (r.result.counts.held !== 1) throw new Error(JSON.stringify(r.result.counts));
});

check('lens review runs only when lenses are asked for, three files to an agent', async () => {
  const hot = Array.from({ length: 5 }, (_, i) => ({ path: `src/h${i}.ts`, lines: 700, commits90d: 30, markers: 9, reasons: ['over 600 lines'] }));
  const off = await run({ ...BASE, hotspots: hot, depth: 'verify' });
  const on = await run({ ...BASE, hotspots: hot, depth: 'verify', lenses: ['duplicate-logic', 'complexity'] });
  if (called(off, 'lens').length !== 0 || called(on, 'lens').length !== 2) throw new Error(`${called(off, 'lens').length}/${called(on, 'lens').length}`);
});
check('a lens finding with no path and line anchor is dropped and counted', async () => {
  const lens = () => ({ findings: [
    { path: 'src/h.ts', line: 12, lens: 'complexity', finding: 'f', action: 'a', effort: 'S', risk: 'LOW', needs_ruling: false },
    { path: 'src/h.ts', line: 0, lens: 'complexity', finding: 'g', action: 'a', effort: 'S', risk: 'LOW', needs_ruling: false }] });
  const r = await run({ ...BASE, hotspots: [{ path: 'src/h.ts', lines: 700, commits90d: 30, markers: 9, reasons: [] }], lenses: ['complexity'], depth: 'verify' }, { lens });
  if (r.result.lens.length !== 1 || !r.result.problems.some((x) => x.includes('anchor'))) throw new Error(JSON.stringify(r.result.problems));
});

check('a lens finding for a lens nobody asked for is dropped and counted', async () => {
  const lens = () => ({ findings: [
    { path: 'src/h.ts', line: 12, lens: 'complexity', finding: 'f', action: 'a', effort: 'S', risk: 'LOW', needs_ruling: false },
    { path: 'src/h.ts', line: 14, lens: 'legacy-and-debt', finding: 'g', action: 'a', effort: 'S', risk: 'LOW', needs_ruling: false }] });
  const r = await run({ ...BASE, hotspots: [{ id: 'h', path: 'src/h.ts', lines: 700, commits90d: 30, markers: 9, reasons: [] }], lenses: ['complexity'], depth: 'verify' }, { lens });
  if (r.result.lens.length !== 1 || r.result.lens[0].lens !== 'complexity') throw new Error(JSON.stringify(r.result.lens));
});
check('the result names the hotspots a lens reviewed, and none when no lens was asked for', async () => {
  const hot = [{ id: 'h1', path: 'src/h.ts', lines: 700, commits90d: 30, markers: 9, reasons: [] }];
  const on = await run({ ...BASE, hotspots: hot, lenses: ['complexity'], depth: 'verify' });
  const off = await run({ ...BASE, hotspots: hot, depth: 'verify' });
  if (on.result.lensed.join() !== 'h1' || off.result.lensed.length !== 0) throw new Error(`${on.result.lensed} / ${off.result.lensed}`);
});
check('the plan stage runs only at depth plan and sees only survivors', async () => {
  const at = await run(BASE);
  if (called(at, 'plan').length !== 0) throw new Error('plan ran at depth attack');
  const c = cand(1, { class: 'REPORT_ONLY' });
  const r = await run({ ...BASE, depth: 'plan', candidates: [cand(2), c] });
  const prompt = called(r, 'plan')[0].prompt;
  if (!prompt.includes(cand(2).id) || prompt.includes(c.id.replace('c1', 'c1"'))) throw new Error('plan saw the wrong set');
  if (prompt.split('SURVIVORS')[1].includes(c.id)) throw new Error('a held candidate reached the plan');
});
check('no survivors, no plan agent', async () => {
  const r = await run({ ...BASE, depth: 'plan', candidates: [cand(1, { class: 'REPORT_ONLY' })] });
  if (called(r, 'plan').length !== 0) throw new Error('plan ran with no survivors');
});

check('an empty candidate list spends no agent', async () => {
  const r = await run({ ...BASE, candidates: [] });
  if (r.calls.length !== 0 || r.result.counts.candidates !== 0) throw new Error('agents ran for nothing');
});
check('the blind-spot ids in the script are exactly those in the evidence-ladder reference', async () => {
  if (!existsSync(REFERENCE)) throw new Error(`${REFERENCE} does not exist`);
  const ref = readFileSync(REFERENCE, 'utf8');
  const script = [...BODY.matchAll(/^\s+(B\d+): '/gm)].map((m) => m[1]);
  const doc = [...new Set([...ref.matchAll(/^\| (B\d+) \|/gm)].map((m) => m[1]))];
  if (script.length < 12 || script.join() !== doc.join()) throw new Error(`script ${script} vs reference ${doc}`);
});
check('the agent types the script uses exist and hold neither Edit nor Write', async () => {
  for (const type of ['researcher', 'architect']) {
    const file = `${REPO}/.claude/agents/${type}.md`;
    if (!existsSync(file)) throw new Error(`${file} does not exist`);
    const tools = readFileSync(file, 'utf8').split('\n---')[0].split('\n').find((l) => l.startsWith('tools:')) ?? '';
    if (/\b(Edit|Write)\b/.test(tools)) throw new Error(`${type} can write: ${tools}`);
  }
});

let passed = 0;
for (const { name, fn } of checks) {
  try {
    await fn();
    passed += 1;
    console.log(`ok   ${name}`);
  } catch (error) {
    console.log(`FAIL ${name}\n     ${String(error.message).split('\n')[0]}`);
  }
}
console.log(`${passed} of ${checks.length} checks behaved as planted`);
process.exit(passed === checks.length ? 0 : 1);
