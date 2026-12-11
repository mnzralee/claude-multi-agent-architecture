# Project kinds

How the engineering skills adapt to the kind of project, software or not, read by every skill when it names the kind and by the orchestrator and Scope when they set the tier and the depth of the workflow.

The skills name stages in software words: tests, build, diff, release. This file says what each becomes for each kind. A stage with no meaning for a kind is N/A with its reason in the Result block, and it is never faked. The five delivery skills follow the same rule, and section 7 says which kinds need them. Statuses are in [epistemic-model.md](./epistemic-model.md), tiers, gates and environments in [risk-and-gates.md](./risk-and-gates.md), and the profile that records the kind in [state-model.md](./state-model.md).

Contents. 1 Kind, shape and condition. 2 Kinds: what the project delivers. 3 Shape and condition. 4 Work that is not software. 5 Without version control. 6 Sources, language and professional content. 7 The five delivery skills (managed objects, default by kind, rollback form). 8 Lite modes. 9 Not applicable.

## 1. Kind, shape and condition

A project has one kind: what it delivers. It may also have a shape (how it is organized) and conditions (what is missing). Record all three in the project profile, with the build, test and run commands found and the file each came from. A command not found is UNKNOWN and is never invented.

| Part | Decides | Where |
| --- | --- | --- |
| Kind | The method of each stage: what is compatible, what is observed, how it is tested, how it is verified | Sections 2 and 4 |
| Shape | The default tier and the depth of the workflow | Section 3 |
| Condition | What evidence is possible | Sections 3 and 5 |

If the folder is empty or the kind is unclear, Scope first confirms the kind and the deliverable with the owner and records it. If the kind is not a product, Scope interviews with the mapped terms of section 4 and not with the product questions. A project that fits no row takes the nearest one, and the profile says why. A folder that holds more than one kind (a library with a documentation set, a service with its infrastructure code) is treated part by part. The profile draws the boundary, and the stricter row applies where the parts meet.

## 2. Kinds: what the project delivers

Design side. A change on the compatibility surface can break a caller (eng-develop says what counts as a break). The observed source is what "AS-BUILT, OBSERVED" is read from, and Architect reads only its own line.

| Kind | Compatibility surface | Observed source | Architect reads this line |
| --- | --- | --- | --- |
| Web or desktop application | User-visible behavior, routes and URLs, stored data, config and file formats | The running build. The repository alone is "repository-only" | Boundaries, data model, state, permissions, design system |
| Service or API | Endpoints, request and response schemas, error codes, auth, events | The running service and its deployed contract, not only the route files | Contract and version policy, data ownership, rate limits, failure modes |
| Mobile application | Flows, permissions, stored data, supported OS versions, store metadata | A build on a device or emulator | Platform limits, offline and sync, permissions, release channel |
| Command-line tool | Command names, flags, exit codes, stdin, stdout and stderr formats, config files | Run with real arguments | Command surface, exit codes, streams, idempotence |
| Library | Public exports and types, supported runtime versions, packaging | The built package imported in a clean consumer | Public API, version policy, supported runtimes, dependencies |
| Script or single-file app | Arguments, inputs, outputs, files read and written | Run on sample input | Inputs, outputs, side effects, where it may run |
| Data or machine-learning pipeline, notebook, spreadsheet | Data schemas, column meanings, output files, model interface | Actual data (counts and samples) and the database at its migration head, not only the schema files | Idempotence, lineage, data and model versions, reproducibility |
| Infrastructure or configuration | Resource names, interfaces, config keys, state files, templates | Live state through a read-only plan or describe. The code is the intended state | State, drift, blast radius, secrets, environments |
| Document set (research, legal, finance, curriculum, manuscript) | Structure, numbering, citations, cross-references, published versions, templates | The published edition, not a draft | Structure and sourcing plan: outline, source hierarchy, citation form, build path |
| Design or content assets | File formats, sizes, tokens, names, licenses | The exported asset at target size | Asset structure, source files against exports, naming, license and provenance |
| Empty or unclassified folder | None yet | Nothing | None: Scope comes first |

