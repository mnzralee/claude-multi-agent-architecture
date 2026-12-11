#!/usr/bin/env node
// Session-start cost (references/dispatch.md section 2, "Session-start budget"): tool calls and tool-result bytes before the
// first dispatch (a tool_use named Task, Agent or Workflow). Prints JSON.
// The budget and project subcommands keep the token budget (logic in lib/budget.mjs).
// Exit 0 measured, 1 defect (no dispatch found, an unparsable line, over budget), 2 usage.
// `--self-test` loads selftest/session-cost.selftest.mjs by dynamic import only, which plants each case.
import { main, parseJsonLines, readText, UsageError } from './lib/common.mjs';
import { BUDGET_USAGE, budgetCommand, projectCommand } from './lib/budget.mjs';

const DISPATCH = ['Task', 'Agent', 'Workflow'];

function blocks(entry) {
  const content = entry && entry.message && entry.message.content;
  return Array.isArray(content) ? content : [];
}

function resultBytes(block) {
  const c = block.content;
  if (typeof c === 'string') return Buffer.byteLength(c);
  return Array.isArray(c) ? c.reduce((n, part) => n + Buffer.byteLength(typeof part.text === 'string' ? part.text : JSON.stringify(part)), 0) : 0;
}

function tally(entry, out) {
  for (const b of blocks(entry)) {
    if (b.type === 'tool_use' && DISPATCH.includes(b.name)) { out.dispatched = true; return; }
    if (b.type === 'tool_use') out.callsBefore += 1;
    if (b.type === 'tool_result') out.bytesBefore += resultBytes(b);
  }
}

// The transcript may still be written, so a cut last line is left out (partialTail); a parse defect names the
// line only and quotes none of it.
export function measure(text, label) {
  const { rows, defects } = parseJsonLines(text, label, { partialTail: true });
  const out = { callsBefore: 0, bytesBefore: 0, dispatched: false, defects };
  for (const entry of rows) {
    if (out.dispatched) break;
    tally(entry, out);
  }
  if (!out.dispatched) out.defects.push('no Task, Agent or Workflow dispatch found');
  return out;
}

function report(path) {
  const m = measure(readText(path), path);
  process.stdout.write(`${JSON.stringify({ callsBefore: m.callsBefore, bytesBefore: m.bytesBefore, dispatched: m.dispatched })}\n`);
  for (const d of m.defects) process.stderr.write(`DEFECT session-cost: ${d}\n`);
  return m.defects.length === 0 ? 0 : 1;
}

const USAGE = `session-cost.mjs <transcript.jsonl> | --self-test
${BUDGET_USAGE}`;
const SUBCOMMANDS = { budget: budgetCommand, project: projectCommand };

async function selfTest() {
  const { runSessionCostSelfTest } = await import('./selftest/session-cost.selftest.mjs');
  return runSessionCostSelfTest();
}

// A usage error, a relative DELIVER_TEST_TMP included, exits 2 with its message, never a stack trace.
async function run(arg) {
  if (arg === '--self-test') return selfTest();
  if (!arg) throw new UsageError(USAGE);
  return report(arg);
}

const first = process.argv[2];
if (first !== undefined && Object.hasOwn(SUBCOMMANDS, first)) {
  main(SUBCOMMANDS, USAGE);
} else {
  try { process.exitCode = await run(first); } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    process.stderr.write(`USAGE ${error.message}\n`);
    process.exitCode = 2;
  }
}
