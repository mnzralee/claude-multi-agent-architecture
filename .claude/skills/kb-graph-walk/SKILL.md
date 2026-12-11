---
name: kb-graph-walk
description: Answer multi-hop and aggregation questions over the project's knowledge graph that Grep and the catalog cannot, such as which carry-forwards block a module, which ADR superseded another and with what scope, or which services implement a module. The graph is a deterministic, generated file queried with a graph query command (never read whole); every node and edge cites its source line.
---

# kb-graph-walk

Use this when a question needs to follow edges, not just locate a file. The graph is `<kb-root>/graph.json` (`[CUSTOMIZE: KB root, default $HOME/kb]`, and the graph's file name), a deterministic projection of structure the corpus already authors: ADR headers, the project plan's module table, a service table, the carry-forward records, incidents. It is rebuildable from canonical Markdown. If it disagrees with a source file, the Markdown wins, and you trigger a rebuild (`[CUSTOMIZE: graph rebuild command]`).

This skill ships no graph tooling: the generator and the query command are `[CUSTOMIZE]`. The flags below are the interface contract a query command must provide for this skill to hold. Without a graph, answer multi-hop questions by hand: Grep the ADR headers and records for each hop, and say the walk was manual.

## Token discipline (read this first)

In a measured case the graph was about 142k tokens. **Never `Read` it whole, and never load and print the whole object.** Query it with the graph query command, which loads the graph inside its own process and prints ONLY the matched nodes and edges (tens of tokens). A single whole read can consume most of a context window; a query costs the answer.

```bash
Q="[CUSTOMIZE: graph query command, for example <kb-root>/tools/kbgraph]"
$Q --blockers Module:<id>                    # carry-forwards blocking a module
$Q --to ADR:<id> --edge SUPERSEDES           # what superseded an ADR
$Q --from ADR:<id>                           # what an ADR amends versus supersedes
$Q --to Module:<id> --edge IMPLEMENTS        # services implementing a module
$Q --node <key>                              # nodes matching a key
```

## Schema

`[CUSTOMIZE: your node and edge types]`. A schema that has worked, as a starting point:

- Node `id` is `Type:naturalKey`. Node types: `Service`, `Module`, `ADR`, `Decision`, `Incident`, `Person`, `Commit`, `CarryForward`, `ReviewFinding`, `Risk`, `Runbook`, `Session`, `SessionMemory`, `Arc`.
- Edge types: `DEPENDS_ON`, `IMPLEMENTS`, `DECIDED_BY`, `SUPERSEDES` (carries `props.scope`), `AMENDS`, `CAUSED`, `RESOLVED_BY`, `TOUCHES`, `CARRIES_FORWARD`, `RATIFIED_BY`, `OWNED_BY`, `REMEMBERS`, `DOCUMENTED_IN`.
- Every node and edge carries `props.source` as a `repo::path#Lnn` pointer, so every answer is auditable back to canonical Markdown. The query command must print it.

## How to query

Default to the query command. For transitive walks where `sqlite3` is available, a SQLite projection of the graph with recursive common table expressions is cheaper still (`[CUSTOMIZE: SQLite projection and its canned queries]`). Only fall back to a one-off script when the query command lacks the shape you need, and even then print a filtered, mapped projection, never the whole graph.

| Question | Query |
|---|---|
| Which carry-forwards block module N | `--blockers Module:<N>` (then `--from CarryForward:<id> --edge OWNED_BY` for the owner) |
| Which ADR superseded X, and with what scope | `--to ADR:<X> --edge SUPERSEDES` (the source line carries the scope) |
| What does ADR Y amend versus supersede | `--from ADR:<Y>` (split the printed `AMENDS` and `SUPERSEDES` edges) |
| Which services implement module N | `--to Module:<N> --edge IMPLEMENTS` |
| What depends on module N | `--to Module:<N> --edge DEPENDS_ON` |

## Rules

- **Never `Read` or wholly load and print the graph.** Use the query command. This is the rule that keeps graph questions affordable.
- Do NOT hardcode a developer's home folder. Use `$HOME`-relative `<kb-root>`.
- Cite the `props.source` of every node and edge you walk. The graph is evidence, not opinion; resolve the pointer (Read the line) before you rely on it, as `.claude/rules/deterministic-review.md` asks of any claim.
- Never hand-edit the graph. It is generated. Edit the source Markdown and rebuild.
- If a walk returns nothing where you expected something, suspect staleness: rebuild and recheck before concluding the relationship does not exist. An empty answer from a stale graph is not absence.

## Related

- `.claude/agents/librarian.md`: the read-only agent for one-fact lookups; it has no graph tier of its own, so dispatch this skill's walk when a question needs edges
- `.claude/skills/kb-nav/SKILL.md`: locating a document through the catalog, the first step before a walk
- `.claude/rules/anti-entropy.md`: rule 3, ADRs are append-only and superseded, never edited, which is what makes `SUPERSEDES` edges trustworthy
- `.claude/rules/deterministic-review.md`: every claim carries a resolvable pointer
