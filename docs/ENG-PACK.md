# The eng pack: an optional engineering-lifecycle orchestrator

The eng pack is an optional set of seventeen skills that run one engineering change through its whole lifecycle with explicit ownership, gates and resumable state: an orchestrator (`eng`) and sixteen specialists (`eng-scope`, `eng-architect`, `eng-uiux` and the rest). It sits beside the template's own skills and agents. Nothing else in the template depends on it, and you can leave it out without losing anything the rest of the kit does.

## What it is

The orchestrator never makes an engineering decision. It triages the request, rates a risk tier (T0 to T3), names the dimensions the change touches (product, engineering, operational), builds the smallest safe dependency graph of specialists, checks each gate on its proving artifact, and keeps a workflow record so a new session resumes without redoing finished work. The owner decides; each specialist does one job.

| Skill | Owns |
| --- | --- |
| `eng` | The workflow only: which skills run, in what order, and whether the whole is done |
| `eng-scope` | What to build: scope, MVP, requirements with AC ids, change control |
| `eng-architect` | How it is structured: boundaries, contracts, data model, failure behavior, decision records |
| `eng-uiux` | Screens, flows, states, accessibility and copy, and the build contract for Develop |
| `eng-audit` | What actually exists, read-only, with evidence and coverage |
| `eng-develop` | The approved change in application source, as the smallest coherent diff |
| `eng-data` | Schema evolution, migrations, indexes, seeds, masking and recovery |
| `eng-dependency` | Third-party components: need, license, advisories, pinning, lockfiles, SBOM |
| `eng-test` | Automated protection written from acceptance criteria and contracts |
| `eng-debug` | The root cause of a failure of unknown cause, and the smallest fix with regression protection |
| `eng-devsecops` | Provisioning, build, deploy, environments, secrets handling and rollback |
| `eng-telemetry` | The runtime evidence that must exist: logs, metrics, traces, SLOs and actionable alerts |
| `eng-feedback` | Flags, kill switches, staged rollout and analytics events |
| `eng-verify` | Proof on the running system, one status per acceptance criterion |
| `eng-review` | The independent post-build verdict, with ranked findings |
| `eng-document` | The append-only record of a verified change: changelog, PR text, release and rollback notes |
| `eng-sync` | Living context files kept true to the code, never overwriting a decision |

The one-line contract of each specialist is in `.claude/skills/eng/CARDS.md`. The shared rules every skill reads first are in `.claude/skills/eng/references/common-contract.md`, and the other shared references sit beside it.

## Install

The pack ships as `.claude/skills/eng` plus the sixteen `.claude/skills/eng-*` folders.

- **Plugin.** Installing the template as a Claude Code plugin brings the whole skills folder, the pack included. The template's rules (`.claude/rules/`) arrive only with the scaffold copy, as the README says; where a cited rule is absent, the pack's own references still govern.
- **Copy.** Copy `eng` and every `eng-*` folder together into the project's `.claude/skills/`. Every specialist reads `../eng/references/`, so copying the specialists without `eng` leaves those links dangling. A partial copy is a broken install, not a lighter one.
- **Override.** A project skill of the same name overrides the pack's one on purpose (each SKILL.md opens with "This is the pack default"). To customize, add a project skill or a project rule; edit your own copy, never a plugin cache.
- **Agents it names.** The pack dispatches the template's `prompt-writer`, `researcher`, `reviewer`, `verifier`, `debugger`, `architect`, `backend-impl`, `frontend-impl`, `db-specialist`, `infra-impl` and `docker-deploy` agents. A copy of `pack:eng` brings `backend-impl`, `frontend-impl`, `db-specialist` (eng-develop and eng-data dispatch them) and `verifier` (eng-verify's fresh context) with it. The others the specialists name, `infra-impl`, `docker-deploy` (pack:infra), `e2e-tester` (pack:frontend), `code-quality-auditor` (pack:code-quality), `librarian` (pack:knowledge-base) and `work-recorder` (pack:memory-and-learning), are used where installed; add their pack when you need them. Each agent's own frontmatter sets its model; the pack names no model.

Details: `.claude/skills/eng/references/orchestration-mechanics.md` section 17.

## How to run it

