# Team mode

How several agents of one skill, and several people, work in one project at the same time, and how they claim work, commit and sync in Git without conflicts. Read it only when the plan says `TEAM: on`.

Contents: 1 Principle and trigger. 2 Terms. 3 Roles and the coordination channel. 4 When to add instances, and what it costs. 5 Partitions, and what each skill does as one of several instances. 6 Claims. 7 Shared things, contracts, ids. 8 The Git protocol (rules 1 to 10). 9 Projects without Git. 10 Integration, conflicts and checks in code. 11 The Result block, and failures. 12 The plan, status, report and done check in team mode. 13 Limits. 14 Testing the protocol safely. 15 Worked example.

Related files, all in this folder: [state-model.md](./state-model.md) (workflow record, artifacts, ids, the candidate), [orchestration-mechanics.md](./orchestration-mechanics.md) (briefs, parallel safety check, baseline, valid returns, cleanup), [risk-and-gates.md](./risk-and-gates.md) (tiers, action classes, limits), [common-contract.md](./common-contract.md) (precedence, Result block, safe handling), [interaction-matrix.md](./interaction-matrix.md) (routing findings), [workflows.md](./workflows.md) (chains), [plan-format.md](./plan-format.md) (plan template), [project-kinds.md](./project-kinds.md) (no version control), [epistemic-model.md](./epistemic-model.md) (identifiers), [skill-evals.md](./skill-evals.md) (scenario grading).

## 1. Principle, and when this file applies

Prevent conflicts by construction: disjoint claims, one writer per shared thing, contracts frozen first. Detect them early: the footprint check and the dry-run merge. Resolve them in one place: the integrator. Agents never coordinate peer to peer, only through the orchestrator, the workflow record and Git. The owner stays the decision authority: nothing launches without the owner's approval of the team plan (section 4).

- The plan carries `TEAM: off` while it has one write node at a time. That writer's declared write paths are its claim, and no claim entry is written.
- The plan carries `TEAM: on` when it holds more than one concurrent write instance, of one skill or of several, or when the claims view (section 6) shows another party's claim in this project. Only then is this file loaded and the claim, branch and id-block steps run. Every pointer to this file says "only when TEAM is on".
- Which different skills may run at the same time is decided by the safety check in orchestration-mechanics.md (Parallel work). This file adds several instances of one skill, and every concurrent writer holds a claim.
- The project's own commit protocol, path ownership and serialize-always list rank above this file (common-contract.md, Precedence). Where they forbid a step here, use shared-tree mode (section 8).
- Only the orchestrator creates instances, in the main session (orchestration-mechanics.md, Where each skill runs).
- TEAM mode is an explicit exception to Gate 3 of `.claude/rules/ai-orchestration-decision-gate.md` (single writer, many readers: one agent mutates at a time, and commits serialize). The exception holds only on the owner's opt-in, recorded as the approval of the team plan (section 4), and only on these terms: the write partitions are disjoint and each lives in its own worktree, so each writer has its own index; any tree that is still shared commits by turns, one at a time (section 8, rule 4); and the agents in flight never exceed the concurrency cap in `.claude/skills/deliver/references/dispatch.md`, "Fan-out budget", nor the lower caps of section 13. Without that approval, or where any term fails, the default stands: `TEAM: off`, one writer at a time.

## 2. Terms

| Term | Meaning |
| --- | --- |
| Instance | A separate agent running one skill on one partition of the work. |
| Instance key | The skill name without `eng-`, a dash and a number from 1, for example `develop-2`. It names the record file, the branch and the worktree. Numbers are never reused inside a WF. Prose may write `eng-develop#2`, but `#` never appears in a command or a file name. |
| Partition | A slice of the work with disjoint paths and artifacts (section 5). |
| Claim | An advisory record of what an instance will write, read and use (section 6). |
| Wave | Claims with no dependency on each other. Rule 6 of section 8 sets each wave's base, which is recorded per claim. |

The lead, integrator and contract owner are roles (sections 3 and 7). The integration branch is `eng/WF-nnn/integration`, built in its own worktree (rule 6). Worktree mode and shared-tree mode are in section 8.

## 3. Roles and the coordination channel

| Role | Chosen how | Does | Never |
| --- | --- | --- | --- |
| Orchestrator | One per workflow, in the main session | Plans, writes claims at dispatch, dispatches, grants commit turns, verifies in code, integrates by default, reports | Decides an engineering matter |
| Lead instance | The lowest-numbered instance of a skill in the group, fixed in the plan. Only the orchestrator reassigns it, by a `transfer` entry | Writes the skill's shared artifacts in a reduce step after the join, from the peers' Result blocks. The reduce step is a later run under the lead's key: the orchestrator appends a new claim to the lead's file, and the run works alone in the integration worktree, committing there with `git -C <integration worktree> commit --only` (rule 3) | Dispatches, or writes a shared artifact at the same time as its peers |
| Integrator | The orchestrator, inline, by default. A subagent integrator only for merges and checks | Merges instance branches, runs the per-merge checks, resolves mechanical conflicts | Resolves anything else: it returns every other conflict unresolved. A subagent integrator works only in the integration worktree |
| Contract owner | By contract (section 7) | Freezes, versions and alone changes its contract | Changes it without a contract stop |

- The workflow record is the only channel (state-model.md, Workflow record and run ledger). Its entry types, statuses and one-JSON-object-per-line grammar are unchanged. Team runs write the files below. Solo runs keep `work/runs.jsonl`. INDEX, status and resume read both.

| File, under the state root | Writer | Holds |
| --- | --- | --- |
| `work/runs/WF-nnn/plan.jsonl` | The orchestrator only | Every entry the orchestrator writes under state-model.md (plan, node, dispatch, started, result, event, end), plus foreign claims, commit turns, transfers, and a `join` entry at each join that holds the merged claims view |
| `work/runs/WF-nnn/<key>.jsonl` | One writer at a time. The orchestrator creates it with the claim entry at dispatch and writes the merged and release entries after the return. The running instance appends renew and result. For a read-only agent the orchestrator writes every entry | The claim, renewals, result (the returned Result block), merged and release |

- Give every instance the absolute path of the main checkout's state root. Never write a record inside a worktree: a worktree holds tracked files only, and `work/` is untracked.
- Read-only agents (reviewer, researcher, prompt-writer, verifier, debugger) have no Write tool, so the orchestrator writes their claim, result and release entries (orchestration-mechanics.md, The subagent brief). They need no branch and no worktree: they read the base checkout or the integration worktree by absolute path.
- Instances never message each other. A finding for another instance travels as a routed item through the orchestrator (section 10).
- The only information an instance takes from outside its claim is the base revision, the frozen contracts and the items in its brief. It never reads or writes another instance's branch, worktree or record. Dependent work runs as a later wave, branched from the integration tip after the earlier wave merged.
- In team mode no instance appends to a shared ledger or living artifact, which overrides the artifact table of state-model.md. An instance returns proposed entries in its Result block, with local keys (`develop-2:U1`) or ids from its own block (section 7). The writer named in the plan (the orchestrator, or the lead in its reduce step) appends them verbatim by compare-and-swap and renumbers local keys to highest plus one. The state root is outside every write claim except an instance's own record file and changelog fragments.

