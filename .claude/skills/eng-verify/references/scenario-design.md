# Scenario design for verification

How Verify turns approved acceptance criteria into scenarios that exercise the real system. Load it at the criteria-to-scenario step, and again for a screen, for behavior that varies or happens over time, for a non-software deliverable, and for a check that comes from a delivery skill (section 9). The safety rules for running a scenario are in environment-safety.md in this folder. The shared references are in the eng skill's references folder.

## 1. From criteria to scenarios

- Every AC id gets at least one V- scenario. Its expected result is copied from the criterion, not from the code, the test suite or the implementer's summary.
- A scenario with no AC id is not run. A negative or adjacent scenario carries the AC id it protects, or the blast-radius item it guards.
- An AC that the requirements record marks as not testable, with a reason, is UNTESTABLE with that reason, never blank. Every other criterion is exercised on the real system, whatever kind of check the record names. A passing automated test is not the exercise.
- A criterion tagged critical (risk-and-gates.md, Critical) gets every category in section 2 that applies, and the most proof. At T3, adjacent regression reaches one more hop.
- A criterion that is not critical gets its main path, and a negative case where a failure mode is plain.
- Expected behavior that no criterion states is never invented. Record what the system did in the unexpected-behavior field of the row. If it is harmful, wrong-looking or surprising, raise a U- for the missing rule, for eng-scope to settle with the owner.

## 2. Categories to cover

| Category | What to run |
| --- | --- |
| Main path | The criterion's stated behavior, from the surface a user or a client really uses |
| Negative | Invalid input, boundary values, empty and oversized input, a repeated submission, an interrupted flow |
| Permission | Each role that matters, the role that must be refused, and missing or expired authentication |
| Error | A failed dependency, a timeout or a malformed response, forced by a safe route (environment-safety.md, section 5) |
| Adjacent regression | The behavior one hop around the footprint, and the original failure when verifying a fix |
| Data effect | The stored result, read from the store and not only from the response |
| Integration | Through a sandbox, a sink or a named mock. The report says which part was real |
| Complete workflow | The whole path from the first action to the final stored or delivered result |
| Deployment | The running digest equals the candidate's, the configuration read by setting name, health, and the deployed surface against the promised inventory. Section 9 |
| Migration | Compatibility at each phase, counts and checksums before and after, and lock time, run on a disposable copy. A shared store is A3 and never Verify's. Section 9 |
| Observability | The TS- signals are emitted with the expected labels, an alert fires on a synthetic fault into a non-paging sink, and a redacted sample holds no personal data. Section 9 |
| Rollout | The FL- states ON, OFF and evaluation failure, each in E0 or E1. The rollout percentage is never changed. Section 9 |
| Dependency | A clean install from the lockfile succeeds, installed versions equal the pins, and the SBOM matches the lockfile. Section 9 |

The last five rows apply only when the change touches that domain and the plan records its gate as triggered. Otherwise the plan's N/A line stands and nothing is asked for.

## 3. The promised inventory

- Build the inventory from FEATURE_INVENTORY (INTENDED facet), the UIUX_SPEC screen inventory, API_CONTRACTS and the commands in the run notes. Each item gets an entry path, a scenario and a status.
- The inventory scenario checks that each promised screen, flow, endpoint or command exists and can be reached the way a user or client would reach it. Typing a hidden address a user could never find does not count, unless the item is an endpoint by design.
- A promised item that is missing is FAIL, with the missing behavior recorded. Severity follows the harm test: HIGH when a criterion is violated, CRITICAL when the primary user journey is broken.
- Find the unpromised surface from the system's own listings: its navigation, route table, API description or help output. Do not scan or fuzz. Each exposed item that was not promised is unexpected behavior. Give it a FAIL row with a severity from its effect, and route it to eng-scope, which decides whether it is wanted. An exposed data or permission surface is judged by the harm test, not by the fact that nobody asked for it.

## 4. Screens and states

- Each promised screen needs an entry path (a menu, a route or a trigger), taken from the UI/UX handoff. A promised screen with no entry path is FAIL. A screen no user can reach does not exist for them.
- Each non-happy state (loading, empty, error, permission denied, partial) needs a safe way to force it: seed data, a flag, a throttled network or a role account, in a non-production environment. A state with no safe route is UNTESTABLE, with the reason.
- The design's validation criteria (viewports, focus order, keyboard use, responsive rules, accessibility behavior) are exercised in a real browser or device. Without one they are NOT RUN or UNTESTABLE. A criterion that needs real users stays a hypothesis and is never PASS.
- Verify exercises the design's validation criteria. The fifteen UX review categories belong to eng-uiux in review mode.
- A rendered screen does not prove the workflow is correct. Carry the workflow through to its stored or delivered result.

## 5. Behavior that varies

- Where output is non-deterministic (model-generated, randomized, time-dependent), the acceptance criterion states a metric or rubric, a threshold or tolerance and a number of runs, agreed with the owner. Verify never chooses the threshold.
- The report gives the observed rate with the run count and the seeds or inputs. One run, lucky or unlucky, is not a result.
- If the criterion lacks any of the three, that row is BLOCKED as ambiguous and goes to eng-scope, which asks the owner.
- A normally deterministic behavior that fails now and then is FAIL with its rate over a stated number of reruns. Route it to eng-debug when the cause is unknown.

## 6. Behavior over time

Schedulers, queues, daemons, retries, cron tasks and background workers cannot be verified by one action and one look.

