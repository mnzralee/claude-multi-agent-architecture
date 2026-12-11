# Interview guide

Load this file when you interview the owner, size the MVP, map dependencies or choose a build strategy. SKILL.md holds the rules. This file holds the question banks and the methods behind them. Statuses, ids and the provenance line are in [epistemic-model.md](../../eng/references/epistemic-model.md). How to word a question to the owner is in the question shape of [common-contract.md](../../eng/references/common-contract.md) section 7.

Sections: Primary questions, Interview behavior, Filing answers: the eight buckets, The feature card: thirteen attributes, Mode A question bank, Delivery need questions, Mode B question bank, Projects that are not products, MVP discipline, Dependency analysis, Build strategies.

## Primary questions

Scope answers these thirteen. The owner answers each one that is a product decision.

1. Who is the product for?
2. What problem are we solving?
3. What user outcome matters?
4. What is the smallest useful Version 1?
5. What must be included now?
6. What is explicitly excluded?
7. What should happen later?
8. Which deferred capabilities are eventually mandatory rather than optional?
9. What depends on what?
10. What is the correct build sequence?
11. What assumptions remain?
12. What acceptance criteria define success?
13. Which product decisions belong to the human owner?

Question 13 has a standing answer. These belong to the owner:
- The MVP boundary and the exclusions.
- Every business rule, and every default that changes a user-visible outcome.
- Each deferral and each rejection.
- Whether existing behavior is accepted as intended.
- The build strategy, and any tier change.
- The acceptance of an UNKNOWN or ASSUMED item.

Any other material decision (common-contract.md, section 11) also belongs to the owner.

## Interview behavior

- Read before you ask. Check each candidate question against the scope artifact, the decision log, the interview ledger and the documents you were given. Never ask what is DECIDED or OBSERVED there.
- Start broad: purpose, users, outcome. Then narrow to journeys, features, rules and edge cases. The last answer picks the next question.
- Ask at most three questions in one turn, ranked by what each one unblocks. Never send a questionnaire. Questions whose answers would not change the output go to the U- list, not to the owner.
- Put each question in the question shape (common-contract.md section 7): plain words, your recommended answer first with the reason, then the honest alternatives. Where the evidence gives no recommendation, say so and offer the options.
- Expose ambiguity. Name the two readings of a statement and ask which one is meant.
- Expose a conflict. Quote both statements with their dates, say why both cannot hold and ask which prevails. Record a C- until the owner answers.
- Challenge each requested feature before you accept it (the necessity check below). Do not accept every request.
- Write each answer to the ledger the moment it is given, before the next question.
- When the owner names a technology, record it as a constraint tagged owner and pass it to eng-architect. Do not debate it here, and do not build a scope decision on it.
- When the owner does not know or declines, record UNKNOWN with the reason. When the owner is absent, queue a U-. Never answer for the owner.
- Stop interviewing when the scope is decision-ready (SKILL.md, DECISION FRAMEWORK).

### Necessity check

Ask yourself these five questions about a requested feature. Then put one question to the owner, with your recommended class.

1. Which user needs it, and what problem does it solve for that user?
2. What happens in Version 1 without it?
3. Is it a step on the primary journey, or required by a constraint or never-event tagged critical?
4. Is there a lighter way to meet the same need?
5. Would adding it later change a persisted schema, a public contract, the tenancy or authorization model, or a module boundary chosen now?

Record the challenge and the owner's answer in the feature record. If the owner keeps a feature in Version 1 against your recommendation, record a D- with the risk and a revisit point.

### The interview ledger

The ledger sits in the scope artifact. One row per answer:

`row | date | question asked, short | the owner's words, verbatim | status | filed under (bucket and id)`

- Status is DECIDED when the owner's words settle the point. It is UNKNOWN when the owner declines or defers. ASSUMED is never a ledger status, because an assumption is your item and not the owner's answer.
- A fact you infer is not a ledger row. It is an INFERRED item in the artifact with its premises.
- On resume, read the ledger and list the answered, open and UNKNOWN areas. Ask only what the ledger does not hold.
- If the ledger passes 400 lines, move it to its own file beside the artifact and cite it.

