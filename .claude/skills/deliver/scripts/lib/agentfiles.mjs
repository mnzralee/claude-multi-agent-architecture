// Agent-file template and byte budget (references/agent-template.md).
// Layout: flat `.claude/agents/<name>.md` first; the older folder form `.claude/agents/<name>/AGENT.md` is read
// second, so a project mid-migration is still checked. Files are read with CRLF normalized to LF.
// Budget: a new or fully rewritten agent file is at most 5,000 bytes; an edited file is at most 5,000 bytes, or,
// when it was already over 5,000 before the edit, at most its size before (shrink-only, sizes in
// scripts/agents-baseline.json, written by `agents.mjs budget --write-baseline`).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseJson, showPath, UsageError } from './common.mjs';

export const KEYS = ['name', 'description', 'tools', 'model'];
export const SECTIONS = ['Role', 'Inputs', 'Method', 'Outputs', 'Acceptance', 'Failure'];
const MODELS = ['opus', 'sonnet', 'haiku'];
export const BUDGET = 5000;
export const BASELINE_NOTE = 'bytes: agent file size when the baseline was written (wc -c). expect: model of the dispatch table, references/dispatch.md section 1. full: agents on the full agent template layout. exempt: agents not yet edited to the template (shrink-only list). Regenerate with agents.mjs budget --write-baseline.';

// One baseline file through lib/common.mjs parseJson: a corrupt file is a UsageError naming the file and the
// error class only, never V8's message or a stack. lib/stale.mjs reads stale-baseline.json through it too.
export function readBaselineFile(path) {
  const read = parseJson(readFileSync(path, 'utf8'), showPath(path));
  if (read.defects.length > 0) throw new UsageError(read.defects[0]);
  return read.value;
}

export function agentBaselinePath(root) {
  return join(root, '.claude', 'skills', 'deliver', 'scripts', 'agents-baseline.json');
}

export function readAgentBaseline(root) {
  const path = agentBaselinePath(root);
  const empty = { bytes: {}, expect: {}, full: [], exempt: [] };
  if (!existsSync(path)) return empty;
  return { ...empty, ...readBaselineFile(path) };
}

export const normalized = (text) => text.replace(/\r\n/g, '\n');

export function groundingBlock(root) {
  const ref = join(root, '.claude', 'skills', 'deliver', 'references', 'agent-template.md');
  if (!existsSync(ref)) return null;
  const m = /<!-- grounding:start -->\n```markdown\n([\s\S]*?)```\n<!-- grounding:end -->/.exec(normalized(readFileSync(ref, 'utf8')));
  return m ? m[1] : null;
}

export function frontmatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n/.exec(normalized(text));
  if (!m) return null;
  return m[1].split('\n').map((line) => {
    const i = line.indexOf(':');
    return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
  });
}

// The file of one agent: the flat file when it exists, else the folder form, else null.
export function agentFile(root, name) {
  const dir = join(root, '.claude', 'agents');
  const flat = join(dir, `${name}.md`);
  if (existsSync(flat)) return flat;
  const folder = join(dir, name, 'AGENT.md');
  return existsSync(folder) ? folder : null;
}

export function readAgent(root, name) {
  return normalized(readFileSync(agentFile(root, name), 'utf8'));
}

export function agentNames(root) {
  const dir = join(root, '.claude', 'agents');
  if (!existsSync(dir)) return [];
  const names = new Set();
  for (const entry of readdirSync(dir)) {
    if (entry.endsWith('.md') && !entry.startsWith('.')) names.add(entry.slice(0, -3));
    else if (existsSync(join(dir, entry, 'AGENT.md'))) names.add(entry);
  }
  return [...names].sort();
}

function keyDefects(name, pairs, expect) {
  const keys = pairs.map(([k]) => k);
  const defects = keys.join(',') === KEYS.join(',') ? [] : [`${name}: frontmatter keys are "${keys.join(', ')}", expected "${KEYS.join(', ')}"`];
  const value = Object.fromEntries(pairs);
  if (value.name !== name) defects.push(`${name}: name "${value.name}" is not the file name`);
  if (!MODELS.includes(value.model)) defects.push(`${name}: model "${value.model}" is not one of ${MODELS.join(', ')}`);
  const want = expect[name];
  if (want && want.model !== value.model) defects.push(`${name}: model ${value.model} differs from the dispatch table ${want.model}`);
  if (!value.description || value.description.length < 40) defects.push(`${name}: description is missing or too short to say when to dispatch`);
  if (!value.tools) defects.push(`${name}: tools is missing or empty`);
  return defects;
}

export function templateDefects(root, names) {
  const baseline = readAgentBaseline(root);
  const block = groundingBlock(root);
  if (block === null) return ['references/agent-template.md has no grounding block between its markers'];
  return names.filter((n) => !baseline.exempt.includes(n)).flatMap((name) => {
    if (agentFile(root, name) === null) return [`${name}: no agent file at .claude/agents/${name}.md`];
    const text = readAgent(root, name);
    const pairs = frontmatter(text);
    if (!pairs) return [`${name}: no frontmatter`];
    const defects = keyDefects(name, pairs, baseline.expect);
    if (!text.includes(block)) defects.push(`${name}: the grounding block is missing or differs from references/agent-template.md`);
    if (baseline.full.includes(name)) {
      const missing = SECTIONS.filter((s) => !new RegExp(`^## ${s}$`, 'm').test(text));
      if (missing.length > 0) defects.push(`${name}: full template lacks section(s) ${missing.join(', ')}`);
    }
    return defects;
  });
}

const bytesOf = (root, name) => Buffer.byteLength(readFileSync(agentFile(root, name), 'utf8'));

export function budgetDefects(root) {
  const baseline = readAgentBaseline(root);
  return agentNames(root).flatMap((name) => {
    const bytes = bytesOf(root, name);
    const before = baseline.bytes[name];
    const limit = before !== undefined && before > BUDGET && !baseline.full.includes(name) ? before : BUDGET;
    return bytes <= limit ? [] : [`${name}: ${bytes} bytes is over its budget of ${limit} (${limit === BUDGET ? 'the 5,000-byte cap' : 'its size before the edit'})`];
  });
}

export function budgetTable(root) {
  const baseline = readAgentBaseline(root);
  return agentNames(root).map((name) => `${name}\t${bytesOf(root, name)}\tbefore ${baseline.bytes[name] === undefined ? 'new' : baseline.bytes[name]}`);
}

// The baseline the agent files on disk describe: every agent's bytes and model; an agent that carries the
// grounding block and all six template sections is full, every other agent is exempt. The full list of an
// existing baseline is kept for an agent that is still on disk, so a full agent is never silently demoted.
export function baselineFromDisk(root) {
  const before = readAgentBaseline(root);
  const block = groundingBlock(root);
  const out = { note: BASELINE_NOTE, bytes: {}, expect: {}, full: [], exempt: [] };
  for (const name of agentNames(root)) {
    const text = readAgent(root, name);
    const model = Object.fromEntries(frontmatter(text) || []).model;
    out.bytes[name] = bytesOf(root, name);
    if (MODELS.includes(model)) out.expect[name] = { model };
    const onTemplate = block !== null && text.includes(block) && SECTIONS.every((s) => new RegExp(`^## ${s}$`, 'm').test(text));
    if (onTemplate || before.full.includes(name)) out.full.push(name);
    else out.exempt.push(name);
  }
  return out;
}
