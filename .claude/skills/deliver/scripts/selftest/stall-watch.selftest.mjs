// stall-watch.mjs --self-test: a running agent whose newest transcript entry is
// 20 or more minutes old is a stall; the line names its last tool and never a command's arguments or any output.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHarness, TRANSCRIPT_HUMAN_ROLE } from './harness.mjs';

const NOW = '2026-10-22T12:00Z';
const PLANTED = 'planted-value';
const jsonl = (rows) => `${rows.map((r) => (typeof r === 'string' ? r : JSON.stringify(r))).join('\n')}\n`;
const tool = (time, name, input) => ({ type: 'assistant', timestamp: time, message: { content: [{ type: 'text', text: 'thinking aloud' }, { type: 'tool_use', name, input }] } });
const output = (time, text) => ({ type: TRANSCRIPT_HUMAN_ROLE, timestamp: time, message: { content: [{ type: 'tool_result', content: text }] } });

function plantRun(h) {
  const started = (agentId, label) => ({ type: 'started', agentId, label });
  h.file('run/journal.jsonl', jsonl([{ type: 'launched' }, started('a21', 'fix:A'), started('b19', 'fix:B'), started('c3h', 'verify:L'),
    { type: 'result', agentId: 'c3h', result: { status: 'DONE' } }, started('p30', 'fix:P'), started('r25', 'read:R'), started('q40', 'fix:Q'),
    started('t20', 'fix:T'), started('e30', 'fix:E'), started('d30', 'fix:D'), started('v30', 'fix:V')]));
  h.file('run/agent-a21.jsonl', jsonl([tool('2026-10-22T11:30:00.000Z', 'Read', { file_path: '/x/old.ts' }), tool('2026-10-22T11:39:00.000Z', 'Bash', { command: 'git status --short', description: 'd' })]));
  h.file('run/agent-b19.jsonl', jsonl([tool('2026-10-22T11:41:00.000Z', 'Bash', { command: 'npm test' })]));
  h.file('run/agent-c3h.jsonl', jsonl([tool('2026-10-22T09:00:00.000Z', 'Bash', { command: 'ls' })]));
  h.file('run/agent-p30.jsonl', jsonl([tool('2026-10-22T11:30:00.000Z', 'Bash', { command: `PGPASSWORD=${PLANTED} psql -h db -c 'select 1'` })]));
  h.file('run/agent-q40.jsonl', jsonl([tool('2026-10-22T11:20:00.000Z', 'Bash', { command: `PGPASSWORD="${PLANTED} two" psql -c x` })]));
  h.file('run/agent-t20.jsonl', jsonl([tool('2026-10-22T11:40:00.000Z', 'Read', { file_path: '/x/edge.ts' })]));
  h.file('run/agent-e30.jsonl', jsonl([tool('2026-10-22T11:30:00.000Z', 'Bash', { command: `PGPASSWORD=abc\\ ${PLANTED} psql -c x` })]));
  h.file('run/agent-d30.jsonl', jsonl([tool('2026-10-22T11:30:00.000Z', 'Bash', { command: `X=$(echo ${PLANTED}) curl x` })]));
  h.file('run/agent-v30.jsonl', jsonl([tool('2026-10-22T11:30:00.000Z', 'Bash', { command: `T=\${T:-a ${PLANTED}} cmd` })]));
  h.file('run/agent-r25.jsonl', `${jsonl([tool('2026-10-22T11:34:00.000Z', 'Read', { file_path: '/x/notes.md' }), output('2026-10-22T11:35:00.000Z', 'planted-output-text')])}{"type":"assi`);
  return join(h.dir, 'run');
}

function stallChecks(h, run) {
  const log = join(h.dir, 'stall.log');
  const out = h.cli('running agents idle 20 to 40 minutes', 'stall-watch.mjs')(['--run', run, '--now', NOW, '--log', log], 1, 'fix:A a21 idle 21 min, last tool Bash (git)');
  const all = `${out.stdout}${out.stderr}${existsSync(log) ? readFileSync(log, 'utf8') : ''}`;
  const has = (label, text) => h.green(label, all.includes(text) ? [] : [`no "${text}" in ${out.stderr.slice(0, 300)}`]);
  has('a Bash command led by an assignment shows its command word only', 'fix:P p30 idle 30 min, last tool Bash (psql)');
  has('a quoted assignment value is skipped whole', 'fix:Q q40 idle 40 min, last tool Bash (psql)');
  has('a Read call shows its file_path', 'read:R r25 idle 25 min, last tool Read (/x/notes.md)');
  has('an agent idle exactly 20:00 is a stall', 'fix:T t20 idle 20 min, last tool Read (/x/edge.ts)');
  has('an escaped space in an assignment value hides the command word', 'fix:E e30 idle 30 min, last tool Bash (command word hidden)');
  has('a $( ) assignment value hides the command word', 'fix:D d30 idle 30 min, last tool Bash (command word hidden)');
  has('a ${ } assignment value hides the command word', 'fix:V v30 idle 30 min, last tool Bash (command word hidden)');
  h.green('19 minutes idle is not flagged', all.includes('fix:B') ? ['fix:B was flagged'] : []);
  h.green('a finished agent idle 3 hours is not flagged', all.includes('verify:L') ? ['verify:L was flagged'] : []);
  h.green('the planted command value appears in no output and not in the log', all.includes(PLANTED) ? ['planted value leaked'] : []);
  h.green('no tool output or argument appears', ['planted-output-text', '--short', 'select 1', 'thinking aloud', 'two"'].filter((t) => all.includes(t)));
  h.green('--log holds the stall lines', existsSync(log) && readFileSync(log, 'utf8').includes('fix:A a21') ? [] : ['no stall line in the log']);
}