## Filing answers: the eight buckets

File every answer under one bucket, with an evidence tag.

| Bucket | Holds | Lands in (scope artifact) | Tag |
| --- | --- | --- | --- |
| Business or product decisions | Choices the owner made about the product | D- entries, sections 5 to 8 | DECIDED |
| Functional requirements | What the product does | R- kind functional, section 10 | DECIDED, ASSUMED or UNKNOWN |
| Non-functional requirements | The required level of security, performance, accessibility, reliability, observability need, availability and recovery, privacy and retention, license policy, analytics consent | R- kind NFR, section 11 | as above |
| Constraints | Law, security, financial, operational, professional limits, and technology the owner named | R- kind constraint, section 12b | as above, with a source tag |
| Assumptions | Accepted so work can proceed | A- entries, section 19 | ASSUMED |
| Dependencies | What must exist before what | Sections 15 to 18 | as above |
| Unresolved decisions | Choices nobody has made | U- entries, sections 21 and 22 | UNKNOWN |
| Future requirements | Deferred capabilities | Sections 8 and 9, ROADMAP | class and deferral type |

## The feature card: thirteen attributes

For each proposed feature, determine these. Tag each one DECIDED, ASSUMED or UNKNOWN in the F- record ([templates/feature-record.md](../templates/feature-record.md)).

| Attribute | Ask | Record as |
| --- | --- | --- |
| User | Which user type needs it? | A user type from section 2 |
| Problem | What problem does it solve for that user? | One sentence |
| Value | What does the user or the owner gain? | One sentence, measurable where possible |
| Trigger | What starts it? | An event or an action |
| Workflow | What steps does the user take? | Journey step labels |
| Expected result | What does the user see or hold at the end? | An observable outcome |
| Dependencies | What must exist first, and what waits on it? | The twelve dimensions (Dependency analysis), and the domains-touched line |
| Business rules | Which rules govern it? | R- ids of kind business rule |
| Acceptance criteria | How would we know it works? | AC- ids |
| MVP status | Which of the six classes? | The class, with the reason |
| Future status | If deferred: which deferral type, and what revisit trigger? | Type, trigger, structural flag |
| Risk | What could go wrong, and how badly? | A row in section 20, and the critical tag |
| Uncertainty | What do we not know? | U- ids |

## Mode A question bank

Use for a new project. Ask only what the artifacts do not already answer, three at a time, in the order the answers make them matter. The bucket for each answer is in brackets.

Purpose and people
1. What problem are we solving? (decisions)
2. Who is the product for? (decisions)
3. Who are the users? (decisions)
4. Who are the different user types or personas? (decisions)
5. What problem does each user need solved? (functional)
6. What is the desired outcome? (decisions)

Success and Version 1
7. What does success mean? (decisions)
8. What is the smallest useful version? (decisions)
9. What belongs in Version 1 or the MVP? (decisions)
10. What is explicitly OUT of the MVP? (decisions)
11. What features are deferred? (future)
12. Which deferred features are eventually required? (future)
13. Which deferred features are merely possible? (future)

Dependencies and journeys
14. What are the dependencies between requirements? (dependencies)
15. What must exist before another feature can exist? (dependencies)
16. Which workflows are primary? (functional)
17. What is the critical user journey? (functional)
18. What is the minimum end-to-end slice? (decisions)

Assumptions, rules and constraints
19. What assumptions are being made? (assumptions)
20. Which assumptions require confirmation? (assumptions)
21. What business rules exist? (functional, as R- kind business rule)
22. What constraints exist? (constraints)
23. What regulatory, security, financial, operational or domain constraints exist? (constraints)

Failure and unknowns
24. What must never happen? (constraints, as never-events)
25. What happens when things fail? (non-functional, as failure expectations)
26. What edge cases are important? (functional)
27. What does the owner believe the system should do? (functional)
28. What decisions have not yet been made? (unresolved)

