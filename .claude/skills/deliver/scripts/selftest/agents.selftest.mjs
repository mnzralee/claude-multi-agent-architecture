// agents.mjs --self-test: a temporary root with planted agent files; each defect must be reported.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as harness from './harness.mjs';
import { REPO_ROOT, sha256, SHA_RE, UsageError } from '../lib/common.mjs';
import { budgetDefects, readAgentBaseline, templateDefects } from '../lib/agentfiles.mjs';
import * as staleLib from '../lib/stale.mjs';

const { createHarness, fixtureRepo, harnessRoot, realCommits, SCRIPTS } = harness;
const BLOCK = '## Grounding\n- Code: search with Grep and Glob before opening whole files.\n';
const REF = `# template\n<!-- grounding:start -->\n\`\`\`markdown\n${BLOCK}\`\`\`\n<!-- grounding:end -->\n`;
const front = (name, over = {}) => {
  const v = { name, description: 'Does one job for the self-test; use when the self-test runs. Dispatched by the orchestrator only.', tools: 'Read, Grep', model: 'sonnet', ...over };
  return `---\n${Object.entries(v).map(([k, x]) => `${k}: ${x}`).join('\n')}\n---\n`;
};
const full = '## Role\nr\n## Inputs\ni\n## Method\nm\n## Outputs\no\n## Acceptance\na\n## Failure\nf\n';
const agent = (h, name, text) => h.file(`.claude/agents/${name}.md`, text);

// Flat agent files, one per case; crlf is the conforming agent saved with CRLF line ends, folder is the older
// folder form, which is still read.
function setup(h) {
  h.file('.claude/skills/deliver/references/agent-template.md', REF);
  h.file('.claude/skills/deliver/scripts/agents-baseline.json', {
    bytes: { grown: 6000, shrunk: 6000 }, expect: { good: { model: 'sonnet' }, wrongmodel: { model: 'opus' } },
    full: ['good', 'nosections', 'crlf'], exempt: ['legacy'] });
  agent(h, 'good', `${front('good')}# Good\n${BLOCK}${full}`);
  agent(h, 'crlf', `${front('crlf')}# Good\n${BLOCK}${full}`.replace(/\n/g, '\r\n'));
  h.file('.claude/agents/folder/AGENT.md', `${front('folder')}${BLOCK}`);
  agent(h, 'wrongmodel', `${front('wrongmodel')}${BLOCK}`);
  agent(h, 'order', `---\nname: order\nmodel: sonnet\ndescription: x\ntools: Read\n---\n${BLOCK}`);
  agent(h, 'oldkeys', `${front('oldkeys', { effort: 'high' })}${BLOCK}`);
  agent(h, 'nogrounding', `${front('nogrounding')}# body\n`);
  agent(h, 'nosections', `${front('nosections')}${BLOCK}## Role\nr\n`);
  agent(h, 'legacy', 'no frontmatter at all\n');
  agent(h, 'big', `${front('big')}${BLOCK}${'x'.repeat(5200)}\n`);
  agent(h, 'grown', `${front('grown')}${BLOCK}${'x'.repeat(6200)}\n`);
  agent(h, 'shrunk', `${front('shrunk')}${BLOCK}${'x'.repeat(5500)}\n`);
}

function templateChecks(h) {
  const t = (name) => templateDefects(h.dir, [name]);
  h.green('conforming full-template agent', t('good'));
  h.green('the same agent saved with CRLF line ends', t('crlf'));
  h.green('an agent in the older folder form is still read', t('folder'));
  h.red('model differs from the dispatch table', t('wrongmodel'), 'differs from the dispatch table');
  h.red('frontmatter keys out of order', t('order'), 'frontmatter keys are');
  h.red('frontmatter with a key the template does not use', t('oldkeys'), 'frontmatter keys are');
  h.red('grounding block missing', t('nogrounding'), 'grounding block is missing');
  h.red('full template missing sections', t('nosections'), 'lacks section(s) Inputs');
  h.green('exempt legacy agent is skipped', t('legacy'));
  h.red('a named agent with no file', t('absent'), 'no agent file');
  const budget = budgetDefects(h.dir);
  h.red('new file over 5,000 bytes', budget, 'big:');
  h.red('edited file grew past its size before', budget, 'grown:');
  h.green('edited file over 5,000 that shrank', budget.filter((d) => d.startsWith('shrunk')));
  h.cli('template on the planted root', 'agents.mjs')(['template', '--root', h.dir, 'good', 'crlf', 'folder'], 0);
  h.cli('template on the planted root names a defect', 'agents.mjs')(['template', '--root', h.dir, 'order'], 1, 'frontmatter keys are');
}