```
/eng add customer export to the reporting module
/eng plan add subscription billing     (plan only, then parked for the owner)
/eng status                            (read-only)
/eng resume WF-004
/eng decay                             (read-only decay check)
```

A specialist can also be called alone (`/eng-scope ...`); it keeps the same rules and returns the same Result block. State is written at run time under the project's state root, `docs/engineering/` by default when the project has a `docs/` folder, else `engineering/` at the project root; working files go under `work/` there, which the project keeps out of version control. Nothing is created in advance, and a read-only question creates no state.

## Which to use when

No pair below is a merge: each eng skill keeps its own record formats, gates and routing, which its template counterparts do not have.

| eng skill | Template counterpart(s) | When to use which |
| --- | --- | --- |
| eng | `deliver`, `multi-agent-orchestration`, `review-board`, `plan-feature` | `plan-feature` for a single change; `eng` when one change needs several specialists with gates and resumable state; `deliver` for a multi-lane program of many work packages (it keeps its own S/F/P/I/M tiers and never composes eng); `review-board` is a pre-execution plan critique either can call; `multi-agent-orchestration` is the dispatch mechanics both use |
| eng-scope | `plan-feature`, `module-planning`, `founder-skill` | eng-scope decides WHAT (MVP, requirements with AC ids, change control); `plan-feature` and `module-planning` decide HOW to build an already-approved thing; `founder-skill` critiques the idea before any scope |
| eng-architect | `architect` agent, `api-design` | eng-architect is the decision procedure and its ADR and contract records; the `architect` agent is the read-only subagent that can run it in fresh context; `api-design` holds the URL and response conventions the contracts follow |
| eng-uiux | `uiux-designer` agent, `frontend-design-system`, `design-director` | Inside an eng run, eng-uiux owns screens, states, accessibility and the build contract. Outside eng, the trio (`uiux-designer`, `design-director`, `design-critic`) and `frontend-design-system` stay the default. eng-uiux follows `hig-design-principles.md` and the `motion-director` numbers. `uiux-designer` is not rewired to it |
| eng-develop | `backend-impl`, `frontend-impl`, `ponytail` | eng-develop is the build procedure (smallest coherent diff, stop-and-override); the impl agents are the subagents it dispatches for a stated path set; `ponytail` is the minimization lens it applies |
| eng-data | `db-specialist` agent, `database-safety.md` | eng-data decides schema evolution, migrations and recovery rehearsal; `db-specialist` executes ORM work; `database-safety.md` binds both |
| eng-dependency | `security` agent (supply-chain findings), `review` | eng-dependency decides whether a component is acceptable (need, license, advisories, pinning, SBOM); `security` and `review` report vulnerabilities in code; neither decides a component |
| eng-test | `tdd-workflow`, `tester` agent, `testing-pyramid.md` | `tdd-workflow` is the red-green discipline a builder follows while building; eng-test writes the protecting suite afterwards from acceptance criteria; `tester` is the subagent either can dispatch |
| eng-debug | `systematic-debugging`, `debugger` agent | Same job. Inside an eng run use eng-debug (its debug record and routing); outside, `systematic-debugging`. The `debugger` agent is the read-only diagnosis subagent both use |
| eng-devsecops | `infra-impl`, `docker-deploy` agents, `infra-engineer` | eng-devsecops decides provisioning, pipeline, environments and rollback; `infra-impl` and `docker-deploy` write the manifests and images it plans; `infra-engineer`, where installed, adds the host and cluster layer under it |
| eng-telemetry | `error-observability.md` | eng-telemetry decides which signals, SLOs and alerts must exist; `error-observability.md` is the coding rule for how errors are logged |
| eng-feedback | none | No counterpart: flags, staged rollout and analytics events are new |
| eng-verify | `verification`, `verification-before-completion`, `verifier` agent, `interactive-live-testing`, `e2e-tester` | eng-verify proves acceptance criteria on the running system, one status each; `verification-before-completion` is the done gate for any task; `verification` is the pre-deploy checklist; `verifier` re-executes claims in fresh context; live-testing and `e2e-tester` are the drivers it may use |
| eng-review | `review`, `reviewer` agent, `review-board`, `security` | eng-review is the independent post-build verdict with ranked findings; `review` is its checklist; `reviewer` is the fresh-context subagent; `review-board` reviews a plan before building |
| eng-audit | `code-quality-auditor`, `retire-audit`, `researcher` | eng-audit inventories what exists, read-only, with coverage; `code-quality-auditor` scores health; `retire-audit` hunts code to delete; `researcher` is the quick lookup subagent |
| eng-document | `work-recording`, `work-recorder` agent, `pr`, `commit` | eng-document writes the change record (changelog, PR text, release and rollback notes) after verification; `work-recording` writes the session story; `pr` and `commit` perform the git acts |
| eng-sync | `claude-mem`, `napkin`, `librarian` | eng-sync corrects living context files against the code and never overwrites decisions; `claude-mem` owns `PROJECT_CONTEXT.md`; `napkin` owns `mistakes.log`; `librarian` finds facts. Where both exist, eng-sync updates `PROJECT_CONTEXT.md` through `claude-mem`'s format |