Keep the separation strict. A product decision, a functional requirement, a non-functional requirement, a constraint, an assumption, a dependency, an unresolved decision and a future requirement are eight different things. Do not merge them into one list.

Flag the triggers that usually carry an obligation: personal data, payments, health, children, accessibility, cross-border transfer, copyleft licenses and confidential material. Record each obligation UNKNOWN until the owner names the requirement and its source. Never assert compliance, and never interpret the law for the owner.

## Delivery need questions

Ask these only when a feature touches the domain (the domains-touched line, [delivery-and-feedback.md](delivery-and-feedback.md)), only when the answer would change the output, and inside the limit of three questions a turn. Each one asks for a need in the owner's words. None asks how to build it. The bucket for each answer is in brackets.

Availability and recovery (delivery)
1. How long can this be down before it hurts, and who is hurt? (non-functional, as availability)
2. How much recent data may be lost if it fails, and how long may recovery take? (non-functional, as RPO and RTO)

Data (data)
3. How long must this data be kept, when must it be deleted, and who may see it? (non-functional, as retention; constraints)
4. Which fields are personal or confidential? (constraints, UNKNOWN until the owner names the obligation)
5. How much loss or corruption of this data is tolerable? (non-functional, as data integrity)

Components (dependency)
6. Are there licenses we may not use, or technologies we must or must not use? (constraints, as license policy)

Critical paths (observability)
7. Which journeys would hurt most if they failed without anyone noticing? (functional, as the critical tag)
8. What service level does the owner expect for each, and what should users see when it fails? (non-functional, as the level the owner sets)

