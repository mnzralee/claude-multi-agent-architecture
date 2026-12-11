#!/usr/bin/env node
// Planted-case harness for the canonical round script (references/round.md: the contract-first round shape).
// Usage: node deliver-round.test.mjs   (env ROUND_SCRIPT names another script to judge, e.g. a candidate copy)
// ROUND_SCRIPT must resolve (realpath) under <repo>/.claude/workflows/ or <repo>/tmp/workflows/, or the harness
// exits 2 before reading it. The script is evaluated in the full Node realm: this harness is not a sandbox.
// Prints one 'ok  ' or 'FAIL' line per check, then '<passed> of <total> checks behaved as planted'.
// Exit 0 only when every check passes; 1 otherwise.
import { existsSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const REPO = realpathSync(fileURLToPath(new URL('../../..', import.meta.url)));
const ROOTS = [`${REPO}/.claude/workflows/`, `${REPO}/tmp/workflows/`];

function realOrEmpty(path) {
  try { return realpathSync(path); } catch { return ''; }
}

function resolveScript() {
  const named = process.env.ROUND_SCRIPT ? process.env.ROUND_SCRIPT : fileURLToPath(new URL('../deliver-round.js', import.meta.url));
  const real = realOrEmpty(named);
  if (real !== '' && ROOTS.some((root) => real.startsWith(root))) return real;
  console.error(`deliver-round.test: ROUND_SCRIPT does not resolve to a file under ${ROOTS[0]} or ${ROOTS[1]}; refused`);
  process.exit(2);
}

const SCRIPT = resolveScript();
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor;
const SOURCE = readFileSync(SCRIPT, 'utf8');
const BODY = SOURCE.replace(/^export const meta/m, 'const meta');
const ROUND_MD = `${REPO}/.claude/skills/deliver/references/round.md`;
const RD = '/planted/returns';
const RD2 = '/planted/returns-2';
const LABEL = 'R9';
const CONTRACT_FILE = '/planted/contract.md';
const CONTRACT_DIR = '/planted/contracts';
const CONTRACT_PATH = `${CONTRACT_DIR}/contract-${LABEL}-v1.md`;
const FIX_PATH = (id, rd = RD) => `${rd}/fix-${id}.json`;
const VERIFY_PATH = `${RD}/verify-${LABEL}.json`;
const EN_JSON = 'src/i18n/messages/en.json'; // a shared translation file: two lanes may never both own it

const readOrEmpty = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '');
// Agent files are flat (.claude/agents/<type>.md); the older folder form (<type>/AGENT.md) is still read. CRLF is normalized.
const agentPath = (type) => [`${REPO}/.claude/agents/${type}.md`, `${REPO}/.claude/agents/${type}/AGENT.md`].find((p) => existsSync(p));
const agentFront = (type) => (agentPath(type) === undefined ? '' : readOrEmpty(agentPath(type))).replace(/\r\n/g, '\n').split('\n---')[0];
const frontModel = (type) => (/^model:\s*(\w+)/m.exec(agentFront(type)) || [])[1];