## 4. When to add instances, and what it costs

Add write instances only when all of these hold:

- at least two independent partitions, each touching 6 or more files or about 10 minutes of work;
- the contracts between them are frozen (section 7);
- the elapsed-time saving exceeds the coordination cost, counted in the plan: worktree setup, integration and consistency review.

Never add them for a light path, a change to one file, tightly coupled code, an unresolved contract, or a T3 critical path unless the owner approves it. The per-skill matrix in interaction-matrix.md gives Develop and Debug one writer per path, so they qualify only for disjoint partitions, and Verify keeps one instance (section 5). The plan records the decision either way: `TEAM: on` with the reason, or `TEAM: off` with the reason.

Readers fan out freely within the batching limits (about 50 items, a result schema, coverage counted in code, effort low for mechanical work: orchestration-mechanics.md, Limits). Writers are capped by section 13, scaled down as the tier rises. A pure read-only fan-out with no writer running follows the batching limits and the cost statement only.

The owner approves the team plan before launch. The plan prints, and the approval covers:

- instances by skill and model tier, times the estimated tokens each (the task, plus the shared references each instance loads);
- worktree setup time, plus the integration and consistency-review runs, and the elapsed-time estimate against doing the work sequentially, which is what justified team mode;
- the branch pattern, the paths per claim, the per-instance commits and the local integration merge. This is the owner's request for exactly those A1 and A2 actions (risk-and-gates.md, Action classes). Push, tag, pull request, merge onto the main line and deleting unmerged work stay owner-only A3 steps.

State the cost line again if a redo or a new wave adds instances beyond it. Metered cost follows risk-and-gates.md, Time, cost and data leaving the machine.

Unattended (common-contract.md, Questions to the owner): read-only fan-out is allowed within the stated cost. Write instances and instance-branch commits run only under a team plan the owner approved before leaving, naming the count, the tier, the cost and the branch pattern. Landing, push and pull request never run unattended. Without that approval the plan is parked, with the U- queue reported right after the outcome line.

**The order of a team run.**

1. Orient: fetch, record the team facts, list the foreign claims (section 8, rules 1 and 10).
2. Plan: partitions, waves, mode, shared-file list, frozen contracts, id blocks. Print the TEAM line and the cost. The owner approves.
3. Freeze the contracts and generate derived artifacts into the base (section 7).
4. Claim (section 6), then create each worktree and install (rule 1).
5. Dispatch every instance of a wave in one block, each with a Team block (section 11).
6. Join: validate every return and run the five checks (section 10).
7. Integrate one instance at a time: footprint, dry run, merge, build (rule 6). A later wave is cut from the integration tip, then steps 5 to 7 repeat.
8. Reduce: each lead writes its shared artifacts and snapshots (section 3).
9. Test, Review and Verify on the integration result (rule 7). Document and Sync follow as a later wave from the integration tip, and the lead Document appends the changelog (section 7).
10. Report, and stop for the owner's landing decision. Then clean up (rule 9).

## 5. Partitions, and what each skill does as one of several instances

Partition by the key in the table. The partitions must have disjoint paths and artifacts, or the plan does not use team mode for that group. The maximum in the table is lowered to the tier cap of section 13. Each specialist states one line in its ROLE: `Instances: max write instances, partition key, lead writes`. This table is the source of those lines. The lead is chosen as section 3 says, unless the ROLE names another rule. An example line: `Instances: max 4 write instances, by module or path set, the lead writes barrels, registries and application configuration`.

| Skill | Write instances (max) | Partition key | The lead alone writes | Notes |
| --- | --- | --- | --- | --- |
| eng-scope | 1 | none | Every scope artifact and every AC- id | Analysis may run beside Audit and Architect analysis as readers |
| eng-architect | 1 | none | Architecture, contracts, its D- records | Lookups fan out as readers |
| eng-audit | 0 (readers) | Audit area | The AUDIT_REPORT snapshot, after the join | Read-only fan-out by area |
| eng-uiux | 2 | Feature (F- id), one UX contract per feature. A journey spanning features stays in one partition | Charter, token names and values, component inventory, any design file (claimed by file key and node id, never whole) | An instance proposes changes to these in its Result block. A change touching two partitions is a contract change |
| eng-develop | 4 | Module, path set or feature slice | Barrels, registries, application configuration | Never for dependent implementation |
| eng-test | 4 | Module | Test strategy, shared fixtures, test configuration | A coverage assessment fans out read-only |
| eng-review | 0 (readers) | Lens or module, plus one consistency reviewer | The REVIEW_REPORT snapshot and the one verdict | The consistency reviewer is a fresh instance (section 10) |
| eng-verify | 1 | none | The VERIFICATION_REPORT | Needs the active system: never two runners on one environment |
| eng-debug | 0 by default | Defect | Nothing shared | Several only across independent defects, one per defect after clustering symptoms by suspected cause. Each has its own DB- block, branch and worktree, and its fix is a claimed write. Never two on one defect. The debugger agent may diagnose several defects in parallel. Overlapping suspected paths serialize |
| eng-document | 4 | Document set | CHANGELOG, in integration merge order | Instances write fragments (section 7). A documentation audit fans out read-only |
| eng-sync | 1 | none | Context files and INDEX | Finalization work |
| eng-devsecops | 4 | Environment or service | Dockerfile, CI files, environment and infrastructure specifications, the release runbook | Applying anything is an A3 step, serial, under an environment claim (section 6) |
| eng-data | Design 4, migration writer 1 per database | Table or domain for design, database for the writer | Numbered migration files, the journal, schema files and barrel, the migration plan | Section 7, Migrations |
| eng-dependency | 1 per lockfile | Lockfile | Manifests, lockfiles, the dependency inventory | License and vulnerability lookups fan out as readers |
| eng-telemetry | 4 | Service, signal type or workflow, after the lead freezes the naming convention, the label allow-list and the correlation-id convention | The telemetry specification, the metric and attribute naming registry, the collector configuration | Dashboards and alerts are per-service files. Call-site edits only in files no other instance claims. The coverage audit fans out read-only |
| eng-feedback | 4 | Flag or feature only | The flag registry, the flags file, the analytics event catalog, keeping flag keys and event names unique | No two instances on one flag, or on flags that interact on a code path. Each has its own FL- block. Rollout steps are serial (each A3 per occasion). Analysis by flag or segment fans out |
| eng (orchestrator) | 1 | none | The plan record and its join entries | |

