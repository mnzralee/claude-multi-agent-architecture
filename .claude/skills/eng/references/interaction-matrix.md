# Interaction matrix

This file fixes who may hand what to whom in the engineering skill system: every edge, what it carries, who owns what, how findings route upstream and how deep calls may go. The orchestrator, every specialist and the owner read it.

Terms, tiers and statuses come from [common-contract.md](./common-contract.md), [epistemic-model.md](./epistemic-model.md) and [state-model.md](./state-model.md). Gates, severity and waivers are in [risk-and-gates.md](./risk-and-gates.md). Dispatch, fan-out, limits and the run record are in [orchestration-mechanics.md](./orchestration-mechanics.md). Chains of skills are in [workflows.md](./workflows.md). Instances, claims and the Git rules for parallel delivery are in [team-mode.md](./team-mode.md), and they apply only when TEAM is on. This file does not restate them.

Contents.

- 1 Rules for every edge. 2 When a handoff is valid and sufficient. 3 Edge table, one subsection per sender. 4 Per-skill matrix.
- 5 Ownership, and the pairs that overlap. 6 Routing findings upstream. 7 Where UI/UX sits. 8 Consults, call depth and loop guard.
- 9 Choosing between skills that seem to fit. 10 The seventeen skills as one system, and the three dimensions. 11 Instances, the integrator and the instance-aware handoff.

To find one skill's rows. Section 3 has one subsection per sender, headed "From" and the skill. A skill's outgoing rows are its own subsection. Its incoming rows sit in the subsections of its senders, in the To column. Sections 4 and 5 have one row per skill.

