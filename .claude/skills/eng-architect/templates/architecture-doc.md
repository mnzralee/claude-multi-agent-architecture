# Architecture document template

This is the ARCHITECTURE artifact. Copy it to the state root (default `architecture.md`), fill it for the slice, and delete this block. It is a decision artifact: the owner approves it before Develop builds from it. Small projects keep the domain model and data model as sections here. The API contracts go in `api.md` or the project's own contract files.

Rules:
- One writer: this skill. Edit the smallest region. Never rewrite the file from an earlier copy. Bump `version` on any material change.
- State each fact once. Refer to decisions by D- id and do not restate them.
- Where a machine-readable source exists (an interface definition file, schema or migration files, a lockfile), do not copy it. Write `source-of-truth: path@anchor` and record only what the source cannot say: intent, ownership, decisions, constraints. Where none exists, this document is the source, and says so.
- Every element names the R- id it serves. Write N/A with a reason for a section that does not apply.
- No secret and no personal data. Name where it is.

## Header

```
schema: 1
version: 1
status: draft
based-on: PROJECT_SCOPE@<n>, REQUIREMENTS@<n>, AUDIT_REPORT <anchor or none>
```

`status` reads draft, proposed, or `approved D-NNN <date>`. Only the owner grants approved. An approval of a revised version is void until the owner confirms it again.

## 1. Scope of this design

Slice: <F- ids>. Requirements served: <R- ids>. Tier: <T0 to T3> because <reason>. Project kind and shape: <from the profile>. Run: design | assess.

## 2. Requirements and targets

One row per architecturally significant requirement.

| R- id | Requirement in short | Target | Method of measurement | Proved by | Status |
| --- | --- | --- | --- | --- | --- |
| R-nnn | <need> | <number, unit, percentile, load, environment> or "not required" or ASSUMED (A-nnn) or UNKNOWN (U-nnn) | <how it is measured> | <skill> | <evidence status> |

## 3. Style and boundaries

Style: <style> because <reason>. Beyond a modular monolith: <R- id, the accepted reason, D- id> or N/A.

| Unit | Responsibility | Owns data | May call | Serves |
| --- | --- | --- | --- | --- |
| <module, component or service> | <one sentence> | <entities> | <units> | R-nnn, and "critical" if Scope tagged it |

Seams for testing: <where a test may replace time, network, storage or a provider>.

Technology in use:

| Choice | Purpose | Basis |
| --- | --- | --- |
| <technology> | <purpose> | D-nnn with its DP-nnn, or "existing convention: path@anchor" |

## 4. Domain model

<Concepts, their invariants, the vocabulary the code and the owner share, states and transitions.>

## 5. Data model

source-of-truth: <path@anchor>, or "this section is the source".

| Entity | Single writer | Store | Key constraints | Retention | Serves |
| --- | --- | --- | --- | --- | --- |
| <entity> | <unit> | <store> | <keys, constraints> | <period> | R-nnn |

## 6. API contracts

source-of-truth: <path@anchor>, or "this section is the source".
Frozen at: <ARTIFACT@N, generator command and output paths>, or "not frozen: single instance".

| Interface | Consumer | Auth | Pagination and limit | Rate limit | Error model | Version policy | Serves |
| --- | --- | --- | --- | --- | --- | --- | --- |
| <endpoint set or command surface> | <who> | <how> | <default page, hard maximum, or N/A> | <limit, or N/A: not public> | <how errors are shaped> | <policy> | R-nnn |

## 7. Integration map

| Integration or provider | Direction | Data | Contract | Timeout | Retry and idempotency key | Partial failure and degraded mode | Exit path | D- | Serves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| <system> | in, out or both | <data classes> | <source-of-truth or description> | <limit> | <policy and key> | <behavior> | <how to leave> | D-nnn | R-nnn |

## 8. Value sources

One row per important value. Source type is one of: database, authoritative external system, deterministic calculation, configuration, approved business rule, user input, derived state. A row with no source reads UNKNOWN (U-nnn).

| Value | Used in | Source type | Governed by |
| --- | --- | --- | --- |
| <value> | <where> | <type> | <R- or D- id> |

