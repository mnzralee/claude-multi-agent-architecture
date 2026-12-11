# Dependency decision template

Load this file when the owner must decide to accept, change or remove a component, to accept an exception, or to accept a scanner result that is UNKNOWN. The record is a D- record in the decision log ([state-model.md](../../eng/references/state-model.md), section 8), so it follows the override record of [common-contract.md](../../eng/references/common-contract.md), section 8, and adds the dependency fields below.

You draft the record and put the question to the owner. Only the owner decides. The record is `proposed` until the owner's words are quoted in it. An approval of a revised artifact is void until it is confirmed again, so name the version approved. An unattended run drafts the record, accepts nothing, and queues each one as a U- item.

## When a D- is needed

| Change | D- needed |
| --- | --- |
| A new runtime dependency | Yes, at every tier. Name, publisher, license and pin verified first |
| Any license exception | Yes |
| Any vulnerability exception | Yes |
| Any provenance or maintenance exception (an unmaintained package, a new publisher, an install script that must run) | Yes |
| A breaking major upgrade | Yes |
| A base image change | Yes |
| A patch or minor update within policy | No. The inventory records it |
| A scanner result that is UNKNOWN at T2 or T3 | Yes, to accept it |

One D- covers one change, and names every DP- id in it.

## The record

```
D-NNN | dependency decision | tag: exception (when it is one) | status: proposed | date
covers: DP-014 (npm:http-client 2.4.1 to 2.4.3), DP-015 (npm:date-lib 3.0.0, new)
artifact version approved: DEPENDENCY_INVENTORY@4, or the lockfile@digest and the DEPENDENCY_REPORT date
change kind: add | update | remove | replace | exception | base image | scanner UNKNOWN
recommendation: what I recommended, and why, in two sentences
owner decision: the owner's words, quoted, and the date
why: the owner's reason, if given
risk that follows: what could go wrong and who is exposed
revisit: date and trigger (an exception has both)
areas affected: paths, environments, features
```

## Fields for the change

| Field | Holds |
| --- | --- |
| Need | The need-test result with its denominator, or the native alternative that was noted |
| Version | From and to, as pinned forms |
| Tree change | Packages added, removed and changed, by count, and the direct or transitive cause |
| License | SPDX id for each new or changed package, and where it stands against the owner's policy |
| Advisories | Each id, fixed or open, the severity by the harm test, and the scanner's score as OBSERVED |
| Provenance | The level reached, and what was not checked |
| Maintenance | The signal and the date read |
| Scripts | Install, build or lifecycle scripts found, and whether any must run |
| Alternatives | What else was considered, and what each would change |
| Tests | The command and the exit code |

## Extra fields for an exception

| Field | Holds |
| --- | --- |
| What is excepted | The advisory id, the license id, or the unmaintained or unusual property |
| Exposure | Where the component runs, who can reach it, whether the affected code is reachable |
| Expiry date | The date the exception lapses. The default period is in risk-and-gates.md. The owner may set another |
| Revisit trigger | An event that ends the exception early: a fixed release, a replacement, a change of exposure |
| Containment | Any step that lowers the risk while it stands |

An exception past its expiry is a finding. It does not become permanent by silence.

## How to ask

Use the question shape of common-contract.md, section 7: one decision per question, the recommendation first with its reasons, then the honest alternatives and what changes with each. Plain words, no ids in the sentence. Batch at most three questions.

```
This package fixes the advisory but its license is not on your list. I recommend
holding the update and keeping the current version until the license is decided,
because the current version is not reachable from outside. Alternatives: accept
the license for this package (it becomes an exception with an expiry), or replace
the package (larger change, no license question). Which do you want?
```

## Stop report

When the skill stops, the BLOCKED Result block carries this in UNRESOLVED: what is missing, why it blocks, the decision or evidence needed, your recommendation and who decides (the owner). Name the DP- ids the stop covers.
