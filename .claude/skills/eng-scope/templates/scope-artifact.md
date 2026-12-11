# Scope artifact template

Copy everything below the rule to the scope file the project's artifact map names (default: `scope.md` in the state root). Delete this preface from the copy.

Rules for filling it:

- Every section is present, UNKNOWN, or not applicable with a reason. Never delete a heading to hide a gap.
- Requirements, non-functional requirements, business rules, constraints, never-events and failure expectations are R- records with a kind ([requirements.md](requirements.md)). Sections 10 to 12c list them by id. In a small project the records may live in this file.
- Each feature is an F- record ([feature-record.md](feature-record.md)). Section 14 lists them. Section 23 lists AC- ids.
- Give every important statement its provenance line (epistemic-model.md, section 6): status, source, certainty, who may change it, date.
- Never write a value you were not given. A missing value is a U-. Never write a technology as a scope decision. Technology the owner named is a constraint tagged owner.
- Journeys and risks carry labels local to this file (J1, J1.2, risk 1). A risk that needs a decision becomes a U- or an A-.
- The file is LIVING. Bump `version` on any material change. Approval by the owner is a D- record and is void for a revised version until re-confirmed.
- Small projects may keep REQUIREMENTS, FEATURE_INVENTORY and DEPENDENCY_GRAPH as sections of this file.
- Sections 25 and 26 are for an existing project (Mode B). In Mode A, section 25 says nothing is built and section 26 is not applicable.

Sections required at each tier:

| Tier | Sections |
| --- | --- |
| T0 | A one-line note in the project's notes file: purpose, the MVP, what is out, the first acceptance check |
| T1 | One file with sections 1, 2, 6, 7, 14, 19, 21, 22, 23, 27, and 25 and 26 in Mode B. Add any other section that applies |
| T2 | Every section |
| T3 | Every section. Sections 12a, 12b and 12c may not be UNKNOWN when the SCOPE gate is asked for, unless the owner records a D- waiver |

---

schema: 1
version: 1
status: draft
project: NAME
kind: PROJECT KIND AND SHAPE, from the profile
tier: T0 TO T3, because REASON
mode: A new project, or B existing project | evidence: WHAT YOU SEARCHED OR READ, WITH THE DENOMINATOR
run: attended, or unattended
based-on: AUDIT_REPORT PATH AND ANCHOR, or none

# Scope: NAME

The status line takes these values: `draft` while you work, `proposed` when you ask the owner to approve, `approved D-NNN DATE` after the owner approves, `superseded by NAME` when replaced.

## Interview ledger

One row per answer, written the moment it is given. Status is DECIDED or UNKNOWN. See the interview guide, The interview ledger.

| Row | Date | Question, short | The owner's words, verbatim | Status | Filed under |
| --- | --- | --- | --- | --- | --- |
| 1 | DATE | QUESTION | WORDS | DECIDED | BUCKET, ID |

## 1. Project purpose

STATEMENT of why the product exists, in one or two sentences, with its provenance line.

## 2. Target users

For each user type or persona: name, who they are, the problem they need solved, how they reach the product. Add stakeholders who do not use it but decide or are affected. Tag each: DECIDED, ASSUMED or UNKNOWN.

## 3. User problems

One row per problem: user type, the problem, how they cope today, evidence and its status.

## 4. Desired outcomes

What success means, per user type and for the owner. Measurable where the owner can measure it. A success measure the owner has not given is UNKNOWN. eng-feedback reads these measures as the owner's and adds none as a requirement.

## 5. Product boundaries

What the product is, what sits at its edge (integrations, handoffs), and what is outside it.

## 6. MVP definition

- Primary journey: the one named journey the MVP completes end to end (label from section 13).
- Thin slice chosen and why.
- MVP features: F- ids, each with the journey step or the critical constraint or never-event that puts it here.
- The MVP test result: any feature with no such trace is moved out.

## 7. Explicitly out-of-scope items

One row per item: what, and the reason it is out. An item the owner rejected cites its D- record.

## 8. Post-MVP requirements

Features in class Required after MVP. One row each: F- id, why it is required, revisit trigger, deferral type.

## 9. Future possibilities

Features in class Important future capability or Optional or speculative. One row each: F- id, class, deferral type, revisit trigger.

Structural deferrals ("do not build, do not preclude"): list them here again as a block for eng-architect. For each, name what a later addition would change (schema, contract, tenancy or authorization model, module boundary).

## 10. Functional requirements

R- ids of kind functional, each with its statement, source tag, status and the F- it serves.

## 11. Non-functional requirements

R- ids of kind NFR. One row each: class (security, performance, accessibility, reliability, observability need, data integrity, availability and recovery with RTO and RPO, privacy and retention, license policy, analytics consent, other), the required level the owner approved, the measurement method, and who proves it. A target with no measurement method is UNKNOWN. A level the owner never gave is UNKNOWN with a U-.

Who proves each class:
- Security and data integrity: tests by eng-test, with eng-review checking design and diff.
- Performance: measured by eng-verify in a comparable environment, with regression tests from eng-test.
- Accessibility: specified by eng-uiux, checked automatically by eng-test and by hand by eng-verify.
- Every other class: the prover in section 3 of the eng-architect decision-checklists, which names availability and recovery, privacy and retention, and observability. Recovery rehearsal is added by eng-devsecops, license policy by eng-dependency and analytics consent by eng-feedback. The owner may change any default. See [requirements.md](requirements.md).

eng-architect turns each level into a technical target and returns any it cannot meet.

## 12. Business rules

R- ids of kind business rule. One row each: the rule, its source tag (owner, document, observed, design), status and the F- it governs. A rule with no legitimate source is not written: it is a U-. Code or a test that cites a rule must resolve to one of these with source DECIDED.

