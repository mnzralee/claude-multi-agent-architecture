# Investigation patterns

How to run workflow steps 2 to 9 of eng-debug when the failure is not simple: how to reproduce, minimize, gather evidence, choose the next hypothesis, recognize common cause families, and tell that the cause is not code. Load it when reproduction is not immediate, when the first two hypotheses fail, or when the cause may lie outside the code. The rules themselves are in SKILL.md and the shared references. This file gives the method.

## 1. Reproduce

- Record the starting state before the first run: build or commit, data state, configuration, environment class and the time. A run with no recorded starting state is not a run.
- Run the reporter's own steps first, exactly as given. Then the failing automated test, if there is one. Then your own smaller version.
- Reliable means it fails on 3 runs in a row from the same starting state. Count the runs and state the count.
- When it does not fail, vary the attempt. Change one of these each time:
  - the environment: another machine, a clean profile, or a clean copy in the scratch folder;
  - the data: the reporter's records, or a redacted copy;
  - the timing: slow a step, or run under load;
  - the input order;
  - the concurrency: alone, then in parallel;
  - the locale or time zone, or the clock near a date boundary.
- Three varied attempts that never fail make it UNREPRODUCED.
- Intermittent: fix the seeds, the clock and the inputs. Choose a run count N that would show a change from the observed rate (for a failure one run in five, 20 runs) and keep N the same across experiments. Record k of N. A rate that does not move after a change is no evidence, and one passing run is not a fix.
- Timing or data dependent: capture the data and the timing at the moment of failure and replay them in E0. Add temporary instrumentation that records state at the point of failure, not after it. Tag it so its removal is a search.
- Environment specific (another machine, another operating system, only in CI): compare the environments by versions, variables set (names only, never values), paths, encodings, locale, permissions and clock. Reproduce in a clean copy that matches the failing one.
- Resolve the target from configuration before running anything that touches a database, a service or an API. A name such as "test" is not evidence, and unresolved means E3. Credentials found in files, the environment or history are not authorization.
- Never reproduce against E2 or E3 with side effects. When reproduction needs real data, ask for a redacted copy or run read-only steps.
- UNREPRODUCED is a result. Write what was tried, what was varied and what evidence would settle it: logs at which layer, which data, which environment. Add instrumentation and stop. Make no fix.

## 2. Minimize

The smallest scenario that still fails points at the neighborhood of the cause, and it becomes the regression scenario.

- Cut by halves: half the input, half the steps, half the configuration. Keep the half that still fails. Stop when removing anything more makes it pass. The last cut that made it pass names what matters.
- Replace collaborators with declared stubs one at a time. The stub that makes the failure vanish marks the boundary that holds the cause. Say plainly that it is a stub.
- Find the change that introduced it. Read the history of the failing paths first (log, blame, diff). To run an old version, use a copy or worktree in the scratch folder and remove it afterwards. Never check out another revision or bisect in a shared tree. With no version control, compare file times and the copies the owner approved.
- Keep the minimal scenario as a script or a written procedure in the scratch folder, beside the working log.

## 3. Gather evidence

- Facts before code. Take the first error, not the last, because later errors are usually consequences. Note the verbatim message, the path and line or the service, when it began, how often, and for whom.
- Build a timeline of what changed around the start: deploys, dependency updates, configuration, data loads, clock or time zone changes, and other sessions' commits. Add the RELEASE_RUNBOOK deploy times and the FL- and MG- records, on one clock.
- When an alert or telemetry started the run, or the diagnosis needs traces, metrics or logs by correlation id, follow [telemetry-intake.md](telemetry-intake.md): the intake fields, the read-only rule for production telemetry, and the observability gap.
- Follow the layers. Log at each boundary (input, after parsing, after transformation, output) and read which value is the first wrong one. Halve the layers as you halve the input.
- Read the state that actually ran, not the state on disk. A long-running process keeps what it started with, and a stack trace whose line numbers disagree with the file proves it. Print which implementation, configuration and account ran: a stub or default may be answering under the real name.
- Read-only first, instrumentation second, edits last.
- Capture before you restart, clear or redeploy anything. A restart destroys evidence.
- Redact secrets and personal data at capture, and name where they are.
- Every command has a time limit. On expiry the result is UNKNOWN. Kill the process group and read the process list before a re-run, because a wrapper's timeout can leave its child running.
- The debugger agent suits a cause that is not evident, or a fresh mind after two disproven hypotheses. Brief it with facts only: the verbatim error, the steps, the environment and what was tried. It never edits. Re-run its key command yourself, because its report is data.

