#!/usr/bin/env node
// Briefs engineered by prompt-writer (references/dispatch.md, briefs). A brief is written only from the
// prompt-writer seat's structured return in a workflow journal, and carries the SHA-256 of that
// return; `check` recomputes it, so a brief typed by hand with the header exits 1.
// `config` copies the round body of references/round.md, whose every fix seat prompt ends with the two-commit rule
// (.claude/rules/tdd-discipline.md, "The two-commit rule for agent work"): the test alone first, then the change.
// Exit 0 pass, 1 defect (each on stderr), 2 usage or unreadable input. `--self-test` plants each defect.
// Every journal, meta, seats and workflow JSON read goes through lib/common.mjs, so a corrupt line is a defect naming
// its line and error class, never its text or a stack. No defect echoes free text: a
// path prints only inside [A-Za-z0-9_./-], an agent type or a task by its length (the no-echo rule).
// a journal counts only when it realpaths into a workflow run folder under the runs root
// (<passwd home>/.claude/projects/<project>/<session>/subagents/workflows/wf_<id>/journal.jsonl), journal and meta
// regular files. `check-set` binds a continue-mode brief_file (JSON) to a prompt-writer return the same way.
// HOME no longer chooses the runs root; it comes from os.userInfo().homedir.
// Door 2 (open in the script): a continue run reads args.brief_file (deliver-round.js checkContinue, pointer) and the script cannot check where it came from. The orchestrator closes this per launch with brief.mjs check-set (references/round.md, After each run, step 3).
// Door 3 (open): check-workflow reads only the `const C = ` line (readConfig, checkWorkflow); the round body after it is never compared with references/round.md.
// Door 4 (open): config reads C.prefix raw, and nothing checks it against an engineered file.
// Door 5 (open): every same-uid seat with Write or Bash can plant a journal and meta under ~/.claude/projects/*/*/subagents/workflows/wf_*/. No settings deny rule exists; closing this needs harness-side signing or a permission deny rule.
import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { userInfo } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { finish, main, parseJson, parseJsonLines, readText, sha256, showPath, writeNew, SKILL_DIR, UsageError } from './lib/common.mjs';

const USAGE = `brief.mjs <subcommand>
  build --journal <journal.jsonl> --agent <agentId> --out <brief.md>
  check <brief.md...>
  check-set <brief_file.json> --journal <journal.jsonl> --agent <agentId>
  config --round <name> --prefix <PREFIX.md> --seats <seats.json> --verify <brief.md> --review <brief.md> [--security <brief.md>] --out <workflow.js>
  check-workflow <workflow.js> <briefs dir>`;
const HEADER = /^Engineered-by: prompt-writer\nJournal: (.+)\nAgent: ([0-9a-z]+)\nReturn-SHA256: ([0-9a-f]{64})\n---\n/;
const AGENT_CLASS = /^[0-9a-z]+$/;
const AGENT_RULE = '--agent must be of the class [0-9a-z]+, the class of the Agent header';
const RUN_FOLDER = /^wf_[A-Za-z0-9-]+$/;
const OUTSIDE = 'journal is outside the workflow runs root';
const isObject = (value) => value !== null && typeof value === 'object';
const isRegular = (path) => lstatSync(path).isFile();

// The meta file of a prompt-writer seat; any other agent type is a defect naming that type by its length only.
function metaDefects(meta, agentId) {
  const read = parseJson(readFileSync(meta, 'utf8'), showPath(meta));
  if (read.defects.length > 0) return read.defects;
  const type = isObject(read.value) ? read.value.agentType : undefined;
  if (type === 'prompt-writer') return [];
  return [`agent ${agentId} ran as ${typeof type === 'string' ? `an agent type of ${type.length} characters` : 'no agent type'}, not prompt-writer`];
}

// the runs root sits under the passwd entry's home folder and never reads an environment variable. Only
// the in-process hook that the --self-test branch hands its self-test sets selfTestRunsRoot; no argv path reaches it.
let selfTestRunsRoot = null;

function passwdHome() {
  try {
    return userInfo().homedir;
  } catch (error) {
    throw new UsageError(`cannot read the passwd entry of this uid (${error instanceof Error ? error.name : typeof error})`);
  }
}

const runsRoot = () => selfTestRunsRoot ?? join(passwdHome(), '.claude', 'projects');

// True when a realpath has the shape <runs root>/<project>/<session>/subagents/workflows/wf_<id>/journal.jsonl. The runs
// root is read at call time; a root that does not exist holds nothing.
function inRunsRoot(real) {
  const root = runsRoot();
  if (!existsSync(root)) return false;
  const parts = relative(realpathSync(root), real).split(sep);
  if (parts.length !== 6 || parts[0] === '..' || parts[1] === '..') return false;
  return parts[2] === 'subagents' && parts[3] === 'workflows' && RUN_FOLDER.test(parts[4]) && parts[5] === 'journal.jsonl';
}