export function runStallWatchSelfTest() {
  const h = createHarness('stall');
  const run = plantRun(h);
  stallChecks(h, run);
  guardChecks(h);
  labelChecks(h);
  const cli = ({ label, args, code, needle }) => h.cli(label, 'stall-watch.mjs')(args, code, needle);
  cli({ label: 'a quiet run, every running agent under 20 minutes idle', args: ['--run', run, '--now', '2026-10-22T11:39:30Z'], code: 0 });
  cli({ label: '--minutes 41 flags nobody', args: ['--run', run, '--now', NOW, '--minutes', '41'], code: 0 });
  h.file('nojournal/agent-a21.jsonl', jsonl([tool('2026-10-22T11:39:00.000Z', 'Bash', { command: 'ls' })]));
  cli({ label: 'a run with no journal', args: ['--run', join(h.dir, 'nojournal'), '--now', NOW], code: 1, needle: 'journal.jsonl' });
  h.file('badjournal/journal.jsonl', '{"type":"started",\n');
  cli({ label: 'an unparsable journal line', args: ['--run', join(h.dir, 'badjournal'), '--now', NOW], code: 1, needle: 'unparsable JSON' });
  cli({ label: 'no --run', args: ['--now', NOW], code: 2, needle: '--run' });
  journalChecks(h, cli);
  return h.finish();
}

// A journal cut mid-line, a corrupt transcript line and an unsafe agentId.
function journalChecks(h, cli) {
  h.file('cut/journal.jsonl', `${jsonl([{ type: 'started', agentId: 'k1', label: 'fix:K' }])}{"type":"started","agentId":"k2"`);
  h.file('cut/agent-k1.jsonl', jsonl([tool('2026-10-22T11:55:00.000Z', 'Read', { file_path: '/x/a.ts' })]));
  cli({ label: 'a journal whose last line is cut', args: ['--run', join(h.dir, 'cut'), '--now', NOW], code: 0 });
  h.file('corrupt/journal.jsonl', jsonl([{ type: 'started', agentId: 'm1', label: 'fix:M' }]));
  h.file('corrupt/agent-m1.jsonl', jsonl([tool('2026-10-22T11:55:00.000Z', 'Read', { file_path: '/x/a.ts' }), `{"type":"assistant","x": ${PLANTED}}`, tool('2026-10-22T11:56:00.000Z', 'Read', { file_path: '/x/b.ts' })]));
  const leak = cli({ label: 'a corrupt middle transcript line', args: ['--run', join(h.dir, 'corrupt'), '--now', NOW], code: 1, needle: 'agent-m1.jsonl line 2: unparsable JSON' });
  h.green('the corrupt transcript line reaches no output', `${leak.stdout}${leak.stderr}`.includes('planted') ? ['the line was echoed'] : []);
  h.file('slash/journal.jsonl', jsonl([{ type: 'launched' }, { type: 'started', agentId: 'x/../../y', label: 'fix:S' }]));
  const slash = cli({ label: 'an agentId with a slash', args: ['--run', join(h.dir, 'slash'), '--now', NOW], code: 1, needle: 'journal.jsonl line 2' });
  h.green('the unsafe agentId reaches no output', `${slash.stdout}${slash.stderr}`.includes('../') ? ['the agentId was echoed'] : []);
}

// one planted command per guard of commandWord, each seen red on its own mutant (widens
// the unquoted value class, m2 drops the UNSAFE_PREFIX test). A file_path holding a control byte
// prints as "path hidden", so it neither reaches a terminal nor forges a log line.
// cd30 and ce30 pin the ${ and backslash alternatives of UNSAFE_PREFIX, each red on its own mutant.
const GUARD_COMMANDS = { ca30: `T=a"b ${PLANTED} cmd`, cb30: `X="$(echo " ${PLANTED} ")" cmd`, cc30: `X="a\`b" ${PLANTED} cmd`,
  cd30: `X="\${Y:-" ${PLANTED} "}" cmd`, ce30: `X="a\\" ${PLANTED} cmd"` };
const HOSTILE_PATHS = { pe30: '/x/a\u001b[31mred.ts', pn30: '/x/a\n2026-10-22T12:00:00Z no stall' };
const STAMP = '2026-10-22T12:00:00Z';

