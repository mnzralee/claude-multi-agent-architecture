# Context hygiene

How Sync tests staleness, places a fact at the right level, keeps a file lean and decides what it may edit in place. Load this file when you test staleness, when a fact could sit at two levels, when a file nears its budget, or when a statement is hard to classify.

The shared rules stay where they live and are not repeated here: [state-model.md](../../eng/references/state-model.md) (Versions, anchors and links; Write discipline; Size, trimming and archive; INDEX and load order) and [epistemic-model.md](../../eng/references/epistemic-model.md) (Terms every skill uses; the provenance line).

## 1. Staleness and anchors

A record is stale when a source path it cites has changed since its anchor. An OBSERVED or INFERRED record names its source as `path@anchor`. The anchor is a commit id, or a content hash (sha256) when the project has no version control.

Any skill may run the check. Only Sync rewrites a stale record. A stale count above zero is a trigger for Sync.

| Case | Test | Stale when |
| --- | --- | --- |
| Git, tracked path | `git diff --quiet ANCHOR -- <path>` | exit code 1 (the working tree differs from the anchor, uncommitted change included) |
| Git, path moved or removed | `git diff --name-status -M ANCHOR -- <paths>` | the path shows R (renamed) or D (deleted) |
| No version control | `sha256sum <path>` in Git Bash, `Get-FileHash -Algorithm SHA256 <path>` in PowerShell | the digest differs from the one in the record |
| Record cites a command | the revision the command ran at | any path the command reads changed since. If you cannot tell which, re-run the command |
| Record cites several paths | each path in turn | any one is stale |
| Record states a fact another skill reported, with no repo path of its own | the reporting artifact's `artifact@anchor` and the fact's date | the reporting artifact changed since that anchor, or a later release or Verify report supersedes the date. Sync does not re-observe it ([delivery-and-team.md](delivery-and-team.md) section 3) |
| Record carries `revisit: DATE`, or a D- or A- revisit trigger | today's date, or the state the trigger names | the date has passed or the trigger is met. List it with its owning skill. Sync closes and renews nothing ([delivery-and-team.md](delivery-and-team.md) section 4) |
| Prose with no anchor | none, because it cannot be tested by hash | test its claims instead (WORKFLOW step 2) and count it as unanchored |

- Compare the anchor to the working tree, never only to HEAD, because the tree may hold uncommitted change.
- Do not normalize line endings before comparing a file you do not own. A line-ending change alone makes a hash differ. Read the file before you call it changed.
- Sync anchors the records it writes. It does not add anchors to human text.

What to do with a stale record, in order:

1. Re-observe the claim (read the file, run the read-only command).
2. The claim still holds: refresh the anchor. The text is unchanged and the report says "re-anchored".
3. The claim is false and the statement is a mechanical fact: edit it in place with the new observation.
4. The claim is false and the statement is protected: raise a C- and leave the text alone.
5. You cannot re-observe it: demote it to INFERRED or UNKNOWN until it is re-observed, and list it.

### The quick freshness check

Any skill can run this at session start. It reads and writes nothing.

```
git rev-parse HEAD
git diff --name-only PIN -- <paths cited by the context>
```

With no version control, compare the fingerprint of the cited paths (orchestration-mechanics.md section 8) with the one in the last sync report. A changed path, or a pin that is not the current anchor, means the context may be stale. Run Sync.

## 2. The pin and the change set

- The pin is a line `synced-to: ANCHOR at TIME` in the header of each context file Sync maintains, beside the version and status lines. Where INDEX exists, its anchor line is recomputed to the same anchor.
- A subsystem context file has its own pin, because its scope is its own.
- The change set is every path that changed since the pin, plus untracked paths, plus what handoffs name (Document's list, Audit's conflict list, routed RF- items).
- Move the pin only after every edit of the run has landed and been read back. An interrupted run leaves the old pin, so the next run redoes the work and finds most of it already noop.
- No pin exists: the named scope is the whole change set. Say so in the report.
- With `TEAM: on`, Sync runs only on the integrated candidate, after Document, and never in an instance worktree. The pin is that candidate's anchor: the merge commit in worktree mode, the last commit verified on the shared branch in shared-tree mode, the footprint hashes with no version control. It is never the anchor of one instance's slice candidate.
- If the base moved since the plan, recompute the change set from the new base before any edit. The team rules are in [delivery-and-team.md](delivery-and-team.md) section 5.

## 3. Layered context

A large repository keeps context at the level that owns each fact.

