# Test selection

Load this when you choose test kinds and levels, choose the tests a triggered delivery gate needs, judge a test's strength, handle a flaky test, set up test data, or triage a failing test. SKILL.md holds the rules. This file holds the lists and the detail behind them. Shared definitions (critical, blast radius, tiers, environments) are in ../../eng/references/, and this file points there and does not repeat them.

## 1. The ten kinds of test

Choose the mix by risk and responsibility. Every kind below is a candidate. Pick the ones the change and the tier call for.

| Kind | Protects | Fits when | Avoid or add when |
| --- | --- | --- | --- |
| Unit | One function or class: rules, calculations, parsing, state transitions | Pure logic, a business rule, a boundary value, a small failure path | The unit only wires other units together. Test the wiring one level up |
| Component | A module, a screen part or a service with its own collaborators, dependencies at the edge doubled | Behavior that spans several units but not the outside world | It needs the real database or network to mean anything. Use integration |
| Integration | Real collaborators working together: code with its database, queue, file system or another module | Where a double would hide the behavior: queries, transactions, serialization, ordering | It could be a unit test. Keep it narrow and fast |
| Contract | The agreement at a boundary: request and response shapes, events, file formats, public exports, error codes | A public contract changed, a double stands in for a real dependency, or two teams or services meet | The contract is not recorded anywhere. Ask Architect or Scope for its source first |
| API | An endpoint or command surface end to end through its interface: routes, auth, status codes, errors, idempotence | A service or a command-line tool with a public surface | It repeats the contract tests with no new behavior |
| Database | Schema, constraints, migrations (forward and reverse), queries, data integrity. A migration is tested in both version pairs (old code on the new schema, new code on the old), re-run for idempotence, and timed at volume (section 1a) | A data model changed, a migration was written, an invariant lives in the schema | It needs production data. Use Data's synthetic or masked set on a disposable instance (section 6) |
| End-to-end | A critical user or system journey through the real interfaces | The main journeys only: they are slow and brittle | It checks detail a lower level can check. Keep few |
| Regression | A defect that was fixed, kept fixed | Every fixed bug, when practical, at the lowest level that fails for the right reason | The level is too high to fail for the right reason. Move it down |
| Property or invariant | A rule that must hold over a whole range of inputs: round trips, ordering, conservation, idempotence | Parsers, calculations, state machines, anything with a clear invariant, where valuable | No invariant can be stated. An example test is better |
| Performance or security | Speed, load and resource use against a recorded target. Authorization, input handling, secret exposure | When warranted: a recorded target or a named risk. Required at T3 for recorded targets | No target or workload exists. Ask before you invent one. Follow section 8 for targets and caps |

## 1a. Tests a triggered delivery gate needs

The ten kinds above are the owner's list. A conditional gate (DATA, DELIVERY, OBSERVABILITY, ROLLOUT, DEPENDENCY) adds tests aimed at its contract, and a team run adds one more. Each is built from the kinds above and is picked by the gate that fired, read from the footprint and the frozen contract, not from the request. They are recommended at T1 and required at T2 and T3, with one exception: at T1 the DATA tests are required when data can be lost ([risk-and-gates.md](../../eng/references/risk-and-gates.md), Gates by tier). Data can be lost means a destructive change to stored data, a backfill or transformation that rewrites existing values, or a change to retention or to the backup and restore path. UNKNOWN counts as yes. A purely additive nullable structure does not. A gate that is not triggered is N/A, so write none of its tests.