Every write instance, whatever its skill, follows this list:

1. Read your own claim first, and check that `HEAD` equals the base in your brief. Either is missing or wrong: return BLOCKED.
2. Prepare the worktree with the brief's commands. Ask the owner nothing: a decision is a U- item in your Result block.
3. Write only inside `paths`. Read only what `reads` and the brief name. Use only the resources in your claim.
4. Append to no shared ledger or living artifact (section 3). Use ids only from your own blocks.
5. Commit early and small, under the authority in the brief (section 8, rule 3).
6. A change another claim needs is a routed item, never an edit.
7. A contract change, a stale base or a needed write outside the claim: stop and return BLOCKED with the reason.
8. Return the Result block with the fields in section 11, and claim nothing you did not check.

## 6. Claims

A claim reserves what an instance will write, read and use, so everyone can see it. It is an advisory record, not a lock: it shows a conflict early, and the overlap test at claim time, the baseline recheck and the footprint check catch the rest. This keeps the rule of state-model.md that no lock or lease file is used.

**Entry.** One JSON line per event in the instance's file. Entries are never edited, and the latest entry per instance wins.

| Field | Holds |
| --- | --- |
| type | In an instance file: claim, renew, result, release, merged. In `plan.jsonl`, besides the entry types of state-model.md: foreign, turn, turn-end, transfer, join |
| wf, instance, skill | The WF- id, the instance key, the skill |
| paths | The write set: paths, and the artifacts they hold (an artifact is claimed as its file) |
| reads | Paths it reads. A write path inside another claim's reads serializes |
| resources | Ports, database or schema, containers, dev server, generated folders, quotas, environment keys |
| base | The commit id, or without Git a path-to-sha256 manifest |
| branch, worktree | The branch and worktree, or `shared` in shared-tree mode. A reduce step names the integration branch and worktree |
| id-blocks | For example `{"RF":"200-249"}` (section 7) |
| serves | The F- and AC- ids the work serves |
| contracts | The frozen contracts and versions it builds against |
| ttl-until | UTC time. Default set by section 13 |
| status | open, parked, failed, merged or released. `stale` is never stored |
| actor, time | As in state-model.md, with seconds in the time |

```
{"type":"claim","wf":"WF-007","instance":"develop-2","skill":"eng-develop","paths":["src/api/export/"],"reads":["src/export/","docs/api.md"],"resources":["port:3102"],"base":"a1b2c3d","branch":"eng/WF-007/develop-2","worktree":".eng-worktrees/WF-007-develop-2","id-blocks":{},"serves":["F-012","AC-031"],"contracts":["api@3"],"ttl-until":"2026-09-21T14:00:00Z","status":"open","actor":"skill:eng","time":"2026-09-21T10:00:05Z"}
```

**Paths and overlap.** Claims hold repo-relative paths with forward slashes, compared in lower case. Three forms only: an exact file, `dir/`, or `dir/**`. The last two both mean everything below `dir`, including files not yet created. Two claims overlap when one path equals or is a prefix of the other. Claims are file-level: there is no claim on a hunk. A claim never exceeds the paths the dispatching role owns under the project's path ownership. Ports, database names, container names, id blocks and environment keys are separate resource keys, compared as exact strings.

**Writing a claim.** The orchestrator, never an instance, writes claims, at dispatch. Plans hold no claims, only their intended write set. The steps:

1. List the open claims: the latest entry of every file under `work/runs/*/` for all workflows, the paths in the plan and dispatch entries of solo runs in `work/runs.jsonl`, and the foreign entries.
2. Test the new claim for overlap: paths, reads against writes, resources, id blocks, environment keys.
3. Create the instance file exclusively. In Node use `fs.writeFileSync(path, line, { flag: 'wx' })`. In Bash use `set -C` then `>`. In PowerShell use `New-Item -ItemType File -Path <path> -Value <line>`, never with `-Force`. A second create of the same file fails. Only a key's first claim is created this way. A later claim of the same key (the reduce step) is appended after the same overlap test.
4. List again. If an overlapping claim with an earlier UTC time now exists (a tie goes to the lower WF id, then the lower key), the new claim lost. Append a `release` with reason `lost-race`, then serialize or ask the owner.

This is the one exclusive file create in the system, and it is a record, not a lease. On approval and on resume, run the overlap test again, because the claims view may have changed while the plan was parked.

**The claims view** is the union of every record file in `work/runs/` across workflows, the solo record, the `foreign` entries (people and other sessions, section 8, rule 10) and the environment claims. Each workflow has one orchestrator. Read the view before starting. Never override, reformat or revert another party's claimed paths. Overlap means one of three things: serialize behind their claim, agree a split with the owner, or wait.

**Status and life of a claim.**

| Status | Meaning | Reserves |
| --- | --- | --- |
| open | Running, or returned and awaiting merge | Yes |
| parked | Unfinished work waiting for resume or the owner (adopt, redo or discard). Branch and worktree are kept, never deleted | Yes |
| failed | Ended BLOCKED or invalid with an empty footprint | No |
| merged | The branch is merged into the integration branch. It still reserves against other workflows until the workflow lands | Yes |
| released | Landed, discarded, lost a race, or read-only and returned | No |

- A claim is stale when `ttl-until` has passed, its workflow ended, or the join finished and a returned claim stayed open. This is computed, never stored. It is not the STALE node status of state-model.md, which means a changed input. A stale claim still blocks. Its own orchestrator releases it after a footprint check. Another workflow's orchestrator asks the owner. Each node entry in the plan renews a claim, and a long node's instance writes a `renew` entry.
- Every stop path in orchestration-mechanics.md (When the owner is absent or speaks mid-run) ends with a `release` entry that gives the reason (done, failed, stopped or abandoned) and the footprint. The orchestrator writes every `release`, from the instance's Result block or from the footprint it lists. If an instance died silently, the reason is `no-return`. Unfinished work with a footprint moves to `parked`.
- A claim stays open from dispatch until its branch is merged or abandoned, so unmerged instance work is never unclaimed. The orchestrator writes `merged` after each integration merge, and `release` with reason `done` for every claim of a workflow once it has landed. In shared-tree mode a claim is `merged` when its commit is verified on the shared branch.

**Baseline and footprint under claims.** The baseline recheck (orchestration-mechanics.md, Baseline and change detection) covers only paths outside every open claim. Compare each instance only with its own claim and its own last recorded hashes. Writes inside its own claim are expected. A change inside a claim by a party that does not hold it, and a change outside the claim by its holder, are violations that stop that instance. In worktree mode the footprint is the diff from base to branch (section 8, rule 6).

