# Test in a team run

Load this when the plan says TEAM: on and you are a Test instance, the Test lead, or a Test run on an integration candidate. The rules for instances, claims, roles, caps and Git are in [team-mode.md](../../eng/references/team-mode.md) and are not repeated here. This file holds only what Test does inside them. With TEAM off, none of it applies.

## 1. Partition, lead and caps

- Partition by module: disjoint test paths, one claim each. The maximum comes from team-mode.md, section 5, lowered by section 13.
- The lead is the lowest-numbered instance unless the plan names another (section 3 there). The lead dispatches nothing.
- A coverage assessment (which criteria, rules and failure paths have no test) fans out read-only by module and writes nothing shared.

## 2. What an instance does

1. Read your own claim first, and check that HEAD equals the base in your brief. Either is missing or wrong: return BLOCKED.
2. Write only test files and fixtures inside your claim. Read only what the claim and the brief name.
3. Declare your own database or schema and your own port as claim resources, named per instance as team-mode.md, section 6 says. Share none. If a private one cannot be made, the instances that need it run one at a time.
4. Ask the owner nothing. A decision is a U- in your Result block, under a local key such as test-2:U1.
5. A change to a lead-owned file (section 3) is a routed item to the lead. It is never an edit.
6. Return the Result block with the fields team-mode.md, section 11 lists, and add: your section of the test report (the AC-to-test map, runs, delivery-gate tests, falsifiability and failures for your module), your proposed TEST_STRATEGY edits, and your proposed quarantine entries. Your slice candidate earns no Tested flag.

## 3. Lead-owned files

One writer each, the Test lead, in its reduce step. An instance never edits them.

- TEST_STRATEGY and the test report.
- Shared fixtures and factories used by more than one module.
- Setup files: global setup and teardown, runner base configuration, shared helpers.
- Snapshot, golden and visual baselines. A visual or accessibility baseline still changes only with recorded eng-uiux or owner approval.
- The quarantine list and its U- ids.

A fixture used by one module only belongs to that module's instance and is written inside its claim.

## 4. The lead's reduce step

It runs after the join, in the integration worktree, as a later claim on the lead's own record file (team-mode.md, section 3).

1. Check the returns: an instance section from every partition, counted in code (3 of 4, never a bare 3). A missing section is a hole to report, and the workflow follows team-mode.md, section 11.
2. Run the tests on the integration candidate: the anchor plus the union of the footprints, in its own worktree, on its own port and scratch database. A slice result does not count for the gate.
3. Run the tamper check and the falsifiability export over the union of every instance's test paths, on the integration candidate.
4. Write TEST_STRATEGY (the smallest region, version bumped) and one report from the sections. The verdict is the worst of the parts.
5. Renumber the proposed quarantine entries to the next free U- ids. The lead issues them, and each marker in the code names its U-.
6. Propose the Tested flag entry in the Result block, once, on the integration candidate. The writer the plan names appends it (team-mode.md, section 10). Nobody earns it on a slice.

## 5. Contract tests between instances

For each frozen contract between two partitions (API, events, schema, flag key, signal name, package version), one instance writes the consumer-side test and one the producer-side test, at the contract version in each brief's based-on line. They run on the integration candidate. A contract change mid-flight is a contract stop: every instance whose claim reads or writes it re-baselines before it writes again. A Result built on an older version is STALE.

## 6. Routing a finding on the merged result

Findings keep the claim key of the partition they came from, so they route to it (interaction-matrix.md, section 11).

- A defect in a partition's own test: a fresh Test instance takes it at the join, as new work with a new brief.
- A product defect: Develop with a known cause, Debug with an unknown one, with the failing test and the claim key.
- A mismatch between two partitions' contract tests: the contract owner, through the integrator.
- A bounce between the same two claims a second time is a C- item for the owner.

## 7. Shared trees, people and no Git

- In shared-tree mode the instances take commit turns and commit only their own paths (team-mode.md, section 8). Test runs on the shared branch after the last turn.
- A person's open branch, pull request or uncommitted edit on a test path is a claim. Do not write that path.
- With no Git, team-mode.md, section 9 governs the copies and the footprint check.