// Containment first, then the meta file's type; each defect names its kind only, never a path. Returns the real
// journal and meta paths, or the defect.
function containedRun(journal, agentId) {
  if (!existsSync(journal)) return { defect: 'journal does not exist' };
  if (!isRegular(journal)) return { defect: 'journal is not a regular file' };
  const real = realpathSync(journal);
  if (!inRunsRoot(real)) return { defect: OUTSIDE };
  const meta = join(dirname(real), `agent-${agentId}.meta.json`);
  if (!existsSync(meta)) return { defect: `no ${showPath(meta)}: agent ${agentId} is not in this run` };
  if (!isRegular(meta) || dirname(realpathSync(meta)) !== dirname(real)) return { defect: 'meta file is not a regular file' };
  return { real, meta };
}

// The result object of agentId in a contained run whose meta file names a prompt-writer, shared by build, check and
// check-set; every defect text is the one journalReturn gave before the check-set mode existed.
function agentResult(path, agentId) {
  const { defect, real: journal, meta } = containedRun(path, agentId);
  if (defect !== undefined) return { defects: [defect] };
  const typeDefects = metaDefects(meta, agentId);
  if (typeDefects.length > 0) return { defects: typeDefects };
  const read = parseJsonLines(readFileSync(journal, 'utf8'), showPath(journal));
  if (read.defects.length > 0) return { defects: read.defects };
  const line = read.rows.find((e) => isObject(e) && e.type === 'result' && e.agentId === agentId);
  if (!line) return { defects: [`journal has no result line for agent ${agentId}`] };
  return { defects: [], result: line.result, journal };
}

function journalReturn(path, agentId) {
  const { defects, result, journal } = agentResult(path, agentId);
  if (defects.length > 0) return { defects };
  const brief = isObject(result) ? result.brief : undefined;
  if (typeof brief !== 'string' || brief.trim() === '') return { defects: [`agent ${agentId} returned no "brief" text`] };
  return { defects: [], brief, journal };
}

function build(args) {
  for (const flag of ['journal', 'agent', 'out']) if (typeof args.flags[flag] !== 'string') throw new UsageError(USAGE);
  if (!AGENT_CLASS.test(args.flags.agent)) throw new UsageError(AGENT_RULE);
  const { defects, brief, journal } = journalReturn(resolve(args.flags.journal), args.flags.agent);
  if (defects.length > 0) return finish('build', defects);
  writeNew(args.flags.out, `Engineered-by: prompt-writer\nJournal: ${journal}\nAgent: ${args.flags.agent}\nReturn-SHA256: ${sha256(brief)}\n---\n${brief}`);
  return finish('build', [], [`wrote ${args.flags.out}`]);
}

export function briefDefects(path) {
  const text = readText(path);
  const head = HEADER.exec(text);
  const shown = showPath(path);
  if (!head) return { defects: [`${shown}: no prompt-writer header`], body: null };
  const { defects, brief } = journalReturn(head[1], head[2]);
  if (defects.length > 0) return { defects: defects.map((d) => `${shown}: ${d}`), body: null };
  const body = text.slice(head[0].length);
  const out = [];
  if (sha256(brief) !== head[3]) out.push(`${shown}: Return-SHA256 does not match the journal return`);
  if (body !== brief) out.push(`${shown}: body differs from the prompt-writer return`);
  return { defects: out, body };
}

function check(args) {
  const files = args.positional;
  if (files.length === 0) throw new UsageError(USAGE);
  return finish('check', files.flatMap((f) => briefDefects(f).defects));
}

// A continue-mode brief_file is JSON (references/round.md section 4), so `check` cannot read it. It
// passes only when its parsed value serializes exactly as the brief set the prompt-writer agent returned in the
// journal: an object with a non-empty string pre and an array seats. No defect echoes the file's content.
const isBriefSet = (value) => isObject(value) && typeof value.pre === 'string' && value.pre !== '' && Array.isArray(value.seats);

function briefSetDefects(file, { journal, agent }) {
  const { defects, result } = agentResult(resolve(journal), agent);
  if (defects.length > 0) return defects;
  if (!isBriefSet(result)) return [`agent ${agent} returned no brief set`];
  const read = parseJson(readText(file), showPath(file));
  if (read.defects.length > 0) return read.defects;
  return JSON.stringify(read.value) === JSON.stringify(result) ? [] : [`${showPath(file)}: brief set differs from the prompt-writer return`];
}

function checkSet(args) {
  const [file] = args.positional;
  if (!file || typeof args.flags.journal !== 'string' || typeof args.flags.agent !== 'string') throw new UsageError(USAGE);
  if (!AGENT_CLASS.test(args.flags.agent)) throw new UsageError(AGENT_RULE);
  return finish('check-set', briefSetDefects(file, args.flags));
}

function roundBody() {
  const text = readText(join(SKILL_DIR, 'references', 'round.md'));
  const m = /<!-- round-body:start -->\n```js\n([\s\S]*?)```\n<!-- round-body:end -->/.exec(text);
  if (!m) throw new UsageError('references/round.md has no round body between its markers');
  return m[1];
}

