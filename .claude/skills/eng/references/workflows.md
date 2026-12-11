# Workflows

This file gives the ordered chains of skills for each kind of engineering work, with the gates, parallel groups and stop conditions, and the rules for choosing and shrinking a chain. The orchestrator reads it to build a plan. A specialist run alone reads it to see what usually comes next.

Tiers, gates, severity, independence and waivers are in [risk-and-gates.md](./risk-and-gates.md). Feature states, the candidate id and the WF- record are in [state-model.md](./state-model.md). Materiality and the Result block are in [common-contract.md](./common-contract.md). The parallel safety check, the existence check, resumption and limits are in [orchestration-mechanics.md](./orchestration-mechanics.md). Edges are in [interaction-matrix.md](./interaction-matrix.md). Parallel delivery by several agents or people, claims and the Git rules are in [team-mode.md](./team-mode.md). Projects that are not software are in [project-kinds.md](./project-kinds.md). This file does not restate them.

Contents.

- 1 How to use the chains. 2 Order rules. 3 Classifying the request, and the twelve project states. 4 Shrinking a chain, and the four light paths.
- 5 Workflows A to G. 6 Other workflows, H to R, then S, T and Y. 7 UI/UX flows U1 to U4.
- 8 The project loop, compound requests and mid-run conversion. 9 Impact analysis and change control. 10 Decay modes and who defends against them.
- 11 Overlays S1 to S4, the owner's Patterns A to D. 12 When each delivery skill runs, and the smallest safe chain. 13 New parallel branches and their safety checks.
- 14 Parallel delivery (team mode). 15 The three dimensions.

Workflow letters. A new project, B existing project, C new feature, D1 bug, D2 incident, E scope change, F pre-release, G post-release maintenance (section 5). H refactoring, I architecture change, J legacy onboarding, K partially implemented project, L dependency, framework or runtime upgrade, M data migration, N deprecation, O security, P performance, Q prototype, R investigation, S staged release, T infrastructure or pipeline change, Y flag retirement (section 6). U1 to U4 are the UI/UX flows (section 7). The letters S1 to S4 are overlays, not workflows (section 11). S with no digit is the staged release workflow.

## 1. How to use the chains

