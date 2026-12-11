---
name: retire-audit
description: "Scoped, evidence-first audit for code to retire: dead files, unused exports and types, test-only code, legacy paths, plus a lens review of hotspot files (duplicate logic, accidental complexity, redundant calls, debt). Targets one repository and named paths, reuses a committed verdict ledger so unchanged code costs no tokens, and never removes anything itself. Requires knip in the scanned repository."
argument-hint: "<repo dir> <paths...> [depth: scan|verify|attack|plan] [lenses: duplicate-logic,complexity,redundant-calls,legacy-and-debt]"
---

# retire-audit

Keeps the codebase small and clear as it scales, aggressively but safely. It answers: what here can go, why is it unnecessary, what does removing it save, what could it break, and in what order should it go. It audits and plans; the removal is a later, gated step. Input: $ARGUMENTS

## Prerequisites

- Node 18 or later, and git. The scanned path must be the top of a git work tree.
- **knip**, installed as a pinned devDependency in the scanned repository (`npm i -D knip`, then `npm ci`), so `node_modules/.bin/knip` exists. The scan refuses to run a floating `npx knip`, which fetches whatever is latest. A `knip.json` in the repository raises confidence; without one the scan synthesizes a configuration and says so.
- For depths beyond `scan`: the Workflow tool (a Claude Code harness feature, not part of this kit; ask the session whether a tool named `Workflow` is available) that runs `.claude/workflows/retire-audit.js` (it calls `agent()`, `phase()` and `parallel()`), or the same seats dispatched by hand with the prompts in that file. The seats use the `researcher` agent (read-only) and the `architect` agent (plan only).

## What this is not

| Not this | Use |
|---|---|
| An inventory of what a project contains | the `researcher` agent |
| A generic quality score | `code-quality-auditor` (read-only, no Bash, weights quality, security, performance) |
| Whether green signals prove anything | `verification-integrity-sweep` |
| A whole-codebase sweep | a one-off legacy sweep. In one codebase, one such sweep, measured, raised 2,313 candidates across 25 lanes; this skill is its repeatable, scoped successor. |

## The cost model: where tokens are not spent

| Layer | What it saves | Lives in | Lifetime |
|---|---|---|---|
| Scope | everything outside the named paths is never read; over 400 files in scope is refused | `scripts/retire-scan.mjs` | per run |
| Verdict ledger | code whose evidence is unchanged is not judged again; the verdict is reused | `<ledger-dir>/<repo>.ledger.json`, committed (default `[CUSTOMIZE: docs/audits/retire]`, `--ledger-dir`) | evidence digest; a verdict older than 7 days with identical evidence is re-stamped by the scan, not by a model |
| knip cache | a second scope in the same repository costs no second analysis | `~/.cache/retire-audit/`, keyed by head and working-tree hash | until the tree moves |
| Deterministic evidence | importers by production, test, docs and config; citations in plans, skills, scripts and baselines of the project; history; hotspot ranking | `scripts/retire-scan.mjs`, zero model tokens | per run |
| Prompt prefix | sibling agents share one constant prefix and the first batch runs alone, so the rest read it cached | `.claude/workflows/retire-audit.js` | the provider cache, about an hour: it cannot be stored longer, which is why the verdicts, not the prompt, are what persists |
| Models | sonnet audits, opus attacks only what survived the audit and is not REPORT_ONLY; haiku is allowed for the audit seat | workflow args | per run |

`verify` costs one sonnet agent per 8 candidates. `attack` adds opus on survivors only. `plan` adds one sonnet agent. `lenses` add one sonnet agent per 3 hotspot files and run only when asked. A `scan` alone costs nothing.

## Procedure

`S` below is `.claude/skills/retire-audit/scripts`.

1. **Scan (free).** From the project root:
   `node S/retire-scan.mjs --repo <repo dir> --paths <p1,p2> --out <scratchpad>/scan.json`
   `--repo` must be the top of a git work tree; its folder name names the ledger (`--name` to override). Citations are searched in the project that holds the plans and skills (`--project`, default the current work tree). Read `totals`, `notes` and `scope.dirtyInScope`. If `toAudit` and `hotspots` are both 0, the answer is the ledger: report the reused verdicts and stop. If the scope is refused as too large, narrow it; do not pass `--allow-large` without a reason you can write in the register.
