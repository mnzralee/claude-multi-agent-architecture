# Sync report template

Load this file when you write the sync report at the end of a run. The report is the proving artifact of the SYNC gate, with INDEX. Write it to `reports/sync-DATE.md` under the state root (`-2`, `-3` for a second report on one day), or as a dated section of the project's single status file. It is a snapshot: written once with its anchor and never edited, and a newer report links back to it. A run that writes nothing puts the same content in the Result block and creates no file.

Fill every heading. Write "none" for an empty one and never leave one out. Each row cites its evidence as `path:line@anchor`, or as a command with its working directory, exit code and at most 40 lines of output.

```
schema: 1
version: 1
status: proposed anchor ANCHOR DATE
refs: WF-NNN, the candidate id, the artifacts synchronized

# Sync report DATE

## Run
project, kind, version control or none, tier and why, attended or unattended, called by
scope: the context files, levels and paths covered
baseline: revision plus diff hash, or fingerprint | restore point: revision, or the copy path and hashes
pin: from ANCHOR to ANCHOR (moved after the last edit landed: yes or no)
team: off, or on with the integration candidate's anchor, the claim key and the base the change set was computed from

## Counts
| Measure | Number | Of | Note |
| --- | --- | --- | --- |
| Context files checked | | | the ones not checked, with why, are under Not checked |
| Claims checked | | | matches, differs, cannot be checked |
| Delivery-record keys checked | | | keys searched against the tree, findings among them |
| Updated | | | edits made in place |
| Unchanged | | | includes re-anchored |
| Stale before, stale after | | | the staleness test run before and after the edits |
| Conflicts | | | C- items raised or still open |
| Proposals | | | patches not applied |

## Changes made
| File and place | Before | After | Class | Evidence | Write |
| --- | --- | --- | --- | --- | --- |
Class is mechanical fact or skill-managed. Write is create, update or noop.

## Stale items
| Record | Cited source@anchor | What changed | What became of it |
| --- | --- | --- | --- |
Outcome is one of: re-anchored, updated, marked STALE, conflict (C- id), demoted to UNKNOWN, left (why).

## Conflicts
One block per C- item, the same text as its entry in the decision log.

C-NNN | open | DATE | raised by skill:eng-sync
kind: sources (two records disagree) or gap (a DECIDED or INTENDED statement against AS-BUILT behavior)
A: the statement, its evidence status | source: path:line@anchor or D- id | certainty | may be changed by: role
B: the statement, its evidence status | source: path:line@anchor | certainty | may be changed by: role
stronger evidence: A, B or equal, by rank and never by date
held unchanged: the files and lines Sync did not edit because of this item
question for the owner, in the question shape of common-contract.md section 7: recommendation first, then the alternatives and what each changes
refs: related F-, R-, D- and GP- ids

For a delivery-record item, A is the record with its id and version and B is the file and line where the key appears (or the search made and its denominator). Say which writer skill holds the record. Sync leaves it unedited.

Example question, put to the owner in plain words with no ids. The same conflict is recorded as a C- with both sources, their anchors and the evidence.

Two files disagree about where user sessions are stored. The architecture note you approved says a shared cache. The code now keeps them in memory. I recommend keeping the note and treating the code as the defect, because a shared store is what lets a second server run. The alternative is to accept the code as the design and change the note. That is simpler today and rules out running more than one server. Which should prevail?

## Reported facts
Facts Sync recorded but did not observe, each written "X reports Y".
| Fact | Reported by artifact@anchor | Environment class | Observed at | Status |
| --- | --- | --- | --- | --- |
Status is current as of its date, or stale (the reporting artifact changed, or a later release or Verify report supersedes the date). Write "none" when there are none.

## Overdue dates
| Record | Date or trigger | Owning skill | U- (existing or opened) |
| --- | --- | --- | --- |
FL- review or retirement, MG- phase, DP- exception expiry, environment expiry, and a D- or A- revisit that is met. Sync closes and renews none of them.

## Claims view
Read only. The counts as in the INDEX claims line: open, stale, held by a person. Each stale claim with its instance key, workflow, time to live and holder. Sync writes no claim entry. Write "none" when the view is empty.

## Undocumented decisions and missing documentation
U- ids for embedded decisions, each BUILT BUT UNDOCUMENTED with the decision UNKNOWN until the owner confirms. Missing documentation that is not a context fact, with the skill it is routed to.

## Proposals (not applied)
| File | Why it was not edited | Proposed change as a diff |
| --- | --- | --- |
Reasons: instruction-bearing file, no recorded writer, a subsystem owner, a shipped or public file, derived, or needs the owner's approval to delete.

## Routed items
| Item | To | Why |
| --- | --- | --- |

## Not checked
Each context file or claim not checked, with the cause (unreadable, tree in flux, no anchor) and what would settle it. A claim not checked is UNKNOWN and never counted as unchanged.

## Current project state
The lines of INDEX as recomputed, with the records each line counted.

## Unresolved
Open U-, D-, A- and C- items, blocking ones first, each with what blocks and who decides.
```
