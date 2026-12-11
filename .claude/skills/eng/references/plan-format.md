# Plan format and report templates

Templates and long lists for the orchestrator. SKILL.md says when to load each section. The rules live in SKILL.md and the shared references, not here. The roster, the skill selection table, the graph and the team procedure are in [execution-graph.md](./execution-graph.md). Names in the examples are invented.

## 1. The execution plan

Print the plan for complex work. For simple work it may stay internal, but the same reasoning still happens. The first twelve fields are the core of the plan. The rest are additions.

```
WF-NNN plan
TASK: the owner's objective in one sentence
PROJECT STATE: the STATE line, then the CLASS line, with evidence per field
   STATE: kind=... vcs=... dirty=<n> claims=<n held by others | none> context=... tests=... audit=... run=... has=<iac, ci, db, deps, telemetry, flags | none> caps=...
   CLASS: task=... maturity=... phase=... tier=T<n> because ... domains=<data, delivery, dependency, observability, rollout | none> primary=... prerequisites=...
PRIMARY SKILL: the skill that owns the task
SUPPORTING SKILLS: the others it needs
EXECUTION GRAPH: nodes and edges, ordered by dependency
PARALLEL WORK: groups that passed the safety check
SEQUENTIAL WORK: nodes that need a predecessor's output
REQUIRED INPUT ARTIFACTS: paths and ids, each seen this session
EXPECTED OUTPUT ARTIFACTS: paths and ids
BLOCKING DECISIONS: U- and Needs Decision items, and who decides
QUALITY GATES: every gate the tier needs, marked R, r, o or N/A, with the reason for any left out. Then each conditional gate the change triggers, R, r or N/A, with its trigger evidence (the paths and the denominator searched). Domains not triggered share one CONDITIONAL line (project-kinds.md)
DEFINITION OF DONE: the twelve parts, each with the evidence that will prove it
TIER: T0 to T3 and why
UX: needed or not, and why
DOMAINS: the conditional domains the change touches, each with its evidence, then one N/A line per absent domain with its re-check condition. The dimensions the task touches: product, engineering, operational
BASELINE: revision and diff hash, or a file fingerprint of the paths in scope
LIMITS IN FORCE: the numeric limits table in risk-and-gates.md, and any project value
AGENTS AND COST: count, model tier and rough token cost, before any fan-out (`.claude/rules/ai-orchestration-decision-gate.md` Gate 4: a fan-out the owner did not see costed is a cost the owner did not authorize)
TEAM: on | off, and the reason. When on, the team group of lines follows
```

STATE and CLASS are the lines of orchestration-mechanics.md section 4. `claims=` counts the open claims of other workflows and people (state-model.md section 16). `has=` names only what the project holds. `domains=` names the domains this change touches. A field the evidence does not settle is UNKNOWN.

### Team lines

Only when the plan says `TEAM: on`. team-mode.md section 12 owns the shape, and section 4 there the cost statement.

```
TEAM: on | mode worktree | base main a1b2c3d, fetched 2026-09-21T09:58Z, ahead 0 behind 0 | integrator orchestrator | authority branch
  develop: develop-1 (lead) src/export/ | develop-2 src/api/export/ | develop-3 src/ui/export/ | wave 1
  contracts: api@3 (eng-architect) | shared files: src/index.ts (writer develop-1), package.json, lockfile (frozen)
  id blocks: none | resources: ports 3101 to 3103 | cost: 3 x backend-impl (model from its frontmatter), setup 6 min, 2 integration runs, 25 min against 60 sequential
```

There is one group line per skill that has instances: its instances as skill-n with the partition, the lead marked, and the wave. The lines after the groups name the frozen contracts with owner and version, the shared files with one writer each, the id blocks, the resources per instance and the cost. Foreign claims read from the claims view go in the plan record as `foreign` entries. A `TEAM: off` line gives its reason: no two independent partitions, contracts not frozen, one file, a light path, or a T3 critical path without the owner's approval.

### Node lines

One line group per node in the execution graph.

