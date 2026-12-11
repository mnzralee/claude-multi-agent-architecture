schema: 1
version: 1
status: proposed anchor <commit id, or content hash when there is no version control> <YYYY-MM-DD>
supersedes: <earlier report path, or none>
stands from earlier report: <sections and paths of an earlier report that still hold, each with its anchor, or none>

# Audit report: <project or area>

How to use this template. Copy it to the state root (reports/audit-DATE.md, with -2, -3 for a second report on one day). Replace every angle bracket. Write facts only: every row has a tag, a source and a certainty ([audit-checklist.md](../references/audit-checklist.md) section 5). A section that does not apply says "N/A" and why, and COVERAGE repeats it. Delete this paragraph. Nothing here names a secret value or personal data: give the path, line and type only. Keep the report under 400 lines, and split by area if it grows past that.

## 1. COVERAGE

- purpose: <onboarding | scope input | pre-change check | pre-release | other>
- mode: <FULL | TARGETED | INCREMENTAL>. depth: <ORIENT | AREA | SYSTEM>. tier: <T0 to T3> because <reason>.
- boundary: <paths, subsystem or question>. kind: <project kind>. shape: <shape>. conditions: <no tests | no runnable runtime | no version control | none>.
- anchor: <commit id or content hash>. tree state: <clean | n dirty paths: list them>. date: <ISO date>.
- method: <static | executed: each command, environment class, exit code>.
- files: read <N> of <M> in the boundary. manifest command: <command>. excluded <n>: <group and reason, one line each>.
- sampling: <rule and sample size per area, or none>.
- prior audit reused: <path, anchor, paths that still stand, or none>.
- not judged: <what and why, or none>.
- limits hit: <what and where, or none>.

| Area | State | Reason | Files |
| --- | --- | --- | --- |
| <area> | inspected / not applicable / not inspected | <why> | <n of m> |

Whatever is not inspected is UNKNOWN. No claim of absence in this report reaches an area marked not inspected. Infrastructure, data stores, runtime signals and flags are areas like any other: each gets a row here, or N/A with the reason. After a fan-out, state the ids returned of the ids dispatched, and the uncovered count.

## 2. SUMMARY FOR THE NEXT SKILL

<Five to ten lines: what the system is, what to know before changing it, and the blocking items by id.>

## 3. PROJECT PROFILE (DRAFT)

| Field | Value | Source |
| --- | --- | --- |
| roots | <project root, state root, members> | <source> |
| kind, shape, conditions | <values> | <source> |
| languages and tooling | <values with versions> | <path:line> |
| version control | <git or none; shared or dirty tree> | <command, exit code> |
| operating system and shell | <detected values> | <command> |
| commands: build, test, run, lint, format | <command each, or UNKNOWN> | <file each came from> |
| environments | <E0 to E3 present, and how each was classified from configuration> | <path:line> |
| surface | <for each of pipeline, infrastructure, environments, store, dependencies, runtime signals, flags and users: the path of what the project keeps and whether it is generated, or none> | <path:line each, and the search denominator> |
| public surface | <APIs, command line, interface, published documents> | <source> |
| tier | <T0 to T3 and the reason> | <source> |
| protected sources | <files or folders marked read-only by the owner, or UNKNOWN: U-id> | <source> |
| qualified human | <name or role for professional content, or none> | <source> |
| standing owner constraints | <each with the file that states it> | <path:line> |

Never invent a command. A command not found is UNKNOWN. Fill the surface row from files already read ([audit-checklist.md](../references/audit-checklist.md) section 12.2): every entry is a path you opened or a search with its denominator, and a marker not found is `none`.

## 4. SYSTEM MAP

Structure, applications, services and modules, entry points, layers, and the flows traced (input to data store), with the depth reached for each.

| Ref | Statement | Tag | Source | Certainty |
| --- | --- | --- | --- | --- |
| 4.1 | <statement> | AS-BUILT OBSERVED | <path:line> | high |