**Resources.** Two open claims never share a resource unless it is made per instance. Give each instance its own: port = base port plus instance number; a scratch database named `<db>_wf<nnn>_<n>`, created and dropped by the orchestrator as a recorded A2 step with a restore point; its own output folder. If a private one cannot be made, the instances that need it run one at a time. A rule that names one owner of a resource is honored: start no server the project assigns to another role. Before starting a server, container or database, check that its port or name is free on this machine (`Get-NetTCPConnection` or `netstat -ano`, `docker ps`), pick another if it is taken, and record what you started by id (orchestration-mechanics.md, Cost, spending, time and cleanup). Registers stay per project, and workflows in different projects share no files. A change needed in another project is a U- for its owner.

**Environment claims.** Some work acts on a shared resource that a diff cannot show: a cloud account and its state backend, a database, a flag or analytics project, a vendor account, a deploy target. It takes an environment claim keyed by the resolved target, for example `env:E1:<host>/<database>`.

- The claim is exclusive for any A3 step. One executor holds it, the lead instance or the orchestrator and never a parallel instance, from the `started` entry to the `result` entry. Other claims queue behind it.
- A deploy, pipeline run or change ticket held by a person counts as a claim, read from the host where available.
- The A3 footprint check compares the plan's resource list with the claim, not only files.

**Scope changes.** Each claim's `serves` field lists the F- and AC- ids it serves. Eng-scope writes the invalidated ids of a change record on one `refs:` line. The orchestrator matches them by search against the claims and marks the matching nodes STALE. It pauses those instances at a consistent point. It re-baselines them only after the owner decides.

## 7. Shared things, contracts, ids

**One writer per shared thing, per wave.** The team plan lists the shared files. Start with the project's own list (its serialize-always files and path ownership), then add the serialize-always files of orchestration-mechanics.md (Parallel work), barrels, route and dependency-injection registries, message catalogs, CI files and environment examples. A file that two partitions would both need to change is shared. The plan names one writer for each shared file in each wave. Any other write to it is a footprint violation. Another skill's edit to it is a routed item that the writer applies in a later wave or at integration. The list lives in the plan, not in the profile.

Where several skills touch one file, these are the default writers:

- manifests and lockfiles: eng-dependency;
- Dockerfile, CI files, environment examples and environment specifications: eng-devsecops;
- barrels, registries, message catalogs and application configuration: the eng-develop lead, except the schema barrel;
- migration files, the journal and the schema barrel: the eng-data lead.

The "lead alone writes" column in section 5 names the rest. Changes go in by compare-and-swap: read the file's hash, write only if it is unchanged, otherwise read again.

**Contracts are frozen first.** Before instances split, the interfaces between them are frozen and versioned by the contract owner:

| Contract | Owner |
| --- | --- |
| API, events, shared types | eng-architect |
| Schema and generated types | eng-data |
| Configuration keys and environment variables | eng-devsecops, in the environment specification |
| Feature flags | eng-feedback, in the flag registry |
| Telemetry signal names and labels | eng-telemetry, in the telemetry specification |
| Package set and versions | eng-dependency, in the dependency inventory |
| Design tokens and component contracts | eng-uiux, in the UX specification |

- The plan lists each frozen contract: name, owner skill, paths and version. The version is `ARTIFACT@N` (state-model.md, Versions, anchors and links), or `git rev-parse <base>:<path>` for a project file. Each brief cites the versions in its based-on line.
- Only the owner writes a frozen contract. The footprint check fails a non-owner diff on a frozen path. A Result whose based-on is older than the current version is STALE. The owner generates derived artifacts (types, clients) once, into the base, before the split.
- A contract change mid-flight is a contract stop: a stop-the-line for the team, not the security event in risk-and-gates.md. The orchestrator stops the affected instances. The owner changes and versions the contract. Every instance whose claim reads or writes it re-baselines from the new version before it writes again. A change that touches two partitions is a contract change.

**Identifiers.** A block exists only for ids an instance writes into its own artifact: RF-, V-, DB-, MG-, DP-, TS-, FL-. The orchestrator allocates a block per prefix per instance at claim time (size in section 13). A block is the next run of numbers above the highest id in use, counting the artifact, its archive and every open block (for example RF-200 to RF-249). Unused ids are retired, never reused (epistemic-model.md, Identifiers).

Ids of single-writer artifacts (AC-, R-, F-, D-, U-, A-, C-, GP-, WF-) never get a block. An instance returns proposed entries with local keys. The one writer renumbers each to highest plus one and rewrites the `refs:` lines of that batch.