```
n4 | eng-architect | decide the export design | inputs: requirements@6, ux/export.md | after: n2, n3 | out: architecture.md, D-009
   reads: requirements.md, ux/** | writes: architecture.md | parallel: no, shares D-009 with n3 | blocked by: U-004
   done when: every decision the slice needs is DECIDED | gate: ARCHITECTURE | action: A1 | env: n/a
n5 | eng-develop | build the export API | instance: develop-2 | claim: work/runs/WF-007/develop-2.jsonl | after: n4 | out: candidate slice
   reads: src/export/ | writes: src/api/export/ | parallel: yes, disjoint claims | gate: DEVELOPMENT | action: A1 | env: E0
```

The eleven core fields are: skill, purpose, inputs, required predecessor skills, expected outputs, artifacts read, artifacts written, dependencies, parallelization eligibility, blocking conditions, completion criteria. The additions are the gate, the tier, the action class A0 to A3 (A2 and A3 add the approval needed and the restore point), the environment class E0 to E3 for a verifying node, and declared reads, writes and resources for a node in a parallel group. With TEAM on a node adds its instance key and its claim file, and an integration node follows the write instances.

### Graph shape and plan checks

An illustration only. The real graph is generated for the task, and Scope precedes Architect. A delivery node appears only where both tests hold and a trigger fires, in one of two forms: a contract before Develop, or a validation on the merged candidate.

```
AUDIT -> SCOPE -> UI/UX -> ARCHITECT -> [contracts: DATA, DEPENDENCY, TELEMETRY, FEEDBACK] -> DEVELOP (+ DEVSECOPS authoring)
  -> [validation on the merged candidate] -> (TEST + REVIEW) -> DEVSECOPS deploy -> VERIFY -> DOCUMENT -> SYNC
```

Before the first dispatch:

- no node is its own ancestor;
- every node has a gate and a completion criterion;
- every parallel group passes the safety check;
- every writing node names its paths;
- every input artifact exists or is an earlier node's output;
- every A2 or A3 step has its approval or is marked waiting;
- every conditional node names its trigger evidence, and every domain not triggered has its N/A line;
- with TEAM on, no two intended write sets overlap, every shared file has one writer, the contracts are frozen, and an integration node follows the write instances.

## 2. The fifteen determinations

For every request, settle these. Each has a place where its answer is written.

| Question | Answered in |
| --- | --- |
| What is the actual engineering task? | The TASK line, one sentence |
| What project state are we starting from? | The STATE line and the twelve states |
| Which specialist skill owns the task? | PRIMARY SKILL, by responsibility |
| Which other skills are required? | SUPPORTING SKILLS |
| Which skills depend on the output of another skill? | The edges of the execution graph |
| Which skills can safely operate independently? | The parallel safety check |
| Which work must happen sequentially? | SEQUENTIAL WORK |
| Which work can happen in parallel? | PARALLEL WORK |
| What information must be passed between skills? | The handoff of each edge |
| What artifacts must be read before a skill starts? | Artifacts read, per node |
| What artifacts must be produced before the next skill can begin? | Artifacts written, per node, and the edge check |
| What decisions are blocking progress? | BLOCKING DECISIONS |
| What conflicts need human intervention? | The open C- items |
| What level of engineering rigor is appropriate? | The tier and its reason |
| When is the overall task actually complete? | DEFINITION OF DONE, with the evidence for each part |

## 3. Core handoffs

Each handoff is the sender's Result block plus the artifacts it names. The rows are the minimum carried. The full edge table, with the fields each receiver rejects when empty, is interaction-matrix.md section 3.