// the read-only types are derived from each agent's frontmatter tools line, never copied by hand.
function derivedReadOnly() {
  const dir = `${REPO}/.claude/agents`;
  const types = readdirSync(dir).map((name) => name.replace(/\.md$/, '')).filter((type) => agentPath(type) !== undefined);
  return [...new Set(types)].filter((type) => {
    const tools = agentFront(type).split('\n').find((line) => line.startsWith('tools:'));
    return tools !== undefined && !/\b(Write|Bash)\b/.test(tools);
  }).sort();
}
const scriptReadOnly = () => [...(/const READ_ONLY_TYPES = \[([^\]]*)\]/.exec(BODY)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
const READ_ONLY = derivedReadOnly();
// An agent type the script names whose file is absent (a partial adoption) is reported as not installed and left out
// of p1 and k9, so a project that copied only some agents gets a true result for the agents it has.
const installed = (type) => agentPath(type) !== undefined;
const notInstalled = new Set();
const present = (types) => types.filter((type) => (installed(type) ? true : (notInstalled.add(type), false)));
const KIND = { B: 'backend-impl' };
const lane = (id, over) => ({ id, agent_type: KIND[id] ?? 'frontend-impl', files: [`f-${id}`], ...over });
const seat = (id, over) => ({ id, agent_type: lane(id).agent_type, model: 'opus', effort: 'high', files: [`f-${id}`], tail: `TAIL-${id}`, ...over });
const SET = { status: 'DONE', pre: 'PRE-TEXT', verify_tail: 'VERIFY-TAIL', review_tail: 'REVIEW-TAIL', critic_tail: 'CRITIC-TAIL', premise_failures: [], questions: [],
  seats: ['A', 'B'].map((id) => seat(id, {})) };
const BUILD = { mode: 'build', label: LABEL, returns_dir: RD, critic_type: 'reviewer', contract: CONTRACT_FILE, sensitive: false,
  lanes: ['A', 'B'].map((id) => lane(id)), seat_types: ['frontend-impl', 'backend-impl'] };
const CONTINUE = { mode: 'continue', label: LABEL, returns_dir: RD2, critic_type: 'reviewer', brief_file: '/planted/brief.json', contract: CONTRACT_FILE, sensitive: false,
  lanes: ['A', 'B', 'C'].map((id) => lane(id)), seat_types: ['frontend-impl', 'backend-impl'], earlier_returns_dirs: [RD],
  seats: [{ id: 'B', agent_type: 'backend-impl', model: 'opus', effort: 'high', note: 'NOTE-B' }, { id: 'C', agent_type: 'frontend-impl', model: 'sonnet', effort: 'high', note: 'NOTE-C' }],
  prior: { A: '/planted/returns/fix-A.json', Z: '/planted/returns/fix-Z.json' } };
const CONTRACT_ARGS = { mode: 'contract', label: LABEL, critic_type: 'reviewer', task: 'DESIGN-ASK', contract_dir: CONTRACT_DIR };

const fixReturn = (id, over, rd = RD) => ({ status: 'DONE', digest: `digest of seat ${id}`, return_path: FIX_PATH(id, rd), ...over });
const VERIFY_RETURN = { status: 'DONE', digest: 'verify digest planted', return_path: VERIFY_PATH };
const REVIEW_RETURN = { blocking_or_critical: 0, findings: [] };
const CONTRACT_RETURN = { status: 'DONE', digest: 'contract digest planted', contract_path: CONTRACT_PATH,
  lanes: [{ id: 'a', agent_type: 'frontend-impl', files: ['f-a'] }], questions: [] };
const finding = (severity, where, over = {}) => ({ severity, ticket: `T-${severity}`, where, evidence: 'ev', issue: 'is', fix: 'fx', class: 5, pre_existing: false, ...over });
const reviewOf = (...findings) => ({ blocking_or_critical: 0, findings });

// extra: { rd, set, verify, review, critic, closing, verifyClosing, reviewClosing, touch, verifyTouch, contract } override the planted answers.
function table(buildOverrides, extra = {}) {
  const rd = extra.rd ?? RD;
  return {
    'contract:': () => extra.contract ?? CONTRACT_RETURN,
    'critique:': () => ({ ...REVIEW_RETURN, attack_list: [] }),
    'pw:': () => extra.set ?? SET,
    'build:': (label) => { const id = label.split(':')[1]; return id in buildOverrides ? buildOverrides[id] : fixReturn(id, {}, rd); },
    'verify:': () => ('verify' in extra ? extra.verify : { ...VERIFY_RETURN, return_path: `${rd}/verify-${LABEL}.json` }),
    'review:': () => extra.review ?? REVIEW_RETURN,
    'critic:': () => ({ ...(extra.critic ?? REVIEW_RETURN), attack_list: [] }),
    'closing:': () => extra.closing ?? { status: 'DONE', digest: 'closing digest planted', return_path: FIX_PATH('closing-A', rd), paused_count: 0 },
    'verify-closing:': () => ('verifyClosing' in extra ? extra.verifyClosing : { status: 'DONE', digest: 'verify closing digest planted', return_path: `${rd}/verify-${LABEL}-closing.json` }),
    'review-closing:': () => extra.reviewClosing ?? REVIEW_RETURN,
    'touch:': () => extra.touch ?? { status: 'DONE', digest: 'touch digest planted', return_path: FIX_PATH('touch-A', rd), paused_count: 0 },
    'verify-touch:': () => extra.verifyTouch ?? { status: 'DONE', digest: 'verify touch digest planted', return_path: `${rd}/verify-${LABEL}-touch.json` },
  };
}

async function run(args, answers) {
  const calls = [];
  const parallels = [];
  const agent = async (prompt, opts) => {
    calls.push({ label: opts.label, prompt, opts });
    const handler = answers[`${opts.label.split(':')[0]}:`];
    if (typeof handler !== 'function') throw new Error(`no planted answer for ${opts.label}`);
    const ret = handler(opts.label);
    calls[calls.length - 1].ret = ret;
    return ret;
  };
  const parallel = (thunks) => { parallels.push(thunks.length); return Promise.all(thunks.map((t) => t())); };
  const pipeline = async (items, fn) => Promise.all(items.map(fn));
  try {
    const result = await new AsyncFunction('agent', 'phase', 'parallel', 'pipeline', 'args', BODY)(agent, () => {}, parallel, pipeline, args);
    return { calls, parallels, result, error: null };
  } catch (err) {
    return { calls, parallels, result: null, error: err };
  }
}

const labelsOf = (r) => r.calls.map((c) => c.label);
const called = (r, prefix) => r.calls.filter((c) => c.label.startsWith(prefix));
const promptOf = (r, prefix) => (called(r, prefix)[0] ?? { prompt: '' }).prompt;
const optsOf = (r, prefix) => (called(r, prefix)[0] ?? { opts: {} }).opts;
const without = (key, base = BUILD) => { const a = { ...base }; delete a[key]; return a; };
const refusedBefore = (r, prefix) => r.error !== null && called(r, prefix).length === 0;
const refusedAll = (r) => r.error !== null && r.calls.length === 0;
const messageOf = (r) => (r.error ? String(r.error.message) : '');

function stoppedOn(r, id, status) {
  const res = r.result;
  if (!res || called(r, 'verify:').length + called(r, 'review:').length + called(r, 'critic:').length !== 0) return false;
  const entry = (res.paused ?? []).find((p) => p.id === id);
  return typeof res.stopped === 'string' && res.stopped.startsWith('Fix did not finish: ') && res.stopped.includes(id)
    && res.owes_verification === true && Boolean(entry) && entry.status === status && 'digest' in entry && 'return_path' in entry;
}

function maxItemsHits(node, key, hits) {
  if (Array.isArray(node)) { node.forEach((n) => maxItemsHits(n, key, hits)); return hits; }
  if (node === null || typeof node !== 'object') return hits;
  if ('maxItems' in node) hits.push({ key, maxItems: node.maxItems });
  for (const [k, v] of Object.entries(node)) maxItemsHits(v, k, hits);
  return hits;
}

function schemaChecks(r) {
  const hits = r.calls.flatMap((c) => maxItemsHits(c.opts.schema, 'schema', []));
  const banned = ['findings', 'commits', 'out_of_list_files', 'per_item', 'summary_lines', 'premise_failures', 'attack_list'];
  const allowed = { seats: 3, lanes: 3, questions: 5 };
  const critic = optsOf(r, 'critic:').schema ?? {};
  const review = optsOf(r, 'review:').schema ?? {};
  const list = (critic.properties ?? {}).attack_list ?? {};
  return [
    ['h1 no maxItems on findings, commits, out_of_list_files, per_item, summary_lines, premise_failures, attack_list', hits.length > 0 && hits.every((h) => !banned.includes(h.key))],
    ['h2 maxItems only on seats (3), lanes (3) and questions (5), and seats carries it', hits.every((h) => allowed[h.key] === h.maxItems) && hits.some((h) => h.key === 'seats')],
    ['h3 critic schema requires attack_list, an uncapped array of strings; review schema has none', (critic.required ?? []).includes('attack_list')
      && list.type === 'array' && (list.items ?? {}).type === 'string' && !('maxItems' in list) && !('attack_list' in (review.properties ?? {})) && !(review.required ?? []).includes('attack_list')],
  ];
}

function stageChecks(r) {
  const is = (o, type, model) => o.agentType === type && o.model === model && o.effort === 'high';
  const order = labelsOf(r);
  const v = order.indexOf(`verify:${LABEL}`);
  return [
    ['c1 all DONE: verify once, before review and critic', called(r, 'verify:').length === 1 && v >= 0 && v < order.indexOf(`review:${LABEL}`) && v < order.indexOf(`critic:${LABEL}`)],
    ['c2 critic agentType equals args.critic_type', optsOf(r, 'critic:').agentType === 'reviewer'],
    ['c3 stage types, models and efforts kept (pw at its frontmatter tier, the in-round critic and security at sonnet)', is(optsOf(r, 'pw:'), 'prompt-writer', frontModel('prompt-writer')) && is(optsOf(r, 'verify:'), 'verifier', 'sonnet')
      && is(optsOf(r, 'review:'), 'security', 'sonnet') && optsOf(r, 'critic:').model === 'sonnet' && optsOf(r, 'critic:').effort === 'high'],
    ['c4 build seat prompts carry pre, their tail and their exact return_path', SET.seats.every((s) => { const p = promptOf(r, `build:${s.id}`); return p.includes(SET.pre) && p.includes(s.tail) && p.includes(FIX_PATH(s.id)); })],
    ['c5 return carries brief, seats, verify, review and critic', Boolean(r.result) && ['brief', 'seats', 'verify', 'review', 'critic'].every((k) => k in r.result)],
  ];
}

function promptChecks(r, cont) {
  const verify = promptOf(r, 'verify:');
  const critic = promptOf(r, 'critic:');
  const rets = r.calls.map((c) => c.ret).filter((x) => x !== null && typeof x === 'object').map((x) => JSON.stringify(x));
  const writers = [...r.calls, ...cont.calls].filter((c) => /^(build|verify):/.test(c.label));
  const has = (marks) => writers.length > 0 && writers.every((c) => marks.every((m) => c.prompt.includes(m)));
  return [
    ['g1 verify prompt holds every seat digest and return_path', SET.seats.every((s) => verify.includes(`digest of seat ${s.id}`) && verify.includes(FIX_PATH(s.id)))],
    ['g2 verify prompt names its own return file', verify.includes(VERIFY_PATH)],
    ['g3 critic prompt holds the verify digest and return_path', critic.includes(VERIFY_RETURN.digest) && critic.includes(VERIFY_PATH)],
    ['g4 no prompt carries a JSON.stringify of a return', r.calls.every((c) => rets.every((j) => !c.prompt.includes(j)))],
    ['g5 every build and verify prompt, build and continue, says set -o noclobber', has(['set -o noclobber'])],
    ['g6 every build and verify prompt states commit:<sha>, <path>:0 and (anchor: "', has(['commit:<sha>', '<path>:0', '(anchor: "'])],
  ];
}

async function stopChecks() {
  const paused = await run(BUILD, table({ B: fixReturn('B', { status: 'PAUSE' }) }));
  const failed = await run(BUILD, table({ A: fixReturn('A', { status: 'FAILED' }) }));
  const empty = await run(BUILD, table({ B: null }));
  return [
    ['a1 PAUSE seat: no verify, review or critic call', paused.calls.length > 0 && labelsOf(paused).every((l) => /^(pw|build):/.test(l))],
    ['a2 PAUSE seat: stopped, paused with digest and return_path, owes_verification', stoppedOn(paused, 'B', 'PAUSE')],
    ['b1 FAILED seat stops the line the same way', stoppedOn(failed, 'A', 'FAILED')],
    ['b2 null seat return stops the line the same way', stoppedOn(empty, 'B', (empty.result?.paused ?? []).find((p) => p.id === 'B')?.status) && empty.result.paused.length === 1],
  ];
}

function verifyStopped(r, status, verifyNull) {
  const res = r.result;
  if (!res || called(r, 'review:').length + called(r, 'critic:').length !== 0) return false;
  const pointerOk = verifyNull ? res.verify === null : (res.verify ?? {}).status === status && res.verify.return_path === VERIFY_PATH;
  return res.stopped === `Verify did not finish: ${status}` && res.owes_verification === true && 'seats' in res && pointerOk;
}

async function verifyStopChecks() {
  const out = [];
  for (const [n, status, ret] of [[1, 'PAUSE', { ...VERIFY_RETURN, status: 'PAUSE' }], [2, 'FAILED', { ...VERIFY_RETURN, status: 'FAILED' }], [3, 'NO RETURN', null]]) {
    const r = await run(BUILD, table({}, { verify: ret }));
    out.push([`v${n} verify ${status}: stopped "Verify did not finish: ${status}", owes_verification, seats, no review or critic call`, verifyStopped(r, status, ret === null)]);
  }
  return out;
}

async function argChecks() {
  const cases = [['d1 missing critic_type', without('critic_type')], ['d2 missing mode', without('mode')], ['d3 missing label', without('label')],
    ['d4 relative returns_dir', { ...BUILD, returns_dir: 'planted/returns' }]];
  const out = [];
  for (const [name, args] of cases) {
    const r = await run(args, table({}));
    out.push([`${name}: throws before any agent call`, r.error !== null && r.calls.length === 0]);
  }
  return out;
}

async function contractChecks() {
  const long = await run(BUILD, table({ A: fixReturn('A', { digest: 'x'.repeat(2001) }) }));
  const edge = await run(BUILD, table({ A: fixReturn('A', { digest: 'x'.repeat(2000) }) }));
  const path = await run(BUILD, table({ A: fixReturn('A', { return_path: `${RD}/elsewhere.json` }) }));
  const msg = messageOf(long);
  return [
    ['e1 digest of 2,001 characters throws naming label and length', msg.includes('fix:A') && msg.includes('2001') && called(long, 'verify:').length === 0],
    ['e2 digest of exactly 2,000 characters passes', edge.error === null && called(edge, 'verify:').length === 1],
    ['f1 return_path other than <returns_dir>/fix-<id>.json throws', path.error !== null && called(path, 'verify:').length === 0],
  ];
}

async function continueChecks(r) {
  const fixes = called(r, 'build:');
  const verify = promptOf(r, 'verify:');
  const onlyVerify = await run({ ...CONTINUE, seats: [] }, table({}, { rd: RD2 }));
  const none = await run({ ...CONTINUE, seats: [], prior: {} }, table({}, { rd: RD2 }));
  const onlyPrompt = promptOf(onlyVerify, 'verify:');
  return [
    ['i1 continue: no prompt-writer call', r.calls.length > 0 && called(r, 'pw:').length === 0],
    ['i2 continue: only args.seats run', fixes.map((c) => c.label).sort().join(',') === 'build:B,build:C'],
    ['i3 continue: seat prompts name brief_file, seat id and note', CONTINUE.seats.every((s) => { const p = promptOf(r, `build:${s.id}`); return p.includes(CONTINUE.brief_file) && p.includes(`"${s.id}"`) && p.includes(s.note) && p.includes(FIX_PATH(s.id, RD2)); })],
    ['i4 continue: verify prompt names every prior return path', Object.values(CONTINUE.prior).every((p) => verify.includes(p)) && verify.includes(FIX_PATH('B', RD2))],
    ['l1 continue with seats [] and a prior: no build call, one verify call naming every prior path', onlyVerify.error === null && called(onlyVerify, 'build:').length === 0
      && called(onlyVerify, 'verify:').length === 1 && Object.values(CONTINUE.prior).every((p) => onlyPrompt.includes(p))],
    ['l2 continue with seats [] and prior {}: throws before any call', none.error !== null && none.calls.length === 0],
  ];
}

async function guardChecks() {
  const twice = await run(BUILD, table({}, { set: { ...SET, seats: [seat('A', {}), seat('A', { tail: 'TAIL-A2' })] } }));
  const twiceCont = await run({ ...CONTINUE, seats: [CONTINUE.seats[0], CONTINUE.seats[0]] }, table({}, { rd: RD2 }));
  const inside = await run({ ...CONTINUE, returns_dir: RD }, table({}));
  const dotted = await run({ ...CONTINUE, prior: { A: `${RD2}/../returns-2/fix-A.json` } }, table({}, { rd: RD2 }));
  const sibling = await run({ ...CONTINUE, returns_dir: RD, earlier_returns_dirs: ['/planted/returns-old'], prior: { A: '/planted/returns-old/fix-A.json' } }, table({}));
  const fresh = [];
  const cont = [];
  for (const type of READ_ONLY) {
    const f = await run(BUILD, table({}, { set: { ...SET, seats: [seat('A', {}), seat('B', { agent_type: type })] } }));
    const c = await run({ ...CONTINUE, seats: [CONTINUE.seats[0], { ...CONTINUE.seats[1], agent_type: type }] }, table({}, { rd: RD2 }));
    fresh.push(refusedBefore(f, 'build:') && messageOf(f).includes('"B"') && messageOf(f).includes(type));
    cont.push(c.error !== null && c.calls.length === 0 && messageOf(c).includes('"C"') && messageOf(c).includes(type));
  }
  return [
    ['n1 a set with two seats of id A throws before any build call', refusedBefore(twice, 'build:')],
    ['n2 continue seats with a repeated id throw before any call', twiceCont.error !== null && twiceCont.calls.length === 0],
    ['m1 build: each read-only seat type throws naming seat and type before any build call', fresh.every(Boolean)],
    ['m2 continue: each read-only seat type throws naming seat and type before any call', cont.every(Boolean)],
    ['o1 continue whose returns_dir holds a prior path throws before any call', inside.error !== null && inside.calls.length === 0],
    ['o2 a prior path with a dot segment throws before any call', dotted.error !== null && dotted.calls.length === 0],
    ['o3 a sibling folder (/planted/returns-old) is not inside /planted/returns', sibling.error === null && called(sibling, 'verify:').length === 1],
  ];
}

async function sequentialChecks() {
  const r = await run({ ...BUILD, sequential: true }, table({}));
  const stop = await run({ ...BUILD, sequential: true }, table({ A: fixReturn('A', { status: 'PAUSE' }) }));
  const first = promptOf(r, 'build:A');
  const second = promptOf(r, 'build:B');
  return [
    ['j1 sequential: second seat carries first digest and return_path', second.includes('digest of seat A') && second.includes(FIX_PATH('A'))],
    ['j2 sequential: first seat carries no later digest', first !== '' && !first.includes('digest of seat B')],
    ['j3 sequential: seat A PAUSE, build:B never called, B listed NOT RUN, no verify call', called(stop, 'build:B').length === 0 && stoppedOn(stop, 'B', 'NOT RUN')],
  ];
}

async function earlierChecks() {
  const cont = (over) => run({ ...CONTINUE, seats: [CONTINUE.seats[0]], prior: {}, ...over }, table({}, { rd: over.returns_dir ?? RD2 }));
  const same = await cont({ returns_dir: RD, earlier_returns_dirs: [RD] });
  const nested = await cont({ returns_dir: `${RD}/run2`, earlier_returns_dirs: [RD] });
  const holds = await cont({ returns_dir: '/planted', earlier_returns_dirs: [RD] });
  const absent = await run({ ...without('earlier_returns_dirs', CONTINUE), seats: [CONTINUE.seats[0]], prior: {} }, table({}, { rd: RD2 }));
  const empty = await cont({ earlier_returns_dirs: [] });
  const sibling = await cont({ returns_dir: RD2, earlier_returns_dirs: [RD] });
  return [
    ['q1 continue, seats [B], prior {}, returns_dir equal to its earlier folder: throws before any call', refusedAll(same)],
    ['q2 a returns_dir inside an earlier folder throws before any call', refusedAll(nested)],
    ['q3 a returns_dir that holds an earlier folder throws before any call', refusedAll(holds)],
    ['q4 continue without earlier_returns_dirs, or with [], throws before any call', refusedAll(absent) && refusedAll(empty)],
    ['q5 a sibling earlier folder (/planted/returns beside /planted/returns-2) runs normally', sibling.error === null && called(sibling, 'verify:').length === 1],
  ];
}

async function seatTypeChecks(ok) {
  const infra = await run(BUILD, table({}, { set: { ...SET, seats: [seat('A', {}), seat('B', { agent_type: 'infra-impl' })] } }));
  const outside = await run({ ...CONTINUE, seats: [CONTINUE.seats[0], { ...CONTINUE.seats[1], agent_type: 'infra-impl' }] }, table({}, { rd: RD2 }));
  const text = await run({ ...BUILD, seat_types: 'frontend-impl' }, table({}));
  const readOnly = await run({ ...BUILD, seat_types: ['frontend-impl', 'backend-impl', 'reviewer'] }, table({}));
  const reordered = await run({ ...BUILD, seat_types: ['backend-impl', 'frontend-impl'] }, table({}));
  const msg = messageOf(infra);
  return [
    ['r1 build: a SET seat B of type infra-impl throws before any build call, naming "B" and infra-impl', refusedBefore(infra, 'build:') && msg.includes('"B"') && msg.includes('infra-impl')],
    ['r2 continue: a seat type outside seat_types throws before any call', refusedAll(outside)],
    ['r3 seat_types given as the string frontend-impl throws before any call', refusedAll(text)],
    ['r4 seat_types holding the read-only type reviewer throws before any call', refusedAll(readOnly)],
    ['r5 the pw prompt lists the allowed seat types joined by ", ", in the order given', promptOf(ok, 'pw:').includes('Allowed seat agent types: frontend-impl, backend-impl.')
      && promptOf(reordered, 'pw:').includes('Allowed seat agent types: backend-impl, frontend-impl.')],
  ];
}

async function pathChecks() {
  const space = await run({ ...BUILD, returns_dir: '/planted/ret urns' }, table({}));
  const subst = await run({ ...BUILD, returns_dir: '/planted/r$(id)' }, table({}));
  const semi = await run({ ...CONTINUE, brief_file: '/planted/b;x.json' }, table({}, { rd: RD2 }));
  const writer = await run({ ...BUILD, critic_type: 'frontend-impl' }, table({}));
  return [
    ['s1 a returns_dir holding a space throws before any call', refusedAll(space)],
    ['s2 a returns_dir holding $( throws before any call', refusedAll(subst)],
    ['s3 a continue brief_file holding ; throws before any call', refusedAll(semi)],
    ['t1 a critic_type that can write (frontend-impl) throws before any call', refusedAll(writer)],
  ];
}

function shapeChecks(ok, cont) {
  const verifies = [...called(ok, 'verify:'), ...called(cont, 'verify:')];
  return [
    ['u1 every verify prompt states paused_items: [{item, reason}]', verifies.length === 2 && verifies.every((c) => c.prompt.includes('paused_items: [{item, reason}]'))],
    ['p1 READ_ONLY_TYPES equals the types whose agent file tools line holds neither Write nor Bash', READ_ONLY.length > 0 && present(scriptReadOnly()).join(',') === READ_ONLY.join(',')],
  ];
}

// ---- the contract-first round (k1 to k16) ----

const phaseTitles = () => [...((/phases:\s*\[(.*?)\]/.exec(SOURCE) || [])[1] ?? '').matchAll(/title:\s*'([^']+)'/g)].map((m) => m[1].toLowerCase());
const seatOrder = () => {
  const m = /^Seat order: (.+)$/m.exec(readOrEmpty(ROUND_MD));
  return m ? m[1].split(',').map((t) => t.trim()).filter((t) => t !== 'release') : null;
};

// Flat means: a root object whose properties are scalars, arrays of scalars, or arrays of items; an item holds only scalars
// and arrays of scalars. An object inside an item, an array of arrays and an object property are all refused.
const isScalar = (n) => n !== null && typeof n === 'object' && ['string', 'integer', 'number', 'boolean'].includes(n.type);
function itemDefects(key, item) {
  return Object.entries(item.properties ?? {})
    .filter(([, v]) => !isScalar(v) && !(v.type === 'array' && isScalar(v.items)))
    .map(([k]) => `${key}.${k}: an object or a nested array inside an item`);
}
function flatDefects(schema) {
  if (schema === null || typeof schema !== 'object' || schema.type !== 'object') return ['the root is not an object'];
  return Object.entries(schema.properties ?? {}).flatMap(([key, node]) => {
    if (isScalar(node)) return [];
    if (node.type !== 'array') return [`${key}: a nested ${node.type}`];
    if (isScalar(node.items)) return [];
    return node.items && node.items.type === 'object' ? itemDefects(key, node.items) : [`${key}: an array of arrays`];
  });
}
const PLANTED_NESTED = [
  { type: 'object', properties: { inner: { type: 'object', properties: { x: { type: 'string' } } } } },
  { type: 'object', properties: { grid: { type: 'array', items: { type: 'array', items: { type: 'string' } } } } },
  { type: 'object', properties: { rows: { type: 'array', items: { type: 'object', properties: { cell: { type: 'object', properties: {} } } } } } },
];

async function laneChecks() {
  const noContract = await run(without('contract'), table({}));
  const relative = await run({ ...BUILD, contract: 'planted/contract.md' }, table({}));
  const retired = await run({ ...BUILD, mode: 'fresh', task: 'TASK-TEXT' }, table({}));
  const shared = await run({ ...BUILD, lanes: [lane('A', { files: [EN_JSON] }), lane('B', { files: [EN_JSON, 'f-B'] })] }, table({}));
  const drift = await run(BUILD, table({}, { set: { ...SET, seats: [seat('A', { files: ['f-A', 'f-extra'] }), seat('B', {})] } }));
  const set3 = { ...SET, seats: ['a', 'b', 'c'].map((id) => seat(id, {})) };
  const three = await run({ ...BUILD, lanes: ['a', 'b', 'c'].map((id) => lane(id)) }, table({}, { set: set3 }));
  const sharedMsg = messageOf(shared);
  const refusedLane = async (over) => refusedAll(await run({ ...BUILD, lanes: [lane('A', over), lane('B')] }, table({})));
  const badLanes = [{ files: ['web/e2e/.env.test.local'] }, { files: ['.env'] }, { files: ['docs/credentials.md'] }, { files: ['../x.ts'] },
    { files: ['a b.ts'] }, { files: ['a//b.ts'] }, { files: [] }, { agent_type: 'verifier' }, { agent_type: 'infra-impl' }];
  const refusals = await Promise.all(badLanes.map(refusedLane));
  const four = await run({ ...BUILD, lanes: ['A', 'B', 'C', 'D'].map((id) => lane(id)) }, table({}));
  const route = await run({ ...BUILD, lanes: [lane('A', { files: ['src/app/(account)/[id]/page.tsx'] }), lane('B')] }, table({}, { set: { ...SET, seats: [seat('A', { files: ['src/app/(account)/[id]/page.tsx'] }), seat('B', {})] } }));
  return [
    ['k2 mode build without a contract, or with a relative one, throws before any call; the retired mode fresh says retired',
      refusedAll(noContract) && refusedAll(relative) && refusedAll(retired) && messageOf(retired).includes('retired')],
    ['k3 two lanes sharing en.json throw before any call naming both ids; a brief seat whose files differ from its lane throws before any build call; an .env or credentials file, a dot segment, a space, an empty list, a non-builder or unlisted type, or a fourth lane is refused; a Next.js route path is accepted',
      refusedAll(shared) && sharedMsg.includes('"A"') && sharedMsg.includes('"B"') && sharedMsg.includes(EN_JSON) && refusedBefore(drift, 'build:')
      && refusals.every(Boolean) && refusedAll(four) && route.error === null],
    ['k4 three disjoint lanes make one parallel call of three thunks, labels build:a, build:b, build:c',
      three.error === null && three.parallels.filter((n) => n === 3).length === 1 && ['a', 'b', 'c'].every((id) => called(three, `build:${id}`).length === 1)],
  ];
}

// stopping rule item 3 (a MAJOR or above returns next, no closing) and item 7 (the closing review
// reopens the lane on class 2, 3 or 4 at any severity, or class 1 or 5 at MAJOR or above; its MINORs go to one touch seat).
async function closingChecks() {
  const count = (r, p) => called(r, p).length;
  const major = await run(BUILD, table({}, { review: reviewOf(finding('MAJOR', 'f-A:3', { class: 3 })) }));
  const two = await run(BUILD, table({}, { review: reviewOf(finding('MINOR', 'f-A:3')), critic: reviewOf(finding('MINOR', 'f-B:9')) }));
  const reopen = await run(BUILD, table({}, { review: reviewOf(finding('MINOR', 'f-A:3')), reviewClosing: reviewOf(finding('MINOR', 'f-A:4', { class: 3 })) }));
  const touch = await run(BUILD, table({}, { review: reviewOf(finding('MINOR', 'f-A:3')), reviewClosing: reviewOf(finding('MINOR', 'f-A:4')) }));
  const paused = await run(BUILD, table({}, { review: reviewOf(finding('MINOR', 'f-A:3')), closing: { status: 'PAUSE', digest: 'p', return_path: FIX_PATH('closing-A'), paused_count: 1 } }));
  const pre = await run(BUILD, table({}, { critic: reviewOf(finding('MAJOR', 'f-B:2', { class: 4, pre_existing: true })) }));
  const touchPaused = await run(BUILD, table({}, { review: reviewOf(finding('MINOR', 'f-A:3')), reviewClosing: reviewOf(finding('MINOR', 'f-A:4')), touch: { status: 'PAUSE', digest: 'p', return_path: FIX_PATH('touch-A'), paused_count: 1 } }));
  const order = labelsOf(touch);
  const three = (r) => count(r, 'closing:') === 1 && count(r, 'verify-closing:') === 1 && count(r, 'review-closing:') === 1;
  return [
    ['k6a one class-3 MAJOR gives no closing call and returns next with that finding', count(major, 'closing:') === 0 && (major.result?.next?.findings ?? []).length === 1],
    ['k6b a class-5 MINOR in review and one in critic give one closing (naming both), one verify-closing and one review-closing, then closing set and no reopen',
      three(two) && promptOf(two, 'closing:').includes('f-A:3') && promptOf(two, 'closing:').includes('f-B:9') && two.result?.closing !== undefined && two.result?.reopen === undefined && two.result?.stopped === undefined],
    ['k6c a class-3 MINOR from review-closing returns reopen with it and runs no touch seat', (reopen.result?.reopen?.findings ?? []).length === 1 && count(reopen, 'touch:') === 0],
    ['k6d a class-5 MINOR from review-closing gives one touch and one verify-touch, the last label, with no review after it',
      count(touch, 'touch:') === 1 && count(touch, 'verify-touch:') === 1 && order[order.length - 1] === `verify-touch:${LABEL}` && touch.result?.touch?.verify?.return_path === `${RD}/verify-${LABEL}-touch.json`],
    ['k6e a PAUSE closing stops before verify-closing', count(paused, 'closing:') === 1 && count(paused, 'verify-closing:') === 0 && String(paused.result?.stopped).startsWith('Closing did not finish')],
    ['k6f a pre_existing class-4 MAJOR returns next with no closing', count(pre, 'closing:') === 0 && (pre.result?.next?.findings ?? []).length === 1],
    ['k6g a PAUSE touch seat stops with "Closing did not finish: touch" before verify-touch', count(touchPaused, 'verify-touch:') === 0 && String(touchPaused.result?.stopped).startsWith('Closing did not finish: touch')],
  ];
}

// stopping rule item 1 (nothing is dropped or deferred past its release): a closing or touch seat that
// returns DONE with an item in paused_items must not leave a releasable result. The script has no file system, so the seat's pointer
// carries paused_count and the script stops the round on any count above 0, or on a count that is missing or not a whole number.
const ledgerStopped = /^Closing did not finish: [A-Za-z0-9_., :-]+$/;
const lanePointer = (id, extra) => ({ status: 'DONE', digest: `${id} digest planted`, return_path: FIX_PATH(id), ...extra });

async function pausedChecks() {
  const count = (r, p) => called(r, p).length;
  const bothLanes = { review: reviewOf(finding('MINOR', 'f-A:3')), critic: reviewOf(finding('MINOR', 'f-B:9')) };
  const touchWith = (paused) => ({ ...bothLanes, reviewClosing: reviewOf(finding('MINOR', 'f-A:4')), touch: lanePointer('touch-A', paused) });
  const closingLeft = await run(BUILD, table({}, { ...bothLanes, closing: lanePointer('closing-A', { paused_count: 1 }) }));
  const touchLeft = await run(BUILD, table({}, touchWith({ paused_count: 1 })));
  const badCounts = [{}, { paused_count: -1 }, { paused_count: 1.5 }, { paused_count: '0' }];
  const closingBad = await Promise.all(badCounts.map((c) => run(BUILD, table({}, { ...bothLanes, closing: lanePointer('closing-A', c) }))));
  const touchBad = await Promise.all(badCounts.map((c) => run(BUILD, table({}, touchWith(c)))));
  const text = (r) => String(r.result?.stopped);
  const closingStop = closingLeft.result ?? {};
  const failsClosed = (runs, stage) => runs.every((r) => r.error !== null && messageOf(r).includes('paused_count') && count(r, `verify-${stage}:`) === 0);
  const schemaOf = (r, p) => optsOf(r, p).schema ?? {};
  const requires = (r, p) => (schemaOf(r, p).required ?? []).includes('paused_count') && (schemaOf(r, p).properties ?? {}).paused_count?.type === 'integer';
  const told = (r, p) => promptOf(r, p).includes('paused_count') && promptOf(r, p).includes('status PAUSE, never DONE');
  return [
    ['k14a a closing seat that returns DONE with paused_count 1 stops the round: "Closing did not finish", owes_verification, no verify-closing or review-closing call, no touch seat, text citing item 1 and in the charset ledger.mjs round recognizes',
      count(closingLeft, 'closing:') === 1 && count(closingLeft, 'verify-closing:') === 0 && count(closingLeft, 'review-closing:') === 0 && count(closingLeft, 'touch:') === 0
      && ledgerStopped.test(text(closingLeft)) && text(closingLeft).includes('closing-A returned paused_count 1') && text(closingLeft).includes('item 1') && closingStop.owes_verification === true && closingStop.closing?.seat?.paused_count === 1],
    ['k14b a touch seat that returns DONE with paused_count 1 stops the round: "Closing did not finish: touch", owes_verification, no verify-touch call, text in the ledger charset',
      count(touchLeft, 'touch:') === 1 && count(touchLeft, 'verify-touch:') === 0 && text(touchLeft).startsWith('Closing did not finish: touch') && ledgerStopped.test(text(touchLeft))
      && text(touchLeft).includes('touch-A returned paused_count 1') && text(touchLeft).includes('item 1') && touchLeft.result?.owes_verification === true && touchLeft.result?.touch?.seat?.paused_count === 1],
    ['k14c a closing or touch pointer whose paused_count is missing, negative, fractional or a string throws naming paused_count before any verify call', failsClosed(closingBad, 'closing') && failsClosed(touchBad, 'touch')],
    ['k14d the closing and touch seats are told that a paused item makes status PAUSE, never DONE, and their schema requires an integer paused_count; the build and verify schemas do not carry it',
      told(closingLeft, 'closing:') && told(touchLeft, 'touch:') && requires(closingLeft, 'closing:') && requires(touchLeft, 'touch:')
      && !('paused_count' in (schemaOf(closingLeft, 'build:').properties ?? {})) && !('paused_count' in (schemaOf(closingLeft, 'verify:').properties ?? {}))],
  ];
}

// stopping rule item 8: every review prompt follows the change into what it reaches, and every finding carries its class.
async function reachChecks() {
  const r = await run(BUILD, table({}, { review: reviewOf(finding('MINOR', 'f-A:3')) }));
  const marks = ['callers and consumers', 'data model', 'security boundaries', 'PRE-EXISTING', 'item 8'];
  const prompts = ['review:', 'critic:', 'review-closing:'].map((p) => promptOf(r, p));
  const items = (p) => ((optsOf(r, p).schema ?? {}).properties?.findings?.items ?? {});
  const requires = (p) => ['class', 'pre_existing'].every((k) => (items(p).required ?? []).includes(k) && k in (items(p).properties ?? {}));
  return [
    ['k12 the review, critic and review-closing prompts name callers and consumers, data model, security boundaries, PRE-EXISTING and item 8', prompts.every((t) => t !== '' && marks.every((m) => t.includes(m)))],
    ['k13 the REVIEW and CRITIC finding items require class and pre_existing', requires('review:') && requires('critic:')],
  ];
}

function flatCheck(runs) {
  const schemas = runs.flatMap((r) => r.calls.map((c) => c.opts.schema)).filter((s) => s !== undefined);
  const has = (key) => schemas.some((s) => key in (s.properties ?? {}));
  const seen = ['seats', 'return_path', 'contract_path', 'attack_list', 'findings'].every(has);
  const real = schemas.every((s) => flatDefects(s).length === 0);
  const control = PLANTED_NESTED.every((s) => flatDefects(s).length > 0);
  return [['k7 every schema literal passed to agent() (SET, POINTER, REVIEW, CRITIC, CONTRACT_POINTER) is flat; the walker refuses three planted nestings', schemas.length > 0 && seen && real && control]];
}

const SELF_CHECK = 'JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"))';
const PAUSE_SENTENCE = 'A question the contract does not answer is PAUSE with the question, never a choice.';
function promptDisciplineChecks(runs) {
  const builds = runs.flatMap((r) => [...called(r, 'build:'), ...called(r, 'closing:')]);
  const tdd = runs.flatMap((r) => [...called(r, 'build:'), ...called(r, 'closing:'), ...called(r, 'touch:'), ...called(r, 'pw:')]);
  const all = runs.flatMap((r) => r.calls);
  const labels = all.map((c) => c.label);
  const mutants = !labels.some((l) => l.startsWith('mutants:')) && !/['"`]mutants:/.test(SOURCE);
  const liveSeen = ['contract:', 'build:', 'verify:', 'closing:'].every((p) => labels.some((l) => l.startsWith(p)));
  return [
    ['k5 no label starts with mutants:, in any mode and in the source, while contract, build, verify and closing labels were all seen', mutants && liveSeen],
    ['k8 every build and closing prompt carries the node -e self-check of its own return file and the PAUSE sentence',
      builds.length >= 5 && builds.every((c) => c.prompt.includes(SELF_CHECK) && c.prompt.includes('echo "EXIT=$?"') && c.prompt.includes(PAUSE_SENTENCE) && c.prompt.includes('gate lock'))],
    ['k17 every build, closing and touch prompt and the brief-set prompt carry the two-commit TDD rule (test commit alone, then the change)',
      tdd.length >= 6 && tdd.every((c) => c.prompt.includes('The two-commit rule for agent work') && c.prompt.includes('commit the test alone'))],
  ];
}

function tierChecks(runs, tables) {
  // critic: and review: are the two in-round overrides (k10); critique: is the contract critic, run at opus on any critic
  // type (k11); build: seats take the model the brief set or args.seats names.
  const overrides = ['critic:', 'critique:', 'review:', 'review-closing:', 'build:'];
  const literal = runs.flatMap((r) => r.calls).filter((c) => !overrides.some((o) => c.label.startsWith(o)) && agentPath(c.opts.agentType) !== undefined);
  const wrong = literal.filter((c) => c.opts.model !== frontModel(c.opts.agentType));
  const pairs = [...SOURCE.matchAll(/agentType:\s*'([a-z-]+)',\s*model:\s*'(haiku|sonnet|opus)'/g)];
  const tableOk = tables.length > 0 && tables.filter(([type]) => present([type]).length > 0).every(([type, model]) => frontModel(type) === model);
  return [['k9 every agent() call with an agentType has the model of that agent\'s frontmatter (the critic and security overrides are k10), literal pairs in the source and the model tables included',
    literal.length >= 5 && wrong.length === 0 && pairs.filter((m) => present([m[1]]).length > 0).every((m) => frontModel(m[1]) === m[2]) && tableOk]];
}

function tableEntries(name) {
  const body = (new RegExp(`const ${name} = \\{([^}]*)\\}`).exec(BODY) || [])[1] ?? '';
  return [...body.matchAll(/'?([a-z-]+)'?:\s*'(haiku|sonnet|opus)'/g)].map((m) => [m[1], m[2]]);
}

async function overrideChecks() {
  const plain = await run(without('sensitive'), table({}));
  const plainCont = await run(without('sensitive', CONTINUE), table({}, { rd: RD2 }));
  const sens = await run({ ...BUILD, sensitive: true }, table({}));
  const off = await run({ ...BUILD, sensitive: false }, table({}));
  const bad = await run({ ...BUILD, sensitive: 'yes' }, table({}));
  const based = await run({ ...BUILD, base: 'abc1234' }, table({}));
  const badBase = await run({ ...BUILD, base: 'main' }, table({}));
  const scoped = (r, p) => promptOf(r, p).startsWith("Scope: this round's commits (") && promptOf(r, p).includes('stopping rule item 8');
  return [['k10 critic runs at sonnet and review at opus only when args.sensitive is true; both prompts open with the scoped-review paragraph, naming <base>..HEAD when args.base is given; a build or continue run without sensitive, a non-boolean sensitive or a base that is not a sha throws before any call',
    optsOf(off, 'review:').model === 'sonnet' && optsOf(sens, 'review:').model === 'opus' && refusedAll(plain) && refusedAll(plainCont)
    && [off, sens].every((r) => optsOf(r, 'critic:').model === 'sonnet' && scoped(r, 'critic:') && scoped(r, 'review:')) && refusedAll(bad)
    && ['review:', 'critic:', 'verify:'].every((p) => promptOf(based, p).includes('abc1234..HEAD')) && !promptOf(off, 'review:').includes('..HEAD') && refusedAll(badBase)]];
}

async function contractModeChecks() {
  const c = await run(CONTRACT_ARGS, table({}));
  const sup = await run({ ...CONTRACT_ARGS, contract_type: 'integration-lead' }, table({}));
  const elsewhere = await run(CONTRACT_ARGS, table({}, { contract: { ...CONTRACT_RETURN, contract_path: '/planted/other.md' } }));
  const noDir = await run(without('contract_dir', CONTRACT_ARGS), table({}));
  const v2Path = `${CONTRACT_DIR}/contract-${LABEL}-v2.md`;
  const v2 = await run({ ...CONTRACT_ARGS, version: 2, prior_contract: CONTRACT_PATH }, table({}, { contract: { ...CONTRACT_RETURN, contract_path: v2Path } }));
  const v2Bare = await run({ ...CONTRACT_ARGS, version: 2 }, table({}));
  const pausedC = await run(CONTRACT_ARGS, table({}, { contract: { ...CONTRACT_RETURN, status: 'PAUSE' } }));
  const res = c.result ?? {};
  return [['k11 mode contract runs contract: then critique: and returns { phase, contract_path, critic } with no build call; the designer and the integration lead are opus; a contract_path other than the planned one throws before critique; version 2 needs prior_contract and writes the -v2 file; a PAUSE contract stops before critique',
    refusedAll(v2Bare) && v2.error === null && v2.result.contract_path === v2Path && promptOf(v2, 'contract:').includes(v2Path) && promptOf(v2, 'contract:').includes(CONTRACT_PATH)
    && called(pausedC, 'critique:').length === 0 && String(pausedC.result.stopped).startsWith('Contract did not finish') &&
    c.error === null && labelsOf(c).join(',') === `contract:${LABEL},critique:${LABEL}` && res.phase === 'contract' && res.contract_path === CONTRACT_PATH && 'critic' in res
    && optsOf(c, 'contract:').agentType === 'uiux-designer' && optsOf(c, 'contract:').model === 'opus' && promptOf(c, 'contract:').includes(CONTRACT_PATH)
    && promptOf(c, 'critique:').includes(CONTRACT_PATH) && optsOf(c, 'critique:').agentType === 'reviewer' && optsOf(c, 'critique:').model === 'opus'
    && optsOf(sup, 'contract:').agentType === 'integration-lead' && optsOf(sup, 'contract:').model === 'opus'
    && refusedBefore(elsewhere, 'critique:') && refusedAll(noDir)]];
}

// A measured incident: a contract seat wrote a complete contract and then failed its return five times on a 2,001 character
// digest, and the workflow died before the critic. Seats are asked for a margin under the cap, and a seat whose return fails stops the
// round with the contract path to read, never a crash.
async function digestMarginChecks() {
  const c = await run(CONTRACT_ARGS, table({}));
  const ok = await run(BUILD, table({}));
  const failing = { ...table({}), 'contract:': () => { throw new Error('StructuredOutput retry cap (5) exceeded: digest 2001 characters'); } };
  const failed = await run(CONTRACT_ARGS, failing);
  const stopped = String((failed.result ?? {}).stopped);
  return [
    ['m3 the contract seat and every build seat are asked for a digest of at most 1800 characters, the cap stays 2000',
      promptOf(c, 'contract:').includes('at most 1800 characters') && promptOf(ok, 'build:A').includes('at most 1800 characters')
      && !promptOf(c, 'contract:').includes('at most 2000 characters')],
    ['m4 a contract seat whose return fails stops the round without a critique, naming the contract path to read',
      failed.error === null && called(failed, 'critique:').length === 0 && stopped.startsWith('Contract seat failed its return')
      && stopped.includes(CONTRACT_PATH) && (failed.result ?? {}).contract_path === CONTRACT_PATH],
  ];
}

// A measured incident: two contract versions asserted expected outputs their own mechanism could not produce,
// and neither the writer nor the six critic attacks recomputed them. The critic gains a seventh attack, derive, rated by effect,
// and the contract seat fills a mechanism section that derives each expected output from a cited probe.
const TEMPLATE_MD = `${REPO}/.claude/skills/deliver/templates/round-contract.md`;
async function deriveChecks() {
  const c = await run(CONTRACT_ARGS, table({}));
  const critique = promptOf(c, 'critique:');
  const template = existsSync(TEMPLATE_MD) ? readFileSync(TEMPLATE_MD, 'utf8') : '';
  return [
    ['k15a the contract critic runs seven attacks, the seventh "derive" recomputing each expected output from the stated mechanism, CRITICAL when it flips a gate verdict',
      critique.includes('seven attacks') && !critique.includes('six attacks') && critique.includes('7 derive') && critique.includes('flip a gate')],
    ['k15b the contract seat fills the Mechanism, probes and self-test walk section for a non-screen contract',
      promptOf(c, 'contract:').includes('Mechanism, probes and self-test walk')],
    ['k15c the round contract template carries the Mechanism, probes and self-test walk section',
      /^## Mechanism, probes and self-test walk$/m.test(template)],
    // A blinded proof run on a second contract version found the per-site count but read the loader outputs as derived, missing module identity.
    ['k15d the derive attack makes an output that needs runtime behavior the contract may not run, asserted rather than asked, a finding',
      critique.includes('asserted rather than written as a question') && critique.includes('module loading and caching')],
    // A measured incident: a read-only probe let three contracts state harness behavior
    // (a mock reset, a token helper, a fixture seed) that no one ran. A harness-dependent output is run at the pins with its
    // log path, or marked BUILDER PROBE, and text carried from an earlier version is held to the same rule.
    ['k16a the contract seat runs every harness-dependent expected output at the pins with its log path, or marks it BUILDER PROBE, carried text included',
      promptOf(c, 'contract:').includes('BUILDER PROBE') && promptOf(c, 'contract:').includes('log path')
      && promptOf(c, 'contract:').includes('carried from an earlier version')
      && !promptOf(c, 'contract:').includes('derived by a cited read-only probe at the pins')],
    ['k16b the round contract template derives a harness-dependent output from a run or a BUILDER PROBE mark, never from a read alone',
      template.includes('BUILDER PROBE') && !template.includes('read-only probe at the pins, verbatim')],
  ];
}

async function main() {
  const ok = await run(BUILD, table({}));
  const cont = await run(CONTINUE, table({}, { rd: RD2 }));
  const checks = [...await stopChecks(), ...stageChecks(ok), ...await argChecks(), ...await contractChecks(),
    ...promptChecks(ok, cont), ...schemaChecks(ok), ...await continueChecks(cont), ...await sequentialChecks(),
    ...await verifyStopChecks(), ...await guardChecks(), ...await earlierChecks(), ...await seatTypeChecks(ok),
    ...await pathChecks(), ...shapeChecks(ok, cont)];
  const phases = phaseTitles();
  const order = seatOrder();
  checks.push(['k1 meta.phases titles equal the Seat order line of round.md minus release', order !== null && phases.length > 0 && phases.join(',') === order.join(',')]);
  const closing = await run(BUILD, table({}, { review: reviewOf(finding('MINOR', 'f-A:3')) }));
  const contractRun = await run(CONTRACT_ARGS, table({}));
  const supRun = await run({ ...CONTRACT_ARGS, contract_type: 'integration-lead' }, table({}));
  checks.push(...await laneChecks(), ...promptDisciplineChecks([ok, cont, closing, contractRun]), ...await closingChecks(), ...await pausedChecks(), ...await reachChecks());
  checks.push(...flatCheck([ok, closing, contractRun]), ...tierChecks([ok, cont, closing, contractRun, supRun], [...tableEntries('CONTRACT_MODELS'), ...tableEntries('BUILDER_MODELS')]));
  checks.push(...await overrideChecks(), ...await contractModeChecks(), ...await digestMarginChecks(), ...await deriveChecks());
  for (const [name, pass] of checks) console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}`);
  const passed = checks.filter(([, pass]) => pass).length;
  if (notInstalled.size > 0) console.log(`note: not installed, left out of p1 and k9: ${[...notInstalled].sort().join(', ')}`);
  console.log(`${passed} of ${checks.length} checks behaved as planted`);
  process.exitCode = passed === checks.length ? 0 : 1;
}

await main();