## 9. Security

Data classes and where personal data lives: <...>
Trust boundaries and entry points: <...>
Authentication and authorization model, and where each check is enforced: <...>
Secrets: where each lives, who reads it, rotation. Locations only: <...>
Personal-data handling: <collection, purpose, retention, deletion, transfer, providers>
Audit logging: <what is logged, who reads it, retention>
Compliance triggers flagged, each UNKNOWN until the owner names the requirement: <...>
Abuse cases (T2 and T3): <who, what, how, mitigation or D- accepted risk>

## 10. Failure and consistency

| Integration or workflow | Timeout | Retry policy and idempotency key | Partial-failure behavior | Degraded mode |
| --- | --- | --- | --- | --- |
| <name> | <limit> | <policy and key> | <state left, how repaired> | <what still works> |

Transaction boundaries: <what commits together>. Consistency model: <per datum>.
Recovery objectives: tolerable outage <owner figure or UNKNOWN (U-nnn)>. Tolerable data loss <owner figure or UNKNOWN (U-nnn)>.
Backup and restore: <scope, frequency, location, how a restore is tested>.

## 11. State and processing

State: <where it lives, which copy is authoritative>. Caching: <what, invalidation, staleness, behavior when down> or N/A.
Workflows: <each multi-step flow, owner of each step, repair of a half-finished flow>.
Asynchronous processing: <queues and jobs, delivery guarantee, ordering, retries, poison messages, backlog visibility> or N/A.

## 12. Operations

Where INFRASTRUCTURE_SPEC, RELEASE_RUNBOOK or TELEMETRY_SPEC exists, write the decision here and `source-of-truth: path@anchor` for the detail.

Observability: <logs, metrics, traces, alerts, and the signal for each named failure>.
Deployment: <environments, configuration, release path, hosting, rollback or roll-forward>.
Operational concerns: <backup, monitoring, runbooks, capacity, cost, maintenance>.

## 13. Migration and compatibility

Where eng-data has written a MIGRATION_PLAN, write the strategy, the compatibility window and the downtime budget here and point to the plan. Otherwise the steps below stay here.

Compatibility surface: <what callers depend on>. Versioning and deprecation: <policy>.
Migration plan: forward steps, reverse steps, downtime, invariants, dry run, rollback or roll-forward and its backup. Each shared or production step is authorized by the owner for that occasion.

## 14. Implementation constraints

| Constraint | Tag (owner, observed, design) | Source |
| --- | --- | --- |
| <what Develop must or must not do> | <tag> | <D- id, path@anchor or owner statement> |

## 15. Coverage and traceability

Concern coverage. One row for each concern in [../references/decision-checklists.md](../references/decision-checklists.md) section 1.

| Concern | Answered in section | N/A reason |
| --- | --- | --- |
| <concern> | <section number> | <reason, or blank> |

Traceability. Each unit, table, endpoint and integration names its R- id. Elements with no R- id (possible overbuild): <count and list>. Architecturally significant R- ids with no element (gap): <count and list>. A distributed or asynchronous choice cites the non-functional R- id that justifies it.

## 16. Structural deferrals

| F- id | Deferral type | Do not build | Do not preclude: how the design keeps it possible | D- id, or "not preserved: cost" |
| --- | --- | --- | --- | --- |
| F-nnn | temporarily deferred, or architecturally important future requirement | <what stays unbuilt> | <schema, contract, tenancy, authorization model or boundary it protects> | D-nnn |

## 17. Decisions, deviations and unresolved

Decisions this design rests on, by id and title only. Status lives in the DECISION_LOG:
D-nnn <title>; D-nnn <title>.

Approved deviations from this design (the list eng-review reads):

| D- id | Departure | Approved by the owner on |
| --- | --- | --- |
| D-nnn | <what differs> | <date> |

Unresolved:

| U- id | Question | Blocks | Reason and owner |
| --- | --- | --- | --- |
| U-nnn | <question> | eng-develop on F-nnn, or "non-blocking for this slice" | <why it does not block, and who decides> |

Open assumptions: A-nnn, A-nnn.