Where the observed source cannot be reached, mark the as-built section repository-only and the environment state UNKNOWN.

Proof side.

| Kind | Test form | Verify: the real system | Review adds |
| --- | --- | --- | --- |
| Web or desktop application | The lowest useful level, plus a few end-to-end flows | The running build, driven through its UI or API. With no connected browser tool, UI checks are BLOCKED | The interface calls eng-uiux in review mode |
| Service or API | Contract tests against the schema, and error and auth paths | Real requests to the running service in E0 or E1 | The compatibility surface diff, auth, error codes |
| Mobile application | Unit tests, plus device or emulator flows marked owner-executed and NOT RUN when the environment lacks them | A build on a device or emulator, with OS versions and permissions named | Permissions, platform limits, store rules |
| Command-line tool | Golden output and exit-code tests, stdin and stdout cases | Real arguments, with the exit code and streams captured | Flag and exit-code compatibility |
| Library | A consumer-style contract test, and an install and import check from the built package on each supported runtime version | The built package imported in a clean consumer | Public API diff, packaging contents |
| Script or single-file app | A sample-input run against expected output (optional at T0) | Run on sample input with outputs and counts checked. A page is opened and used | Side effects, hard-coded paths |
| Data, machine learning, notebook, spreadsheet | Data-validation, schema and lineage checks, fixed seeds, recorded tolerances, an evaluation set whose metric and threshold the owner sets. Notebooks re-run top to bottom. Spreadsheets recompute their formulas. Third-party models and datasets are recorded with source, license and hash (section 7) | Sample input with outputs and row counts checked, the notebook run top to bottom, the spreadsheet recalculated | Numerical integrity and units |
| Infrastructure or configuration | Syntax and schema validation, lint, policy checks, a reviewed plan or dry run, a local or ephemeral environment where one exists | A plan or dry run. Applying a change is a side effect: it runs only in E0 or E1 with test credentials, and in E2 or E3 it is read-only unless the owner approves each destructive step | Secrets, permissions, blast radius |
| Document set | The checks of section 4 | Build the document, read it against its acceptance criteria, resolve every citation to its source | Source fidelity, citation accuracy |
| Design or content assets | Export succeeds, dimensions, contrast, fonts embedded, naming | Export the asset and inspect it at target size | Brand and license fidelity |
| Empty or unclassified folder | N/A | N/A | N/A |

The gates a tier needs are settled first (risk-and-gates.md). A kind adds an N/A only where a stage has no object: Architect for a script or a single asset, Test for a throwaway prototype, exercising the real system for an infrastructure change beyond E1, and every stage but Scope for an empty folder. The diff is the git diff, or the snapshot comparison of section 5. In an infrastructure kind eng-devsecops writes the definitions where eng-develop writes source elsewhere, and eng-architect keeps the design line. In a data or machine-learning kind eng-data owns the stores and their migrations, and eng-develop owns the pipeline code.

## 3. Shape and condition

The default tier is a starting point. The highest risk factor wins (risk-and-gates.md), and the owner may change it.