function bodyOf(path, defects) {
  const { defects: d, body } = briefDefects(path);
  defects.push(...d);
  return body;
}

// The seats file: a JSON array of seat objects, read through lib/common.mjs. A seat field that is not a
// string is named by the seat index only.
const SEAT_FIELDS = ['id', 'brief', 'agentType', 'model', 'effort'];
function readSeats(path) {
  const read = parseJson(readText(path), showPath(path));
  if (read.defects.length > 0) return read;
  if (!Array.isArray(read.value) || !read.value.every(isObject)) return { value: null, defects: [`${showPath(path)}: not a JSON array of seat objects`] };
  const untyped = read.value.map((seat, i) => (SEAT_FIELDS.every((f) => typeof seat[f] === 'string') ? null : i)).filter((i) => i !== null);
  return { value: read.value, defects: untyped.map((i) => `seat ${i}: ${SEAT_FIELDS.slice(0, -1).join(', ')} and effort must each be a string`) };
}

function config(args) {
  for (const flag of ['round', 'prefix', 'seats', 'verify', 'review', 'out']) if (typeof args.flags[flag] !== 'string') throw new UsageError(USAGE);
  const read = readSeats(args.flags.seats);
  if (read.defects.length > 0) return finish('config', read.defects);
  const defects = [];
  const seats = read.value.map((s) => ({ id: s.id, task: bodyOf(s.brief, defects), agentType: s.agentType, model: s.model, effort: s.effort }));
  const security = typeof args.flags.security === 'string';
  const C = { round: args.flags.round, prefix: readText(args.flags.prefix), seats, verifyTask: bodyOf(args.flags.verify, defects), verifyModel: 'sonnet',
    reviewTask: bodyOf(args.flags.review, defects), securityReview: security, securityTask: security ? bodyOf(args.flags.security, defects) : '' };
  if (defects.length > 0) return finish('config', defects);
  const meta = { name: `round ${args.flags.round}`, description: 'Fix, Verify, Review (deliver references/round.md)', phases: ['Fix', 'Verify', 'Review'] };
  writeNew(args.flags.out, `export const meta = ${JSON.stringify(meta)}\nconst C = ${JSON.stringify(C)}\n${roundBody()}`);
  return finish('config', [], [`wrote ${args.flags.out}`]);
}

// The config object of a workflow written by `config`, read through lib/common.mjs; a defect names
// the file and line only.
function readConfig(script) {
  const lines = readText(script).split('\n');
  const at = lines.findIndex((l) => l.startsWith('const C = '));
  if (at < 0) return { value: null, defects: [`${showPath(script)}: no "const C = " config line written by brief.mjs config`] };
  const read = parseJson(lines[at].slice('const C = '.length), `${showPath(script)} line ${at + 1}`);
  if (read.defects.length > 0) return read;
  if (!isObject(read.value) || !Array.isArray(read.value.seats) || !read.value.seats.every(isObject)) return { value: null, defects: [`${showPath(script)} line ${at + 1}: the config has no array of seat objects`] };
  return read;
}

const taskSize = (task) => (typeof task === 'string' ? `${task.length} characters` : 'not a string');

function checkWorkflow(args) {
  const [script, dir] = args.positional;
  if (!script || !dir) throw new UsageError(USAGE);
  const { value: C, defects: configDefects } = readConfig(script);
  if (configDefects.length > 0) return finish('check-workflow', configDefects);
  const bodies = new Set();
  const defects = [];
  for (const f of readdirBriefs(dir)) bodies.add(bodyOf(f, defects));
  const tasks = [...C.seats.map((s) => s.task), C.verifyTask, C.reviewTask, ...(C.securityReview ? [C.securityTask] : [])];
  tasks.forEach((t, i) => { if (!bodies.has(t)) defects.push(`${showPath(script)}: task ${i} (${taskSize(t)}) is not an engineered brief in ${showPath(dir)}`); });
  return finish('check-workflow', defects);
}

function readdirBriefs(dir) {
  return listDir(dir).filter((n) => n.endsWith('.md') && !n.startsWith('PREFIX')).map((n) => join(dir, n));
}

function listDir(dir) {
  if (!existsSync(dir)) throw new UsageError(`${dir} does not exist`);
  return readdirSync(dir);
}

const HANDLERS = { build, check, 'check-set': checkSet, config, 'check-workflow': checkWorkflow };

// The self-test gets the handlers and a closure over selfTestRunsRoot as arguments; neither is exported.
if (process.argv[2] === '--self-test') {
  const { runBriefSelfTest } = await import('./selftest/brief.selftest.mjs');
  process.exitCode = runBriefSelfTest({ handlers: HANDLERS, setRunsRoot: (root) => { selfTestRunsRoot = root; } });
} else {
  main(HANDLERS, USAGE);
}
