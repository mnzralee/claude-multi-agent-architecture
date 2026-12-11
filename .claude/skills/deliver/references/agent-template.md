# Agent-file template and the maintenance loop

Read before creating, rewriting or editing any `.claude/agents/<name>.md`.

## 1. Frontmatter

Agent files are flat (`.claude/agents/<name>.md`). Keys in this order, all four present and no others:

```
---
name: <file name without .md>
description: <what it does or decides; when to dispatch; negative scope; "Dispatched by the orchestrator only." when true>
tools: <least privilege>
model: <opus | sonnet | haiku>
---
```

Effort is not a frontmatter key: every dispatch sets it explicitly. `agents.mjs template` checks the keys, their order, a description of at least 40 characters, a tools line, and the model against the dispatch table (`references/dispatch.md` section 1, recorded in `scripts/agents-baseline.json` under `expect`). The older folder form (`.claude/agents/<name>/AGENT.md`) is still read, so a project can migrate one file at a time.

## 2. Grounding block

Copied verbatim into every new, rewritten or edited agent. `agents.mjs template` compares each agent with the text between the markers below.

<!-- grounding:start -->
```markdown
## Grounding
- Project memory: read `PROJECT_CONTEXT.md` and `mistakes.log` at the repo root when present (skills claude-mem and napkin).
- Code: search with Grep and Glob before opening whole files.
- Layer rules: the `.claude/rules/` files whose `paths:` match your files; read the one that decides your change.
- Evidence: `.claude/rules/deterministic-review.md`; every claim carries command output with its exit code, or file:line.
- Lessons: `.claude/skills/deliver/references/lessons.md`; apply every entry your brief names.
```
<!-- grounding:end -->

A seat without Bash still follows the Code line with Grep and Glob; any command it needs goes out as an `evidence_request` (`references/serb.md` section 2).

## 3. Body sections

New and fully rewritten agents use these `##` headings in order: Role (at most 5 lines); Inputs (the brief fields required); Method (numbered, at most 10 steps, citing skills and rules by path rather than restating them); Outputs (the structured return, with array caps only where the round contract allows them); Acceptance (the runnable commands it quotes with their exit codes); Failure (PAUSE with evidence on a false premise; `pause_for_human` with action, rationale and rollback for anything destructive; the two-failure stop). A kept agent that is only edited gets the frontmatter and the grounding block now and the full layout at its next rewrite; `scripts/agents-baseline.json` lists which agents must carry the full layout (`full`) and which are not yet edited (`exempt`, shrink-only).

`node .claude/skills/deliver/scripts/agents.mjs budget --write-baseline; echo "EXIT=$?"` writes that file from the agents on disk: an agent that already carries the grounding block and all six sections is `full`, any other agent `exempt`, each with its current size and model. Run it once when adopting this skill and after adding an agent; review the diff before committing it.

## 4. Byte budget

- A new or fully rewritten agent file: at most 5,000 bytes (about 1,250 tokens at bytes divided by 4; `.claude/rules/context-budget.md`).
- An edited agent file: at most 5,000 bytes, or, when it was already over 5,000 before the edit, at most its size before the edit (no growth; sizes recorded in `scripts/agents-baseline.json` under `bytes`). So an edit that adds the grounding block to a large file must remove at least as many bytes, by moving detail to the skill or rule it belongs to.
- Check: `node .claude/skills/deliver/scripts/agents.mjs budget; echo "EXIT=$?"`.

An exact token count would need the API count endpoint; the byte proxy is the stated measure.

## 5. Maintenance loop

`node .claude/skills/deliver/scripts/agents.mjs stale; echo "EXIT=$?"` sweeps every agent file, every `.claude/skills/*/SKILL.md`, this skill's references and `.claude/prompts/*.md` for:
1. Retired names, the `retired` list in `scripts/stale-patterns.json`, allowed on a line that also carries a marker word (`retired_markers`; default retired, stale, no longer, does not exist, never, do not).
2. The project's line rules, the `rules` list in the same file: each `{ id, pattern, unless, agents_only }`, for example a retired technology named as active, or a command form the project forbids in agent bodies.
3. Cited repository paths that do not exist. A path is judged when it starts with `.claude/`, `scripts/`, `docs/` or a folder listed in `path_prefixes`; placeholders with `<`, `*` or `$` are skipped.
4. A `git add` followed within three lines by `git commit -m "..."` with no pathspec.
5. The byte budget above.

`stale-patterns.json` ships empty with one example entry; fill it as the project retires names. Existing hits live in `scripts/stale-baseline.json`, which only shrinks: a new hit exits 1; a fixed hit is reported, and `agents.mjs stale --shrink-baseline` removes it (it refuses to add a key). `agents.mjs paths <files>` prints every cited path in the named files with exists or MISSING.

Schedule: at each phase 7 release, at closure (closure item 6 runs it), and weekly alongside verification-integrity-sweep. The weekly run is a recurring CronCreate job created by the program lead at session start (the scheduler is session-only and its recurring jobs expire, so it is re-created each session); when no session runs, the due date in `$STATE/STATUS.md` is the fallback.

Owner lane per file (`[CUSTOMIZE: add your own agents and skills]`):

| Files | Owner lane |
|---|---|
| agents architect | architecture |
| agents backend-impl | backend |
| agents librarian, work-recorder | docs |
| agents cqrs-specialist | cqrs |
| agents debugger, prompt-writer, researcher, supervisor, evaluator, watchdog | program |
| agents docker-deploy, infra-impl | infra |
| agents e2e-tester, tester | testing |
| agents frontend-impl | frontend |
| agents integration-lead, verifier, reviewer, code-quality-auditor | integration-quality |
| agents db-specialist | data |
| agents security | security |
| agents uiux-designer, design-director, design-critic | uiux |
| skills deliver, plan-feature, module-planning, multi-agent-orchestration, ralph-loop, caveman, commit, pr, systematic-debugging, evaluator-optimizer, founder-skill, ponytail | program |
| skills work-recording, claude-mem, napkin | docs |
| skills api-design | architecture |
| skills backend | backend |
| skills frontend-design-system, design-director, motion-director | uiux |
| skills tdd-workflow, interactive-live-testing | testing |
| skills review, review-board, verification, verification-before-completion, verification-integrity-sweep, preflight, retire-audit | integration-quality |
| prompts review-board.md | program |
