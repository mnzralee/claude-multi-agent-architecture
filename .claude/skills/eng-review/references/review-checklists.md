# Review checklists

The questions to answer for each review category, the security and reliability lists, how to read beyond the changed lines, calibration for severity, the defect test worked through, three searches, the adaptations for other kinds of project, and the checklists for reviewing a scope, architecture or delivery artifact. Load this file at steps R2 and R4 of the workflow. Severity tests and blocking rules are owned by [risk-and-gates.md](../../eng/references/risk-and-gates.md) and are not repeated here.

## 1. How to use this file

- Every applicable category ends as FINDING (list the RF- ids), CHECKED (write the read or search behind it) or N/A (write the reason). No category is skipped silently.
- CHECKED states what you read. "Read src/x.ts lines 10 to 80 and its 3 callers" is evidence. "Looks fine" is not. A search that finds nothing proves only that the pattern found nothing: try a second pattern, or read the file.
- Scale to the tier (SKILL.md, Depth by tier). A lower tier changes how far you go. It never removes a category from the coverage table.
- Read the project's own review rules and roles first. Add only the checks they lack.
- The nineteen categories are the union of two source lists. The specification names fourteen, the master prompt names fourteen, and nine appear in both.
- The delivery lenses (delivery, data, dependency, observability, rollout) add lines inside these categories and open no twentieth one. [team-and-delivery-review.md](./team-and-delivery-review.md), section 1, maps each lens to its categories and lines.

| # | Category | Named in |
| --- | --- | --- |
| 1 | Scope compliance | both |
| 2 | Correctness | both |
| 3 | Edge cases | master |
| 4 | Architecture fit (master: architectural compliance) | both |
| 5 | Maintainability | both |
| 6 | Duplication | master |
| 7 | Unnecessary complexity | master |
| 8 | Security | both |
| 9 | Performance (master: performance risks) | both |
| 10 | Reliability | specification |
| 11 | Error handling | both |
| 12 | Data integrity | both |
| 13 | Test adequacy (master: test quality) | both |
| 14 | Observability | specification |
| 15 | Accessibility and UI concerns, when applicable | specification |
| 16 | Backward compatibility | specification |
| 17 | Technical debt | specification |
| 18 | Regressions | master |
| 19 | Accidental behavior changes | master |

## 2. Reading beyond the changed lines

A hunk that is right on its own can break behavior around it. Start from the blast radius ([common-contract.md](../../eng/references/common-contract.md), section 11) and go one hop out. At T3 go one more.

1. List the changed symbols and files. For each, search for its uses and read every call site that depends on the changed behavior: arguments, return values, error cases, ordering, side effects. State the count of call sites found and read.
2. A changed signature, default, return shape, error type or side effect makes every caller a suspect until read.
3. A changed schema, configuration key or stored format: read every reader and every writer. A changed event or message: read every producer and consumer.
4. Read the whole function, class or module around each hunk. An invariant set thirty lines above the hunk is invisible in the diff.
5. Read the tests that exercise the changed path, and the tests the diff removed or edited.
6. Read the documents and comments that describe the changed behavior. A mismatch routes to eng-document (a claim tied to this change) or eng-sync (standing context).
7. Surrounding reading can yield a finding in the changed code, or a finding in unchanged code that the change now breaks or exposes. That second kind is a regression and counts against the candidate.
8. A defect that already existed, that the change neither touches nor worsens, is not a finding against the candidate. Record it as INFO or as a debt U- item. It never blocks.
9. Paths changed outside the footprint by other work are reported. They are not reviewed and not folded in.

## 3. The nineteen categories

### 3.1 Scope compliance

- Trace every changed hunk to an AC-, a D-, or a necessary supporting edit (a test, a migration, a document). Each unmapped hunk is a finding: scope drift.
- Trace every AC- in scope for this candidate to code that implements it. An AC- with no implementation is a finding.
- Look for anything scope excluded, deferred or marked "do not build" appearing in the diff.
- Look for an invented business rule, an invisible default that changes a user-visible outcome, or a value with no source. Each is a missing decision: a finding routed to eng-scope, and a U-.
- Look for removed behavior that scope still requires.

### 3.2 Correctness

