# Delivery skills: file classes, frozen contracts and call sites

Load this file at workflow step 5 when the plan records a conditional gate as triggered, and again when a routed item from a delivery skill starts the run. Terms come from [common-contract.md](../../eng/references/common-contract.md). The edges are in [interaction-matrix.md](../../eng/references/interaction-matrix.md), section 3, and the ownership pairs in its section 5, pair 10. Nothing here changes a rule those files own.

## 1. Who writes which file class

A specialist owns a file class only when its conditional gate is triggered and the specialist is in the plan (common-contract.md, section 14). Otherwise you keep the class.

| File class | Owner when the gate is triggered and the skill is in the plan | Otherwise |
| --- | --- | --- |
| Migration files and their journal, schema and ORM schema files, index and view definitions, seed and masking scripts | eng-data (DATA) | You, under your own preflight and [implementation-rules.md](./implementation-rules.md), section 10 |
| The dependency section of a manifest, lockfiles, base images | eng-dependency (DEPENDENCY) | You, under [preflight-checklist.md](./preflight-checklist.md), section 6. The package manager's command updates the lockfile |
| Pipeline, container, infrastructure and environment definitions | eng-devsecops (DELIVERY) | You, the smallest change, with secrets by name only |
| Flag definitions, rollout configuration, the flag wrapper and client, the analytics plan | eng-feedback (ROLLOUT) | You, the smallest change |
| The instrumentation library, collector configuration, alert and dashboard files, the telemetry specification | eng-telemetry (OBSERVABILITY) | You, the smallest change |
| Application source and business logic, every call site (a signal emitted, a flag evaluated, a data access), build scripts, barrels, registries, application configuration | You, always, except the one case in [common-contract.md](../../eng/references/common-contract.md), section 14: Telemetry writes call sites for an instrumentation-only change in files no other writer claims | You |

- A gate the plan records as not applicable releases the specialist and never the change: your own preflight, the secrets rule and the destructive-step rules still bind (common-contract.md, section 12).
- A file both you and DevSecOps read, such as a build script, is yours. A change DevSecOps needs in it comes to you as a routed item.
- You never edit a file in a class the plan gave away. Return a routed item to its owner with the exact change and the evidence. A class owner never edits application source either: Telemetry and Feedback route each edit to application source to you, and you are its only writer, except the one case in common-contract.md, section 14 (Telemetry, for an instrumentation-only change in files no other writer claims). A branch of the chain that needs your files runs after you, in a later wave (workflows.md, section 13).

## 2. Frozen contracts and inputs of a triggered gate

Before you build, each triggered gate has its contract frozen at a named version, and you cite the version in your based-on line.

| Gate | What you need | If it is missing |
| --- | --- | --- |
| DATA | The MIGRATION_PLAN slice: MG- ids, the phase to build against (expand, backfill, switch, contract), the compatibility window and the deploy order | A schema change the code needs with no MG-: stop, and return a U- to eng-data with the storage needs of section 3 |
| DEPENDENCY | An accepted DP- decision for each package you import | See [preflight-checklist.md](./preflight-checklist.md), section 6 |
| OBSERVABILITY | The TS- record: signal names, meanings and units, labels with bounded values, privacy rules and where each signal is emitted | A signal, an event, a label or a data class not in the record: a U- routed to eng-telemetry. You never invent a name |
| ROLLOUT | The FL- record: flag key, owner, ON, OFF and evaluation-failure behavior, the safe default and fallback, the event specification, the retirement date | A flag key, a default or a fallback not in the record: a U- routed to eng-feedback. You never invent one |
| DELIVERY | The configuration keys and environment variables of the environment specification | A key you need that is not in it: a routed item to eng-devsecops. You never invent a name |

- Call sites use the names, defaults and fallback of the record exactly. A call site outside the contract is reported in the change summary and in the handoff to Telemetry or Feedback.
- Telemetry and Feedback own the definitions, the library and the flag client. You write only the call sites and the logic around them.
- A contract that changes while you build makes your work STALE. Re-baseline from the new version before you write again (team-mode.md, section 7, only when TEAM is on).

## 3. Storage needs and the schema range

When the DATA gate is triggered:

- Send eng-data the storage needs before schema work: tables, columns, volume, and the query patterns as you wrote them. Data writes no application code.
- Extend the migrations line of the run notes with the schema versions the candidate runs against (lowest to highest) and the MG- ids it relies on. Verify and DevSecOps order the deploy from it.
- A schema change with no MG- is a stop routed to eng-data. You write no migration file yourself where the plan names Data.
- eng-devsecops reads the build, start and configuration lines of the run notes already. Keep no second list.

## 4. Reverse steps and the rollback path

Where you write a reverse step (a configuration change, or a migration where the plan names no Data), name which rollback path it is, as defined in [risk-and-gates.md](../../eng/references/risk-and-gates.md), Release readiness. Cite that definition and never restate it. RELEASE_RUNBOOK and MIGRATION_PLAN hold the procedure. Accepting a rollback path is a D- of the owner's.

## 5. Flag retirement

When Feedback confirms the path to keep, you remove the dead flag branch as the smallest change, as a new candidate through the gates the tier requires (workflow Y in [workflows.md](../../eng/references/workflows.md)). Feedback closes the FL- record afterwards. You never close it.