| Test | Gate and contract | What it asserts | Shown to fail by | Data and environment |
| --- | --- | --- | --- | --- |
| Migration and rollback | DATA, MG- and its phase | Old code on the new schema and new code on the old, for each expand, backfill, switch and contract phase. A re-run gives the same result. The reverse or forward-recovery path restores the state. Counts and one integrity check before and after. Timing and lock duration at volume | Break the reverse step or the idempotence guard in a scratch copy, or run the old code against the migrated schema | A disposable database in E0 or E1, named per instance. Data's set at the volume Data names |
| Pipeline and policy | DELIVERY | The pipeline definition validates and lints. Policy-as-code rules pass, and reject a planted violation. The plan snapshot shows no unintended destroy. A stage command exits non-zero on failure | Plant a violation or a destroy in a copy of the definition | Local only. Never apply. Applying and wiring a job into CI stay with eng-devsecops |
| Telemetry and alert | OBSERVABILITY, TS- | The behavior emits the TS- signal with the expected labels. Personal and secret fields are redacted. A log carries the correlation id. The alert rule fires on a synthetic failure into a non-paging sink | Remove the emission or a label in a scratch copy | E0 or E1. Take the signal from the real emission, never from a mock |
| Flag state | ROLLOUT, FL- | The ON, OFF and evaluation-failure states, each with its AC id. The safe fallback on failure. Event payloads. The consent-denied path. Flags that interact in one code path | Flip the default or drop the fallback in a scratch copy | A local flag provider, or a double for the vendor plus one contract test. Never change a flag in a real environment (A3) |
| Dependency-update regression | DEPENDENCY, DP- | The baseline suite on the old graph and again on the new, with the same failures only. Tests of behavior the changed package can touch: the API as the project uses it, serialization, parsing, error types. An install-and-import check for a library | Mutate the touched call in a scratch copy | Local or E1. The old and new versions are recorded. Passing tests do not prove the upgrade |
| Contract between instances | A frozen contract between two partitions of a team run | A consumer-side and a producer-side test of the contract shape at the version in the based-on line: API, events, schema, flag key, signal name or package version | Change the shape on one side in a scratch copy | The integration candidate. A Result built on an older contract version is STALE |

Rules for all of them:
- They protect. They do not prove the gate. The gate's proof stays with its owner (the MG- run output, DELIVERY_REPORT, the TS- entries, the FL- record) and Verify exercises the real system.
- Test edits none of the files under test. A defect in one goes to its owner with the failing test attached ([interaction-matrix.md](../../eng/references/interaction-matrix.md), section 3, From Test).
- Each carries an AC- or a contract id in its name, so the AC-to-test map and the gate can both find it.

## 2. Choosing the level

1. Ask what would break, and for whom. Name the behavior, its caller and its oracle.
2. Try the lowest level first: the smallest test that fails for the right reason if the behavior is absent or broken.
3. Move up a level only when the lower one cannot see the behavior. Two signs: the behavior lives in the interaction (a query, a transaction, a serialized message), or a double at the lower level would hide it.
4. Where a test uses a double, add an integration or contract test that exercises the real interface once. A double is a claim about the outside. Something must check that claim.
5. Keep the number of high-level tests small. They protect journeys. They do not carry detail.
6. Prefer a test that reads like the requirement. The name states the behavior and the AC- it covers.
7. If no level can reach the behavior because the design has no seam, that is a finding for Architect. Route it. Do not patch it with a test that reaches into private state.

A test is at the wrong level when it fails for a reason other than the behavior (a missing import, a setup error, a timing race) or when it passes with the behavior removed.

## 3. What to prioritize

Prioritize these, in the order the owner's tier and critical tags rank them:
- business-critical behavior;
- high-risk boundaries;
- regressions;
- permissions and security;
- data integrity;
- failure paths;
- edge cases;
- integration contracts.

Tests should protect:
- public contracts;
- important business rules;
- critical workflows;
- failure behavior;
- regression-prone areas.

Lower value, and often not worth a test: getters and setters, framework behavior, private helpers already covered through their caller, code that only forwards a call, and copies of the implementation written as an expectation.

## 4. Mix by surface

