# Routing architecture decisions to the specialists

Load this file at workflow steps 5 and 8 of the design run, whenever the design touches stored data, delivery, a component, runtime evidence or a rollout, and whenever several instances will build against your contracts (section 4).

Shared rules live in [common-contract.md](../../eng/references/common-contract.md), [interaction-matrix.md](../../eng/references/interaction-matrix.md), [team-mode.md](../../eng/references/team-mode.md), [workflows.md](../../eng/references/workflows.md), [risk-and-gates.md](../../eng/references/risk-and-gates.md) and [state-model.md](../../eng/references/state-model.md). They are not repeated here.

Contents: 1 Boundaries. 2 Which decision goes to which specialist. 3 Technology and provider decisions, with Dependency. 4 Contracts: freezing, versions and change. 5 Where you sit in overlays S1 to S4. 6 The three dimensions.

## 1. Boundaries

You decide what technical architecture is appropriate. The delivery specialists decide how it is carried out. None of them writes application business logic (Develop) or product scope (Scope), and you write none of their files.

| Pair | You decide | The other decides |
| --- | --- | --- |
| eng-devsecops | The architecture: style, runtime boundaries, deployment targets, the recovery figures the owner gave, the non-functional targets | How it is securely and reproducibly provisioned, built, deployed and operated, database infrastructure included: infrastructure and pipeline definitions, ENVIRONMENT_SPEC, RELEASE_RUNBOOK, rollback |
| eng-data | DOMAIN_MODEL, DATA_MODEL, the choice of store, data ownership, the migration strategy, the compatibility window, the downtime budget | How application data evolves safely: migration files, MG- records, indexes, seed and masking scripts, the MIGRATION_PLAN with forward and reverse steps and the dry run |
| eng-dependency | The technology, and the components the architecture names: fit, data received, exit path, cost model | Whether that component and version is acceptable: license, maintenance, advisories, pinning, as a DP- record |
| eng-telemetry | System boundaries and failure surfaces, and which failures must be visible | What runtime evidence must exist: TELEMETRY_SPEC, TS- records, alerts. Debug decides what the evidence means. |
| eng-feedback | The seams where a flag can sit safely, and the effects that cannot be undone | How a feature is exposed and measured: flags, rollout, analytics. Scope decides what the product does next. Analytics never silently become a requirement or an architecture target. |

- A disagreement between you and Data, DevSecOps or Dependency that the requirements do not settle is a C- item for the owner ([interaction-matrix.md](../../eng/references/interaction-matrix.md) section 5, pair 11). Put your recommendation first, with reasons.
- Where a project has no Data run, no MIGRATION_PLAN, no INFRASTRUCTURE_SPEC or no TELEMETRY_SPEC (the gate is not triggered), the steps stay in ARCHITECTURE sections 12 and 13, so no pointer dangles.
- Where a specialist artifact exists, ARCHITECTURE holds the decision and `source-of-truth: path@anchor`, and does not restate the artifact.
- On the migration, Data writes the plan (forward and reverse steps, dry run) and you write the strategy, the window and the budget.

## 2. Which decision goes to which specialist

| The design touches | Conditional gate | Specialist | You hand over | You keep |
| --- | --- | --- | --- | --- |
| Stored data: a table, retention, the migration strategy | DATA | eng-data | DOMAIN_MODEL, DATA_MODEL, data-boundary rules, migration strategy, compatibility window, downtime budget, D- ids | The model and its decisions |
| Runtime, hosting, deployment, pipeline, environments | DELIVERY | eng-devsecops | Runtime architecture, boundaries, deployment targets, RTO, RPO, non-functional targets with the source of each, D- ids | The architecture and its targets |
| A named third-party component, framework, provider or base image | DEPENDENCY | eng-dependency | Technology constraints, the components named and why each was chosen, D- ids | The technology choice |
| A workflow tagged critical, a system boundary, a failure surface | OBSERVABILITY | eng-telemetry | Boundaries and failure surfaces as decided | The boundaries |
| A staged release, a flag seam, an effect that cannot be undone | ROLLOUT | eng-feedback | The seams, and the irreversible effects | The seam decisions |

- The orchestrator records each gate as triggered or N/A in the plan. It decides which specialist runs and in what order. You name the gate and the specialist in NEXT and ROUTED TO, and you never call one.
- The tier rule is in [risk-and-gates.md](../../eng/references/risk-and-gates.md), Gates by tier. A project without the thing a specialist manages gets a one-line N/A in the plan ([project-kinds.md](../../eng/references/project-kinds.md)).
- A handoff carries what is decided. An undecided choice stays a U-, marked blocking or non-blocking for that specialist. An empty preserved field is a gap the receiver sends back.
- A change request that comes back is decided here: an infeasible limit, a model that cannot be migrated safely, lock-in, a cost or privacy conflict. Amend by a new D- (the owner decides when it is material), or answer with the reason and the cheapest alternative.
- A change request from Dependency about lock-in or a structural need reaches you through the orchestrator, when the decision is bigger than a component.

## 3. Technology and provider decisions, with Dependency