| Skill | Outgoing rows (section 3) | Incoming rows, from the subsections of |
| --- | --- | --- |
| eng | [From the orchestrator](#from-the-orchestrator) | Every skill returns its Result block to it |
| Scope | [From Scope](#from-scope) | Audit, Architect, UI/UX, Develop, Test, Review, Verify, Debug, DevSecOps, Dependency, Feedback |
| Architect | [From Architect](#from-architect) | Audit, Scope, UI/UX, Develop, Test, Review, Debug, Data, DevSecOps, Dependency |
| Audit | [From Audit](#from-audit) | Scope, Architect, Develop, DevSecOps |
| UI/UX | [From UI/UX](#from-uiux) | Audit, Scope, Architect, Review, Verify, Debug, Feedback |
| Develop | [From Develop](#from-develop) | Audit, Scope, Architect, UI/UX, Test, Review, Verify, Debug, Data, Dependency, DevSecOps, Telemetry, Feedback |
| Test | [From Test](#from-test) | Scope, UI/UX, Develop, Review, Verify, Debug, Data, Dependency, DevSecOps, Telemetry, Feedback |
| Review | [From Review](#from-review) | Audit, Scope, Architect, UI/UX, Develop, Test, Verify, and the five delivery skills |
| Verify | [From Verify](#from-verify) | Scope, UI/UX, Develop, Test, Review, Debug, Data, Dependency, DevSecOps, Telemetry, Feedback |
| Debug | [From Debug](#from-debug) | Audit, UI/UX, Test, Review, Verify, Data, Dependency, DevSecOps, Telemetry, Feedback |
| Document, Sync | [From Document and from Sync](#from-document-and-from-sync) | Document: Develop, UI/UX, Review, Verify, Debug, the five delivery skills. Sync: Audit, UI/UX, Review, Verify, Document, the five delivery skills |
| DevSecOps | [From DevSecOps](#from-devsecops) and [the shared rows](#from-the-five-delivery-skills-to-review-document-sync-and-dependency) | Audit, Scope, Architect, Develop, Test, Review, Verify, Debug, Data, Dependency, Telemetry, Feedback |
| Data | [From Data](#from-data) and the shared rows | Audit, Scope, Architect, Develop, Test, Review, Verify, Debug, DevSecOps |
| Dependency | [From Dependency](#from-dependency) and the shared rows | Audit, Scope, Architect, Develop, Test, Review, Debug, Data, DevSecOps, Telemetry, Feedback |
| Telemetry | [From Telemetry](#from-telemetry) and the shared rows | Audit, Scope, Architect, Develop, Test, Review, Verify, Debug, DevSecOps, Feedback |
| Feedback | [From Feedback](#from-feedback) and the shared rows | Audit, Scope, UI/UX, Architect, Develop, Test, Review, Verify, Debug, DevSecOps, Telemetry |

## 1. Rules for every edge

1. The handoff packet is the sending skill's Result block plus the artifacts its PRODUCED line names ([common-contract.md](./common-contract.md), section 6). There is no second handoff block. The edge table in section 3 says what PRODUCED and EVIDENCE must carry on each edge.
2. An arrow is a recommendation, written in NEXT or ROUTED TO. It is never a direct call.
3. The orchestrator alone dispatches specialists. A specialist run alone reports its recommendation to the owner and stops. It never starts another write-capable specialist unasked. Specialists never call the orchestrator. The orchestrator remains the central coordinator and chooses the path for each task.
4. The only specialist-to-specialist calls are the four consults of section 8. A consult is read-only analysis on a named edge.
5. Pass a durable artifact, never only a conversational summary. Pass paths and ids, not pasted content.
6. Preserve ids and evidence statuses on every edge. A handoff never raises an item's status.
7. The table is a minimum. An edge not listed goes through the orchestrator or the owner.
8. A skill given work that belongs to another returns STATUS ROUTED BACK with ROUTED TO naming the owner of the work. It does not absorb the work because that is convenient.
9. A consumer whose area has no current AUDIT_REPORT does not audit it. It returns ROUTED BACK to eng-audit naming the area and the questions, and the orchestrator dispatches a targeted audit.
10. The matrix covers seventeen skills. It merges the edges of the earlier matrix, the revised matrix of the owner's extension (its Direct Outputs Handed To column is read as the primary handoffs) and every edge the overlays in [workflows.md](./workflows.md) use. It replaces nothing: a failed verification, a failing test, a review finding and a blocked build keep their routes back. The overlays are S1 (Pattern A, modern enterprise feature delivery), S2 (Pattern B, legacy refactoring and platform upgrade), S3 (Pattern C, production incident or defect remediation) and S4 (Pattern D, controlled new-feature release), as workflows.md, section 11, names them.
11. A skill that needs something it does not own (a package, a schema change, a pipeline step, a flag, a signal) never edits the owner's file. It sends a routed item (section 6). Develop writes application source, with the one exception in [common-contract.md](./common-contract.md), section 14.
12. With several instances of one skill, an edge runs once per partition and the packet also carries the instance key (section 11).

## 2. When a handoff is valid and sufficient

Every skill-written artifact opens with a status line, after its schema and version lines ([state-model.md](./state-model.md)): draft, proposed, approved or superseded. Draft means the writing skill is still working. Proposed means it has finished and asks the owner to approve it or the next skill to use it. Approved carries the owner's D- id and date. Only the owner grants it, and it is never inferred from silence. Superseded names the artifact that replaced it. Decision artifacts (PROJECT_SCOPE, REQUIREMENTS, ARCHITECTURE, UIUX_SPEC) must be approved before Develop builds from them. An evidence artifact (AUDIT_REPORT, VERIFICATION_REPORT, REVIEW_REPORT, DEBUG_RECORD) is proposed when finished and carries an anchor and a date. The domain artifacts are classified the same way in state-model.md, section 5. The line reads, for example, `status: approved D-014 2026-09-21` for a decision artifact and `status: proposed anchor a1b2c3d 2026-09-21` for an evidence artifact.

The receiver runs this check before it starts.

| Check | Test |
| --- | --- |
| Exists | The artifact is at the path named in PRODUCED. |
| Non-empty | Each heading the receiver lists in REQUIRED INPUTS has content. |
| Status | A decision artifact is approved. An evidence artifact is proposed, with its anchor and date. A draft or superseded artifact is never sufficient. |
| Preserved fields | Every field in the Preserve column of the edge is filled or written as UNKNOWN. |
| Open items | No blocking U- or C- item is open on the artifact without an owner D- acceptance. |

Valid means the check passes. Sufficient means valid, every REQUIRED INPUT of the receiver is present, and the anchors it cites are not stale ([common-contract.md](./common-contract.md), section 11). The sender writes SUFFICIENT FOR NEXT. The receiver decides for itself and does not trust that line.

A receiver that finds a gap does not fill it. It returns STATUS ROUTED BACK, lists the gap as a U- item in UNRESOLVED and sets ROUTED TO to the producing skill. An empty preserved field is a gap. Nobody runs a checker script: the receiver reads and decides.

The artifacts the delivery skills add follow three more rules.

- Conditional edges. An edge whose artifact belongs to a conditional gate (DATA, DELIVERY, DEPENDENCY, OBSERVABILITY or ROLLOUT, defined in [risk-and-gates.md](./risk-and-gates.md)) is checked only when the plan records that gate as triggered. Otherwise the receiver reads the plan's N/A line and does not ask for the artifact.
- Frozen contracts. A contract a build node relies on (the MG- plan, the TS- contract, the FL- contract, a DP- decision, the environment keys) is passed at a named version and cited in the receiver's `based-on` line. A newer version marks the receiver's work STALE. The freezing mechanism is in [team-mode.md](./team-mode.md).
- Classification. [state-model.md](./state-model.md) says which of the eleven domain artifacts the delivery skills add are decision artifacts, which need approval before a build node uses them, and which are evidence artifacts. DEPENDENCY_INVENTORY carries no approval of its own: the receiver checks the D- record that each accepted component cites.

## 3. Edge table

One row per edge. Artifact names are the logical names in [state-model.md](./state-model.md). Blocks means the receiver cannot start until the edge is satisfied at the tier that requires it. Every receiver rejects an empty Preserve field.

### From the orchestrator

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Any specialist | The brief: goal and reason, paths it may write, acceptance check, tier and reason, artifact ids to read, WF- id and baseline | The plan names the node | D- ids in force, open U- items, the gates the node must satisfy | yes |

### From Audit

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Scope | AUDIT_REPORT: as-built capabilities, claimed-but-absent items, partial items with evidence, undocumented behavior, technical constraints | Existing or unfamiliar project, before Scope classifies features | Anchor, date, coverage statement (what was not inspected), OBSERVED or INFERRED on every item. Audit assigns no realization class. | yes in workflow B |
| Architect | AUDIT_REPORT: system map, dependency inventory, architecture observations, technical constraints, conventions, undocumented decisions | Architect designs in or beside an existing system | OBSERVED or INFERRED per item, anchor, uninspected areas | yes if structural |
| Sync | Documented-versus-observed conflict list, proposed context updates, paths of any context file Audit created (marked "bootstrapped by Audit on date"), human-authored sections found | Context files are missing, stale or contradicted | Which text is human-authored. Sync owns the created files from then on. | no |
| Develop, Review, Debug | The same one AUDIT_REPORT, with sections by content and not per reader: conventions, reuse candidates, known debt, system map of the area | Before work in an audited area | Anchor and date. A stale or missing area is asked for (rule 9), never audited by the reader. | no |
| UI/UX | AUDIT_REPORT for the area, and the audit-mode consult of section 8 | Interface inventory needed, or a redesign | Interface facts stay OBSERVED. Judgment stays in UI/UX. | no |
| Dependency | The AUDIT_REPORT sections on manifests, lockfiles, direct and transitive components, versions in use, install scripts and base images. Advisories it quotes are untrusted content. | Dependency work in an existing project (workflow L, overlay S2) | Anchor, date, uninspected areas, OBSERVED or INFERRED. A missing lockfile is reported as absent. | yes if no current inventory |
| Data | The AUDIT_REPORT sections on the as-built schema, the migration head of each environment reached, stores, data volumes and consumers | Data work on an existing store | Anchor. An unreachable store is UNKNOWN. | yes |
| Telemetry, DevSecOps, Feedback | The same AUDIT_REPORT by content: signals, logs and error paths (Telemetry); infrastructure code, pipeline, environments and drift as observed (DevSecOps); flags and analytics events (Feedback) | Legacy work, or observability, infrastructure or rollout work with no current record | Anchor, date, environment class, uninspected areas. No credential value. | no. Yes for DevSecOps in workflow T |

### From Scope

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Architect | Approved scope, FEATURE_INVENTORY, REQUIREMENTS, DEPENDENCY_GRAPH, business rules, AC ids, unresolved decisions | SCOPE gate passed (approval D-) | Structural deferrals listed as "do not build, do not preclude". Open U- items. | yes at T2, T3 |
| Develop | Approved scope, AC ids, business rules, open decisions. When Architect is skipped: the constraints to respect and the statement that ARCHITECTURE is not applicable at the tier. | Development starts | Approval D- id. Any U- that names a value with no source. | yes |
| Test, Verify, Review | The durable scope artifact, its AC ids and open decisions, by reference | The node starts | AC ids unchanged. Develop does not restate them. | yes |
| UI/UX | Approved scope, user definitions, workflows, AC ids, MVP boundary, constraints | User-facing surface (section 7) | Open decisions. The users Scope defined, not new ones. | yes for a user-facing feature |
| Audit | A request, as ROUTED BACK: the area and the questions | Existing-project work with no current AUDIT_REPORT for the area | The decision that waits on the answer. | yes |
| DevSecOps | Availability, compliance, cost and environment needs as NFRs with AC ids, and the RTO and RPO where the owner gave them | Delivery or infrastructure change | Value and source per NFR. UNKNOWN stays UNKNOWN. | yes when DELIVERY is triggered at T2 and T3 |
| Data | Retention, sensitivity and ownership of the data, the AC ids the schema serves, the loss the owner tolerates | Schema or data change | Data class and its source. No invented retention value. | yes when DATA is triggered |
| Telemetry | Critical tags with the reason, the SLO values the owner set, the user-visible failure conditions | A Critical workflow is added or changed | The tag and its source. An SLO with no source is a U-. | yes when OBSERVABILITY is triggered |
| Feedback | Approved scope, the aim of the release, target segments, the measures the owner wants, AC ids | A staged release, a flag or analytics is wanted | Measures come from the owner. Feedback adds none as a requirement. | yes when ROLLOUT is triggered |
| Dependency | License rules, approved technologies and product constraints on components | A component decision, or workflow L | The constraint and its source | no |

### From Architect

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | ARCHITECTURE, DOMAIN_MODEL, DATA_MODEL, API_CONTRACTS, decided ADR ids, implementation constraints, targets for the non-functional requirements (NFRs) | ARCHITECTURE gate passed | U- items that stop Develop for a feature. Approved deviations. | yes at T2, T3 |
| Review | The ARCHITECTURE and ADR ids in force for the change, constraints, NFR targets, the list of approved deviations | Review starts | Review reports any departure not on the list as a finding routed to Architect. Architect, not Develop, decides amendment or rework. | no |
| Scope | The D- record left proposed, options, affected R- ids, the owner decision needed | An option changes what the product does, costs or promises | No D- becomes DECIDED without the owner. No new note artifact. | yes for that decision |
| Audit | Targeted questions | An existing pattern or integration is not in AUDIT_REPORT | The design choice that waits on the answer. | yes for that choice |
| UI/UX | Technical constraints for the interface, and feasibility answers to the UX needs list as change requests | UI/UX needs constraints, or a UX need is infeasible | Which need, why, the cheapest alternative. | no |
| Data | DOMAIN_MODEL, DATA_MODEL, data-boundary rules, the migration strategy, compatibility window and downtime budget, ADR ids | The design touches stored data | Approved deviations. U- items that stop schema work. | yes when DATA is triggered |
| DevSecOps | Runtime architecture, boundaries, deployment targets, RTO, RPO, non-functional targets, ADR ids | The design has a deployment or runtime consequence | The source of each target. A target that cannot be met goes back (From DevSecOps). | yes when DELIVERY is triggered at T2 and T3 |
| Dependency | Technology constraints and the components the architecture names, ADR ids | The architecture names a third-party component | The component and why it was chosen. Dependency decides acceptance, not the design. | yes for each named component, before Develop |
| Telemetry, Feedback | System boundaries and failure surfaces (Telemetry); the seams where a flag can sit safely and the effects that cannot be undone (Feedback) | A Critical workflow, or a release that needs a flag | Boundaries as decided. Undecided ones stay U- items. | no |

### From UI/UX

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Architect | UX needs list: data per screen, freshness, latency, real-time, offline, states that need distinct API errors | First pass done, before Architect | Each need with its user reason. The constraints relied on and their source (UNKNOWN if absent). | no |
| Develop | UIUX_SPEC, versioned: screen structure, component inventory and states, responsive rules, typography, color and spacing tokens, interaction behavior, motion with easing, timing and reduced-motion behavior, accessibility behavior, content, loading, empty, error and success states, edge cases, asset requirements, AC ids, open decisions | Design approved by the owner | Version, approval D- id, no empty cell in the states matrix | yes |
| Test | States, accessibility and responsive rules as testable statements with AC ids, and the UX invariants with their test levels | Design approved | A visual or accessibility baseline changes only with recorded UI/UX or owner approval. | no |
| Verify | The validation plan, viewports and criteria to check on the running product | Design approved | Criteria that need real users stay hypotheses, never PASS. | no |
| Review | Design intent, criteria, decisions in force | Review of a user-facing change | Approved deviations from the design. | no |
| Document, Sync | Design changes with rationale and before-after evidence, and the standing design records the change makes stale | Design changed or shipped | Document takes the change-tied record. Sync takes standing records. | no |
| Scope | A proposal that adds a screen, state, capability, data need, permission or notification outside approved scope. Proposed interaction and accessibility criteria. Evidence-backed personas. | Presentation-only changes stay in UI/UX. Anything else is a change. | Held until the owner approves. Kept out of the build set. | yes for that proposal |
| Debug | The visual defect: steps, viewport, browser, screenshots | The cause of a visual defect is not evident | What was already ruled out. | no |
| Feedback | The journeys and states a flag affects, the interface in the ON, OFF and evaluation-failure states, the measurable UX outcomes, AC ids | A flag or experiment changes what the user sees | Every state has a designed appearance. Outcomes stay hypotheses until Feedback reports evidence. | no |

### From Develop

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Test | Changed behavior, affected components (blast radius), known edge cases, details relevant to coverage, candidate id | Candidate ready | The footprint path list | yes |
| Verify | The candidate (anchor and footprint), the expected workflow, and run notes: how to build, start and test, config and secrets by name only, migrations, seed data, flags, how to reach the feature, implemented AC ids, known limits. Not the criteria. | Candidate ready | Missing run notes make Verify return BLOCKED. Verify reads the criteria from Scope. | yes |
| Review | The diff of the footprint, ARCHITECTURE and ADR ids, the scope reference with AC ids | Candidate ready | Paths changed outside the footprint, reported | yes |
| Scope | A rule or AC that is missing or unclear, as BLOCKED or ROUTED BACK with U- items: what is missing, why, the options | Develop meets an uncovered decision | Develop does not edit the criterion. Only the owner grants an override, as a D- record. | yes |
| Architect | A structural gap: the decision the code needs that ARCHITECTURE does not make | Same | Same | yes |
| Audit | An unfamiliar area or an uninspected implementation | Same | The question Develop needs answered | yes |
| Dependency | A proposed package: name, need, the AC or D- id, where it would be imported | Develop needs a component that is not in DEPENDENCY_INVENTORY | Develop writes no import until the DP- is accepted. | yes for that import |
| DevSecOps | Run notes and build needs: commands, config and secrets by name, ports, health checks, migration order, flags, how to reach the feature | Candidate ready and DELIVERY is triggered | Secrets by name only. Build scripts stay Develop's. | yes |
| Data | Storage needs and query patterns, and later the candidate footprint for validation | A schema, index or seed need arises, and again on the merged candidate | The queries as written. Data writes no application code. | yes when DATA is triggered |
| Telemetry, Feedback | The call sites built: which TS- signals are emitted where, which FL- flags are checked where, and the fallback as coded | Candidate ready and OBSERVABILITY or ROLLOUT is triggered | TS- and FL- ids with paths. A call site outside the contract is reported. | yes for validation |
| Document | The change summary, run notes, footprint and candidate id, the AC ids implemented, and each limitation or assumption with its id | The change is stable: Verify and Review have finished on this candidate | Candidate id. Behavior that Verify has not shown is written as not verified. | no |

### From Test

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Verify | The test report: AC-to-test map, commands and results per level with candidate id and environment, failing or skipped tests with cause, gaps with reasons and any D- waiver. What the tests protect, and what is untested or mocked. | Tests run on the candidate | Passing tests are never verification. | no |
| Review | TEST_STRATEGY and the test report for the candidate | Review's test-adequacy category | Review may start before Test finishes and closes that category last. | no |
| Develop | Product defect with a known cause: test id, candidate id, AC id, failing output | A test fails from a product defect | Test edits no production code. | yes |
| Debug | The same ids, with the failing test as the reproduction | Product defect, cause unknown | Same | yes |
| Scope | The AC id of an ambiguous or untestable criterion, with the test id and candidate id | The criterion cannot become a test | Test does not settle it inside test code. | yes |
| Architect | A missing seam or an untestable design | Same | Same | yes |
| DevSecOps, Feedback | The test report and commands of the candidate: the commands that become pipeline stages (DevSecOps); the ON, OFF and evaluation-failure results and the states left untested (Feedback) | Tests ran on the candidate, before deploy or rollout planning | Candidate id, skipped or failing tests with cause | yes for the deploy node and for stage 1 |
| The delivery skill that owns the file | A failing test with a known cause in that skill's files: the test id, the candidate id and the MG-, TS-, FL-, DP- id or pipeline stage | A migration, signal, flag, component or pipeline defect | Test edits none of it. Debug takes the case if the cause is unknown. | yes |

Test fixes a defective test of its own. It never weakens an assertion to get green.

### From Review

One route per finding (section 6).

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | RF- finding: location, evidence, the change proposed | Implementation defect with a known cause | Finding id, severity, status | yes if it blocks (risk-and-gates.md) |
| Scope | RF- finding | The problem is a scope decision | Same | yes |
| Architect | RF- finding | The problem is architectural, or a departure not on the approved list | Same | yes |
| Test | RF- finding | Protection is missing or weak, or tests check the code and not the requirement | Same | no |
| Verify | RF- finding | A behavior claim needs proof on the real system | The scenario to run | no |
| Document | RF- finding | A documentation claim the diff does not support | The claim and its location | no |
| Sync | RF- finding | Standing context left stale by the change | The stale record and its anchor | no |
| Debug | RF- finding | A suspected defect of unknown cause | The evidence that raised it | no |
| UI/UX | RF- finding | The root cause is a design or usability decision | Affected users and workflows | no |
| Dependency | RF- finding: a license, provenance or transitive change in the diff, or a package added with no DP- record | The diff touches a manifest or a lockfile | Finding id, severity, the DP- it cites or its absence | yes if it blocks |
| DevSecOps | RF- finding: pipeline, infrastructure, secret handling, deploy or rollback | The change touches a delivery file | Same. Secrets by location only. | yes if it blocks |
| Data | RF- finding: migration safety, compatibility, locking, backfill or masking | The change touches schema or stored data | Same | yes if it blocks |
| Telemetry | RF- finding: a missing signal, personal data in a log, unbounded label values, an alert with no responder action | The change touches a Critical workflow or a signal | Same | yes if it blocks |
| Feedback | RF- finding: a flag with no owner, fallback or retirement date, or analytics with no purpose | The change adds or alters a flag or an event | Same | yes if it blocks |

### From Verify

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | Failed AC id, reproduction, expected versus observed, evidence, candidate id, severity | The cause is already established | Environment class (E0 to E3) | yes |
| Scope | The criterion, what is ambiguous or contradicted, observed behavior with evidence, the two options | The criterion is unclear, or the product disagrees with it | Ambiguous criterion: BLOCKED. A clear criterion the product breaks: FAIL, plus a U- for the owner if acceptance is plausible. | yes |
| Debug | Scenario steps, environment, expected versus observed, evidence, AC ids, candidate id | A failure of unknown cause | What was already tried | yes |
| Test | A scenario proved by hand that needs automation, or a test that contradicts the criteria | The suite lacks it or encodes the wrong expectation | Verify commits nothing. | no |
| UI/UX | The failing scenario and criteria | The root cause is a design or usability decision | Viewport and device | no |
| Document | VERIFICATION_REPORT: actual observed behavior, evidence, deviations | Verification done | Every BLOCKED, UNTESTABLE and NOT RUN row with its D- acceptance | no |
| Review | Only a fix that a Verify failure caused: the candidate id, the failing scenario, the changed footprint | A fix made after a failed scenario, before Verify runs again | Verify sends Review nothing else. Review runs before Verify (workflows.md, order rule 3). | no |
| Sync | The runtime facts observed that make standing context stale: versions, environments, endpoints | Verification done | By reference to the VERIFICATION_REPORT. Sync checks each against the candidate. | no |
| DevSecOps | A failed deploy or rollback rehearsal: the digest running against the candidate's, the environment record with its E-class, the check that failed | The environment or the deploy is the cause | E-class, action class, what was applied. No credential value. | yes |
| Data | A migration or reconciliation failure with a known cause: counts, checksums, migration head, the scenario | The data step is the cause | Environment class and what had already run | yes |
| Telemetry, Feedback | A signal that should have been emitted and was not, or an alert that did not fire (Telemetry); a flag state that behaves unlike its contract (Feedback) | The scenario shows it in E0 or E1 | The TS- or FL- id, expected versus observed, the environment | yes |

After a routed fix, the affected scenarios are verified again on the new candidate.

### From Debug

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | The fix, when it is larger than the smallest correct fix. DEBUG_RECORD with root-cause evidence and the failing reproduction. | The smallest correct fix does not cover it | Hypotheses kept and discarded | yes |
| Test | Root cause, correction (candidate id), the regression scenario, the failing test at the lowest useful level | A fix is made | Test judges the level and strength of the protection. | no |
| Architect | DEBUG_RECORD showing the code is not the source, and the options | Root cause is architectural | The owner decides. | yes |
| Scope | DEBUG_RECORD showing the behavior is wrong by the requirement, not the code | Root cause is a product or requirements decision | Put to the owner in the question shape of common-contract.md section 7. | yes |
| Verify | The fix candidate, the original failure to re-run, the adjacent behavior | A fix is ready | Debug never certifies its own fix. | yes |
| Document | DEBUG_RECORD as the payload for defect and incident entries, and any open TEMPORARY MITIGATION | Fix verified, or incident closed | The mitigation stays a U- until the root cause is fixed. | no |
| UI/UX | DEBUG_RECORD | Root cause is a design or usability decision | Steps, viewport, evidence | no |
| Data | DEBUG_RECORD: the failure traced to a migration, schema, index or data state, with the exact database state | The root cause is in data structures or state | Which operations completed. A fix in a migration file is Data's. | yes |
| DevSecOps | DEBUG_RECORD: the failure traced to infrastructure, pipeline, environment or deploy, and a containment request when users are harmed | The root cause is on the delivery side | Evidence kept, partial state named, no retry. Containment is A3 per occasion. | yes |
| Dependency | DEBUG_RECORD: the failure traced to a component: the first failing package, the old and new graph, direct or transitive | The root cause is a component or its version | The failing build output and the last known good state | yes |
| Telemetry | DEBUG_RECORD: what evidence the diagnosis needed and did not have, or that misled it | A signal gap slowed or blocked the diagnosis | The question the signal must answer | no |
| Feedback | DEBUG_RECORD: a failure tied to a flag state or the flag service, or a kill-switch request as containment | The root cause involves flag evaluation | The FL- id and the state observed. A kill switch is A3 per occasion. | yes |

### From Document and from Sync

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Sync (from Document) | Documents written or changed with the candidate id. Standing documents the change makes stale or that Document noticed and did not edit. New limitations and assumptions with ids. Any human-authored passage found in conflict. | Document finishes | Sync checks each against the candidate and edits under its own ownership rules. | no |
| The caller (from Sync) | ENGINEERING_CONTEXT changes, resolved documentation and code conflicts, stale artifacts, and any conflict it could not settle as a C- item in UNRESOLVED | Sync finishes | Returned in the Result block. Orchestrated, the caller is the orchestrator, which lists the changes in the next briefs. Standalone, the caller is the owner. | no |

### From DevSecOps

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | The environment keys and configuration contract in ENVIRONMENT_SPEC, at its frozen version | An environment key or configuration contract is added or changed | Key names, owner, environment class and version. A key or contract Develop cannot build against returns to DevSecOps as a routed item. A contract change is a stop-the-line for the instances that read it. | yes for the change, until Develop re-baselines |
| Verify | Deployment evidence: the artifact digest against the candidate, the environment record with its E-class, the plan or dry-run output, the rollback rehearsal result, the deploy order, and whether each step was applied or is owner-executed | The deploy node is done, or the environment is ready | The digest equals the candidate's. E-class, action class and the A3 D- id per applied step. Applied: yes or no. | yes |
| Test | The pipeline and environment spec, how to reach the test environment, the stage commands | Test needs an environment or a pipeline test | Environment class. Secrets by name only. | no |
| Review | The plan output read for deletes and replacements, the pipeline and infrastructure diff, the scanner configuration, the threat-boundary record | Review of a change that triggered DELIVERY | The plan classified by resource. An unreadable plan is not passed on. | no |
| Debug | Failure evidence from a failed apply or pipeline: the exact operation that failed, whether state changed in part, the state-lock status | A delivery failure of unknown cause | Evidence kept. No retry. | yes |
| Data, Telemetry, Feedback | The environment and mechanism each needs: database host, backup capability and access (Data); collector, storage and alert routes (Telemetry); the release mechanism and flag-service access (Feedback) | The change needs one of them before it can run | E-class, and which routes are real, metered or paging | yes |
| Dependency | Scan findings and the base image in use, with the scanner, its version and the finding ids | A scan or a build reports a component problem | Finding id, severity, scope | yes for that finding |
| Architect, Scope | A runtime target the architecture assumes that cannot be met, or a cost, availability or compliance need that cannot be met, with options | The design is infeasible or exceeds an approved limit | The limit, the reason, the cheapest alternative. The owner decides. | yes for that decision |
| Audit | ENVIRONMENT_SPEC, the read-only plan output and the environment record, read by Audit when it inspects delivery state | Audit runs on a project that has delivery files, or the environment changed since its last audit | Environment class and the date of the record. No credential value. DevSecOps starts no Audit run and Audit does not call it. | no |

### From Data

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | The MG- files and the phase to build against, the compatibility window, the deploy order, seed and access artifacts. Develop adapts application source. | The MIGRATION_PLAN is frozen for the slice | MG- id, phase (expand, backfill, switch, contract), version | yes when DATA is triggered |
| Test | Migration test needs: the phases to test, representative or synthetic data, the volume, the idempotence and reconciliation checks | Migration files exist | The MG- id and phase | yes when DATA is triggered |
| DevSecOps | The apply procedure, backup and rollback needs, the deploy order, and an apply request for each environment | Ready to run against a shared or production environment | MG- id, environment, backup proof, recovery class. Each apply is A3 with its own D- id. | yes for the apply |
| Verify | The migration scenario, the migration head expected, the reconciliation to check | The migration ran in E0 or E1 | Environment class, counts and checksums expected | yes |
| Debug | Failure evidence: logs kept, the exact database state, the operations that completed, whether data changed | A migration failed | No retry. Which recovery step, if any, ran. | yes |
| Architect | The data model cannot be migrated safely or is wrong, with options | The model is the cause | The owner decides. | yes for that choice |
| Dependency | A routed item: a database driver or an ORM package, and the need | Data needs a package | No import until the DP- is accepted. | yes for the import |

### From Dependency

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | The manifest and lockfile change Dependency wrote, the DP- decisions (accepted, rejected or conditional) and the compatibility findings | A decision node before Develop, or the diff check after it | DP- ids, versions, advisory ids and decision status. A rejected package returns to Develop as a finding that cites its DP-. | yes |
| Test, Verify | The regression scope: behavior the change may touch, the versions at each end, the advisories involved | An upgrade or an added package | Old and new versions. Passing tests do not prove the upgrade. | no |
| DevSecOps | Pinned versions or digests, the base-image decision, the SBOM path, the scan policy and accepted exceptions | The build or deploy uses the component | DP- id with an exact version or digest. DevSecOps writes the container and pipeline files. | yes when DELIVERY is triggered |
| Debug | A dependency-caused break: the first failing package, the old and new graph, direct or transitive | A build or test breaks after a change | Evidence kept, and the last known good state | yes |
| Scope, Architect | A license or product consequence (Scope). A package that needs a structural change or brings lock-in (Architect). Options for each. | The decision is bigger than a component | The owner decides. | yes for that decision |

### From Telemetry

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Develop | The TS- contract: signal names, meanings and units, labels with bounded values, privacy rules, where each signal is emitted, and any instrumentation library file Telemetry wrote | The contract is frozen for the slice | TS- ids, version, data class. Call sites are Develop's edits. | yes when OBSERVABILITY is triggered |
| DevSecOps | Collector and exporter configuration, dashboards, alert definitions with routes, retention and volume limits, to deploy | The definitions are written | Route type: sink, test channel or paging. Volume and cost limits. | yes for the deploy |
| Test | Emission assertions: which TS- signals to assert on which behavior, and the labels expected | The contract is frozen | Signals the tests must not take from mocks | no |
| Verify, Debug | The signals to read and the runbook for each alert: what it means, the responder action, the values expected in E0 or E1 | Alerts or signals exist | TS- id, the failure it detects, the responder action | no |
| Feedback | The product-level signals it may use, with their labels and privacy limits | Feedback needs measures | Data class. No personal data unless the owner approved it. | no |

### From Feedback

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Scope | FEEDBACK_REPORT as evidence: measurements as OBSERVED with source, period, sample size and denominator, interpretations as INFERRED. Proposals only through change control. | A stage ends, or the rollout is done | Nothing in REQUIREMENTS changes until the owner decides. Analytics never become requirements. | no |
| UI/UX | Behavior evidence for the journeys: adoption or completion, with sample size and period | Rollout evidence exists | A small sample stays a hypothesis for design decisions | no |
| Develop | The FL- contract: flag name, owner, ON, OFF and evaluation-failure behavior, the safe fallback, the event specification, the retirement date | The contract is frozen | FL- id, version. Call sites are Develop's edits. | yes when ROLLOUT is triggered |
| Test | The states to test: ON, OFF and evaluation failure, event payloads, consent-denied paths | The contract is frozen | Every state, with its AC id | yes when ROLLOUT is triggered |
| DevSecOps | The rollout request: FL- id, stage, percentage, criteria, who executes | The RELEASE gate passed, or a later stage is approved | The approval D- id, stage and percentage. Each stage is A3. | yes |
| Telemetry | The operational measures that decide a stage advance or an abort, with thresholds | The rollout plan is written | The threshold and its source | no |
| Debug, Verify | A feature-related failure with its FL- state (Debug). The flag states to exercise in E0 or E1 (Verify). | A failure appears, or verification starts | FL- id, stage, percentage, evidence | no |

### From the five delivery skills to Review, Document, Sync and Dependency

| To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- |
| Review | The specification artifacts of the change: the infrastructure and environment specs, MIGRATION_PLAN, DP- records, TELEMETRY_SPEC, the flag contract | Review starts on a change that triggered the gate | The artifact version. The approved deviations. | no |
| Document | The records each wrote: RELEASE_RUNBOOK, the MIGRATION_PLAN with its applied lines, DP- records, TS- records, the FL- record and FEEDBACK_REPORT | The change is stable | Applied or only prepared, per step, with the A3 D- ids | no |
| Sync | The resulting state: infrastructure and environments, schema and migration head, dependency inventory, telemetry configuration, flag registry | The change landed | Anchor and what was observed. Sync edits under its own rules. | no |
| Dependency, from Telemetry, Feedback, Data, DevSecOps and Develop | A routed item that names a package and the need: an SDK, a driver, a scanner | The skill needs a package it does not have | The skill writes no import until the DP- is accepted. It takes no owner decision itself. | yes for the import |

## 4. Per-skill matrix

Every skill is invoked by the owner by name or by eng. The owner is always the decision authority. The first table says who triggers or calls each skill and who receives its output. The second says what each skill needs, what it makes, whether it can run in parallel and what blocks it. The orchestrator decides what runs in parallel, never the skill.

| Skill | Triggered by, or called by | Consults (read-only, section 8) | Output goes to |
| --- | --- | --- | --- |
| eng | The owner. It is the entry point and nobody else calls it. | None. It dispatches any specialist. | The owner, as a final message built from the Result blocks |
| eng-scope | The orchestrator, and routed items from Review, Audit, Develop, Test, Verify, Debug, UI/UX, Architect and the delivery skills. Consulted by no one. | eng-architect (structural consequence), eng-uiux (affected screens and states) | Architect, UI/UX, Develop, Test, Verify, Review, and DevSecOps, Data, Telemetry, Feedback and Dependency where their gate is triggered |
| eng-architect | Scope, Audit, Debug, and routed items from Review, Develop, Test and the delivery skills. Consulted by Scope. | None | Develop, Review, UI/UX, Data, DevSecOps, Dependency, Telemetry, Feedback. Questions to Scope and Audit. |
| eng-audit | The orchestrator. Nobody else. | eng-uiux (audit mode) | Scope, Architect, Sync, Develop, Review, Debug, UI/UX, Dependency, Data, Telemetry, DevSecOps, Feedback |
| eng-develop | Scope, Architect, UI/UX, and the frozen contracts of Data, Dependency, Telemetry, Feedback and DevSecOps. Nobody calls it. | None | Test, Verify, Review, Data, Dependency, DevSecOps, Telemetry, Feedback. Upstream to Scope, Architect, Audit. |
| eng-sync | The orchestrator, and every finished workstream. Nobody calls it. | None | Its caller |
| eng-verify | Develop, Test, DevSecOps, and hand-offs from UI/UX, Data, Dependency, Telemetry and Feedback. Runs in a fresh context (L1) from T1 up. | None | Document, Sync, and Review (a re-review of a fix only). Upstream as in section 3. |
| eng-test | Develop, Debug, the contracts of UI/UX, Data, Telemetry, Feedback and DevSecOps, and the regression scope of Dependency. Nobody calls it. | None | Verify, Review, DevSecOps, Feedback. Upstream as in section 3. |
| eng-review | Develop, Test, Architect. Runs in a fresh context (L1, or L2 at T3). | eng-uiux (review mode) | The routes of section 6, then its caller |
| eng-document | Verify, Review, Develop, Debug. Nobody calls it. | None | Sync, and the human engineering record it keeps as history |
| eng-debug | Test, Verify, Telemetry, and routed items from Review, UI/UX, Feedback, DevSecOps, Data and Dependency. Nobody calls it. | None | Develop, Test, Verify, Document, Data, DevSecOps, Dependency, Telemetry, Feedback. Upstream to Architect, Scope, UI/UX. |
| eng-uiux | Scope, Audit. Consulted by Scope, Audit, Review. | None | Architect, Develop, Test, Verify, Review, Document, Sync, Scope, Debug, Feedback |
| eng-devsecops | Architect, Develop, Dependency, and Scope, Data, Telemetry, Feedback. Routed items from Test, Review, Verify and Debug. Nobody calls it. | None | Develop, Verify, Test, Review, Debug, Document, Sync, Data, Telemetry, Feedback, Dependency. Upstream to Architect, Scope. |
| eng-data | Architect, Scope, Develop, Debug. Routed items from Test, Review, Verify and DevSecOps. Nobody calls it. | None | Develop, Test, DevSecOps, Verify, Debug, Document, Sync. A package need to Dependency. Upstream to Architect. |
| eng-dependency | Audit, DevSecOps, Develop, Review, and package needs routed from Telemetry, Feedback, Data and DevSecOps. Routed items from Debug and Test. Nobody calls it. | None | Develop, Test, Verify, DevSecOps, Debug, Document, Sync. Upstream to Scope, Architect. |
| eng-telemetry | Scope, Architect, Develop, Audit. Routed items from Test, Review, Verify, Debug and DevSecOps. Nobody calls it. | None | Develop, DevSecOps, Test, Verify, Debug, Feedback, Document, Sync. A package need to Dependency. |
| eng-feedback | Scope, UI/UX, Develop. Routed items from Test, Review, Verify, Debug and DevSecOps. Nobody calls it. | None | Scope, UI/UX, Develop, Test, DevSecOps, Telemetry, Debug, Verify, Document, Sync. A package need to Dependency. |

| Skill | Requires | Produces | Parallel? | Blocked by |
| --- | --- | --- | --- | --- |
| eng | The request, the project root, durable state, the tier | The plan, the WF- record, the final report | It plans the parallel groups | An unanswered owner decision. A baseline that changed. |
| eng-scope | Owner statements, existing documents, AUDIT_REPORT in an existing project | PROJECT_SCOPE, REQUIREMENTS, FEATURE_INVENTORY, MVP, ROADMAP, DEPENDENCY_GRAPH, AC ids, the scope-change record | Its owner dialogue runs inline. Its analysis of existing requirements runs beside Audit and Architect assessment where appropriate (workflows.md, order rule 10). | A blocking owner decision. No current audit in existing-project work. |
| eng-architect | Approved scope with AC ids, AUDIT_REPORT of an existing system, existing ADRs | ARCHITECTURE, DOMAIN_MODEL, DATA_MODEL, API_CONTRACTS, ADRs | Assessment of existing code, beside Scope analysis, and beside UI/UX when one stable scope feeds both. Design follows Scope. | Unapproved scope. A scope-changing decision left open. |
| eng-audit | A readable project | AUDIT_REPORT | Yes. Read-only, fans out by area. | An unreadable project, reported and not guessed |
| eng-develop | Approved scope, architecture where the tier requires it, conventions, and the frozen contracts (MG-, DP-, TS-, FL-) of each triggered gate | The change in application source, its tests, change summary, run notes, candidate id | One writer per path. Disjoint paths only after the safety check. | Unapproved scope. Missing architecture at T2, T3. A U- naming a value with no source. A contract still open for a triggered gate. |
| eng-sync | Changed artifacts, ENGINEERING_CONTEXT, the anchor | Updated ENGINEERING_CONTEXT and status summaries, conflicts as C- | No. It edits shared context. | It never edits intent. It routes the conflict. |
| eng-verify | Candidate, run notes, AC ids from Scope, test report, and the deployed candidate with its environment record when DELIVERY is triggered | VERIFICATION_REPORT | Not beside Develop on the same candidate | No candidate. AC unknown. Run notes missing. No safe environment (BLOCKED). A running digest that differs from the candidate. |
| eng-test | AC ids, the candidate, existing tests, and the TS- signals, FL- states and MG- phases to assert | Test files, TEST_STRATEGY, the test report | Beside Review, when independent | No criteria. No candidate. |
| eng-review | The diff of the footprint, scope reference, architecture in force, the test report, and the specification artifacts of each triggered gate | REVIEW_REPORT, RF- findings, one verdict | Beside Test, when independent. Before Verify if it may change code. | No diff. No fresh context: the result is L0 and does not satisfy the gate. |
| eng-document | Verification, review and debug records, the candidate, and the records the delivery skills wrote | Change summary, compiled decision and verification records, release notes, migration notes, CHANGELOG entries | It can run once the evidence it records is stable (the gates before DOCUMENTATION have passed on the candidate), and never beside Develop, Test, Review or Verify on the same candidate. Before that, drafts only. | A change that is not stable: drafts only |
| eng-debug | A failure, the recorded expected behavior, AUDIT_REPORT of the area, and the signals and runbooks Telemetry defined | DEBUG_RECORD, the smallest correct fix, the regression scenario | Usually no during root-cause isolation, which is serial on one defect. Only read-only side work may run beside it. The fix is a write. | Cannot reproduce: stop with an evidence request. No recorded expected behavior: to Scope. |
| eng-uiux | Approved scope, users, constraints, AUDIT_REPORT, user evidence | UIUX_SPEC (design), interface inventory (audit), UX findings (review) | Beside Architect assessment only after the safety check from one stable scope. Default: before Architect. | No approved scope. No source of technical constraints: stated as UNKNOWN. |
| eng-devsecops | Architect's runtime targets, Scope's delivery NFRs, Develop's run notes, Dependency's pinned versions, Data's MG- ids and backup needs, AUDIT_REPORT of the environment | INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC, RELEASE_RUNBOOK with the rollback procedure, infrastructure, pipeline and environment definitions, deploy evidence | Authoring beside Develop on disjoint claims. IaC state, an environment being applied and production nodes are serialized. | A target, cost or drift the plan cannot accept. No rollback path for an irreversible step. Credentials that would have to be hardcoded. |
| eng-data | Domain and data models, Scope's retention and sensitivity, AUDIT_REPORT of the schema and migration head, Develop's storage needs | MIGRATION_PLAN, MG- records, migration and schema files, seed and masking scripts, index definitions | Read-only analysis fans out, and data design runs beside other work where it does not depend on unfinished implementation. A node that writes a migration, schema or seed runs alone among writers, after Architect and before Develop. A second Data node validates the merged candidate. | No backup or recovery path for a step that can lose data. A model that cannot be migrated safely (to Architect). |
| eng-dependency | Manifests, lockfiles, AUDIT_REPORT, license rules from Scope, the components Architect names | DEPENDENCY_INVENTORY, DP- decisions, manifest and lockfile changes, the SBOM | Read-only triage fans out, beside Audit and read-only architecture analysis. One writer per lockfile, and one regeneration after the last Develop merge. | An unauthorized license, a suspected malicious package, provenance not established. No baseline build. |
| eng-telemetry | Scope's Critical tags and SLOs, Architect's boundaries and failure surfaces, the candidate footprint | TELEMETRY_SPEC, TS- records, alert and dashboard definitions, the instrumentation library, emission evidence | Beside Develop on disjoint claims (specifications, alerts, dashboards). Call sites are Develop's, so validation follows Develop. | Sensitive data that would be emitted. An alert with no responder action. Unbounded label values. |
| eng-feedback | Scope's aim, segments and measures, UI/UX states, Develop's hooks, Telemetry's signals | FEATURE_FLAG_REGISTRY, FL- records, ANALYTICS_PLAN, rollout plans, FEEDBACK_REPORT | The contract runs beside suitable Scope or Develop work on disjoint claims, and before Develop builds. Rollout stages are serial and A3. Observe and Analyze are read-only. | No owner, fallback or retirement date. Undefined rollout criteria. Analytics with no purpose or consent. |

## 5. Ownership

No skill absorbs another skill's job because it is convenient. Where two skills touch the same thing, the pairs after the table settle it.

| Skill | Owns | Does not own |
| --- | --- | --- |
| eng | The workflow: order, gates, parallel groups, the WF- record, escalation, completion | Any engineering decision. Anything a specialist can do alone. |
| eng-scope | What to build: PROJECT_SCOPE, REQUIREMENTS, FEATURE_INVENTORY, MVP, ROADMAP, need-level NFRs, user definitions, product-level AC ids, change control, impact analysis, the realization class of an existing feature | Technology, structure, code, tests, proof. The decision itself: the owner decides. |
| eng-architect | How to build it: ARCHITECTURE, DOMAIN_MODEL, DATA_MODEL, API_CONTRACTS, ADRs, technical targets derived from the NFRs | Product scope, code, acceptance criteria |
| eng-audit | What exists: AUDIT_REPORT and the whole as-built picture, as observed facts | Judging the gaps (Scope). Editing context files (Sync). Judging the interface (eng-uiux, audit mode). |
| eng-develop | The approved change in application source: code, its tests, the change summary, run notes, the candidate id. Every call site for a signal, a flag or a data access. Migrations, manifests, pipeline files, flag definitions and instrumentation only where the plan names no specialist for that file class ([common-contract.md](./common-contract.md), section 14). | Scope, architecture, criteria, test strategy, proof of behavior. Those file classes where Data, Dependency, DevSecOps, Feedback or Telemetry applies. |
| eng-sync | Living context, edited in place so it matches reality now: ENGINEERING_CONTEXT, status summaries, conventions, staleness | History. Intent (requirements, criteria, ADR decisions). Source code. |
| eng-verify | Proof on the real system: VERIFICATION_REPORT | Fixing (it edits no product file). Repeatable suites (Test). Root cause (Debug). |
| eng-test | Automated protection: test files, TEST_STRATEGY, the level and strength of regression protection | Root-cause diagnosis (Debug). Production code. Evidence runs on the real system (Verify). |
| eng-review | The independent verdict on a change: REVIEW_REPORT, RF- findings | Fixing. The UX review categories (eng-uiux review mode). The release decision (the owner, at the RELEASE gate). |
| eng-document | History, append-only, dated, tied to one change: change summaries, release notes, PR text, migration notes, compiled decision and verification records | Standing context (Sync). The content of another skill's record. |
| eng-debug | Root cause, the smallest correct fix, the regression scenario, DEBUG_RECORD | A larger fix (Develop). A decision-level change (Scope, Architect). The strength of protection (Test). Certifying its own fix (Verify). |
| eng-uiux | The interface: UIUX_SPEC, interaction and accessibility criteria proposed to Scope, the interface inventory (audit mode), the fifteen UX review categories (review mode) | Product scope, technical structure, code, the general review verdict |
| eng-devsecops | How it is provisioned, secured, built, deployed, operated and rolled back: INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC, RELEASE_RUNBOOK with the rollback procedure, infrastructure, pipeline, environment, container and scanner definitions | Application business logic (Develop), product scope (Scope), the choice of architecture (Architect), which component is acceptable (Dependency), how application data evolves (Data) |
| eng-data | How application data evolves safely: schema, migrations, indexes, seed and masking scripts, data-access artifacts, MIGRATION_PLAN, MG- records | The domain model (Architect), business meaning (Scope), database infrastructure (DevSecOps), application source (Develop) |
| eng-dependency | Which third-party components are acceptable and how they are managed: manifest and lockfile changes, DEPENDENCY_INVENTORY, DP- decisions, license and advisory triage, the SBOM | How components enter the pipeline (DevSecOps), application source (Develop), architecture choices (Architect) |
| eng-telemetry | What runtime evidence must exist: TELEMETRY_SPEC, TS- records, alert definitions, dashboards, the instrumentation library and dedicated instrumentation files | Call sites in application source (Develop, with the one exception in [common-contract.md](./common-contract.md), section 14), what the evidence means and the root cause (Debug), product decisions (Scope) |
| eng-feedback | What happened when users met the feature: FEATURE_FLAG_REGISTRY, FL- records, ANALYTICS_PLAN, rollout plans, FEEDBACK_REPORT, flag wrapper and client files | Flag call sites in application source (Develop), what the product does next (Scope), traffic routing (DevSecOps) |

Pairs that overlap:

1. Debug, Test and Develop. Debug owns the root cause, the smallest correct fix and the regression scenario, with a failing test at the lowest useful level when practical. Test owns whether that protection sits at the right level and is strong enough, and extends it when the defect class warrants. A fix larger than the smallest correct fix goes to Develop. Edits made only to test a disproven hypothesis are reverted before the fix, so the fix diff holds the fix and its test. Verify certifies the fix, never Debug.
2. Document and Sync. Document writes history. Sync edits living context in place. API or usage documentation is Document for a change and Sync for staleness found later. Each hands the other what it noticed through the Document to Sync row. Which skill writes which record is in [state-model.md](./state-model.md). Document compiles and cross-links records and never edits their content.
3. Review and UI/UX review. eng-review is the general independent review. It calls eng-uiux in review mode when the change has a user-facing surface. eng-uiux review mode owns the fifteen UX categories. Neither replaces the other. Review aggregates and issues the one verdict. The UX consult runs in a fresh context so a designer never approves its own specification. When both flag one defect, such as accessibility, Review files one RF- finding at the higher severity and names both categories.
4. Audit and UI/UX audit. eng-audit owns the whole as-built picture. It delegates the interface inventory to eng-uiux in audit mode and folds the result into AUDIT_REPORT.
5. Audit and Sync. Audit is read-only on source and writes only its own artifacts. It may create a context file only where none exists, marked as a draft it bootstrapped. Sync owns every context file from then on.
6. Test and Verify. Test owns committed, repeatable automated suites, end-to-end included. Verify owns evidence runs on the real system. A scenario worth keeping goes to Test as a candidate test by the Verify to Test row. Verify commits nothing.
7. Scope, Architect and UI/UX. Scope owns need-level NFRs, user definitions and product-level AC ids. Architect derives technical targets from the NFRs and returns any it cannot meet to Scope. UI/UX proposes interaction and accessibility criteria and evidence-backed personas to Scope. Scope's build sequence orders features. The order of skills is in [workflows.md](./workflows.md).
8. Impact analysis, refactoring, release. Impact analysis belongs to eng-scope, supported by eng-audit for blast radius, with eng-architect and eng-uiux consulted. Refactoring is behavior-preserving Develop work led by the orchestrator. Release readiness is the RELEASE gate, run by the orchestrator over Verify, Test, Review, Document and Sync.
9. The five boundaries between the delivery skills and their neighbors. Each skill decides its own question and writes only its own files. None of the five writes application business logic (Develop) or product scope (Scope).

| Pair | One side decides | The other side decides |
| --- | --- | --- |
| Architect and DevSecOps | Architect: what technical architecture is appropriate | DevSecOps: how it is securely and reproducibly provisioned, built, deployed and operated |
| Data and DevSecOps | Data: how application data evolves safely | DevSecOps: how the database infrastructure is provisioned, secured, configured, deployed and operated |
| Dependency and DevSecOps | Dependency: which third-party components are acceptable and how they are managed | DevSecOps: how they enter the build and deployment pipeline securely |
| Telemetry and Debug | Telemetry: what runtime evidence must exist | Debug: what the evidence means and the root cause. Telemetry provides the evidence. Debug interprets it. |
| Feedback and Scope | Feedback: what happened when users met the feature | Scope: what the product does next. Analytics never silently become requirements. |

10. Develop and the delivery skills. Develop writes application source. Data owns migrations, ORM schema files, index definitions, seed and masking scripts. Dependency alone edits manifests, lockfiles and base images. Telemetry and Feedback own their specifications, registries and dedicated instrumentation or flag-wrapper files. Develop writes every call site (Telemetry's one exception is in common-contract.md, section 14), and each edit they need in application source goes to Develop as a routed item. Where the plan records the owning skill as N/A, Develop makes the trivial change under its own preflight rules.
11. Architect with Data, DevSecOps and Dependency. Architect chooses the store, the runtime and the component. They write and apply the choice. A disagreement between Architect and one of them is a C- item for the owner.
12. Dependency and DevSecOps on containers, scanning and the SBOM. Dependency decides the component or base image (a DP- record with an exact version or digest), triages scan and license results, and generates the SBOM from the lockfile with a local tool. DevSecOps alone writes container definitions, pipeline steps and scanner configuration, and applies the decision. A base-image change is routed to DevSecOps.
13. Verify and DevSecOps. DevSecOps deploys and rehearses. Verify proves behavior on the deployed candidate, confirms that the running digest equals the candidate's, and commits nothing.
14. Document and the delivery skills. Each writes its own procedure: runbook, migration plan, inventory, telemetry specification, flag record. Document links them into the change record and never restates or edits one. Sync takes the resulting standing state.

## 6. Routing findings upstream

Each finding gets exactly one route, chosen from its type. Severity and the difference between a defect and a preference are in [risk-and-gates.md](./risk-and-gates.md). The routing record (an existing record marked route: SKILL, status open, named in ROUTED TO) and the rule that a skill never edits another skill's artifact are in [common-contract.md](./common-contract.md), section 6. This file owns the routes.

| The finding is about | Route to |
| --- | --- |
| Product behavior, a missing or unclear rule or criterion, the MVP boundary | eng-scope |
| Architecture: a boundary, data model or contract, or a departure from the approved architecture | eng-architect |
| An implementation mistake with a known cause | eng-develop |
| A failure of unknown cause | eng-debug |
| Missing or weak protection, or a test that contradicts the criteria | eng-test |
| Doubt about real behavior that only the running system can settle | eng-verify |
| A documentation claim the diff does not support (a record tied to the change) | eng-document |
| Standing context left stale | eng-sync |
| A design or usability decision, or a visual defect | eng-uiux |
| An area nobody has inspected | eng-audit, through the orchestrator |
| Pipeline, infrastructure, environment, secrets or deployment | eng-devsecops |
| Schema, migration or the state of stored data | eng-data |
| A component, its license, an advisory or a lockfile | eng-dependency |
| A signal, a log, a metric or an alert | eng-telemetry |
| A flag, a rollout or an analytics event | eng-feedback |
| Input data the owner supplies, an upstream system the project does not control, a tool the project does not own | The owner, with the affected item named |

Rules for a routed finding:

1. A finding with two causes becomes two records, each with one route.
2. A decision-level defect, meaning wrong product behavior or wrong architecture, goes to the owner in the question shape of common-contract.md section 7. Only the owner decides. The sender does not pick a side.
3. Run alone, the sender writes the route into its own artifact and reports it to the owner. It does not start the receiver. The finding never lives only in chat.
4. A receiver that says the item is not its job returns ROUTED BACK with the reason. If the two skills still disagree, the orchestrator raises a C- item to the owner. Conflict handling is in [orchestration-mechanics.md](./orchestration-mechanics.md).
5. When the receiver closes the item, the sender's gate re-runs on the new candidate. Only stale gates re-run ([state-model.md](./state-model.md)).
6. A skill that needs a new package (Telemetry, Feedback, Data, DevSecOps or Develop) never edits a manifest or a lockfile. It returns a routed item to eng-dependency that names the package and the need. Dependency decides under the DEPENDENCY gate, allocates the DP- id and takes the owner's D- for acceptance. The requester writes no import until the DP- is accepted.
7. Two kinds of routed item have no row in section 3 and are not direct edges. Routed items from eng-sync reach their receivers through its caller, the orchestrator. A routed item from eng-telemetry or eng-feedback to eng-architect (the boundary or seam cannot carry the signal or the flag) is a route of this section, delivered through the orchestrator.

## 7. Where UI/UX sits

eng-uiux has its own rows in section 3, in both directions: From UI/UX, and the rows that name it in the subsections of Scope, Audit, Architect, Review, Verify, Debug and Feedback. Architect, Review, Verify and Debug route to it when the root cause is a design or usability decision. Its modes are design (the default, which includes UX investigation), audit and review. The mode is the first argument. The workflow steps named UI/UX REVIEW and UI/UX AUDIT are eng-uiux in review and audit mode. IMPACT ANALYSIS is the eng-scope step.

The edges run only when the change has a user-facing surface. A change is user-facing when it touches what a person sees, reads or operates: screens, templates, stylesheets, design tokens, copy, translation files and assets. The orchestrator and Review judge this from the diff and the project layout. If unsure, treat the change as user-facing at T2 and above. A user-facing change triggers eng-uiux review mode. The UX charter holds no list of path patterns for this.

UI/UX and Architect work in two passes. UI/UX takes technical constraints from the architecture record, the charter and AUDIT_REPORT, and writes UNKNOWN when none exists. It hands Architect the UX needs list. Architect's feasibility answers return as change requests. The order of the skills is in [workflows.md](./workflows.md).

## 8. Consults, call depth and loop guard

Four consults exist.

| Caller | Called | Mode | Purpose |
| --- | --- | --- | --- |
| eng-review | eng-uiux | review | The fifteen UX categories on a change with a user-facing surface |
| eng-audit | eng-uiux | audit | The interface inventory, folded into AUDIT_REPORT |
| eng-scope | eng-architect | consult | Whether a change has a structural consequence |
| eng-scope | eng-uiux | design, read-only | The screens and states a change affects |

Rules:

1. A consult is one level deep. The called skill does not consult onward. If it needs another skill it returns ROUTED BACK to its caller and names it.
2. A skill is not re-entered while it is active.
3. The other bounds of a consult are in [common-contract.md](./common-contract.md), section 4: its own start protocol, no writes of its own and no owner authority.
4. The caller cites the consult's Result block in its own EVIDENCE.
5. Rework between two skills follows the rework cap in [orchestration-mechanics.md](./orchestration-mechanics.md), section 13. There is no second cap here.
6. A finding bounced between the same two skills, where A routes to B and B routes it back, is a conflict and not a rework cycle. It follows section 6, rule 4.
7. The five delivery skills have no consult. A need for Architect, Scope or Audit is a routed item, never a call.

## 9. Choosing between skills that seem to fit

Each SKILL.md description says what the skill does, when to use it and when not to. When two skills seem to fit, use this order.

1. Pick the skill that owns the artifact the request will change (section 5).
2. If the request changes artifacts of two skills, split it into separate runs ([workflows.md](./workflows.md)).
3. A skill given work that belongs elsewhere returns ROUTED BACK with ROUTED TO naming the owner of the work.
4. The words audit, review, sync, document and test trigger a skill only when they mean the engineering job. A financial audit, a proofreading review, a file sync between devices or a laboratory test does not. In a project that is not software, [project-kinds.md](./project-kinds.md) maps each job to the project's own artifacts.
5. If two skills still fit and the cost of the wrong pick is material, ask the owner one question in the question shape of common-contract.md section 7.
6. The words deploy, migrate, dependency, alert, flag and metric select a skill only in the engineering sense. A daily schedule for a personal script, a spreadsheet dependency or a flag on a map does not. A delivery skill runs only where the project has what it manages, and is otherwise N/A ([project-kinds.md](./project-kinds.md)).

## 10. The seventeen skills as one system

The orchestrator coordinates the skills below and does not replace their judgment. The picture is a map of who converges on whom. The order of work comes from [workflows.md](./workflows.md).

| Group | Skills | What the group hands on |
| --- | --- | --- |
| Product | Scope, UI/UX, Feedback | What to build, how it looks and behaves, how it is exposed, and what happened when users met it |
| System | Architect, Audit, Data | How it is structured, what exists, how application data evolves |
| Delivery | DevSecOps, Dependency, Telemetry | How it is provisioned, built, deployed and operated, which components it uses, what runtime evidence exists |
| Build | Develop | The candidate, built against what the other three groups handed over |
| Proof | Test, Review, Verify | Protection, an independent verdict and evidence on the real system |
| Record | Document, Sync | History tied to the change, and living context that matches reality |
| On demand | Debug | The root cause of a failure that any skill meets |

Product, System and Delivery converge on Develop. Develop hands to Test and Review, and to Telemetry, Data and Dependency for validation on the merged candidate. Test and Review together hand to Verify. Verify hands to Document, and Document hands to Sync. Debug is called from a failure edge and sits on no main line.

The same skills also fall into three dimensions of correctness. The orchestrator decides which dimensions a task touches before it chooses skills, and Audit reads all three. What each dimension settles, and when a task touches it, is in [workflows.md](./workflows.md), section 15.

| Dimension | Skills |
| --- | --- |
| Product correctness | Scope, UI/UX, Feedback |
| Engineering correctness | Architect, Develop, Data, Dependency, Test, Review, Debug |
| Operational correctness | DevSecOps, Telemetry, Verify, Document, Sync |

Five skills touch the main line twice: Data, Dependency, Telemetry and Feedback before Develop (they write and freeze a contract or a decision) and again after it (they validate or check the merged candidate), and DevSecOps beside Develop and again at deploy. The placement of each is in [workflows.md](./workflows.md), section 2, rules 13 to 17.

## 11. Instances, the integrator and the instance-aware handoff

Team mode runs several instances of one skill on disjoint partitions, and only when the plan carries TEAM: on. With TEAM off this section adds nothing. [team-mode.md](./team-mode.md) owns the rules, the caps included. An instance has a key: the skill name without eng-, a dash and a number, as in develop-2. Only the orchestrator creates instances. This section holds the edges team mode adds.

1. An edge names a skill. With instances the edge runs once per partition. The packet is the instance's Result block and its PRODUCED artifacts, plus the instance key, the claim key, the branch, the base revision, the footprint list and the id block it used. A return missing one is invalid.
2. Instances never message each other. A finding for another instance is an existing record marked route (section 6). The orchestrator delivers it at the join as new work: a fresh instance with a new brief. A bounce is ROUTED BACK on the same id, and the second bounce between the same two claims is a C- item.
3. The integrator is the one party that merges instance work. By default it is the orchestrator, inline. The lead instance of a skill is by default its lowest-numbered instance, and it dispatches nothing. Both roles are defined in [team-mode.md](./team-mode.md), section 3.
4. A slice candidate earns no feature flag. The integration candidate does, as team-mode.md, section 10, says.

| From | To | Artifact passed | Trigger | Preserve | Blocks |
| --- | --- | --- | --- | --- | --- |
| Each instance | Integrator | Result block, slice candidate, claim key, branch, base revision, footprint list, id block used | The instance returns | Footprint inside the claim. The contract versions in its based-on line. | yes |
| Lead instance | Integrator | The skill's shared artifact, written in a reduce step after the join, from its peers' Result blocks and the lead's own. The step is a later claim appended to the lead's own record file, worked in the integration worktree, with no new key (team-mode.md, section 3) | Every peer of that skill has returned and the join is done | The peers' instance keys. Proposed entries are appended verbatim by compare-and-swap and renumbered to highest plus one. | yes for that artifact |
| Contract owner | Every instance | The frozen contract at a named version | Before the partitions split | Version and paths. A change is a stop-the-line for all who rely on it. | yes |
| Integrator | Test, Review, Verify | The integration candidate (anchor plus the union of footprints), the claim list, the merge log | The last merge builds green | Each instance's claim key, so a finding routes to its partition | yes |
| Integrator | The contract owner, or Scope | A semantic conflict: both claims, the evidence, the options | A conflict is classed semantic (team-mode.md, section 10) | Both sides intact. Nothing resolved. | yes for that path |
| Integrator | Owner | A claim violation, or a conflict bounced twice, as a C- item | Either occurs | The claims, the paths and the evidence | yes for that path |
| Consistency reviewer (a fresh Review instance) | Integrator | Findings on naming, conventions and duplication across instances | After the merge | RF- ids naming the instance keys involved | yes |
