// Evidence logs. A log counts only when `ledger.mjs run` (or the same format) produced it:
// first line `SHA=<40-hex> CMD=<command> START=<UTC>`, last non-empty line `EXIT=<code>`.
// A hand-typed log can copy the format, so callers also compare the SHA with the release SHA
// and the closure gate re-runs one heavy suite of its own choosing (references/integration-lane.md section 3).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { git, SHA_RE, UsageError } from './common.mjs';

const HEADER_RE = /^SHA=([0-9a-f]{40}) CMD=(.+) START=(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)$/;
const EXIT_RE = /^EXIT=(\d+)$/;

export function parseLog(text) {
  const lines = text.split('\n');
  const header = HEADER_RE.exec(lines[0] || '');
  const tail = lines.filter((line) => line.trim() !== '').pop() || '';
  const exit = EXIT_RE.exec(tail.trim());
  return {
    sha: header ? header[1] : null,
    cmd: header ? header[2] : null,
    start: header ? header[3] : null,
    exit: exit ? Number(exit[1]) : null,
  };
}

// Returns a list of defects; empty means the log is well formed, exited 0 and matches.
export function checkLog(path, expect = {}) {
  if (!existsSync(path)) return [`evidence log missing: ${path}`];
  const log = parseLog(readFileSync(path, 'utf8'));
  const defects = [];
  if (log.sha === null) defects.push(`${path}: first line is not "SHA=<40-hex> CMD=<command> START=<UTC>"`);
  if (log.exit === null) defects.push(`${path}: last line is not "EXIT=<code>"`);
  if (log.exit !== null && log.exit !== 0) defects.push(`${path}: EXIT=${log.exit}, not 0`);
  if (expect.sha && log.sha !== null && log.sha !== expect.sha) {
    defects.push(`${path}: SHA ${log.sha} is not the release SHA ${expect.sha}`);
  }
  if (expect.cmd && log.cmd !== null && log.cmd !== expect.cmd) {
    defects.push(`${path}: CMD "${log.cmd}" is not the registered command "${expect.cmd}"`);
  }
  if (expect.cmdIncludes && log.cmd !== null && !expect.cmdIncludes.some((word) => log.cmd.includes(word))) {
    defects.push(`${path}: CMD "${log.cmd}" runs none of ${expect.cmdIncludes.join(', ')}`);
  }
  return defects;
}

// Runs a command in a repo and writes the log in the format above. The log path must be new.
export function runLogged({ repo, cwd, log, command }) {
  const head = git(repo, ['rev-parse', 'HEAD']);
  if (head.code !== 0 || !SHA_RE.test(head.stdout)) throw new UsageError(`cannot resolve HEAD of ${repo}: ${head.stderr}`);
  if (existsSync(log)) throw new UsageError(`log already exists, refusing to overwrite: ${log}`);
  const start = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  const out = spawnSync('bash', ['-c', command], { cwd, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const code = out.error ? 127 : (out.status === null ? 128 : out.status);
  const body = `${out.stdout || ''}${out.stderr || ''}${out.error ? out.error.message : ''}`;
  const content = `SHA=${head.stdout} CMD=${command} START=${start}\n${body}${body.endsWith('\n') || body === '' ? '' : '\n'}EXIT=${code}\n`;
  writeFileSync(log, content, { flag: 'wx' });
  return code;
}
