schema: 1
version: 1
status: draft

# TELEMETRY_SPEC

Load this file at step 3 of eng-telemetry. TELEMETRY_SPEC is a LIVING decision artifact ([state-model.md](../../eng/references/state-model.md)): it holds current truth only, has one writer (eng-telemetry, or its lead instance), and the owner approves it before Develop or DevSecOps builds from it. Where the project already keeps an observability document, adopt it and add only the sections it lacks. Never write a secret or personal data here: name where it is. Samples are synthetic and redacted.

The status line reads `draft`, `proposed`, `approved D-NNN DATE` or `superseded by <path>`. Bump `version` when a TS- record is added, removed or changed. An editorial edit does not bump it. Each important statement carries a provenance line: `STATUS statement | source | certainty | may be changed by | date` ([epistemic-model.md](../../eng/references/epistemic-model.md), section 6).

## 1. Standards

The lead instance writes this section once, before instances split. It is a frozen contract ([team-mode.md](../../eng/references/team-mode.md) applies only when the plan says TEAM: on).

```
naming:            signal and attribute naming convention, with the unit suffix rule
label allow-list:  the only label keys any metric may carry, each with its bounded value set
correlation id:    the header or field name, where it is created, how it propagates, the trace context format
log schema:        required fields on every structured log line (time, level, service, version, environment, event, correlation id, outcome)
field allowlist:   the fields an exporter or collector passes on. Unknown fields drop by default
redaction:         which fields are masked, hashed or dropped, and where that is enforced
sinks:             each destination by name, its class (local, test sink, vendor test project, shared, production) and its route type (sink, test channel, paging)
retention:         default retention per signal kind, and the owner limit on billed volume per month
```

## 2. Journeys served

One row per journey Scope tagged Critical. A journey with no row is a gap, and the run says so.

| Journey (F- or R- id) | Critical tag source | User-visible failure condition | SLIs (TS- ids) | Boundaries crossed |
| --- | --- | --- | --- | --- |

## 3. TS- records

One block per record. Ids are stable and never reused. The external key is the metric, log event or alert name the code and the tools use. Every label lists its bounded value set. Data class is one of none, personal, sensitive, secret. A secret never appears.

```
TS-NNN
kind:            metric | log | trace | sli | slo | alert
name:            the external key
meaning, unit:   what it measures, in what unit
labels:          key = value set (closed, or bounded with the count)
owner role:      the role that answers for it
data class:      none | personal | sensitive, per field
serves:          the Critical journey or F- id
status:          proposed | live | retired
emitted at:      the call sites (path and symbol), or "call-site spec sent to eng-develop, version N"
evidence:        the command, directory, exit code, time, environment class, and at most 40 lines of redacted output. The canary summary: sinks searched, canaries used, hits
used by:         the dashboards and alerts that depend on it (searched, with the count of files)
```

An SLI adds its good-event and valid-event definitions and its window. An SLO adds its target, its window, and the source of the target (an owner D- or a Scope requirement). An SLO with no source is a proposal with a U-.

An alert adds:

```
condition:       the expression, and how long it must hold
threshold:       the value, and its source: an owner D- or a Scope requirement. ASSUMED with a U- when it is a proposal
severity:        CRITICAL | HIGH | MEDIUM | LOW, by the harm test on this project
responder role:  the role that acts
runbook:         the path and anchor of its alert response in section 6
route:           sink | test channel | paging, and the observation period the owner set before it may page
mutes:           each with its expiry date
test fire:       the synthetic failure used, the sink it reached, and the time
```

To rename, redefine or remove a TS- record, search the dependents first, write a D- and change the record in the open. Turning a signal off to hide noise is never a change here.

## 4. Metric catalog

The list of metrics with their names, units, types (counter, gauge, histogram) and the cardinality estimate of each (series per metric against the limit in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 17). A row with no estimate is incomplete.

| TS- id | Name | Unit | Type | Labels | Series estimate |
| --- | --- | --- | --- | --- | --- |

## 5. DATA_FLOW register

One row per TS- record that carries a personal or sensitive field, or that leaves the project's own store for a vendor or a shared destination. The owner supplies the basis and the agreement. Where the owner has not, write UNKNOWN. This file asserts no compliance.

| TS- id | Data class and fields | Destination vendor, and onward forwarding | Purpose | Basis | Retention | Region | Agreement | Owner D- | Row status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

- A row with any UNKNOWN cell runs only on synthetic data in E0 or E1. Real user data to a vendor is A3, with the owner's D- for that occasion.
- Vendor auto-collection (autocapture, session replay, IP enrichment) stays off until a row names it, and never runs on a credential, payment or health screen.
- Where the owner's regime needs consent, unknown or denied consent emits nothing that identifies a person. The evidence is an E0 or E1 request log with a synthetic identity showing zero identifying events under both states.
- Row status is `complete` (no UNKNOWN cell) or `incomplete`. A missing vendor quota or budget alert is UNKNOWN.

## 6. Alert responses

One block per alert. This is the runbook. It is executable by a responder who has not seen the design.

```
TS-NNN alert name
what it means:        the failure it detects, in the user's terms
first steps:          numbered, the first three actions a responder takes, with the signals or dashboards to open
values in E0 or E1:   what the signals read on a healthy run and on the synthetic failure
contain:              the safe action, and whether it is A3 (it names its owner)
escalate to:          the role, and when
silence:              how to mute, and the expiry rule
```

## 7. Dashboards

| Dashboard file | Journey | Panel | Question it answers | TS- ids used |
| --- | --- | --- | --- | --- |

A panel that uses a TS- name absent from section 3 is a defect. Creating or editing a dashboard in a shared or production project is A3. The file is what this run writes.

## 8. Findings

RF- findings raised by this skill (ids highest plus one across the state root). Each has type, severity, location, evidence, impact, recommended action and whether it blocks. Each closes by a fix or an owner D-.

## 9. Open items

The U-, D- and C- ids that touch this specification, blocking ones first, each with what it blocks.