- The scenario records the trigger method (a manual run, a dry-run flag, a shortened interval or an injected clock), the observation window and the side effects allowed under environment-safety.md, section 3.
- A scheduler with real side effects is triggered only in dry-run or in a sandbox. Otherwise the step is owner-executed from a checklist.
- Evidence is a timestamped log excerpt, and the queue or table state before and after the window.
- Reading the schedule is not verification of it. One manual trigger proves that trigger, not the schedule. Say which was done.
- Clear the jobs Verify enqueued, and list any that remain.

## 7. Work that is not software

- The real system is the deliverable in its delivered form. Use the Verify method for the kind in project-kinds.md, sections 2 and 4.
- Build the document and read it against the criteria. Resolve every citation to its source. Recalculate a spreadsheet. Export an asset and inspect it at target size.
- Import a built package in a clean consumer. Run a script on sample input. Read a plan or dry run for an infrastructure definition.
- Reading a source draft is not inspecting the deliverable. Build or render it first.
- The expected result is the acceptance statement. The evidence is the built output and the inspection notes, each with a locator: document, edition, page or section. A quotation matches its source exactly. Original sources stay read-only.
- Publishing an edition is an outward step, and it is never part of verification.

## 8. Verifying a fix

- Re-run the original failure, on the new candidate, with the same V- ids. Run the adjacent behavior too.
- Evidence taken before the fix does not carry over.
- Debug never certifies its own fix. Verify does, on the candidate that carries it.
- If the scenario that failed is worth keeping as an automated test, hand it to eng-test as a candidate test. Verify commits nothing.

## 9. Checks that come from the delivery skills

Load this section when the plan records DELIVERY, DATA, DEPENDENCY, OBSERVABILITY or ROLLOUT as triggered ([risk-and-gates.md](../../eng/references/risk-and-gates.md), Conditional gates). Verify supplies the runtime evidence. It does not pass a conditional gate or set a flag. The V- rows are what the domain skill's proving artifact cites.

### The expected result has one lawful source

- There is no second criteria source. A domain skill proposes a check (a migration window, a rollback rehearsal, an alert response time, a flag's OFF behavior, a license rule). Scope approves it as an AC- or as a need-level R- ([state-model.md](../../eng/references/state-model.md), Acceptance criteria). Then Verify may run it.
- The V- scenario cites that approved id, and beside it the source the domain skill wrote (the MG-, TS-, FL- or DP- id) with its version. The expected result is copied from the approved id and never from the domain artifact alone.
- A requirement with no approved target is BLOCKED, with a U-, and returns to the skill that wrote it. That skill proposes it to Scope. Verify invents no target and picks no threshold.
- The coverage command of the report stays over AC- ids. The domain rows are counted by the second command in the template (section 6).

### What each domain needs

| Domain | What Verify runs | Class it runs in | Evidence that counts |
| --- | --- | --- | --- |
| Deployment | The digest of the running artifact against the candidate's. The configuration by setting name. Health. The promised inventory walked on the deployed candidate. The rollback rehearsal: its recorded output re-read, and the previous version serving afterwards | E0 for a local target, where Verify may start the artifact itself. On a shared target the owning skill deploys and Verify reads and exercises it with test credentials | The two digests side by side, the environment record, health output, the rehearsal output with its exit code |
| Migration | Each phase in order on a disposable copy: the application and the previous version against the schema, counts and checksums before and after, lock time against the limit in risk-and-gates.md (Numeric limits), a repeat run, and the reverse step | E0 on a copy of the store, after a restore point (A2). A shared store is A3, run by Data. Verify reads the head and counts there, read-only | The migration head, counts, checksums, measured lock time, the reconciliation output |
| Observability | The scenario that should emit the TS- signal, and the signal read with its labels. A synthetic fault, and the alert firing into a non-paging sink. A redacted sample searched for personal data and secrets | E0 or E1 with a sink. A paging route or a new vendor destination is A3 | A timestamped log or metric excerpt, the sink capture, the sample search result |
| Rollout | Each state of the FL-: ON, OFF and evaluation failure, with the safe fallback observed. The abort step executed | E0 or E1, through the test flag configuration. Changing a flag, a targeting rule or a percentage in a real environment is A3 | The state observed, the FL- id and stage, the response |
| Dependency | An install from the lockfile in a clean folder, the installed versions against the pins, the lockfile unchanged afterwards, the SBOM against the lockfile, and the regression scope Dependency named | E0 in a disposable folder | Install output tail with exit code, the lockfile hash before and after, the SBOM and lockfile component counts with their denominators |

- Applying is never part of the check. Deploying to a shared environment, applying infrastructure, rolling back, migrating shared data, changing a rollout percentage or a credential, and sending real user data to an analytics vendor are A3 steps of the owning skill, per occasion ([environment-safety.md](environment-safety.md), sections 3 and 11). Verify checks the result.
- The executing skill never certifies its own step. Verify runs the check at L1 in a fresh context. At T2 and T3 the fresh verifier re-runs the scanner and the plan or dry run the delivery snapshot names, because the reviewer has no shell. At T3 a different scanner or tool gives L2 for these ([orchestration-mechanics.md](../../eng/references/orchestration-mechanics.md), Where each skill runs).
- Data taken from production, masked or not, is not Verify's input. Use synthetic data. A masked copy the owner designated is accepted only with Data's masking proof cited in the row, and copying it out of production is A3.
- Record what was exercised of what the candidate pins: the artifact digest, the MG- ids applied to the target and the flag configuration version ([state-model.md](../../eng/references/state-model.md), The candidate). A change to one of them voids only the rows that read it.