// budget --write-baseline describes the agent files on disk: a template agent is full, any other agent exempt.
function writeBaselineChecks(h) {
  const root = join(h.dir, 'baseline-root');
  h.file('baseline-root/.claude/skills/deliver/references/agent-template.md', REF);
  h.file('baseline-root/.claude/skills/deliver/scripts/.keep', '');
  h.cli('budget --write-baseline on a root with no deliver skill', 'agents.mjs')(['budget', '--root', join(h.dir, '.claude', 'agents'), '--write-baseline'], 2, 'must hold the deliver skill');
  h.file('baseline-root/.claude/agents/onplan.md', `${front('onplan')}${BLOCK}${full}`);
  h.file('baseline-root/.claude/agents/older.md', `${front('older', { model: 'haiku' })}# older\n`.replace(/\n/g, '\r\n'));
  h.cli('budget --write-baseline on a fresh root', 'agents.mjs')(['budget', '--root', root, '--write-baseline'], 0);
  const body = JSON.parse(readFileSync(join(root, '.claude', 'skills', 'deliver', 'scripts', 'agents-baseline.json'), 'utf8'));
  const ok = body.full.join(',') === 'onplan' && body.exempt.join(',') === 'older' && body.expect.older.model === 'haiku' && body.bytes.onplan > 0;
  h.green('the written baseline lists onplan as full and older as exempt with its model', ok ? [] : [JSON.stringify(body).slice(0, 300)]);
  h.cli('budget --write-baseline runs again over its own file', 'agents.mjs')(['budget', '--root', root, '--write-baseline'], 0);
  h.cli('template passes on the root it described', 'agents.mjs')(['template', '--root', root], 0);
}

// The line rules come from stale-patterns.json; the self-test plants one of each kind.
const PATTERNS = {
  retired: ['old-service-name', 'apps/old-worker/src'],
  rules: [
    { id: 'legacy-active', pattern: '\\blegacydb\\b', unless: 'retired|archive|historical' },
    { id: 'kubectl-no-sudo', pattern: '(^|[\\s`(;|&])kubectl\\s', unless: 'sudo kubectl', agents_only: true },
  ],
  path_prefixes: ['repo-a/', 'repo-b/'],
};

function staleChecks(h) {
  h.file('.claude/skills/deliver/scripts/stale-patterns.json', PATTERNS);
  const kept = 'Runs in namespace old-service-name as the live service.';
  agent(h, 'stale', [front('stale'), BLOCK, kept, 'The old-service-name namespace is retired.',
    'Worker root: apps/worker/src/', 'Old root: apps/old-worker/src/', 'Data lives in LegacyDB today.', 'LegacyDB is archived.',
    'Check pods: kubectl get pods -n app', 'See .claude/rules/does-not-exist-anywhere.md', 'Closure goes under [CUSTOMIZE: docs/zz-absent-programs]/<id>/.',
    'Records live in docs/zz-absent-records/work-record-YYYY-MM-DD.md.', 'git add file.ts', 'git commit -m "message"', ''].join('\n'));
  const key = `retired-name|.claude/agents/stale.md|${sha256(kept).slice(0, 16)}`;
  h.file('.claude/skills/deliver/scripts/stale-baseline.json', { keys: [key] });
  const { defects } = staleLib.staleDefects(h.dir);
  const mine = defects.filter((d) => d.startsWith('.claude/agents/stale.md'));
  h.red('a project rule for agents only', mine, 'kubectl-no-sudo');
  h.red('cited path that does not exist', mine, 'does-not-exist-anywhere.md');
  h.green('a path inside a [CUSTOMIZE: ...] placeholder is not judged', mine.filter((d) => d.includes('zz-absent-programs')));
  h.green('a path with a YYYY-MM-DD date placeholder is not judged', mine.filter((d) => d.includes('zz-absent-records')));
  h.red('bare git add then commit with no pathspec', mine, 'bare-commit');
  h.red('a retired technology named as active', mine, 'legacy-active: Data lives in LegacyDB');
  h.green('the rule spares a line its unless pattern marks', mine.filter((d) => d.includes('LegacyDB is archived')));
  h.red('retired worker path', mine, 'Old root: apps/old-worker/src');
  h.green('current worker path is not a retired name', mine.filter((d) => d.includes('retired-name') && d.includes('Worker root')));
  h.green('retired name held by the baseline, and the marked retired line', mine.filter((d) => d.includes('retired-name') && d.includes('old-service-name')));
  const bad = join(h.dir, 'bad-patterns');
  h.file('bad-patterns/.claude/skills/deliver/scripts/stale-patterns.json', { rules: [{ id: 'x', pattern: '(' }] });
  const error = thrown(() => staleLib.readPatterns(bad));
  h.green('an invalid rule pattern is a UsageError naming the field', error instanceof UsageError && error.message.includes('rules[0].pattern') ? [] : [`threw ${error instanceof Error ? error.message : typeof error}`]);
  h.green('no stale-patterns.json gives only the built-in checks', staleLib.readPatterns(join(h.dir, 'no-such-root')).rules.length === 0 ? [] : ['rules present']);
}

