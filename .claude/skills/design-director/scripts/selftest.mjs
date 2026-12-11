// selftest.mjs: prove measure-page.mjs measures what it claims, on fixture pages with known answers.
// Run from a folder whose node_modules holds playwright, or with NODE_PATH set to such a node_modules folder:
//   node <repo>/.claude/skills/design-director/scripts/selftest.mjs
// Add --webkit to include the WebKit run (needs `npx playwright install webkit` for that folder's Playwright).
// Exit: 0 all passed, 1 a check failed, 77 skipped because playwright cannot be resolved from the working directory.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { median } from './lib/summarize.mjs';

// measure-page.mjs resolves playwright from the working directory (or NODE_PATH); probe the same way before any check.
try {
  createRequire(join(process.cwd(), 'noop.js')).resolve('playwright');
} catch {
  console.log('SKIP: playwright not resolvable (npm i -D playwright, or set NODE_PATH to a node_modules that holds it)');
  process.exit(77);
}

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, 'measure-page.mjs');
const fixture = (name) => pathToFileURL(join(HERE, 'test-fixtures', name)).href;
const root = mkdtempSync(join(tmpdir(), 'design-selftest-'));
const results = [];

function run(name, args) {
  const out = join(root, name);
  const r = spawnSync(process.execPath, [SCRIPT, ...args, '--settle', '0', '--out', out], { encoding: 'utf8' });
  return { status: r.status, stderr: r.stderr, stdout: r.stdout, out, metrics: () => JSON.parse(readFileSync(join(out, 'metrics.json'), 'utf8')) };
}

function check(label, fn) {
  try { fn(); results.push(`PASS ${label}`); }
  catch (err) { results.push(`FAIL ${label}: ${err instanceof Error ? err.message : String(err)}`); }
}

const text = run('text', [fixture('text.html'), '--width', '400', '--height', '300']);
check('page windows are the real screenshot offsets, last one overlapping', () => {
  const m = text.metrics();
  assert.deepEqual(m.windows.map((w) => [w.top, w.overlapPx]), [[0, 0], [300, 0], [400, 200]]);
  assert.deepEqual(m.screenshots.map((s) => s.actualY), [0, 300, 400]);
});
check('words are placed per word (8 and 2, not 5 and 5); display: contents counted; clipped lines not', () => {
  assert.deepEqual(text.metrics().wordsPerViewport, [13, 2, 0]);
});

const screen = run('screen', [fixture('screen.html'), '--mode', 'screen', '--width', '400', '--height', '300']);
check('screen mode scopes type statistics to the viewport', () => {
  const m = screen.metrics();
  assert.equal(m.textScope, 'viewport');
  assert.equal(m.words, 10);
  assert.equal(m.readingShare16to24, 1);
  assert.equal(m.smallText.length, 0);
});

const dialog = run('dialog', [fixture('dialog.html'), '--mode', 'screen', '--selector', '[role=dialog]', '--width', '400', '--height', '300']);
check('a dialog run excludes the shell, scopes overflow and keeps the viewport screenshot', () => {
  const m = dialog.metrics();
  assert.deepEqual(m.actions.map((a) => a.label), ['Confirm']);
  assert.equal(m.horizontalOverflow, true);
  assert.equal(m.documentOverflow, false);
  assert.ok(m.screenshots[0].file.endsWith('screen-01.png') && m.screenshots[0].elementFile);
});

const contrast = run('contrast', [fixture('contrast.html'), '--mode', 'screen', '--width', '400', '--height', '400']);
check('contrast: established failures, inactive exempt, gradients and sibling layers sampled by pixel', () => {
  const c = contrast.metrics().contrast;
  assert.deepEqual(c.failures.map((f) => [f.text, f.ratio]), [['solid grey on white', 4.48], ['faded black text', 2.1]]);
  assert.deepEqual(c.exempt.map((f) => f.reason), ['inactive control']);
  assert.deepEqual(c.unknown.map((u) => u.reason), ['background image or gradient', 'background image or gradient', 'rendered background differs from the computed one']);
  assert.deepEqual(c.sampled.map((s) => [s.text, s.status]), [['white on a pale gradient', 'fail-candidate'], ['white on a dark gradient', 'pass'], ['white on a sibling layer', 'pass']]);
});

for (const [box, inView] of [['#a', true], ['#b', false]]) {
  const t = run(`table${box.slice(1)}`, [fixture('table.html'), '--mode', 'screen', '--width', '400', '--height', '400', '--scroll-within', box, '--scroll-to', '200']);
  check(`table header after scrolling ${box}: in view ${inView}`, () => {
    const h = t.metrics().tableHeaders.find((x) => x.table === (box === '#a' ? 'table#pinned' : 'table#plain'));
    assert.equal(h.headerInView, inView);
  });
}

const touch = run('touch', [fixture('text.html'), '--width', '320', '--height', '640', '--touch']);
check('--touch gives a touch context', () => assert.equal(touch.metrics().context.touch, true));

const grow = run('grow', [fixture('growing.html'), '--max-reveal-steps', '10']);
check('a page that never finishes revealing is refused, not measured', () => {
  assert.equal(grow.status, 1);
  assert.match(grow.stdout, /page reveal incomplete/);
});

const manifest = join(root, 'states.json');
writeFileSync(manifest, JSON.stringify({ base: fixture('x'), defaults: { mode: 'screen', width: 400, height: 300 },
  states: [{ name: 'default', url: 'screen.html' }, { name: 'missing', url: 'no-such-page.html' }] }));
const states = run('states', ['--states', manifest]);
check('a state manifest runs every state and fails when one fails', () => {
  assert.equal(states.status, 1);
  const s = JSON.parse(readFileSync(join(states.out, 'states.json'), 'utf8'));
  assert.deepEqual(s.map((x) => [x.state, x.status]), [['default', 'ok'], ['missing', 'error']]);
});

check('median of an even count is the mean of the middle two', () => assert.equal(median([4, 1, 3, 2]), 2.5));

if (process.argv.includes('--webkit')) {
  const wk = run('webkit', [fixture('text.html'), '--device', 'iPhone SE']);
  check('an iPhone device runs on WebKit', () => assert.equal(wk.metrics().context.engine, 'webkit'));
}

console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
console.log(`${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
