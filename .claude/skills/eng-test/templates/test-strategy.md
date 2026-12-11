# Test strategy template

Load this to create TEST_STRATEGY for a project. TEST_STRATEGY is a LIVING artifact: it holds current truth only, with an integer version. History lives in version control or in the workflow record. Copy the block below into the project's own location (state-model.md, discovery order) and fill each section. A small project may keep it as one section of a shared notes file. Delete a section that has no content and say why in one line. Write no secret and no personal data.

```
schema: 1
version: 1
status: draft | proposed | approved D-NNN DATE
tier: T0 to T3, the reason, the date rated
```

## 1. Scope of this strategy

- What it covers: the project, package or module, and what it leaves out.
- Project kind and shape (project-kinds.md). For a project that is not software, say "checks" and name them in section 6.

## 2. Commands

Each command comes from the project profile and names the file it came from. A command not found is UNKNOWN and is never invented.

| Purpose | Command | Shell | Source file | Time limit |
| --- | --- | --- | --- | --- |
| Narrow run (named files) | | | | |
| Affected packages | | | | |
| Full suite | | | | |
| Coverage report, if any | | | | |

## 3. Environments and guards

| Suite | Target | Class (E0 or E1) | How it was classed from the configuration | Guard that aborts on a non-test host or database |
| --- | --- | --- | --- | --- |
| | | | | |

Test data: synthetic only. Where fixtures live, how they are generated, what external effects go to a sandbox or a double.

Volume data: taken only from Data's synthetic or masked set, in E0 or E1. Name where it is kept, its origin and the masking proof it cites. Never production.

## 4. Levels and conventions

- Level policy per surface: which of the ten kinds each surface gets, and why (references/test-selection.md).
- Where tests live, how they are named, and how a test names the AC- it covers.
- Shared helpers and fixtures to reuse before adding new ones.
- Doubles: which outward boundaries may be doubled, and the contract test that guards each double.
- Delivery-gate tests: which of the migration and rollback, pipeline and policy, telemetry and alert, flag-state and dependency-update regression tests the project has, the command for each, and the environment class it runs in (references/test-selection.md, section 1a).

## 5. Critical items and depth

| Item (R-, AC-, journey or component) | Why critical (money, permission, data integrity, public contract, AC) | Minimum protection at the tier | Where the tests are |
| --- | --- | --- | --- |
| | | | |

## 6. Coverage map

One row per AC-, kept short. The full per-run map is in the test report.

| AC- | Test ids | Level | Oracle | Status (PROTECTED, CHARACTERIZATION, GAP) |
| --- | --- | --- | --- | --- |
| | | | | |

Checks for a project that is not software: list each check, its script or checklist, what it proves and how it was shown to fail on a planted defect in a copy.

## 7. Baseline, quarantine and known gaps

- Pre-existing failures: test id, since when, the U- that tracks it.
- Quarantined tests: test id, the U-, the reason, the rerun evidence, whether it covers an AC or a critical item (then a D- is needed).
- Known gaps: the criterion, rule or failure path, the reason, the risk, and the D- waiver if the gap is in critical behavior.

## 8. Baselines and snapshots

- Golden files, snapshots, visual and accessibility baselines: where they live and who may approve a change (eng-uiux or the owner for a visual or accessibility baseline). No automatic update flag is used.

## 9. Standing limits

- Coverage target, runtime budget and flakiness limit, only where the owner set one, with the D- or the project rule that sets it. Otherwise write "none set".
- Load, fuzz and security targets the owner designated, with their rate, concurrency and duration caps.

## 10. Team runs

Only when the project runs several Test instances. Otherwise delete this section and say so in one line. In a team run the Test lead alone writes this file (references/team-instances.md).

- Partition key: module. The paths each module's tests live in.
- Lead-owned single-writer files: shared fixtures, setup files, snapshot baselines, runner configuration, the quarantine list. Their paths.
- Resources per instance: the naming of the scratch database or schema and the port for each instance, so none is shared.