| Entry | Class | Default tier | What changes |
| --- | --- | --- | --- |
| Prototype | shape | T0 | Scope (recommended), Develop, and Verify as a smoke run. No Architect, Review, Document or Sync unless the owner asks. No conditional gate is required. Assumptions live in one note. When users or real data arrive, re-rate the tier and run the skipped gates. |
| Small application | shape | T1 | The full flow with short artifacts. Several artifacts share one file. A delivery skill runs lite where its thing exists (section 7). |
| Production service (SaaS, enterprise system, monolith) | shape | T2, or T3 where money moves, health or safety, a legal duty, sensitive personal data or irreversible effects are involved | Every gate, Verify in E1, strict change control, each conditional gate the change triggers, and the RELEASE gate. |
| Monorepo | shape | Per package, the highest touched | Context is layered: a lean root, and a local file beside a subsystem with its own rules. One writer per package. Test and Verify cover the changed packages and their dependants. Applicability of the delivery skills is decided per member folder listed in the profile: probe each member, activate a skill only for the members the change touches, and write N/A lines per member. How the artifacts split per lockfile root, deployable unit and database owner is in [state-model.md](./state-model.md), The domain artifacts. |
| Microservices | shape | T2 | The contracts between services are the compatibility surface. Streams that converge are re-tested together (orchestration-mechanics.md section 7). No split into services without a recorded reason. |
| Legacy or unfamiliar stack | shape | By consequence | Audit first, then Sync if context is missing, then Scope (workflows.md). What exists is AS-BUILT, not proof of intent. Reuse before replace. Characterization tests pin behavior before a change. Capture the project's own conventions and toolchain and never assume a standard stack. Say what you cannot judge in an unfamiliar language. Keep the project's own history and records. |
| No tests | condition | none | Verify carries the proof. Test starts with characterization tests at the cheapest level and never claims regression protection it has not built. |
| No runnable runtime | condition | none | Static checks alone never give PASS. Verify is BLOCKED, or the owner runs a checklist that Verify supplies and the report names who ran what. Accepting less is a D- record. Any data, dependency, delivery, observability or rollout check that needs execution is NOT RUN or BLOCKED, never PASS and never N/A. |
| No version control | condition | none | Section 5. For the delivery skills, migration history and a lockfile diff read as the snapshot copy with its sha256, a lockfile diff is a manifest comparison against the snapshot, and the gates still apply. |

## 4. Work that is not software

This covers research, legal, finance, education and publishing projects: document sets, curricula, manuscripts, decks, and brand and content assets. The disciplines apply with different artifacts. Tests become checks, verification becomes inspection or rendering against the acceptance criteria, and architecture becomes a structure and sourcing plan. None of the five delivery skills applies (section 7).

The words map as follows. A feature is a deliverable or a section. A requirement is an acceptance statement. The MVP is the first publishable edition. A user is the reader or the audience. A release is the publication of an edition, an outward step that needs the owner's approval each time. A diff is the comparison of two dated copies. A pull request is a change summary. CI is a check script. A bug is a defect of fact, citation, figure or translation. Read "code" as the derived layer (the text you write), and keep its sources as the layer you do not touch. The chains in workflows.md apply unchanged with these names. The tier follows what a reader can do with a wrong statement: a personal or internal note is T0 or T1, a published work is T2, and professional content is T3 (section 6).

| Skill | What it does here |
| --- | --- |
| eng-scope | Confirms the deliverable, then interviews: audience, boundary, sources of authority, acceptance checks, what waits. |
| eng-architect | Writes the structure and sourcing plan: outline, source hierarchy, citation form, templates, the build path from source to output, naming. |
| eng-audit | Inventories files as rows: path, format, size, version marker, apparent source, readable yes or no. A file it cannot open (encrypted, proprietary, a binary design source) is UNKNOWN and is never summarized. It uses the session's format tools for DOCX, PDF, XLSX and PPTX, never hand-edited archive XML. |
| eng-develop | Drafts and revises the derived layer. Sources stay untouched. DOCX or PDF output is regenerated from its declared source, never hand-edited. |
| eng-test | Builds checks (below). |
| eng-verify | Inspects or renders against the acceptance criteria: build the document, read it against the criteria, resolve every citation, recalculate a spreadsheet, export an asset and inspect it at target size. |
| eng-review | Editorial review: source fidelity, citation accuracy, consistency, and the qualified human for professional content (section 6). |
| eng-document | Writes the change record from the project's existing record system and adds no docs folder: a change summary from the snapshot comparison, and edition notes and errata with version and date. |
| eng-sync | Brings the living context (instruction files, indexes, status pages) in line with the current state, in place. |
| eng-debug | Re-derives the value from its source, and the evidence is a source locator. Root-cause classes: transcription or OCR error, wrong source, formula error, stale copy, translation error. The fix goes in the derived layer with the source untouched, then a search for the same class of error. |
| eng-uiux | Layout, typography and render checks of pages, slides and assets at target size and in each script used. |