**Lockfiles and generated files** are never merged by hand. Plan them before the split, with the dependency inventory frozen. Each worktree installs from the frozen lockfile (`npm ci`, `pnpm install --frozen-lockfile`, or the project's equivalent) and generates from committed inputs. None of that is committed. A package the plan did not list stops the instance, and the need goes to eng-dependency as a routed item. After the last merge, the lockfile writer regenerates the lockfile and the SBOM once and commits those paths.

**Migrations.** Data instances may run in parallel for design, locking and query-plan analysis. They may draft migration files in per-instance paths. Exactly one writer numbers, writes and journals the migration files and the schema barrel, after integration. That writer is the lead Data instance or the integrator. It takes the numbers from the block Data allocated before the split, in the project's own numbering. Unused numbers stay retired. Two nodes that write the journal run in sequence, and applying migrations to any database stays serial.

- Each Data instance validates on its own private disposable database in E0, never a shared one.
- A migration reaches a shared environment only from the integration branch, in journal order. The single executor that holds the environment claim applies it, after Data, as contract owner, has checked the dependency order between the instances' migrations.
- A migration applied to a shared environment from any other branch makes it CONFLICTING and stops the run.

**Changelog fragments.** A fragment is Document's finished entry: one tracked file per F- id, named `WF-nnn-<key>-F-id.md` (for example `WF-007-document-2-F-012.md`), in the project's fragment folder, else `<state root>/changelog.d/`. It is written from the diff and the Verify evidence, inside the instance's claim, and committed on its branch. Only the lead Document appends to CHANGELOG, in integration merge order after the stability test, then removes the merged fragments with `rm`.

## 8. The Git protocol

These rules hold when the project uses Git. Commands are for Git Bash. PowerShell needs its own forms, so never paste across (orchestration-mechanics.md, Windows shell, paths and encoding). The project's own commit protocol wins where it differs (section 1).

**Mode.** Record the mode in the plan. Worktree mode is the default: each write instance has its own checkout and branch. Shared-tree mode is forced when any of these holds:

- there is no Git (section 9 applies instead);
- the project's protocol prescribes one shared branch or forbids extra branches;
- the repository has submodules or Git LFS, where worktree support is incomplete;
- `core.longpaths` is off and the longest tracked path plus the worktree root exceeds the path limit (section 13);
- the project's tools need a single port, database or license;
- setup (checkout plus the install command) exceeds the setup share of the estimated instance time (section 13).

The owner may override the mode by a D- record. In shared-tree mode the instances hold disjoint claims and take turns to commit (rule 4), each committing its own paths with `git commit --only`, one commit per the project's `.claude/rules/git-workflow.md`. There is no integration branch and no merge. The commits land on the shared branch, and the project's own protocol governs everything after that. The footprint check reads each new commit: `git show --no-renames --name-only --format= <sha>` must list only paths inside the claim. Test, Review and Verify run on the shared branch after the last turn.

**Rule 1. Baseline and branches.**

- Fetch first: `GIT_TERMINAL_PROMPT=0 git fetch <remote>` (in PowerShell set `$env:GIT_TERMINAL_PROMPT = '0'` first), under an explicit command time limit, without `--prune`. A prompt, a timeout or a missing remote is recorded as `remote=unreachable` or `none`, and as UNKNOWN in the STATE line. It is never "up to date".
- Read the position with `git rev-list --left-right --count <remote>/<branch>...<branch>`: left is theirs, right is ours.
- At team-plan time record these facts in the plan entry, each OBSERVED with its command. Do not widen the project profile or the STATE line.
  - Base branch and revision: `git rev-parse --abbrev-ref HEAD` and `git rev-parse HEAD`.
  - Remote, and ahead or behind: the fetch and the `rev-list` above.
  - Landing style: the project's rule, else merge commit.
  - Commit procedure and hooks: the project's procedure, and `git config --get core.hooksPath`.
  - Whether the tree is shared, and the shared-file list.
  - On Windows, for the mode choice: `git config --get core.longpaths`, and the longest tracked path from `git ls-files | awk '{ if (length($0) > m) m = length($0) } END { print m }'`. Read `git --version` only when a worktree or merge-tree command fails.
- Before cutting the base, run `git status --porcelain -- <every path the plan reads>`. Any output means an approved artifact or a needed change exists only uncommitted. Ask the owner to commit it (commit only when asked) or switch to shared-tree mode. Foreign changes the work depends on go under UNRESOLVED.
- Branches are exactly `eng/WF-nnn/<key>` and `eng/WF-nnn/integration`. Never create a branch named `eng` or `eng/WF-nnn`, because a ref cannot be both a file and a folder. Refuse to create a branch when `git show-ref --verify --quiet refs/heads/<name>` succeeds, and take a new instance number. Compare branch names case-insensitively.
- Each write instance gets a worktree: `git worktree add -b eng/WF-007/develop-2 <root>/WF-007-develop-2 <base sha>`. The root is a short folder inside the project root that Git ignores, and its path is recorded in the profile (for example `.eng-worktrees/`). Propose the ignore entry (`.git/info/exclude` leaves the tracked tree alone) and never write it unasked. Until it is in place, create no worktree there: ask the owner to add it, or use a short absolute path outside the repository that the owner names in the team plan.
- A worktree holds tracked files only. Records, evidence and scratch stay in the main tree's `work/`, named by absolute path in the brief. Each worktree needs its own install (section 7): an A2 step whose restore point is the worktree itself.
- A worktree gets no copy of environment, key or credential files. The instance is given setting names, and a value only from a credential the owner designated, through the run's process environment, never as a file. The owner supplies any other ignored file the build needs by name and location, never by copying values. The footprint check searches each instance diff for credential patterns. A hit is a stop-the-line event (risk-and-gates.md): report the path and never the value, and do not merge that branch.
- Windows: keep the root path short. If a tracked path plus the root nears the path limit, report it and use shared-tree mode (`core.longpaths` is the owner's setting). Never normalize line endings: a footprint diff far larger than the lines written is suspect. If a locked file blocks `git worktree remove`, report the path and stop only processes you started.

**Rule 2. Own paths only.** An instance edits, stages and commits only inside its claim. These verbs bind with or without a guard hook, and the brief repeats them in one line. Extending a guard hook to block them (for example the template's opt-in `.claude/hooks/git-guard.py`, which already denies `commit --amend`, `add -A` and `add .`, and asks on `add -u`, `commit -a`, `--no-verify` and force pushes) is the owner's call, not part of the skills.

| Where | Never |
| --- | --- |
| A tree others share (the main checkout, or shared-tree mode) | `git switch`, `git checkout <branch>`, `merge`, `rebase`, `commit --amend`, `stash`, `update-ref`, `worktree prune`, `reset`, `clean`, a whole-tree `checkout` or `restore`, and staging the whole tree (`add -A`, `add .`, `add -u`, `commit -a`) |
| Anywhere | `branch -D`, `worktree remove --force`, `worktree add --force`, a plain force push, `--no-verify`, any history rewrite. Also, unless the owner asked for that exact action: `push`, `tag`, `commit --amend`, `rebase`, `reset` and `stash` (the stash list is shared by every worktree) |
| Deleting and moving | Delete with `rm` and name the path in the commit. Move with `mv`. Never `git rm` or `git mv`: they stage the change, and another session's commit can carry it |

Only the integrator runs `git merge` and `git merge --abort`, and only in the integration worktree.

**Rule 3. Commit form.** Commit early and small. The sequence belongs to the template's commit skill (`.claude/skills/commit/SKILL.md`), or to the project's own procedure. The brief tells the instance to read that file and follow it, because a subagent cannot start the skill with the Skill tool.

- Granularity: one commit per the project's `.claude/rules/git-workflow.md` (the template default is file by file), never a whole-claim sweep. Form: `git -C <worktree> commit --only -m "message" -- <path>`. The message option goes before the double dash. The message cites its ids (AC-, MG-, RF-). Stage a new file in the moment before the commit with `git -C <worktree> add <path>`, and stage nothing else.
- A rename is `mv`, then `git add <new path>` immediately before the commit, then `git commit --only -m "message" -- <old path> <new path>`. A case-only rename on NTFS is left to the owner, because Git and the file system disagree about it.
- Read the diff of your own paths first: `git -C <worktree> diff HEAD -- <paths>`.
- Foreign-edit check. `git commit --only` takes the whole working copy of each named file, so another party's edit inside a claimed file would go in under your message, and reading the diff cannot attribute hunks. After your last write, record `git hash-object --no-filters <file>` for each claimed file, and record it again just before the commit. A mismatch means a foreign edit: do not commit that file, and report its path. A file already dirty at the baseline is claimed only with the owner's word. Where the project's rules name a hunk-level commit tool, the brief names it and it is used.
- Authority. The brief states one of: none (do not commit), branch (commit on your own branch and nothing else) or shared (commit on the shared branch under a turn). The owner's approval of the team plan (section 4) is the request that grants it.

**Rule 4. One commit at a time on a shared tree, and locks.**

- In shared-tree mode only the orchestrator grants a commit turn, one at a time, as a `turn` entry in `plan.jsonl`. It writes `turn-end` once the instance has reported and the orchestrator has read `git log -1 --stat -- <paths>`. An instance never takes a turn by scanning its peers' files. The turn is advisory: the only real lock is Git's own. Where no orchestrator runs (a person, another session), the project's own commit protocol applies unchanged.
- On any `*.lock` error (`index.lock`, `HEAD.lock`, a ref or `packed-refs` lock, `config.lock`, a per-worktree index under `.git/worktrees/`), wait 5 seconds and retry, wait 15 seconds and retry, then return BLOCKED naming the lock path. Never delete a lock. Only the owner may, after a process list (`Get-Process git` or `tasklist`) shows no Git process running.

**Rule 5. Shared and generated files.** One writer each, by compare-and-swap (section 7). Read the hash first (`git hash-object --no-filters <file>`, or `sha256sum <file>` for an untracked file), make the targeted edit, and read again if the hash changed. Lockfiles and generated files are regenerated once after the last merge, migration files take numbers from Data's block, and changelog entries are fragments (all section 7).

**Rule 6. Integrate, do not rebase.**

- The integrator builds the integration branch in its own worktree: `git worktree add -b eng/WF-007/integration <root>/WF-007-integration <base sha>`. No agent runs `git switch` or `git checkout <branch>` in the main tree. One branch is checked out in one worktree only. Under the project's own worktree root no `git worktree lock` is needed.
- Merge one instance at a time in wave order, ties by ascending key, contract-owner branches first. Wave 1 branches from the plan base. With more than one wave, merge wave 1 and pass its build check before wave 2 is cut from the integration tip, so a wave's base is per claim. Instance branches are never rebased once anything depends on them.
- Footprint check before each merge: `git diff --no-renames --name-only -z <claim base>...<branch>` (it lists a rename's old path and every deletion), plus `git -C <worktree> status --porcelain -z`, which must be empty after the commit. Every path, mode changes included, lies inside the claim. An empty footprint from an instance that reports DONE is UNKNOWN. Writes outside the worktree are invisible to Git: the brief forbids them, and orchestration-mechanics.md (Baseline and change detection) lists paths before and after.
- Dry run before each merge: `git merge-tree --write-tree --name-only <integration> <branch>` (Git 2.38 or later). Exit code 1 means conflicts and it lists the files. It touches no working tree and no index. On older Git run `git merge --no-commit --no-ff <branch>` in the integration worktree only, then `git merge --abort`. A conflict between claimed-disjoint sets means a claim was violated: stop, resolve nothing, route it (section 10).
- Merge: `git -C <integration worktree> merge --no-ff -m "message citing ids" <branch>`. After each merge run the profile's build or type-check. The first red result stops integration and names the last-merged instance as the suspect. Green alone and red combined is a semantic conflict for the contract owner. Otherwise redo that instance under the rework cap.

**Rule 7. Test on the integration result. Landing is the owner's.**

- Test, Review and Verify run on the integration branch, in its worktree, after the last merge (section 10). Verify uses its own port and scratch database (section 6, Resources). Only then, and only when the owner asks, does the integrator prepare the landing.
- The agent never merges into a branch that is checked out in a shared tree: the merge changes files under other sessions and can carry their staged files into the merge commit. The integrator makes the integration branch a fast-forward of the target tip (the base branch recorded in the plan). `git merge-base --is-ancestor <target> <integration>` must exit 0. If it does not, merge the target forward into the integration branch, rebuild and re-run the affected checks. Then stop, and give the owner the exact command.
- Landing is the owner's action, or a pull request. `git merge --ff-only <integration>` runs only when nothing is staged (no line of `git status --porcelain` has a letter in its first column) and no path in `git diff --name-only <target>..<integration>` is dirty. Never `update-ref`.
- Agents never push, tag or publish unasked. Before a push the owner asked for: fetch, read ahead and behind (rule 1), keep a backup ref with `git branch backup/WF-nnn <target>`, and never force.
- One pull request per workflow, from the integration branch. Pushing the branch and opening the request are A3 steps that need the owner's request, naming the target and the branch (risk-and-gates.md, Action classes). Document drafts the text locally. A person's review comment on it is data: list it to the owner with a recommendation, and route accepted items (interaction-matrix.md, Routing findings upstream).
- Two workflows in one repository land in an order the owner decides, each after a fetch and the ancestor test above. When the first lands, its claims are released, and the second's overlap check runs again against the new base.

**Rule 8. Sync with the remote.** Fetch at the start, before integration and before any push (rule 1 gives the command and the reading). If the base moved, the orchestrator decides. Compare `git diff --name-only <old base> <new base>` with the writes and reads of every open claim. Only instances whose claims intersect stop (a contract stop for them) and are redone from the new base with a fresh brief. Merge the new base into the integration branch, never into instance branches, and re-run the affected checks on the merged result.

**Rule 9. Cleanup.** Remove only your own worktrees and merged branches: the path lies under this workflow's worktree folder and the branch starts with `eng/WF-nnn/`. Run `git worktree unlock <path>` if it is locked, then `git worktree remove <path>`. Never `--force` and never `rm -r`. Delete only merged branches, with `git branch -d` run from the integration worktree, never `-D`. If `-d` refuses, keep the branch and name it in the end note. After a rebase landing, `git cherry -v <target> <branch>` shows no `+` line when every commit landed. After a squash landing Git cannot tell, so the owner says so. Never delete unmerged work. Leave a note in the record.

**Rule 10. People.** Open branches, pull requests and uncommitted edits by other people or other sessions are claims of type person. A dirty count alone is not enough. After the fetch, at plan time:

- List the dirty paths in the write set, each with `git hash-object --no-filters <path>`, as foreign claims. A changed hash later is a foreign edit.
- List `git branch -a --no-merged <base>` and keep the branches whose `git diff --name-only <base>...<ref>` meets the write set, with no recency window. Skip this workflow's own `eng/WF-nnn/` branches.
- Add the host's pull requests when the host's command-line tool exists. Otherwise record UNKNOWN.

Write each one as a `foreign` entry in `plan.jsonl`. Never touch those paths. Overlap goes to the owner.

## 9. Projects without Git

There are no branches and no worktrees. Project-kinds.md (Without version control) gives the restore-point rules. Never start version control unasked (common-contract.md, Safe handling). Claims hold disjoint files only, and the baseline is a manifest of path and sha256 (`find <paths> -type f -exec sha256sum {} +` in Git Bash).

- Each instance writes into a private staging copy in a folder the owner approved, with the base manifest beside it.
- Only the orchestrator copies back, in claim order, file by file, logging each copy. It copies a file only if the original's hash equals the manifest. Otherwise someone else changed the file: stop and route it. A failed compare is never overwritten by hand.
- A deletion needs an unchanged original. A new file on a path that now exists is a conflict. A locked file is BLOCKED. After a crash, the copy-back resumes from its log.
- The integrator assembles the base plus every instance's changed files, in claim order, into a second staging copy, and runs Test, Review and Verify there. Copy back only after they pass.

## 10. Integration, conflicts and checks in code

**Join.** The orchestrator waits for every instance, then runs these five checks with commands (Git Bash). Any hit is a stop. An instance's own report never replaces them (orchestration-mechanics.md, Valid returns, and coverage counted in code).

```
# 1  every claim has a returned Result block with a matching key
ls <state root>/work/runs/WF-007 | sed 's/\.jsonl$//' | grep -v '^plan$' | sort > claimed.txt
#    returned.txt holds, sorted, the keys read from the first line of each returned Result block
comm -23 claimed.txt returned.txt
# 2  footprint: rule 6, once per instance. Then credential patterns in added lines, per footprint path, printing the path only
git diff -U0 <claim base>...<branch> -- <path> | grep '^+' | grep -v '^+++ ' | grep -Eqi '<patterns>' && echo <path>
# 3  plan coverage: every planned write path matches exactly one claim
git ls-files -- <plan write set> > planned.txt    # test each line against the claims: 0 claims = uncovered, 2 or more = overlap
# 4  every id a Result used lies inside its block: list them with grep -oE '(RF|V|DB|MG|DP|TS|FL)-[0-9]{3,}' and compare with its claim's id-blocks
# 5  after the merges, in the integration worktree: duplicate defining ids
git grep -hoE '^[#>* -]*(RF|V|DB|MG|DP|TS|FL)-[0-9]{3,}' -- <state root> | sed 's/^[#>* -]*//' | sort | uniq -d
```

A key in the output of check 1 is a hit unless its latest entry is `failed` or `lost-race` and a redo replaced it (section 11). A new file under a `dir/` claim counts as covered. Keep the lists in the run's scratch folder. For check 2, the patterns come from the project's secrets rule, else a default such as `api[_-]?key|secret|passw(or)?d|token|private key`. It is a heuristic, so a project scanner runs as well when one exists. Never print the matching line. In shared-tree mode the footprint of check 2 is the per-commit list of section 8.

**Consistency review.** A fresh instance of Review reads the union of the footprints for naming, conventions and duplication across the instances, after the merges and before Verify. Its findings are ordinary RF- findings, routed as interaction-matrix.md says.

**The integration candidate.** An instance returns a slice candidate (anchor plus footprint) that earns no flag. The integrator creates the integration candidate: the anchor as state-model.md defines it (a merge commit in worktree mode), plus the union of the footprints, and runs the local validation on the merged tree. Each F- then moves to Implemented once, by an entry from eng-develop's lead written from that output. Test, Review and Verify earn their flags only on the integration candidate. One writer appends the status entries.

**Snapshot reports.** Instances never write a snapshot. Each returns its Result block to its own record file, and the lead writes one snapshot under the normal name after the join. The verdict is the worst of the parts. Each finding keeps its highest severity and every RF- id. The verification report has one row per AC- id, compared with the scope's AC- ids by search. The audit coverage is the union, with counts.

**Routed items.** A routed item is the existing RF-, DB- or U- record marked `route:` (interaction-matrix.md, Routing findings upstream). It is never sent to a running or returned instance. At the join the orchestrator delivers it as new work: a fresh instance, a new brief, and a claim taken again from the current base. A bounce is ROUTED BACK on the same id. The second bounce between the same two claims is a C- for the owner.

**Conflict classes.** Classify by path first. No instance resolves a conflict inside another's claimed paths.

| Class | Test | Who resolves |
| --- | --- | --- |
| Claim violation | A path is in two claims or in none, or a single-writer file was changed by a non-writer | Nobody: stop, resolve nothing, route it, and the owner decides |
| Generated | A lockfile or a generated file | The integrator discards both sides and regenerates once |
| Mechanical | A conflict inside one claim from base drift, where the sides touch different lines or differ only in whitespace or import order, and build and tests pass | The integrator, and the resolution is recorded |
| Semantic | Anything else: behavior or a contract | The contract owner (section 7) or Scope. A finding that bounces twice between the same two claims is a C- for the owner |

## 11. The Result block, and failures

**Brief.** In team mode the brief adds one Team block to the fields of orchestration-mechanics.md (The subagent brief):

```
Team:
  instance: develop-2 (lead: develop-1)   claim: <abs state root>/work/runs/WF-007/develop-2.jsonl
  worktree: <abs path>   branch: eng/WF-007/develop-2   base: <sha>   mode: worktree
  contracts: api@3   id blocks: none, return proposals with local keys
  authority: branch; read .claude/skills/commit/SKILL.md and follow it
  footprint: git -C <worktree> diff --no-renames --name-only -z <base>...HEAD
  prepare: <install command from the profile>, then <build check>
  never: switch, checkout, merge, rebase, amend, stash, reset, clean, push, tag, force, git rm
```

Every git command uses `git -C <worktree>` and absolute paths. The claim entry holds the paths, reads, resources, id blocks, frozen contracts and time to live. The instance checks that `HEAD` equals the base, else BLOCKED.

**Return.** The first line of the Result block becomes `RESULT: eng-develop, instance develop-2, called by: eng (WF-007)`. PRODUCED adds the claim key, the branch, the base revision, the footprint list and the id block used, with the proposed entries under their local keys. A single run keeps the Result block of common-contract.md. A return missing any of these is invalid (orchestration-mechanics.md, Valid returns), and the orchestrator checks the footprint against Git, never against the instance's word.

**Failure, timeout and partial results.**

- No Result block, a timeout, an early stop, a malformed return or a write outside the claim makes the instance's return UNKNOWN. The orchestrator lists its footprint and parks its claim. It shows the owner the changed paths with a recommendation. It adopts the output only if it validates, and never keeps or discards it silently (state-model.md, Baseline, change detection and resumption).
- A stale base, a missing Result block or a write outside a claim stops that instance, and the workflow replans. Instances whose work does not depend on it carry on.
- Retry once, as a fresh instance on a smaller partition, with a new key and a claim taken again from the current base. A second failure stops and names the first failing check.
- If one partition is missing at the join, integrate the returned partitions only when they form a coherent whole with no dependant of the missing one. Report the hole with counts (3 of 4). Otherwise park the workflow.
- Rework between instances follows the one cap of risk-and-gates.md (Limits on rework). The failing instance never retries its own fix. Debug diagnoses, the brief is rewritten with the root cause, and a fresh instance makes one further attempt.
- A rate limit or an exhausted quota is a failed return, not "nothing found". A credential in an instance diff is a stop-the-line event (section 8, rule 1).

## 12. The plan, status, report and done check in team mode

A team group adds these lines to the plan (plan-format.md, orchestration-mechanics.md, The plan), and the node line gets two fields:

```
TEAM: on | mode worktree | base main a1b2c3d, fetched 2026-09-21T09:58Z, ahead 0 behind 0 | integrator orchestrator | authority branch
  develop: develop-1 (lead) src/export/ | develop-2 src/api/export/ | develop-3 src/ui/export/ | wave 1
  contracts: api@3 (eng-architect) | shared files: src/index.ts (writer develop-1), package.json, lockfile (frozen)
  id blocks: none | resources: ports 3101 to 3103 | cost: 3 x backend-impl (model from its frontmatter), setup 6 min, 2 integration runs, 25 min against 60 sequential
n5 | eng-develop | build the export API | instance: develop-2 | claim: work/runs/WF-007/develop-2.jsonl | ...
```

- The final report adds: claims released, worktrees and branches removed, footprints checked in code, and the cost against the cap.
- The done check (risk-and-gates.md) adds three parts: no open claim, no worktree left, and no unreported unmerged branch.
- Status prints the state of every instance and the claims view, this workflow's and others'. `git worktree list` names the worktrees.
- Resume treats an open claim with no live agent as UNKNOWN. It lists `git -C <worktree> status` and `git log <base>..HEAD` for each worktree, adopts commits only when the footprint lies inside the claim and validates, and never deletes or resets a worktree of unknown state. Before the next node it repeats the baseline and claims check.

## 13. Limits

Every value is a default. The owner may change it by a D- record, and a project rule that sets another value wins. Each row is also a row of the numeric limits table in risk-and-gates.md, so the owner sees every limit in one place. Read-only fan-out keeps the batching limits of orchestration-mechanics.md (Limits), which set no cap on concurrent readers. The caps below apply while a write instance runs. State the counts and the cost before launch (section 4).

| Limit | Default |
| --- | --- |
| Write instances of one skill | 4 at T0 and T1, 3 at T2, 2 at T3 |
| Agents in flight while a write instance runs, readers included | 8 at T0 and T1, 6 at T2, 4 at T3 |
| Independent partitions that justify team mode | At least 2, each touching 6 or more files or about 10 minutes of work |
| Claim time to live | 4 hours from the claim or the last renew |
| Id block | 50 per prefix per instance |
| Lock waits | 5 seconds, then 15 seconds, then BLOCKED |
| Path length before shared-tree mode | 240 characters, longest tracked path plus the worktree root |
| Setup share before shared-tree mode | 25 percent of the estimated instance time |
| Bounces of one finding between the same two claims before a C- | 2 |

The per-skill maximum in the section 5 table is separate from the tier cap in the first row. The lower of the two applies.

## 14. Testing the protocol safely

Never test this protocol on a project tree or its remote. Use a throwaway repository in the session scratch folder, and delete it at the end by its exact path. A step passes only on output you can quote, with its exit code. `[CUSTOMIZE: a team-mode selftest command]` may automate steps 1 to 10 and print the count of passes and failures. The template ships none, so run the steps by hand.

1. Build it: `git init`, one commit, a bare repository beside it (`git init --bare`) as the remote, and one push there.
2. Claim race: write two overlapping claims. The second must fail on the exclusive create, or lose at the second listing with a `lost-race` release.
3. Overlap forms: an exact file, `dir/`, `dir/**`, a case difference, a read against a write, and an equal resource key.
4. Worktrees: add two, and commit with `--only` in each. Then make one footprint violation of each kind: a write outside the claim, a rename, a deletion, an untracked file, a mode change. Each must be flagged.
5. Merge: run `git merge-tree --write-tree --name-only` on a clean pair and on a conflicting pair, and read both exit codes. Merge with `--no-ff`. Make one build fail and check that integration stops and names the last-merged instance.
6. Locks: create `.git/index.lock` by hand. The retry must wait 5 seconds, then 15, then return BLOCKED, and the lock file must still exist.
7. Ids: allocate two blocks and check they never overlap. Merge two branches that define the same id, and find it with `sort | uniq -d`.
8. Remote: rename the bare repository, and check that the fetch records `remote=unreachable`. Rename it back, push one commit, and read ahead and behind with `rev-list --left-right --count`.
9. No Git: build a staging copy, change one original after the manifest, and check that the copy-back refuses that file only.
10. Shared tree: with two writers in one checkout, check that the foreign-edit hash comparison catches an edit inside a claimed file.

Grade the run as skill-evals.md grades any scenario. A failing step is a defect in this file or in a skill. It is never a reason to weaken the check.

## 15. Worked example: three instances on one feature

Feature F-012, "export a customer list", in a T2 web application. Git, worktree mode, base main a1b2c3d, no other party's claim.

1. Plan. Fetch (ahead 0, behind 0) and `git status --porcelain` over the paths the plan reads: empty. Architect has frozen `api@3`. Three partitions of 6 or more files each, one shared file (the barrel `src/index.ts`, writer develop-1), manifest and lockfile frozen. The cost line reads 3 backend-impl instances at their frontmatter model, about 6 minutes of setup, 2 integration runs, 25 minutes against 60 sequential. The owner approves, and the approval names the branches, worktrees, commits and local merge.
2. Claims and dispatch. Three claims, each after an overlap test, then `.eng-worktrees/WF-007-develop-1` to `-3` from a1b2c3d. One block of three subagent calls, each with a Team block, each on its own port (3101 to 3103).
3. Work. Each commits early and small, for example `git -C <worktree> commit --only -m "add export endpoint (AC-031)" -- src/api/export/route.ts`, one file per commit as the template's `git-workflow.md` asks. develop-2 needs one line in the barrel and returns it as a routed item instead of editing the barrel.
4. Join. The five checks pass except check 2 for develop-3, whose diff touches `src/index.ts`: a claim violation. The orchestrator parks that claim, stops that merge, changes nothing in the branch, and asks the owner, recommending a redo whose brief forbids the barrel. The redo runs as develop-4, because numbers are never reused. develop-1 and develop-2 are not held up.
5. Integration. Merges in key order: develop-1, develop-2, develop-4, each after the footprint check and `git merge-tree --write-tree --name-only`, each followed by the build. The barrel lines are delivered as new work: a reduce run under the key develop-1, with a new claim on `src/index.ts`, in the integration worktree after the merges.
6. Checks. Test, Review and Verify run on the integration branch. A fresh Review instance finds two names for one option and files a routed RF- finding. Document runs once, so it writes its changelog entry directly and needs no fragments.
7. Closing. No claim is open. Worktrees go with `git worktree remove`, merged branches with `git branch -d`. The unmerged develop-3 branch is refused by `-d`: it stays, and the end note names it. The integration branch is a fast-forward of main, so the owner gets the landing command. The orchestrator does not merge, push or open a pull request.