Section 6 of [decision-checklists.md](decision-checklists.md) lists six criteria. When the DEPENDENCY gate applies, they split. Two assessments of one component can disagree, and the technology D- goes stale when an advisory changes.

- You record fit, data received, exit path and cost model in the technology D-.
- For license, maintenance and known advisories the D- cites the DP- id from eng-dependency. That is Dependency's assessment, not yours.
- The D- may be written proposed before the DP- exists. It cannot become DECIDED while a blocking DP- is open.
- The owner's decision is still needed for a provider that receives personal, confidential or regulated data, a license with distribution or network-use obligations, and an exit path that is hard to reverse.
- You choose the technology. Dependency accepts the component and version (accepted, rejected or conditional). A rejected DP- that the design needs comes back to you as a change request.
- Where the DEPENDENCY gate is N/A, or Dependency runs in lite mode, record the license, maintenance and advisory criteria yourself, as section 6 of the checklists says.

## 4. Contracts: freezing, versions and change

You are the contract owner of the API, events and shared types ([team-mode.md](../../eng/references/team-mode.md) section 7). These steps run when the plan says TEAM: on, or expects several instances to build against your contracts. With TEAM off, the contract is simply the approved version of API_CONTRACTS.

1. Freeze before the split. The contract is frozen at the version the owner approved: a decision artifact is approved before Develop builds from it ([interaction-matrix.md](../../eng/references/interaction-matrix.md) section 2). The header carries `version: N`. Name the contract for the plan as its name, owner skill (eng-architect), paths and version: `ARTIFACT@N` ([state-model.md](../../eng/references/state-model.md)), or `git rev-parse <base>:<path>` for a project file. Each brief cites it in its based-on line.
2. Derived artifacts. Types and clients generated from the contract are made once, into the base, before the split, by the project's own generator command. Name the command and the output paths in API_CONTRACTS. You write no source, so a run that writes source goes to eng-develop as a routed item.
3. Only you write a frozen contract. The orchestrator's footprint check fails a non-owner diff on a frozen path, and a Result whose based-on is older than the current version is STALE. Report either to the orchestrator and edit nothing of the other party's.
4. A change mid-flight is a contract stop: a stop-the-line for the team, not the security event in [risk-and-gates.md](../../eng/references/risk-and-gates.md). The orchestrator stops the affected instances. You change and version the contract, by a new D- that supersedes the old one when the change is material, and the owner decides. Every instance whose claim reads or writes the contract re-baselines before it writes again. A change that touches two partitions is a contract change.
5. At integration, a semantic conflict about a contract reaches you from the integrator with both sides intact. Decide it by a D-. A finding that bounces twice between the same two claims is a C- for the owner.
6. You are one write instance. Lookups and assess reads fan out as readers (the researcher agent). In a team run you return proposed D-, A-, U- and C- entries in the Result block under local keys, and the writer the plan names appends them by compare-and-swap. You append to no shared ledger yourself.
7. Contracts owned by others are frozen by their owners: schema and generated types by eng-data, configuration keys by eng-devsecops, flags by eng-feedback, telemetry names by eng-telemetry, package versions by eng-dependency, design tokens by eng-uiux. Cite the version you rely on, and treat a newer version as a reason to re-check your design.

## 5. Where you sit in overlays S1 to S4

The owner's four delivery patterns are the overlays of [workflows.md](../../eng/references/workflows.md) section 11. The orchestrator sets the order from dependency relationships, never from a picture, and activates you only when your trigger holds. The staged-release workflow S with no digit is a different thing.

| Overlay | The owner's pattern | Your node |
| --- | --- | --- |
| S1 | Pattern A, modern enterprise feature delivery | After Scope, and after UI/UX when the surface is user-facing. Your handoffs open the contract wave: Data authoring, the Dependency decision for the components you name, the Telemetry contract and the Feedback contract. Contracts are frozen before Develop. A contract that changes mid-flight makes every node built on it STALE. |
| S2 | Pattern B, legacy refactoring and platform upgrade | Before Scope you run an assess run only, read-only, beside the Dependency inventory and the Telemetry baseline, from one recorded baseline. It writes no shared artifact. Design decisions follow Scope, then Data and Develop. |
| S3 | Pattern C, production incident or defect remediation | Only when Debug names you, because the code is not the source. Decide, then hand to Develop. Data, Scope, DevSecOps, Dependency and Feedback run only when Debug names them too. |
| S4 | Pattern D, controlled new-feature release | Between UI/UX and Develop. Name the seams where a flag can sit and the effects that cannot be undone for Feedback. Exposure, observation and analysis are not yours. Analytics reach Scope only through change control, and nothing in scope changes on a report alone. |

## 6. The three dimensions

You belong to engineering correctness with Develop, Data, Dependency, Test, Review and Debug. Product correctness is Scope, UI/UX and Feedback. Operational correctness is DevSecOps, Telemetry, Verify, Document and Sync. Audit reads all three.

The orchestrator decides which dimensions a task touches, in what order, and which run together. The aim is never every skill on every change. It is the depth the risk, complexity, uncertainty and lifecycle state require. The no-impact record in the workflow, and T0 with no ARCHITECTURE, are that principle applied to you ([workflows.md](../../eng/references/workflows.md) section 15).
