// standards.mjs --self-test: each banned pattern, each check and the control runner must go red
// on a planted defect and stay green on a clean control. Fixture text is assembled from fragments.
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHarness, fixtureRepo } from './harness.mjs';
import { runLogged } from '../lib/evidence.mjs';
import { boundaries, boyscout, layering, observability, scan } from '../lib/checks.mjs';

const ANY = 'an' + 'y';
const PLANTS = {
  'any-annotation': `const x: ${ANY} = 1;`,
  'as-any': `const y = z as ${ANY};`,
  'angle-any': `const q = f<${ANY}>();`,
  'ts-ignore': `// @ts-${'ignore'}`,
  'ts-expect-error': `// @ts-${'expect-error'}`,
  'empty-catch': `try { go(); } catch (e) {${'}'}`,
  'silent-catch-value': `p.catch(() => ${'null'});`,
  'stderr-discarded': `redis-cli get k 2>${'/dev/null'}`,
  'or-true': `npm test |${'| true'}`,
  'catch-typed-wide': `} catch (err: ${ANY}) {`,
  'literal-credential': `const password = '${'hunter2hunter2'}';`,
  placeholder: `// ${'TO'}${'DO'} finish later`,
};

function scanPlants(h) {
  h.cli('clean file', 'standards.mjs')(['scan', h.file('clean.ts', 'export const ok = 1;\n')], 0);
  for (const [id, text] of Object.entries(PLANTS)) {
    h.cli(`planted ${id}`, 'standards.mjs')(['scan', h.file(`plant-${id}.ts`, `${text}\n`)], 1, id);
  }
  const lock = `until mkdir ~/deliver-build/locks/r.commit 2>${'/dev/null'}; do sleep 3; done; git commit -m "x" a.ts`;
  h.cli('commit-lock form of stderr discard is allowed', 'standards.mjs')(['scan', h.file('lock.sh', `${lock}\n`)], 0);
}

const s = (file, text) => ({ file, text, all: text.split('\n'), lines: text.split('\n').map((t, i) => ({ n: i + 1, text: t })) });

function checkPlants(h) {
  h.red('domain imports infrastructure', layering(s('a/src/domain/x.ts', "import { R } from '../infrastructure/repo';")), 'domain imports an outer layer');
  h.green('infrastructure imports domain', layering(s('a/src/infrastructure/x.ts', "import { E } from '../domain/e';")));
  h.red('route without Zod', boundaries(s('a/src/interface/routes/x.ts', 'router.post("/x", h);')), 'no Zod import');
  h.green('route with safeParse', boundaries(s('a/src/interface/routes/x.ts', 'const b = Schema.safeParse(req.body);')));
  h.red('fetch without timeout', observability(s('a/src/x.ts', 'const r = await fetch(url);')), 'Rule 5');
  h.green('fetch with signal', observability(s('a/src/x.ts', 'const r = await fetch(url, { signal: AbortSignal.timeout(5000) });')));
  h.red('error log without join key', observability(s('a/src/x.ts', "logger.error('failed', { reason });")), 'Rule 1');
  h.red('entrypoint without process handlers', observability(s('a/src/index.ts', 'start();')), 'Rule 6');
  h.red('warnings rose', boyscout([{ filePath: 'f', warningCount: 1, errorCount: 0 }], [{ filePath: 'f', warningCount: 2, errorCount: 0 }]), 'rose from 1 to 2');
  h.green('warnings held', boyscout([{ filePath: 'f', warningCount: 2, errorCount: 0 }], [{ filePath: 'f', warningCount: 2, errorCount: 0 }]));
}

function rubricAndControl(h) {
  const clean = h.file('r/clean.ts', 'export const ok = 1;\n');
  h.cli('rubric with no evidence logs', 'standards.mjs')(['rubric', clean], 1, 'NOT RUN');
  const logs = join(h.dir, 'logs');
  h.file('logs/.keep', '');
  const repo = fixtureRepo(join(h.dir, 'rubric-repo'));
  for (const n of [1, 4, 6, 8, 9, 10]) runLogged({ repo, cwd: h.dir, log: join(logs, `c${n}-run.log`), command: 'node -e "process.exit(0)"' });
  h.cli('rubric with every evidence log', 'standards.mjs')(['rubric', '--logs', logs, clean], 0);
  h.file('logs/c6-red.log', `SHA=${'c'.repeat(40)} CMD=npm run test:security START=2026-10-20T07:00:00Z\nfail\nEXIT=1\n`);
  h.cli('rubric with a red evidence log', 'standards.mjs')(['rubric', '--logs', logs, clean], 1, 'EXIT=1');
  const counter = h.file('counter.txt', '0');
  const flaky = `node -e "const f=require('fs');const p='${counter}';const n=Number(f.readFileSync(p,'utf8'))+1;f.writeFileSync(p,String(n));if(n%3!==0)console.log('present')"`;
  h.cli('control absent on every third read', 'standards.mjs')(['control', '--cmd', flaky, '--reads', '7', '--interval', '0'], 1, 'empty output');
  h.cli('control present on every read', 'standards.mjs')(['control', '--cmd', 'echo present', '--reads', '3', '--interval', '0'], 0);
}