Single-writer resources and declared path ownership.

| Ref | Resource or path | Kind (lockfile, migration journal, schema, barrel, registry, generated file with its generator, board) | Declared owner or rule | Source |
| --- | --- | --- | --- | --- |
| 4.n | <path> | <kind> | <owner or none declared> | <path:line> |

## 5. FEATURE INVENTORY (AS-BUILT facet)

One row per capability found. Use the F- id when the feature inventory already has one. Otherwise leave the id blank: Scope mints it. Audit sets no feature state and no realization class.

| Ref | F- id | Capability as observed | Where | How observed (read, or run with command and exit code) | Documented by | Tag | Certainty |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 5.1 | <F-nnn or blank> | <capability> | <paths> | <read or run> | <document and section, or none> | <tag> | <level> |

Code that was read and not run is INFERRED behavior: it does not show that the capability works.

## 6. DEPENDENCY INVENTORY

| Ref | Name | Version | Direct or transitive | Declared in | License (from manifest, else UNKNOWN) | Install or build script |
| --- | --- | --- | --- | --- | --- | --- |
| 6.1 | <name> | <version> | <direct or transitive> | <path:line> | <license or UNKNOWN> | <none, or flagged: which> |

Vendored or copied third-party code, with its origin when stated:

| Ref | Path | Origin | Modified (yes, no, UNKNOWN) |
| --- | --- | --- | --- |
| 6.n | <path> | <origin or UNKNOWN> | <value> |

Base images named in container files:

| Ref | Image | Tag or digest | Declared in |
| --- | --- | --- | --- |
| 6.m | <image> | <tag, digest, or none> | <path:line> |

Advisories: <UNKNOWN, not checked | output of the project's own audit tool: command, exit code, counts>.

## 7. INTEGRATION INVENTORY

| Ref | External service | Sends | Receives | Credentials configured at (location only) | Environment it points at (E0 to E3, with evidence) | Client code |
| --- | --- | --- | --- | --- | --- | --- |
| 7.1 | <service> | <data> | <data> | <path:line> | <class and why> | <path:line> |

Subsections 7.B to 7.E hold the delivery, data, signal and flag inventories, after this one so no number moves. Where the project keeps one of the canonical artifacts or an equivalent, cite it and list only what you observed and where it differs ([audit-checklist.md](../references/audit-checklist.md) section 12.4). An area the project lacks is one line: "none found: searched <n> files for <patterns>", or "N/A: <reason>". Do not leave an empty table.

### 7.B INFRASTRUCTURE, ENVIRONMENTS AND PIPELINES

| Ref | Item | Where defined | Class E0 to E3 and the configuration that shows it | Applied by | Pinned or unpinned | Tag | Certainty |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7.B1 | <resource group, environment, pipeline or container> | <path:line> | <class and why> | <hand, pipeline or UNKNOWN> | <pinned, unpinned, or UNKNOWN> | <tag> | <level> |

State backend: <location only, or none>. Drift: <recorded plan output with its date, or UNKNOWN, not observed>.

### 7.C DATA STORES AND MIGRATION HISTORY

| Ref | Store | Engine and version | Schema source | Migration tool and journal | Declared head | Head applied per environment reached | Consumers found | Tag |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7.C1 | <store> | <engine, version> | <path:line> | <tool, path> | <id> | <environment and head, or UNKNOWN> | <n of denominator> | <tag> |

Seed and masking scripts: <paths, or none found with the search>. Volumes: <figure with source, or UNKNOWN>.

### 7.D RUNTIME SIGNALS

| Ref | Signal or rule | Kind (log, metric, trace, error report, health endpoint, alert, dashboard, objective) | Where defined | Route or destination | Responder action written | Personal data fields (location only) | Tag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 7.D1 | <name> | <kind> | <path:line> | <sink, test channel, paging, or UNKNOWN> | <document and section, or none found> | <path:line, or none found> | <tag> |