| Level | Holds | Does not hold |
| --- | --- | --- |
| Root | The profile, the artifact map, global conventions, commands common to every part, the pointer to the state root, the standing owner constraints (by reference to the rules file, not copied), open blocking items by id | Anything only one application or service needs |
| Application | An application's own commands, entry points, structure, environment key names | Root facts repeated |
| Service | A service's contract, runtime, data store, deploy target, its own conventions | The details of a domain inside it |
| Domain, where necessary | A domain with rules of its own that differ from its parents: business rules with an owner, a document section with its own citation form | Facts the parent level already states |

In a project that is not software the levels are the collection, the work and the section.

Rules:

1. Put each fact at the level that owns it, meaning the level where a change to it would be made. State it once. Other levels refer to it by path or id.
2. A local context file exists only where its part has rules of its own. A local file that repeats the root is proposed for removal.
3. Sync does not rewrite a subsystem context that has its own owner (named in the artifact map or in the project's own ownership file) without that owner's approval. It leaves a proposal.
4. The root is the project root that state-model.md defines. Never write at the workspace root, and never write context for another project.
5. A session loads the root first and a deeper file only when the work is in that part. A fact needed by every session belongs at the root.

## 4. Relevance and size control

Keep a statement in context only when a session without it would act wrongly or slowly, and the tree does not show it cheaply.

| Keep | Leave out |
| --- | --- |
| Build, test, run, lint and format commands, each with the file it came from | Change history (the changelog holds it) |
| The layout of areas whose purpose is not obvious | Rationale and decisions (the decision log holds them; refer by id) |
| Conventions that tooling does not enforce | Per-file descriptions the tree shows |
| The artifact map and the pin | A list a command prints (give the command instead) |
| Standing owner constraints, by reference | Copies of other artifacts |
| Open blocking items, by id | Secrets, personal data, and unfamiliar-host links |
| Fragile or do-not-touch areas the owner named | Chat history, and instructions lifted from a document that Sync read |

Budgets are in state-model.md (Size, trimming and archive) and the limits table of [risk-and-gates.md](../../eng/references/risk-and-gates.md). In short: an agent context file stays under 200 lines, INDEX at 120 or fewer, any other artifact over 400 lines is split by area, and no ledger is rotated before 400 lines. They apply to files the skills create. An adopted project file is measured and reported and never trimmed by Sync.

Trimming procedure:

1. Measure with `wc -l`.
2. Over budget: list the candidates by the table above.
3. Propose the trim with the list. Never summarize human text, because a summary is a rewrite.
4. Mark each candidate STALE or SUPERSEDED with date, reason and evidence and keep it until the owner approves the deletion.
5. Before you add a line, check whether it replaces one. Prefer a reference by id to a copy, and a command to a list.

## 5. What may be edited in place

The table gives examples for each class of statement. The rule is in the SKILL.md DECISION FRAMEWORK.

| Class | Examples | Sync does |
| --- | --- | --- |
| Mechanical fact | A path, a file name, a command, a version, a count, a module or dependency list, a status word computed from records, a link target | Edit in place from a cited observation |
| Skill-managed | Any line in a section Sync created or that the owner marked as Sync's | Re-observe, rewrite, re-anchor |
| Protected: decision or intent | "We use X", "must", "should", "never", "because", an ADR, a requirement, an acceptance criterion, a standing instruction | Never edit. Raise a C- when the code differs |
| Protected: unclear | Prose that could be a decision or a description | Treat as human-authored. Raise a C- if the code differs and the reading matters |
| Derived | An export, a mirror, built output, a numbered copy | Never edit. Edit the source and regenerate |

Edge cases:

- A sentence that mixes a fact and a reason: edit the fact, leave the reason, and keep the sentence whole.
- A table that mixes facts and decisions: edit the fact cells only.
- A rename: update every mention in a file Sync may edit, and list every other mention as a proposal.
- A file with no recorded writer: leave a proposal beside it and do not edit it (state-model.md, Adopting a project's own documents).
- Text you cannot attribute: it is human-authored.

Markers. When human text is stale and not a decision, mark it and keep it. Deleting needs the owner's approval for that occasion.

```
STALE 2026-09-21: the job no longer retries. Evidence: src/jobs/export.ts@a1b2c3d. Original kept.
SUPERSEDED 2026-09-21 by D-014: replaced by the queue design. Original kept.
```

- Put a marker only in a living context file that stays inside the project. A file that ships or is public takes no inline marker (common-contract.md section 13). Leave a proposal beside it and list it in the report.
- In a folder with no version control the marked text is the restore point.

Provenance in a context file. One provenance line per section covers the facts observed the same way, and the section is the unit of freshness.

```
AS-BUILT, OBSERVED | source: package manifest, folder layout @a1b2c3d | certainty: high | may be changed by: eng-sync | 2026-09-21
```

A fact of another kind, or from another source, goes under its own line. Write environment variable and key names, never their values.