| Handoff | Carries |
| --- | --- |
| Scope to Architect | approved scope; feature inventory; requirements; dependencies; business rules; acceptance criteria; unresolved decisions |
| Architect to Develop | architecture; domain boundaries; data model; API contracts; architectural decisions; implementation constraints |
| Develop to Test | changed behavior; affected components; known edge cases; implementation details relevant to test coverage |
| Develop to Verify | completed feature; acceptance criteria; expected workflow |
| Develop to Review | implementation diff; architectural context; scope reference |
| Verify to Document | actual observed behavior; verification evidence; deviations |
| Debug to Test | root cause; correction; regression scenario |
| Audit to Scope | as-built capabilities; missing features; partial features; undocumented behavior; technical constraints |
| Sync to all | current engineering context; resolved documentation and code conflicts; stale artifacts |

- The candidate id and its footprint travel with every Develop handoff. The implementation diff is the footprint diff, never the whole tree.
- Develop hands Verify the run notes and not the criteria. Verify reads the criteria from Scope.
- Sync's Result returns to the orchestrator, which lists the changes in the next briefs.
- User-facing work adds these edges. Scope to UI/UX: approved scope, users, workflows, AC ids, MVP boundary. UI/UX to Architect: the UX needs list. UI/UX to Develop: the versioned UIUX_SPEC with the owner's approval D-. UI/UX to Test, Verify and Review: testable states, the validation plan, the design intent.
- A triggered conditional gate adds its own edges, all in interaction-matrix.md section 3. The contract each delivery skill writes (the MG- plan, the DP- decision, the TS- contract, the FL- contract, the environment keys) reaches Develop, Test and Verify at a named version, and the receiver cites that version. An edge whose gate the plan records as N/A is not checked.
- With several instances, an edge runs once per partition and the packet also carries the instance key, the claim key, the branch, the base revision, the footprint list and the id block used (interaction-matrix.md section 11).

## 4. Gate completion criteria

The pass predicates and proving artifacts in risk-and-gates.md are stricter. Where they differ, they win.

| Gate | Completion criteria | Proving artifact |
| --- | --- | --- |
| SCOPE | the MVP is defined; out-of-scope items are known; major dependencies are known; blocking decisions are resolved | the scope artifact and the owner's D- |
| ARCHITECTURE | required architecture decisions exist; important data sources are known; major unresolved design decisions are identified | the architecture artifact and its D- ids |
| DEVELOPMENT | the requested implementation exists; no known unresolved implementation blocker is hidden | the candidate id and the Result block |
| TEST | relevant automated tests exist, or justified exceptions are documented | the test report with run output |
| VERIFICATION | real behavior has been exercised; acceptance criteria have been evaluated | the verification report, one status per AC- |
| REVIEW | critical findings are resolved or explicitly accepted | the review report |
| DOCUMENTATION | the actual change is recorded | the changelog entry |
| SYNC | durable project context reflects the new state | the sync report and INDEX |
| RELEASE | defined in risk-and-gates.md: every gate the tier requires passed on one revision, the triggered conditional gates included, and the seven release conditions hold | the release verdict and the owner's D- |

The five conditional gates apply only to a change that triggers them. Each is recorded PASS, FAIL, WAIVED (D- id) or N/A, with the revision it ran on. The triggers, the pass predicates and the lite pass are in risk-and-gates.md (Conditional gates).

| Gate | Enters when the footprint holds | Proving artifact | Writer |
| --- | --- | --- | --- |
| DATA | a migration, schema, seed, masking, retention or backup path, or a new sensitive field | MG- entries in MIGRATION_PLAN with the run output | eng-data |
| DELIVERY | infrastructure code, a pipeline, a build or container definition, config keys, or access or secret configuration | the delivery snapshot DELIVERY_REPORT, with INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC and RELEASE_RUNBOOK current: digest, scans, dry run, rollback rehearsal | eng-devsecops |
| DEPENDENCY | a manifest, a lockfile with its transitive diff, a base image, or a pulled model or dataset | DP- entries in DEPENDENCY_INVENTORY and DEPENDENCY_REPORT | eng-dependency |
| OBSERVABILITY | a journey tagged Critical that changes or is released, or telemetry code, spec or alerts | TS- entries in TELEMETRY_SPEC | eng-telemetry |
| ROLLOUT | an FL- added, changed or retired, a staged release, or an analytics event or experiment | the FL- record in FEATURE_FLAG_REGISTRY, and the V- scenarios that exercised its states | eng-feedback |

