#!/usr/bin/env node
// Agent and skill maintenance for the deliver skill (references/agent-template.md sections 4 and 5).
// Exit 0 pass, 1 defect (each on stderr), 2 usage or unreadable input. `--self-test` plants each defect.
import { existsSync, readFileSync, renameSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { finish, main, writeNew, REPO_ROOT, UsageError } from './lib/common.mjs';
import { agentBaselinePath, agentNames, baselineFromDisk, budgetDefects, budgetTable, templateDefects } from './lib/agentfiles.mjs';
import { citedPathUses, judgeCitation, readBaseline, readPatterns, staleDefects } from './lib/stale.mjs';

const USAGE = `agents.mjs <subcommand> [--root <repository root>]
  template [names...]        frontmatter keys (name, description, tools, model), dispatch-table model, grounding
                             block, full layout; agents listed as exempt in agents-baseline.json are skipped
  budget [--write-baseline]  5,000 bytes, or no growth for a file already over it before its edit;
                             --write-baseline rewrites agents-baseline.json from the agent files on disk
  stale [--write-baseline | --shrink-baseline]   the line rules of stale-patterns.json, missing paths, bare
                             git add then commit, budget; new hits fail
  paths <files...>           every cited repository path with one status (lib/stale.mjs CITATION_STATUSES):
                               exists       it exists (a pinned path: at its pin) and carries no marker
                               planned      missing, marked ' (planned)', and its parent directory exists
                               planned-new  missing, marked ' (planned, new directory)', with 1 or 2 missing levels
                               MISSING      missing, and unmarked or its marker does not fit the levels above (defect)
                               MARKED       it exists and still carries a marker (defect: remove the marker)
                               UNJUDGED     pinned by a Code pins row and cannot be judged at that pin (defect)
                             A marker covers only the token right before it (past an optional closing
                             backtick) and is read before existence.
  --root defaults to the repository that holds this skill.`;

function rootOf(args) {
  if (args.flags.root === undefined) return REPO_ROOT;
  if (typeof args.flags.root !== 'string' || !existsSync(args.flags.root)) throw new UsageError(`--root must name an existing folder.\n${USAGE}`);
  return resolve(args.flags.root);
}

function template(args) {
  const root = rootOf(args);
  const names = args.positional.length > 0 ? args.positional : agentNames(root);
  return finish('template', templateDefects(root, names), [`checked ${names.length} agent file(s)`]);
}

function budget(args) {
  const root = rootOf(args);
  if (args.flags['write-baseline']) {
    const body = baselineFromDisk(root);
    const path = agentBaselinePath(root);
    if (!existsSync(dirname(path))) throw new UsageError(`${dirname(path)} does not exist; --root must hold the deliver skill`);
    const tmp = `${path}.write`;
    writeNew(tmp, `${JSON.stringify(body, null, 1)}\n`);
    renameSync(tmp, path);
    return finish('budget --write-baseline', [], [`wrote ${Object.keys(body.bytes).length} agent(s) to ${path}: ${body.full.length} full, ${body.exempt.length} exempt`]);
  }
  return finish('budget', budgetDefects(root), budgetTable(root));
}

function stale(args) {
  const root = rootOf(args);
  const { defects, hits, gone, baseline } = staleDefects(root);
  if (args.flags['write-baseline']) {
    if (baseline.exists) throw new UsageError(`${baseline.path} exists; it may only shrink (use --shrink-baseline)`);
    writeNew(baseline.path, `${JSON.stringify({ note: 'Shrink-only. A key leaves when its hit is fixed; none is ever added by hand.', keys: [...new Set(hits.map((h) => h.key))].sort() }, null, 1)}\n`);
    return finish('stale --write-baseline', [], [`wrote ${hits.length} existing hit(s) to ${baseline.path}`]);
  }
  if (args.flags['shrink-baseline']) {
    if (!baseline.exists) throw new UsageError(`${baseline.path} does not exist; there is nothing to shrink`);
    const keep = [...baseline.keys].filter((k) => !gone.includes(k)).sort();
    writeShrunk(root, baseline.path, { ...baseline.body, keys: keep });
    return finish('stale --shrink-baseline', [], [`removed ${gone.length} fixed hit(s); ${keep.length} remain`]);
  }
  const notes = [`${hits.length} hit(s), ${hits.length - defects.length} held by the baseline${baseline.exists ? '' : ' (no baseline file: every hit is new)'}`];
  if (gone.length > 0) notes.push(`${gone.length} baseline hit(s) are fixed: run --shrink-baseline`);
  return finish('stale', defects, notes);
}

// The keys before the shrink are re-read from disk through lib/stale.mjs readBaseline, the one parser.
function writeShrunk(root, path, body) {
  const before = readBaseline(root).keys;
  if (body.keys.some((k) => !before.has(k))) throw new UsageError('refusing to add a key while shrinking');
  const tmp = `${path}.shrink`;
  writeNew(tmp, `${JSON.stringify(body, null, 1)}\n`);
  renameSync(tmp, path);
}

function paths(args) {
  const root = rootOf(args);
  const files = args.positional.map((f) => resolve(f));
  if (files.length === 0) throw new UsageError(USAGE);
  const { pathRe } = readPatterns(root);
  const notes = new Set();
  const defects = [];
  for (const file of files) {
    if (!existsSync(file)) throw new UsageError(`${file} does not exist`);
    const rel = file.replace(`${root}/`, '');
    for (const use of citedPathUses(readFileSync(file, 'utf8'), pathRe)) {
      const verdict = judgeCitation(use, root, file);
      notes.add(`${verdict.status} ${use.token}  (cited in ${rel}${verdict.detail})`);
      if (!verdict.ok) defects.push(`${rel}:${use.line}: cites ${use.token}, ${verdict.reason}`);
    }
  }
  return finish('paths', defects, [...notes]);
}

if (process.argv[2] === '--self-test') {
  const { runAgentsSelfTest } = await import('./selftest/agents.selftest.mjs');
  process.exitCode = runAgentsSelfTest();
} else {
  main({ template, budget, stale, paths }, USAGE);
}
