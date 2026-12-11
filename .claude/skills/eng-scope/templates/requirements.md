# Requirement and acceptance criterion records

Use these forms for the R- and AC- records in REQUIREMENTS (default file `requirements.md` in the state root). In a small project they live as sections of the scope file. The file opens with `schema: 1`, `version: N` and a status line, as every skill-written artifact does. Ids are stable and never reused: take the highest id of the prefix in the artifacts and ledger, retired ids included, and add one. A project's own ids stay as external ids.

## Requirement record (R-)

```
R-012 | kind: business rule | critical: yes | source tag: owner | status: DECIDED
Refunds close 30 days after delivery.
INTENDED, DECIDED Refunds close 30 days after delivery. | source: D-012, the owner, ledger row 9 | certainty: high | may be changed by: the owner | 2026-09-21
refs: F-004, AC-021
```

Fields:

| Field | Values and rule |
| --- | --- |
| kind | functional, NFR, business rule, constraint, never-event, failure expectation |
| critical | yes or no. Tag yes when a failure or contradiction would lose money, data, safety, security or legal standing, or block the primary journey (risk-and-gates.md, Critical) |
| source tag | owner, document, observed or design. Where the source is a document or an observation, name it |
| status | DECIDED, ASSUMED or UNKNOWN. DECIDED cites the owner's words and a D- or an approved artifact. ASSUMED names who accepted it, what depends on it and a revisit trigger |
| statement | One sentence. It says WHAT, never HOW |
| provenance line | The line from epistemic-model.md, section 6 |
| refs | The F-, AC-, D- and U- ids it links to, on one line |

Rules:

- A business rule needs a legitimate source: the owner, approved scope, a documented rule, a contract, a regulation, or behavior the owner accepted as intended. With none, do not write the rule. Record a U- that names the missing value, with your recommendation, and put the question to the owner.
- An invisible business default (a default that changes a user-visible outcome or limit) is a business decision. It needs a source or a question. A technical default belongs to eng-architect and eng-develop.
- Code or a test that cites a rule must resolve to an R- of kind business rule whose source is DECIDED. Otherwise eng-develop stops.
- A never-event is written so a test could detect it: "A customer is never charged twice for one order", not "the system is safe".
- A constraint that names a technology carries source tag owner and is passed to eng-architect. It is not a scope decision.
- Release intent is a constraint too. When the owner states a release constraint (a staged release, a target segment, a success measure, an abort measure), record an R- of kind constraint, source tag owner, refs the F-, valued only from the owner's words. When the owner has not stated it, write nothing: eng-feedback asks the owner and records the answer in the FL- record with a D-. Never invent a segment or a threshold. The feature record gets no attribute for it.

## Non-functional requirement (R- of kind NFR)

Add these fields to the record above:

| Field | Rule |
| --- | --- |
| class | security, performance, accessibility, reliability, observability need (the Critical tags and the service levels the owner sets), data integrity, availability and recovery (RTO, RPO), privacy and retention, license policy, analytics consent, or another named class |
| required level | The level the owner approved, with a number and a unit where one applies |
| measurement method | How the level is measured, and in which environment class. A target with no measurement method is UNKNOWN |
| proved by | security and data integrity: eng-test, with eng-review checking design and diff. Performance: eng-verify in a comparable environment, with regression tests from eng-test. Accessibility: specified by eng-uiux, checked automatically by eng-test and by hand by eng-verify. Every other class: the prover named in [eng-architect decision-checklists](../../eng-architect/references/decision-checklists.md), section 3, which already covers availability and recovery, privacy and retention, and observability. The owner may change any default. The delivery skills add three: recovery rehearsal by eng-devsecops, license policy by eng-dependency, analytics consent by eng-feedback |

Scope writes the owner-approved required level. eng-architect derives the technical target and returns any target it cannot meet to Scope. A value the owner never gave, an RTO, an RPO, a retention period, a license rule or a consent rule, is UNKNOWN with a U-. The delivery skills read these levels through the edges From Scope in the matrix ([../references/delivery-and-feedback.md](../references/delivery-and-feedback.md), What you hand to the delivery skills).

## Acceptance criterion record (AC-)

```
AC-021 | req: R-012 | check: automated | risk: high | critical: yes | status: DECIDED (D-014)
Given an order delivered 31 days ago, when the customer asks for a refund, then the request is refused with the message "refund period closed".
refs: F-004, R-012
```

Fields:

| Field | Values and rule |
| --- | --- |
| req | The R- id it proves. Every AC- names one |
| statement | One observable statement: Given, When, Then, or a single sentence with a checkable outcome |
| check | automated, real-system, inspection, or not-testable with the reason written out |
| risk | high, medium or low: what a wrong pass would cost |
| critical | yes or no, as for a requirement |
| status | DECIDED (D- id), ASSUMED, UNKNOWN, or superseded by an AC- id |

An AC- with no observable pass or fail condition is invalid. Do not hand it on. Write it as UNKNOWN and raise an open question for the owner. Words such as "fast", "easy", "secure" and "user friendly" with no number or observable outcome make an AC- invalid.

Who may change an AC-:

- You are the only writer of AC- ids and their status. Other skills propose through a handoff to you: eng-uiux for behavioral and accessibility criteria, eng-test for testability edits, eng-verify for ambiguity, eng-debug for defect-derived criteria. The delivery skills propose too: eng-data a migration window or an integrity rule, eng-devsecops a rollback rehearsal or a reproducibility rule, eng-dependency a license rule, eng-telemetry a service level or an alert response time, eng-feedback flag OFF behavior or a rollout abort criterion. None of them writes an AC-.
- Classify each proposal as a clarification, a correction or additive scope. Get the owner's approval whenever it is more than a clarification.
- An approved delivery proposal becomes an AC-, or an R- of kind NFR, that the VERIFICATION gate's V- scenarios cite. A check with no approved target is UNKNOWN, with a U-.
- An AC- is never edited or deleted. A change is a new AC- that names the one it supersedes, and the old record is marked superseded. Retiring a criterion is a change and needs the owner's approval.
- A changed criterion voids every Tested, Verified and Reviewed flag earned against its old wording. List the invalidated ids in the change record.
