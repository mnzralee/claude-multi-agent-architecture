---
name: codemap
description: Query the project's living code map before exploring code, when one is installed. Use before reading source to orient, before planning or reviewing a change, before dispatching a sub-agent, or to answer where something lives (a unit's key files and links, a symbol, a route's handler and callers, a model's writers, an env var, what a file change breaks and which tests to run). The map is deterministic, regenerated from git at no model cost, and answers carry file:line so you Read at an offset instead of exploring. Without a map, fall back to Grep and Glob.
---

# codemap

A code map is a live, deterministic index of every repository in the project: its units (services, packages, apps, workers, infrastructure, tooling), the file import graph and the links it implies between units, every HTTP route with its resolved full path, handler and callers, every page and API route of the frontends, every ORM model with the units that read and write it, env vars, deployment manifests and live workloads, git churn and hub files. It is rebuilt from `git ls-files`, file stat keys and git history, so it costs no model tokens and is never older than the last edit: each query refreshes it first, and a generator can also refresh it from a PostToolUse hook after each Write or Edit, or from a file watcher within seconds of a change on disk.

A measured case, on a codebase of about sixty units: a unit card is about 3 to 7 KB, while the code it summarizes is typically hundreds of KB. Read the card; open source only at the file:line the map gives you.

This skill does not ship a generator. `[CUSTOMIZE: code map generator and its CLI, for example a script under tools/codemap/ installed on PATH as codemap]`. The command table below is the interface contract: a generator you write or adopt must answer these commands, in this shape, for the rest of this skill (and the agents that brief with it) to hold. When no generator is installed, every row falls back to Grep and Glob, which is what the agents' Grounding block already says ("Code: search with Grep and Glob before opening whole files"). This skill does not change that block; a map is a faster first step in front of it.

## Commands

`codemap` on PATH, or `[CUSTOMIZE: the generator's CLI invocation from the repo root]`.

| Need | Command | Fallback without a map |
|---|---|---|
| Orient in an area: key files, links, surface, data, env, tests | `codemap unit <name>` (a substring works: `codemap unit orders`) | Glob the unit folder, Read its manifest and entry file |
| Where is X (symbol, route, page, model, env var, file) | `codemap find <term>` | Grep for the term's definition |
| Which handler serves a path, and who calls it | `codemap route /api/v1/orders/:id [METHOD]` | Grep the mount and the route, then Grep callers for the path |
| Every route of a service with handler and caller count | `codemap routes <unit>` | Grep the router files of the unit |
| Who reads and writes a model, at which lines | `codemap model <Name>` | Grep ORM client calls on the model |
| What a change reaches: importers, units, routes, pages, tests | `codemap impact <file...>` | Grep importers of the file, one level at a time |
| The tests to run for a change, with the command | `codemap tests <file...>` | Grep test files importing the changed file |
| Where an env var is read and where it is set | `codemap env <VAR>` | Grep the name across code, manifests and env examples |
| API routes no frontend or service calls | `codemap unwired [unit]` | none practical: a Grep per route |
| Most-changed files | `codemap hot [unit]` | `git log --name-only` counted per file |
| What moved in the structure recently | `codemap changes [sinceIso]` | `git log --stat --since=<date>` |
| Freshness, watcher state | `codemap status` | not applicable |

Browsable pages, if the generator writes them: `[CUSTOMIZE: the map's output folder]` with a README, one card per unit, a links page that lists layering breaches, a hotspots page and a structural change log. Keep generated output and cache gitignored per checkout; version the generator and this skill.

## How to use it

1. Before exploring a directory, run `codemap unit <name>`. Before a Grep across repositories, try `codemap find <term>`.
2. Before editing a shared file, run `codemap impact <file>`. After editing, run the command `codemap tests <file>` prints instead of the whole suite. On a shared host this matters: see `.claude/rules/fan-out-budget.md`.
3. When briefing a sub-agent, paste the relevant `codemap unit` output and the file:line pointers into the brief instead of asking it to explore. That is where the savings are.
4. Cite map answers as evidence of structure (observed, from static analysis), never of behavior. Behavior is proven by running the code (`.claude/rules/deterministic-review.md`).

## Limits (read before trusting a negative)

- Static, pattern-based analysis. Paths built at runtime, routers mounted in unusual ways and generic proxies are invisible, so "no caller" and "no backend declares this" are candidates to check, never proof. `codemap route` must mark mounts it could not resolve.
- Model readers and writers come from ORM client calls; raw SQL and access through a shared helper package may be missed.
- Live workload state, when the generator reads it, comes from a read-only cluster query and is cached (10 minutes worked well in a measured case); say how old it is when you cite it.
- A generator must prove itself: `codemap selftest` runs the engine on a throwaway fixture. Run it after changing the generator, and before trusting a map in a new checkout.

## Related

- `.claude/skills/retire-audit/SKILL.md`: "no caller" from a map is a candidate; the retire audit's evidence ladder decides what is dead
- `.claude/skills/deliver/references/spine.md`: an end-to-end level marked not applicable needs a Grep of the routes and callers; a map answer can point where to Grep, and never replaces the Grep
- `.claude/rules/fan-out-budget.md`: run only the tests a change reaches when the host is shared
- `.claude/rules/deterministic-review.md`: structure from a map is evidence of structure, not behavior
- `.claude/agents/librarian.md`: the read-only agent for locating one fact; its code tier (T4) is Grep and Glob, where a map can stand in front
- `.claude/skills/kb-nav/SKILL.md`: the same targeted-query discipline for the project's documents