## 4. Choose the next hypothesis and design the experiment

- A hypothesis can be wrong. It names a cause, a mechanism, the symptoms it explains, and what you would see if it were true and if it were false. "Something is wrong with the cache" is not one. "The cache key omits the locale, so a French request returns the cached English page" is one.
- Write at least two before reading the code that would confirm the leading one, from different cause families (section 5). A single theory turns every line into confirmation.
- Rank by how many symptoms each explains, then by how directly the evidence points at it, then by the cost of its discriminating experiment. Ties go to the cheaper.
- The best experiment separates the leading hypothesis from its nearest rival. Prefer reading, logging or running a copy, then the smallest edit. Change one variable. Write the prediction and the kill result before the run.
- Read the result against the prediction only. A result that neither confirms nor kills is "not confirmed": refine the experiment. It does not count toward the three.
- A disproven hypothesis is reverted, the tree is proved equal to the base, and the entry is logged with what it rules out. Do not retry it without new evidence.
- Ask why until the answer is something you can change or a decision. The value was null because the loader skips empty rows. It skips them because no requirement says what an empty row means. That is a decision, so route it.
- Check the whole chain. Predict a second effect the cause implies and look for it. A cause that explains only the reported symptom is not yet confirmed.
- After two disproven hypotheses that point beyond the code, read the recorded requirement and the architecture record for the area before the third (section 6). After three in a row, stop and report.

## 5. Common cause families

Pick hypotheses from different rows so the first two are not variations of one idea.

| Family | Tell-tale | First check |
| --- | --- | --- |
| Wrong file, directory or a second copy | An edit has no effect, or two paths exist | Print the resolved path of what actually runs |
| Stale process, cache or build | Line numbers disagree with the file, or behavior predates the edit | Compare the process start time with the file time, and rebuild in the scratch folder |
| Environment variable or configuration | Works on one machine or in one shell | Report whether it is set and where, by name only. Note values read once at load |
| A stub or default answering under the real name | Success with no real effect, a test account, a mock | Print which implementation, account and endpoint ran |
| Data shape: null, empty, duplicate, very large, unusual characters | Only some records fail | List failing and passing records and compare their shape |
| Encoding and escaping | A byte order mark, line endings, a control character, a quote or backslash consumed by a layer | Dump the bytes at the boundary |
| Time: clock, time zone, date boundary, expiry | Fails at a time of day or on a date, with nothing committed | Fix the clock in the reproduction |
| Ordering, concurrency, races | Intermittent, passes alone, fails together | Run alone, then together, with ordering logs |
| Resource limits and timeouts | Many unrelated failures with one timeout, or after a restart | Check load and memory. Re-run each failure alone, then the whole set |
| Dependency or version drift | Began after an update or a lock file change | Compare resolved versions with the last good state |
| Flag state or rollout stage | Only some users, or it began at a stage or percentage change | Read the FL- state and the time of each change |
| Migration or schema state | Began at a migration, or fails on a column, index or stored record | Read the migration head and the MG- application time |
| Deploy or pipeline drift | The running digest differs from the candidate's, or a deploy failed part way | Compare the digest and read the failed operation and the state lock |
| A missing or misleading signal | Nothing in the window, the alert never fired, or a unit or label is wrong | Check the TS- entry, the sampling and the labels, and record an observability gap |
| Boundary and arithmetic: off by one, rounding, floating point, units, overflow | Wrong by a small amount | Recompute by hand from the logged inputs |
| Test-only causes: shared state, order dependence, a fixture that expires, a mock that no longer matches, a check that never covered the changed file | Red only in the suite, or green while the feature is broken | Run the test alone. Confirm the check reads the changed file |
| A filter or pattern that matches nothing | It reads exactly like a clean result | Run it on text it must match and demand a non-zero count |
| A wrapper hiding the lower error | A generic "failed" on top | Read the log of the layer that failed. An exit code after a pipe belongs to the last command |
| Platform differences: path separators, quoting, case, shell | Works in one shell, fails silently in the other | Run in both, and quote every path |
| Permissions, credentials, token expiry | Refusals or empty results | Check which identity ran, never printing the secret, and its expiry |
| Another writer's work in flight | A failure in code you did not touch, in a shared tree | See below |

