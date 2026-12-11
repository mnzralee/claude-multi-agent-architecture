// premise-check.mjs --self-test: every cited file exists, every path:line or
// path:line-line is within its file, and an anchor appears on the cited lines; in a task text and in a FINDINGS.jsonl.
import { join } from 'node:path';
import { createHarness } from './harness.mjs';

const SELF = '.claude/skills/deliver/scripts/session-cost.mjs';
const MARKER = 'PLANTEDMARK7';

// task({ label, text, code, needle }) and findings({ label, rows, code, needle }): premise-check on a planted file
// must exit code, with needle on stderr when given (one input object, not four parameters).
function runners(h) {
  const cli = (label) => h.cli(label, 'premise-check.mjs');
  return {
    task: ({ label, text, code, needle }) => cli(label)([h.file(`task-${label.replace(/\W+/g, '-')}.txt`, `# task\n${text}\n`)], code, needle),
    findings: ({ label, rows, code, needle }) => cli(label)([h.file(`f-${label.replace(/\W+/g, '-')}.jsonl`, `${rows.join('\n')}\n`)], code, needle),
  };
}

function taskChecks(h, { task }, doc) {
  task({ label: 'a cited line within range with its anchor', text: `Fix ${doc}:2 (anchor: "alpha") first.`, code: 0 });
  task({ label: 'a cited range with its anchor on a later line', text: `See ${doc}:1-3 (anchor: "gamma").`, code: 0 });
  task({ label: 'a repository-relative citation with its anchor', text: `${SELF}:1 (anchor: "#!/usr/bin/env node")`, code: 0 });
  task({ label: 'a path-only citation marked planned', text: 'Create `.claude/skills/deliver/scripts/zz-future-selftest.mjs` (planned).', code: 0 });
  task({ label: 'a cited line past the end of the file', text: `See ${doc}:9.`, code: 1, needle: 'past the end' });
  task({ label: 'a cited range running past the end', text: `See ${doc}:2-5.`, code: 1, needle: 'past the end' });
  task({ label: 'a missing anchor is named by its length', text: `See ${doc}:1 (anchor: "gamma").`, code: 1, needle: 'the anchor (5 characters) is not on those lines' });
  task({ label: 'a cited file that does not exist', text: `See ${join(h.dir, 'absent.txt')}:1.`, code: 1, needle: 'which does not exist' });
  task({ label: 'a path-only citation that does not exist', text: 'See `.claude/skills/deliver/scripts/zz-absent-selftest.mjs`.', code: 1, needle: 'which does not exist' });
  const two = task({ label: 'two failures in one task', text: `See ${doc}:9 and ${doc}:1 (anchor: "zeta").`, code: 1, needle: 'past the end' });
  const lines = two.stderr.split('\n').filter((l) => l.startsWith('DEFECT'));
  h.green('one stderr line per failure', lines.length === 2 ? [] : [`${lines.length} DEFECT lines`]);
}

// In a task text: a whole-file citation, the anchor grammar and DSN text.
function groundedChecks(h, { task }, doc) {
  task({ label: 'a whole-file citation of a file that exists', text: `See ${doc}:0 for the whole file.`, code: 0 });
  task({ label: 'a whole-file citation of a file that does not exist', text: `See ${join(h.dir, 'absent.txt')}:0.`, code: 1, needle: 'which does not exist' });
  task({ label: 'an empty anchor', text: `See ${doc}:2 (anchor: "").`, code: 1, needle: 'the anchor is empty' });
  task({ label: 'an anchor with an escaped quote on the line', text: `See ${doc}:4 (anchor: "say \\"hi\\"").`, code: 0 });
  task({ label: 'an anchor with an escaped quote not on the line', text: `See ${doc}:4 (anchor: "say \\"bye\\"").`, code: 1, needle: 'is not on those lines' });
  const dsn = task({ label: 'DSN text is not a citation', text: 'see postgres://u:PLANTEDpw@db-pool.example.internal:6432/db', code: 0 });
  h.green('the DSN text reaches no output', `${dsn.stdout}${dsn.stderr}`.includes('PLANTEDpw') ? ['the DSN text was echoed'] : []);
  const ratio = task({ label: 'a contrast ratio is not a citation', text: 'Body text holds 4.5:1, large text 3:1, and the muted grey 4.83:1.', code: 0 });
  h.green('a contrast ratio counts as no line citation', ratio.stdout.includes(': 0 line citation(s)') ? [] : [ratio.stdout.slice(0, 300)]);
  task({ label: 'a dotted name with a letter extension is still a citation', text: `See ${doc}:9 beside the 4.5:1 ratio.`, code: 1, needle: 'past the end' });
  const at = task({ label: 'a cited token holding @ is withheld', text: 'See scope@v2/absent-file.ts:3.', code: 1, needle: '<token withheld: contains @>' });
  h.green('the withheld token reaches no output', `${at.stdout}${at.stderr}`.includes('scope@v2') ? ['the token was echoed'] : []);
}

