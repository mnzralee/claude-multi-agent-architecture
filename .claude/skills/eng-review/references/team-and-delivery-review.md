# Review of delivery artifacts, review by parts, and the consistency review

What Review adds when a change carries delivery artifacts, when the plan says TEAM: on, or when an integration candidate exists. Load this file at step P1 of the workflow when the plan records a conditional gate as triggered or says TEAM: on, and at R4 for the delivery lenses. Instances, claims, caps and the Git rules are owned by [team-mode.md](../../eng/references/team-mode.md) and are cited here, never restated. The severity tests and the blocking rules stay in [risk-and-gates.md](../../eng/references/risk-and-gates.md).

Contents: 1 The delivery lenses. 2 Rollback and rehearsal. 3 Review by lens or module. 4 The consistency review of an integration (shape C). 5 Artifact review at T3. 6 Slice and integration candidates.

## 1. The delivery lenses

The nineteen categories stay. The delivery lens adds checklist lines inside them and opens no twentieth category. Each lens applies only when the plan records its gate as triggered ([risk-and-gates.md](../../eng/references/risk-and-gates.md), Conditional gates). For a gate recorded as not triggered the lens is N/A: read the N/A line in the plan and do not ask for the artifact ([interaction-matrix.md](../../eng/references/interaction-matrix.md), section 2).

| Lens (gate) | Artifacts read, at the version handed over | Categories that carry it | Checklist lines | Route of a finding |
| --- | --- | --- | --- | --- |
| Delivery (DELIVERY) | INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC, RELEASE_RUNBOOK, the pipeline and infrastructure diff, the plan output, the scanner configuration, the threat-boundary record | Security, reliability, backward compatibility, accidental behavior changes (drift) | checklists 4 item 14, 5 item 8, 10.2 | eng-devsecops |
| Data (DATA) | MIGRATION_PLAN and its MG- phases, the migration files and the journal in the diff | Data integrity, reliability, backward compatibility, regressions | checklists 3.12, 4 item 8, 10.3 | eng-data |
| Dependency (DEPENDENCY) | The manifest and lockfile diff, DEPENDENCY_INVENTORY, the DP- records, the SBOM | Security, maintainability, backward compatibility, accidental behavior changes (lockfile churn) | checklists 4 item 7, 10.4 | eng-dependency |
| Observability (OBSERVABILITY) | TELEMETRY_SPEC, the TS- records, alert and dashboard files | Observability, error handling, security (personal data in signals) | checklists 3.14, 10.5 | eng-telemetry |
| Rollout (ROLLOUT) | The flag contract (FL- records, FEATURE_FLAG_REGISTRY), ANALYTICS_PLAN, the rollout plan | Reliability, technical debt, accidental behavior changes, security (a flag that ships on) | checklists 5 item 10, 10.6 | eng-feedback |

Rules for every lens:

1. Read each artifact as you read code: against the acceptance criteria, the frozen contract it cites, the approved deviations and the tier. A finding is a DEFECT or a PREFERENCE by the same test as any other.
2. Review reads and judges. It never applies, edits or re-runs anything. A plan, a scan or a dry run is read from its recorded output, as a claim of whoever produced it. Re-running is eng-verify's job, because a fresh verifier has the shell the reviewer lacks. At T3, L2 for a scan means a different scanner or tool from the one that produced the evidence ([orchestration-mechanics.md](../../eng/references/orchestration-mechanics.md), section 2).
3. An artifact that cannot be read, such as a plan output that cannot be classified by resource, is not passed on. The finding routes to the skill that wrote it.
4. A package with no DP- record, or a change to a delivery file with no artifact behind it, is a finding routed to the owning skill. A secret is named by location, never by value.
5. A finding goes to the owner of the file (last column), and to eng-develop only where the plan named no delivery skill for that file class ([common-contract.md](../../eng/references/common-contract.md), section 14).

## 2. Rollback and rehearsal

A rollback path has one definition, in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 15 (Release readiness): a reverse script that was run, a forward-recovery procedure, or a verified backup restore, each rehearsed in E0 or E1 and accepted by a D-. A reverse script that was never run is not a rollback path.

- For every irreversible change in the footprint, look for a named path and the record of its rehearsal. None is a finding, rated by the harm test. A destructive migration on data in use with no path is CRITICAL ([review-checklists.md](./review-checklists.md), section 6).
- Review reads the record of the rehearsal. It cannot repeat the rehearsal. A doubt that only a run settles goes to eng-verify with the scenario.

## 3. Review by lens or module

Use it when the plan says TEAM: on for review, or when the orchestrator splits a diff that is too large to read in one context. Review is a reader. It fans out within the decision gate of `.claude/rules/ai-orchestration-decision-gate.md` (Gate 4, right-size the fleet) and, where the project sets one, the concurrency cap in `.claude/skills/deliver/references/dispatch.md`, `## Fan-out budget`. The caps on agents in flight while a write instance runs are in [team-mode.md](../../eng/references/team-mode.md), section 13. State the agent count and the rough cost before launch.