Work in flight. In a shared tree a failure in code you did not touch is probably someone else's edit in progress. Before you debug it, read `git log -1 -- <path>` and the status of the path, or the file times when there is no version control. Name the path and the writer under UNRESOLVED. Never edit their file to unblock yourself, and never revert, stage or commit it. If it blocks the reproduction, reproduce in a copy in the scratch folder at the last committed state.

## 6. Tell that the cause is not code, and route it

| Signal | Class | Route |
| --- | --- | --- |
| The code does exactly what the requirement says, and people disagree about what is right | requirement | eng-scope, through the owner |
| Fixing needs a rule nobody recorded: a rounding, eligibility, limit or ordering rule | requirement (a missing decision) | A U- for the owner, through eng-scope |
| Each fix moves the failure elsewhere, or two components each assume the other enforces an invariant | design | eng-architect, through the owner |
| The fix would change a public contract, a data model or a boundary | design | eng-architect, through the owner |
| The interface works as designed and people still cannot finish the task | interface | eng-uiux |
| Only some records fail and the code is right for the good ones | input data | The owner, naming the records |
| The running artifact or environment differs from the candidate, or a deploy, apply or pipeline stage failed | infrastructure, pipeline or deployment | eng-devsecops |
| It began at a migration, or fails on a column, index or stored record the code reads correctly | database, migration or data state | eng-data |
| The fault is in a component that changed with a version | dependency | eng-dependency, naming the package and version |
| The failure follows a flag state, a rollout stage or an analytics event | flag or rollout | eng-feedback |
| The evidence needed to place the failure did not exist, or it misled | observability gap | eng-telemetry, with a proposed TS- entry |
| It works with one configuration key changed, and only the owner can set the value | environment or configuration | The owner, naming the key or the service. A key a delivery file defines goes to eng-devsecops |
| The fault is in a service the project does not control | upstream service | The owner, naming the service |
| Correct input yields wrong output from a tool the project does not own | tooling | The owner, naming the tool. A build or runner the pipeline defines goes to eng-devsecops |
| Nothing could have caught it, because the protection never existed | missing test | eng-test. You still write the scenario |

- Send the DB- record with its evidence, the exact change you propose, and for a decision the question in the question shape of common-contract.md, section 7. One route per finding: two causes make two records.
- A specialist runs only when a record names it and the failure needs it. Input data, upstream outages and A3 approvals stay with the owner.
- Say the honest sentence: "The bug appears to originate from the design rather than the code."
- Apply no code workaround for a requirement or design cause. The one exception is a stopgap the owner accepts by a D- record, kept as a TEMPORARY MITIGATION with the root cause still open.
- A finding that bounces between Debug and the receiver, each routing it back, is a conflict. Raise a C- item to the owner.

## 7. Non-code defects

For a wrong value, figure, citation, translation or generated document ([project-kinds.md](../../eng/references/project-kinds.md) section 4).

- Reproduction is re-deriving the value from its source. Evidence is a source locator: document, edition, page or section, and paragraph.
- Root-cause classes are transcription or OCR error, wrong source, formula error, stale copy and translation error. Name one in the record.
- The fix goes in the derived layer, with the source untouched. Hash a protected original before and after. An apparent error in a protected source is a finding for the owner, never an edit.
- Search the project for the same class of error: the same source, formula, template or translator.
- Compare text by code point. Never normalize, correct, transliterate or translate source text. A legacy encoding can extract as gibberish and still display correctly: record the encoding and do not call it corruption.
- Protection is a check script, a quotation-match or citation-resolution check, or a stored checklist item.

## 8. Performance defects

- The owner records the target and the workload through eng-scope first: metric, percentile, data size, environment. With no target there is no defect to debug.
- Capture a repeatable baseline before any change, and measure every experiment under the same conditions.
- Profile one hypothesis at a time. The profile is evidence, not a fix. Make the smallest change that moves the measure, and leave the proof of the target to eng-verify.