## 12a. Never-events

What must never happen. Each is written so a test could detect it. R- ids of kind never-event, with the critical tag.

## 12b. Constraints

Law, security, financial, operational and professional limits, and technology the owner named. R- ids of kind constraint. One row each: the constraint, its source and its status. Flag the triggers: personal data, payments, health, children, accessibility, cross-border transfer, copyleft, confidential material. Each obligation is UNKNOWN until the owner names the requirement and its source. A release constraint the owner states (a staged release, a segment, a success or abort measure) is an R- of kind constraint here, valued only from the owner's words. Never write one the owner did not state.

## 12c. Failure expectations

What the product does when things fail: a dependency is down, input is wrong, a limit is hit. R- ids of kind failure expectation.

## 13. User journeys

One block per journey. Label J1, J2. Steps numbered J1.1, J1.2. Mark the primary journey. Tag each journey and each step critical or not (risk-and-gates.md, Critical). The OBSERVABILITY gate reads the tag. With none tagged on a project that runs a process, ask the owner once whether one should be. Include the trigger, the steps, the expected result and the important edge cases.

## 14. Feature inventory

One row per F- id: name, MVP class, feature state, critical tag, journey step, realization class (Mode B only), domains touched (data, delivery, dependency, observability, rollout), open U- ids. The records are in [feature-record.md](feature-record.md) form. Count: "N features, M classed, K unclassed".

## 15. Feature dependencies

The ordered DEPENDENCY_GRAPH: one line per node with typed edges, the layers as the build order, the cycle check and the count. Dimensions 1, 4, 8, 9, 10, 11, 12.

## 16. Decision dependencies

Dimension 2. Each edge from a feature to an open D- or U-. Mark "blocked by decision".

## 17. Data dependencies

Dimension 3. The data that must exist first, with source and owner.

## 18. External dependencies

Dimensions 5, 6 and 7. Permissions, integrations and infrastructure needs, stated as needs and never as a design.

## 19. Assumptions

A- ids. Each names who accepted it, what depends on it and the revisit trigger, a gate or a date. A material item is ASSUMED only with the owner's authorization.

## 20. Risks

One row per risk: what could go wrong, likelihood, impact, the F- or R- it touches, critical tag, and the response (accept, reduce, decide). A risk that needs a decision becomes a U-.

## 21. Unknowns

U- ids. Each names what would establish it, who could, and which invocations it blocks. Blocking items first.

## 22. Open decisions

The decisions the owner still owes, blocking first. Each is one question in the question shape (common-contract.md section 7): the plain question, your recommendation with reasons, the alternatives, what changes with each. At most three are put to the owner at once.

## 23. Acceptance criteria

AC- ids by feature, with the check type and status. The records are in [requirements.md](requirements.md) form. Count: "N criteria, M valid, K UNKNOWN".

## 24. Recommended build strategy

The strategy, the reason specific to this project, the runner-up and the condition that would favor it. Then the ordered slices: F-, R- and AC- ids, prerequisites, risk, and every item shared with another slice (a rule, a screen, a table, a flag, a data class). A feature belongs to one slice. When TEAM is on the orchestrator partitions by these slices. The owner chooses. Only the owner reorders or drops slices.

## 25. Current project status

Mode B: counts by feature state and by realization class, computed from the records, each with its denominator. Mode A: "Nothing is built. Mode A, evidence: SEARCH."

## 26. Intended versus as-built gap

Mode B only. Mode A: not applicable, no implementation exists.

### INTENDED

What the product is meant to do, with the source of each statement.

### AS-BUILT

What the code and running system do, cited from the AUDIT_REPORT with its anchor and its coverage statement (what was not inspected).

### REMAINING

Intended and not yet built: the NOT BUILT items and the unbuilt part of PARTIAL ones.

### FUTURE

Deliberately deferred capabilities, with deferral type.

### Realization class per intended item

Exactly one class per item, with the evidence status and the evidence.

| Item | Class | Evidence | GP- |
| --- | --- | --- | --- |
| F-ID | COMPLETE, PARTIAL, NOT BUILT, BUILT INCORRECTLY, BUILT DIFFERENTLY BUT ACCEPTABLY, BUILT BUT UNDOCUMENTED or NOT YET DECIDED | SOURCE AND STATUS | GP-ID |

Each GP- cites both sides. Do not pick a side: the owner decides which prevails, and that is a D-. An accepted or undecided item needs an owner D- or a U-.

### Transition, part 1: what the project claims to be

From documents, requirements, tickets, specifications and owner statements. Each is INTENDED or DOCUMENTED with its source. A claim is not proof of implementation.

### Transition, part 2: what it actually is

A pointer to the AUDIT_REPORT, and the list of what it did not inspect.

### Transition, part 3: what is completed

Items class COMPLETE, each with the observation that shows it works.

### Transition, part 4: what is partially complete

Items class PARTIAL: what exists and what is missing.

### Transition, part 5: what is missing

Items class NOT BUILT, each with the search and its denominator.

### Transition, part 6: what is contradictory

Items class BUILT INCORRECTLY or BUILT DIFFERENTLY BUT ACCEPTABLY: GP- ids, both sides, and a C- where sources disagree.

### Transition, part 7: what is undocumented

Items class BUILT BUT UNDOCUMENTED. One U- for each decision the code embeds, until the owner confirms it.

### Transition, part 8: what should happen next

The owner's current goals set against the discovered state. Items class NOT YET DECIDED are listed here as U-.

## 27. Recommended next engineering action

One action, the skill that does it, and why. For example: "eng-architect, because the SCOPE gate passed at T2 and two structural deferrals need a design." Say which decisions the owner must make first.