Release and measurement (rollout)
9. Should this reach everyone at once, or a smaller group first? Which group? (decisions; a constraint if staged)
10. What would tell you it is working, and what would make you stop? (decisions, as the owner's measures)
11. May we measure use of this feature, and under what consent? (constraints, as analytics consent)

Record each answer in the ledger in the owner's words. An answer of "I do not know" is UNKNOWN with a U-. Never supply a number, a segment or a threshold for the owner. Where the owner has stated a release constraint, it becomes an R- of kind constraint (SKILL.md, DECISION FRAMEWORK). Where it has not, eng-feedback asks.

## Mode B question bank

Use for an existing project. Answer from the AUDIT_REPORT and the documents first, then ask the owner only what remains. Audit records facts and never decides intent. Intent comes from the owner and from approved artifacts. The last column says where to look first.

| # | Question | Answer first from |
| --- | --- | --- |
| 1 | What was originally intended? | Documents, tickets, earlier scope, then the owner |
| 2 | What features are actually implemented? | AUDIT_REPORT |
| 3 | What features are partially implemented? | AUDIT_REPORT |
| 4 | What features are missing? | AUDIT_REPORT against the intended list |
| 5 | What features exist but differ from intended behavior? | AUDIT_REPORT against documents, then the owner |
| 6 | What features were added that were never originally scoped? | AUDIT_REPORT against the intended list |
| 7 | What requirements have changed? | The owner |
| 8 | What requirements have become obsolete? | The owner |
| 9 | What technical limitations affect future scope? | AUDIT_REPORT, technical constraints |
| 10 | What existing functionality can be reused? | AUDIT_REPORT, reuse candidates |
| 11 | What existing functionality should be modified? | The owner, after the audit |
| 12 | What should not be touched? | The owner, and the fragile areas in AUDIT_REPORT |
| 13 | What unfinished work exists? | AUDIT_REPORT, DECISION_LOG |
| 14 | What technical debt affects future work? | U- items tagged debt, AUDIT_REPORT |
| 15 | What dependencies already exist? | AUDIT_REPORT, DEPENDENCY_GRAPH |
| 16 | What future requirements depend on incomplete work? | Your own graph: edges from Deferred or Required after MVP items to NOT BUILT or PARTIAL ones |
| 17 | What assumptions are embedded in the existing implementation? | AUDIT_REPORT infers them, the owner confirms |
| 18 | Where does the code contradict the documented requirements? | AUDIT_REPORT against documents |
| 19 | Where does documentation contradict the code? | AUDIT_REPORT against documents |
| 20 | Which decisions are known? | DECISION_LOG, approved artifacts |
| 21 | Which decisions appear to have been made implicitly by the implementation? | AUDIT_REPORT, undocumented behavior |
| 22 | Which decisions need to be explicitly re-confirmed by the owner? | Every implicit decision that is material |

How intent is established when nothing written exists. Ask the owner what the behavior is meant to be. Until the owner answers, the intent is NOT YET DECIDED, and the behavior is BUILT BUT UNDOCUMENTED. The owner may accept what the code does as the intended behavior. Then record a D- that names the behavior and its anchor. The behavior is INTENDED and DECIDED at that anchor, and any later divergence is a new GP-.

The four states, and how the categories fold into them:

| State | Holds | Comes from |
| --- | --- | --- |
| INTENDED | What the product is supposed to do | Owner statements, approved artifacts, adopted documents |
| AS-BUILT | What the code and running system do | AUDIT_REPORT, with its anchor |
| REMAINING | Intended and not yet built: NOT BUILT items and the unbuilt part of PARTIAL ones | Your comparison |
| FUTURE | Deliberately deferred capabilities, also called the possible future state | Deferred items with their deferral type |

Distinguish these seven categories in every existing-project scope: intended functionality, implemented functionality, partial functionality, missing functionality, undocumented behavior, future possibilities and technical constraints. The realization class of each intended item is in SKILL.md, DECISION FRAMEWORK.

## Projects that are not products

In an empty or unclassified folder, first confirm the kind and the deliverable with the owner and record them. If the kind is not a product (research, a manuscript, a curriculum, a content program), interview with the mapped terms in [project-kinds.md](../../eng/references/project-kinds.md), section 4: audience, boundary, sources, acceptance checks. Do not restate the mapped terms. Run the product interview only for a product.

## MVP discipline

Actively prevent uncontrolled MVP expansion. Every feature takes exactly one class.

| Class | Test | Feature state it gives |
| --- | --- | --- |
| MVP or Version 1 | On the primary journey, or required by a constraint or never-event tagged critical | Scoped, then Approved |
| Required after MVP | Will be built, but not in Version 1 (the eventual must-have) | Deferred |
| Important future capability | Strategic and likely, not committed (the "later" item) | Deferred |
| Optional or speculative | May never be built (the "optional" item) | Deferred |
| Explicitly rejected | The owner decided against it | Rejected |
| Unknown or requires decision | You cannot class it without an owner decision | Needs Decision, with a U- |

Rejection needs the owner's words, the date and the reason in a D- record. A rejected feature is reopened only by a change-control D- record.

### The MVP test

The MVP is the smallest set of features that lets the primary user complete one named primary journey end to end with the desired outcome, plus whatever a critical constraint or never-event requires. Every MVP feature traces to a journey step or to such a constraint. Anything else is Required after MVP or lower. Record the thin slice you chose and why.

### Deferral types

Every deferred feature, in any of the three deferred classes, carries one type and a revisit trigger.

- Temporarily deferred. Nothing built now depends on it. Say only "do not build this yet".
- Architecturally important future requirement. Adding it later would change a persisted schema, a public contract, the tenancy or authorization model, or a module boundary chosen now. Say "do not build this, and do not preclude it".

A structural deferral must influence current planning without being implemented now. List every one in the handoff to eng-architect as "do not build, do not preclude". eng-architect records in a D- how each is preserved, or that it is not.

Two different instructions, kept apart:

| Instruction | Means | Example of the effect |
| --- | --- | --- |
| Do not build this yet | It is out of Version 1. Nothing is built for it. | A reporting screen is left out and no reporting tables exist |
| Build the current system so this becomes possible | It is out of Version 1, but today's structure must not block it | Records carry an owner id from the first day, so a per-team view can be added later without migrating data |

### Guarding the boundary after approval

After approval, any addition is a change and goes through change control. When the owner adds a feature to Version 1, state what it costs: which journey step it serves and what it delays. Recommend. If the owner insists, record a D- with the risk. Never absorb an addition silently.

## Dependency analysis

Build a detailed dependency model, not a flat list. For every MVP feature, every structural deferral, every critical feature and every feature with a blocking edge, record all twelve dimensions. For other features record the ones that apply.

| # | Dimension | Record |
| --- | --- | --- |
| 1 | Prerequisite features | F- ids that must exist first |
| 2 | Prerequisite decisions | D- or U- ids. An edge to an open U- reads "blocked by decision" |
| 3 | Prerequisite data | Data that must exist, its source and its owner |
| 4 | Prerequisite workflows | Workflows that must run or exist first |
| 5 | Prerequisite permissions | Roles, consents and access that must exist |
| 6 | Prerequisite integrations | External systems that must be reachable |
| 7 | Prerequisite infrastructure | Environments, accounts and services needed, stated as a need and never as a design |
| 8 | Downstream features | F- ids that depend on this one |
| 9 | Blocking dependencies | Edges without which it cannot ship |
| 10 | Soft dependencies | Edges that improve it and do not stop it |
| 11 | Circular dependencies | Cycles found, or "none found in N nodes" |
| 12 | Cross-domain dependencies | Edges that cross an ownership, team, organization or regulatory boundary |

Where the dimensions land in the scope artifact: dimensions 1, 4, 8, 9, 10, 11 and 12 in section 15; dimension 2 in section 16; dimension 3 in section 17; dimensions 5, 6 and 7 in section 18.

### The ordered graph

1. Nodes are F- ids, plus decision nodes (D- or U-) and external nodes. Every edge is typed blocking or soft.
2. Write one line per node: `F-004 needs F-001 (blocking), U-007 (blocking, open), F-002 (soft)`.
3. Order the nodes. Place every node whose blocking prerequisites are all placed. Repeat. The layers are the build order. Break ties by the strategy the owner chose.
4. Run the cycle check. A node that never gets placed sits in a cycle. Report each cycle to the owner as a conflict (C-), with the options to break it: split a feature, invert an edge, or merge two features.
5. Report each cross-domain edge to the owner.
6. State the count: "N nodes, M placed in K layers, C cycles". A graph with unplaced nodes is not finished.
7. Save it as DEPENDENCY_GRAPH, in the features file under its own heading.

## Build strategies

Recommend a strategy, with a reason specific to this project. None is correct for every project.

| Strategy | Fits when | Watch for |
| --- | --- | --- |
| Thin vertical slice through the whole stack | The feasibility of the end-to-end path is in doubt, or an early proof is worth more than breadth | A slice so thin it proves nothing about the hard part |
| Smallest usable MVP (the smallest usable version) | One user, one clear value, tight time or budget | Cutting a step the primary journey needs |
| Full journey first (one complete user journey at a time) | Partial journeys have no value, so one complete journey is the unit | A long time before anything is usable |
| Domain-by-domain | Clear domain boundaries with low coupling, or separate owners | Late discovery that domains interact |
| Risk-first | Feasibility or a critical constraint is uncertain: a never-event, a regulatory duty, an unproven method | Postponing visible value |
| Integration-first | Many external systems, or contracts still unknown | Building against a contract that then changes |
| Another suited to the product | For example replacing an existing system a part at a time, data first for a pipeline, or editorial order for a document set | Name it, and say why the others do not fit |

State the recommendation as: "Recommended: X, because (a reason drawn from this project's risks, dependencies and uncertainty). Runner-up: Y, better if (a named condition). The owner chooses." The owner chooses significant product direction.

Turn the chosen strategy into an ordered list of slices for the orchestrator's project loop. Each slice carries its F-, R- and AC- ids, its prerequisites, its risk and the strategy. Only the owner reorders or drops slices.
