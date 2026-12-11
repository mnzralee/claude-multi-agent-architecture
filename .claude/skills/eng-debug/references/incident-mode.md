# Incident mode

What eng-debug does when harm is happening now. Load it when the owner says incident, or when the evidence shows harm continuing: data loss or corruption, a live exposure, an outage in live use, a wrong money or legal outcome, or people harmed. An ordinary defect in production with no harm continuing is not an incident: use the normal workflow. An alert, telemetry or a user report often starts an incident: that is the alert-first entry of overlay S3, Pattern C, production incident or defect remediation ([workflows.md](../../eng/references/workflows.md) section 11). Read [telemetry-intake.md](telemetry-intake.md) for the evidence set.

The normal rule, to fix the cause and never the symptom, has one exception here. Damage may have to be contained before the cause is known. Containment is a stopgap and never the fix. The owner decides it before any root-cause work, and it is recorded so it cannot become permanent by accident.

## 1. Order of work

1. Stop the line if it applies. A live-looking secret, publicly reachable personal data, an exploitable flaw or a sign of active compromise is a stop-the-line event ([risk-and-gates.md](../../eng/references/risk-and-gates.md), Stop the line). Tell the owner at once, in the message, with the type, the location, who can reach it and the containment options. Never test a credential by using it.
2. Preserve evidence (section 2), before any restart, rollback, redeploy or cleanup.
3. Put one containment decision to the owner (sections 3 and 4). Mitigation comes before root-cause work, and the owner decides it.
4. Do root-cause work on non-production copies while the owner decides and after.
5. Follow workflow steps 3 to 14 in SKILL.md. Regression protection is still owed before the incident closes.
6. Hand over to eng-verify to confirm restoration, then Review, Document and Sync. Verify may confirm restoration before Test finishes.

## 2. Preserve evidence first

Capture these read-only, with times, into the working folder, redacted. Name where a secret or personal data is, never the value.

- Logs for the whole window, from before the first symptom to now, from each layer that touches the failure.
- Configuration and feature flags as they are, by key name, with the FL- stage and percentage.
- The alert or TS- id, its state (fired, resolved, flapping) and the runbook step the responders took.
- Traces and logs by correlation id for one failing and one passing request, read-only and redacted ([telemetry-intake.md](telemetry-intake.md)).
- Versions and builds running, with commit ids or hashes, and what changed recently.
- Data state: counts, the ids of affected records, the shape of the damage. Not the contents of personal data.
- Process list, resource use and open connections.
- A redacted sample of failing requests and their responses.
- A timeline: first report or alert, first symptom in the logs, last change. Take the changes from RELEASE_RUNBOOK deploy times, the FL- and MG- records, dependency updates and configuration, on one clock.

In production (E3) use read-only diagnostics the owner supplies or approves for this occasion. Debug runs nothing that writes in production, and uses only credentials the owner designates.

## 3. Propose the smallest reversible containment

Propose, never apply. Each option carries the same fields, so the owner can decide in one read.

| Field | Content |
| --- | --- |
| Action | The exact step: turn a flag off, pause a job, rate limit, block a route, roll back to the last good version, scale or restart |
| Effect | What stops or changes, and for whom |
| Risk | What could go wrong, and what evidence a restart or rollback would destroy |
| Undo | The exact steps to reverse it, and how long they take |
| Who and where | Who runs it, in which environment, at which class E0 to E3 |
| Approval | A production step is A3: the owner approves it for this occasion, naming the action, target and cost |

Prefer the option that is most reversible and least destructive. Rank the options and give a recommendation with its reasons, in the question shape of common-contract.md, section 7.

Debug proposes and never applies. Each step has an executor, and it runs only on the owner's approval for that occasion. The order the RELEASE_RUNBOOK cites is the order of preference:

| Step | Carried out by | Condition |
| --- | --- | --- |
| Turn a flag off, or a kill switch | eng-feedback prepares it. The owner approves (A3) | A flag guards the failing path |
| Redeploy the last known good artifact digest | eng-devsecops | Only if eng-data confirms the schema is compatible |
| Revert the infrastructure code | eng-devsecops | The failure is in a delivery definition |
| A forward fix of data | eng-data | Data state is damaged. A reverse script is never assumed safe |
| Pause a job, rate limit, block a route, scale or restart | eng-devsecops, or the owner through a runbook | Evidence is already captured |

When the executor is not in the plan or the owner cannot approve, hand over the runbook of section 4. Debug names the executor and asks for the approval. It does not carry the step out.

## 4. Approval, or a runbook

- The owner approves each production containment step, per occasion. Approval for one step does not cover the next.
- If the owner cannot approve, or the step is outside what Debug may do, hand over a runbook: numbered steps, who runs each, the expected observation after each, the undo, and what to capture before and after.
- Unattended, do nothing in production. Queue the decision as a U-, report it first in the message, and go on with the read-only work.

## 5. Record it as a TEMPORARY MITIGATION

Any stopgap that is applied, by anyone, is recorded the moment it is known.

- An open U- item tagged mitigation: what was done, when, by whom, the effect observed, the exact undo and the DB- record of the root cause.
- It stays open until the root cause is fixed and eng-verify has confirmed it. Document lists it under known limitations. The orchestrator reads it in the done check.
- Applying it without the owner naming it is a silent decision. If it was applied earlier by someone else, record it as found.

## 6. Root-cause work in an incident

- Reproduce on a copy or synthetic data in E0 or E1. Production checks stay read-only unless the owner approves each one.
- The fix goes through a non-production environment first.
- Name one route per finding. Data, Architect, Scope, DevSecOps, Dependency and Feedback run only when the incident needs them.
- When the fix needs a signal, alert or dashboard that the diagnosis proved missing, Telemetry writes it after the root cause is known and before Verify, inside the fix candidate. A gap the fix does not need becomes a U- or a new observability run. Nothing is written after Verify.
- Debug owns the root cause, the smallest correct fix and the regression scenario. eng-test owns whether the protection sits at the right level and is strong enough.
- Never declare service restored because the symptom went quiet. eng-verify confirms restoration on the real system.
- If the project keeps several supported release lines, record the backport status per line as follow-up work in the DB- record.

## 7. What Debug never does in an incident

- Restart, roll back, clear or redeploy before the evidence is captured.
- Run a write, a repair or a migration in production for diagnosis.
- Use credentials found in files, the environment or history.
- Leave an undocumented patch or flag in place.
- Add permanent instrumentation, alerts or dashboards. A probe stays temporary, and a signal worth keeping goes to eng-telemetry as a proposed TS- entry.
- Close the incident while a TEMPORARY MITIGATION is open, or before regression protection exists or is waived by a D- record.