- Trace one realistic input through the main path against the AC-. Does the output match?
- Check conditions, comparisons, off-by-one, ordering, null and empty handling, types, units, rounding, time zones and encodings.
- Check that return values, side effects and state transitions match the contract and the business rule as recorded, not as the implementer read it.
- Check that comments, names and messages say what the code does.

### 3.3 Edge cases

- Empty, one, many and maximum inputs. Null, missing and malformed values. Boundary values on both sides.
- Duplicates, repeated calls, out-of-order events, partial input, very large input.
- Non-ASCII text, locale, time zone, daylight-saving changes, leap days.
- Absent permission, expired session, a deleted dependency, a second user acting at the same moment.

### 3.4 Architecture fit

- Do boundaries, layering and dependency direction match ARCHITECTURE and the D- ids in force? Do data access and contracts follow the data model, the API contracts and the value-source table?
- A departure not on the approved-deviation list is a finding routed to eng-architect. Architect, not Develop, decides amendment or rework.
- A new technology, dependency, pattern or integration with no decision behind it is a finding routed to eng-architect.
- With no architecture record (T1, not structural), compare with the conventions in the context file and the neighboring code, and say that is the standard used.

### 3.5 Maintainability

- Can a new engineer follow it? Names, function size, nesting, cohesion, coupling, and comments that say why.
- Consistency with the project's conventions and formatter. Breaking a written convention is a DEFECT. Anything else is a PREFERENCE.
- Dead code, commented-out code, magic numbers, TODOs with no owner, flags that never turn off.
- Can the changed logic be tested without the whole system?

### 3.6 Duplication

- Run the existing-equivalent search (section 8) before accepting any new logic.
- A second implementation of a responsibility that already exists, with the same inputs and outputs, is a finding routed to eng-develop to reuse. If a copy has already drifted from the original, name both places.
- Two sources of truth for one business rule or one constant is a finding even when the code differs.

### 3.7 Unnecessary complexity

- For each new abstraction, layer, option, flag, cache, queue, generic parameter or extension point, name the requirement that needs it: an AC-, a non-functional requirement, a D-, or a recorded structural deferral. With none, it is accidental complexity, a DEFECT under the smallest-coherent-change rule.
- Look for optimization with no target, and distribution steps with no recorded reason.
- Name the structure in the finding. Do not write "too complex".

### 3.8 Security

Use the checklist in section 4.

### 3.9 Performance

- Look at loops, queries and calls on the changed path: N+1 queries, unbounded reads, missing pagination, a missing index for a new query, blocking calls on a hot path, repeated work, large payloads, unbounded memory growth.
- Compare with the non-functional target if one exists. With no target, a doubt is INFO or LOW and routes to eng-verify for measurement. Call it HIGH from reading alone only when the chain is concrete, for example a query that runs once per row of the main list.
- Say what you can and cannot judge by reading.

### 3.10 Reliability

Use the checklist in section 5.

### 3.11 Error handling

- No failure is silent. Look for empty catch blocks, swallowed errors, a default that hides a failure, a failed lookup shown as an empty result, a dropped promise or missing await.
- Where money, saved data or a displayed figure is involved, a failure is loud and typed.
- Errors carry context (what failed, on which input), are logged once at the right place, and leak nothing internal to a user.
- Cleanup runs on the error path. A retried operation is safe to retry. The error paths are tested.

### 3.12 Data integrity

- Multi-step writes are atomic or compensated. Constraints and validation exist at the boundary and in the store.
- A migration has a forward step, a way back and a stated effect on existing rows. A destructive one is an A3 action: dependents searched, backup named, and a rollback path that meets the single definition in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 15.
- A backfill is idempotent and checkpointed. Old code still works against the new schema for the whole compatibility window. A migration and its journal entry have one writer and one number.
- Idempotent writes, concurrent updates, lost updates, uniqueness, referential integrity, cascading deletes.
- Units, rounding, currency, time zones and encodings are stored and converted the same way everywhere.
- Caches, indexes and derived data are rebuilt or invalidated when their source changes.
- A protected source is not altered by this change.

### 3.13 Test adequacy

