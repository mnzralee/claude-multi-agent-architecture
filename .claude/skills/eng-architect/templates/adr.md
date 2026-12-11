# Decision record template

Use one record per material architecture decision. An architecture decision record is a D- record: there is no ADR- prefix. Append it to the project's DECISION_LOG (default `decisions.md` in the state root). If the project already keeps decision records, keep its series as the external id and mint a D- only where none exists ([epistemic-model.md](../../eng/references/epistemic-model.md) section 10).

Rules:
- One decision per record. A decision that touches several components is still one record. List the components under Consequences.
- Write it as `proposed`. Only the owner makes it DECIDED. You append that status entry after the owner's words, quoted.
- Never edit an entry. Status changes are new entries under the same id. A changed decision is a new D- that supersedes the old one.
- Allocate the id at write time: the highest D- in the log and its archive, plus one. Search by kind and subject first, and report the write as create, update or noop.
- No secret and no personal data in a record. Name where it is.

## The record

```
## D-NNN: <the decision, in one sentence>

status: proposed
INTENDED, INFERRED <the recommendation, one sentence> | source: eng-architect, premises <R- ids, constraint list> | certainty: high, medium or low | may be changed by: the owner | <date>
refs: <R- ids>, <F- ids>, <AC- ids>, <A- ids>, <U- ids>
supersedes: none, or D-NNN

Requirement: <the R- ids and the need, in one or two sentences>
Constraints: <each one, tagged owner, observed or design, with its source>
Options considered:
  1. <option>. Trade-off: <what it gives and what it costs>.
  2. <option>. Trade-off: <what it gives and what it costs>.
Recommendation: <the option>
Reason: <why this one, against the requirement and constraints>
Rejected alternatives: <each option not chosen, its trade-off, and why it lost>
Consequences: <what changes: components, data, contracts, cost, effort, what Develop must do, what it can no longer do>
Assumptions: <A- ids, each with its revisit trigger>
Reversibility: reversible | hard to reverse. How to reverse it, and what that costs.
Future implications: <what it makes easier, what it makes harder, structural deferrals kept or not kept>
Revisit when: <a gate, a date or a measurable condition>. Governs: <the section of ARCHITECTURE or the path@anchor it shapes>
Evidence: <AUDIT_REPORT items, files, commands, documentation for the installed version, spike results, each with its status>
Owner decision needed: yes | no. Why: <which materiality test applies>
Decided by: pending
```

Fill every field. A field with nothing to say reads "none" with the reason. At least two options, unless the constraints leave only one. Then say which constraint rules the others out.

## Reversibility

Reversible means one day or less of rework, no data loss and no external side effect. Hard to reverse means any one of those fails. A hard-to-reverse decision is material. Prefer the reversible option when two are equal, and delay a hard one until it is needed.

## When the owner must decide

A decision is material, and so needs the owner before development, when any of these holds: it changes user-visible behavior or an acceptance criterion; it touches a data model, public contract, permission or security boundary; it is hard to reverse; it carries cost, legal, compliance or money consequences; it contradicts a DECIDED item; it affects more than one component or owner. It also needs the owner when:
- a provider will receive personal, confidential or regulated data;
- a license carries distribution or network-use obligations;
- it changes what the product does, costs or promises (route it to eng-scope);
- it is an irreversible or data-touching step.

A non-material decision proceeds as an ASSUMED item: an A- record that names who accepted it, what depends on it and the revisit trigger.

## Technology or provider decisions: add

```
Criteria: fit to the R- ids | data it receives and where it is processed | exit path | cost model and cap
Dependency: license and obligations, maintenance activity and known advisories: DP-NNN (eng-dependency). Where the DEPENDENCY gate is N/A or Dependency ran lite: recorded here.
Capability claims: <each claim the choice rests on, and how it was verified: installed version, current documentation or spike>
```

A technology D- cannot become DECIDED while a blocking DP- is open. You choose the technology, and eng-dependency accepts the component and version.

## Status entries

Append these. Never edit the record above.

```
D-NNN status: DECIDED | chosen option: <n> | owner's words: "<quote>" | <date> | artifact: architecture.md@<version>
  recommendation followed: yes | no. If no: why the owner chose differently, the risk that follows, revisit when.
D-NNN status: rejected | owner's words: "<quote>" | <date> | reason
D-NNN status: superseded by D-MMM | <date> | reason
```

If the owner rejects every option, mark each rejected and ask which constraint would change the answer.