The checks that eng-test builds here are: source and citation resolution; quotation match against the immutable source; numeric and formula recomputation; cross-reference and link integrity; glossary and style consistency; build or conversion success; render checks. It finds and runs the project's existing check scripts first, then proposes new ones. A stored checklist counts when nothing can be automated.

## 5. Without version control

- Before changing files, copy exactly the paths you will change to a snapshot folder the owner has approved. Record its path and a sha256 per file in the run record. That copy is the diff base and the rollback base, as `git:<sha>` is under git. Undo touches only those paths.
- Never run `git init` unasked. Recommend it to the owner as a decision.
- In a folder that keeps versions as copies (a name ending -v2.0, or a date), the owner names the current copy. Older copies are read-only. Never edit a superseded copy.
- The diff stand-in is a comparison of the snapshot with the current files. For a binary format compare extracted text, rendered pages or computed values, not bytes. For a large binary set the owner may approve a hash manifest (path, size, sha256) instead of a full copy. It detects a change and cannot undo one, so say so.
- Review reads the snapshot against the recorded baseline. Document writes a change summary from that comparison in place of pull-request text.
- Completion evidence is `ls`, `wc` for text, and a hash. Stability uses the fingerprint in orchestration-mechanics.md section 8.
- Never delete or overwrite the only copy of anything. Work on a copy and keep the original.

## 6. Sources, language and professional content