// With --base, a file git does not track is scanned whole, and a tracked file with no diff has no added lines.
// The fixture is a fresh repository: an ignored file and an untracked file are planted beside one tracked file
// that holds a banned line in its committed text.
function untrackedChecks(h) {
  const cli = (label) => h.cli(label, 'standards.mjs');
  const repo = fixtureRepo(join(h.dir, 'untracked-repo'));
  writeFileSync(join(repo, '.gitignore'), 'ignored/\n');
  const tracked = join(repo, 'tracked.sh');
  writeFileSync(tracked, `#!/usr/bin/env bash\nrun |${'| true'}\n`);
  spawnSync('git', ['-C', repo, 'add', '.gitignore', 'tracked.sh'], { encoding: 'utf8' });
  spawnSync('git', ['-C', repo, '-c', 'user.name=selftest', '-c', 'user.email=selftest@invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'add tracked'], { encoding: 'utf8' });
  mkdirSync(join(repo, 'ignored'), { recursive: true });
  const plant = join(repo, 'ignored', 'plant.mjs');
  writeFileSync(plant, `export const a = 1;\nconst ok = run() |${'| true'};\n`);
  const clean = join(repo, 'clean.mjs');
  writeFileSync(clean, 'export const ok = 1;\n');
  cli('an untracked ignored file scanned with --base HEAD')(['scan', '--base', 'HEAD', plant], 1, 'plant.mjs:2: or-true');
  cli('control: a clean untracked file scanned with --base HEAD')(['scan', '--base', 'HEAD', clean], 0);
  cli('control: a tracked file with no diff has no added lines')(['scan', '--base', 'HEAD', tracked], 0);
  cli('control: that tracked file holds a banned line')(['scan', tracked], 1, 'or-true');
}

const CATCH_PLANTS = {
  'multi-line': { line: 4, text: ['export function load(read) {', '  try {', '    return read();', '  } catch (error) {', '    report(error);', '    return null;', '  }', '}'] },
  'single-line': { line: 1, text: ['try { go(); } catch (e) { return []; }'] },
  'promise-block': { line: 1, text: ['p.catch((e) => {', '  report(e);', '  return undefined;', '});'] },
};
const CATCH_CLEAN = {
  rethrows: ['try {', '  go();', '} catch (error) {', '  report(error);', '  throw error;', '}'],
  'returns a named constant': ['try {', '  return go();', '} catch (error) {', '  report(error);', '  return FALLBACK_VALUE;', '}'],
};

// A catch block, or a .catch( callback with a block body, that never throws and returns a literal.
function silentCatchChecks(h) {
  for (const [name, { line, text }] of Object.entries(CATCH_PLANTS)) {
    h.cli(`a ${name} catch returning a literal`, 'standards.mjs')(['scan', h.file(`catch-${name}.mjs`, `${text.join('\n')}\n`)], 1, `catch-${name}.mjs:${line}: silent-catch-block`);
  }
  for (const [name, text] of Object.entries(CATCH_CLEAN)) {
    h.cli(`a catch that ${name} is clean`, 'standards.mjs')(['scan', h.file(`clean-${name.replace(/\W+/g, '-')}.mjs`, `${text.join('\n')}\n`)], 0);
  }
  const all = CATCH_PLANTS['multi-line'].text;
  const only = (n) => scan({ file: 'a/load.mjs', all, lines: [{ n, text: all[n - 1] }] });
  h.red('a scanned line inside the catch block reports at the catch line', only(6), 'a/load.mjs:4: silent-catch-block');
  h.red('a scanned closing brace of the catch block reports at the catch line', only(7), 'a/load.mjs:4: silent-catch-block');
  h.green('a scanned line outside the catch block reports nothing', only(1).filter((d) => d.includes('silent-catch-block')));
}

// Git reads .gitattributes from the working tree even untracked, and honors color.diff, so a
// binary attribute or colored output hid every added line of a tracked file. Each fixture is a fresh git init
// repository, which has no hooks; nothing here sets core.hooksPath.
function diffShapeChecks(h) {
  const catchLines = ['export function load(read) {', '  try {', '    return read();', '  } catch (error) {', '    report(error);', '    return null;', '  }', '}'];
  const fixture = (name, attributes, config) => {
    const repo = join(h.dir, `diffshape-${name}`);
    mkdirSync(repo, { recursive: true });
    const git = (args) => spawnSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
    git(['init', '-q']);
    const file = join(repo, 'tracked.mjs');
    writeFileSync(file, 'export const a = 1;\n');
    git(['add', 'tracked.mjs']);
    git(['-c', 'user.name=selftest', '-c', 'user.email=selftest@invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'a']);
    appendFileSync(file, `${catchLines.join('\n')}\n`);
    if (attributes) writeFileSync(join(repo, '.gitattributes'), attributes);
    if (config) git(['config', ...config]);
    return file;
  };
  const cli = (label) => h.cli(label, 'standards.mjs');
  cli('an untracked .gitattributes marking the file binary still shows its added catch')(['scan', '--base', 'HEAD', fixture('binary', '*.mjs binary\n', null)], 1, 'tracked.mjs:5: silent-catch-block');
  cli('color.diff=always still shows the added catch')(['scan', '--base', 'HEAD', fixture('color', null, ['color.diff', 'always'])], 1, 'tracked.mjs:5: silent-catch-block');
  cli('control: the same added catch with neither')(['scan', '--base', 'HEAD', fixture('plain', null, null)], 1, 'tracked.mjs:5: silent-catch-block');
}

export function runStandardsSelfTest() {
  const h = createHarness('standards');
  scanPlants(h);
  checkPlants(h);
  rubricAndControl(h);
  untrackedChecks(h);
  silentCatchChecks(h);
  diffShapeChecks(h);
  return h.finish();
}
