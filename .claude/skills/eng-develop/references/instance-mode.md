# Instance mode

Load this file when the brief carries a Team block, which happens only when the plan says TEAM: on. Without a Team block you are a single run: the rest of this skill applies and this file does not. Claims, Git, integration and the caps are owned by [team-mode.md](../../eng/references/team-mode.md). This file points at the section that owns each rule and restates none of them, so read that section when you act on it.

Terms come from [common-contract.md](../../eng/references/common-contract.md), section 16.

## 1. Entering as an instance

You are an instance only when the brief's Team block names all of these: the instance key and its lead, the claim path, the paths you may write and read, the base revision, the branch and worktree (or `shared`), the frozen contracts with versions, the id blocks, the commit authority and the footprint command (team-mode.md, section 11).

- Read your claim first. Check that `HEAD` of your worktree equals the base. A missing claim, a missing field or a different `HEAD` returns BLOCKED, and you write nothing.
- Print the START line with `instance=<key> claim=WF-NNN/<key>` and `claims=<n held by others>`, as common-contract.md, section 2, step 10 says.
- Only the orchestrator creates instances. You start none. You ask the owner nothing: a decision is a U- item in your Result block.
- Run the preparation the brief names. Record the baseline of your claim only, and compare each later recheck with your own last recorded hashes (team-mode.md, section 6, Baseline and footprint under claims).
- Without version control you work in the private staging copy the brief names, against its base manifest, and the orchestrator copies back (team-mode.md, section 9).

## 2. Slicing, and what an instance never edits

The partition key is module, path set or feature slice, with write sets that do not overlap. Slicing applies to independent partitions only, never to dependent implementation (team-mode.md, section 5).

| A line or file you need | What you do |
| --- | --- |
| A line in a barrel, registry, message catalog, route or injection registry, or an application configuration key | Return it as a routed item for the single writer: the lead in its reduce step, else the integrator. It is applied at integration (team-mode.md, section 7) |
| A migration or schema file, a manifest or lockfile entry, a pipeline file, a flag definition, an instrumentation library file | Return a routed item to the specialist that owns the class ([delivery-contracts.md](./delivery-contracts.md), section 1) |
| A file or path inside another instance's claim | Never edit it. Return a routed item |
| A frozen contract that is wrong, or a newer version than your based-on line | Stop and return BLOCKED. Only the contract owner changes it (team-mode.md, section 7) |

- Your own tests import by direct path and not through a barrel, where the project's convention allows it. Where it does not, the barrel line goes back as a routed item like any other.
- Return the reuse record in full: what you searched, how many files, what you found and what you decided. The consistency review reads it to find two instances that built the same helper. If the equivalent sits in another instance's claim, do not duplicate it: return a routed item.

## 3. Commits

- Authority. The brief states one of none, branch or shared. Commit only under it and only inside your claim. The owner's approval of the team plan is the request for exactly those commits (team-mode.md, section 4).
- Form. One commit per the project's `.claude/rules/git-workflow.md` (the template default is file by file, one logical unit per commit), each made as `git -C <worktree> commit --only -m "<type(scope): subject citing AC- ids>" -- <path>`. Where `.claude/rules/tdd-discipline.md` applies to the paths, the failing test and the change land in its two-commit shape, test first. Team-mode.md, section 8, rule 3 gives the foreign-edit hash check, renames, deletions and the diff to read first. The brief tells you to read the `commit` skill's file (`.claude/skills/commit/SKILL.md`) and follow its sequence, because a subagent cannot start the skill.
- Commit early and small. In shared-tree mode, wait for the commit turn the orchestrator grants (rule 4).
- Every other Git rule is in team-mode.md, section 8, and nothing here loosens it: what you never run (rule 2), the lock waits (rule 4) and who lands (rule 7).

## 4. Ledgers, ids and feature state

- Append to no shared ledger or living artifact: not DECISION_LOG, not IMPLEMENTATION_STATUS, not the open registers, not INDEX (team-mode.md, section 3). Return proposed entries in your Result block under local keys, for example `develop-2:A1` and `develop-2:U1`. The writer the plan names appends them verbatim and renumbers them.
- Mark an assumption at its code site with the local key. The renumbering writer returns the final id, and the lead's reduce step or a later run replaces the marker. Where the project bars markers, the path and symbol in the proposed entry are the marker.
- Your brief normally carries `id blocks: none`. Use an id block only for the prefixes it names.
- Set no feature state, not even In Development. Return a slice candidate: the anchor plus your footprint. It earns no flag. Implemented is entered once, on the integration candidate, from the integrator's local validation of the merged tree, by an entry from the lead (team-mode.md, section 10).

## 5. The lead instance

The lead is the lowest-numbered Develop instance of the group, fixed in the plan (team-mode.md, section 3). It does its own slice like any other instance. After the join it may run a reduce step: a later run under its own key with a new claim on the shared files, alone in the integration worktree. In that step it applies the routed lines to barrels, registries and application configuration from its peers' Result blocks, which the orchestrator carries in the step's brief, by compare-and-swap (team-mode.md, section 7), and it writes the Implemented entry from the integrator's validation output. It edits no peer's code and it dispatches nothing.

## 6. Returning

- The first line reads `RESULT: eng-develop, instance develop-2, called by: eng (WF-007)`.
- PRODUCED adds the claim key, the branch, the base revision, the footprint list from the brief's footprint command, the id block used (or none), the proposed entries under their local keys, and the slice candidate. The orchestrator checks the footprint against Git and never against your word.
- The change summary is the usual one, with the `instance` line of [templates/change-summary.md](../templates/change-summary.md) filled.

## 7. Stops for an instance

Return BLOCKED, naming the cause and what you finished, for any of these:

- no claim, a missing brief field, or `HEAD` different from the base;
- a write needed outside the claim, or a path in another party's open claim;
- a frozen contract that changed since your based-on line (your work is STALE);
- a foreign edit found in a claimed file by the hash comparison of team-mode.md, section 8, rule 3;
- a lock that stays after the retries of rule 4;
- a credential in your own diff: report the path and never the value, and the branch is not merged.

Leave a buildable checkpoint inside your claim, commit under your authority, and write what remains. The failing instance never retries its own fix: Debug diagnoses, the brief is rewritten with the root cause, and a fresh instance makes one further attempt (team-mode.md, section 11).
