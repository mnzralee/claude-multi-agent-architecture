# Write mode by kind of file

What Sync may write to each class of file. Load this file before any edit outside ENGINEERING_CONTEXT and INDEX. The rule behind it is in the SKILL.md DECISION FRAMEWORK: an in-place edit needs a reproducible, cited observation and a statement that is not protected. [context-hygiene.md](context-hygiene.md) section 5 gives the classes of statement.

| File | Sync writes |
| --- | --- |
| ENGINEERING_CONTEXT, INDEX | Facts in place, and its own sections |
| Another LIVING artifact with a recorded writer skill (scope, requirements, architecture, test strategy, UX spec) | Descriptive facts only, in place. Any change to intent is a proposal routed to the writer |
| A delivery record (INFRASTRUCTURE_SPEC, ENVIRONMENT_SPEC, RELEASE_RUNBOOK, MIGRATION_PLAN, DEPENDENCY_INVENTORY, TELEMETRY_SPEC, FEATURE_FLAG_REGISTRY, ANALYTICS_PLAN, FEEDBACK_REPORT) | Not edited. Drift is a C- or a proposal for its writer skill. A snapshot is read only ([delivery-and-team.md](delivery-and-team.md) section 1) |
| An adopted project document, including API and usage documentation found stale later | Facts only, in place, when the artifact map names Sync as writer. Otherwise a proposal beside the file |
| Agent context file (CLAUDE.md, AGENTS.md and equivalents) | Only inside a section Sync owns, and only OBSERVED mechanical facts with a source pointer. Anything else is a proposed patch. Audit creates a missing file and never edits one |
| Rules file, agent or skill definition, the owner's memory | A proposal the owner applies. Never edited |
| Derived: export, mirror, built output, numbered copy | Never hand-edited. Edit the source and run the declared regeneration command. With none declared, list the copy as stale. Where copies disagree and none is declared canonical, list them CONFLICTING and ask which is canonical. The newest is never canonical |
| Ledger or snapshot (decision log, changelog, reports) | Not edited. A new entry may supersede an old entry's status |
| Protected source | Never touched (common-contract.md section 12) |

Design records follow the same rule. Approved design is DECIDED and code is OBSERVED, so a difference is a gap for the owner and is never updated automatically either way. Sync reconciles a design record's pointers and token values against the code and reports drift. Interface inventory and design review stay with eng-uiux.
