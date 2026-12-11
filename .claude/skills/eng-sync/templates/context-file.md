# Context file template

Load this file when the project has no ENGINEERING_CONTEXT and Sync creates it, or when you repair one that lost its shape. The file is the agent context file of the state root, so it stays under 200 lines. The default path is `context.md` under the state root. Follow the project's own layout and writing rules where they differ, and run any project check that scans documents over the new file.

Write only what you observed, each section under one provenance line (references/context-hygiene.md, section 5). A field you cannot establish reads UNKNOWN and is never invented. Everything about structure or conventions comes from an AUDIT_REPORT or from a direct read of the manifest, the layout and the rules file. Without one, leave the section UNKNOWN and recommend eng-audit in NEXT.

Take the restore point first (common-contract.md section 12). A new file has no earlier copy, so record its path in the run entry, which makes deleting it the undo. Never start version control.

```
schema: 1
version: 1
status: draft, created by eng-sync DATE from SOURCES
synced-to: ANCHOR at TIME

# Engineering context: PROJECT NAME

This file describes the project as it is. Decisions live in the decision log, by id.

## Project profile
| Field | Value | Source and status |
| --- | --- | --- |
| roots | project root, state root, member folders | |
| kind, shape, conditions | | |
| languages and tooling | | |
| version control | git or none; shared or dirty tree | |
| operating system and shell | | |
| commands | build, test, run, lint, format, each with its file, or UNKNOWN | |
| environments | which of E0 to E3 exist and how each was classified. Where ENVIRONMENT_SPEC exists, point to it | |
| surface | for pipeline, infrastructure, environments, store, dependencies, runtime signals, flags and users: the path of what the project keeps, whether it is generated, or none, with an anchor and the search denominator. Recomputed only when a marker file changed | |
| delivery and data tooling | the infrastructure tool and its state backend, the CI system, the package manager, the database engine with its migration tool, the telemetry stack, the flag service. Each with its source file, or left out | |
| public surface | | |
| tier | T0 to T3, the reason, the date last rated, the D- id if lowered | from the owner |
| protected sources | | from the owner or UNKNOWN |
| qualified human | | from the owner or none |
| standing owner constraints | cited by the file that states them, not copied | |

## Artifact map
One line per role: `ROLE: path, ids (the project's own pattern or none), writer`.

## Structure
The layout of the areas whose purpose is not obvious. Local context files, one line each, with their owner.

## Conventions
Only conventions that tooling does not enforce, plus the config files that enforce the rest.

## Open items (managed by eng-sync)
Open C- and blocking U-, A- and D- items by id, one line each.
```