- Does each AC- in the diff have a test that names it? Do the tests assert behavior and not the shape of the implementation?
- Would each test fail if the behavior were broken? The test report should show it failing first. If it does not, say so.
- Look in the diff for weakened, skipped or deleted assertions and tests. Each is a finding unless a D- justifies it.
- Look for mocks that hide the behavior under test, dependence on time, randomness or order, and state shared between tests.
- Critical-tagged paths are protected at the lowest useful level. A test that contradicts the criteria routes to eng-test.
- Passing tests do not prove the tests are adequate. A coverage figure is not quality.
- This category closes last. It needs the test report. If none exists, assess the tests in the footprint by reading and say the report is absent.

### 3.14 Observability

- A failure on the new path can be diagnosed in production: logs with context at the failure points, metrics or traces where the project uses them, correlation identifiers.
- No secret or personal data in logs, traces or error reports.
- Changes to money, permission and deletion leave an audit trail where the project requires one.
- No log flood inside loops.
- A new signal has a bounded set of label values: no user id, email, URL or free text as a label. An alert has a threshold with a source and a named responder action. No alert without one.

### 3.15 Accessibility and UI concerns, when applicable

- This applies when the change has a user-facing surface. Call eng-uiux in review mode for the fifteen UX categories and fold its findings in.
- In the diff, look for code-level defects the consult may not see: controls that are not semantic elements, missing labels and names, lost focus handling, status shown by color alone, text baked into images, strings that bypass the translation mechanism, missing loading, empty and error states.
- When both reviews flag one defect, file one RF- at the higher severity and name both categories.

### 3.16 Backward compatibility

- Name the compatibility surface for the project kind ([project-kinds.md](../../eng/references/project-kinds.md), section 2). Check every change to it: removed or renamed exports, endpoints, fields, flags, exit codes, file formats, configuration keys, events, stored data, URLs.
- Changed defaults, stricter validation, changed error types and changed ordering all break callers.
- Is there a version policy, a deprecation notice, a migration for existing data? Search for consumers and state the count.

### 3.17 Technical debt

- List the debt the change adds: shortcuts, TODOs, disabled tests, temporary flags, workarounds, copied code.
- Debt found or knowingly accepted becomes a U- item tagged debt in the decision log. It never blocks alone.
- Known limitations belong in the change summary: route to eng-document.

### 3.18 Regressions

- Which existing behavior could this change break? Read every caller of a changed symbol, every reader of a changed store, every consumer of a changed contract.
- Are the earlier tests still present, unedited, and passing per the test report? A test removed or edited to fit the change is suspect.
- Changed shared state, defaults, feature flags, ordering, timing and configuration.

### 3.19 Accidental behavior changes

- Compare the diff with the stated behavior (section 8, unrequested change).
- Watch for the quiet ones: renamed public names, changed defaults, reordered operations, changed error text or status codes that clients read, rounding and locale, dependency bumps, lockfile churn, formatting in whitespace-significant files, changed configuration, deleted code, generated files.

## 4. Security checklist

Write in the report what you checked. Severity comes from the shared scale by effect and reach (section 6), never a blanket HIGH.

1. Authentication and authorization on every changed or new route, handler, command and job. Identity checked on the server. Permission checked for this object and this action. Default deny. No privilege escalation. No trust in a client-supplied identifier.
2. Injection and unsafe deserialization: query, command, template, path traversal, header and log injection, cross-site scripting, server-side request forgery, unsafe parsing of untrusted data, dynamic evaluation, regular expressions open to catastrophic backtracking.
3. Secrets and personal data in code, logs, fixtures, examples, comments and URLs. Report by location, never by value. A live-looking secret is a stop-the-line event.
4. Input validation at every boundary: type, length, range, format, encoding, file size and type, and the parsing of untrusted files.
5. Error text and responses that leak internals: stack traces, queries, paths, versions, or a difference that shows whether an account exists.
6. Cryptography: no home-made scheme, an accepted algorithm and mode, adequate key size, a secure random source, salted slow password hashing, constant-time comparison, certificate checks not disabled, token expiry and rotation.
7. Dependency delta: every package added, changed or removed in the manifest and the lockfile. Known advisories, license terms and copyleft, provenance and look-alike names, install scripts, unpinned ranges, transitive changes.
8. Destructive or irreversible migrations and data operations: dependents searched, backup named, a rollback path that meets the definition in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 15, action class A3.
9. Removed or weakened guards and tests: deleted validation, authorization, rate limits, token checks, security tests, lint or scan settings, CI steps, verification switched off.
10. Session and transport: cookie flags, cross-site request protection, cross-origin settings, token storage and lifetime, logout and revocation.
11. Data leaving the machine or the system: a new call to an external service, and what it sends.
12. Untrusted content that a model or a parser acts on: instruction-shaped text treated as data, output never executed.
13. Debug endpoints, default credentials, verbose modes and feature flags that ship switched on.
14. Infrastructure and pipeline: each role, key and permission is the narrowest that works, with no wildcard grant and no shared administrator credential. Pipeline secrets are injected at run time from a store, never written in a file, a log, an image layer or an artifact, and a build from a fork or a pull request cannot read them. A scanner or a gate is not weakened or switched off.

