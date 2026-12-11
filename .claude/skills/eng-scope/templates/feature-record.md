# Feature record

Use this form for each F- record in FEATURE_INVENTORY (default file `features.md` in the state root). You write the INTENDED facet. eng-audit writes the AS-BUILT facet of the same F- id. The file opens with `schema: 1`, `version: N` and a status line. The DEPENDENCY_GRAPH sits in the same file under its own heading.

## The record

```
F-004 | name: Refund request | state: Scoped | hold: none
class: MVP or Version 1 | critical: yes | journey step: J1.3
source: the owner, ledger row 12, 2026-09-21
realization class (Mode B only): NOT BUILT | gap: GP-007

1 user: retail customer | DECIDED
2 problem: a customer who returns goods has no way to get money back | DECIDED
3 value: fewer support emails; the owner names this as the reason | DECIDED
4 trigger: the customer opens an order delivered within the refund period | DECIDED
5 workflow: J1.3 request refund, J1.4 see decision | ASSUMED (U-009 open on approval steps)
6 expected result: the customer sees "refund accepted" or "refund refused" with a reason | DECIDED
7 dependencies: needs F-001 (blocking), U-007 (blocking, open), F-002 (soft)
  domains touched: data: none, searched 14 of 14 requirements | delivery: UNKNOWN (eng-devsecops) | dependency: none, searched 14 of 14 | observability: R-015 tagged critical | rollout: none, searched 14 of 14
8 business rules: R-012 | DECIDED
9 acceptance criteria: AC-021, AC-022
10 MVP status: MVP or Version 1, because it is step J1.3 of the primary journey | DECIDED
11 future status: not deferred
12 risk: a wrong refusal costs goodwill; a wrong acceptance costs money (critical) | ASSUMED
13 uncertainty: U-007 who approves refunds above the limit; U-009 approval steps

challenge: necessity check run 2026-09-21. Owner kept it in Version 1. Recommendation was Required after MVP. D-015 records the risk.
refs: R-012, AC-021, AC-022, U-007, U-009, GP-007
```

Every attribute carries DECIDED, ASSUMED or UNKNOWN. An attribute with no answer is UNKNOWN with a U- that says what would establish it. The thirteen attributes and the question behind each are in the interview guide, The feature card.

## What a feature is

A feature is a user-observable capability with a testable criterion that fits one change set. A part of a screen or a single control is part of a feature. A subsystem is split into features. Every feature has at least one AC- before it is Scoped.

## The dependency line

Attribute 7 records the twelve dimensions in the interview guide, Dependency analysis. Write the ones that apply, each edge typed blocking or soft. An edge to an open decision reads "blocked by decision" and names the U- or D-. Write "none" only after you searched.

## The domains-touched line

Attribute 7 also carries one `domains touched:` line, and the thirteen attributes stay thirteen. It names which of data, delivery, dependency, observability and rollout the feature touches. Each domain is touched (with the R-, AC- or F- id, or the audit path, and the denominator searched), none (with the search and its denominator) or UNKNOWN naming the owning skill (eng-data, eng-devsecops, eng-dependency, eng-telemetry, eng-feedback). UNKNOWN is never read as none. The orchestrator reads the line as one source of conditional-gate triggers and confirms each from the footprint. Form and rules: [../references/delivery-and-feedback.md](../references/delivery-and-feedback.md).

Release intent (a staged release, a segment, a success or abort measure) is not an attribute. It is an R- of kind constraint with source tag owner, listed in `refs:`. The owner's words value it, and Scope never invents it ([requirements.md](requirements.md), Rules).

## Deferred features

A feature in class Required after MVP, Important future capability or Optional or speculative adds these lines to attribute 11:

```
deferral type: temporarily deferred | architecturally important future requirement
revisit trigger: WHAT EVENT OR DATE brings it back
structural: yes or no. Yes when adding it later would change a persisted schema, a public contract, the tenancy or authorization model, or a module boundary chosen now
a later addition would change: WHAT (required when structural is yes)
instruction to eng-architect: do not build, do not preclude (structural), or do not build yet (not structural)
```

The feature state is Deferred, and the D- record of the owner's decision carries the type and the revisit trigger.

## Rejected and undecided features

- Explicitly rejected: state Rejected. The D- record holds the owner's words, the date and the reason. It is checked before any new change opens, so a rejected idea is not rebuilt because nobody remembers.
- Unknown or requires decision: state Needs Decision. The U- holds the question and your recommendation.

## Feature state

Move a feature only into a state you own, and only with the evidence the state needs (state-model.md, Feature states):

| State | Evidence you need |
| --- | --- |
| Proposed | A source and an F- id |
| Scoped | User, problem, value, MVP class, dependencies, at least one AC- with its status, and no blocking U- on it |
| Approved | A D- record with the owner's words, the date, the scope version and the F- and AC- ids covered |
| Deferred | A D- record with the deferral type and a revisit trigger |
| Rejected | A D- record with the owner's words, the date and the reason |
| Needs Decision | The question and your recommendation, as a U- |

Append one line to IMPLEMENTATION_STATUS for each move: `F-012 | stage Scoped | no flags | hold none | skill:eng-scope | 2026-09-21T10:00Z`. A revised scope version voids an Approved entry until the owner re-confirms it.

## On an existing project

- The record carries exactly one realization class, kept beside the item and repeated in the gap section of the scope file.
- A feature found built enters at Implemented at most, and it reaches Verified only through verification evidence. A feature that is intended and not built enters at Proposed or Scoped, as the owner decides.
- The AS-BUILT facet is eng-audit's. Cite it. Do not copy it into your facet.
