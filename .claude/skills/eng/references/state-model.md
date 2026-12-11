# State model

This file fixes where a project's engineering state lives, who writes each part, how a feature's state moves and how records stay true, and every eng skill reads it.

Related files, all in this folder: [epistemic-model.md](./epistemic-model.md) (statuses, ids, the provenance line), [risk-and-gates.md](./risk-and-gates.md) (tiers, gates including the conditional ones, waivers, action classes, limits), [common-contract.md](./common-contract.md) (Result block, owner questions, secrets, shared trees), [interaction-matrix.md](./interaction-matrix.md) (handoffs, the artifact status line), [workflows.md](./workflows.md) (skill chains), [orchestration-mechanics.md](./orchestration-mechanics.md) (dispatch, resume mechanics), [team-mode.md](./team-mode.md) (several agents and people at once: instances, claims, integration, Git), [project-kinds.md](./project-kinds.md) (kinds, shapes, projects without version control).

Contents. 1 Project root and state root. 2 Project profile. 3 When an item needs a durable artifact. 4 Adopting a project's own documents. 5 The artifacts: writer, readers, class, default file. 6 The domain artifacts. 7 Ownership overlaps, settled. 8 Open items. 9 Design records. 10 Write discipline. 11 Feature states. 12 The candidate, and what goes stale. 13 Entering an existing project. 14 INDEX and load order. 15 Workflow record and run ledger. 16 Concurrent workflows and the claims view. 17 Baseline, change detection and resumption. 18 Versions, anchors and links. 19 Concurrent writers, ids and interrupted writes. 20 Size, trimming and archive. 21 Projects without version control or a docs folder. 22 What is committed, and who commits. 23 Secrets, personal data and conventions.

## 1. Project root and state root

- The project root is the project the owner names. Otherwise it is the nearest ancestor folder, below the workspace root (the folder that holds several projects, when there is one), that holds a version-control folder, an agent context file or a build manifest. This holds when a session starts inside a subfolder. If more than one folder qualifies, or none does, stop and ask.
- A monorepo or a multi-service system is one project. Keep the root context lean. Put local context beside a subsystem only when that subsystem has rules of its own.
- A project that spans sibling folders lists them as members in the profile. Write only inside the project root and its members. Never write at the workspace root or in another project. Read another project only when the owner names it (common-contract.md, Boundaries and conventions).
- The state root is where the artifacts below live. Take it from the project's own declaration, then from equivalents already in the project, then use the default: `docs/engineering/` when the project has a `docs/` folder, otherwise `engineering/` at the project root. The owner approves a new location once.
- A read-only question creates no state. If the state root is read-only, or the owner does not want the tree changed, invent no location outside the project. Return the records in the Result block and ask where they should live.
- Record the project root, the state root and the members in the profile.

## 2. Project profile

The profile is a section of ENGINEERING_CONTEXT. Every skill reads it before acting and never re-guesses its contents.

| Field | Holds |
| --- | --- |
| roots | project root, state root, member folders |
| kind, shape, conditions | what the project delivers, how it is organized and what is missing (no tests, no runnable runtime, no version control), as [project-kinds.md](./project-kinds.md) defines them |
| languages and tooling | languages, frameworks, formats, and the natural languages when the content is text |
| version control | git or none; whether the working tree is shared with other sessions or dirty |
| operating system and shell | detected, not assumed |
| commands | build, test, run, lint, format and, where the project has them, plan, migrate dry-run, audit, scan and SBOM, each with the file it came from, or UNKNOWN. A command marked UNKNOWN is never invented. Add the command time limit only when the project sets its own |
| environments | which of E0 to E3 exist, and how each was classified from its configuration (see [risk-and-gates.md](./risk-and-gates.md)). Where ENVIRONMENT_SPEC exists, this field points to it |
| surface | for each of pipeline, infrastructure, environments, store, dependencies, runtime signals, flags and users: the path of what the project keeps (infrastructure code, build and container definitions, migrations and journal, schema files, manifests and lockfiles, flag store, alert and dashboard definitions) and whether it is generated, or `none`. It carries an anchor and the search denominator. It is declared or OBSERVED, and never created in advance |
| delivery and data tooling | the infrastructure tool and its state backend, the CI system, registries and package manager, the database engine with its migration tool and journal path, the telemetry stack, the flag service and the analytics vendor. Each is OBSERVED with its source file, or left out where the project has none. Never invented |
| public surface | APIs, command-line interface, user interface, published documents |
| tier | T0 to T3, the reason, and the date it was last rated |
| protected sources | files or folders the owner marked immutable (originals, published texts, source data). Read-only for every skill |
| qualified human | the person who signs off professional content (legal, financial, religious, medical), when the project has any |
| standing owner constraints | protected paths, approved external services, cost allowances, standing gates, and change windows and freezes (allowed windows, freeze dates, peak periods), each cited by the file that states it and treated as DECIDED |

- Read standing owner constraints from the project's own rules file. Where none is found, the most restrictive default applies and the gap is recorded as a U- item. Protected sources with no list follow common-contract.md (Safe handling).
- The first skill to run in a project with no profile puts a draft in its Result block. eng-sync writes it into ENGINEERING_CONTEXT, and eng-audit may bootstrap it as it may any missing context file. A read-only run writes nothing.
- Commands and environments are facts about the project. Mark each OBSERVED with its source, or UNKNOWN.
- The surface row is eng-sync's, bootstrapped by eng-audit or the orient step when no profile exists. It is stale when a marker file (manifest, lockfile, pipeline or container file, migration folder, flag or analytics dependency) changed since its anchor, and only that row is recomputed. The five delivery skills (eng-devsecops, eng-data, eng-dependency, eng-telemetry and eng-feedback) read it and never re-scan. The code stays the source of truth (see The domain artifacts).
- With no change windows recorded the value is UNKNOWN, and every production step asks. An A3 step outside a window needs the owner's D- that names the exception.

## 3. When an item needs a durable artifact

An item needs a durable artifact when any of these holds:

- a different invocation or session will consume it;
- it is a DECIDED, ASSUMED or CONFLICTING item, or a waiver;
- it is a finding, a gate result or an evidence record;
- it is needed to resume.

An item used only inside one invocation may stay in the conversation. A project with no artifact set gets two files: one decision log and one status file.

## 4. Adopting a project's own documents

- The artifact names below (19 core names, the domain artifacts and a few additions) are logical names. They bind to physical files in this order: the project's own declaration, then equivalents already in the project, then the default location in the table. A project that already has plans, boards, decision logs or context files keeps them. Adopt them and never open a competing planning layer.
- Small projects keep several artifacts in one file, one section each. A tiny project keeps every role in one notes file. Create a role's file on first need, never in advance.
- A project's own infrastructure code, pipeline files, lockfiles, migration folders, flag service and dashboards are equivalents of the domain artifacts. Where one already fills a role, the artifact map names it and no second record is written. Write a spec only for what the code cannot say: decisions, classifications and procedures.
- Record an artifact map in ENGINEERING_CONTEXT. Per role it holds the physical path, the project's own id pattern and the writer: the script, command or rule that changes the file. Example: `PROJECT_SCOPE: docs/PLAN.md, ids none, writer the owner by hand`.
- Keep the project's ids as external ids. Mint an internal id (see Identifiers in [epistemic-model.md](./epistemic-model.md)) only where none exists.
- Use the recorded writer. Where none is recorded, leave a proposal beside the file and do not edit a shared file. Ask the owner only if that blocks.
- A file you add follows the project's own writing and layout rules. Run any project check that scans documents over it before you finish.
- Never erase the project's history. Adoption adds records and leaves every existing document as it was.