2. **Choose the depth** by what the owner needs, and say what it costs before spending it: `scan` (done), `verify`, `attack` (the default for anything that will be removed), `plan` (when removal is wanted now). Add `lenses` only for hotspot files the scan listed.
3. **Respect the fan-out budget** (`.claude/skills/deliver/references/dispatch.md`, section `## Fan-out budget`), then run the workflow `retire-audit` with `args` built from the scan: `label`, `depth`, `today` (the date; a workflow cannot read the clock), `scope` (`repo`, `paths`, `headSha` from the scan), `candidates`, `hotspots`, `lenses`. Optional: `auditor_model` (haiku or sonnet), `adversary_model` (sonnet or opus), `batch_size` (1 to 10).
4. **Re-check what is load-bearing.** A reader's report is a claim. For the three largest READY removals, re-run the importer search yourself from a different angle than the scan's: a second instrument (`[CUSTOMIZE: your code map, dependency graph or editor find-references]`), and a Grep for the bare symbol across every repository you can reach. Read the files named in `risks`.
5. **Record.** Write the register `[CUSTOMIZE: docs/audits]/RETIRE-REGISTER-<scope-slug>-<date>.md` from the workflow result (format in `references/evidence-ladder.md`, section 5), including what was NOT RUN. Then run
   `node S/retire-scan.mjs record --repo <repo dir> --scan <scan.json> --workflow <the workflow's output file>`:
   it joins the run to the scan by id and takes class and digest from the scan, so nothing is retyped, and it refuses a run at a different head than its scan. Commit the ledger and the register by pathspec.
6. **Ask for decisions** on every NEEDS_OWNER with a recommendation and its cost (data touched, sign-ins, new code). Removal of READY items is planned by the `plan` depth and carried out through the normal flow: red test first where behavior changes (`.claude/rules/tdd-discipline.md`), one logical change per commit by pathspec, the repository's gates green, the dead-export register and baselines tightened deliberately.
7. **Confirm the second instrument agrees afterwards.** Nothing should still find what was removed, everything held should still be found, and the structure should shrink by the amount removed. A disagreement is a finding to explain before the push, not noise.

## Hard rules

- Nothing is deleted on a hunch. A file with a live consumer, a decision, a plan, a baseline row or a document that teaches it is KEEP or HELD until that is resolved. `references/evidence-ladder.md` lists the twelve blind spots.
- A REPORT_ONLY class (data schema, contract, infra, money, identity or credential path) is never READY without an owner decision. A database table is dropped only on an explicit instruction and a verified backup (`.claude/rules/database-safety.md`).
- An agent in this workflow never edits, commits, builds, installs, runs tests, touches a cluster or reads a credential.
- Absence needs a positive control. A zero from a search that could not have matched is COULD_NOT_ESTABLISH.
- Run gates when the host is quiet. Scratch work lives in a session scratchpad or under the home folder, never in a fixed `/tmp` path.

## Standing duty

When you see legacy, a duplicate, an unused component or code nobody maintains while doing other work, do not fix it inside that change. Add it to the running list in your work record with the evidence you saw (path and the search that found it), say so in your reply, and let the owner decide. A scoped run of this skill turns the list into a register.

## What the audit cannot see

Dead branches inside live functions, duplicated knowledge, accidental complexity and repeated queries are the lens review's work and are only as good as the hotspot ranking that selects the files. Other repositories, deployed workers and request logs are for the auditor to check and are named in every register as run or NOT RUN. A repository with no `knip.json` gets a synthesized configuration, and its findings are low confidence until one is added.

## Self-tests

```bash
node .claude/skills/retire-audit/scripts/retire-scan.test.mjs     # the scan, ledger and evidence: 34 checks
node .claude/workflows/__tests__/retire-audit.test.mjs             # the workflow, including the blind-spot mirror: 30 checks
```

## Related

- `references/evidence-ladder.md`: the ladder, the twelve blind spots, the verdicts, removal order and register format
- `.claude/workflows/retire-audit.js`: the audit, attack, lens and plan seats
- `.claude/rules/anti-entropy.md`: dead code every branch (rule 2) and hotspot awareness (rule 4)
- `.claude/standards/ANTI-ENTROPY.md`: the dead-code analyzer choice per stack
- `.claude/rules/complexity-limits.md`: the limits the complexity lens measures against
- `.claude/rules/database-safety.md`: tables last, and only with a verified backup
- `.claude/skills/verification-integrity-sweep/SKILL.md`: its reachability lane feeds this audit
- `.claude/agents/code-quality-auditor.md`: the broader, scored quality review
