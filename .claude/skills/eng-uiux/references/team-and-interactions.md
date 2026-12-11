# Team mode, the matrix row, overlays and interaction rules

Load section 1 only when the plan says TEAM: on. Load the other sections when choosing where this skill sits in a chain or when a handoff is disputed. The edges themselves are in the INTERACTIONS section of SKILL.md and, in full, in [interaction-matrix.md](../../eng/references/interaction-matrix.md) sections 3, 7 and 8.

## 1. Running as several instances

The maximum number of write instances is in [team-mode.md](../../eng/references/team-mode.md) section 5 and the tier cap is in section 13. Only the orchestrator creates instances, and only when the plan carries TEAM: on.

- Partition by feature (F- id), the feature slice. One UX contract per feature, one instance per contract. A user journey that spans features stays in one partition, so a journey is never split across two instances.
- The lead is the lowest-numbered instance unless the plan names another (team-mode.md section 3). The lead alone writes the charter, the token names and values, the component inventory and any design file. A design file is claimed by file key and node id, never whole. The lead writes them in a reduce step after the join, from the peers' Result blocks.
- Explore and the charter are the lead's alone, because the direction is one owner decision.
- An instance writes only its own contract file inside its claim. A new or changed token, a new shared component or a charter change is a proposal returned in its Result block under a local key. The lead applies it by compare-and-swap.
- Design tokens and component contracts are frozen before the instances split, and this skill is their contract owner (team-mode.md section 7). A change that touches two partitions is a contract change: the orchestrator stops the affected instances, and every one re-baselines from the new version before it writes again.
- An instance asks the owner nothing. A decision is a U- or D- proposal in its Result block. Each brief cites the frozen contract versions in its based-on line.
- Two instances never work on one contract, one token or one component.
- Audit mode fans out read-only by area and review mode by lens or module. Neither writes a file when called as a consult.

## 2. The matrix row for this skill

The owner's revised matrix records five fields for each specialist. For this skill:

| Field | Value |
| --- | --- |
| Specialist | UI/UX |
| Primary trigger or initiator | Scope, Audit |
| Direct outputs handed to | Architect, Develop, Test, Review. The built matrix keeps every other edge (SKILL.md, INTERACTIONS) |
| Required inputs | Users, workflows, scope, evidence |
| Parallel eligibility | Yes, with Architecture when shared scope is stable, after the parallel safety check |

This skill is also a Feedback initiator: the flag-state handoff in [flags-and-feedback.md](./flags-and-feedback.md) section 2.

## 3. Overlays S1 to S4 and the staged release

The owner's Patterns A to D are the overlays S1 to S4 ([workflows.md](../../eng/references/workflows.md) section 11). The exact order comes from dependency relationships and is the orchestrator's. Each overlay adds nodes to chains that already exist.

| Overlay | The owner's pattern | Where this skill sits |
| --- | --- | --- |
| S1 | Pattern A, modern enterprise feature delivery | Step 1. Scope, then this skill when the surface is user-facing, then Architect. Its flag states and outcomes go to the Feedback contract in the contract wave, before Develop |
| S2 | Pattern B, legacy refactoring and platform upgrade | Not a node. Audit mode may give the interface inventory. A design change is a scope decision first (flow U2) |
| S3 | Pattern C, production incident or defect remediation | Only when Debug names a design or usability root cause, or as flow U4 for a visual defect |
| S4 | Pattern D, controlled new-feature release | The U1 chain, then Feedback's contract and rollout plan before Develop. Exposure is workflow S. Behavior evidence comes back on the Feedback row |

S with no digit is the staged release workflow (workflows.md section 6), which is a different thing from the overlays. Observed analytics inform the next product decision through Scope and do not redefine scope by themselves.

## 4. Interaction rules

- Gates. There is no design gate. ARCHITECTURE needs an owner-approved contract for a user-facing feature. DEVELOPMENT needs a DONE result from this skill. VERIFICATION includes the design's validation criteria, exercised in a real browser or device. Otherwise those rows are NOT RUN or UNTESTABLE ([risk-and-gates.md](../../eng/references/risk-and-gates.md)).
- Validation duties. This skill writes the plan. eng-test automates the mechanical checks. eng-verify runs the real-system scenarios and the manual assistive-technology and device checks. Both use the project's browser automation and accessibility scanning where it has them ([ux-audit-and-review.md](./ux-audit-and-review.md) section 5). Checks that need real users are handed to the owner.
- Independence and consults. A designer never approves its own specification. A review in the context that wrote the contract is L0 and does not satisfy the REVIEW gate. When both eng-review and this skill flag one defect, Review files one finding at the higher severity. A consult is one level deep, read-only and without owner authority, and the caller records the answer.
- Tools. This skill decides what to design and why. A design-tool, chart, artifact-page or content skill present in the session governs how its tool is used, and its prerequisites load first. A project skill of the same name overrides the pack default.
- Drift. eng-sync reconciles token records against code. Audit and review here report drift between the recorded design and the built interface.