const row = (where, anchor, id = 'F-1') => JSON.stringify({ id, severity: 'MAJOR', status: 'OPEN', where, anchor });

function findingsChecks(h, { findings }, doc) {
  findings({ label: 'a FINDINGS row with where and anchor', rows: [row(`${doc}:3`, 'gamma')], code: 0 });
  findings({ label: 'a FINDINGS row whose anchor is not on its line', rows: [row(`${doc}:3`, 'delta')], code: 1, needle: 'the anchor (5 characters) is not on those lines' });
  findings({ label: 'a FINDINGS row past the end', rows: [row(`${doc}:2-7`, 'alpha')], code: 1, needle: 'past the end' });
  findings({ label: 'a FINDINGS row naming a missing file', rows: [row(`${join(h.dir, 'gone.ts')}:1`, 'x')], code: 1, needle: 'which does not exist' });
  findings({ label: 'an unparsable FINDINGS line', rows: ['{"where":'], code: 1, needle: 'unparsable JSON' });
  findings({ label: 'a FINDINGS row with a whole-file where', rows: [row(`${doc}:0`)], code: 0 });
  const commit = findings({ label: 'a FINDINGS row with a commit where', rows: [row('commit:1234567'), row('commit:ed2efce4')], code: 0 });
  h.green('a commit where is counted in the note only', commit.stdout.includes('2 commit citation(s)') ? [] : [commit.stdout.slice(0, 300)]);
  findings({ label: 'a FINDINGS row with an empty anchor', rows: [row(`${doc}:3`, '')], code: 1, needle: 'the anchor is empty' });
}

// a mismatched anchor is named by its length, a row id outside the id class is
// withheld, and a cited path outside the path class is withheld; no planted text reaches stdout or stderr.
function withheldChecks(h, { task, findings }, doc) {
  const none = (label, out) => h.green(label, `${out.stdout}${out.stderr}`.includes(MARKER) ? ['the planted text was echoed'] : []);
  none('a task-text anchor reaches no output', task({ label: 'a planted task anchor', text: `See ${doc}:2 (anchor: "${MARKER}-a")`, code: 1, needle: 'the anchor (14 characters) is not on those lines' }));
  none('a FINDINGS anchor reaches no output', findings({ label: 'a planted row anchor', rows: [row(`${doc}:3`, `${MARKER} x`)], code: 1, needle: 'the anchor (14 characters) is not on those lines' }));
  none('a row id outside the id class reaches no output', findings({ label: 'a planted row id', rows: [row(`${doc}:3`, 'nope', `F 1 ${MARKER}`)], code: 1, needle: 'row 1 (<id withheld>)' }));
  none('a cited path outside the path class reaches no output', findings({ label: 'a planted where path', rows: [row(`/x/${MARKER}"a.ts:1`, 'x')], code: 1, needle: 'cites <path withheld>:1, which does not exist' }));
}

// a whole-file citation with an anchor checks that the anchor is somewhere in the file.
function wholeFileAnchorChecks({ task, findings }, doc) {
  task({ label: 'a whole-file citation whose anchor is in the file', text: `See ${doc}:0 (anchor: "gamma").`, code: 0 });
  task({ label: 'a whole-file citation whose anchor is not in the file', text: `See ${doc}:0 (anchor: "omega")`, code: 1, needle: 'the anchor (5 characters) is not on those lines' });
  findings({ label: 'a whole-file FINDINGS row whose anchor is in the file', rows: [row(`${doc}:0`, 'say "hi"')], code: 0 });
  findings({ label: 'a whole-file FINDINGS row whose anchor is not in the file', rows: [row(`${doc}:0`, 'omega')], code: 1, needle: 'the anchor (5 characters) is not on those lines' });
}

export function runPremiseCheckSelfTest() {
  const h = createHarness('premise');
  const doc = h.file('doc.txt', 'line one\nalpha beta\ngamma\nsay "hi"\n');
  const run = runners(h);
  taskChecks(h, run, doc);
  groundedChecks(h, run, doc);
  findingsChecks(h, run, doc);
  withheldChecks(h, run, doc);
  wholeFileAnchorChecks(run, doc);
  h.cli('no files', 'premise-check.mjs')([], 2);
  h.cli('a task file that does not exist', 'premise-check.mjs')([join(h.dir, 'no-task.txt')], 2, 'does not exist');
  return h.finish();
}