The same table is the `## Which to use when` section of `.claude/skills/eng/SKILL.md`, and each specialist repeats its own row.

## What was decided, and what was not rewired

- The pack is its own optional layer. It cites template skills, agents and rules; template skills gain no dependency on it.
- `deliver` is not rewired to compose `eng`. It keeps its own tiers, phases and SERB, and uses `plan-feature`, `review-board`, `multi-agent-orchestration` and `verification-before-completion` directly.
- `uiux-designer` is not rewired to `eng-uiux`. Outside an eng run, the design trio and `frontend-design-system` stay the default.

## How the pack fits the template's rules

- **Questions.** The pack asks the owner only what blocks a material decision, in one question shape written out in `common-contract.md` section 7 (one decision per question, recommendation first, honest alternatives, plain words, and four pre-checks). That agrees with `.claude/rules/operating-standard.md` item 4: reversible steps that follow from the request proceed.
- **Reports.** The Outcome line comes first in every mode, then the queue of unresolved items (`.claude/rules/operating-standard.md` item 1).
- **Fan-out cost.** The agent count and rough cost are stated before any fan-out (`.claude/rules/ai-orchestration-decision-gate.md` Gate 4).
- **Writers.** The default is one writer at a time (Gate 3 of the decision gate). TEAM mode, where several write instances run at once, is an explicit owner opt-in exception on the terms in `team-mode.md` section 1: disjoint partitions in separate worktrees, commit turns on any shared tree, and the concurrency cap in `.claude/skills/deliver/references/dispatch.md`, "Fan-out budget".
- **Commits.** A skill commits only when the owner asks, one commit per the project's `.claude/rules/git-workflow.md` (file by file in the template default), with `git commit --only -- <path>` as the form.
- **Models.** No agent table names a model; each agent's frontmatter sets it, routed by role as `docs/MODEL-ROUTING.md` describes.
- **Secrets.** No secret or personal data goes into an artifact, brief, commit message or reply, the same bar as `.claude/rules/security-standards.md`.

## Customize

- `[CUSTOMIZE: a team-mode selftest command]` in `skill-evals.md` static check 12 and `team-mode.md` section 14. The template ships none; until a project builds one, the check is reported NOT RUN and the section 14 steps are run by hand.
- The state root, the commit protocol, path ownership and the serialize-always list come from the project's own rules first (`common-contract.md` section 3).
- The `codemap` skill, where installed, is the audit's first stop (`CARDS.md`); otherwise Grep and Glob.

## Provenance records

`references/spec-trace.md` and `references/spec-gaps.md` are the authoring trace of the pack: every requirement of the original specifications mapped to where it landed, and every gap and how it was filled. The specifications themselves are not shipped, so their ids and line ranges are provenance only. `skill-evals.md` static check 8 verifies that every trace row names a pack file and heading that exist. Dropping both files, together with static check 8, is an open owner decision.

## Related

- `.claude/skills/eng/SKILL.md`, `.claude/skills/eng/CARDS.md`, `.claude/skills/eng/references/`
- `docs/WORKFLOW-SKILLS.md`, `docs/MODEL-ROUTING.md`, `docs/HOOKS-OPT-IN.md`
- `.claude/rules/ai-orchestration-decision-gate.md`, `.claude/rules/operating-standard.md`, `.claude/rules/git-workflow.md`