## 5. The artifacts: writer, readers, class, default file

Paths are relative to the state root. `DATE` is an ISO date, with `-2`, `-3` for a second report on one day. Skills read what their inputs name and need not read every artifact.

| Logical name | Writer | Main readers | Class | Default file |
| --- | --- | --- | --- | --- |
| PROJECT_SCOPE | eng-scope | all | LIVING | scope.md |
| REQUIREMENTS (R- and AC- ids) | eng-scope | architect, develop, uiux, test, verify, review | LIVING | requirements.md |
| FEATURE_INVENTORY (F- ids) | eng-scope writes the INTENDED facet, eng-audit the AS-BUILT facet | all | LIVING | features.md |
| MVP | eng-scope | architect, develop, eng | LIVING | scope.md, one section |
| ROADMAP | eng-scope | architect, eng | LIVING | scope.md, one section |
| DEPENDENCY_GRAPH (feature to feature, never packages) | eng-scope | architect, eng | LIVING | features.md, one section |
| DECISION_LOG (D-, A-, U-, C-) | the skill that surfaces or receives the item appends its own entry, except in team mode (Concurrent writers, ids and interrupted writes) | all | LEDGER | decisions.md |
| ARCHITECTURE | eng-architect | develop, review, test, sync | LIVING | architecture.md |
| DOMAIN_MODEL | eng-architect | develop, review | LIVING | architecture.md, one section |
| DATA_MODEL | eng-architect | develop, test, review | LIVING | architecture.md, one section |
| API_CONTRACTS | eng-architect | develop, test, verify, document | LIVING | api.md, or the project's own contract files |
| ENGINEERING_CONTEXT (with the profile) | eng-sync | all | LIVING | context.md |
| AUDIT_REPORT (GP- items) | eng-audit | scope, architect, sync, develop, review, debug | SNAPSHOT | reports/audit-DATE.md |
| IMPLEMENTATION_STATUS | the skill that moves a feature state (see Feature states), except in team mode (Concurrent writers, ids and interrupted writes) | eng, all | LEDGER | status.md |
| TEST_STRATEGY | eng-test | develop, verify, review | LIVING | test-strategy.md |
| VERIFICATION_REPORT (V- ids) | eng-verify | document, review, eng | SNAPSHOT | reports/verification-DATE.md |
| REVIEW_REPORT (RF- ids) | eng-review | develop, document, eng | SNAPSHOT | reports/review-DATE.md |
| DEBUG_RECORD (DB- ids) | eng-debug | test, develop, document | SNAPSHOT | reports/debug-DB-NNN.md |
| CHANGELOG | eng-document | sync, eng | LEDGER | changelog.md |
| WORKFLOW_RECORD (WF- ids), an addition | eng for plans and nodes; a specialist run alone appends its own entry; a team instance appends only to its own file | eng, all on resume, and every run reading the claims view | LEDGER | work/runs.jsonl, or work/runs/WF-nnn/ (see Concurrent workflows and the claims view) |
| UIUX_SPEC, an addition | eng-uiux | architect, develop, test, verify, review | LIVING | ux/ |
| INFRASTRUCTURE_SPEC | eng-devsecops | architect, develop, verify, review, data, telemetry | LIVING | infrastructure.md, or the project's own infrastructure code and notes |
| ENVIRONMENT_SPEC | eng-devsecops | every skill that touches a target | LIVING | environments.md |
| RELEASE_RUNBOOK (with the rollback procedure) | eng-devsecops | eng, verify, debug, document, feedback | LIVING | release-runbook.md |
| MIGRATION_PLAN (MG- ids) | eng-data | develop, test, devsecops, verify, review, document | LIVING | migration-plan.md, or the project's own migration folder and journal |
| DEPENDENCY_INVENTORY (DP- ids) | eng-dependency | devsecops, develop, review, sync, document | LIVING | dependencies.md, or the project's own dependency policy |
| TELEMETRY_SPEC (TS- ids, with the alert response) | eng-telemetry | debug, devsecops, develop, verify, feedback, sync | LIVING | telemetry.md, or the project's own observability document |
| FEATURE_FLAG_REGISTRY (FL- ids) | eng-feedback | develop, devsecops, verify, scope, sync, eng | LIVING | flags.md, or the project's own flag file or service |
| ANALYTICS_PLAN | eng-feedback | develop, telemetry, scope, review, verify | LIVING | analytics.md |
| FEEDBACK_REPORT | eng-feedback | scope, debug, document, sync | SNAPSHOT | reports/feedback-DATE.md |
| DELIVERY_REPORT | eng-devsecops | eng, review, verify, document | SNAPSHOT | reports/delivery-DATE.md |
| DEPENDENCY_REPORT | eng-dependency | eng, review, verify, document | SNAPSHOT | reports/dependency-DATE.md |
| INDEX, a bounded view and not an artifact | eng-sync | all | LIVING | INDEX.md |

- SNAPSHOT is written once with its anchor and date and never edited. A newer one replaces it and links back. In team mode instances never write a snapshot: each returns its part in its own record file, and the lead writes one snapshot under the normal name after the join ([team-mode.md](./team-mode.md)).
- LIVING holds current truth only, with an integer `version`. History lives in a ledger or in version control. eng-sync may update facts in LIVING artifacts and nowhere else.
- LEDGER is append-only. A correction is a new entry that supersedes the old one.
- Each artifact or facet has one writer. Every other skill proposes a change through its Result block or a handoff and never edits.
- Decision artifacts (PROJECT_SCOPE, REQUIREMENTS, ARCHITECTURE, UIUX_SPEC and the domain ones: INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC, RELEASE_RUNBOOK, MIGRATION_PLAN, TELEMETRY_SPEC, FEATURE_FLAG_REGISTRY, ANALYTICS_PLAN) are approved by the owner before eng-develop, or the delivery skill that applies them, builds from them. At T3 each artifact a triggered conditional gate produced also gets an independent review at L2 ([risk-and-gates.md](./risk-and-gates.md), Independence).
- Evidence artifacts (AUDIT_REPORT, VERIFICATION_REPORT, REVIEW_REPORT, DEBUG_RECORD, FEEDBACK_REPORT, DELIVERY_REPORT, DEPENDENCY_REPORT) are proposed when finished and carry an anchor and a date. [interaction-matrix.md](./interaction-matrix.md) gives the receiver's check.
- DEPENDENCY_INVENTORY carries no approval of its own. Each accepted component or exception in it cites its D- record, and the receiver checks that record.
- eng-document's records (change summaries, release notes, migration notes, PR text) live in the CHANGELOG file unless the project already keeps them elsewhere. PR text stays a local draft.
- A project needs the artifacts its tier's required gates produce, the artifacts of any conditional gate its change triggers, plus a decision log and a verification note at every tier. A T0 project keeps everything in one file or a header comment. No project needs all of them. A project without pipelines, a database, third-party components, a running service or flags has none of the domain artifacts, and the plan records one line: not applicable ([project-kinds.md](./project-kinds.md)).

