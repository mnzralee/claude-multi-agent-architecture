# Debug record template

Use this shape for the DEBUG_RECORD. Copy it to the path [state-model.md](../../eng/references/state-model.md) binds (default `reports/debug-DB-NNN.md` under the state root). Keep the running log in the working folder while you investigate, and write this snapshot once, when the run ends. Replace every angle-bracket hint. Write "none" or UNKNOWN, never a blank. Never write a secret or personal data: name where it is. At T0 the record may be a short section in the project's one notes file, with the same fields.

Each important statement carries a status from [epistemic-model.md](../../eng/references/epistemic-model.md) and, for a root cause or a correction, the provenance line: `STATUS statement | source: where | certainty: high, medium or low | may be changed by: role | date`.

```
schema: 1
version: 1
status: proposed anchor <fix candidate anchor, or the base when no fix was made> <date>
based-on: REQUIREMENTS@<version> for the expected behavior, AUDIT_REPORT@<version> or none
refs: F-<id>, AC-<id>, V-<id> or RF-<id> that raised it, earlier DB- ids, U- ids

# DB-<NNN>: <one-line symptom>

supersedes: DB-<NNN> or none
outcome: CLOSED | OPEN, next step <what and who> | ROUTED, route <skill or owner>, item <id>
mode: investigation | incident | diagnosis only
tier: T<n> because <reason>
severity of the failure: CRITICAL | HIGH | MEDIUM | LOW | INFO, taken from the report or the harm test in [risk-and-gates.md](../../eng/references/risk-and-gates.md). This skill never lowers it
root-cause class: code | requirement | design | interface | missing test | infrastructure, pipeline or deployment | database, migration or data state | dependency | flag or rollout | observability gap | input data | environment or configuration | upstream service | tooling | UNKNOWN
```

## The eleven evidence fields

### 1. Reproduction

- Verdict: reliable | intermittent (k of N runs) | UNREPRODUCED (three varied attempts) | not applicable (non-code, re-derived from source).
- Starting state, the exact steps or command, the run count, and the outcome of each run.
- The smallest failing scenario, and where it is kept (a script or a written procedure). It is the regression scenario.
- Instrumentation added to reproduce it, and whether it was removed.

### 2. Environment

- Class E0 to E3, and how it was resolved from configuration (host, account, connection string). A name such as "test" is not evidence.
- Build, commit or file-hash anchor. Operating system and shell. Tool and dependency versions that matter. Data state (migration head, seed, record ids). Flags and configuration keys that matter, by name only.
- Last known good state: version, commit or date, and how it was found. UNKNOWN when there is none.

### 3. Observed failure

- Source of "expected": AC id, requirement, document, the owner, or an earlier version that worked.
- Expected behavior and actual behavior, as observations.
- The first error, verbatim, with its path and line or its service. When it started and how often.
- Every symptom, one per line, numbered S-1, S-2 and so on. The root cause must explain all of them.
- When an alert, telemetry or a user report started the run: the alert or TS- id, the runbook entry read, the correlation ids (one failing, one passing, redacted), the time window with its time zone, and the sources read with their sampling. Otherwise write "not telemetry-first".

### 4. Relevant logs and state

- Log, trace and metric excerpts, at most 40 lines each, with the source, the correlation id and the path of the full capture. Configuration and state that bear on the failure. History of the failing paths (last changes and who changed them). The change timeline from RELEASE_RUNBOOK, FL- and MG- records, on one clock.
- Redacted at capture. Name where any secret or personal data is, never its value.

### 5 to 7. Hypothesis log: hypothesis, experiment, result

One row per hypothesis, one open at a time, in the order tried. A disproven hypothesis names the command that shows the footprint equals the base afterwards.

| H | 5 Hypothesis: cause, mechanism, symptoms it would explain | 6 Experiment, and the predicted result that would confirm or kill it | 7 Result, observed | Kept or discarded, and the proof the tree equals the base |
| --- | --- | --- | --- | --- |
| H-1 | <statement> | <experiment, one variable. Predicted: ...> | <what happened, with the evidence path> | <confirmed, disproven or not confirmed. Command output> |

Budget used: <n> disproven in a row, of 3.

### 8. Root cause

