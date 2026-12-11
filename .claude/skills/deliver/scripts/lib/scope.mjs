// Phase 1 exit (references/spine.md, phase 1): every WP names AC ids, every AC id has a WP, every
// cross-layer or data-layer WP has a trace file with L1 to L11 rows and the Decision Gate ticked
// (depth-first-impact-analysis.md), and, with --tests, every AC id is in a test title with a red log.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const TEST_FILE = /\.(spec|test)\.(ts|tsx|mjs|js)$/;
const RED_MARK = /AssertionError|expected|FAIL/;

function listFiles(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) listFiles(path, out);
    else if (TEST_FILE.test(name)) out.push(path);
  }
  return out;
}

function traceDefects(state, item) {
  const path = join(state, 'trace', `${item.id}.md`);
  if (!existsSync(path)) return [`${item.id}: layers ${item.layers.join(', ')} need ${path}`];
  const text = readFileSync(path, 'utf8');
  const defects = [];
  for (let n = 1; n <= 11; n += 1) {
    const row = new RegExp(`^\\| *L${n} *\\|.*\\|`, 'm').exec(text);
    if (!row) { defects.push(`${item.id}: trace has no L${n} row`); continue; }
    if (!/[\w./-]+:\d+|N\/A: \S.{2,}/.test(row[0])) defects.push(`${item.id}: trace row L${n} has neither file:line nor "N/A: reason"`);
  }
  const ticked = (text.match(/^- \[x\] .+/gm) || []).length;
  if (ticked < 9 || /^- \[ \]/m.test(text)) defects.push(`${item.id}: Decision Gate needs all 9 boxes ticked (found ${ticked}, open boxes present: ${/^- \[ \]/m.test(text)})`);
  return defects;
}

function needsTrace(item) {
  return Array.isArray(item.layers) && (item.layers.length > 1 || item.layers.includes('data'));
}

function titleHasAc(files, ac) {
  const re = new RegExp(`\\b(it|test)(\\.\\w+)?\\(\\s*['"\`][^'"\`]*\\b${ac.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
  return files.some((f) => re.test(readFileSync(f, 'utf8')));
}

function redLogNames(state, ac) {
  const dir = join(state, 'logs');
  if (!existsSync(dir)) return false;
  return readdirSync(dir).filter((n) => /red/.test(n)).some((n) => {
    const text = readFileSync(join(dir, n), 'utf8');
    return text.includes(ac) && RED_MARK.test(text);
  });
}

export function scopeDefects({ state, items, requirements, testDirs }) {
  const reqIds = new Set(requirements.map((r) => r.id));
  const packages = items.filter((i) => i.kind === 'package');
  const defects = [];
  const covered = new Set();
  for (const item of packages) {
    if (!Array.isArray(item.acceptance) || item.acceptance.length === 0) { defects.push(`${item.id}: names no AC id (acceptance is empty)`); continue; }
    for (const ac of item.acceptance) {
      if (!reqIds.has(ac)) defects.push(`${item.id}: AC id ${ac} is not in REQUIREMENTS.json`);
      covered.add(ac);
    }
    if (needsTrace(item)) defects.push(...traceDefects(state, item));
  }
  defects.push(...[...reqIds].filter((id) => !covered.has(id)).map((id) => `AC id ${id} has no work package`));
  if (testDirs.length === 0) return defects;
  const files = testDirs.flatMap((d) => listFiles(d));
  for (const ac of reqIds) {
    if (!titleHasAc(files, ac)) defects.push(`AC id ${ac} is in no it( or test( title under ${testDirs.join(', ')}`);
    else if (!redLogNames(state, ac)) defects.push(`AC id ${ac} has no red log under ${join(state, 'logs')} naming it with a failing assertion`);
  }
  return defects;
}
