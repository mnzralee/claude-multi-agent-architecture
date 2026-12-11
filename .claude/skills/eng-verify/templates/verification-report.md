# Verification report: <feature or candidate>

Template for VERIFICATION_REPORT. Copy it to the path the project's artifact map binds (default `reports/verification-DATE.md` under the state root). Fill every field. Write UNKNOWN for a field you could not establish, and never leave one blank. The report is a SNAPSHOT: write it once, never edit it, and let a newer report replace it and link back. Shared references named below (common-contract.md, risk-and-gates.md, state-model.md, epistemic-model.md) are in the eng skill's references folder.

```
schema: 1
version: 1
status: proposed anchor <candidate anchor> <YYYY-MM-DD>
based-on: REQUIREMENTS@<version>, PROJECT_SCOPE@<version>, UIUX_SPEC@<version or none>, test report <path or none>, domain artifacts@<version> (only for a triggered conditional gate)
refs: F-<id>, AC-<ids>, V-<ids>, MG-, TS-, FL- or DP- ids of any domain check
supersedes: <earlier report path, or none>
```

## 1. Run

| Field | Value |
| --- | --- |
| Called by | the owner, or eng (WF-NNN) |
| Tier and reason | T0 to T3, and why |
| Independence | L0 (T0 smoke check only), L1 (fresh context, verifier agent), or L0 accepted by D-<id> |
| Attended or unattended | |
| Instance and claim | a single run, or the instance key and claim key when TEAM is on (WF-NNN/verify-1) |
| Conditional gates triggered | DATA, DELIVERY, DEPENDENCY, OBSERVABILITY, ROLLOUT, each triggered or N/A with the plan's reason |
| OS and shell | |
| Capability probe | Tools read from the tool list: shell, browser automation, network, subagents. Each one missing, and the scenarios it blocks |
| Run window | start and end time |
| Scope of the run | the features and AC ids, and for a release run the release criteria |

## 2. Candidate

| Field | Value |
| --- | --- |
| Anchor | commit id, or the file-hash manifest when there is no version control |
| Candidate kind | a single candidate, or the integration candidate of a team run (anchor plus the union of footprints, and the merge log path). A slice candidate is never verified |
| Also pinned, only what the release carries | the artifact digest, the external infrastructure revision, the MG- ids applied to the target, the flag configuration version, each as exercised |
| Footprint | the paths the change touches |
| Changed outside the footprint | paths reported and not folded in, or none |
| Baseline at start and at end | unchanged, or what changed and what it made void |

## 3. Environment record

| Field | Value |
| --- | --- |
| Class | E0, E1, E2 or E3 |
| How it was classified | the host, account or connection setting read, by name and never by secret value. Unresolved means E3 |
| Target host | |
| Build anchor served | how it was tied to the candidate (version endpoint, build hash, start time after the last footprint change) |
| OS and tool versions | |
| Config and flags | names and values that are not secret |
| Data state | migration head, seed, test accounts used by role name |
| External services | each one as real, sandbox or mocked |
| Difference from production | each difference, and what it limits a PASS to prove |
| How it was started, and by whom | the command, the process id, or "already running, confirmed serving the candidate" |

## 4. Side effects and approvals

| Scenario | What it can touch | Neutralized by | Result |
| --- | --- | --- | --- |
| V-<id> | money, message, deletion, third-party call, queued job | sandbox credentials, mail sink, synthetic data, flag | neutralized, or BLOCKED because it cannot be |

Approvals relied on, each a D- id with the action, target and cost it names, or "none needed".

## 5. Promised inventory

| Promised item | Source | Entry path | Scenario | Status |
| --- | --- | --- | --- | --- |
| screen, flow, endpoint or command | FEATURE_INVENTORY, UIUX_SPEC or API_CONTRACTS, with id | menu, route or trigger | V-<id> | PASS, FAIL (missing, or no entry path), UNTESTABLE or BLOCKED |

Exposed by the running system and not promised (from its own navigation, route table, API description or help output): list each with where it was seen. Each is unexpected behavior on the inventory row.

## 6. Coverage check

The AC ids in the requirements record must equal the AC ids in this report, compared by command and not from this report's own summary. Git Bash, using the id pattern the project uses:

```
grep -ohE 'AC-[0-9]{3,}' REQUIREMENTS_FILE | sort -u > scope-ids.txt
grep -ohE 'AC-[0-9]{3,}' THIS_REPORT | sort -u > report-ids.txt
comm -23 scope-ids.txt report-ids.txt | wc -l
```

