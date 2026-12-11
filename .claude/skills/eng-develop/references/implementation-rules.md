# Implementation rules

Load this file at workflow step 8, before the first edit, and again for refactor mode or rework. It holds the rules that apply while the change is being made. The tests that decide whether the change may start are in [preflight-checklist.md](./preflight-checklist.md).

Terms come from [common-contract.md](../../eng/references/common-contract.md). Nothing here changes a rule that a shared file owns. Which file classes belong to a specialist, and the contracts you build against, are in [delivery-contracts.md](./delivery-contracts.md). The rules for one instance of several are in [instance-mode.md](./instance-mode.md).

## 1. Smallest coherent change

Every changed hunk traces to an acceptance criterion, a D- record, or a necessary supporting edit: a test, a migration, a piece of documentation the change makes wrong. Nothing else rides along.

- No unrelated refactor, rename, reformatting of untouched lines, dependency bump or cleanup, unless the change requires it or the owner approves it separately. Otherwise note the idea as a U- tagged `debt` and leave it.
- A large rewrite for a small feature is a defect. If the smallest coherent change looks large, the scope or the design is probably wrong: say so and route it.
- A change that is coherent stays whole. Do not split a change so that one half leaves the tree broken.
- Touch only the files the plan names, or those the footprint needs. A file outside the project's path ownership, outside your claim, or in a class the plan gave to a specialist, is reported as a U- or returned as a routed item, never edited.
- Do not edit generated, lock or binary files by hand. Regenerate them with the project's tool.
- Edit the smallest region of a file. Never rewrite a whole file from an earlier copy.

The self-test: list the changed files, and beside each name the AC, D- or supporting reason. A file with no reason comes out of the change.

## 2. Preserving behavior and compatibility

Preserve existing behavior and compatibility unless the change is approved. The compatibility surface depends on the project kind. [project-kinds.md](../../eng/references/project-kinds.md), section 2, lists it for each kind: routes and schemas, exports and types, command flags and exit codes, config and file formats, data schemas, templates.

A break is any of these on that surface:

- a removal;
- a rename;
- a change of type or of meaning;
- stricter validation than before;
- a changed default;
- a changed error code or message that callers may test for.

A break is a material decision. It needs the owner's approval and a recorded migration or deprecation path before it is made. A silent change to an API, a schema or an error code is a defect even when every test passes.

A behavior change found while you refactor, or while you fix something else, is not part of this change. Stop and route it to eng-scope.

## 3. Expected errors and edge cases

Handle the expected errors and the edge cases. Expected errors are:

- those named in the acceptance criteria or the architecture;
- the failure modes of each boundary the change touches: input, I/O, permission, limits, time and concurrency where they apply.

An expected error that the change leaves unhandled is a limitation. Say so in the change summary. Do not swallow an error, and do not replace an unhandled case with an arbitrary default. A fallback value that hides uncertainty is a hidden decision. If the right behavior on failure is a business rule, it is a U-.

## 4. Marking an assumption at the code site

An assumption is never hidden in code. When the owner authorizes proceeding on one, or a non-material reversible gap is recorded ASSUMED:

1. Give it an A- id in the decision log, with what depends on it, the areas affected and the revisit trigger.
2. Mark the code site with a plain comment that names the A- id and states the assumption in one line.
3. Where the project forbids comments in shipped files, or forbids internal ids in a file that reaches a public build, do not mark the site. List the path and the symbol in the A- record instead. A project rule that is stricter wins.
4. List every A- id in the change summary.

Add no tool name, no generated-by text and no stamp. When the owner later decides the item, the decision closes the A- and the marker is removed in the change that applies it.

## 5. Secure-coding baseline

Respect security, accessibility, performance and operational constraints. For security, hold to this baseline:

- Keep secrets out of code, tests, fixtures, logs, error messages and commits. Refer to configuration by name.
- Validate and encode at every trust boundary. Use parameterized queries. Never build a query or a command from text you did not control.
- Enforce authorization on the server side. Never rely on the client.
- Log no personal data and no secrets.
- Never weaken a security control to make a change pass.
- Run the project's secret scan and linters before reporting done. A secret you find is reported by location, never by value. A live-looking secret is a stop-the-line event.
- Flag any change to authentication, authorization, cryptography, input parsing, payments or permissions in the change summary, so that review looks at it with a security focus.

Accessibility, performance and operational limits come from the architecture, the UX contract and the project's own rules. If none states a limit, do not invent one: record a U-.

## 6. Own checks, and what Test owns

