schema: 1
version: 1
status: proposed anchor CANDIDATE-ANCHOR YYYY-MM-DD

# Change summary

Fill this in at workflow step 14. It goes in the Result block under PRODUCED. When a later session or another skill will need it, also save it as a working file beside the run record, for example `work/change-F-012.md`, and keep it out of version control. eng-document compiles it into the changelog. It is not a new record type and takes no id of its own.

Every line is filled or written as "none". Every claim carries a status: OBSERVED, INFERRED, ASSUMED, UNKNOWN. Paths are relative to the project root. Never write a secret or personal data here: name where it is.

## Fixed lines

```
implements:      R- and AC- ids built by this change; the F- id
decisions:       D- ids in force (scope approval, architecture decisions, overrides, waivers)
closes:          routed items this change answers (RF-, V-, DB-, U- ids), or none
base:            revision (or fingerprint) at baseline; files already changed by others, left alone
candidate:       anchor (revision plus hash of the footprint diff, or content hashes without version control). In an instance, a slice candidate: it earns no flag
footprint:       every path this change writes
instance:        "single run", or the instance key, claim key, branch, base revision and id block used, and the proposed A- and U- entries under their local keys (none is appended to a ledger)
files touched:   path | reason: AC- id, D- id, or supporting edit (test, migration, documentation)
tests:           checks added or changed | AC- id covered | shown failing without the behavior (command, result) | passing (command, result)
reuse:           searched (terms, places, files counted) | found (path and line) | reused, extended, or new because
limitations:     expected errors left unhandled, edge cases not covered, known debt (U- ids tagged debt)
assumptions:     A- ids | code site (path and symbol) or "recorded in the A- record" | override D- id
```

## Project commit and PR text

Reuse the project's commit or PR text where its convention allows. Do not write a second version of the same facts.

- Find the convention in the project profile, the contributing guide, a pull request template, or the last few commit messages (version-controlled projects only). Where none exists, the change summary stands alone. Do not create a template, a docs folder or a convention.
- Where a heading or field of the project's text matches a fixed line, use the project's wording and order for that line. The summary can then serve as the commit body or the PR description without a rewrite. Every fixed line stays: test, verification and review each need it.
- Where the project's text asks for something the fixed lines do not hold (a linked issue, a screenshot, a named reviewer), leave it to eng-document. Never fill it with a guess.
- This is a choice of wording only. You do not commit, push, or open or comment on a pull request: that needs the owner's request and the `commit` skill. PR text as a document belongs to eng-document, which drafts it from this summary as a local file.

## Behavior and impact

```
behavior changed:     what a user or caller sees differently, in plain words, or "none observable"
affected components:   the blast radius: changed symbols and files, direct callers and callees, consumers of any changed contract, schema, configuration or event, tests and documents that reference them
compatibility:         "no break", or the break, its D- approval and the migration or deprecation path
security-sensitive:    yes or no. If yes, name it: authentication, authorization, cryptography, input parsing, payments, permissions. Flag it for review with a security focus
UX contract:           version used, or "reuse-only, no contract" with the U- ids raised
```

## Validation

Baseline and post-change results, each with the command, the working directory, the exit code and the last lines of output. Keep at most 40 lines and give the path of the full log when it is longer.

```
check            | baseline (result, exit code)  | after change (result, exit code)
build            |                                |
type-check       |                                |
lint             |                                |
secret scan      |                                |
tests (named)    |                                |
smoke check      |                                |
not run:         what was not run and why, or UNKNOWN where no command exists
files touched compared with approved scope: match, or the difference and its reason
```

## Handoff to test

```
behaviors changed:    list, each with its AC- id
edge cases known:      list
blast radius:          the affected components above, by path
candidate and footprint: as above
```

## Handoff to the delivery skills

Fill only the blocks whose gate the plan recorded as triggered, and write "not applicable" for the rest. Each block is the packet of one edge in the interaction matrix. Send nothing the block does not name.

```
to eng-data:           storage needs and query patterns as written, and later the candidate footprint for validation
to eng-dependency:     each proposed package: name, need, AC- or D- id, where it would be imported. No import is written before the DP- is accepted
to eng-devsecops:      build, start, configuration by name only, ports, health checks, migration order, flags, how to reach the feature. Build scripts stay yours
to eng-telemetry and eng-feedback: the call sites built, as TS- and FL- ids with paths, the fallback as coded, and any call site outside the contract
```

## Run notes

The next skill needs these to reach the change safely. If any is missing, verification returns BLOCKED.

```
build:                 command and directory
start:                 command, port or address, anything that must already be running
test:                  command for the whole suite and for the changed area
configuration:         names of settings and secrets the change needs, by name only, never a value
migrations:            files and MG- ids relied on, order, the environment they were run in, and the rollback path of the reverse step (as defined in risk-and-gates.md, Release readiness). When the DATA gate is triggered, also the storage needs (tables, columns, volume) and the schema versions the candidate runs against, lowest to highest
seed data:             what to load and how, in E0 or E1 only
flags:                 feature flags, their FL- ids and their state
signals:               TS- ids emitted and where, or "none"
how to reach the feature: route, command, screen or file, and the steps
implemented AC ids:    the list
known limits:          the list, repeated from limitations
```

## Unresolved

```
U- items:   blocking first, each with what would clear it and who decides
A- items:   as above
C- items:   conflicts found, or none
paths changed outside the footprint by others during the run: named, not folded in
```