Durable project state folds into these roles:

| Durable state | Where it lives |
| --- | --- |
| Current product scope, MVP or Version 1, deferred and future requirements, user and workflow definitions | PROJECT_SCOPE, MVP, ROADMAP |
| Architecture decisions, technology decisions, data sources, API contracts | ARCHITECTURE, DECISION_LOG, DATA_MODEL, API_CONTRACTS |
| Implementation conventions, repository structure | ENGINEERING_CONTEXT |
| Known technical debt, unresolved decisions, assumptions, conflicts | DECISION_LOG, as U-, A- and C- items |
| Test strategy | TEST_STRATEGY |
| Verification criteria and evidence | REQUIREMENTS for the criteria, VERIFICATION_REPORT for the evidence |
| Review findings | REVIEW_REPORT |
| Documentation status, current project state | CHANGELOG, INDEX, IMPLEMENTATION_STATUS |
| Infrastructure, environments, release and rollback procedures | INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC, RELEASE_RUNBOOK |
| Schema evolution, migrations, data protection | MIGRATION_PLAN |
| Third-party components, licenses, accepted exceptions | DEPENDENCY_INVENTORY, each acceptance a D- record |
| Runtime evidence, alerts, flags, rollout, analytics | TELEMETRY_SPEC, FEATURE_FLAG_REGISTRY, ANALYTICS_PLAN, FEEDBACK_REPORT |

## 6. The domain artifacts

- The domain artifacts are the eleven that the five delivery skills write: nine named artifacts (INFRASTRUCTURE_SPEC to FEEDBACK_REPORT in the table above) and the two per-change reports, DELIVERY_REPORT and DEPENDENCY_REPORT. They exist only where the project holds what they manage, and the profile's surface row says what that is. Nothing is created in advance.
- The code and configuration are the source of truth: infrastructure code, pipeline and container files, migration folders and journals, manifests and lockfiles, flag files, alert and dashboard definitions. A domain artifact holds decisions, classifications and procedures, and points to code as `path@anchor`. It never copies it. Where the two disagree, the code wins on fact and eng-sync raises CONFLICTING.
- A change made outside the code, such as an emergency console edit, is a D- record and is reconciled back into the code as a new candidate. It never stands as the undocumented source of truth.
- What each delivery skill adopts as it is, and what its artifacts add:

| Skill | Adopted as it is (the source of truth) | Held in the artifacts |
| --- | --- | --- |
| eng-devsecops | infrastructure code, pipeline definitions, container definitions, deployment configuration | INFRASTRUCTURE_SPEC and ENVIRONMENT_SPEC: decisions, environment classes, access model, policies. RELEASE_RUNBOOK: deploy, rollback and recovery procedures. Threat-boundary records go to a restricted report (see What is committed, and who commits) |
| eng-data | migration folder and journal, schema files, ORM schema, seed and masking scripts | MIGRATION_PLAN: each MG- with its compatibility analysis, expand and contract phases, run and recovery procedure, data-protection notes and query-performance records |
| eng-dependency | manifests, lockfiles, the generated SBOM | DEPENDENCY_INVENTORY: the policy, each DP- classification, update records and exceptions, each exception with a D- record and an expiry |
| eng-telemetry | instrumentation code, collector configuration, dashboard and alert definitions | TELEMETRY_SPEC: standards, metric catalog, SLI and SLO records, and each TS- signal or alert with its response |
| eng-feedback | flag files or the flag service, analytics schemas | FEATURE_FLAG_REGISTRY: each FL- with its rollout record. ANALYTICS_PLAN: event specifications, measures, experiments. FEEDBACK_REPORT: rollout and adoption findings |

- One artifact per unit. In a monorepo keep one DEPENDENCY_INVENTORY per lockfile root (a shared root lockfile has one writer), one RELEASE_RUNBOOK per deployable unit and one MIGRATION_PLAN per database owner. A project with an environment and no definition files gets RELEASE_RUNBOOK only, written from the procedure actually used.
- Environments. Where ENVIRONMENT_SPEC exists it is the one record of the environments. Each has its environment class (E0 to E3) resolved from configuration, unresolved being E3, and its expiry dates. The profile's environments field points to it and eng-sync keeps the pointer. Every skill still re-resolves the class from live configuration before it touches a target. A mismatch is a C- item.
- Runbooks. The executable procedure belongs to its domain owner as a LIVING section: release and rollback in RELEASE_RUNBOOK, migration steps in MIGRATION_PLAN, alert response in TELEMETRY_SPEC.
- Ids. FL- (flag), MG- (migration), DP- (dependency entry) and TS- (telemetry signal or alert) live inside their artifacts. [epistemic-model.md](./epistemic-model.md) (Identifiers) gives their grammar, statuses and what each record holds. Dependency acceptance, rollback acceptance and rollout approval are D- records, and so is a change to rollout criteria.
- Evidence per change. A LIVING spec holds intended state, not evidence. The DELIVERY and DEPENDENCY gates also prove by a per-change SNAPSHOT (DELIVERY_REPORT, DEPENDENCY_REPORT, [risk-and-gates.md](./risk-and-gates.md), Conditional gates). The other conditional gates prove by records inside their own artifact.
- Ended records. A registry never deletes a record. One that has ended (a flag retired, a dependency removed, a signal retired, a migration abandoned) collapses to one tombstone line in a Retired section: `FL-004 | retired 2026-09-30 | D-031 | key new_checkout_v2`. Tombstones count for id allocation.

## 7. Ownership overlaps, settled