const PLAN = 'docs/zz-planned-selftest';

// One planted markdown file per case, in its own folder; the cited paths resolve through that folder.
function planted(h, name, line) {
  const dir = `paths/${name.replace(/\W+/g, '-')}`;
  h.file(`${dir}/${PLAN}/present.ts`, 'x\n');
  h.file(`${dir}/repo-a/zz-beside/present.ts`, 'x\n');
  return h.file(`${dir}/doc.md`, `# case\n${line}\n`);
}

// run({ name, line, code, needle }): agents.mjs paths on a planted file must exit code, with needle on stderr.
const runner = (h) => ({ name, line, code, needle }) => h.cli(name, 'agents.mjs')(['paths', '--root', h.dir, planted(h, name, line)], code, needle);

function pathsChecks(h) {
  const run = runner(h);
  const note = (label, out, text) => h.green(label, out.stdout.includes(text) ? [] : [`no "${text}" note`]);
  note('planned note names the marker', run({ name: 'planned, parent exists', line: `\`${PLAN}/new.ts\` (planned)`, code: 0 }), 'planned ');
  note('new directory note names the marker', run({ name: 'planned, one new directory', line: `\`${PLAN}/fresh/new.ts\` (planned, new directory)`, code: 0 }), 'planned-new');
  run({ name: 'planned, two new directories', line: `\`${PLAN}/fresh/deeper/new.ts\` (planned, new directory)`, code: 0 });
  run({ name: 'existing path, no marker', line: `\`${PLAN}/present.ts\``, code: 0 });
  markedChecks(h, run);
  run({ name: 'missing path, no marker', line: `\`${PLAN}/new.ts\``, code: 1, needle: 'which does not exist' });
  run({ name: 'planned, parent directory missing', line: `\`${PLAN}/fresh/new.ts\` (planned)`, code: 1, needle: 'its parent directory is missing' });
  run({ name: 'new directory, parent exists', line: `\`${PLAN}/new.ts\` (planned, new directory)`, code: 1, needle: 'its parent directory exists' });
  run({ name: 'new directory, three levels', line: `\`${PLAN}/a/b/c/new.ts\` (planned, new directory)`, code: 1, needle: 'too deep' });
  run({ name: 'marker text altered', line: `\`${PLAN}/new.ts\` (planned, new dir)`, code: 1, needle: 'which does not exist' });
  run({ name: 'marker follows the first token only', line: `\`${PLAN}/one.ts\` (planned) and \`${PLAN}/two.ts\``, code: 1, needle: `${PLAN}/two.ts, which` });
  run({ name: 'marker follows the second token only', line: `\`${PLAN}/one.ts\` and \`${PLAN}/two.ts\` (planned)`, code: 1, needle: `${PLAN}/one.ts, which` });
}

// An existing path that carries a marker is refused, and its note reads MARKED, never MISSING.
function markedChecks(h, run) {
  const token = `${PLAN}/present.ts`;
  const out = run({ name: 'existing path marked planned', line: `\`${token}\` (planned)`, code: 1, needle: 'but it exists' });
  const marked = out.stdout.split('\n').some((l) => l.startsWith('MARKED ') && l.includes(` ${token}  (cited in`));
  const wrong = out.stdout.includes(`MISSING ${token}`);
  h.green('a marked existing path has a MARKED note and no MISSING note', marked && !wrong ? [] : [`notes: ${out.stdout.slice(0, 300)}`]);
  run({ name: 'existing path marked new directory', line: `\`${token}\` (planned, new directory)`, code: 1, needle: 'but it exists' });
}

