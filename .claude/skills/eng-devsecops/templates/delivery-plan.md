# Delivery plan and specs

Use this layout for the pipeline, environment and rollout design, and for the two specs INFRASTRUCTURE_SPEC and ENVIRONMENT_SPEC. Adopt the project's own files where they exist, and write only what the code cannot say: decisions, classifications and procedures. Point to code as `path@anchor` and never copy it. Never write a secret value. Name its location.

Every artifact opens with schema and version lines, then a status line: draft, proposed, or approved with the owner's D- id and date. A decision artifact must be approved before it is built from.

## 1. Delivery plan

```
DELIVERY PLAN  WF-NNN  version N
status: proposed
tier: T? because ...            mode: full | lite | adopt
target: name, platform, runtime kind (serverless, container, VM, bare metal, hybrid)
class: E? resolved from <account or project id, cluster context, workspace, backend, registry, DNS zone>
credential: <name and location of the designated credential>
state anchor: <state serial or backup id> | plan hash: <hash or none yet> | artifact digest: <digest or none yet>
change: one sentence. Footprint: the paths and resources it touches
constraints: security | compliance (source) | availability | RTO and RPO (or the ASSUMED default) | cost cap (owner) | approval needs
serves: F- and AC- ids
```

Then these blocks, each one short.

| Block | Holds |
| --- | --- |
| Smallest safe change | What is added, changed or removed, and what is deliberately left alone |
| Pipeline | The stages this change adds or alters ([../references/delivery-checklists.md](../references/delivery-checklists.md), section 1), each with command, class and credential |
| Scans | Each scan, tool, version, what it scans, and the blocking severity |
| Secrets | Where each secret lives (by name and location), who reads it, the step that needs it, the expiry |
| Deployment strategy | The strategy chosen (checklists, section 6), the abort criterion, the health check and observation window |
| Recovery | The rollback mechanism (checklists, section 7), its first step, who runs it, how it is rehearsed |
| Rehearsal | E0 method, or the cloud environment with its cost cap and time to live, or NOT RUN with the proposed D- |
| Cost | One-off, monthly at expected load, ceiling. The owner's cap. UNKNOWN if unset |
| Approvals | Each A3 step listed with target, plan hash, cost, executor. Not yet granted |
| Open items | U-, A-, C- ids |

## 2. INFRASTRUCTURE_SPEC layout

```
INFRASTRUCTURE_SPEC  version N   status: approved D-NNN date
based on: ARCHITECTURE@N, ADR ids
```

| Section | Holds |
| --- | --- |
| Runtime and topology | The runtime kind, the resources by name and purpose, stateful and replaceable marked |
| Boundaries | Network, identity and data boundaries. The threat-boundary summary, with the full record in the restricted reports folder |
| Access model | Who and what may change what, by which route. Break-glass path and its owner |
| Policies | Encryption, retention, deletion protection, public exposure, tagging |
| Infrastructure code | Where the code lives, the state backend and workspace, the lock owner, the module sources and pins, as `path@anchor` |
| Scaling | Minimum, maximum, ceiling cost, the scaling signal |
| Findings | RF- items for infrastructure security, with severity, status and D- acceptances |
| Decisions | D- ids for each departure from the plan or the architecture |

## 3. ENVIRONMENT_SPEC layout

```
ENVIRONMENT_SPEC  version N   status: approved D-NNN date
```

One row per environment.

| Field | Holds |
| --- | --- |
| Name and purpose | Development, staging, production, ephemeral |
| Class | E0 to E3 and the configuration it was resolved from. Unresolved is E3 |
| Isolation | Account or project, network, identity, secrets, data |
| Designated credential | Name and location. Never the value |
| Change route | Pipeline, owner console or break-glass, and who may use it |
| Data held | None, synthetic, masked or real |
| Secrets | Each by name, store, environment scope, consumers and expiry date |
| Certificates and keys | Each with expiry date and renewal route |
| Configuration keys | The keys, their owner and the frozen version |
| Time to live and cost ceiling | For ephemeral environments |
| D- ids | Widened access, changed isolation, downgraded scans, mutable pins, cost-changing sizes |

Trigger map, one line per rule: `ref or event | pipeline | target environment | approval`. A production trigger is an A3 deploy.

## 4. Approval request for an outward step

Put this to the owner before any A3 step, in the question shape of [common-contract.md](../../eng/references/common-contract.md), section 7 (recommendation first). The D- that records the approval holds these fields, and it is void when the plan, the base revision or the target's state changes.

```
ACTION: apply | deploy | access change | credential rotation | ...
TARGET: name, class E?, resolved from ...
EXACT COMMAND OR PLAN HASH:
ARTIFACT DIGEST:
CHANGES: adds N, changes N, destroys N, replaces N. Listed by resource: deletes, replaces, access, exposure, encryption, DNS, retention, deletion protection
STATEFUL RESOURCES AFFECTED: each with its own line, backup id, recovery path
COST: one-off | monthly at expected load | ceiling | owner cap
TIME BUDGET AND STOP ACTION:
ABORT CRITERIA:
ROLLBACK PATH: mechanism, first step, rehearsed how and when
EXECUTOR: the owner, or this session under the approval
RECOMMENDATION AND REASONS:
```

Write `started` (plan hash, target, approval D-) before the step and `result` after it.