- Decision, verification and change records are written by the deciding or observing skill: eng-architect its decision records, eng-scope the scope-change record (a D- entry), eng-verify the report, eng-debug the debug record, eng-review the review report. eng-document compiles and cross-links them into change summaries, release notes, PR text and migration notes, and never edits their content. eng-sync changes only a record's status, by a superseding entry, and raises CONFLICTING when a record disagrees with the code. The split between eng-document (history) and eng-sync (living context) is in [common-contract.md](./common-contract.md), section 14.
- eng-document's operational notes are change-tied records. They cite the executable procedure in its domain owner's section by `path@anchor` and copy no steps. A pre-existing SECURITY.md or runbook is human-authored: a skill edits only inside a section it owns, and otherwise leaves a proposal plus a diff (Write discipline).
- eng-audit is the only writer of AUDIT_REPORT and of the AS-BUILT facet. eng-scope and eng-sync read it and may take small delta reads, tagged OBSERVED, for the files in one change. If no baseline exists, say so. Require an Audit first only for legacy or unfamiliar work. "What is missing from an existing product" goes to eng-audit, then eng-scope.
- eng-audit may create a missing context file from observed reality. After that eng-sync owns it.
- FEATURE_INVENTORY is one record set keyed by F- id. GP- items come from comparing its INTENDED and AS-BUILT facets. The package inventory (AS-BUILT) sits in AUDIT_REPORT, section 6. DEPENDENCY_GRAPH always means feature to feature. DEPENDENCY_INVENTORY is eng-dependency's living record of third-party components, created by eng-dependency from that section and never by eng-audit. The SBOM is generated output, cited as `path@digest`. The run's execution graph is the WF- record. A constraint carries a tag for its source: owner, observed or design.
- eng-scope is the only writer of acceptance criteria (AC- ids and status). Other skills propose through a handoff to eng-scope: eng-uiux for behavioral and accessibility criteria, eng-test for testability edits, eng-verify for ambiguity, eng-debug for defect-derived criteria. The other delivery skills propose too: eng-data a migration window or an integrity rule, eng-devsecops a rollback rehearsal or a reproducibility rule, eng-dependency a license rule, eng-telemetry an SLO or an alert response time, and eng-feedback flag OFF behavior or a rollout abort criterion. eng-scope classifies each proposal as a clarification, a correction or additive scope, and gets the owner's approval whenever it is more than a clarification. Once approved, it becomes an AC-, or a need-level non-functional requirement recorded as an R-, that the gate's V- scenarios cite. A check with no approved target is UNKNOWN, with a U- item. No delivery skill writes an AC-.
- Each delivery skill writes its own artifacts and the files in its write scope ([common-contract.md](./common-contract.md), section 14). FEEDBACK_REPORT is evidence, and eng-scope decides what the product does next (common-contract.md, section 9).

## 8. Open items

- DECISION_LOG is the one home of every D- record: decisions, overrides, waivers and accepted risks. The skill that surfaces or receives a decision appends one entry. Other skills cite the D- id and never restate it. Entries are never edited, only superseded. eng-document renders the log into readable records, and eng-sync flags entries whose revisit condition is met.
- A-, U-, C- and D- entries share DECISION_LOG. Each has a status, open or closed, and the latest entry for an id wins. Add no other type prefix.
- Technical debt is a U- item tagged `debt`. eng-audit seeds them. eng-review and eng-develop append what they find or knowingly accept. eng-document lists open ones as known limitations in the change summary. eng-scope reads them when sequencing. Only the owner marks one accepted, scheduled or dropped.
- Limitations and follow-up work go in the change summary, not in a new register.
- Tag a D- record with one word when it is one of these, so eng-sync can list the open ones: `rollout-approval` (a rollout stage or its criteria), `production-step` (an A3 step on a production target, or an emergency one), `exception` (a dependency, license or security exception, or a bypassed control), `rollback-acceptance` (release condition 4), `data-copy` (a copy of production data). What each records is in [risk-and-gates.md](./risk-and-gates.md) (Waivers, Action classes, Release readiness).
- A record with a date to act on carries `revisit: DATE`, the nearest one: an FL- review-by or retirement date, an MG- expand or contract phase, a DP- exception expiry, an environment or certificate expiry. The default periods (an exception, a flag after full rollout) are limits in [risk-and-gates.md](./risk-and-gates.md). The skill that creates it also opens a U- item tagged `debt` that names the record and the date. It closes that item when the flag is retired, the phase has run, the exception is renewed or dropped, or the expiry is dealt with. eng-sync's revisit check reads these dates as it reads a D- or A- revisit. An overdue item is listed in INDEX and the sync report with its owning skill, and Sync opens the U- item only where none exists. Only the owner acts, and no process runs at a date.
- The orchestrator's done check reads the open items. No blocking A-, U- or C- item stays open unless a D- record accepts it (risk-and-gates.md, The done check).

## 9. Design records

UIUX_SPEC holds a UX charter and one UX contract per feature. The charter records the surface, accessibility target, platform, browser, viewport, locale and theme matrix, performance budget, design language, token location and inspiration. eng-uiux is the only writer. Audit findings go in AUDIT_REPORT, validation evidence in VERIFICATION_REPORT, and a direction choice in DECISION_LOG as a D- record. Bind the location by the discovery order above: the project's own design area, an equivalent, or `ux/` beside the other artifacts. Where token or component code exists, the code is the source of truth and the record points to its path and anchor. An external design file is cited by file key, node id, version viewed and date, and never copied. eng-sync reconciles tokens against code and reports drift.

## 10. Write discipline

- Never rewrite a whole file. Before writing a file that already existed, re-read it and compare with the version you started from. If it differs, stop and treat the difference as a human edit. Edit the smallest region.
- Text that was in a file before a skill touched it is human-authored. A skill adds its own text under its own heading, and that section is skill-managed. Everything else stays byte for byte. The default mode for a pre-existing file is a proposal plus a diff.
- eng-sync and eng-audit may update changed facts in place. If a fact contradicts a human decision, record a C- item and leave the decision unchanged. Recency is evidence, not authority.
- An agent context file is edited only inside a section the skill owns. A rules file, an agent or skill definition and the owner's memory change only by a proposal the owner applies.
- Engineering decisions, scope and evidence go to the state root only, never to the assistant's own memory. Memory and agent context files may hold the owner's standing instructions and a pointer to the state root. If a note and a state record disagree, record CONFLICTING and ask. Do not prefer either silently.
- Never edit or delete a decision, finding or conflict record. A change is a new record that supersedes the old one, and ids are never reused. History is version control's. With none, the WF record lists each artifact changed and why.
- Before creating a record, search for it by natural key (kind plus subject). Update it if found, otherwise create it. Report each write as create, update or noop, so a repeated Sync or a resumed run adds no duplicate.

## 11. Feature states

A feature (F- id) has sixteen possible states: Proposed, Scoped, Approved, Architected, In Development, Implemented, Tested, Verified, Reviewed, Documented, Released, Deferred, Rejected, Blocked, Needs Decision, Needs Rework. They are not one ladder, because Test and Review run in parallel and Review may finish before or after Verify. IMPLEMENTATION_STATUS therefore records three things per feature:

- A main-line stage: Proposed, Scoped, Approved, Architected, In Development, Implemented or Released.
- Four assurance flags: Tested, Verified, Reviewed, Documented. Each holds the candidate id and the evidence ids or report paths it was earned at. The flags are independent of each other.
- A hold marker: Deferred, Rejected, Blocked, Needs Decision, Needs Rework, or none. It records the main-line stage the feature was in, so work can resume there.

Each change appends one entry with the F- id, the stage, the flags, the hold marker, the actor and the time. The latest entry for an F- id is current. Two examples:

- `F-012 | stage Implemented | Tested a1b2c3d (test-run.txt) | Reviewed a1b2c3d (RF-007 closed) | hold none | skill:eng-review | 2026-09-21T10:00Z`
- `F-013 | stage Approved | no flags | hold Needs Decision from Approved (U-021) | skill:eng-architect | 2026-09-21T11:20Z`