1. A chain is a pattern. The plan for a task is a graph generated for that task. Any graph shown here is an illustration.
2. Read "then" as sequential and "+" as skills that may run in parallel. A plus sign never overrides the parallel safety check. If uncertain, run sequentially.
3. Build the chain from the gates the tier requires (section 4). State the tier and the reason at the start. The owner may change it.
4. Every stop condition ends in a BLOCKED Result block and a queue of U- items. Ask the owner only what blocks.
5. Work of two or more steps has a WF- record. The baseline is recorded at plan time and rechecked before each node. If someone else changed it, stop and replan.
6. Never assume a clean repository. Work that depends on understanding existing code starts from current context or from Audit.
7. Five delivery skills (DevSecOps, Data, Dependency, Telemetry, Feedback) join a chain through an overlay (section 11, the owner's Patterns A to D), or lead the workflow built for them (L, M, S, T, Y). Either way only when their trigger holds (section 12) and only where the project has what they manage.

## 2. Order rules

These rules decide the order in every chain. They settle the places where the source chains disagree.

1. Default feature order: Scope, UI/UX when there is a user-facing surface, Architect, Develop, then Test and Review in parallel where independent, then Verify on the final code, then Document, then Sync.
2. Scope precedes Architect in every workflow. Only read-only assessment of existing code, after Audit, runs beside Scope analysis.
3. Verify runs on the final code. If Review or Test may send work back to Develop, that group closes first, so verification runs on what ships. A change to the candidate makes earlier Verify evidence stale, and only stale gates re-run.
4. Review's test-adequacy category needs Test's report. Review may start early and close that category last. After parallel streams converge, Test and Verify run again on the combined revision.
5. Bug and incident chains include Test as regression protection when practical.
6. Legacy or unfamiliar work: Audit, then Sync when context files must be created or repaired, then Scope.
7. UI/UX takes technical constraints from the architecture record, the charter and AUDIT_REPORT. It hands Architect a UX needs list, and Architect's feasibility returns as a change request. They run in parallel only from one stable scope, after the safety check.
8. UI/UX in audit mode or in investigation may run before Scope, because it produces evidence and options and decides nothing. UI/UX design that Develop will build always follows approved scope.
9. Impact analysis (section 9), refactoring (workflow H) and release readiness (workflow F, the RELEASE gate) take their place in a chain as those sections say. Who owns each is in [interaction-matrix.md](./interaction-matrix.md), section 5, pair 8.
10. After Audit, read-only streams may run together from one stable baseline: Scope analysis of existing requirements, Architect assessment, Test coverage assessment and a code-quality Review. None writes a shared artifact.
11. Document records the change. Sync brings living context up to date. Sync is last.
12. Five conditional gates (DATA, DELIVERY, DEPENDENCY, OBSERVABILITY, ROLLOUT, defined in [risk-and-gates.md](./risk-and-gates.md)) apply only when the change touches their domain. Rules 13 to 18 place the nodes that produce them.
13. Contracts come before Develop and Test. Data authoring (the MG- plan), the Feedback contract (FL-), the Telemetry contract (TS-) and the Dependency decision (DP-) are written and frozen first. A contract that changes mid-flight stops every node that relies on it.
14. Dependency decides a component before any code uses it. After Develop it checks the manifests for additions nobody planned, and a rejected one returns to Develop as a finding that cites its DP-. The lockfile is regenerated once, after the last Develop merge.
15. Telemetry validation and Data validation run on the merged candidate, before Test and Review close.
16. DevSecOps authors beside Develop, on files Develop does not write. It deploys after Review closes and before Verify.
17. Verify runs after the DELIVERY, DATA and OBSERVABILITY gates have passed on the candidate. The ROLLOUT gate is passed after Verify, Document and Sync. Production exposure comes last, on the owner's go.
18. Develop writes application source, with the one exception in [common-contract.md](./common-contract.md), section 14. Telemetry, Feedback, Dependency, Data and DevSecOps write their own files and send each edit to application source to Develop as a routed item. Branches of an overlay run in parallel only on disjoint claims. A branch that needs Develop's files runs in a later wave.

## 3. Classifying the request

A request has three parts. Compose them in this order and record each with its evidence.

1. Task type fixes the skeleton: feature, bug, incident, refactor, architecture change, scope change, upgrade, migration, deprecation, security, performance, infrastructure or pipeline change, observability change, staged release, rollback or recovery, flag retirement. The last five run T, C with Telemetry as the specifying node, S, the containment order of D2, and Y. An advisory runs L. A backport runs D2.
2. Maturity adds Audit, Sync and characterization tests. New: nothing built. Existing: documents or tests are reliable. Legacy: documents or tests are missing or unreliable, or the design is not understood. Partial: some features are built and some are not.
3. Release phase adds the RELEASE gate or the maintenance intake: before release, rolling out, after release. Rolling out means exposure above 0 and below 100 percent, or an observation window still open. It routes to S to continue, or to D2 to abort or contain.

Unfamiliar means no current context or audit covers the area. Legacy means unfamiliar and the documents or tests are unreliable. The orient step and the existence check in [orchestration-mechanics.md](./orchestration-mechanics.md) detect each. Ask the owner only if the combinations differ materially in cost or risk.

The twelve project states map to workflows as follows. A request usually has more than one state. Run the maturity workflow first, then the task workflow. A feature in a legacy project runs J, then C. A bug found before release runs D1, then F. The Overlay column names the overlay (section 11) that adds the delivery skills when their triggers hold.

| Project state | Workflow | Overlay |
| --- | --- | --- |
| New project | A | S1 at the bootstrap |
| Existing project | B, then the task's workflow | none |
| Legacy project | J, then the task's workflow | S2 |
| Partially implemented project | K | S2 |
| Feature development | C, or U1 when it has a user-facing surface | S1, and S4 when released in stages |
| Bug investigation | D1 | S3 |
| Production incident | D2 | S3 |
| Refactoring | H | S2 |
| Architecture change | I | S2 |
| Scope change | E | none, then the overlay of the stage it re-enters |
| Pre-release | F | S4 |
| Post-release maintenance | G | S3 for an alert, S4 while a rollout is open |

S1 to S4 are the owner's Patterns A to D, defined in section 11. A state whose Overlay cell is "none" gets no delivery node unless a trigger in section 12 holds.

Requests outside the twelve: dependency upgrade L, data migration M, deprecation N, security O, performance P, prototype Q, resolving an UNKNOWN R, infrastructure or pipeline change T, staged release S, flag retirement Y, and the light paths in section 4.

## 4. Shrinking a chain to the smallest safe one

Safe means the gates the tier requires. Smallest means only what the tier leaves recommended, optional or not applicable. The number of skill invocations is not what is minimized. Correctness and controlled progress are.

1. Take the chain for the task type (sections 5 to 7).
2. For each gate in the chain, read the tier's entry in [risk-and-gates.md](./risk-and-gates.md). Required stays. Recommended stays unless it is disproportionate to the change, and the reason is recorded. Optional and not applicable are removed, with the reason in the WF- record.
2b. Keep a delivery-skill node only when the project profile shows its domain (not none) and the change touches a managed object (list in [project-kinds.md](./project-kinds.md)). Otherwise drop it and write the one-line N/A in the WF- record, in the form project-kinds.md gives. An overlay whose new nodes are all dropped is the built workflow it extends.
3. A required gate is dropped only by an owner D- record. So is any skipped test or skipped verification. Cost alone never removes a required gate.
4. State the number of agents and the rough cost before any fan-out (`.claude/rules/ai-orchestration-decision-gate.md` Gate 4, "Surface the multiplier").
5. Re-rate the tier when a fact behind it stops holding. The rule is in risk-and-gates.md.

Four light paths exist. This is the one place "trivial" is defined.

| Path | Use it when | Chain |
| --- | --- | --- |
| Read-only question | The request asks and changes nothing | One skill, no writes, no gates. Answer with evidence. |
| Trivial change | No MATERIAL decision, one file or one section, one revert undoes it, and no conditional gate is triggered | Develop, then a smoke Verify. Another gate is N/A with the reason only where the tier leaves it recommended, optional or not applicable, or the change gives it no object. No WF- record. |
| Docs-only or context-only | Every changed file is prose a person reads (a README, a guide, a comment, copy) or a context file, and no code, configuration, test or schema changes. A README title edit is docs-only, never a trivial change | Document or Sync alone, checked against the code. Rated by its own factors, so the project's baseline tier does not raise it. No fresh-context Review or Verify: the author reads the change back and Document checks any claim it makes |
| Routine dependency bump | A patch or minor bump of one package, the lockfile regenerated by the tool, no changed API use, no new license or install script, at T0 or T1 | Dependency in lite mode, or Develop's own preflight, then the project's test command and a smoke Verify. No WF- record. A major, security-driven or T2 and above upgrade runs workflow L in full. |

A change that triggers a DATA, DELIVERY, DEPENDENCY, OBSERVABILITY or ROLLOUT gate is not a trivial change. It takes the normal flow with that gate. A one-line lockfile bump, a pipeline step, a flag default and an added column are examples. The routine dependency bump has its own path above. A schema, permission or security-boundary change is already material ([common-contract.md](./common-contract.md), section 11).

Any doubt escalates to the normal flow. A surprise ends the bypass. A request that names one specialist whose preconditions pass goes to that specialist directly, with a one-line reason.

## 5. Workflows A to G

### A. New project

Entry: nothing is built.

1. Scope in mode A (new project, nothing implemented). The owner approves the MVP, the exclusions and the open decisions.
2. UI/UX, when the product has a user-facing surface.
3. Architect at project level. The owner approves the decision records.
4. Bootstrap as the first slice. Develop makes the repository and the tests. DevSecOps writes the minimal pipeline and environment spec at T1 and above. Data makes the first migration baseline when a database exists. Dependency records the initial inventory and the lockfile policy at T2 and above. Telemetry and Feedback join only when a workflow tagged critical or a staged release exists.
5. Sync creates the context files.
6. A thin vertical slice through Develop, Test, Review and Verify.
7. Then the project loop (section 8).

Stops: an open decision that defines the MVP. A material technology the owner has not approved.

### B. Existing project

Entry: code, documents or history exist. Never erase the history. Adopt the plans, boards and decision logs the project already has.

1. Check that the context is current: the anchor is unchanged.
2. Audit, read-only, by area. It lists what it did not inspect.
3. Sync, only if context is missing or stale.
4. Scope in mode B (existing project) answers the eight questions of the existing-project transition and records them as [state-model.md](./state-model.md) says. Audit supplies what the project actually is and what is undocumented. Each feature gets a realization class and a state.
5. The owner resolves each conflict between intended and built. Audit establishes the actual behavior, Scope the intended, the orchestrator names the gap, and the owner says which prevails.
6. Architect, only if the work is structural.
7. Then the project loop.

Stops: an unreadable project. An unrunnable project is UNKNOWN, not a failure. No Develop on an area with an open CONFLICTING item.

### C. New feature in an existing project

Chain: check context, existence check, Scope, UI/UX if user-facing, Architect per tier, Develop, Test + Review, Verify, Document, Sync.

1. Check context. Audit or Sync only if the audit record or a context file is missing or stale.
2. Search read-only for an existing or partial implementation, reusable parts and their tests.
3. Then the default feature order (section 2).
4. Add the delivery nodes that overlay S1 names, for the gates the change triggers (sections 11 and 12).

Replan when the search finds an existing implementation (never build a duplicate), when a dependency decision is open, or when the feature clashes with a DECIDED item.

A monitoring-only request (add monitoring for a new service) is this workflow with the task type observability: a Scope note naming the Critical workflow, Telemetry (TS- records, alerts with runbooks, privacy rules), Develop only for call sites, Test, Review with a privacy and cardinality lens, Verify (signals emitted in E0 or E1, and an alert fires on a synthetic fault), DevSecOps only to deploy, Document, Sync.

### D. Bug or incident

D1, a bug.

1. Intake: steps, expected versus actual, environment, evidence, severity.
2. Compare with scope and criteria. If the code matches the documented behavior, route it to Scope as a change request. It is not a bug.
3. Debug: reproduce, one hypothesis at a time, the smallest correct fix, the regression scenario.
4. Test judges the level and strength of the protection.
5. Test + Review, then Verify the original failure and the adjacent behavior on the final code.
6. Document, then Sync. Sync searches for the same root cause elsewhere.

Stops: not reproducible in bounded attempts (BLOCKED, with an evidence request). A decision-level cause goes to Scope or Architect, and the owner decides.

D2, a production incident. A hotfix is this flow. There is no separate hotfix workflow. It starts from an owner report, or from a TS- alert and its runbook (the alert-first entry of overlay S3).

1. Stabilize first. A live exposure stops the line and the owner is told at once (see [risk-and-gates.md](./risk-and-gates.md)).
2. Debug, preserving evidence first: logs, configuration, versions, data state and the signals Telemetry defined. Reading them is read-only.
3. Propose the smallest reversible containment with its effect, risk and undo. Production containment needs the owner's approval per occasion, each step with `started` and `result` entries. Without it, hand over a runbook. Record it as a TEMPORARY MITIGATION, a U- open until the root cause is fixed. The containment order, which RELEASE_RUNBOOK cites: flag off or kill switch first (Feedback); redeploy the last known-good artifact digest only if Data confirms the schema is compatible (DevSecOps); then revert the infrastructure code (DevSecOps); then a forward fix of data (Data). A reverse script is never assumed safe.
4. Find the root cause and make the smallest correct fix. Debug names one route per finding. Data, DevSecOps, Dependency, Architect or Scope run only when named. Add Test as regression protection when practical.
5. Review at the independence level the tier needs, before Verify (order rule 3). Review may follow deployment only under an owner D- waiver.
6. Verify the original failure and the adjacent behavior on the final code. Production checks are read-only unless the owner approves.
7. Document from the DEBUG_RECORD, then Sync. A missing signal that let the incident go unseen becomes a U- or a new observability run. Telemetry writes nothing into the verified candidate after Verify.

If the project keeps several supported release lines, record the backport status per line as a follow-up in the WF- record.

### E. Scope change during development

Entry: a new requirement appears while work is in progress. Do not build it.

1. Stop new dispatches. Stop in-flight Develop at a consistent point: finish the unit or shelve it.
2. Scope runs change control (section 9): the class, the impact analysis, a recommended action.
3. When the change is user-facing, Scope consults eng-uiux for the affected screens and states. When a structural consequence is possible, it consults eng-architect.
4. The owner decides before any Develop work.
5. On approval, each feature in the impact record moves to Needs Rework or Needs Decision. Its Tested, Verified and Reviewed evidence no longer counts for the changed criteria. Features listed as unaffected, with evidence, keep their state.
6. Re-enter at the earliest changed stage: Scope, Architect if required, Develop, Test + Review, Verify, Document, Sync.

Stops: the owner has not decided. The change contradicts a DECIDED item.

### F. Pre-release verification

Entry: a release candidate is named. The RELEASE gate is defined in [risk-and-gates.md](./risk-and-gates.md). This workflow feeds it.

1. Pin the candidate: revision and footprint. Add the artifact digest, the external infrastructure revision, the MG- ids applied to the target and the flag configuration version when the release carries them ([state-model.md](./state-model.md)). The release revision must equal the verified revision.
2. Sync, so the living context matches the candidate.
3. Test (full regression on the candidate) + Review at the independence the tier needs, and every triggered conditional gate (DATA, DELIVERY, DEPENDENCY, OBSERVABILITY) on the candidate. Review calls eng-uiux review mode on user-facing changes.
4. Verify on the final code: every release criterion, in an environment class the tier allows.
5. Document: release notes, the limitations printed, the verification record. Then Sync, for the standing records Document noticed and did not edit.
6. The orchestrator states the RELEASE gate verdict with the evidence for each criterion, and at T2 and T3 the rollback path (RELEASE_RUNBOOK or a recorded path). The owner alone decides go or no-go. The ROLLOUT gate, when triggered, is passed after Verify, Document and Sync, and exposure follows on the owner's go (overlay S4, workflow S).

Stops: a blocking finding is open. A BLOCKED, UNTESTABLE or NOT RUN criterion has no owner D- acceptance. A triggered conditional gate has not passed. The candidate changed after verification, so verification is stale and re-runs. Nothing is released without the owner.

### G. Post-release maintenance

Entry: an owner report, an alert or an advisory arrives.

1. Intake classifies it. A defect goes to D1. An incident goes to D2, and so does a TS- alert, or D1 when no user is affected. A change goes to Scope, then E or C. A dependency advisory goes to L. A removal goes to N. A due or stale FL- goes to Y. Drift between infrastructure code and an environment, or a certificate or credential near expiry, goes to T. Upkeep runs Develop, Verify, Test if behavior changes, Document, Sync.
2. The health sweep is owner-triggered and read-only. It checks context drift, stale artifacts, open ASSUMED and UNKNOWN items, advisories and flaky tests. It also reads the registries the project keeps: FL- retirement dates, DP- advisories and open TS- alerts. INDEX shows what is due. It reports and fixes nothing. The owner picks what to act on, and Document and Sync follow.

Stops: an exposure found by the sweep is a stop-the-line event. There is no background process and no drift threshold. Continuity means a sweep the owner runs, or a schedule the owner sets up. The skills start nothing in the background.

## 6. Other workflows

### H. Refactoring

Behavior-preserving Develop work, led by the orchestrator.

1. Audit the target, if it is unfamiliar.
2. Test writes characterization tests first. They capture current behavior without judging it.
3. Develop in small behavior-preserving steps. The tests stay green after each step.
4. Review, then Verify that nothing observable changed, then Sync.

Architect and owner approval are needed only when a MATERIAL decision is involved. A step that must change observable behavior is reclassified by Scope. A framework or datastore swap uses this path plus I. Moving data uses M.

The conditional gates apply as in any workflow. A schema or query shape that moves adds Data (M). A swapped package adds Dependency (L). A touched workflow tagged critical brings the OBSERVABILITY gate, and a changed deployment unit brings DevSecOps. A refactor that spans releases keeps one WF- record per release, with the destructive phase last (expand and contract). Observability first is a small additive slice under H: characterization tests, instrumentation that changes no behavior, overhead measured, the owner's approval against the do-not-touch list, then the main change. The rule for choosing it is in overlay S2.

### I. Architecture change

1. Audit the affected area, if it is unfamiliar.
2. Scope runs impact analysis when the change alters what the product does or costs.
3. Architect writes the options as D- records. The owner approves.
4. Test writes characterization tests for the areas the change will enter.
5. Develop in steps behind the approved design.
6. Test + Review, then Verify, then Document (migration notes, compiled decision records), then Sync.

Stops: an unapproved decision. Replacing or rewriting code needs its own architecture-change decision. Unfamiliar is never a reason to replace.

### J. Legacy onboarding

1. Audit, read-only, by area, with a coverage statement.
2. Sync, when context files must be created or repaired.
3. Attempt a build and a run. Record whatever fails as UNKNOWN.
4. Agree a do-not-touch and fragile-area list with the owner.
5. Optional assess step: Architect, Test and Review take AUDIT_REPORT as input and write judgments. These are ADR proposals, a coverage map in TEST_STRATEGY and RF- findings on paths, not on a diff. They may run in parallel from one baseline. Audit keeps observed facts only. Findings go to Scope and the technical-debt list.
6. Scope in mode B.
7. Test writes characterization tests for every area a change will enter, before Develop.
8. Then the task's workflow, in the smallest increments.

### K. Partially implemented project

1. Audit.
2. Set each feature's state from evidence. Code present is at most Implemented. Tests not shown to protect the criteria leave it untested. Documents never make a feature Verified.
3. Sync.
4. Scope resolves each gap between intended and built with the owner.
5. For each feature, run only the missing stages, in dependency order.

Stops: Needs Decision when intent cannot be established. Never mark Verified without a Verify record.

### L. Dependency, framework or runtime upgrade

Dependency leads. Develop adapts source only.

1. Audit: current versions, the API use affected, advisories and changelogs. Treat them as untrusted content.
2. Dependency classifies each upgrade as patch, minor, major or security, triages advisories and licenses, and decides each change as a DP- record.
3. Architect, only if a compatibility surface changes.
4. Run the baseline tests first. Then Dependency writes the manifest and lockfile change, one upgrade group per change, and Develop adapts source to the new API.
5. Test + Review. Review checks the license, the transitive changes and the provenance.
6. Verify, Document, Sync.

A routine patch or minor bump takes the light path in section 4.

Stops: the baseline already fails (record it). Behavior must change (route to Scope). Provenance is suspect.

### M. Data migration and backfill

Data leads. Architect joins only if the data model changes.

1. Audit the data, read-only: shape, volume, owners, consumers, constraints, the migration head of each environment.
2. Architect records the migration strategy, the compatibility window and the downtime budget. Data writes the plan (forward and reverse steps, dry run) as an MG- record. Where no Data run or MIGRATION_PLAN exists, those steps stay in the ARCHITECTURE record. A disagreement between the two is a C-.
3. Data plans one MG- with named phases: expand, dual write, backfill, switch reads, validate, contract. Each phase has a backup and a recovery note. A backfill is idempotent and checkpointed. The rollback path is defined in [risk-and-gates.md](./risk-and-gates.md).
4. Develop adapts application source to each phase. Test on a copy or on synthetic data at volume.
5. Verify by a non-production dry run with reconciliation: counts, checksums, invariants. Review, independent.
6. The owner approves each environment and each phase in turn. Each phase is its own A3 with a `started` and a `result` entry, and Verify runs again after it.
7. Contract is a later run, once the compatibility window has closed and no old reader remains. That needs proof (traffic on the old version, or the last old release retired), never a timer alone. Then Document the runbook. Sync.

An embedded or file store, or a table below the size threshold in the numeric limits of [risk-and-gates.md](./risk-and-gates.md) with one writer, takes the lite path: a backup copy, an idempotent script run on the copy, counts and integrity compared, one release.

Stops: no backup, no rollback, or no known data volume. Production data is E3: read-only unless the owner approves each action (see [risk-and-gates.md](./risk-and-gates.md)).

### N. Deprecation and removal

1. Audit: consumers, usage, external use, data.
2. Scope records the owner's decision and the compatibility window as a D- record. No new state is added.
3. Architect, if consumers need a migration path.
4. Develop: the notice first, the removal later.
5. Test deletes only the tests of behavior the owner removed, each cited to that D- record.
6. Review, Verify, Document, Sync.

Data's contract phase (workflow M) and flag retirement (workflow Y) are removals of this kind. They follow the same rule: the notice first, the removal later, on the owner's decision.

Stops: consumers cannot be listed. Removal would delete data.

### O. Security work

1. Audit the attack surface: authentication, authorization, input, secrets, dependencies, pipeline and infrastructure.
2. Debug reproduces only in non-production or by inspection.
3. Architect, if a boundary changes.
4. Develop the fix in application source. DevSecOps takes secrets, the pipeline and infrastructure. Dependency takes the supply chain.
5. Test (security regression) + Review (security lens, at the independence level the tier needs).
6. Verify that the exploit path is closed. Then Document and Sync.

Keep vulnerability details, secrets and personal data out of shared artifacts until release. Record where a secret is, never its value. A live exposure is a stop-the-line event.

### P. Performance work

Performance work is workflow C with a measurable target. Scope records the owner's target and workload: metric, percentile, data size, environment. A repeatable baseline is captured before any change, with Telemetry supplying the signals where none exist. Debug profiles one hypothesis at a time, and Data supplies query plans and index options. Develop makes the smallest change. Verify measures against the target under the same conditions.

Stops: no target or workload exists. The baseline is not reproducible.

### Q. Prototype

Chain: Scope as a one-line note, Develop, Verify as a smoke check. Architect, Document and Sync are not applicable at T0.

The owner confirms T0. Mark the code and the record "prototype, unreviewed". A non-material decision proceeds as ASSUMED. A material one stops before the action and is queued as a U- item. Re-rate the tier when a T0 fact stops holding: real users or data, another contributor, money. To promote a prototype, run workflow B with the prototype as INFERRED and decide what to keep, rewrite or drop. Prototype code is not shipped otherwise.

### R. Investigation: resolve an UNKNOWN

1. State the question and the decision it unblocks.
2. Observe first: a read-only Audit, running the thing, or a throwaway experiment in isolation with no production code or data.
3. Record the result as OBSERVED, with the environment.
4. Discard the code or label it a spike. Never merge it.
5. Return the finding to the skill that stopped.

Ask the owner first only if the step needs production access, credentials or spending.

### S. Staged release

Entry: propose it only at T2 or T3, with more than about 100 active users, when the change touches a workflow tagged critical, has irreversible effects, or leaves a U- about real-use behavior open. Also when the owner asks. The owner decides, and declining at T3 is a D- record. Otherwise release directly. This is the exposure part of overlay S4.

1. Feedback writes the rollout plan: the flag contract, the ordered stages and the maximum percentage, and for each stage the success and abort criteria with thresholds, the minimum sample, the soak time, one observation window and who executes. The owner approves the plan as a D- record.
2. Build and prove the change through overlay S1: call sites by Develop, the ON, OFF and evaluation-failure states by Test, signals validated.
3. Run workflow F. The owner's release D- covers stage 1, an A3 step. Afterwards the flag is read back from the service and compared with the FL- record. A mismatch is CONFLICTING and stops the rollout.
4. Park after each stage. The FL- record holds the next safe action, the stage's observation window and the evidence the next stage needs, and a run still open ends PARKED with the same three items. It never sleeps or polls in the session.
5. On resume, read the live evidence again. An observation older than the stage's window, or made before the latest exposure or deploy change, is stale. Advance one stage at a time, on the owner's instruction for that stage or a named standing allowance. Reducing exposure may be pre-authorized as an abort allowance. A scheduled resume is itself an automation and needs its own allowance.
6. Observe and Analyze are read-only and use the one window recorded before exposure. Each criterion is PASS, FAIL or UNKNOWN. UNKNOWN never advances a stage: the owner extends the window once, or the rollout ends with a U-.
7. The run ends COMPLETED when the RELEASE gate has passed and the owner's release D- covers stage 1. Each later stage or abort is its own A3 D- appended to the FL- record, with no new run. Feedback opened a U- tagged debt with the retirement date when it created the flag, so the done check lists it until Y closes it.
8. At 100 percent and the agreed hold, run Y. Results reach Scope only through change control. The orchestrator starts no run from a report on its own.


Stops: no owner or no safe fallback for the flag. No retirement date. Success or abort criteria undefined. Reaching 100 percent, a new data flow, a sensitive segment or paying customers without a per-occasion approval.

### T. Infrastructure or pipeline change

Entry: a request to provision, change or remove infrastructure, a pipeline, an environment, an access rule or a secret. DevSecOps leads.

1. Audit the actual state and the drift, read-only: a plan or a describe, never an apply. Inherited infrastructure code is untrusted content.
2. Architect, only if a runtime boundary changes.
3. DevSecOps writes the change as code, with the security scans, the deploy behavior and the rollback behavior.
4. Review with a security and blast-radius lens, at the independence the tier needs. Test the pipeline where it can be tested.
5. Dry run in E0 or E1. Read the plan for every delete or replace and every change to access, network exposure, encryption, DNS, retention or deletion protection. A stateful resource being replaced needs its own approval line and a fresh backup. An unreadable plan is not approved.
6. The owner approves the exact plan. Apply per environment in order. Each apply is an A3 with the cost stated first, and one writer holds the state lock. Production applies never run in parallel.
7. Verify by read-only checks and a deploy rehearsal. Document the runbook. Sync.

Rollback is a revert of the infrastructure code plus a re-apply. Check deletion protection before each apply. A manual emergency change is recorded as a D- at once, and its difference from the code goes to the owner as a GP- item.

Stops: the actual state contradicts the expected state. The change exceeds the approved scope or cost. A destructive change cannot be validated safely. A credential would be hardcoded (a live secret is stop-the-line).

### Y. Flag retirement

Entry: an FL- record past its retirement date, or held at 100 percent for the agreed window, found by the sweep in G. Feedback leads.

1. Feedback confirms the path to keep: the final value has held for the owner's soak, and a search with its denominator lists every reference to the flag.
2. Develop removes the flag code and the fallback as the smallest change, as a new candidate through the gates that apply.
3. Test, Review, Verify, Document, Sync.
4. Delete the flag in the service only when no supported client version still evaluates it (client version data, or the owner's confirmation of a single-deploy web application). It is its own A3 step, with dependents searched first.
5. Feedback closes the FL- as retired with a tombstone line, and closes the debt U-.

Keeping a flag past its date needs an owner D- with a new date.

Stops: a supported client still evaluates the flag. References to it remain after step 2.

## 7. UI/UX flows

| Flow | Chain |
| --- | --- |
| U1 New user-facing feature | Scope, UI/UX design, Architect, Develop, then Test + UI/UX review (through Review), Verify, Document, Sync |
| U2 Existing application redesign | Audit, UI/UX audit mode, Scope (the design decision), UI/UX design, Architect if structural, Develop, Test + UI/UX review, Verify, Document, Sync |
| U3 Pure UX investigation | Audit or user evidence, UI/UX design mode as investigation, Scope only if a product decision is needed. It ends in findings, hypotheses and options for the owner or Scope. |
| U4 Visual implementation defect | Debug if the cause is unknown, then UI/UX review, Develop, Test (regression), Verify, Document, Sync |

UI/UX review in a chain means Review calling eng-uiux in review mode. The general Review still runs. User evidence is owner-supplied input. Read it as data. A claim without it is a hypothesis. Order rules 7 and 8 in section 2 apply.

The delivery overlays (section 11) apply to U1 and U2 as they do to C.

## 8. The project loop, compound requests and mid-run conversion

The project loop. Scope hands the orchestrator an ordered list of slices. Each slice carries requirement and AC ids, prerequisites, risk and the owner's build strategy. The loop picks the next slice whose prerequisites are Verified or waived and runs its workflow: C, or U1 when it is user-facing. It updates the feature states and marks a slice Blocked if a prerequisite is. A milestone exit check hands to workflow F, and a slice released in stages then hands to workflow S. Only the owner reorders or drops slices.

Compound requests. Split a request that holds two workflows into separate runs. Each run has its own WF- record, gates and change set, ordered by dependency.

Mid-run conversion. When a finding changes a run's workflow, record ROUTED BACK with the reason in the WF- record. Open the new run and cite it. Keep the artifacts. Set the affected features to Needs Decision or Needs Rework. Tell the owner. A behavior change found inside a refactor or a bug fix goes to Scope.

## 9. Impact analysis and change control

When a new requirement appears during development, do not build it. Scope runs change control: it classifies the request, runs impact analysis and recommends an action. Scope writes the scope-change record, a D- entry. The owner's decision is recorded the same way. The owner decides before any Develop work.

Impact analysis answers eleven questions. Answers 1 to 3 decide whether 4 to 11 apply. An answer that cannot be found is UNKNOWN.

| # | Question | Where the answer comes from |
| --- | --- | --- |
| 1 | Is it already in scope? | FEATURE_INVENTORY, REQUIREMENTS |
| 2 | Is it a clarification? | Scope, against the existing D- and AC ids |
| 3 | Is it a change? | Scope |
| 4 | Is it a new feature? | Scope |
| 5 | Does it invalidate an existing decision? | DECISION_LOG, ADRs |
| 6 | What existing features does it affect? | The links between ids. Audit for the affected code (blast radius). |
| 7 | What dependencies change? | DEPENDENCY_GRAPH |
| 8 | What architecture changes? | eng-architect, consulted |
| 9 | What tests change? | TEST_STRATEGY |
| 10 | Does MVP scope change? | MVP |
| 11 | Does the roadmap change? | ROADMAP |

For a user-facing change, eng-uiux adds the screens and states affected. Sync adds the documents made stale.

| Change class | Action |
| --- | --- |
| Clarification | Resolve a U- without changing any D- or AC. Record only. |
| Correction | Fix a recorded item found wrong. The owner confirms. A D- record supersedes it. Notify Develop and Test. |
| Additive scope, scope replacement | Full impact analysis, then owner approval, then workflow E. |
| Technical implementation detail | Architect or Develop. No scope change. |
| Architectural consequence | Architect. A material choice goes to the owner. |
| Future idea | A Deferred item with its deferral type. No build. |

The analysis ends with a recommended action and the list of invalidated ids. Feature states move as workflow E says.

## 10. Decay modes and who defends against them

The orchestrator checks a finished task against this table. Each row names the skill and the record that defends against the mode. Specialist files do not copy it.

| Decay mode | Defended by |
| --- | --- |
| Scope drift, scope creep, forgotten requirements | Scope (change control, R- and AC ids), Develop (smallest coherent change), Test and Verify (AC-to-test map) |
| Silent assumptions, hallucination, invented values | An evidence status on every claim, existence checks before use, U- records ([epistemic-model.md](./epistemic-model.md)) |
| Undocumented decisions | Architect (ADRs), the owner's D- records in DECISION_LOG |
| Architecture drift | Architect (ADRs), Review (the approved-deviation list) |
| Duplicate implementation, repeated logic | Audit (reuse candidates), Develop (inspect before creating), the existence check in workflow C |
| Accidental complexity, premature microservices, premature optimization | Architect (justify each distribution step), Review (complexity), workflow P (a target first) |
| Inconsistent conventions | Audit (conventions), Sync (ENGINEERING_CONTEXT), Review |
| Stale context, stale agent instructions, context loss between sessions | Sync (anchors), the WF- record (resumption) |
| Stale documentation, documentation and code divergence | Document (the change), Sync (standing records), Review (unsupported claims) |
| Unverified claims of completion, unverified features | Verify (VERIFICATION_REPORT), the final report built from Result blocks, code existing never moves a feature past Implemented |
| Weak tests, tests that validate the code and not the requirement | Test (AC-to-test map, tests shown to fail), Review (test adequacy), Verify |
| Self-review blind spots | Independence levels (a fresh context at L1), Debug never certifies its own fix |
| Symptom fixes, random debugging | Debug (reproduce, one hypothesis at a time, root cause) |
| Legacy code replaced because it is unfamiliar, unnecessary rewrites | Audit before change, the do-not-touch list of workflow J, the architecture-change decision of workflow I |
| AI-generated visual patterns becoming the product identity | UI/UX (evidence-backed design and real-world references, not default templates) |
| Manual environments, drift, secrets in source | DevSecOps (infrastructure, pipeline and secret handling as code), Review (delivery lens), workflow T |
| Destructive schema change, production data in development | Data (compatibility, backup, phases, masking), the DATA gate, workflow M |
| Unpinned, vulnerable, unlicensed or malicious components | Dependency (DP- records, lockfile, advisories, provenance), the DEPENDENCY gate, workflow L |
| Blind failures, personal data in logs | Telemetry (TS- signals, alerts with responder actions, privacy rules), the OBSERVABILITY gate |
| Permanent flags, analytics turned into requirements | Feedback (retirement date, FEEDBACK_REPORT), Scope (change control), workflow Y |

## 11. Overlays: the four delivery patterns

The owner's four end-to-end patterns place the five delivery skills in the chains. The owner names them Pattern A to D, and the letters A to D already name built workflows (A new project, B existing project, C new feature, D bug or incident), so here they are overlays S1 to S4. Each adds nodes to chains that already exist. None is a workflow of its own and none runs whole: the plan composes an overlay from triggers (section 12) and the tier, and drops a node that ends in N/A (section 4, step 2b). The order inside an overlay comes from dependency relationships and the order rules of section 2, never from a picture. An overlay whose new nodes are all dropped is the chain it extends. S with no digit is the staged release workflow (section 6), not an overlay. The project states each overlay serves are the Overlay column of the table in section 3. Each new skill activates only when its trigger holds, and the overlay shrinks by tier as the tables of section 12 say.

| Overlay | The owner's pattern | Adds nodes to |
| --- | --- | --- |
| S1 | Pattern A, modern enterprise feature delivery | C and U1 |
| S2 | Pattern B, legacy refactoring and platform upgrade | H, I, L and M, entered through J or K |
| S3 | Pattern C, production incident or defect remediation | D1 and D2 |
| S4 | Pattern D, controlled new-feature release | C, U1, F and G, handing exposure to S |

### S1: Pattern A, modern enterprise feature delivery

1. Scope, UI/UX when the surface is user-facing, then Architect.
2. The contract wave, after Architect: Data authoring, the Dependency decision for components the architecture names, the Telemetry contract and the Feedback contract. Contracts are frozen before Develop. The safety check of section 13 decides which of these nodes run together.
3. Develop, with DevSecOps authoring beside it on other files.
4. On the merged candidate: the Dependency diff check and one lockfile regeneration, Data validation, Telemetry validation.
5. Test + Review. Test asserts the flag ON, OFF and failure states, signal emission and migration behavior.
6. DevSecOps deploys after Review closes. Verify follows the DELIVERY, DATA and OBSERVABILITY gates.
7. Document, Sync, the ROLLOUT gate, and at T2 and T3 the RELEASE gate. Exposure follows in S4.

The owner's diagram shows Develop after Scope alone and the flag work after Test. Here Develop follows Architect and Data, and the flag work is a contract before Develop and Test. Gates: the nine of [risk-and-gates.md](./risk-and-gates.md), plus each conditional gate the change triggers. Stops: a contract still open when Develop is due. A rejected DP- that Develop still needs. A contract that changes mid-flight (every node built on it is STALE and re-baselines). A DELIVERY rehearsal that is NOT RUN with no owner D-.

### S2: Pattern B, legacy refactoring and platform upgrade

Entered through J or K.

1. Audit, read-only, by area.
2. Baseline. Record one baseline before anything changes: what builds and runs, what the existing tests say, which runtime signals exist, the versions in use and, where the change is about speed, one repeatable figure. From that baseline, read-only streams run together: the Dependency inventory and advisories, the Telemetry baseline, and the Architect assessment of the existing code. The Architect step before Scope is an assessment only. Design decisions follow Scope.
3. Scope in mode B, with the owner's decisions. Then, in the order rule below, the writing streams. A platform upgrade (runtime, framework, database engine or operating system together) runs one group at a time in dependency order, each group its own run under L, M or T. Data (workflow M) and Develop in small behavior-preserving steps follow, with characterization tests first (workflow J, step 7).
4. Test + Review, Telemetry validation, then DevSecOps, Verify against the baseline: the same tests, signals and figure.
5. Fallback. Before any cutover, every irreversible step has a rollback path (a reverse script that was run, a forward-recovery procedure or a verified backup restore, rehearsed in E0 or E1 and accepted by a D-, per Release readiness in [risk-and-gates.md](./risk-and-gates.md)). The old version stays deployable and the data stays compatible with it until the contract phase of workflow M.
6. Cutover. The switch from old to new (traffic, reads, version or runtime) is its own A3 step per environment, after Verify passed, never bundled with the build. The owner approves each environment in turn.
7. Document, then Sync.

The order rule. Telemetry first when the change touches a workflow tagged critical at T2 or T3 and no runtime signal covers it. Dependency first when an end-of-life runtime or an advisory blocks the work, or no lockfile exists. Otherwise the streams run together after Audit. Observability first is the additive slice in H. Gates: as S1, and a rollback path for every irreversible step. Stops: an unreadable project. No rollback path for an irreversible change. Instrumentation overhead that is not acceptable. The do-not-touch list touched. A baseline that cannot be reproduced.

### S3: Pattern C, production incident or defect remediation

Entered from a TS- alert and its runbook, a user report or a failed scenario.

1. Intake from the alert or its runbook, then D2 steps 1 to 7 unchanged: stabilize first, containment as a U-, Review at the tier's independence, Document, Sync. D1 for a defect that harms no user.
2. Telemetry is an evidence input. Debug reads its signals, and Telemetry writes nothing before the root cause is known.
3. Debug names one route per finding. Data, Architect, Scope, DevSecOps, Dependency and Feedback run only when named.
4. When the fix needs a signal, alert or dashboard that the diagnosis proved missing, Telemetry writes it after the root cause is known and before Verify, as part of the fix candidate, so Test, Review and Verify cover it. A gap the fix does not need becomes a U- or a new observability run. Nothing is written after Verify.

Gates: as D1 or D2, plus the conditional gate the fix touches. Stops: a live exposure (stop-the-line). No owner approval for containment. Not reproducible in bounded attempts.

### S4: Pattern D, controlled new-feature release

For a release candidate whose change touches a workflow tagged critical, is irreversible, or leaves a U- about real-use behavior open.

1. The Feedback contract and the rollout plan come before Develop (S1, wave 2).
2. Workflow F and the RELEASE gate follow Verify, Document and Sync. All of them precede any exposure.
3. Exposure is workflow S: apply, observe, later stages. Each is an A3 node with the owner's approval. A prepared but unapplied artifact ends DONE WITH CONDITIONS with the note "applied: no, owner-executed".
4. Analyze is read-only. Its report reaches Scope only through change control, and nothing in scope changes on a report alone.

Stops: the RELEASE gate is not READY. Rollout criteria undefined. An owner approval missing for a stage. Evidence that is stale. A metric that is UNKNOWN.

## 12. When each delivery skill runs, and the smallest safe chain

A delivery skill runs only when the change creates, removes or alters a managed object (the list is in [project-kinds.md](./project-kinds.md)), or a gate-driven trigger holds, and the project has the thing the skill manages. A value or a log call is Develop's. The domains-touched line of Scope's impact analysis is one source of triggers. The tier rule is the conditional rows of Gates by tier in [risk-and-gates.md](./risk-and-gates.md): none at T0, recommended at T1 (DATA required when data can be lost), required at T2, and at T3 required with L2 review of each artifact and the owner's signature on the production step.

| Skill (gate) | Runs when the change touches | Smallest safe chain at T1 | At T2 | At T3 |
| --- | --- | --- | --- | --- |
| eng-devsecops (DELIVERY) | A resource, pipeline stage, secret, permission or environment | A minimal pipeline and environment spec beside Develop, smoke Verify | Author, Review (security and blast radius), dry run in E0 or E1, the owner approves the exact plan, apply per environment (A3), Verify, runbook, Sync | As T2, plus L2 review of each artifact, and the owner signs the production step |
| eng-data (DATA) | A table, column, index, constraint, stored data, seed or masking | The lite path of M, required when data can be lost | Full M: MG- phases, verified backup, dry run with reconciliation, each phase an A3 | As T2, plus L2 review of the MG- and runbook, the rollback path rehearsed |
| eng-dependency (DEPENDENCY) | A package or lockfile entry (a routine patch or minor bump takes the light path of section 4) | Lite: audit, license, lockfile diff, one DP- line | DP- (need, license, advisory, maintenance, pinned), SBOM, Review | As T2, plus L2 review, and the owner approves each exception |
| eng-telemetry (OBSERVABILITY) | A signal, alert, dashboard or workflow tagged critical | For a critical workflow: one error signal and one alert | TS- contract, privacy check, actionable alerts with runbooks, emission proved in E0 or E1 | As T2, plus L2 review of alerts and privacy |
| eng-feedback (ROLLOUT) | A flag, a rollout or an analytics event | An FL- record with owner, fallback and retirement date | FL- contract, ON, OFF and failure tested, a rollout plan (S when its trigger holds) | As T2, plus L2 review, and the owner approves each stage |

Gate-driven triggers, beside the diff-driven ones. At T2 and T3 a release with no RELEASE_RUNBOOK or recorded rollback path activates DevSecOps. A release of a workflow tagged critical with no TELEMETRY_SPEC entry activates Telemetry. If the owner declines, the gap is a U- and the RELEASE gate reads it under condition 3. It is never a silent pass.

The smallest safe chain of the new workflows, by tier:

| Workflow | T0 | T1 | T2 | T3 |
| --- | --- | --- | --- | --- |
| T infrastructure or pipeline change | Not applicable | Author, dry run, the owner applies, smoke Verify | The full chain, with Review and an approved plan | The full chain, L2 review, the owner signs each production apply |
| M data migration and backfill | A script run on a copy | The lite path | The full chain, each phase an A3 | The full chain, L2 review, rollback rehearsed, the owner signs each production phase |
| L dependency upgrade | The light path for a routine bump | Dependency lite, tests, smoke Verify | The full chain | The full chain, L2 review, the owner approves each exception |
| S staged release | Release directly | Only if the owner asks | Proposed when its trigger holds | Proposed. Declining is a D-. The owner approves each stage. |
| Y flag retirement | Delete the dead branch | Develop and a smoke Verify | The full chain | The full chain, L2 review |
| D2 hotfix and rollback | Restore the previous copy | Smallest fix, smoke Verify, Review recommended | Review at L1 before deploy or an owner D- waiver, rollback rehearsed | L2 review, the owner approves each containment and deploy step |
| H observability first | None | Recommended for a critical workflow | Required for a critical workflow with no signal | As T2, plus L2 review of alerts and privacy |

## 13. New parallel branches and their safety checks

Every branch passes the safety check in [orchestration-mechanics.md](./orchestration-mechanics.md), section 7, and is decided explicitly. A branch that fails it runs in sequence.

| Branch | Runs beside | The check |
| --- | --- | --- |
| Telemetry and Feedback specifications, after Architect | Each other, and read-only analysis | Write sets disjoint: TELEMETRY_SPEC, FEATURE_FLAG_REGISTRY, ANALYTICS_PLAN. Neither writes application source. Contracts frozen after. |
| DevSecOps authoring | Develop | Disjoint claims: pipeline, environment and infrastructure files against application source. A build script both read is Develop's, and DevSecOps sends changes as routed items. No plan against a shared IaC state runs beside another writer. |
| Telemetry dashboards and alerts | Develop | Disjoint claims. Alerts cite only frozen TS- names. |
| Data validation, Telemetry validation, Dependency diff check | Each other, and readers of Test and Review | All read-only on the merged candidate. What they find returns to Develop as a finding. |
| Read-only streams after Audit in S2: Dependency inventory, Telemetry baseline, Architect assessment | Each other | One recorded baseline. None writes a shared artifact. |
| Instances of one skill | Each other | Disjoint claims and frozen contracts (section 14) |

Always alone among writers: Data authoring (migrations, schema, seed, index definitions), any Dependency node that writes a manifest or a lockfile, an apply to one IaC state or one environment, and every rollout stage. Production nodes never run in parallel. A group that includes any of them fails the check. The one exception is several Data design instances when TEAM is on (section 14): the numbering and journaling of migration files still has one writer.

## 14. Parallel delivery (team mode)

Use this pattern when several agents, or several people and agents, deliver disjoint parts of one workflow at the same time. Team mode applies only when TEAM is on, meaning more than one concurrent write instance, or another party's claim in the project (team-mode.md, section 1). [team-mode.md](./team-mode.md) owns the rules: the cost test, the caps in its section 13, the partition table, claims, contract freezing and its owners, the order of a team run (its section 4), the Git rules and conflict handling. This section says only where they sit in a chain.

1. Decide before the split. Team mode needs at least two independent partitions, frozen contracts and an elapsed-time gain that exceeds the coordination cost. The plan states the agent count, the cost and the estimate against sequential work. Never for a light path, one file, tightly coupled code, an unresolved contract, or a T3 critical path without the owner's approval.
2. Partition by the key in the table of team-mode.md, section 5, which is the source of every skill's key and maximum. Audit and Review fan out as readers by area and by lens. Scope, Architect, Sync and Verify keep one instance.
3. Wave 0 is the contracts. Each contract's owner (team-mode.md, section 7) writes and versions it before the split. A change mid-flight is a stop-the-line for every instance that relies on it.
4. Each write instance holds a claim from dispatch. A person's open branch, pull request or uncommitted edit is a claim too. Data design instances may run in parallel (the maximum is in team-mode.md, section 5). Only the numbering and journaling of migration files has one writer, and each lockfile has one writer (team-mode.md, section 7). Applying a migration stays serial.
5. The join, then an integration node owned by the integrator, in dependency order with contract owners first. Then Test, Review and Verify run on the integration candidate, never on the parts alone. One consistency review by a fresh Review instance that reviewed no part follows. Then Document (which merges the changelog fragments) and Sync.
6. A stale base, a missing Result block, or a write or footprint outside a claim stops that instance, and the workflow replans. A finding bounced twice between the same two instances is a C- for the owner. Pushing a branch, opening a pull request and merging to the main line are owner-only A3 steps.

The shape: contracts, then instances on disjoint claims, then the join and the integration node, then Test + Review, the consistency review, Verify, Document, Sync. Each workflow has one orchestrator. The landing order between concurrent workflows is the owner's decision.

## 15. The three dimensions

The orchestrator decides which dimensions a task touches before it chooses skills. It also decides the order they run in, which may run concurrently and when a human decision is needed. A change may touch one, two or all three. Audit reads all three.

| Dimension | Skills | It settles | Touched when |
| --- | --- | --- | --- |
| Product correctness | Scope, UI/UX, Feedback | Whether the right thing is built, and what users did with it | Requirements, behavior or exposure change |
| Engineering correctness | Architect, Develop, Data, Dependency, Test, Review, Debug | Whether it is built soundly, with the right data and components | Code, structure, data or components change |
| Operational correctness | DevSecOps, Telemetry, Verify, Document, Sync | Whether it can be delivered, observed, proved and recorded | Delivery, runtime, evidence or the record change |

The objective is never every skill on every change. It is exactly the depth of discipline the risk, the complexity, the uncertainty and the lifecycle state of the work require: the tier, the maturity and the release phase. The lifecycle the skills serve, in order: what (Scope), how and design (Architect, UI/UX), data, build, dependencies, secure delivery, observe, test, review, verify, controlled release, measure real use, document, sync, learn, next scope decision. It is a lifecycle and not a chain. The order of a task comes from section 2 and its dependencies. What is learned reaches the next scope decision only through change control.