- The cause, in one sentence, with its provenance line and status (OBSERVED once an experiment whose prediction could have failed supports it).
- Class, from the header. If not code, the affected item: records, configuration key, dependency and version, tool.
- Symptom map: for each S- number, how the cause produces it. A symptom the cause does not explain is listed as open, and the root cause is then partial.
- Why it was not caught earlier, and why the value or state was what it was (the answer to the null-guard question).

### 9. Correction

- Made by: this skill | eng-develop (fix larger than the smallest correct fix) | not applied (diagnosis only, or routed).
- Candidate: anchor and footprint (paths). Hunks and the cause or test each traces to.
- Original failure re-run: command, run count, result. Adjacent behavior and existing tests: commands and results compared with the baseline. Pre-existing failures found, listed as their own items.
- Not certified here: eng-verify certifies the fix.

### 10. Regression protection

- The regression scenario, always.
- Form: automated test | re-runnable check script | lint or validation rule | stored manual checklist item | monitor or guard | owner waiver (D- id).
- Level and location. Red before the fix (failing for the original reason) and green after, with the command output. For a waiver or no protection, the named reason: no harness for that layer and building one costs more than the fix, an unavailable external system or device, or non-determinism in every environment. "Hard" alone is not a reason.
- Handed to eng-test for a judgment of level and strength: yes or no, and when.

### 11. Residual risk

- What could still fail, what was not tested, what was assumed (A- ids), and what stays open (U- ids).
- Flags earned on an older candidate that are now stale.

## Same-pattern search

- Pattern, stated as the mechanism and not the symptom.
- Query or method, scope, denominator (files or records searched), hits, and the result of reading each hit: same defect | not | UNKNOWN.
- Confirmed hits, each routed as its own finding with an id. An empty result is stated as one.

## Temporary mitigation

Only when a stopgap or a containment step is in place. Otherwise write "none".

- U- id, what was done, when, by whom, the effect observed, and the exact undo.
- The DB- record for the root cause, and the revisit trigger. It stays an open U- until the root cause is fixed and verified. eng-document lists it as a known limitation.

## Observability gap

Only when evidence the diagnosis needed did not exist, or misled it. Otherwise write "none".

- The question the signal must answer, and what was missing: no data in the window, labels that cannot join the request, an alert that did not fire, a vague or unsafe log line, or a misleading unit.
- The effect: slowed, blocked or misled the diagnosis. The TS- id, when there is one.
- A signal worth keeping, as a proposed TS- entry with the evidence that showed the gap. Temporary probes are not listed here: they are reverted.
- Routed to eng-telemetry, and whether the fix needs it (written after the root cause and before Verify) or it becomes a U- or a new observability run.

## Routing and handoffs

- Route per finding (one route each): eng-develop, eng-scope, eng-architect, eng-uiux, eng-test, eng-devsecops, eng-data, eng-dependency, eng-feedback, eng-telemetry, or the owner with the item named.
- Handoffs made: eng-test (root cause, correction with candidate id, regression scenario, failing test), eng-verify (fix candidate, original failure, adjacent behavior), eng-document (this record as the payload).
- Containment requested and by whom it would be carried out (eng-feedback, eng-devsecops or eng-data), with the owner's approval D- id or the runbook handed over.
- Decision-level cause: the question put to the owner, in the question shape of common-contract.md, section 7, and the D- id once decided.

## Closure check

- Closes only with a regression link (the test, script, rule, checklist item, monitor or D- waiver) or a stated reason for none.
- Confirm before writing: the footprint diff equals the fix and its test, no instrumentation or scratch file remains, and the record holds no secret.

## Worked example

The hypothesis log of a wrong invoice total (order 4471 should be 108.00 and the page shows 110.00):

| H | Hypothesis | Experiment and prediction | Result | Kept or discarded |
| --- | --- | --- | --- | --- |
| H-1 | Tax is charged on the undiscounted subtotal | Log the tax base for order 4471. Predicted: it equals the undiscounted subtotal | The tax base equals the discounted subtotal | Discarded. Edits reverted, footprint equals base |
| H-2 | Lines are rounded before the discount is applied | Compute the total by hand from the logged lines. Predicted: 110.00 | 110.00 | Confirmed. It explains the wrong total and the order-level mismatch |