The headline state is derived and never typed. Take the first that applies:

1. The hold marker, if there is one.
2. Released, when the feature's stage is Released.
3. The highest of Tested, Verified, Reviewed, Documented whose flag is set and whose earlier flags are all set. A flag the tier does not require is ignored.
4. The main-line stage.

So F-012 above shows Tested, with Reviewed listed beside it, because Verified is not set. A feature is reported as working only when its Verified flag is set with evidence. Code existing never moves a feature past Implemented.

Only the skill named below may move a feature into a state, and only with the evidence named.

| State | Moved into by | Enters from | Evidence required |
| --- | --- | --- | --- |
| Proposed | eng-scope | none | A source (the owner's words, a document, a handoff) and an F- id. Other skills send proposals to eng-scope |
| Scoped | eng-scope | Proposed | User, problem, value, MVP class, dependencies and at least one AC- with status. No blocking U- item on it |
| Approved | eng-scope, on the owner's decision | Scoped | A D- record with the owner's words, date, scope version and the F- and AC- ids covered. A revised artifact voids it until re-confirmed |
| Architected | eng-architect | Approved | Every decision the feature depends on is DECIDED (D- ids), the source of each value named, contracts recorded. A user-facing feature also needs an owner-approved UX contract. Not applicable at T0 |
| In Development | eng-develop | Approved, or Architected where the tier requires it | Approval present, or waived by a D- record, or SCOPE not required at the tier and omitted by the plan. A restore point taken and the baseline recorded |
| Implemented | eng-develop, or eng-debug for its own fix | In Development | A candidate (below) and the local validation output |
| Tested (flag) | eng-test | Implemented | TEST gate met on the candidate: run output, new tests shown to fail when the behavior is absent, or a D- for a justified exception |
| Verified (flag) | eng-verify | Implemented | A report with a status per AC- id on the candidate, each PASS or carrying a D- acceptance, and the environment class used |
| Reviewed (flag) | eng-review, with eng-uiux review mode for a user-facing change | Implemented | Verdict APPROVED or APPROVED WITH CONDITIONS on the candidate, no unaccepted blocking finding, at the tier's independence level |
| Documented (flag) | eng-document | Verified | A record citing the candidate, the Verify evidence and the decisions, with known limitations listed |
| Released | eng, through the RELEASE gate | Documented, with the SYNC gate passed | The owner's go decision as a D- record, the gate result, a release note with its anchor, and the FL- id with its rollout plan when a flag or staged release is used |
| Deferred | eng-scope, on the owner's decision | any stage | A D- record with the type (temporarily deferred, or architecturally important future requirement) and a revisit trigger |
| Rejected | eng-scope, on the owner's decision | any stage | A D- record with the owner's words, date and reason. Reopened only by a change-control D- record, which is checked before a new change opens |
| Blocked | the skill that meets the dependency | any stage | The external dependency and the condition that unblocks it |
| Needs Decision | the skill that meets the question | any stage | The question and a recommendation, as a U- item |
| Needs Rework | the skill whose gate failed, or eng-scope when the owner rejects an assumption | any stage from Implemented | The failed gate, the finding id and the skill that fixes it, or the rejected A- id |

- Scope classes map to states. MVP proceeds to Scoped. Required after MVP, Important future capability and Optional or speculative give Deferred. Explicitly rejected gives Rejected. Unknown or requires decision gives Needs Decision. Record the owner's words, date and reason for each rejection.
- A hold marker is cleared by the decision or skill in its row. Deferred, Rejected and Needs Decision are cleared by an owner D- record. Blocked is cleared when its condition is seen to hold. Needs Rework is cleared when eng-develop delivers a new candidate. When the owner rejects an ASSUMED item, each feature that depends on it gets Needs Rework naming the A- id.
- A feature Blocked is about an external dependency. A node BLOCKED in the run ledger is about a run. The two are recorded separately.
- At T0 and T1, which have no RELEASE gate, the owner's release decision as a D- record is enough to enter Released. The feature workflow exits at release-ready: Documented, with the SYNC gate passed. A defect in a Released feature is the hold marker Needs Rework with a DB- link, and the stage stays Released. There is no Deprecated, Removed or Reopened state.
- Released means exposed to real users under the rollout plan, and it is entered once. The go D- authorizes rollout stage 1 as an A3 step, and the orchestrator enters Released only once that step's result entry shows the stage actually ran, never on the D- alone (authorization is not evidence of exposure). The stage and the percentage live in the FL- record and never in IMPLEMENTATION_STATUS, and the F- stays Released while they change.
- Each later stage or percentage change is an A3 decision, recorded as a D- tagged `rollout-approval` in the FL- record. It is not a new RELEASE gate unless the candidate changes.
- A flag is not done until retired. Retirement is upkeep (workflow G in [workflows.md](./workflows.md)): eng-develop removes the flag code as a new candidate through the gates the tier requires, then eng-feedback sets the FL- to retired with a D- and a search that shows no references. The record collapses to a tombstone.
- A change with no feature of its own (platform, data, supply-chain or observability work) is recorded in one of two ways. When the owner asked for an outcome, record it in FEATURE_INVENTORY as an F- tagged `platform`, `data`, `supply-chain` or `observability`, with AC- written by eng-scope from the need-level non-functional requirements, so VERIFICATION has criteria to compare. A routine change (a patch dependency bump, a pipeline tweak) needs no F-: its AC set is the AC- ids of the features that run on the changed component, taken from the blast radius. It moves no F- state. With a plan it is tracked by its WF- node and conditional gate. On a light path it keeps no record.
- There is no Designed state. For a user-facing surface, eng-uiux runs after eng-scope and before eng-architect. The owner's approval of the direction is a D- record that the UX contract cites. Without it the feature is not moved to Architected.
- Test and Review run in parallel when their inputs are independent. If Review may change code, Review finishes first, so Verify runs on what ships. Each writes only its own flag. In a parallel group each node returns its status entry in its Result block, and one writer appends them (see Concurrent writers, ids and interrupted writes).

## 12. The candidate, and what goes stale

- A candidate is an anchor plus a footprint. The anchor is the commit id once the work is committed, the base revision plus a hash of the footprint diff before that, or with no version control the content hashes of the footprint files. The footprint is the list of paths the change touches. Each skill that writes records and returns its own footprint: eng-develop and eng-debug for code, and eng-devsecops, eng-data, eng-dependency, eng-telemetry and eng-feedback for pipeline, migration, lockfile, telemetry and flag files. The candidate of a change is the union of those footprints. The orchestrator records it once at the join (the integrator in team mode, eng-develop when it writes last), and the IMPLEMENTATION_STATUS entry cites that candidate. Test, Review and Verify read the union.
- eng-test, eng-verify, eng-review and eng-document each record the candidate they examined and read only its footprint. A path changed outside the footprint is reported, not folded in. On a shared or dirty tree the candidate is the base plus the footprint paths and their diff, never the whole tree.
- A later change to the footprint (code or tests) makes every flag earned on the older candidate stale. The orchestrator clears them and re-runs only the cleared gates. A changed acceptance criterion voids the flags earned against its old wording.
- A release can carry more than the code revision, which already pins the lockfile and any in-repo infrastructure code. Then the candidate also names, for what the release carries, the build artifact digest, an external infrastructure revision, the MG- ids applied to the target and the flag configuration version. Workflow F step 1 pins each of them, eng-verify records what it exercised, and RELEASE condition 5 compares all of them ([risk-and-gates.md](./risk-and-gates.md)). A change to one of them voids only the gates that read it.
- In team mode an instance returns a slice candidate, an anchor plus its footprint, and earns no flag. The integrator forms the integration candidate from the union of footprints and moves the F- to Implemented once, with local validation output of the merged tree. Test, Review and Verify earn flags only on that candidate, and one writer appends the status entries ([team-mode.md](./team-mode.md)).
- Merging or publishing a candidate needs the owner's approval (see Action classes in [risk-and-gates.md](./risk-and-gates.md)).

## 13. Entering an existing project

Entering an existing project must not erase its history. Answer eight questions and record each answer where the table says. The order of skills is in [workflows.md](./workflows.md). The realization classes are in [epistemic-model.md](./epistemic-model.md).

| Question | Recorded as | Answered by |
| --- | --- | --- |
| 1. What the project claims to be, from documents, requirements, tickets, specifications and owner statements | INTENDED and DOCUMENTED statements in the INTENDED facet of FEATURE_INVENTORY, each with its source. A claim is not proof of implementation | eng-scope, from what the owner and the documents say |
| 2. What it actually is, from the repository and the running system | AUDIT_REPORT, AS-BUILT with OBSERVED evidence, and a list of what was not inspected | eng-audit |
| 3. What is completed: features demonstrably implemented and working | Realization class COMPLETE, with the observation that shows it works | eng-scope, joining the audit's evidence to the owner's intent |
| 4. What is partially complete | PARTIAL | eng-scope, as above |
| 5. What is missing: requirements with no meaningful implementation | NOT BUILT | eng-scope, as above |
| 6. What is contradictory | BUILT INCORRECTLY or BUILT DIFFERENTLY BUT ACCEPTABLY, a GP- item citing both facets and, where sources disagree, a C- item for the owner | eng-scope, as above |
| 7. What is undocumented: behavior or decisions embedded in code | BUILT BUT UNDOCUMENTED, and a U- item for each embedded decision | eng-scope, as above |
| 8. What should happen next, from the owner's goals and the discovered state | The recommended next action in PROJECT_SCOPE, and the computed next-action line in INDEX. NOT YET DECIDED for whatever the owner has not settled | eng-scope proposes, the owner decides |

- Each intended item gets exactly one realization class, kept beside the item in the gap section of PROJECT_SCOPE.
- Anything found built enters at Implemented at most. It reaches Verified only through verification evidence. What is intended and not built enters at Proposed or Scoped, as the owner decides.
- Until Audit evidence exists, the inherited picture is INFERRED. Existing documents, tickets and logs are adopted as described above, never replaced.

## 14. INDEX and load order

- INDEX.md holds at most 120 lines, with one line for each domain the project has (data, delivery, dependency, observability, rollout). A domain line holds counts only, never a live rollout percentage. The blocking items are listed by type with the ten latest ids. Create it only once the state holds more than about five artifacts. eng-sync keeps it. Its shape:

```
schema: 1
project: name, kind, version control, state root
tier: T2 because real users and personal data, rated 2026-09-21
anchor: a1b2c3d at 2026-09-21T10:00Z
artifact map: role, path, writer, one line each
active runs: WF-004 PARKED, next safe action: run eng-verify on F-012
claims: 2 open (WF-005 develop-2, WF-005 data-1), 0 stale, 1 held by a person
status: 14 features, 3 Verified, 4 Implemented, 2 Needs Decision, 5 Proposed (counted from status.md)
data: 2 migrations not applied to E3
delivery: 3 environments, nearest expiry 2026-11-01
dependency: 1 exception, nearest expiry 2026-10-15
observability: 2 alerts open
rollout: 4 flags active, 1 past its retirement date
next action: eng-verify on F-012, because Tested and Reviewed are set and Verified is not
blocking items: U-011, U-014 | A-003 | C-002
```

- Load in this order:
  1. the standing constraints in the project's own rules file;
  2. INDEX, or the context file when there is no INDEX;
  3. the project profile;
  4. only the records the skill's inputs name;
  5. the last entries of the WF record and the claims view, when resuming.
- A missing or stale INDEX is a trigger for eng-sync. It is not a reason to read everything.
- Project status and the next-action line are computed from records, never written from memory. They count features per state and list blocked and Needs Decision items and the open U-, D- and C- lists. Each line names the records it counted, and the next action states its reason. Recompute when a state changes. A hand edit needs a D- record.
- A new engineer or session that reads INDEX, the profile and the open items gets a reliable picture of the current state, with remaining conflicts visible.

## 15. Workflow record and run ledger

WORKFLOW_RECORD is append-only, with one JSON object per line, in one file or, for concurrent workflows, in a folder of files with one writer each (see Concurrent workflows and the claims view). Multi-step orchestrated work keeps it so a new session resumes without redoing work. Each entry carries a `type`:

| Entry | Written | Holds |
| --- | --- | --- |
| plan | by eng at plan time | WF- id, the request in one line, tier and reason, gates required and any left out with the reason, the conditional gates triggered or N/A with the reason, baseline, the claims of other workflows and people found, nodes with their dependencies and parallel groups, the limits in force |
| node | by each skill run, and by eng | WF- id, node id, skill, purpose, status, `based-on`, artifact ids read and written, candidate id, gate result and the revision it ran on, actor, time |
| dispatch | by eng, before launching a subagent | WF- id, node id, the agent, the brief, the paths it may write |
| claim | by eng, at dispatch, for each write instance. The instance then appends renew and result. Eng writes the merged and release entries after the return | the claim fields listed under Concurrent workflows and the claims view |
| started, result | around an outward or hard-to-reverse action | the action, then its outcome |
| foreign, turn, turn-end, transfer, join | by eng in the plan record, only when TEAM is on | a claim of another party found at plan or dispatch, a commit turn and its end, a change of lead, and a copy of the claims view at a join |
| event | by whoever sees it | an owner message with its change class, a process started or stopped with its id, a stop point with the next safe action |
| end | by eng, last | COMPLETED, PARKED or ABANDONED, with the reason |

- Node status is PENDING, RUNNING, DONE, DONE WITH CONDITIONS, BLOCKED, ROUTED BACK, STALE or UNKNOWN. Gate result is PASS, FAIL, WAIVED (with the D- id) or N/A.
- `result` has two uses, told apart by the file. In the plan record it closes a `started` entry. In an instance file it is the returned Result block (Concurrent workflows and the claims view).
- Write `started` before a payment, a message, a migration, a deletion or any other outward or hard-to-reverse action, and `result` after it. A `started` entry with no `result` is UNKNOWN on resume: probe the real state and ask the owner before repeating it. Never replay a non-idempotent step automatically, and re-confirm earlier approvals.
- A new entry for a node supersedes the earlier one. Entries are never edited. On any stop, finish or undo the current edit so the tree is consistent, stop any process you started, and log the stop point and the next safe action.
- A specialist run alone that writes an artifact appends one node entry under a new WF- id, with the actor and no plan. A read-only question, and a trivial change under the light paths in [workflows.md](./workflows.md), keep no record.
- The plan may stay in the conversation for a single-node task. It is written down for anything longer.
- Examples:
  - `{"wf":"WF-004","type":"node","node":"n3","skill":"eng-verify","status":"DONE","based-on":["requirements@6"],"candidate":"a1b2c3d","gate":{"VERIFICATION":"PASS"},"actor":"skill:eng-verify","time":"2026-09-21T10:00Z"}`
  - `{"wf":"WF-004","type":"started","node":"n5","action":"apply migration 0012 on staging","actor":"skill:eng-develop","time":"2026-09-21T10:20Z"}`

## 16. Concurrent workflows and the claims view

Several workflows, several agents running one skill and several people can work in one project at once. [team-mode.md](./team-mode.md) owns when instances are used, the roles, integration and the Git rules. This section fixes where the records live and what a claim holds. It applies when the plan has TEAM on. A workflow with TEAM off writes no claim entries, keeps the single-file ledger, and its write paths in the plan and dispatch entries are its claim. Instances never coordinate with each other. The orchestrator, these records and version control are the only channel, and a finding for another instance travels as a routed item through the orchestrator.

- No two writers share a file, coordination files included. A file has one writer at any moment, and every file below uses the entry grammar of the workflow record. The plan record and the instance files are the one run ledger of that workflow in several physical files, never a second ledger, and the claims view is computed from them.

```
work/runs.jsonl                     the ledger of solo runs and of a workflow that keeps the single-file layout
work/runs/WF-004/plan.jsonl         the orchestrator only: plan, nodes, dispatch, started and result, events, foreign claims, turns, transfers, joins, end
work/runs/WF-004/develop-2.jsonl    its claim, created by the orchestrator at dispatch, then that instance's own entries, and the orchestrator's merged and release entries after it returns
work/restricted/                    restricted reports (see What is committed, and who commits)
```

- The path is the absolute state-root path in the main checkout, which every brief names. Records never live inside a worktree, because a worktree holds tracked files only.
- The first workflow to start keeps `work/runs.jsonl`. A workflow that starts while another is open, and every workflow that uses instances, keeps its records in its own folder. INDEX, status and resume read both.
- An instance key is the skill name without `eng-`, a dash and a number from 1, for example `develop-2`. It names the record file, and a number is never reused inside a workflow. The `#` form is for prose only.
- Allocate a WF- id by creating `work/runs/WF-nnn/` without the parents option, which fails when the folder exists. First check that no branch `eng/WF-nnn/*` exists. The number is the highest one found in the ledger, the folders and the branch names, plus one. On failure take the next number. A workflow that keeps the single-file layout leaves its folder empty. The folder is the workflow's first entry in the claims view.
- A read-only agent has no Write tool, so the orchestrator writes its whole file: the claim before launch, then the result or release entry from the returned Result block ([team-mode.md](./team-mode.md), Roles and the coordination channel).
- The claims view is read, never kept as a file of its own. It is the latest claim entry of every instance file in `work/runs/WF-*/`, the write paths named in the plan and dispatch entries of the single-file ledger, and the claims of people and other sessions, which the orchestrator records as `foreign` entries in the plan record ([team-mode.md](./team-mode.md), Claims, and Git protocol, rule 10). A `join` entry in the plan record holds a copy at each join. Every orchestrator, and every specialist run alone, reads the view before it writes ([common-contract.md](./common-contract.md), Start protocol). Nobody touches, reformats or reverts a path another party holds.
- Claims. A claim is an advisory record of what an instance will write, read and use, and never a lock. [team-mode.md](./team-mode.md), Claims, holds the entry fields, the overlap test, the exclusive creation at dispatch, the life of a claim (stale, parked, merged, released, and the release reasons), the environment claim and the commit turn. Three points fix the record layout. Only the orchestrator writes a claim, at dispatch and never at plan time. An instance file uses the entry types `claim`, `renew`, `result`, `release` and `merged`. Every stop path ends with a `release` entry that names the reason and the footprint, and the orchestrator writes it.

## 17. Baseline, change detection and resumption

- At plan time record the baseline: the revision plus a hash of the diff over the paths in scope, or with no version control a fingerprint of those files (path, size, content hash). The state is stable while the baseline is unchanged. The commands are in [orchestration-mechanics.md](./orchestration-mechanics.md).
- Recheck it before each node, at every parallel join and on resume. If another writer changed anything in it, stop dispatching and replan. A change inside a node's read set makes that node and its dependants STALE, and they run again. A change inside the footprint but outside every read set is noted, and work goes on. A foreign change in a path a node will write stops that node. Nodes the change does not touch stay done.
- Never revert, stage or commit a change you did not make. Name it under UNRESOLVED (common-contract.md, Safe handling).
- With claims, the recheck reads only paths outside every open claim, and compares each instance with its own claim and its last recorded hashes. Its own writes inside its claim are expected. A write inside a claim by a party that does not hold it, or outside it by the holder, stops that instance ([team-mode.md](./team-mode.md)).
- A new session reads INDEX, then the WF record, then rechecks the baseline. Completed nodes are not re-run because a session is new. From these it can tell:
  - the current state (INDEX);
  - the current task and dependency graph (the plan entry);
  - the completed, pending and failed invocations and the artifacts produced (the node entries);
  - the unresolved decisions (the open items);
  - the next safe action (INDEX and the last node's NEXT).
- A dispatch with no Result block is UNKNOWN. Show the owner its changed paths with a recommendation, adopt its output only if it validates, and never keep or discard it silently. An unparsable record is UNKNOWN and is not repaired by guess. An open claim with no live agent is also UNKNOWN on resume. Read its worktree and commits, adopt work only inside its claim and only if it validates, and never delete or reset a worktree of unknown state.
- How dispatches are launched and collected is in orchestration-mechanics.md.

## 18. Versions, anchors and links

- Every LIVING artifact carries an integer `version`. Bump it on any material change: an id-bearing record added, removed or changed, or a status change. An editorial edit does not bump it. A SNAPSHOT or a LEDGER keeps `version: 1`. A downstream artifact, run node or verification record states `based-on: ARTIFACT@version` for each upstream artifact it used. A mismatch marks it stale, and only the affected downstream nodes are redone.
- An OBSERVED or INFERRED record names its source as `path@anchor`, where the anchor is a commit id or, with no version control, a content hash. The other provenance fields are in epistemic-model.md. A record is stale when a source path changed since its anchor. Any skill may run the check. Only eng-sync rewrites stale records. A stale count above zero is a trigger for eng-sync.
- Each record names related ids on one `refs:` line: an AC- refers to its R-, a V- to its AC-, an RF- to an AC- or F-, a DB- to its F- and V-. A test names the AC- it covers in its name or a comment, following the project's own convention. eng-verify lists the AC- ids per result. The chain from requirement to criterion, test, verification and finding can then be searched.
- eng-sync checks that ids are unique and that every `refs:` target exists. A duplicate id is a C- item and is not renumbered silently.

## 19. Concurrent writers, ids and interrupted writes

- A path has one writer at a time. Parallel nodes never write the same artifact. Each returns its proposed entries in its Result block, and one writer appends them.
- In team mode the same holds for every shared ledger and living artifact, DECISION_LOG and IMPLEMENTATION_STATUS included, even where an artifact's row names the skill that surfaces the item as its writer. An instance appends to none of them. The writer named in the plan appends the returned entries by compare-and-swap: read the file hash, write only if it is unchanged, otherwise read again ([team-mode.md](./team-mode.md)).
- A new id is the highest existing id of that prefix plus one, read from the artifact and its archive at write time. Retired ids count. Ids are never reused. A project's own ids stay as they are.
- Id blocks, in team mode. An instance gets a block of 50 per prefix (a limit in [risk-and-gates.md](./risk-and-gates.md)) for the ids it writes into its own artifact: RF-, V-, DB-, MG-, DP-, TS- and FL-. AC-, R-, F-, D-, U-, A-, C-, GP- and WF- get no block. They live in single-writer artifacts, so an instance returns local keys and the one writer renumbers each as highest plus one and rewrites the `refs:` lines of that batch. The block is recorded in the claim, and an unused id is retired. Lockfiles, generated files and migration file numbers follow [team-mode.md](./team-mode.md), Shared things, contracts, ids.
- Use targeted edits, never a whole-file rewrite from an earlier copy. Write each ledger entry as one whole line in one edit, so an interrupted write leaves the entry or nothing. A partial line is UNKNOWN.
- Move a "last synced" pin only after all its edits land, so an interrupted run is simply run again. If a file changed since you read it, stop and read it again.
- A second session on the same tree is caught by the baseline recheck. No lock or lease file is used: a claim is an advisory record, and a violation of it is caught the same way.

## 20. Size, trimming and archive

These defaults apply to files the skills create, never to adopted project files. The owner may change them by a D- record. Each number is also in the limits table of [risk-and-gates.md](./risk-and-gates.md), and a delivery skill adds its own limit rows there.

- An agent context file stays under 200 lines. INDEX stays at 120 or fewer. Any other artifact over 400 lines is split by area. A single notes file that holds several artifacts follows the same limit.
- State each fact once and refer to it by id.
- The domain artifacts follow the same limits. INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC and DEPENDENCY_INVENTORY hold decisions and classifications and point to code, never copy it. The inventory lists direct dependencies, and transitive ones by count and hash. The SBOM is generated. A lockfile changes only by the package manager's command ([common-contract.md](./common-contract.md), section 13). Split an artifact over 400 lines by area: environment or service, database, lockfile root, critical workflow, feature area.
- eng-sync proposes trimming. The owner approves any deletion. Text is marked STALE or SUPERSEDED with date, reason and evidence and kept until then.
- No ledger is rotated until it passes 400 lines. Then, with the owner's approval, move its oldest closed entries to an archive file beside it. Nothing is deleted and ids stay valid.
- Tombstones in a registry are archived beside the file only past 400 lines, with the owner's approval. Nothing is deleted, and they still count for id allocation.
- A finished workflow's folder stays in `work/runs/` until the owner approves moving it to `work/archive/`. It leaves the claims view once every claim in it is released or failed.

## 21. Projects without version control or a docs folder

State works without either. The state root defaults to `engineering/` at the project root. Anchors are content hashes and the candidate is the hashes of the footprint files. History is the WF record, which lists each artifact changed and why. The restore-point and snapshot rules are in [project-kinds.md](./project-kinds.md) and common-contract.md (Safe handling). When the state root has no version control, say so once and recommend git or a dated copy of the folder. Never initialize a repository or make copies without the owner's yes. Instances in such a project work on disjoint files, or in an owner-approved staging copy, against a hash baseline ([team-mode.md](./team-mode.md)).

## 22. What is committed, and who commits

- Decisions, scope, requirements, architecture, the domain artifacts, reports, the changelog and INDEX are committed together with the change they describe. Working files (the WF record and every claims record, snapshot copies, large evidence, restricted reports) live under `work/`, which the project keeps out of version control. Propose the ignore entry and never write it unasked.
- Who may commit, push, merge, tag or publish is the authority rule in Action classes in risk-and-gates.md. A skill commits only when the owner asks, through the project's own commit procedure or the template's commit skill (`.claude/skills/commit/SKILL.md`), one commit per the project's `.claude/rules/git-workflow.md`, staging only its own named paths. A project's own protocol overrides these defaults.
- The infrastructure, pipeline, migration, lockfile, flag and telemetry files that the domain artifacts point to are source. They are committed as part of the candidate, by whoever commits under the authority rule.
- Record environments by role and class, with a pointer to where the identifiers live. Never write the identifiers themselves (account ids, hostnames, network layout, endpoints) into a committed artifact.
- Unpatched vulnerability details, threat-boundary records and infrastructure security findings go in a restricted report under `work/restricted/`. A committed artifact cites it by its RF- or TS- id until the flaw is fixed, then records the outcome without the exploit detail. This generalizes the security-work rule in [workflows.md](./workflows.md).
- In team mode the commit request is the owner's approval of the team plan, and the rest of the authority rule stands ([risk-and-gates.md](./risk-and-gates.md), Action classes). Changelog fragments are tracked files committed on the instance's branch ([team-mode.md](./team-mode.md)).

## 23. Secrets, personal data and conventions

- An artifact never holds a secret or personal data. Name where it is (path and line, no value) and describe it. Redact a capture (log, screenshot, output tail) before it is stored. The rule is in common-contract.md (Safe handling).
- The domain artifacts add these cases. A secret is named by its store and key name, never its value, and a credential is never a file inside a worktree. A flag's targeting and an analytics event hold segment names and field classes, never user identifiers. A migration plan, a telemetry sample and any other evidence use synthetic or masked data, redacted before they are stored. Exported dashboard, alert and pipeline files can carry webhook addresses or tokens: check each one and name any hit by location.
- Paths in artifacts are relative to the project root, use forward slashes and carry no drive or user name. Times are ISO 8601 in UTC, for example 2026-09-21T10:00Z. Actors are `owner`, `skill:eng-NAME` or `agent:NAME`, and an entry from a team instance also carries its instance key. Ids and keys are ASCII. Content keeps the project's own language.
- Files are UTF-8 without a byte-order mark. Keep an existing file's own line endings and encoding. A new file follows the project's other files.
- Every skill-written artifact opens with `schema: 1` and `version: N`, then the status line that interaction-matrix.md describes. A JSONL file has no header, and INDEX carries the schema number for the whole state root. A missing number means 1. A skill that meets a higher number stops and reports. One that meets a lower number reads the file and does not rewrite it in place. Migration is an explicit eng-sync task the owner approves.
