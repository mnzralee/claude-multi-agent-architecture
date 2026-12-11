# Which to use when

The kit has two ways to run engineering work, and they overlap on purpose. The core skills and agents (`plan-feature`, `deliver`, `review`, `systematic-debugging`, the `architect`, `debugger` and `verifier` agents and the rest) work on their own. The optional eng pack (`docs/ENG-PACK.md`) adds an orchestrator, `eng`, and sixteen specialists that carry one change through its whole lifecycle with gates and resumable state. This page puts each eng skill beside its core counterparts and says when to use which.

## Start here

| You have | Use |
| --- | --- |
| A single non-trivial change | `plan-feature` (Explore, Plan, Code, Commit); a diff you can describe in one sentence needs no plan |
| One change that needs several specialists, gates and state a later session can resume | `eng` |
| A multi-lane program of many work packages, lanes or releases | `deliver` (it keeps its own tiers and never composes eng) |
| A plan to critique before anyone builds | `review-board`, from either path |
| No eng pack installed | the core column below; nothing in the kit depends on the pack |

## Each eng skill against its core counterparts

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

No pair is a merge. Each eng skill keeps its own record formats, gates and routing, which its core counterparts do not have, and no core skill or agent was rewired to call the pack: `deliver` does not compose `eng`, and `uiux-designer` does not hand off to `eng-uiux`.

This table is copied from `docs/ENG-PACK.md` "Which to use when", which is the same table as the `## Which to use when` section of `.claude/skills/eng/SKILL.md`. Each specialist repeats its own row. Change all three together.

## Navigation and infrastructure skills

These four work with or without the eng pack.

| Skill | Core counterpart | When to use which |
| --- | --- | --- |
| `codemap` | Grep and Glob, the `researcher` agent | `codemap` first when a code map is installed, for a unit's key files, a route's handler and callers, or what a file change reaches; Grep and Glob when it is not; `researcher` for a wide read-only sweep in fresh context |
| `kb-nav` | the `librarian` agent | `kb-nav` when the project has a generated knowledge-base catalog to query; `librarian` for one "where does this live" answer from the docs index, the decision records and project memory |
| `kb-graph-walk` | `kb-nav`, the `librarian` agent | `kb-graph-walk` for multi-hop or aggregation questions over a generated knowledge graph (what blocks a module, what superseded a decision); `kb-nav` or `librarian` to locate one document |
| `infra-engineer` | the `infra-impl` and `docker-deploy` agents, `eng-devsecops` | `infra-engineer` for hosts, operating systems, cluster topology, storage and capacity; `infra-impl` for an application's manifests; `docker-deploy` for images; `eng-devsecops`, inside an eng run, decides provisioning, pipeline and rollback, with `infra-engineer` as the host and cluster depth under it |

## Related

- `docs/ENG-PACK.md`: what the eng pack is, how to install and run it
- `docs/AGENT-GUIDE.md`: when to use which agent
- `docs/WORKFLOW-SKILLS.md`: the four workflow skills on the Operating Standard
- `.claude/skills/eng/SKILL.md`, `.claude/skills/deliver/SKILL.md`, `.claude/skills/plan-feature/SKILL.md`