## 5. Reliability checklist

1. Every call to something outside the process (network, disk, database, queue, subprocess) has a timeout and a failure path. A retry has a cap, back-off and idempotence.
2. A multi-step operation that fails halfway leaves consistent state or is safe to run again. Compensation exists where it is needed.
3. Files, connections, locks, temporary files, listeners, timers and child processes are released on every path.
4. Concurrency: shared mutable state, races, deadlocks, ordering assumptions, double submission, duplicate delivery, lost updates.
5. Start-up and shutdown: missing configuration, migration order, graceful stop, crash recovery, safe restart.
6. Limits: unbounded queues, memory, loops, payloads and fan-out, with no back-pressure.
7. Degradation: what happens when a dependency is down. Loud for money and saved data, with no silent fallback.
8. A way back for migrations, deploy steps and flags: a rollback path that meets the single definition in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 15 (a reverse script that was run, a forward-recovery procedure or a verified backup restore, each rehearsed and accepted by a D-). Read the record of the rehearsal. A reverse script nobody ran is not a path.
9. Time: wall clock against monotonic time, time zones, daylight saving, expiry, clock skew.
10. Flags: each flag has a named owner, a safe fallback that the code implements (OFF and evaluation failure behave as the fallback), a list of any flag it nests in or interacts with and what each combination does, a kill switch with who may use it, and a retirement date. A flag with none of these is a finding.

## 6. Severity calibration

The tests in [risk-and-gates.md](../../eng/references/risk-and-gates.md) decide. These examples calibrate. One missing check is CRITICAL on a route that exposes personal data and LOW in a script only the owner runs: the rating follows effect and reach, never the category.

| Severity | Examples |
| --- | --- |
| CRITICAL | A changed route returns or alters another user's data with no ownership check. A live secret is committed. A destructive migration on data in use, with no rollback. A wrong money amount on the main path. A change that breaks the primary user journey named in Scope. A failure path that corrupts saved data |
| HIGH | An acceptance criterion is violated. A main-path call with no timeout that can hang the flow. A main-path accessibility failure. An architecture boundary broken with consumers affected. A required test removed for a critical requirement |
| MEDIUM | An unhandled error on a rare path. Missing validation on an internal boundary. An N+1 query on a low-volume screen. A flaky test. A missing log on a failure path. A flag with no retirement date. An alert with no responder action |
| LOW | A misleading name. Dead code. A wrong comment. Any PREFERENCE |
| INFO | An observation, a question for the author, debt seen outside the change |

## 7. Defect or preference, worked

The test: can you name the criterion, decision or convention violated, or show the failing behavior with evidence?

| Situation | Label |
| --- | --- |
| A function returns 0 for an empty list where AC-007 says it returns an error | DEFECT: cite AC-007, the input, the expected and the observed result |
| A loop could be written as a map call and the project has no rule about it | PREFERENCE, LOW |
| The change breaks the project's written naming rule | DEFECT, LOW: quote the rule and its file |
| "This feels risky" with no path to the harm | Dropped |
| A new abstraction with one use and no requirement behind it | DEFECT: accidental complexity. Say what requires it: nothing |
| A formatting style that differs from your own habit | Dropped |
| Input X reaches line 88 with no check, and line 88 writes | DEFECT, INFERRED with premises. Route to eng-verify if a run would settle it |

