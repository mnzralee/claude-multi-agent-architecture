// A workflow run folder (subagents/workflows/wf_<id>/): journal.jsonl holds one "started" line per agent
// (agentId, label) and a "result" line when it finishes; agent-<id>.jsonl is that agent's transcript and
// agent-<id>.meta.json names its agentType. Read by session-cost.mjs budget and by stall-watch.mjs, through the
// shared JSONL reader of lib/common.mjs.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { readJsonLines, UsageError } from './common.mjs';

const AGENT_FILE = /^agent-([A-Za-z0-9_-]+)\.jsonl$/;
// An agentId names files in the run folder, so it takes the class AGENT_FILE takes.
const AGENT_ID = /^[A-Za-z0-9_-]+$/;

// A defect names the journal line only, never the agentId it found there.
function agentIdDefect(row, line) {
  if (typeof row.agentId !== 'string' || row.agentId === '') return `journal.jsonl line ${line}: a "${row.type}" line has no agentId`;
  return AGENT_ID.test(row.agentId) ? null : `journal.jsonl line ${line}: the agentId is not of the class [A-Za-z0-9_-]+`;
}

function journalOf({ rows, lineNumbers }) {
  const started = new Map();
  const finished = new Set();
  const defects = [];
  rows.forEach((row, i) => {
    if (row === null || typeof row !== 'object' || (row.type !== 'started' && row.type !== 'result')) return;
    const defect = agentIdDefect(row, lineNumbers[i]);
    if (defect !== null) defects.push(defect);
    else if (row.type === 'started') started.set(row.agentId, typeof row.label === 'string' ? row.label : '');
    else finished.add(row.agentId);
  });
  return { started, finished, defects };
}

// A missing folder is a usage error (exit 2); a folder with no journal.jsonl is a defect (exit 1). stall-watch reads
// a live run, so it passes partialTail: a journal line still being written is skipped, not judged.
export function readJournal(dir, { partialTail = false } = {}) {
  if (!existsSync(dir)) throw new UsageError(`unreadable input: ${dir} does not exist`);
  const path = join(dir, 'journal.jsonl');
  if (!existsSync(path)) return { started: new Map(), finished: new Set(), defects: [`${dir} has no journal.jsonl`] };
  const read = readJsonLines(path, { partialTail });
  const journal = journalOf(read);
  return { ...journal, defects: [...read.defects, ...journal.defects] };
}

export function transcriptIds(dir) {
  return readdirSync(dir).map((name) => AGENT_FILE.exec(name)).filter(Boolean).map((m) => m[1]).sort();
}

export function transcriptPath(dir, id) {
  return join(dir, `agent-${id}.jsonl`);
}

export function metaPath(dir, id) {
  return join(dir, `agent-${id}.meta.json`);
}
