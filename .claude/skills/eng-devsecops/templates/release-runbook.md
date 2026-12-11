# Release runbook

Use this layout for RELEASE_RUNBOOK, with the rollback procedure inside it. One runbook per deployable unit. It holds the executable procedure, and it is LIVING: current truth only, with an integer version. History lives in the change record and in version control. In adopt mode (an environment with no definition files) it is the only artifact, written from the procedure actually used and observed. Never write a secret value. Name its location.

```
RELEASE_RUNBOOK  <unit>  version N   status: draft | proposed | approved D-NNN date
based on: INFRASTRUCTURE_SPEC@N, ENVIRONMENT_SPEC@N, MIGRATION_PLAN@N (if any), TELEMETRY_SPEC@N (if any)
target: name, class E? (resolved from ...)
rollback mechanism: 1 redeploy previous | 2 switch exposure back | 3 revert IaC and re-apply | 4 restore or forward recovery
```

## 1. Before you start

- The candidate id, the artifact digest, and the plan hash if infrastructure changes.
- The gates that must be PASS or WAIVED, and their D- ids.
- The owner's approval D- for each A3 step below, and its expiry.
- The environment claim holder. One executor for the whole run.
- Preconditions to check read-only: target class, state anchor unchanged, backup id, health of the current version, migration head (from eng-data).
- People to tell, and how.

## 2. Steps

One row per step. An outward step is marked A3 and names its approval.

| No | Step | Command or action | Class | Approval | Expected result | Stop if |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Confirm the target | The resolver commands, run and recorded | A0 | none | Class and identity match the spec | Unresolved, or E3 with no approval |
| 2 | Fresh backup or export | The named command | A3 if it copies out of production | D- | Backup id recorded | Not verified |
| 3 | Data migration step, if any | Ordered as eng-data gave. Eng-data applies it | A3 | D- from eng-data | Migration head as expected | Any error. Do not retry |
| 4 | Deploy | The deploy command with the digest | A3 | D- | Health check passes | Threshold in section 3 breached |
| 5 | Exposure step, if any | Owned by eng-feedback. Percent and stage from its FL- record | A3 | D- | As its plan says | Its abort criterion |
| 6 | Observe | Read the signals named by TS- ids for the whole window | A0 | none | Within thresholds | Abort criterion met |

Write `started` before each A3 step and `result` after it. A failed A3 step is never retried: probe the real state read-only, record PARTIAL or UNKNOWN, and put the three options (continue forward with the saved plan, reverse, hold) to the owner.

## 3. Post-change checks

Read-only. Verify runs them at L1 with a read-only credential, and you never certify your own step.

| Check | Command or signal | Threshold | Observation window |
| --- | --- | --- | --- |
| Health | | | |
| Error rate or latency, from the named TS- signal | | | |
| Artifact identity | Running digest against the candidate's | Equal | once |
| Configuration | The keys present, by name, no value | As the spec | once |

The environment is recovered or released only after Verify reports on these.

## 4. Abort and rollback

Abort criterion: the threshold or condition that ends the release, taken from section 3.

Rollback procedure for the mechanism chosen:

| Mechanism | First step | Full steps | Owner | Time to complete | Rehearsed |
| --- | --- | --- | --- | --- | --- |
| 1 Redeploy the previous artifact | Deploy the last known-good digest | | | | date and command, in E0 or E1 |
| 2 Switch exposure back | Route to the previous version, or percentage to 0 | | | | |
| 3 Revert IaC and re-apply | Revert the commit, plan, read the plan | | | | |
| 4 Restore or forward recovery | Restore the named backup to a copy first | | | | |

- The rollback path is one of three forms: a reverse script that was run, a forward-recovery procedure, or a verified backup restore. A reverse script that was never run is not a rollback path.
- Redeploying the previous artifact is safe only if the data is compatible with it. Eng-data confirms.
- Containment when users are harmed, in this order: exposure off (eng-feedback), redeploy the last known-good digest if the schema is compatible (eng-data confirms), IaC revert, data forward fix (eng-data). Each step is A3 with `started` and `result` entries.
- Check deletion protection before each apply and each revert.
- A migration already run on users' devices is a forward fix only.

Rollback acceptance is a D- naming the mechanism and how it was rehearsed. Without it, release condition 4 is not met.

## 5. Recovery objectives

RTO and RPO with their source, or the ASSUMED default `best effort, restore from the last good copy, no numeric target` at T0 and T1. At T2 and T3 an unset value is a blocking U-.

## 6. Emergency and break-glass

The out-of-band access path and its owner. An emergency manual change is recorded at once as a D-, and its difference from the code goes to the owner as a GP-. Do not reconcile silently.

## 7. Applied or prepared

For the change record, per step: applied by whom and when with the A3 D- id, or prepared and owner-executed ("applied: no, owner-executed").
