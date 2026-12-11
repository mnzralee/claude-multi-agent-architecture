# Team mode for Document: fragments and the lead's merge

Load this file only when the plan carries `TEAM: on` and Document is one of several instances, or the lead merging them. A single Document run writes its entry straight into the CHANGELOG file and needs no fragments (see [team-mode.md](../../eng/references/team-mode.md), section 15, step 6).

The rules for instances, claims, roles, ids and the Git protocol are in [team-mode.md](../../eng/references/team-mode.md), and the caps are in its sections 5 and 13. This file holds only what is particular to Document. Edges are in [interaction-matrix.md](../../eng/references/interaction-matrix.md), section 11.

## 1. Partition and roles

- The partition key is the document set: the records for one F- id, or one document such as the API documentation, so that two instances never write one file. A record that two partitions would both touch is a shared record and belongs to the lead.
- The lead is the lowest-numbered Document instance unless the plan names another (team-mode.md, section 3). The lead dispatches nothing. Only the orchestrator creates instances.
- Document runs as a later wave from the integration tip, after Test, Review and Verify passed on the integration candidate and after the consistency review (team-mode.md, section 4, step 9).
- A documentation audit fans out read-only by area. It writes nothing.

## 2. What an instance writes

- One fragment file per F- id, named `WF-nnn-<key>-F-id.md`, for example `WF-007-document-2-F-012.md`.
- Its folder is the project's fragment folder. Without one, use `<state root>/changelog.d/`. Read the folder from the artifact map before you write.
- The fragment is the finished entry: the entry header of template 0 and the body of the templates that apply (templates 1 to 17), written from the integration diff and the Verify evidence, exactly as the CHANGELOG will hold it. Template 18 is the shape.
- Write only inside the claim. The footprint is the fragment files and nothing else. A path outside the claim, a second fragment for the same F- id, or a change to the CHANGELOG stops the instance: return BLOCKED with the path.
- Commit on the instance's own branch with `git commit --only` naming the fragment paths, under the authority in the brief. Never stage the whole tree. Never `git rm`.
- The stability test runs against the integration candidate. A fragment written against a slice candidate is a DRAFT and is not merged.
- An instance appends to no shared ledger or living artifact. It returns, in its Result block: the fragment path, the claim key, the branch, the base revision, the footprint list, the Documented flag entry as a proposed entry, and any A-, U- or C- entry under a local key such as `document-2:U1`. The writer named in the plan appends and renumbers them.
- A fix to a returned fragment is a redo by a fresh instance with a new key. Nobody edits a returned fragment.

## 3. What the lead does, in the reduce step

The lead runs alone in the integration worktree after every peer returned and the join is done. The reduce step is a later claim appended to the lead's own record file, with no new key. Order of work:

1. List the fragments and match them by natural key (kind, candidate anchor, F- id) against the F- ids in scope. Report "fragments 5 of 5 F- ids in scope". A missing one is a hole: report it and integrate only a coherent whole (team-mode.md, section 11).
2. Check each fragment: its anchor equals the integration candidate's, its path lies inside its claim (`git show --no-renames --name-only --format= <sha>` on its commit), and no fragment repeats a natural key already in the CHANGELOG.
3. Order the fragments by the integration merge order, read from the integrator's merge log. Never order them by name or time.
4. Re-read the CHANGELOG and take its hash (`git hash-object --no-filters <file>`). Append the whole batch in one targeted edit, verbatim. Read the hash again before the write. If it changed, read the file again and repeat.
5. Renumber any proposed A-, U- or C- entries to the highest existing id plus one, and rewrite the `refs:` lines of the batch. Do the same for the peers' proposed entries.
6. Remove each merged fragment with `rm`, and name its path in the commit. Remove a fragment only after the append shows in the file.
7. Draft the one pull request text for the workflow locally, from the integration branch. Never push, tag or open it. Those are owner-only steps.
8. Commit the CHANGELOG and the removals with `git -C <integration worktree> commit --only -m "..." -- <paths>`. Then run `ls` and `wc` on the CHANGELOG and print the count of fragments merged and removed.

## 4. Failures

- Two fragments with one natural key: append the earlier in merge order and return the later as a C- naming both. Never merge two entries for the same change.
- A fragment whose anchor differs from the integration candidate's: do not merge it. Return BLOCKED naming the fragment, and ask the orchestrator for a redo.
- A merge interrupted after some fragments were appended: re-read the CHANGELOG, append only the fragments that are absent by natural key, and remove only the ones now present.
- A lock (`index.lock`) or a changed hash: wait and retry as the lock-wait limit of team-mode.md, section 13, sets, then return BLOCKED. Never delete a lock.
- Without Git: each instance writes its fragment into its private staging copy, and the orchestrator copies it back by compare-and-swap (team-mode.md, section 9). The lead appends from the staging copy of the integration result.
- A rate limit or a cut-off run is a failed return, never "nothing to record". The orchestrator retries once with a fresh instance on a smaller set.