function plantGuards(h) {
  const ids = [...Object.keys(GUARD_COMMANDS), ...Object.keys(HOSTILE_PATHS)];
  h.file('guards/journal.jsonl', jsonl(ids.map((agentId) => ({ type: 'started', agentId, label: `fix:${agentId}` }))));
  for (const [id, command] of Object.entries(GUARD_COMMANDS)) h.file(`guards/agent-${id}.jsonl`, jsonl([tool('2026-10-22T11:30:00.000Z', 'Bash', { command })]));
  for (const [id, path] of Object.entries(HOSTILE_PATHS)) h.file(`guards/agent-${id}.jsonl`, jsonl([tool('2026-10-22T11:30:00.000Z', 'Read', { file_path: path })]));
  return join(h.dir, 'guards');
}

function guardChecks(h) {
  const log = join(h.dir, 'guards.log');
  const out = h.cli('planted guard cases', 'stall-watch.mjs')(['--run', plantGuards(h), '--now', NOW, '--log', log], 1, 'idle 30 min');
  const logText = existsSync(log) ? readFileSync(log, 'utf8') : '';
  const all = `${out.stdout}${out.stderr}${logText}`;
  const line = (label, id, detail) => h.green(label, all.includes(`fix:${id} ${id} idle 30 min, last tool ${detail}`) ? [] : [`no line for ${id} in ${JSON.stringify(out.stderr.slice(0, 300))}`]);
  line('C-01a a quote inside an unquoted assignment value hides the command word', 'ca30', 'Bash (command word hidden)');
  line('C-01b a quoted $( in an assignment value hides the command word', 'cb30', 'Bash (command word hidden)');
  line('C-01c a quoted backtick in an assignment value hides the command word', 'cc30', 'Bash (command word hidden)');
  line('a quoted ${ in an assignment value hides the command word', 'cd30', 'Bash (command word hidden)');
  line('a quoted backslash in an assignment value hides the command word', 'ce30', 'Bash (command word hidden)');
  h.green('the planted value reaches neither stdout, stderr nor the log', all.includes(PLANTED) ? ['planted value leaked'] : []);
  line('a file_path holding an ESC byte prints as path hidden', 'pe30', 'Read (path hidden)');
  line('a file_path holding a newline prints as path hidden', 'pn30', 'Read (path hidden)');
  h.green('no ESC byte reaches stdout, stderr or the log', all.includes('\u001b') ? ['an ESC byte was echoed'] : []);
  const lines = logText.split('\n').filter((l) => l !== '');
  const one = lines.length === 7 && lines.every((l) => l.startsWith(`${STAMP} STALL fix:`));
  h.green('the log holds exactly one line per stall', one ? [] : [`${lines.length} log line(s), want 7 each opening "${STAMP} STALL fix:"`]);
}

// a journal label prints only inside [A-Za-z0-9_.:-], a transcript tool name only inside
// [A-Za-z0-9_-]; neither a control byte nor a newline reaches stdout, stderr or the --log file.
function labelChecks(h) {
  h.file('labels/journal.jsonl', jsonl([{ type: 'started', agentId: 'lf30', label: 'L\nLABELFORGE7' }, { type: 'started', agentId: 'tm30', label: 'fix:tm30' }]));
  h.file('labels/agent-lf30.jsonl', jsonl([tool('2026-10-22T11:30:00.000Z', 'Read', { file_path: '/x/a.ts' })]));
  h.file('labels/agent-tm30.jsonl', jsonl([tool('2026-10-22T11:30:00.000Z', 'Tool\u001b[31mTOOLMARK7', {})]));
  const log = join(h.dir, 'labels.log');
  const out = h.cli('S-02 a hostile journal label and tool name', 'stall-watch.mjs')(['--run', join(h.dir, 'labels'), '--now', NOW, '--log', log], 1, 'idle 30 min');
  const logText = existsSync(log) ? readFileSync(log, 'utf8') : '';
  const all = `${out.stdout}${out.stderr}${logText}`;
  h.green('S-02 a label outside its class prints by length', all.includes('label of 13 characters lf30 idle 30 min') ? [] : [`no length line in ${JSON.stringify(out.stderr.slice(0, 300))}`]);
  h.green('S-02 a tool name outside its class prints as tool name hidden', all.includes('fix:tm30 tm30 idle 30 min, last tool tool name hidden') ? [] : [`no hidden line in ${JSON.stringify(out.stderr.slice(0, 300))}`]);
  h.green('S-02 no --log line starts with the forged label text', logText.split('\n').some((l) => l.startsWith('LABELFORGE7')) ? ['a forged log line'] : []);
  const counts = { esc: all.split('\u001b').length - 1, mark: all.split('TOOLMARK7').length - 1 };
  h.green('S-02 no ESC byte and no tool name text reach stdout, stderr or the log', counts.esc + counts.mark === 0 ? [] : [`ESC ${counts.esc}, TOOLMARK7 ${counts.mark}`]);
}
