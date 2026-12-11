# Delivery report

Use this layout for DELIVERY_REPORT, the per-change snapshot that proves the DELIVERY gate. Write it only when the gate triggers, once, anchored to the candidate, at `reports/delivery-DATE.md` (with `-2`, `-3` for a second report on one day) or the project's own place. It is never edited: a newer one replaces it and links back. In a team run only the lead writes it, after the join, and the verdict is the worst of the parts. It holds evidence. The intended state stays in the three specs. Never write a secret value, and redact every excerpt.

```
DELIVERY_REPORT  WF-NNN   status: proposed   anchor: <candidate id>   date: YYYY-MM-DD
tier: T? | mode: full | lite | adopt | instances: none | key list
target: name, class E? (resolved from ...)
based on: INFRASTRUCTURE_SPEC@N, ENVIRONMENT_SPEC@N, RELEASE_RUNBOOK@N
```

## 1. Candidate pins

Pinned only when the release carries them: the code revision (it pins the lockfile and in-repo IaC), the build artifact digest, an external IaC revision, the MG- ids applied to the target, the flag configuration version.

## 2. Gate conditions

One row per condition. Status is PASS, FAIL, NOT RUN, UNTESTABLE or WAIVED (D- id).

| Condition | Status | Evidence: command, working directory, exit code, last 40 lines or a path |
| --- | --- | --- |
| A second build gives the same digest, or the gap is explained | | Digest one, digest two |
| Each applicable scan ran with tool, version and denominator | | Scan, tool, version, scanned of total |
| No unaccepted CRITICAL finding, or HIGH at T2 and T3 | | RF- ids and D- acceptances |
| The plan has no unintended destroy | | Add, change, destroy and replace counts, plan hash, the per-resource classification |
| Secrets are held by location and none is in source | | Secret scan result and denominator. The credential-pattern grep of every artifact written |
| Deploy rehearsed (T2 and T3, recommended at T1) | | Environment class, command, date. Or NOT RUN with the D- |
| Rollback rehearsed (T2 and T3, recommended at T1) | | Mechanism, environment class, command, date. Or NOT RUN with the D- |
| Lite pass, where no pipeline exists | | A build and run from a clean checkout, and the written rollback |

## 3. Scan scope

Each scanner, its version, the age of its advisory database, and what it covered: files, images, resources. State the denominator (212 of 212, never a bare number).

## 4. Applied or prepared

Per outward step: the action, the target, the approval D- id, the `started` and `result` entries, and applied or "applied: no, owner-executed".

## 5. Findings

RF- items with severity from the harm test, the scanner's own rating beside each as OBSERVED, status, and route. A finding closes by a fix or an owner D-.

## 6. Unresolved

Open U-, D-, A- and C- items and GP- items, blocking ones first.

## 7. Independence

The level each part ran at (L0 to L3). At T3, the L2 review ids for each artifact and the owner's sign-off D- for the production step.