By tier: none at T0, recommended at T1 (DATA required when data can be lost), required at T2, and at T3 required with L2 review of each artifact and the owner's signature on the production step. A gate not triggered is N/A with the reason in the WF record.

An exception or an acceptance is an owner D- record. Nothing here lets this skill waive a gate.

## 5. Workflow examples by depth

These are examples, not rigid templates. Where a chain differs from the order rules in workflows.md section 2 (Scope precedes Architect; Review before Verify when it may change code; Test as regression protection in a bug or incident when practical), the order rules win.

| Situation | Chain | Workflow |
| --- | --- | --- |
| Tiny prototype | Scope, Develop, Verify | Q |
| Normal feature | Scope, Architect, Develop, Test + Review, Verify, Document, Sync | C |
| Unfamiliar existing application | Audit, Scope, Architect, Develop, Test + Review, Verify, Document, Sync | B, then C |
| Bug | Debug, Test, Verify, Review, Document, Sync | D1 |
| Production incident | Debug, Verify, Review, Document, Sync | D2 |
| Requirement change during implementation | Scope with impact analysis, Architect if required, Develop, Test + Review, Verify, Document, Sync | E |
| Feature touching data, a package, a signal and a flag (overlay S1, the owner's Pattern A) | Scope, UI/UX if user-facing, Architect, the contract wave (Data, Dependency, Telemetry, Feedback), Develop with DevSecOps authoring beside it, validation on the merged candidate, Test + Review, DevSecOps deploy, Verify, Document, Sync | C or U1, with S1 |
| Legacy refactoring or platform upgrade (overlay S2, Pattern B) | Audit, one recorded baseline, read-only Dependency, Telemetry and Architect streams, Scope, then Data and Develop in small steps, Test + Review, DevSecOps, Verify against the baseline, Document, Sync | J or K, then H, I, L or M, with S2 |
| Production incident from an alert (overlay S3, Pattern C) | Stabilize, Debug with Telemetry as evidence, the route Debug names, Develop, Test, Review, Telemetry only for a signal the fix needs, Verify, Document, Sync | D2, with S3 |
| Controlled new-feature release (overlay S4, Pattern D) | S1 with the Feedback contract before Develop, then the RELEASE gate, then workflow S for exposure, observe and analyze, and any next decision to Scope by change control | C or U1, F, then S, with S4 |

Multi-skill example: "Add subscription billing to the existing application."

1. Audit the existing billing, account and payment code.
2. Scope the subscription requirements. Add eng-uiux after it for the billing screens.
3. Architect the billing domain and the provider integration.
4. Develop the implementation.
5. Test the critical billing behavior.
6. Review independently.
7. Verify the real payment lifecycle in a safe environment: E0 or E1, test credentials only.
8. Document the change.
9. Sync the engineering context.

If step 1 finds existing subscription functionality, change the plan. Reuse or extend it, or route the difference to Scope as a change. Never build a duplicate system.

## 6. The stop report

A stop report is a BLOCKED Result block. The five things a stop report explains map to fields.

```
RESULT: eng, called by: the owner
STATUS: BLOCKED
TIER: T2 because real users.  GATES: SCOPE PASS (L0), ARCHITECTURE not passed
PRODUCED: what was completed: nodes n1 and n2 DONE, paths and ids
EVIDENCE: what showed the block: the command or file, with its status
UNRESOLVED: what is blocked and why. The decision or evidence needed, and who decides (the owner). U-004 blocks n4 and n5
SUFFICIENT FOR NEXT: no, because U-004 is open
NEXT: the skills that resume afterward, in order
ROUTED TO: none
```

Completed work goes in PRODUCED. What is blocked, why, and the decision or evidence required go in UNRESOLVED. The skills that resume go in NEXT. The same stop point and the next safe action go into the workflow record as an event entry.

## 7. The final report

The Outcome line comes first in every mode, attended or not (`.claude/rules/operating-standard.md` item 1: lead with the outcome). The UNRESOLVED queue follows it immediately, above the block. Build every field from the Result blocks received, never from memory.

```
Outcome: one sentence, including what still needs the owner.
UNRESOLVED (right after the outcome): blocking U-, D- and C- items with who decides, then accepted risks
RESULT: eng, called by: the owner
STATUS: DONE | DONE WITH CONDITIONS | BLOCKED
TIER: T2 because real users.  GATES: each gate PASS, FAIL, WAIVED (D- id) or N/A, with the revision and independence level, the triggered conditional gates beside the nine
PRODUCED: paths, and the F-, R-, AC-, D-, V-, RF-, MG-, DP-, TS-, FL- ids created or changed
EVIDENCE: each claim with its command or file, its status and the node it came from
SUFFICIENT FOR NEXT: yes or no, with the reason
NEXT: the recommended next step
ROUTED TO: none, or the skill and the item id
```

Add the limitations and follow-up work, the release verdict when the RELEASE gate ran, and the done check with its twelve parts. With TEAM on, add one line: the claims released, the worktrees and branches removed, any unmerged branch kept and named, the footprints checked in code (for example 4 of 4 inside their claims), and the cost against the cap.

## 8. Status, decay and parked-plan reports

Status report. Read-only. Counted from the records it names.

```
project: name, kind, version control | tier: T2 because ...
runs: WF-004 PARKED, next safe action: run eng-verify on F-012
nodes: done n1 n2, pending n3, failed none, stale n4
open decisions: U-011 (blocks n3) | A-003 | C-002
artifacts produced: paths and ids
counted from: INDEX.md, work/runs.jsonl, decisions.md
```

With TEAM on, status also prints the state of every instance (key, skill, claim status, branch) and the claims view, this workflow's and others', with the people's claims marked. `git worktree list` names the worktrees. Counted from work/runs/WF-nnn/ and the claims view (team-mode.md section 12).

Decay report. One row per decay mode in workflows.md section 10.

```
mode | defended by | record present | current | finding and route
```

Parked plan. The plan of section 1, then `PARKED: owner approves the plan` and the next safe action.

## 9. What replaces each silent act

| Silent act | What the orchestrator does instead |
| --- | --- |
| Change scope, alter a requirement | Route to eng-scope change control (workflows.md section 9). Pause dispatches. The owner decides first |
| Override architecture | Route to eng-architect. A departure not on the approved list is a finding |
| Reinterpret a business rule | Record a U- and ask the owner in the question shape of common-contract.md section 7 |
| Remove, skip or weaken a test | Refuse. A justified exception is an owner D- under the TEST gate |
| Ignore a review finding | It closes only by a fix or an owner D- acceptance |
| Declare verification successful | Require the verification report with a status per AC- id, compared by search |
| Overwrite human documentation | Record a C- or a GP-, leave the text, ask which is authoritative |
| Convert an assumption into a decision | Keep it ASSUMED and under UNRESOLVED until the owner's quoted decision |
| Let analytics or a rollout result redefine scope | Deliver it to Scope as evidence. Only change control and the owner change scope |
| Resolve a conflict inside another instance's claim, or hand-merge a lockfile | Stop, resolve nothing, route it. The integrator resolves only mechanical conflicts, and generated files are regenerated once (team-mode.md section 10) |
| Override, reformat or revert a path another party has claimed | Serialize behind the claim, agree a split with the owner, or wait |

## 10. The conflict record

Write it as a C- entry in the decision log.

```
C-NNN | claim A: ... (source, evidence) | claim B: ... (source, evidence)
class: product | architecture | implementation | evidence
settled by an existing D- or the source ranking: yes (which) | no
owner input needed: yes | no | work that does not depend on it: n6, n7
```

Between instances, a finding that bounces twice between the same two claims is a C- for the owner. The conflict classes (claim violation, generated, mechanical, semantic) and who resolves each are in team-mode.md section 10.