The test form for each kind of project is in ../../eng/references/project-kinds.md, section 2 (Proof side) and section 4 (work that is not software). Read the row for the project's kind. In short:
- A web or desktop application: the lowest useful level, plus a few end-to-end flows.
- A service or API: contract tests against the schema, plus error and auth paths.
- A command-line tool: golden output and exit-code tests, stdin and stdout cases.
- A library: a consumer-style contract test, and an install and import check across the supported runtime versions.
- Mobile: unit tests, and device or emulator flows marked owner-executed and NOT RUN where the environment lacks them.
- Data, machine learning, notebooks, spreadsheets: data-validation, schema and lineage checks, fixed seeds, recorded tolerances, and an evaluation set whose metric and threshold the owner sets. Notebooks re-run top to bottom. Spreadsheets recompute their formulas.
- Infrastructure or configuration: syntax and schema validation, lint, policy checks, a reviewed plan or dry run, and a local or ephemeral environment where one exists. Applying beyond E0 or E1 is not Test work.
- Documents and content: the checks listed in SKILL.md under Projects that are not software.

## 5. Oracles

An oracle is where an expected value comes from. In order of strength:
1. An approved AC- or business rule (INTENDED, DECIDED).
2. A recorded contract: API_CONTRACTS, a schema, a standard the owner named.
3. Behavior the owner accepted as intended by a D- (INTENDED, DECIDED at that anchor).
4. Behavior verified on the real system by Verify (AS-BUILT, OBSERVED).
5. Current behavior of the code only. This is CHARACTERIZATION (AS-BUILT, OBSERVED, not INTENDED).

A value with no oracle at all is a missing decision. Record a U-, do not test it, and do not ask the owner unless it blocks.

Two guards against locking in wrong behavior:
- Write the expectation from the oracle before you run the code, then compare. A value copied from the output is at most level 5.
- A characterization test carries the label in its name or a comment. When a legitimate change breaks it, that is a behavior change: MATERIAL ones go to the owner by a D-, non-material ones are recorded and the test is updated.

## 6. Test data and isolation

- Classify the target first (../../eng/references/risk-and-gates.md, Environments and side effects). Read the suite's configuration, setup hooks and fixtures. Resolve the host, account and connection string. A name such as "test" is not evidence. Only E0 or E1 with test credentials. Unclassifiable means E3, so stop and ask.
- A suite that writes gets a guard that aborts before the first write if the host or database is not a known test target. The guard reads the resolved configuration, not the name.
- Fixtures are synthetic and small. Never copy production data, and never keep personal data or a secret in a fixture. Name where a secret sits.
- Volume is the one exception to small. A migration timed at production size, a query plan or a load test uses only Data's synthetic or masked set, in E0 or E1, with Data's masking proof cited in the report. Never build a masked set from production yourself, and never use one that has no proof. If Data has supplied none, route to eng-data.
- Each test sets up its own data and cleans up after itself, or runs in a disposable instance or transaction. Tests do not depend on each other's order or leftovers.
- In a team run each instance declares its own database or schema and its own port as claim resources, and shares none ([team-mode.md](../../eng/references/team-mode.md), section 6, Resources). Shared fixtures, setup files and snapshot baselines have one writer, the Test lead ([team-instances.md](team-instances.md)).
- Control time, randomness and identifiers where the behavior depends on them: a fixed clock, a fixed seed, generated ids. Record the seed.
- External effects (payments, email, messages, deletion, paid model calls) go to a sandbox or a double, never a real service. A metered call is costed first, with a cap. An unattended run spends nothing.
- An end-to-end suite that needs a server uses the one the profile assigns. Never start or stop a server the project assigns to another role. Record the id of each process you start and stop it by id.

## 7. Flaky tests

Flaky means different results on a rerun of the same code and the same inputs.

1. Do not retry to green. A rerun is evidence, not a repair.
2. Re-run the failing test alone on the same code and inputs. Record each result. Two different results on the same code make it flaky.
3. Before you call a failure environmental, separate it from congestion. Re-run the one check alone. A full suite can fail from load alone, and the single check then passes. Record both results and say which cause the evidence supports. Never call a failure environmental with no rerun.
4. A flaky test is reported with its rerun evidence and quarantined only with a U- that gives a reason. The test carries a marker that names the U-, so the quarantine is visible in the code as well as the report.
5. A quarantined test that covers an AC or a critical item is an exception under the TEST gate. It passes only with the owner's D- record.
6. Route the cause. A failure of unknown cause goes to Debug with the flaky test as the reproduction. Common causes to name in the brief: shared state between tests, timing and sleeps, ordering, real clocks, real network, resource limits, unseeded randomness, and a database, port or fixture shared between parallel instances. A failure seen only when instances run together is checked for that last cause before it is called flaky, and a shared resource is reported to the orchestrator as a claim defect.
7. Never delete a flaky test, and never widen its timeout or loosen its matcher to hide the flake. Both are weakened assertions.