1. Parts. A part is one lens (for example security, or one of the five delivery lenses) or one module (a path set). The module parts together cover every hunk of the pinned diff. A lens part reads the whole footprint for its lens. Each part is a read-only reviewer agent with its own brief ([templates/reviewer-brief.md](../templates/reviewer-brief.md), section 4). Its instance key is `review-N` (team-mode.md, section 2).
2. Independence. Each part is a REVIEW at the independence level the tier needs: a fresh context at T1 and T2, and L2 at T3. At T3 each part needs a model or tooling other than the one that wrote the change. A part below the level leaves the gate open, exactly as a single review does. The Result block of each part states its level.
3. Recording. A reviewer agent has no Write tool, so the orchestrator writes each part's claim, result and release entries in the part's own record file (team-mode.md, section 3). Parts write no file, and nobody creates a part report file, under `reports/` or anywhere else. The record file is the only per-part file, and the lead writes the one report. Each part returns findings with local keys (`review-2:n1`).
4. The lead is the lowest-numbered part, review-1, fixed in the plan. The reduce step is the main session running this skill in shape A, after the join. It writes one REVIEW_REPORT, assigns RF- ids by highest plus one, and appends the IMPLEMENTATION_STATUS line and the node entry once (team-mode.md, section 10, Snapshot reports).
5. Coverage in code. The orchestrator checks that every part returned and that the module parts together equal the footprint, by files and hunks ([orchestration-mechanics.md](../../eng/references/orchestration-mechanics.md), section 9). A part missing or unread after one re-dispatch, as a fresh instance on a smaller partition, is BLOCKED with the count (3 of 4 parts) and no verdict.
6. The verdict. The verdict of the change is the worst of the parts, never an average. Worst first: BLOCKED, REJECTED, CHANGES REQUIRED, APPROVED WITH CONDITIONS, APPROVED. One defect found by two parts is one RF- at the higher severity, naming both parts and both categories. Only the owner, by a D-, lowers a severity.
7. Routes. Each finding still has one route. A finding that bounces twice between the same two claims is a C- for the owner (team-mode.md, section 13).

## 4. The consistency review of an integration (shape C)

Trigger: TEAM is on, the integrator has merged every instance, the build is green and Verify has not started (team-mode.md, section 10). Test, Review and Verify run on the integration candidate, never on the parts alone.

- Who. A fresh Review instance that reviewed no part. At T3 it runs at L2. It is read-only, like every reviewer.
- Input. The base-to-integration diff pinned in a file with its hash. The claim list and the merge log, with each instance's claim key. The frozen contracts with their versions. The instances' Result blocks, read as claims. Scope, architecture and the project's conventions, as in any review.
- Looks for. Two names for one option or concept. A convention followed by one instance and not by another. Logic duplicated across instances, found by the existing-equivalent search over the union of the footprints. Two changes that are each right and wrong together. A frozen contract used at a different version. A path in the diff that no claim covers, or a shared file changed by a non-writer.
- Output. RF- findings that name the instance keys involved. A mechanical finding (naming, convention, duplication inside one claim) routes to eng-develop. A semantic finding or a contract question routes to eng-architect or eng-scope. A finding in a delivery file routes to its owner. The orchestrator delivers each as new work at the join, to a fresh instance, and never sends it to a returned one.
- Bounce. A finding returned twice already becomes a C- for the owner (SKILL.md, Re-review, step 4, and team-mode.md, section 13).
- It writes nothing. The main session or the orchestrator records its return once: in the same REVIEW_REPORT when parts were used, or as a new report that links back.

## 5. Artifact review at T3

At T3 each artifact that a triggered conditional gate produced is read at L2, and the owner signs the production step ([risk-and-gates.md](../../eng/references/risk-and-gates.md), section 9). At T2 the same artifacts are read at L1, with a security and blast-radius lens.

- The artifacts: the infrastructure and environment specifications, the release runbook, the migration plan, the dependency inventory and its records, the telemetry specification, the flag registry and the rollout plan. The checklists are in [review-checklists.md](./review-checklists.md), section 10, one for each kind.
- An artifact that is in the footprint counts toward the REVIEW gate. A standalone review of an artifact gates nothing: its verdict is advice, and only the owner's D- approves the artifact.
- The reviewer has no shell. It reads the artifact and its evidence. A fresh verifier re-runs the scanners, the plan or the dry run (section 1, rule 2).
- The owner's D- for a production step cites the RF- ids or the report path of the L2 review. The L3 sign-off on critical paths stays OPEN until the owner records it, and the REVIEW gate stays open with it.
- No model or tooling for L2: DONE WITH CONDITIONS, the gap under UNRESOLVED and the gate open, until the owner waives the shortfall by a D-.

## 6. Slice and integration candidates

An instance of another skill returns a slice candidate, an anchor and its footprint. A slice candidate earns no flag. Review the integration candidate: the anchor as [state-model.md](../../eng/references/state-model.md) defines it, plus the union of the footprints. The Reviewed flag is earned once, on the integration candidate, by the one report, with the tier's independence level for each part. One writer appends the status line.
