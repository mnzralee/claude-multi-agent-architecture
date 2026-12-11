#!/usr/bin/env node
// Stall watchdog a zero-token monitor the orchestrator runs from a background
// shell, never an agent. An agent is running when journal.jsonl holds its "started" line and no "result" line; it
// is stalled when the newest timestamp in agent-<id>.jsonl is --minutes (20 when not given) or more old. One line per
// stall: label, agentId, minutes idle, last tool name, and that tool's printable file_path ("path hidden" otherwise) or
// the first command word of a Bash call; never a full command, an argument value or any tool output (the no-echo
// rule). Exit 0 none stalled, 1 a stall or a defect, 2 usage. `--self-test` loads
// selftest/stall-watch.selftest.mjs by dynamic import only.
import { appendFileSync, existsSync, statSync } from 'node:fs';
import { finish, parseArgs, parseTime, readJsonLines, UsageError, utcNow } from './lib/common.mjs';
import { metaPath, readJournal, transcriptPath } from './lib/runfolder.mjs';

const USAGE = 'stall-watch.mjs --run <workflow run dir> [--minutes 20] [--now <UTC>] [--log <file>] | --self-test';
const FLAGS = ['run', 'minutes', 'now', 'log'];
const DEFAULT_MINUTES = 20;
// A leading VAR=value is skipped only when its value is quoted or of a safe literal class.
const ASSIGNMENT = /^[A-Za-z_]\w*=('[^']*'|"[^"]*"|[A-Za-z0-9_./:@%+,-]*)(?:\s+|$)/;
const UNSAFE_PREFIX = /[\\`]|\$\(|\$\{/;
const WORD = /^[A-Za-z0-9_./-]+$/;
const HIDDEN = 'command word hidden';
// A file_path is printed only as printable ASCII with no newline, so a control byte
// never reaches a terminal and a newline never forges a line of the --log file.
const PRINTABLE_PATH = /^[\x21-\x7e][\x20-\x7e]*$/;
const PATH_HIDDEN = 'path hidden';
// a journal label prints only inside LABEL, else by its length; a transcript tool name
// only inside TOOL_NAME, else as a fixed word. Neither class holds a control byte, a space or a newline.
const LABEL = /^[A-Za-z0-9_.:-]+$/;
const TOOL_NAME = /^[A-Za-z0-9_-]+$/;
const shownLabel = (label) => (LABEL.test(label) ? label : `label of ${label.length} characters`);
const shownTool = (name) => (typeof name === 'string' && TOOL_NAME.test(name) ? name : 'tool name hidden');

// The first word after any leading VAR=value assignments. It fails closed: an assignment it cannot read whole, a
// backslash, $(, ${ or backtick before the word, or a word outside WORD, prints HIDDEN, never a piece of a value.
function commandWord(command) {
  if (typeof command !== 'string') return 'no command';
  let rest = command.trimStart();
  let prefix = '';
  for (let m = ASSIGNMENT.exec(rest); m !== null; m = ASSIGNMENT.exec(rest)) {
    prefix += m[0];
    rest = rest.slice(m[0].length);
  }
  const word = rest.split(/\s/)[0];
  return UNSAFE_PREFIX.test(prefix) || !WORD.test(word) ? HIDDEN : word;
}

function filePathOf(input) {
  if (typeof input.file_path !== 'string') return '';
  return PRINTABLE_PATH.test(input.file_path) ? input.file_path : PATH_HIDDEN;
}

function lastTool(rows) {
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    const entry = rows[i];
    const content = entry !== null && typeof entry === 'object' && entry.type === 'assistant' && entry.message && Array.isArray(entry.message.content) ? entry.message.content : [];
    const use = content.filter((b) => b && b.type === 'tool_use').pop();
    if (!use) continue;
    const input = use.input || {};
    const detail = use.name === 'Bash' ? commandWord(input.command) : filePathOf(input);
    return `${shownTool(use.name)}${detail ? ` (${detail})` : ''}`;
  }
  return 'none';
}

// The newest transcript timestamp; with no transcript entry yet, the time the agent's meta file was written.
function lastSeen(dir, id, defects) {
  const path = transcriptPath(dir, id);
  const read = existsSync(path) ? readJsonLines(path, { partialTail: true }) : { rows: [], defects: [] };
  defects.push(...read.defects);
  const times = read.rows.filter((r) => r !== null && typeof r === 'object').map((r) => parseTime(r.timestamp)).filter((t) => t !== null);
  if (times.length > 0) return { at: Math.max(...times), tool: lastTool(read.rows) };
  if (existsSync(metaPath(dir, id))) return { at: statSync(metaPath(dir, id)).mtimeMs, tool: 'none (no transcript entry yet)' };
  defects.push(`agent ${id} is running but has neither a dated transcript entry nor a meta file`);
  return null;
}

function minutesOf(value) {
  if (value === undefined) return DEFAULT_MINUTES;
  const minutes = Number(value);
  if (typeof value !== 'string' || !Number.isFinite(minutes) || minutes <= 0) throw new UsageError(`--minutes must be a positive number, got ${value}`);
  return minutes;
}

function writeLog(path, utc, lines) {
  const body = lines.length > 0 ? lines.map((l) => `${utc} STALL ${l}\n`).join('') : `${utc} no stall\n`;
  appendFileSync(path, body, { mode: 0o600 });
}

function watch(args) {
  const unknown = Object.keys(args.flags).filter((f) => !FLAGS.includes(f));
  if (args.positional.length > 0 || unknown.length > 0) throw new UsageError(`unknown argument(s) ${[...args.positional, ...unknown].join(' ')}.\n${USAGE}`);
  if (typeof args.flags.run !== 'string' || args.flags.run === '') throw new UsageError(`stall-watch needs --run <workflow run dir>.\n${USAGE}`);
  const minutes = minutesOf(args.flags.minutes);
  const now = utcNow(args.flags);
  const journal = readJournal(args.flags.run, { partialTail: true });
  if (journal.defects.length > 0) return finish('stall-watch', journal.defects);
  const running = [...journal.started.keys()].filter((id) => !journal.finished.has(id));
  const defects = [];
  const stalls = running.map((id) => ({ id, seen: lastSeen(args.flags.run, id, defects) })).filter(({ seen }) => seen && now - seen.at >= minutes * 60000)
    .map(({ id, seen }) => `${shownLabel(journal.started.get(id))} ${id} idle ${Math.floor((now - seen.at) / 60000)} min, last tool ${seen.tool}`);
  const utc = new Date(now).toISOString().replace(/\.\d{3}Z$/, 'Z');
  if (typeof args.flags.log === 'string') writeLog(args.flags.log, utc, stalls);
  return finish('stall-watch', [...defects, ...stalls], [`${running.length} running agent(s), ${stalls.length} idle ${minutes} or more minutes at ${utc}`]);
}

async function run(argv) {
  if (argv[0] !== '--self-test') return watch(parseArgs(argv));
  const { runStallWatchSelfTest } = await import('./selftest/stall-watch.selftest.mjs');
  return runStallWatchSelfTest();
}

try { process.exitCode = await run(process.argv.slice(2)); } catch (error) {
  if (!(error instanceof UsageError)) throw error;
  process.stderr.write(`USAGE ${error.message}\n`);
  process.exitCode = 2;
}