Write only the checks that show your own change works. Show each one failing while the behavior is absent, then passing: run it before the change, or break the behavior on purpose in your own paths, run it, and restore the paths. Record both results with the command.

- Hand eng-test the list of changed behaviors, the edge cases and the blast radius. eng-test derives the protecting suite from the acceptance criteria and not from your diff, and decides its level and strength.
- Name the AC id in each check, following the project's own convention.
- A check that mirrors the implementation proves nothing. Write it against the criterion.
- Never delete, skip or weaken an existing assertion to get green. Diagnose first. If the approved requirement changed the expected result, update the expectation and cite the AC or D- that changed it. Any other change to an existing assertion needs an owner D- waiver. Never edit an assertion to match what the code now does.
- A flaky test is not retried until it passes. Record it as a U- with the reason, and report it.
- Coverage percentage is not quality. Do not offer it as proof.

## 7. Refactor mode

Refactor mode changes structure and leaves observable behavior as it was. It is behavior-preserving work with protection in place.

1. Entry. The refactor is approved by the owner, and no material decision hides inside it. A framework or datastore swap also needs the architecture-change decision.
2. Protection first. Find the tests that pin the current behavior of every path the change enters. If any path has none, return ROUTED BACK to eng-test for characterization tests before you edit. Only an owner D- record waives this, and then take smaller steps and compare observable output by hand before and after.
3. Baseline. Record it as usual. The protecting tests must pass at baseline.
4. Small steps. Make one behavior-preserving step, then run the protecting tests. A step that turns them red is reverted in your own paths or fixed forward once.
5. No mixing. Add no feature, no fix and no dependency in a refactor. A step that must change observable behavior stops the run and goes to eng-scope.
6. Evidence. The change summary states that the protecting tests were green after each step, and lists the files by step. Review, then a verification that nothing observable changed, follow.

## 8. Rework mode

Rework starts from a routed item: an RF- finding from review, a failed V- scenario from verification, a test defect with a known cause, or a fix from eng-debug that is larger than the smallest correct one.

- Read the item and its evidence. Confirm the cause before you edit. If the cause is unknown, route the item to eng-debug.
- Change only what the item needs. Record the item ids in the change summary under "closes". You never edit the finding, lower its severity, or close it yourself. The owner accepts a finding by a D- record.
- The new change is a new candidate. Earlier flags earned on the old candidate are stale, and only the stale gates re-run.
- Two rework cycles on findings that trace to a requirement or a design make the finding a scope or architecture decision. Route it there.
- If the same gate fails twice on the same item, stop. A diagnosis without edits comes first, and one further attempt by a fresh agent follows. You never retry your own fix.

## 9. Projects that are not software

Take the adaptation from [project-kinds.md](../../eng/references/project-kinds.md), section 4. Develop drafts and revises the derived layer. Sources stay untouched and are read-only. Output such as a document is regenerated from its declared source and never edited by hand.

- A quotation matches its source exactly, and a check proves it. A difference is a defect in the derived layer.
- A claim that rests on a source carries a locator. A claim with none is labeled generated, or it is a finding.
- Never generate a translation where an official one exists or where the owner has deferred that language.
- Local validation is the project's check scripts. Where there are none, a stored checklist counts, and you say that nothing was automated.

## 10. Migrations, configuration and generated output

- A migration is written by eng-data where the DATA gate is triggered and the plan names it, and by you only where the plan names no Data specialist. A configuration change is written only where the approved architecture or scope names it. Manifests, lockfiles, pipeline files, flag definitions and instrumentation follow the same rule ([delivery-contracts.md](./delivery-contracts.md), section 1): where the plan names the specialist, you send a routed request (a DP- request for a package) and edit nothing in that class.
- Where you write a migration or a configuration change, write its reverse step too, and name which rollback path it is, as defined in [risk-and-gates.md](../../eng/references/risk-and-gates.md), Release readiness. That definition is the only one: do not restate it, and do not call a reverse step a rollback path unless it meets it.
- Run a migration only on a local or disposable database in E0, after the target is classified. Running one on a shared or production database is an A3 action that needs the owner's approval for that occasion.
- Configuration holds names and references. It never holds a secret value.
- Never push, merge, tag, deploy or publish. Commit only when the owner asks, or when an approved team plan grants the commit to your instance ([instance-mode.md](./instance-mode.md), section 3). Otherwise leave the change in the working tree and name the paths. When a commit is asked for or granted, use the `commit` skill, which stages only your own named paths, and where `.claude/rules/tdd-discipline.md` applies to the paths, commit in its two-commit shape: the failing test first, then the change that turns it green.
