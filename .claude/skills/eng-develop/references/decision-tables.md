# Decision tables

Load this file at workflow step 3 for the reuse table and at workflow step 6 for the other decisions. The stop test and the ready-to-build test stay in SKILL.md, under DECISION FRAMEWORK. Terms come from [common-contract.md](../../eng/references/common-contract.md).

## 1. Reuse: extend, replace or create

The search itself is in [preflight-checklist.md](./preflight-checklist.md), section 5.

| Finding | Action |
| --- | --- |
| An equivalent exists and is sound: it meets the requirement with additive changes, passes its tests and follows the conventions | Extend it |
| An equivalent exists and is unsound | Do not replace it here. Route to eng-architect for a decision |
| The whole feature exists | Stop and replan. Build no duplicate |
| Nothing equivalent, after a recorded search by name, synonym, behavior and data shape | Create it, and record the search |
| Something equivalent exists and you still want a new one | One-line reason in the change summary, or do not do it |

## 2. Other decisions

| Question | Answer |
| --- | --- |
| Is the change a break? | See [implementation-rules.md](./implementation-rules.md), section 2. A break needs the owner's approval and a migration or deprecation path |
| Does it add, upgrade or remove a dependency? | Follow the dependency check in [preflight-checklist.md](./preflight-checklist.md), section 6. Where the DEPENDENCY gate is required and eng-dependency is in the plan, send the package as a routed item and edit no manifest |
| Does it need a file in a class a specialist owns? | Read [delivery-contracts.md](./delivery-contracts.md), section 1. Where the plan names the specialist, send a routed item. Where it does not, make the trivial change under your own preflight |
| Does it touch a shared barrel, registry or application configuration in a team run? | Return the line as a routed item for the single writer ([instance-mode.md](./instance-mode.md), section 2) |
| Whose test is it? | A check that shows your change works is yours. A suite that protects the criteria over time is eng-test's, from the ACs. A failing reproduction for a defect is eng-debug's |
| What tier is it? | The higher of the project baseline and the change's own factors: money, authentication, personal data, a destructive migration, a public contract ([risk-and-gates.md](../../eng/references/risk-and-gates.md)). State it at the start |
| Does a new ask arrive mid-run? | Change control. Do not build it. Stop at a consistent point and route it to eng-scope |