Protected sources. The rule is common-contract.md section 12. In these projects it adds the following. An original that a person wrote or an outside body issued (an author's text, a statute, a judgment, a standard, a scan, a raw dataset) is read-only. Never edit, correct, reformat, re-save or re-encode it. Work on a copy, and hash the original before and after the run. A quotation in the derived layer matches its source exactly, and a check proves it. A difference between the derived layer and the source is a defect in the derived layer. An apparent error in a source is a finding with a locator, for the owner.

Language and script.

- Compare text by code point. Never normalize, correct, transliterate or translate source text.
- Never generate a translation where an official one exists, or where the owner has deferred that language. An official parallel text is a resource to align against, not a gap to fill by generation. Language rules live in the project's own rules file.
- Text in a legacy, non-Unicode encoding can extract as gibberish and still display correctly in its own font. That is a fact about the source. Record the encoding, and do not call it corruption or repair it.
- Diacritics, vowel marks and ligatures are content. A tool that folds them changes the text.
- Text read by OCR is INFERRED from an image. Keep the scan as the source, state the recognition quality, and correct only in the derived layer.
- Right-to-left text is checked by rendering, not by reading the source: direction and alignment, mixed-direction runs (numbers, Latin words, brackets, punctuation), joining and shaping, mark position, line breaks, and fonts that cover every script used and are embedded in exports.
- Say which unit a length, sort or count uses (code points, grapheme clusters or words). The answer differs by script.

Citation and provenance.

- A claim that rests on a source carries a locator: document, edition, page or section, and paragraph. A quotation is exact and marked. A paraphrase is marked and located.
- A claim with no locator is labeled generated, or it is a finding. Generated analysis is always distinguishable from quoted authority.
- A value with no legitimate source is a missing decision, recorded as a U-, and not a detail to fill in. Important statements carry the provenance line (epistemic-model.md).

Professional content (legal, financial, religious, medical). The profile names the qualified human. The tier is T3 unless the owner sets otherwise, so the REVIEW gate needs L3 sign-off. AI review does not replace the expert. The sign-off stays OPEN until the owner records it.

## 7. The five delivery skills

eng-devsecops (pipelines, environments, infrastructure), eng-data (stores), eng-dependency (third-party components), eng-telemetry (runtime signals) and eng-feedback (flags, staged rollouts, product analytics) manage things a project may not have. A project without the thing gets no ceremony. A skill runs only when two tests hold: the project has the thing, and the change touches a managed object of that skill. The orchestrator applies the tests (orchestration-mechanics.md section 4).

Managed objects. The WHEN NOT TO ACTIVATE of each skill cites this table.

| Skill | The project has the thing when it holds | The change triggers the skill when it creates, removes or alters |
| --- | --- | --- |
| eng-devsecops | a pipeline file, infrastructure code, or a container or build definition that something other than the owner's own hand runs, or a provisioned or deployed environment | a resource, a pipeline stage, a secret, a permission, an environment, or a build, release or deploy step |
| eng-data | a store that running code reads and writes, whose shape a change would break: a database, an embedded store or an app-owned file. Authored content and raw source data are not stores (section 6) | a table, column, index, constraint or view, or stored data (a migration, a backfill, a seed, a masking, retention or backup rule) |
| eng-dependency | a manifest, a lockfile, a container image, or a third-party model or dataset the project pulls | a package, image, model, dataset or lockfile entry, or the package manager. At T0 and T1 a routine patch or minor bump, one that answers no advisory, takes the routine bump path (workflows.md) and not the skill |
| eng-telemetry | a project that runs unattended or ships to others: a service, a scheduled job, a daemon, or a desktop or mobile application | a signal (a metric, a structured log schema, a trace), an alert, a dashboard, an SLI or SLO, or the instrumentation of a critical workflow |
| eng-feedback | users who meet a feature that the owner wants to switch, stage or measure | a flag, a kill switch, a staged or targeted rollout, an analytics event or an experiment |

A value, a constant, a single log call or a debug print is eng-develop's work. So is a new function that reads a table, while a change to the table's shape is eng-data's.

Default by kind. "As triggers hold" means the skill runs in full when the change touches a managed object, and is N/A for the change otherwise. Lite is section 8, and N/A is section 9. The rows mix kinds and shapes on purpose. Where the project's shape has a row, take that row. Otherwise take the row of its kind. The presence test still decides for the real project: a cell never applies to a thing the project does not hold.

| Kind or shape | eng-devsecops | eng-data | eng-dependency | eng-telemetry | eng-feedback |
| --- | --- | --- | --- | --- | --- |
| Prototype (T0) | N/A | N/A | N/A | N/A | N/A |
| Small application or internal tool | lite, if it is deployed to a machine | lite, for an app-owned store | lite | lite for an unattended job, N/A when run by hand | N/A |
| Single script | N/A | N/A | N/A | N/A | N/A |
| Library | as triggers hold, for a build or publish pipeline (publishing is A3) | N/A | as triggers hold | N/A | N/A |
| Command-line tool | as triggers hold, for a release pipeline (publishing is A3) | lite, for an app-owned state file | as triggers hold | N/A | N/A |
| Web application or service | as triggers hold | as triggers hold | as triggers hold | as triggers hold | as triggers hold |
| API | as triggers hold | as triggers hold | as triggers hold | as triggers hold, for endpoint signals | as triggers hold, for a staged or versioned rollout |
| Mobile application | as triggers hold, for the build and the store release | as triggers hold, for an on-device store | as triggers hold | as triggers hold | as triggers hold |
| Monorepo | per member | per database owner | per lockfile root | per deployable unit | per member |
| Data or machine-learning project | as triggers hold, where a pipeline or scheduled job exists | as triggers hold, for its stores | as triggers hold, models and datasets included | lite, for an unattended pipeline | N/A |
| Infrastructure project | in place of eng-develop | N/A: database infrastructure is DevSecOps's | as triggers hold, for providers, modules and images | N/A: raw infrastructure metrics are DevSecOps's | N/A |
| Document or research project (also design or content assets, and an empty folder) | N/A | N/A | N/A | N/A | N/A |

Notes on the table.

- Lockfiles. For a library or a script a missing lockfile is expected. Reproducibility is N/A with the reason "library: consumer resolves" or "script: versions pinned in a header or requirements file", and no lockfile is created unasked. For an application or a service a missing lockfile is a finding from T1 up. A test at the lowest and highest supported range of each dependency is recommended for a library, not required.
- Models and datasets. In a data or machine-learning project the DP- scope also covers pretrained model files and datasets, each with source, license and hash, and for pickle-based formats the provenance. A notebook install cell counts as a manifest entry, and the pinned environment file is the lockfile.
- Telemetry. A tool or script the owner runs by hand has no observability surface beyond its exit codes, streams and log lines, which are already on its compatibility surface (section 2): N/A. A library never emits telemetry by default. Opt-in usage telemetry is a product and privacy decision routed to Scope, and sending user data to a vendor is A3.
- Stores on devices. A migration that has run on users' devices cannot be redone. It is forward-fix only (the rollback forms below).

Rollback form by deliverable. Recovery is defined when its form and first step are named, and validated when that step is rehearsed where a rehearsal is possible, else N/A with the reason.

| Deliverable | Rollback form |
| --- | --- |
| Server or service | Redeploy the previous artifact |
| Mobile or desktop application | Halt the staged rollout, then a forward fix, a kill switch or a raised minimum supported version |
| Library | Deprecate or yank the version, then publish a patch |
| Local tool or script | Keep the previous copy |
| A migration already run on users' devices | Forward fix only |

## 8. Lite modes

Lite is defined in risk-and-gates.md (Lite mode): the skill's core check only, run inline, with no new durable artifact. The orchestrator picks it from the table above and the tier, and the owner may change it. Lite never lifts a stop condition or the safe-handling rules of common-contract.md section 12. The exact check is in the WORKFLOW of each skill, and the lite pass of each conditional gate is in risk-and-gates.md (Conditional gates). Here, lite means:

| Skill | Lite check |
| --- | --- |
| eng-devsecops | The exact build and run commands per shell, where the scheduler entry lives, where the secret lives (by name, restricted, ignored by version control), a build and run from a clean checkout, and a rollback that is the previous copy or tag. No infrastructure code, pipeline or container unless the owner asks |
| eng-data | For an embedded or file store, or a small store with one writer: a backup copy, an idempotent script run on the copy, counts and an integrity check compared before and after, and one release. The size limit is the small-store row count in risk-and-gates.md (Numeric limits) |
| eng-dependency | The lockfile diff, an advisory check with a scanner already installed (else UNKNOWN), the licenses of added packages, the pin rule, and one DP- line. No inventory file, and no SBOM unless the owner asks (the SBOM is a release requirement from T2, risk-and-gates.md, Conditional gates) |
| eng-telemetry | For a job or a local app: the last-success time, the run outcome with the count of items processed, the duration, one failure notice the owner sees, and a log with a size limit or rotation. Structured logs, correlation ids, dashboards and SLI or SLO definitions start at T2, for a service with users |
| eng-feedback | One FL- line with owner, default state, safe fallback and retirement date. At T0 and T1, monitoring a rollout means the owner watches the named cohort and the existing log |

## 9. Not applicable

A delivery skill that does not apply gets one line and no artifact:

```
N/A eng-data: store=none (OBSERVED, git ls-files 212 of 212, no migrations, ORM or sql files); re-check on: a new store, migration or ORM dependency
```

- The line names the skill, the missing thing, the evidence with its status and denominator (epistemic-model.md), and what would change the answer.
- In the plan, one line replaces the gate rows of every domain the change does not trigger: `CONDITIONAL: DATA n/a, DELIVERY n/a, DEPENDENCY lite, OBSERVABILITY n/a, ROLLOUT n/a`. A triggered gate keeps its own row, with its trigger evidence.
- A specialist run alone on a project that lacks its thing returns STATUS DONE, GATES n/a, PRODUCED none, and NEXT the skill the request really needed. It writes no artifact and no WF- record.
- Re-rate the tier, and run the two tests again, when the first pipeline, migration, lockfile, flag or deployed environment appears. These add to the re-rate triggers of risk-and-gates.md (Tiers).
- N/A releases the skill, never the change. The safe-handling rules of common-contract.md, the action classes A0 to A3, Develop's preflight (secrets, personal data in logs, destructive steps) and Verify's environment safety still bind, and a live secret is stop-the-line at any tier. N/A adds no checklist and no extra line to the change summary.