### 7.E FLAGS AND ANALYTICS EVENTS

| Ref | Flag key or event name | Owner | Default | Age (from history, else UNKNOWN) | Retirement date | References found | Definition or schema | Tag |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7.E1 | <key or event> | <owner or none recorded> | <value> | <age or UNKNOWN> | <date or none recorded> | <n of denominator> | <path:line> | <tag> |

## 8. ARCHITECTURE OBSERVATIONS AND CONVENTIONS

| Ref | Statement | Tag | Source | Certainty |
| --- | --- | --- | --- | --- |
| 8.1 | <pattern, boundary or convention, with counts and denominators> | <tag> | <source> | <level> |

## 9. TECHNICAL CONSTRAINTS

Each carries the tag "observed" as its source. Owner and design constraints are not for Audit to state.

| Ref | Constraint | Source (observed) | Affects |
| --- | --- | --- | --- |
| 9.1 | <constraint, for example a pinned runtime> | <path:line> | <what it limits> |

## 10. REUSE CANDIDATES AND POSSIBLE DUPLICATES

| Ref | Component or pattern | Location | What it does | Tests | Callers found | Duplicate of (both locations) |
| --- | --- | --- | --- | --- | --- | --- |
| 10.1 | <name> | <path:line> | <what> | <paths, or none found with the search> | <n of denominator> | <path:line or none> |

For an existence check, say found, partial or not found, with the search terms, the roots and the denominator.

## 11. DOCUMENTED VERSUS OBSERVED

Audit lists differences and decides none. Scope, with the owner, assigns the realization class.

| Ref | Kind | Document claim (quote and location) | Observed (path:line, or the search and denominator) | Tag | Record |
| --- | --- | --- | --- | --- | --- |
| 11.1 | claimed but absent / present but stubbed, unwired or TODO / present but undocumented / disagrees | <claim> | <observed> | <tag> | <GP-nnn or C-nnn> |

## 12. UNDOCUMENTED DECISIONS

The behavior is OBSERVED. That it was chosen on purpose is INFERRED. The decision is UNKNOWN until the owner confirms it. Each row is a candidate decision-log entry.

| Ref | Choice embedded in code | Location | Why it looks like a decision | U- id |
| --- | --- | --- | --- | --- |
| 12.1 | <choice> | <path:line> | <premises> | <U-nnn> |

## 13. DEBT, SUSPECTED DEAD CODE, INCOMPLETE FEATURES, SUSPICIOUS IMPLEMENTATIONS

| Ref | Kind | Location | Evidence and premises | Impact on planned work | Tag | U- id |
| --- | --- | --- | --- | --- | --- | --- |
| 13.1 | debt, suspected dead code (with search and denominator), incomplete, or suspicious | <path:line> | <evidence> | <impact, or UNKNOWN> | <tag> | <U-nnn, or listed only> |

## 14. EXPOSURE FINDINGS

Type, location, scope and status only. Never a value. Types include the delivery and data sweep: permissive IAM, public storage, unpinned pipeline steps, secrets in pipeline files, personal data in log or event schemas (field and location), and flag keys (name and location).

| Ref | Type | Path and line | Scope (working tree, history, logs, public) | Evidence status |
| --- | --- | --- | --- | --- |
| 14.1 | <type> | <path:line> | <scope> | <tag> |

A stop-the-line event is reported to the owner at once and listed here first.

## 15. INTERFACE INVENTORY

Folded in from eng-uiux in audit mode: <Result block reference>. Interface facts stay OBSERVED. Judgment stays with eng-uiux. If the project has no user-facing surface: N/A and why. If the consult could not run: UNKNOWN, with the interface paths found.

## 16. THE SIX DISTINCTIONS

Every statement lives once. Rows in sections 4 to 14 keep their own tag. This section indexes those rows by status and holds the DOCUMENTED and INTENDED statements that have no other section. Nothing in it is stronger than the row it points to.