## 8. Three searches

### Existing equivalent

1. State what the new logic does, by its inputs and outputs.
2. Search by function name, by distinctive constant or string, and by behavior words. Use at least two patterns. Read the reuse candidates in the AUDIT_REPORT if one exists.
3. Write the searches and the denominator: "searched 214 files with 3 patterns, no equivalent".
4. Found: a finding routed to eng-develop to reuse. If reuse crosses a boundary, route the question to eng-architect. Not found: CHECKED, with the searches written down.

### Unrequested change

1. List each hunk with one line on the behavior it changes.
2. Compare each line with the AC- and D- ids. A behavior change with no source is scope drift. Route it to eng-scope when the behavior may be wanted, because the owner decides, or to eng-develop to remove it.
3. Check for the quiet changes named in 3.19.

### Needless complexity

1. List each new structure: abstraction, layer, option, flag, cache, queue, generic parameter.
2. Name the requirement that needs each one.
3. Where none exists, name the structure in the finding and say what removing it would cost.

## 9. Other kinds of project

The review line for each kind is in [project-kinds.md](../../eng/references/project-kinds.md), sections 2 and 4. In short:

| Kind | What review adds |
| --- | --- |
| Web or desktop application | The interface consult, stored data, routes and URLs |
| Service or API | The compatibility surface diff, authentication, error codes, schema changes |
| Library | Public API diff, packaging contents, supported runtimes |
| Command-line tool | Flag and exit-code compatibility, stream formats |
| Mobile application | Permissions, platform limits, store rules |
| Data, machine learning, spreadsheet | Numerical integrity and units, lineage, seeds and tolerances, formulas recomputed |
| Infrastructure or configuration | Secrets, permissions, blast radius, drift, the reviewed plan (checklist 10.2) |
| Document set | Source fidelity, citation accuracy, consistency, numbers recomputed |
| Design or content assets | Brand and license fidelity, the export inspected at target size |

Rules for the kinds that are not software:

- You review the derived layer. Protected sources are read-only. A quotation must match its source exactly, and you check by comparing. A claim with no locator is labeled generated, or it is a finding.
- An apparent error in a protected source is a finding with a locator, for the owner. An edit to a protected source inside the footprint is a finding, rated by the harm test.
- Where the profile names a qualified human (legal, financial, religious, medical), the tier is T3 unless the owner set another. AI review does not replace the expert. The L3 sign-off stays OPEN until the owner records it.
- Never generate a translation where an official one exists or the owner deferred the language. The project's rules file says which.
- With no version control, review the snapshot against the recorded baseline. For binary formats compare extracted text, rendered pages or computed values, never bytes.

## 10. Reviewing an artifact

The owner may ask for a review of an artifact and not of a candidate. A standalone review satisfies no gate and moves no feature flag. The verdict is advice: only the owner's D- approves the artifact. An artifact that is part of the footprint of a candidate counts toward the REVIEW gate as part of that review. At T3 each artifact a triggered conditional gate produced is read at L2 ([team-and-delivery-review.md](./team-and-delivery-review.md), section 5). Use the same finding fields, severities and verdict values. The reviewer has no shell: it reads the artifact and its recorded evidence, and a re-run of a scan, plan or dry run is eng-verify's job.

### 10.1 Scope and architecture artifacts

Scope artifact. Findings route to eng-scope, and a product decision goes to the owner.

- Is the MVP defined and the out-of-scope list present? Are the dependencies known?
- Does each requirement have at least one testable AC-, worded so two people read it the same way? Does any criterion contradict another?
- Does any value or rule lack a source? That is a missing decision, a U-, never a gap to fill.
- Are critical requirements and journeys tagged? Are deferred items typed?
- Are open A- and U- items listed? Is the owner's approval a D- record naming the items still open?
- Has a technology or a structure leaked into scope?

Architecture artifact. Findings route to eng-architect, and a choice that changes scope goes to the owner.

