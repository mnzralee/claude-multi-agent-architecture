# DEPENDENCY_REPORT template

Load this file when the DEPENDENCY gate is triggered and the tier requires proof (T2 and above, and at T1 when the plan asks for it). The report is a per-change snapshot, written to `reports/dependency-DATE.md` or the project's own place ([state-model.md](../../eng/references/state-model.md), section 6). It is anchored to the candidate. It is written only when the gate triggers, and never at lite mode. The living inventory holds intended state and this report holds the evidence for one change.

An evidence artifact is `proposed` when finished and carries an anchor and a date. It holds command evidence (at most 40 lines of output, with the path of the full log when longer), the scope of every scan with its denominator, and no secret and no private package name that is not already in the project.

## Header

```
DEPENDENCY_REPORT
schema: 1 | status: proposed anchor a1b2c3d 2026-09-21
candidate: base revision + hash of the footprint diff | tier: T2 because ...
gate: DEPENDENCY, PASS | FAIL | WAIVED (D-nnn) | N/A
lockfile root: path@digest | mode: add | update | remove | sbom
```

## 1. Scope and denominators

What was covered and what was not. Each count has a denominator: "advisory scan covered 212 of 212 packages in the lockfile; 0 private packages sent out".

## 2. The resolved tree before and after

| Item | Before | After |
| --- | --- | --- |
| Direct packages | count | count |
| Transitive packages | count | count |
| Tree hash | hash | hash |
| Changed, added, removed | none | list by package@version, direct or transitive |

## 3. Registry and source settings

Setting names only. Registry host, any git, tarball or URL source, any mirror. No token. A new source is A3 and needs the owner.

## 4. Lockfile diff review

| Check | Result |
| --- | --- |
| A changed registry host | none, or the path |
| An integrity hash changed with no version change | none, or the package |
| An added git, tarball or URL source | none, or the package |
| A package no manifest change explains | none, or the package |
| Lockfile changed by the package manager's own command | the command, and its exit code |

Any hit stops the change.

## 5. Advisories

| Advisory | Package@version | Direct or transitive | Severity (harm test) | Scanner score (OBSERVED) | Outcome |
| --- | --- | --- | --- | --- | --- |
| id | name | which | CRITICAL to INFO, with the reason | the tool's own label | fixed, accepted by D-nnn, or open |

Tool, version, advisory database date and its age. If no scanner ran, write UNKNOWN and name the missing tool. Never write PASS.

## 6. Licenses

| Package@version | SPDX id | Class | Against the owner's policy |
| --- | --- | --- | --- |
| name | id | permissive, copyleft, other | allowed, needs a D-, or UNKNOWN |

The owner's policy source, or "UNKNOWN: no policy supplied". No statement of compliance.

## 7. Provenance and maintenance

Per new or changed package: the level reached for the tier, the release age against the cooldown, the scripts found, the maintenance signal and its date.

## 8. Reproducibility

Two clean installs from the lockfile, in separate disposable copies: the commands, the exit codes and the two tree hashes. They match, or the gap is explained.

## 9. Tests

The project's test command, its working directory, the exit code, and the last lines of output. The baseline result before the change, for comparison. Passing tests are not proof that an upgrade is safe, and section 11 says what the receivers must still check.

## 10. SBOM

The path and digest (`path@digest`), the format (SPDX or CycloneDX), the tool and its version, and whether the release needs it (T2 and above at release, or a distributed artifact, or an owner obligation). `N/A` with the reason when it is not required. Publishing outside the project is A3 and is not done here.

## 11. Regression scope for Test and Verify

The behavior the change may touch, the version at each end, and the advisories involved.

## Findings

RF- findings raised by this run, each with type, severity, location, evidence, impact, the recommended action and whether it blocks release. Ranked by severity. A finding closes by a fix or by an owner D- acceptance.

## Exceptions and open items

The D- ids that cover an exception, each with its expiry. The open U-, A- and C- items.