- AS-BUILT: <rows tagged AS-BUILT OBSERVED, by ref and count>. Behavior read and not run is listed under INFERRED.
- DOCUMENTED: <what the documents claim, one line each, with location. Not proof of AS-BUILT>.
- INTENDED: <only what an approved artifact or the owner states, quoted, with the D- or artifact id. Otherwise "none found" with the search and denominator. Audit never derives intent from code>.
- INFERRED: <row refs, each with its premises. Likely behavior is INFERRED with the premises shown>.
- UNKNOWN: <row refs, each with what would establish it and who could>.
- CONFLICTING: <C- ids, each with both sources and the stronger AS-BUILT source named. Never the newer source>.

## 17. EVIDENCE FOR THE EIGHT-PART EXISTING-PROJECT TRANSITION

Complete this section for an existing project. Audit answers the second question itself. For the others it supplies evidence and Scope answers, with the owner. Audit assigns no realization class.

### 1. What the project claims to be

The DOCUMENTED and INTENDED items of section 16: claims found in documents, requirements, tickets, specifications and owner statements, each quoted with its location. Audit lists claims and decides none.

### 2. What the project actually is

The AS-BUILT picture: sections 4 to 10. This is Audit's own answer. Add the list of what was not inspected, from COVERAGE.

### 3. What has been completed

Capabilities with OBSERVED evidence that they work: a command run with its exit code and output, or covering tests run and passing. A capability only read is "present, not run". Scope assigns COMPLETE.

### 4. What is partially complete

Present but stubbed, unwired or TODO, each with evidence: "partial (with evidence)". Scope assigns PARTIAL.

### 5. What is missing

Claimed but absent: claimed by a document and not found, with the search and the denominator. Scope assigns NOT BUILT.

### 6. What is contradictory

Documented-versus-observed disagreements, by GP- and C- id, with both sides cited. Scope assigns BUILT INCORRECTLY or BUILT DIFFERENTLY BUT ACCEPTABLY. The owner decides which side prevails.

### 7. What is undocumented

Present but undocumented behavior, and each undocumented decision by U- id. Scope assigns BUILT BUT UNDOCUMENTED.

### 8. What should happen next

Audit names only the next skill and why (the NEXT line of the Result block). The next action for the project comes from Scope and the owner.

## 18. CONTEXT FILES

| Path | Action (create, update, noop) | Status | Note |
| --- | --- | --- | --- |
| <path> | <create or noop> | draft, bootstrapped by Audit <date> | <level: root or local> |

Human-authored sections found in existing context files (for Sync): <path and heading, each>.

Proposed patches to existing context files. Audit did not apply them:

```diff
<diff against the file's current content>
```

## 19. EVIDENCE LOG

| Command | Working directory | Exit code | Time | Output tail or log path |
| --- | --- | --- | --- | --- |
| <command> | <directory> | <code> | <ISO time> | <last 40 lines at most, or the log path> |

| Search | Roots | Files searched | Hits |
| --- | --- | --- | --- |
| <pattern> | <roots> | <n> | <n, with refs> |

Cited-path check: <count of paths checked> of <count cited>, <count missing>. Lines re-opened: <refs of the conflict, exposure and undocumented-decision rows>.

## 20. OPEN ITEMS AND HANDOFF

- Blocking first: <U-, C-, A- ids and what clears each>.
- Routed upstream: <id, skill, reason>.
- Sections for each reader: Scope <5, 9, 11, 12, 17>. Architect <4, 6, 7, 8, 9, 12>. Sync <3, 11, 18>. Develop, Review and Debug <8, 10, 13 and the map of the area>. UI/UX <15>. Dependency <6, 9>. Data <7.C, 12>. Telemetry <7.D, 14>. DevSecOps <3, 7.B, 14>. Feedback <7.E, 12>.
- Each row in these sections carries the anchor, the date and its tag, so a reader states it as OBSERVED or INFERRED and names what was not inspected.
- The Result block of the run is the handoff (common-contract.md section 5).
