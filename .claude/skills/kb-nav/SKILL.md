---
name: kb-nav
description: Navigate the project's knowledge base to find where prior work lives. Use when you need to locate a decision, ADR, spec, incident, runbook, carry-forward, module status, service detail or past session, or to onboard a cold session. The knowledge base is a vectorless catalog and deterministic graph over the project's own documents; retrieval is targeted queries over the catalog, never whole-file reads.
---

# kb-nav

The navigation skill for the project's knowledge base. The knowledge base indexes the project's whole corpus (repository docs and config, submodule and sibling-repository docs, and any home-level artifacts the team keeps) and points to each canonical file in place. It never duplicates content. When you need to know where something lives, you query the catalog and the graph rather than grepping the whole corpus blind.

The knowledge base root is `[CUSTOMIZE: KB root, default $HOME/kb]`, written `<kb-root>` below. When each developer runs a self-contained instance, write it with `$HOME` so it resolves for whoever is in session. Never hardcode another developer's home path.

This skill ships no knowledge-base tooling. It assumes a generated catalog, a generated graph and two thin query commands, all `[CUSTOMIZE]`. Without them, use the `librarian` agent's tiers (Grep over the docs index, the ADRs and project memory).

## Token discipline (read this first)

The catalog and the graph are large generated artifacts. A measured case, on one knowledge base: the catalog was about 57k tokens and the graph about 142k tokens, while a targeted query returned about 0.1k to 0.5k tokens. **Never `Read` either file whole.** Reading them whole is the single biggest avoidable context cost in a session, and it defeats the point of the knowledge base. Every lookup below is a targeted query that returns only the matching rows. Use them.

| Want | Do | Never |
|---|---|---|
| Orient a cold session | Read the digest `<kb-root>/[CUSTOMIZE: DIGEST.md]` (a few hundred tokens). If a SessionStart hook of yours injects it, it is already in context. | Read the catalog whole |
| Find the doc about X | `[CUSTOMIZE: catalog query command] <term> [--type spec] [--limit 20]` | Read the catalog whole |
| Follow edges (which carry-forwards block a module, what an ADR supersedes) | the `kb-graph-walk` skill, `[CUSTOMIZE: graph query command]` | Read the graph whole |
| Find where a code symbol lives | the `codemap` skill when a code map is installed; otherwise Grep and Glob | grep every repository blind |

## When to invoke

- Onboarding a cold session: "what is the current state, what was the last session doing"
- Locating a decision or its rationale: "why was X decided", "which ADR superseded Y"
- Finding a spec, runbook, incident, playbook or report by topic
- Tracing a carry-forward (an open item carried from one phase to the next): "which carry-forwards block module N, who owns them"
- Finding a service, module, port or integration detail
- Answering "where do I read about X" before editing anything

## Where the knowledge base lives

| Artifact | Path | Use |
|---|---|---|
| Full catalog | `<kb-root>/INDEX.md` `[CUSTOMIZE]` | One row per indexed document. **Query with the catalog query command; never Read whole.** |
| Bootstrap digest | `<kb-root>/DIGEST.md` `[CUSTOMIZE]` | Compact catalog of a few hundred tokens. Safe to Read. |
| Knowledge graph | `<kb-root>/graph.json` `[CUSTOMIZE]` | Deterministic node and edge graph. **Query with the graph query command or the `kb-graph-walk` skill; never Read whole.** |
| Compiled summaries | `<kb-root>/compiled/` `[CUSTOMIZE: for example decisions.md, incidents.md, carry-forwards.md]` | Generated summaries over the journals and records. |
| Manifest | `<kb-root>/MANIFEST.yml` `[CUSTOMIZE]` | The source roots and the `repo::path` resolution table. |

A pointer is written `repo::path`. Resolve `repo` through the manifest's repository roots (for example `app::docs/adrs/ADR-007-outbox.md` resolves under the checkout the manifest names for `app`), then Read **that one canonical file**, which is small and targeted, never the catalog.

## Navigation by question type

| Question | How |
|---|---|
| Where is the doc about X | the catalog query `<term> [--type ...]`, then follow the printed pointer |
| Current state, last session | the digest; else `PROJECT_CONTEXT.md` (skill `claude-mem`), `current-task.json` in `.claude/progress/` when present (created from `.claude/progress/current-task.json.example`), and the newest `docs/workrecords/<author>/work-record-*.md` (`.claude/rules/work-records.md`) |
| Module status | follow the catalog pointer to the project plan, `[CUSTOMIZE: path to your project plan]` |
| Why was X decided | the catalog query `<topic> --type adr`, follow it to the ADR (`docs/adrs/ADR-NNN-<title>.md`, `.claude/rules/anti-entropy.md` rule 3); for multi-hop use `kb-graph-walk` |
| Carry-forward trace | the graph query for blockers of the module (`kb-graph-walk`); or the compiled carry-forward summary |
| Incident history | the catalog query `<topic> --type incident`; or the compiled incident summary |

## How retrieval works here

Filesystem navigation IS the retrieval. There are no embeddings and no vector store. The catalog is a generated, committed projection of each document's frontmatter; the graph is a deterministic projection of structure the corpus already authors (ADR headers, the project plan's module table, a service table, the carry-forward records, incidents). Both are rebuildable from the canonical Markdown, so when either disagrees with a source file, the source file wins. The query commands are thin readers over these artifacts that print only matches, so the context cost is the answer, not the corpus.

## Anti-patterns

- **Do NOT `Read` the catalog or the graph whole.** Use the query commands. This is the rule that keeps sessions affordable.
- Do NOT hardcode a developer's home folder. Use `$HOME`-relative `<kb-root>`.
- Do NOT duplicate canonical content into the knowledge base. It points; it never copies.
- Do NOT hand-edit the catalog, the digest, the graph or any compiled summary. They are generated. Edit the frontmatter in the source file and rebuild (`[CUSTOMIZE: catalog and graph rebuild command]`).
- Do NOT edit append-only work-record journals to add frontmatter. Existing journals are immutable (`.claude/rules/work-records.md`); only new journals carry it.
- Do NOT reach for vector search or a memory server. The query commands over the catalog and graph are the retrieval surface.

## Related

- `.claude/agents/librarian.md`: the read-only agent that answers one "where is X" question in its own context and returns pointers; dispatch it instead of running these queries yourself when you only need the answer
- `.claude/skills/kb-graph-walk/SKILL.md`: multi-hop and aggregation questions over the same graph
- `.claude/skills/codemap/SKILL.md`: the same discipline for source code
- `.claude/skills/claude-mem/SKILL.md`: `PROJECT_CONTEXT.md`, the first stop for current project state
- `.claude/rules/work-records.md`: journal location and the append-only rule
- `.claude/rules/context-budget.md`: why whole-file reads of generated indexes are the cost to avoid