// every git read of this self-test goes through the harness gitRead, so a failed read throws
// GitReadError carrying git's stderr (lesson L-002). The namespace import keeps a missing export an assertion here.
function gitReadOf(h) {
  if (typeof harness.gitRead === 'function') return harness.gitRead;
  h.green('harness.mjs exports gitRead', ['harness.mjs has no gitRead export']);
  return null;
}

function gitReadChecks(h) {
  let seen = 'harness.mjs has no gitRead export';
  if (typeof harness.gitRead === 'function') {
    try { harness.gitRead(join(h.dir, 'no-such-repository'), ['rev-parse', 'HEAD']); seen = 'no error thrown'; } catch (error) {
      seen = error instanceof Error ? `${error.name}: ${error.message}` : 'a thrown value that is not an Error';
    }
  }
  const named = seen.startsWith('GitReadError: ') && seen.includes('cannot change to');
  h.green('a git read in a missing repository throws GitReadError carrying git stderr', named ? [] : [seen.slice(0, 300)]);
}

// Code pins: in a file with a Code pins row, a path under a pinned repository is judged at its pin, never beside
// the citing file or in the working tree. The two pinned repositories are fresh fixtures under the planted root.
function pinsChecks(h) {
  const read = gitReadOf(h);
  if (read === null) return;
  const [a, b] = ['repo-a', 'repo-b'].map((name) => read(fixtureRepo(join(h.dir, name)), ['rev-parse', 'HEAD']));
  h.green('the two fixture HEADs are readable', SHA_RE.test(a) && SHA_RE.test(b) ? [] : [`HEADs "${a}" and "${b}"`]);
  const run = runner(h);
  const row = (pa) => `| Code pins | repo-a ${pa}; repo-b ${b} |`;
  const zero = '0'.repeat(40);
  run({ name: 'pinned path present only beside the file', line: `${row(a)}\nSee \`repo-a/zz-beside/present.ts\`.`, code: 1, needle: `at the repo-a pin ${a}` });
  run({ name: 'pinned path present at the pin', line: `${row(a)}\nSee \`repo-a/package.json\`.`, code: 0 });
  run({ name: 'repo-a pin of 40 zeros', line: `${row(zero)}\nSee \`repo-a/package.json\`.`, code: 1, needle: `repo-a pin ${zero}` });
  run({ name: 'a malformed Code pins row', line: `| Code pins | repo-a ${a.slice(0, 12)} |\nSee \`repo-a/package.json\`.`, code: 1, needle: 'cannot be judged' });
}

// A child process builds a harness under the given DELIVER_TEST_TMP and prints its folder and whether it existed.
function probe(h, root) {
  const harness = pathToFileURL(join(SCRIPTS, 'selftest', 'harness.mjs')).href;
  const script = h.file('harness-probe/probe.mjs', [`import { existsSync } from 'node:fs';`, `import { createHarness } from '${harness}';`,
    `const p = createHarness('probe');`, `process.stdout.write(\`PROBE \${JSON.stringify({ dir: p.dir, existed: existsSync(p.dir) })}\\n\`);`, 'p.finish();', ''].join('\n'));
  const out = spawnSync(process.execPath, [script], { encoding: 'utf8', cwd: join(h.dir, 'harness-probe'), env: { ...process.env, DELIVER_TEST_TMP: root } });
  const line = out.stdout.split('\n').find((l) => l.startsWith('PROBE '));
  return { out, seen: line ? JSON.parse(line.slice(6)) : null };
}

// DELIVER_TEST_TMP: an absolute root holds the harness folder; a relative one is refused.
function harnessChecks(h) {
  const root = join(h.dir, 'test-tmp-root');
  const abs = probe(h, root);
  const inside = abs.out.status === 0 && abs.seen !== null && abs.seen.dir.startsWith(`${root}/`) && abs.seen.existed;
  h.green('harness folder made inside an absolute DELIVER_TEST_TMP', inside ? [] : [`status ${abs.out.status}, probe ${JSON.stringify(abs.seen)}, stderr ${abs.out.stderr.slice(0, 200)}`]);
  const rel = probe(h, 'relative/path');
  const refused = rel.out.status !== 0 && rel.out.stderr.includes('DELIVER_TEST_TMP');
  h.green('relative DELIVER_TEST_TMP is refused, naming DELIVER_TEST_TMP', refused ? [] : [`status ${rel.out.status}, probe ${JSON.stringify(rel.seen)}, stderr ${rel.out.stderr.slice(0, 200)}`]);
  rootModeChecks(h);
}

