# Test report template

Load this to write the test report for one candidate. The report is a SNAPSHOT: write it once, with its anchor and date, and never edit it. A newer report replaces it and links back. Default file: reports/test-DATE.md under the state root, with -2 or -3 for a second report on one day, or the project's own place (state-model.md, discovery order). Paths in the report are relative to the project root. Keep at most the last 40 lines of any command output and name the path of the full log. Write no secret and no personal data, and redact captures.

```
schema: 1
version: 1
status: proposed anchor COMMIT-OR-HASH DATE
candidate: anchor and footprint path list (in a team run, the integration candidate and the claim list)
team: TEAM on only. The lead, or the instance key and its claim key
based-on: REQUIREMENTS@N, TEST_STRATEGY@N
tier: T0 to T3, the reason
refs: F-, R-, AC- ids covered; MG-, TS-, FL-, DP- ids asserted; DB- or RF- ids that triggered the run
```

## 1. Summary

One sentence of outcome. Then the counts.

| Level | Added | Changed | Removed | Skipped | Suite before | Suite after |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

## 2. Environment

- Target for each suite, the class (E0 or E1), and how it was classed from the actual configuration (host, account, connection string).
- Guard for each suite that writes. Test credentials used, by name only.
- Shell and operating system.
- Data for any volume test: its origin (Data's synthetic or masked set), the masking proof it cites, and its size. Never production data.
- In a team run: the database or schema and the port each instance declared as claim resources.

## 3. Baseline

Failures that existed before the change, run on the candidate's base or before any test was added.

| Test id | Failure | Since | Tracked by (U-) |
| --- | --- | --- | --- |
| | | | |

## 4. AC-to-test map

| AC- or rule | Critical | Test ids | Level | Oracle (AC-, rule, contract, verified behavior) | Status (PROTECTED, CHARACTERIZATION, GAP) |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

A behavior with no source is not in this table. It is a U- listed in section 9.

## 5. Runs

| Level | Command | Working directory | Exit code | Time | Result (PASS, FAIL, UNKNOWN) | Full log |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

Paste the output tail (at most 40 lines) under each run that failed. A hung or cut-off run is UNKNOWN.

## 5a. Delivery-gate tests

One row per test a triggered gate needed (references/test-selection.md, section 1a). Write "N/A, gate not triggered" for a gate the change did not trigger, with the reason.

| Gate | Contract id (MG-, TS-, FL-, DP-, pipeline stage) | Test ids | Phases, signals, states or versions covered | Data set (origin, masking proof, size) | Result | Left untested or mocked |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

For a migration: old code on the new schema, new code on the old, the idempotent re-run, the reverse or recovery path, and the timing at volume. For a flag: the ON, OFF and evaluation-failure states. For a signal: the labels and the redaction, and the alert fired into a non-paging sink. For an upgrade: the baseline suite on the old graph and on the new. A test that asserts against a mock of the signal, state or migration is listed as mocked and is not counted as covering its gate.

## 5b. Team run

Only when TEAM is on. Otherwise write "not a team run".

| Instance key | Claim key | Module | Section returned (yes or no) | Tests added, changed, removed, skipped | Footprint inside the claim (yes or no) |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

Sections returned: N of M. The integration candidate the tests ran on, and its anchor. The tamper check and the falsifiability export ran over the union of all instances' test paths: yes or no. The Tested flag is proposed once, on the integration candidate, never on a slice.

## 6. Falsifiability record

Each new test was shown to fail when the behavior is absent or broken, on an isolated copy.

| Test id | Method (base revision, mutation) | What was broken or which revision | Failing output (the assertion, not a setup error) | Passes on the candidate |
| --- | --- | --- | --- | --- |
| | | | | |

For a regression test: proof that it fails without the fix and passes with it. Scratch copies deleted: yes or no.

## 7. Tamper check

The diff of the test paths in the footprint, including tests others changed.

| Check | Found | Count | Owner D- if it stands |
| --- | --- | --- | --- |
| Removed test files or cases | | | |
| New skip, only or expected-failure markers | | | |
| Loosened matchers or thresholds | | | |
| Regenerated snapshots or baselines | | | |
| Visual or accessibility baseline changed | | | |

## 8. Failures and triage

| Test id | Candidate | AC- | Class (test defect, product defect known cause, product defect unknown cause, ambiguous criterion, missing seam, environment) | Route (skill and item id) | Rerun alone, both results |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

Flaky and quarantined tests: test id, the U-, the reason, each rerun with its result, and whether the test covers an AC or a critical item. In a team run, a failure seen only when instances ran together is listed with its rerun alone and the shared fixture, database or port suspected, and each failure carries the claim key of its partition.

## 9. Gaps

| Gap (criterion, rule or failure path with no test) | Reason | Risk | Critical | Closed by (test id or D- id) or listed |
| --- | --- | --- | --- | --- |
| | | | | |

Mocked behavior: what is doubled, at which boundary, and the contract test that guards it. Coverage percentage, if the project produces one, goes here with the label "not a measure of quality".

## 10. Handoff to Verify

- What the tests protect, by AC-.
- What is untested or mocked, for Verify to exercise on the real system.
- Passing tests are never verification.

## 11. Owner decisions

Each waiver, accepted exception or accepted gap, with its D- id, the owner's words in short and the risk that follows. The gate is shown as WAIVED with that id.

## 12. Result

The Result block of common-contract.md, section 5, as returned to the caller.