## 8. Load, fuzz and security tests

- State the rate, concurrency and duration caps before the run, in the report.
- Use destructive payloads only against disposable data.
- Target only hosts the owner designated. Never probe a host the owner has not designated, and never a third-party service. If the ownership or class of the target cannot be established, stop.
- A load test is a metered action where it uses billed resources. Cost it first.
- A performance test needs a recorded target and workload: metric, percentile, data size and environment. Without them, ask Scope for the target. Do not invent a threshold.
- Keep vulnerability details and any secret out of shared artifacts until release. Name the location of a secret, never its value. A live exposure found is a stop-the-line event (../../eng/references/risk-and-gates.md, Stop the line).

## 9. Interface, snapshot and baseline tests

- The list of UX invariants and their test levels comes from eng-uiux, in its handoff to Test. Typical carriers: keyboard access, focus order, reduced-motion behavior, contrast and responsive layout. You choose the level and write the tests. You do not decide the invariants.
- A golden file, snapshot or baseline is read before it is kept. Each change to one is traced to an AC- or a D-.
- A visual or accessibility baseline changes only with recorded eng-uiux or owner approval. It counts as a weakened assertion, like a deleted test. An automatic update-snapshots flag is never used.

## 10. Tamper markers to look for

When you read the diff of test paths, look for these. Each hit is reported with counts and stands only with an owner D- record.
- A removed test file, a removed case, or a removed assertion.
- A new skip, only, todo, disabled, pending or expected-failure marker.
- A loosened matcher: an exact value replaced by "any", a range widened, a comparison changed from equal to contains.
- A raised threshold or timeout, a lowered count, a tolerance widened.
- A snapshot, golden file or baseline regenerated in the same change as the code it checks.
- A test body that no longer reaches the behavior: an early return, an unreachable branch, an assertion inside a callback that never runs.
- A double introduced where the real collaborator was used before.

## 11. Deciding not to test

Some behavior is not worth a test: framework behavior, trivial forwarding, code already protected through a caller at a better level. Say so in the report and leave it out of the gap list only when the reason is written. A gap in critical behavior never falls in this group. It closes by a test or by the owner's D- record.

## 12. Triage of a failing test

Load this when a test fails. Triage is reading the failure output, the test and the diff, and putting the failure in one class. Hypothesis testing is Debug's work. When the class is not evident, the cause is unknown, so route to Debug.

| The failure is | Route | It carries |
| --- | --- | --- |
| A defect in the test: wrong expectation, bad fixture, stale baseline | You fix your own test, and re-check its oracle | The change and the reason, in the report |
| A product defect with a known cause | eng-develop | Test id, candidate id, AC id, failing output |
| A product defect of unknown cause | eng-debug, with the failing test as the reproduction | The same ids |
| An ambiguous or untestable criterion | eng-scope | AC id, test id, candidate id |
| A missing seam or an untestable design | eng-architect | The same ids |
| The environment or infrastructure | eng-devsecops, when it is pipeline, infrastructure or environment configuration the project owns. The owner, through a U- naming the item, for anything the project does not control | Rerun evidence |
| A defect in a migration, pipeline, signal, flag or package file | The skill that owns the file (eng-data, eng-devsecops, eng-telemetry, eng-feedback or eng-dependency), with the MG-, TS-, FL-, DP- id or pipeline stage | Test id, candidate id, failing output. In a team run, also the claim key of the partition |

A route is a U- marked route: SKILL with status open, or an existing RF- or DB-. Its id goes in ROUTED TO. You never edit production code and never weaken an assertion to clear a failure.