// a child under umask 022 builds a harness; a DELIVER_TEST_TMP root it creates is mode 700, and an
// existing root keeps the mode its operator gave it.
function rootMode(h, root) {
  const harness = pathToFileURL(join(SCRIPTS, 'selftest', 'harness.mjs')).href;
  const script = h.file('mode-probe/probe.mjs', [`import { statSync } from 'node:fs';`, `import { createHarness } from '${harness}';`, 'process.umask(0o022);',
    `const p = createHarness('mode');`, `process.stdout.write(\`MODE \${(statSync(process.env.DELIVER_TEST_TMP).mode & 0o777).toString(8)}\\n\`);`, 'p.finish();', ''].join('\n'));
  const out = spawnSync(process.execPath, [script], { encoding: 'utf8', cwd: join(h.dir, 'mode-probe'), env: { ...process.env, DELIVER_TEST_TMP: root } });
  const line = out.stdout.split('\n').find((l) => l.startsWith('MODE '));
  return line ? line.slice(5) : `none, status ${out.status}, stderr ${out.stderr.slice(0, 200)}`;
}

function rootModeChecks(h) {
  const made = rootMode(h, join(h.dir, 'sec08', 'new-root'));
  h.green('a DELIVER_TEST_TMP root the harness creates is mode 700', made === '700' ? [] : [`mode ${made}`]);
  const kept = join(h.dir, 'sec08-kept');
  mkdirSync(kept);
  chmodSync(kept, 0o755);
  const mode = rootMode(h, kept);
  h.green('an existing DELIVER_TEST_TMP root keeps its mode', mode === '755' ? [] : [`mode ${mode}`]);
}

// a failed git read is loud (lesson L-002), never an empty string.
function realCommitsCheck(h) {
  const folder = join(h.dir, 'not-a-repository');
  mkdirSync(folder);
  const saved = { ceiling: process.env.GIT_CEILING_DIRECTORIES, dir: process.env.GIT_DIR };
  process.env.GIT_CEILING_DIRECTORIES = h.dir;
  delete process.env.GIT_DIR;
  let seen = 'no error thrown';
  try { realCommits(folder); } catch (error) {
    seen = error instanceof Error ? `${error.name}: ${error.message}` : 'a thrown value that is not an Error';
  } finally {
    for (const [key, name] of [['ceiling', 'GIT_CEILING_DIRECTORIES'], ['dir', 'GIT_DIR']]) {
      if (saved[key] === undefined) delete process.env[name]; else process.env[name] = saved[key];
    }
  }
  const named = seen.startsWith('GitReadError: ') && seen.includes('not a git repository');
  h.green('realCommits on a folder that is not a repository throws a named error with git stderr', named ? [] : [seen.slice(0, 300)]);
}

// session-cost.mjs --self-test: its folder lives under DELIVER_TEST_TMP too.
function costChecks(h) {
  const cost = (root) => spawnSync(process.execPath, [join(SCRIPTS, 'session-cost.mjs'), '--self-test'], { encoding: 'utf8', cwd: h.dir, env: { ...process.env, DELIVER_TEST_TMP: root } });
  const root = join(h.dir, 'cost-tmp-root');
  const abs = cost(root);
  h.green('session-cost self-test makes its root inside an absolute DELIVER_TEST_TMP', abs.status === 0 && existsSync(root) ? [] : [`status ${abs.status}, root made ${existsSync(root)}, stderr ${abs.stderr.slice(0, 200)}`]);
  const rel = cost('relative/path');
  h.green('session-cost self-test refuses a relative DELIVER_TEST_TMP, naming DELIVER_TEST_TMP', rel.status !== 0 && rel.stderr.includes('DELIVER_TEST_TMP') ? [] : [`status ${rel.status}, stderr ${rel.stderr.slice(0, 200)}`]);
}