Record the command, the output, the count of ids in each file and the uncovered ids. Uncovered must be 0. An id with no row means the VERIFICATION gate is not passed.

Only when a conditional gate is triggered, run a second count over the domain ids named in the change's domain artifacts (MIGRATION_PLAN, TELEMETRY_SPEC, the flag registry, the dependency inventory, RELEASE_RUNBOOK), and record it beside the first. The AC- command above is unchanged and stays the gate's count. In a team run the lead verifier does both counts in code, against the ids the merged claims serve.

```
grep -ohE '(MG|TS|FL|DP)-[0-9]{3,}' DOMAIN_ARTIFACT_FILES | sort -u > domain-ids.txt
grep -ohE '(MG|TS|FL|DP)-[0-9]{3,}' THIS_REPORT | sort -u > report-domain-ids.txt
comm -23 domain-ids.txt report-domain-ids.txt
```

Each id printed is either given a row (NOT RUN or BLOCKED, with the cause) or listed as N/A with the reason.

## 7. Scenarios

One record per V- scenario. A scenario whose steps or expected result change gets a new V- id that names the one it supersedes.

```
V-<id>   AC ids: <ids>   supersedes: <V- id or none>
title:
preconditions:
data:
steps:
expected result (copied from the criterion):
domain source (only for a check from a delivery skill): the approved AC- or need-level R- id, and the MG-, TS-, FL- or DP- id with its version
trigger and observation window (only for behavior over time): manual run, dry-run flag, shortened interval or injected clock; window; side effects allowed
metric, threshold and number of runs (only for output that varies): agreed with the owner in D-<id>
```

## 8. Runs

One record per run of a scenario.

```
V-<id> run <n>
requirement: <AC id and its wording; for a domain check, the approved AC- or R- id and the MG-, TS-, FL- or DP- source with its version>
environment: <class, and the target as in section 3>
scenario: <title>
action: <what was done, with the command or the exact steps>
expected result: <expected behavior>
observed result: <actual behavior>
evidence: <type: command with exit code, request and response, UI capture, database state, log excerpt, inspected file> | location: <path> | command: <command, working directory, exit code, time, last 40 lines or the path of the full log>
deviations: <observed against expected, or none>
missing behavior: <required and absent, or none>
unexpected behavior: <present and not required, or contradicting a criterion, or none>
status: PASS | FAIL | BLOCKED | UNTESTABLE | NOT RUN
severity: <CRITICAL, HIGH, MEDIUM, LOW or INFO, for FAIL only>
route: <skill and item id, for a non-pass>
build anchor: <commit id or manifest>
claim key: <the partition's claim key, TEAM only, so a finding routes to its partition>
timestamp: <ISO time>
run by: <Verify, or the owner from the checklist>
```

For output that varies, add the observed rate, the run count and the seeds. For a flaky result, add the number of reruns and the rate. A row that could not run states the cause, and what would unblock it.

## 9. Acceptance-criteria status

One row per AC id, from the requirements record.

| AC | Status | V- scenarios | Evidence location | D- acceptance | Open item |
| --- | --- | --- | --- | --- | --- |

Counts by status: PASS n, FAIL n, BLOCKED n, UNTESTABLE n, NOT RUN n, of a total of n AC ids.

Conditional-gate evidence, one row per triggered gate. Verify supplies the runtime evidence. The domain skill's proving artifact cites it, and no flag is set by it.

| Gate | V- scenarios | Class run in | Approved id and domain source | Status counts | Open item |
| --- | --- | --- | --- | --- | --- |

## 10. Defects discovered

| V- | Severity | Expected versus observed | Reproduction | Route and item id | Blocks |
| --- | --- | --- | --- | --- | --- |

## 11. Blocked, untestable, not run and owner-run rows

For each: the cause, what would unblock it, who decides, and the D- acceptance when the owner gave one. For each row run by the owner from a checklist, name who ran what and when.

## 12. Teardown ledger

| Created | Where | Removed or remaining | How, or where it remains |
| --- | --- | --- | --- |

Records, accounts, files and processes Verify created, and servers it started (by recorded process id). Evidence redaction: state that stored evidence was checked, and name where any secret or personal data was seen instead of quoting it.

## 13. Recommendations for rework

What to change and which skill owns it, with the row it comes from.

## 14. What the runtime can and cannot prove

State the limits: the environment class, the data used, what was mocked, and what this report does not establish. For a production change, state the observation window, the read-only credential class and that no write was made.

## 15. Unresolved

Open U-, D- and C- items, blocking ones first.