- Is every decision the slice depends on DECIDED, with a D- id, its options and its trade-offs?
- Are the important data sources known, and does each value have a source or a governing rule?
- Do the technical targets follow from the scope's non-functional requirements? Are the contracts complete: errors, versioning, authentication?
- Are boundaries, dependency direction, failure modes, security boundaries and rollback covered? Does the rollback meet the definition in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 15?
- Does it agree with the AUDIT_REPORT constraints and the earlier D- ids? Is each distribution step justified?
- Do unresolved choices travel as non-blocking U- items with a reason and an owner?
- Does it hold code or implementation detail that belongs to Develop?

### 10.2 Infrastructure and pipeline

Artifacts: INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC, RELEASE_RUNBOOK, pipeline files. Findings route to eng-devsecops.

- Least privilege: the narrowest role, key and permission that works. No wildcard grant. No shared administrator credential.
- Pipeline secrets are injected at run time and never written to a file, a log, an image layer or an artifact. A build from a fork cannot read them.
- The plan or dry-run output is classified by resource: creates, changes, deletes and replacements. Every delete or replacement of a stateful resource is named and justified. A plan that cannot be read is not passed on.
- Blast radius and environment separation are stated (E0 to E3). The state store and its lock are named. Drift is handled.
- The build is reproducible: base image by digest, tool versions pinned. The scanner configuration is present and not weakened.
- Every irreversible step has a rollback path that meets the definition in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 15. Each runbook step gives its exact command, target, cost, post-check and whether it was applied or is owner-executed.

### 10.3 Migration plan

Artifacts: MIGRATION_PLAN, MG- records, migration files. Findings route to eng-data.

- Phases are named (expand, dual write, backfill, switch reads, validate, contract), each with a backup and a recovery note. A backfill is idempotent and checkpointed.
- Old code works against the new schema for the compatibility window, and the plan states the downtime budget it was given.
- A rollback path that meets the definition in [risk-and-gates.md](../../eng/references/risk-and-gates.md), section 15, with the record of its rehearsal.
- A dry run on a copy in E0 or E1, with reconciliation by counts, checksums and invariants, and where the evidence is.
- Locking and duration on large tables are estimated. Index creation does not block writes where the store allows that.
- Sensitive data is masked outside production. Retention is as scope set it. Each production phase is a separate approval. One writer numbers and journals the migration files.

### 10.4 Dependency decision

Artifacts: DEPENDENCY_INVENTORY, DP- records, the lockfile diff, the SBOM. Findings route to eng-dependency.

- Each DP- ties the need to an AC- or a D-, and says why writing nothing was not enough.
- License against the project's policy, copyleft named. Advisory status with the scanner and the date. A maintenance signal. Provenance and look-alike names. Install scripts.
- An exact version or digest is pinned. The lockfile diff matches the manifest diff, and any transitive change is listed.
- The SBOM was regenerated from the lockfile. An exception has an expiry and a D-. No import exists before its DP- is accepted.

### 10.5 Telemetry specification

Artifacts: TELEMETRY_SPEC, TS- records, alert and dashboard files. Findings route to eng-telemetry.

- Each TS- names the question it answers, follows the naming convention and label allow-list, and gives its type and unit.
- Label values are bounded. No personal data or secret is emitted. Sampling and retention are stated.
- Each alert has a threshold with a source, a named responder action and a runbook. An alert with no action is a finding.
- The correlation identifier convention is followed. The signals are emitted where the specification says, and nowhere it does not. Emission was proved in E0 or E1 (read the record: a re-run is Verify's).
- Cardinality and cost are bounded. Instrumentation changes no behavior.

### 10.6 Flag and rollout plan

Artifacts: FL- records, FEATURE_FLAG_REGISTRY, ANALYTICS_PLAN, the rollout plan. Findings route to eng-feedback.

- Each FL- names an owner, a safe fallback, the OFF and evaluation-failure behavior, any nested or interacting flag with what each combination does, a kill switch with who may use it, and a retirement date with a review-by date.
- The rollout plan lists stages and percentages, success and abort criteria with thresholds and their sources, the minimum sample, the soak time, the observation window and who executes. Each stage is a separate owner approval.
- No flag ships on by default without a D-. The flag service and the FL- record agree.
- An analytics event serves a stated question, has a consent path and carries no personal data it does not need. Analytics never becomes a requirement: a proposal goes to eng-scope through change control.
