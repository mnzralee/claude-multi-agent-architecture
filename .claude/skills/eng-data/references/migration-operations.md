# Migration operations

Load this file at workflow step 10 of SKILL.md (before you send any apply request), when the plan says TEAM: on, and when you place your node in a workflow. It holds three things: how a migration is applied to a shared or production target, how you work as one of several instances, and where Data sits in the workflows.

## 1. Applying to a shared or production target (A3)

Data never applies on its own authority. When the owner approves an occasion and names Data as the executor, run exactly the listed steps under the environment claim. Otherwise the executor is the one the approval names (DevSecOps through the pipeline, or the owner from the runbook), and you supply the procedure and the checks.

1. The approval D- names the environment, the exact command or plan hash, the resolved target, the artifact digest, the cost cap, the abort criteria, the rollback path and the executor ([risk-and-gates.md](../../eng/references/risk-and-gates.md), section 11). One approval covers one phase on one environment. It is void when the plan, the base revision or the target's observed state changes.
2. Before the step: repeat the ledger and schema comparison of workflow step 1. Confirm the backup is verified, or that a D- accepts the loss window. Confirm the recovery class and the agreed deploy order (the migration job runs before the application rollout).
3. Write `started` (plan hash, target, approval D-) before the step and `result` after it. The step runs detached under its named time budget. On expiry, do not kill it: probe the state read-only, report the elapsed time and state, and wait for the owner.
4. After the step: read the migration head and run the integrity checks read-only. Set the applied line for that environment in MIGRATION_PLAN, citing the D-. Verify runs again after each phase.
5. Each environment and each phase is its own approval. The contract phase is a later run under the contract step gate in SKILL.md.
6. A failed step is never retried. Follow FAILURE HANDLING in SKILL.md.

An apply outside E0 or E1 needs an environment claim keyed by the resolved target (for example `env:E1:<host>/<database>`), held by one executor from `started` to `result` ([team-mode.md](../../eng/references/team-mode.md), section 6).

## 2. Working as one of several instances

Only the orchestrator creates instances, and only when the plan says TEAM: on. The maximum number and the caps by tier are in [team-mode.md](../../eng/references/team-mode.md), sections 5 and 13.

- Contract owner. Before the split you freeze the schema contract at a named version and reserve the block of migration-tool file numbers, in the project's own numbering. MG- ids come from the block in each claim, and file numbers are never MG- ids. A change to the contract mid-flight is a stop-the-line: every instance whose claim reads or writes it re-baselines before it writes again.
- Partition. By table or domain, for design. Design instances run in parallel for design, locking and query-plan analysis. They may draft migration files in per-instance paths. They never write the journal or the schema barrel.
- Private databases. Each instance validates on its own private disposable database in E0, never a shared one.
- One writer. Exactly one writer, the lead Data instance or the integrator, numbers, writes and journals the migration files and the schema barrel after integration, from the reserved block. Unused numbers in the block stay retired. Two nodes that write the journal run in sequence.
- Applying stays serial. A migration reaches a shared environment only from the integration branch, in journal order, by the single executor that holds the environment claim, after you have checked the dependency order between the instances' migrations. A migration applied to a shared environment from any other branch makes it CONFLICTING and stops the run.
- Return. Each instance returns its proposed entries, with local keys, in its Result block, and appends to no shared file. The lead writes MIGRATION_PLAN in the reduce step after the join ([team-mode.md](../../eng/references/team-mode.md), sections 3, 5 and 7).
- Conflicts. A conflict inside claimed-disjoint paths means a claim was violated: stop and route it. A semantic conflict between two instances' migrations goes to you as contract owner, or to Architect or Scope. A finding that bounces twice between the same two claims is a C- for the owner.

## 3. Where Data sits in the workflows

The four overlays are S1 (Pattern A, modern enterprise feature delivery), S2 (Pattern B, legacy refactoring and platform upgrade), S3 (Pattern C, production incident or defect remediation) and S4 (Pattern D, controlled new-feature release). They are not the staged-release workflow named S with no digit. The order inside them is set by the orchestrator from dependencies, in [workflows.md](../../eng/references/workflows.md), sections 2, 11 and 13.

- S1. Data follows Architect, in the contract wave. A node that writes a migration, schema, seed or index definition runs alone among writers, after Architect and before Develop, and freezes the schema contract and the MG- block. A second Data node, in validate mode, validates the merged candidate on the merged result before Test and Review close. Verify follows the DATA gate. DevSecOps deploys after Review closes.
- S2. Data follows Scope, in workflow M, after characterization tests, and Develop follows in small behavior-preserving steps. Each irreversible step has a rollback path before cutover, and the old version stays deployable and the data stays compatible with it until the contract phase.
- S3. Data runs only when Debug names it and the incident needs it. A fix in a migration file is Data's. Containment is A3 for each occasion.
- S4. The migrations ship with the release. The contract phase is a later run, once the compatibility window has closed and no old reader remains.
- Workflow M, data migration and backfill, is yours to lead. Audit reads the data first (shape, volume, owners, consumers, the migration head of each environment). Architect records the strategy, the compatibility window and the downtime budget. You write the plan as an MG- record with named phases: expand, dual write, backfill, switch reads, validate, contract. Each phase has a backup and a recovery note. Develop adapts the source to each phase. Test runs on a copy or synthetic data at volume. Verify runs a non-production dry run with reconciliation. The owner approves each environment and each phase in turn, and each phase is its own A3. A disagreement between you and Architect is a C-.
- Performance work. You supply query plans and index options. Develop makes the change.
