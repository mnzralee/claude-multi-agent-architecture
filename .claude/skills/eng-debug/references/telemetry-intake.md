# Telemetry-first intake and observability gaps

How eng-debug uses runtime evidence that eng-telemetry defined. Load it when an alert, a TS- id, a runbook or a user report starts the run (the alert-first entry of overlay S3, Pattern C, production incident or defect remediation, in [workflows.md](../../eng/references/workflows.md) section 11), when the diagnosis needs traces, metrics or logs, or when evidence you expected is missing. The rules are in SKILL.md. This file gives the method.

## 1. The boundary

Telemetry decides what runtime evidence must exist. You decide what it means and the root cause. Telemetry provides the evidence and you interpret it. In practice:

- You read the TELEMETRY_SPEC entry, the alert definition and the runbook. You never edit a TS- record, an alert rule, a dashboard or the instrumentation library.
- An alert firing is a symptom, not a cause. The runbook's meaning is a hypothesis to test, not a finding.
- Telemetry writes nothing before the root cause is known ([interaction-matrix.md](../../eng/references/interaction-matrix.md) section 3, From Debug to Telemetry).

## 2. Intake fields

When telemetry, an alert or a user report starts the run, step 1 of the workflow records these in the observed-failure field of the DEBUG_RECORD:

| Field | Content |
| --- | --- |
| Trigger | Alert id or TS- id, the rule and threshold, or the user report and who supplied it |
| Runbook | The runbook entry read, and the responder action already taken, if any |
| Correlation ids | One failing sample and one passing sample, redacted, and how they were chosen |
| Time window | Start, end and time zone, and the clock skew between sources |
| Sources | Each store read (log, trace, metric), its environment class, and who supplied the credential |
| Sampling | The sampling or retention rate of each source. A trace sampled out is not "no trace" |

## 3. The evidence set, in reading order

1. The TELEMETRY_SPEC entry and runbook: what the signal means and the values expected in E0 or E1.
2. The alert itself: the rule, the threshold, the evaluation window, and whether it flapped or resolved.
3. Traces by correlation id, from the first failing hop. Then logs by correlation id: the first error, not the last.
4. Metrics around the window: rate, latency, saturation and errors, against a comparison window.
5. The change timeline, on one clock: deploy times and digests from RELEASE_RUNBOOK, flag stage and percentage changes from the FL- records, migration application times from the MG- records, dependency updates, configuration and data loads.

## 4. Correlate, then test

- A change is a suspect only when it precedes the first symptom. Take the first failing span or line, not the loudest.
- Compare a failing correlation id with a passing one and list what differs: version, flag state, data shape, tenant, route.
- A correlation is a hypothesis. Write it as an H- entry with its experiment and kill condition. A timeline that fits is not a confirmed cause.
- An alert that fired late, or not at all, is a second finding: the observability gap of section 6.

## 5. Reading production telemetry

- Production telemetry is E3 and read-only. Use only the read-only credential the owner designated for this occasion. Never write, mutate a query target, or send a test alert into a paging route.
- Redact at capture. Tokens, personal data and secrets in log lines, headers or URLs are named by location and never copied.
- A metered vendor bills queries, exports and retention. Cost the query before it runs and state the cap. Above the approved cap it is an A3 question to the owner ([risk-and-gates.md](../../eng/references/risk-and-gates.md), section 12).
- Keep at most 40 lines of any capture in the record, with the path of the full capture.

## 6. Evidence that should exist and does not

An observability gap is any of these:

- the TS- entry or runbook says a signal exists, but the window holds no data for it;
- the signal exists but its labels cannot join it to the failing request;
- the alert should have fired and did not, or fired with no responder action;
- a log line is too vague to place the first wrong value, or it holds personal data;
- a signal misled the diagnosis (a wrong unit, a stale dashboard).

Record it and route it:

1. Write the question the signal must answer, what was missing, and whether it slowed, blocked or misled the diagnosis.
2. Send the DEBUG_RECORD to eng-telemetry (the Debug to Telemetry row). It does not block your run unless the diagnosis cannot go on. Then the run is BLOCKED with an evidence request.
3. A gap is never a finding that nothing happened. Absence of telemetry is UNKNOWN about the failure.
4. When the fix needs the signal, Telemetry writes it after the root cause is known and before Verify, inside the fix candidate, so Test, Review and Verify cover it. A gap the fix does not need becomes a U- or a new observability run. Nothing is written after Verify.

## 7. Probes and permanent signals

- A temporary probe (a log line, a timer, an assertion) belongs to you. Tag it so its removal is a search, list it in the working log, and revert it before the fix. Workflow step 14 proves it is gone.
- A signal worth keeping is not left in the code. Propose it to eng-telemetry as a TS- entry, with the evidence that showed the gap and the question it answers. Develop or Telemetry adds it through the normal chain.
- The same route serves the owner who wants a probe kept as a monitor. You do not promote a probe yourself.
- Before reverting anything, check the footprint against the TS- ids. A call site that emits a TS- signal is permanent instrumentation, not a leftover experiment.

## 8. Order in an incident

Stabilize first. Preserve evidence, including the alert state and the responder steps already taken. Put one containment decision to the owner. Only then read the evidence set of section 3 and start root-cause work ([incident-mode.md](incident-mode.md)).