// session-cost.mjs loads its self-test by dynamic import only, never by a static import.
function costImportCheck(h) {
  const lines = readFileSync(join(SCRIPTS, 'session-cost.mjs'), 'utf8').split('\n');
  const statics = lines.filter((l) => /^\s*import\s[^(]*from\s+['"]\.\/selftest\//.test(l));
  h.green('session-cost.mjs has no static import from ./selftest/', statics.length === 0 ? [] : statics);
}

// DELIVER_TEST_TMP unset or empty gives the repository's ignored tmp/deliver-selftest at mode 0700,
// never the shared system temporary folder.
function defaultRootChecks(h) {
  const saved = process.env.DELIVER_TEST_TMP;
  const want = join(REPO_ROOT, 'tmp', 'deliver-selftest');
  // The check leaves the repository as it found it: a folder it made is removed again when empty.
  const made = [join(REPO_ROOT, 'tmp'), want].filter((d) => !existsSync(d));
  for (const value of [undefined, '']) {
    if (value === undefined) delete process.env.DELIVER_TEST_TMP; else process.env.DELIVER_TEST_TMP = value;
    let root = '';
    try { root = harnessRoot(); } finally { if (saved === undefined) delete process.env.DELIVER_TEST_TMP; else process.env.DELIVER_TEST_TMP = saved; }
    const mode = existsSync(root) ? (statSync(root).mode & 0o777).toString(8) : 'absent';
    const ok = !root.startsWith(tmpdir()) && root === want && mode === '700';
    h.green(`DELIVER_TEST_TMP ${value === undefined ? 'unset' : 'empty'} gives tmp/deliver-selftest at mode 700`, ok ? [] : [`root ${root}, mode ${mode}`]);
  }
  for (const d of made.reverse()) if (existsSync(d) && readdirSync(d).length === 0) rmdirSync(d);
  h.green('the default-root check removes the folders it made', made.filter((d) => existsSync(d)));
}

const STATUSES = ['exists', 'planned', 'planned-new', 'MISSING', 'MARKED', 'UNJUDGED'];

// lib/stale.mjs exports every status judgeCitation returns, and the usage text names each one.
function usageParityChecks(h) {
  const exported = staleLib.CITATION_STATUSES;
  const same = Array.isArray(exported) && exported.join(',') === STATUSES.join(',');
  h.green('lib/stale.mjs exports the six citation statuses', same ? [] : [`exported ${JSON.stringify(exported)}`]);
  const out = spawnSync(process.execPath, [join(SCRIPTS, 'agents.mjs')], { encoding: 'utf8' });
  const missing = STATUSES.filter((s) => !new RegExp(`(^|[^\\w-])${s}([^\\w-]|$)`).test(out.stderr));
  h.green('agents.mjs with no arguments exits 2 and names every status', out.status === 2 && missing.length === 0 ? [] : [`status ${out.status}, missing ${missing.join(', ')}`]);
}

// each baseline file is parsed in one place; a corrupt one is a UsageError naming the file and the
// error class only, never the text V8 quotes from it.
const JSON_MARK = 'MARKERJSON7';
function thrown(read) {
  try {
    read();
    return null;
  } catch (error) {
    return error;
  }
}

function corruptBaselineChecks(h) {
  const dir = 'corrupt-root/.claude/skills/deliver/scripts';
  h.file(`${dir}/agents-baseline.json`, `{"bytes": ${JSON_MARK}`);
  h.file(`${dir}/stale-baseline.json`, `{"keys": ${JSON_MARK}`);
  const root = join(h.dir, 'corrupt-root');
  const judge = (label, file, read) => {
    const error = thrown(read);
    const message = error instanceof Error ? error.message : '';
    const ok = error instanceof UsageError && message.includes(`${file}: unparsable JSON (SyntaxError)`) && !message.includes(JSON_MARK);
    h.green(label, ok ? [] : [`threw ${error instanceof Error ? error.name : typeof error}`]);
  };
  judge('a corrupt agents-baseline.json is a UsageError naming the file and SyntaxError only', 'agents-baseline.json', () => readAgentBaseline(root));
  judge('a corrupt stale-baseline.json is a UsageError naming the file and SyntaxError only', 'stale-baseline.json', () => staleLib.readBaseline(root));
  const source = readFileSync(join(SCRIPTS, 'agents.mjs'), 'utf8');
  h.green('the agents.mjs shrink path parses the baseline only through lib/stale.mjs', source.includes('JSON.parse') ? ['agents.mjs calls JSON.parse itself'] : []);
}

export function runAgentsSelfTest() {
  const h = createHarness('agents');
  setup(h);
  templateChecks(h);
  writeBaselineChecks(h);
  staleChecks(h);
  pathsChecks(h);
  pinsChecks(h);
  gitReadChecks(h);
  harnessChecks(h);
  realCommitsCheck(h);
  costChecks(h);
  costImportCheck(h);
  defaultRootChecks(h);
  usageParityChecks(h);
  corruptBaselineChecks(h);
  return h.finish();
}
