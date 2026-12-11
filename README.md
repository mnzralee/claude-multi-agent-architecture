# Claude Multi-Agent Architecture

A production-grade, spec-conformant starter kit for building serious software with [Claude Code](https://code.claude.com). Clone it (or install it as a plugin) and any project gets a disciplined multi-agent setup: specialized subagents, evidence-driven orchestration, enforcement rules, reusable skills, and real hooks, all distilled from a large real-world codebase and the published research on effective agents.

> The point of this kit is not "more agents." It is *correct* agents: prove work with artifacts, orchestrate only when it helps, and keep exactly one writer at a time.

## What you get

- **25 specialized subagents** in spec-conformant flat files (`.claude/agents/<name>.md`), each with explicit model routing and a minimal tool set: architect, researcher, supervisor, prompt-writer, backend-impl, frontend-impl, infra-impl, docker-deploy, db-specialist, cqrs-specialist, tester, e2e-tester, reviewer, debugger, security, code-quality-auditor, evaluator, watchdog, work-recorder, plus six seats for delivery and design that never edit application source: integration-lead, verifier, librarian, uiux-designer, design-director, design-critic.
- **29 enforcement rules** in `.claude/rules/`, including the evidence-driven `ai-agent-engineering` discipline, the `ai-orchestration-decision-gate`, clean architecture, TDD, complexity limits, anti-entropy, security standards, the untrusted-content boundary, `context-budget` (the kit's own always-loaded token target), and the portable `operating-standard`. The four largest rules (`operating-standard`, `ai-agent-engineering`, `anti-entropy`, `depth-first-impact-analysis`) ship as a lean always-loaded core with the full doctrine moved to `.claude/standards/`, so the kit holds its own context budget rather than just stating one. Eight path-scoped rules cover interface and evidence work: `hig-design-principles`, `ui-design-loop`, `frontend-engineering` and `faithful-presentation` for UI code, `live-testing-rigor`, `unresolved-references` and `error-observability` for tests, references and logging, and `container-instance-naming` for test containers. Two more are path-scoped to the files they govern: `fan-out-budget` (the evidence and method behind the deliver skill's concurrency cap, for skill, workflow and plan files) and `route-prefix-convention` (one service-scoped route prefix per backend service, for route files). Each carries `paths:` globs, so none joins the always-loaded tier. Four more files in `.claude/standards/` hold lessons behind rules that stay short, read on demand: `GIT-SHARED-CHECKOUT.md` (several sessions sharing one working tree), `DATABASE-SAFETY.md`, `CONTEXT-BUDGET.md` and `WORK-RECORDS.md`.
- **An Operating Standard**: a single doctrine document that makes every model tier honor the same communication contract, completion bar, and depth-of-analysis, applied at launch (`.claude/bin/claude-standard`) and in-session (`.claude/rules/operating-standard.md`) so it can't be skipped. See [docs/OPERATING-STANDARD.md](docs/OPERATING-STANDARD.md).
- **51 skills** invoked with `/name`: plan-feature, frontend-design-system (design-system-first UI with HIG-reasoned decisions), multi-agent-orchestration, review-board (the multi-wave Software Engineering Review Board), evaluator-optimizer, ralph-loop, tdd-workflow, commit, pr, review, systematic-debugging, verification, and more, including the delivery, design and verification skills below: deliver, design-director, motion-director, preflight, retire-audit and verification-integrity-sweep; the navigation and infrastructure skills codemap, kb-nav, kb-graph-walk and infra-engineer; the optional seventeen-skill eng pack (`eng` plus sixteen `eng-*` specialists); and `adopt`, which copies a chosen subset of the kit into another project.
- **Four workflow skills layered on the Operating Standard**: `ponytail` (smallest working code, 20-line default budget), `claude-mem` (a committed `PROJECT_CONTEXT.md` snapshot read at session start and updated at session end), `napkin` (an append-only `mistakes.log` read before code, with three-strike promotion into rules), and `founder-skill` (a three-seat board that scores Product, Market and Moat through a "what would kill this" lens). See [docs/WORKFLOW-SKILLS.md](docs/WORKFLOW-SKILLS.md).
- **Real, executable hooks**: a `PreToolUse` file guard that blocks secret writes, a `PostToolUse` auto-format pass, an inert-by-default `Stop` verification gate that enforces the evidence-backed-completion bar, an opt-in `Stop` checkpoint, and a `SessionStart` notice that surfaces `PROJECT_CONTEXT.md` and `mistakes.log` when a project has them. Wired correctly so they actually fire, and adversarially tested for loop-safety and fail-open behavior. See [docs/HARNESS-VERIFICATION.md](docs/HARNESS-VERIFICATION.md). Three more `PreToolUse` guards (`git-guard`, `dispatch-guard`, `ask-guard`) ship with acceptance tests but are not registered, because each encodes a house policy, and so does an opt-in `Stop` and `SessionStart` reminder (`work-record-and-livedoc-gate`) that notices code landing on a day the work record did not move; see [docs/HOOKS-OPT-IN.md](docs/HOOKS-OPT-IN.md) to opt in.
- **A context/ pack, governance gates, work-record templates, and a review-board prompt** for multi-agent plan validation.
- **Cross-tool `AGENTS.md`** so the same conventions carry to Cursor, Codex, Gemini, and others.

## Install

### Option A: clone-and-copy (any tool, zero install)

```bash
git clone https://github.com/mnzralee/claude-multi-agent-architecture
cp -r claude-multi-agent-architecture/.claude   /your/project/
cp    claude-multi-agent-architecture/CLAUDE.md /your/project/
cp    claude-multi-agent-architecture/AGENTS.md /your/project/
mkdir -p /your/project/docs/workrecords
```

Then open `CLAUDE.md` and `AGENTS.md` and replace the `[CUSTOMIZE]` placeholders (project name, stack, services). Adjust `.claude/settings.json` permissions, and copy `.claude/settings.local.json.example` to `.claude/settings.local.json` for your machine-specific allowances.

### Option B: install as a Claude Code plugin (experimental)

The repo also ships a plugin manifest (`.claude-plugin/plugin.json`) and a single-plugin marketplace (`.claude-plugin/marketplace.json`), which contribute the agents, skills, and hooks without copying files into your project:

```
/plugin marketplace add mnzralee/claude-multi-agent-architecture
/plugin install agent-harness-kit@manazir-claude-kits
```

Note: the plugin declares its component paths via `plugin.json`. Plugin discovery has shifted across Claude Code versions, so if a freshly installed plugin shows no agents on your version, use the scaffold copy in Option A (the proven path). The enforcement rules and `CLAUDE.md` are delivered by the scaffold, not the plugin.

### Adopt only what you need

A project rarely needs all of it. The kit ships a generated catalog of its components (`catalogue.json`, readable as [docs/CATALOGUE.md](docs/CATALOGUE.md)) grouped into packs: `core`, `design`, `motion`, `frontend`, `delivery`, `verification`, `eng`, `backend`, `infra`, `knowledge-base`, `memory-and-learning`, `code-quality` and `workflow-extras`. From inside the new project, run the `/adopt` skill, or drive the script yourself:

```bash
node "$KIT/.claude/skills/adopt/scripts/catalogue.mjs" copy . pack:core pack:design --dry-run
```

It copies a pack's closure (the members plus everything they run, import or dispatch), never overwrites an existing file, and lists every `[CUSTOMIZE]` point, every pointer it left out, and every unmet runtime requirement. The three routes (plugin, clone and copy, subset) are compared in [docs/CUSTOMIZATION.md](docs/CUSTOMIZATION.md#adopt-part-of-the-kit).

## Quick use

```bash
/plan-feature        # Explore -> Plan -> Code -> Commit
/commit              # conventional, file-by-file commit
/review              # quality + security review
/tdd-workflow        # red-green-refactor with an audit trail
# Subagents are invoked automatically by task, or explicitly:
#   "use the architect agent to design the payments module"
```

## How it is built (the philosophy)

Three principles, each backed by published research, separate this kit from a pile of agent files:

1. **Decide before you orchestrate.** Most tasks are workflows, not agents. The `ai-orchestration-decision-gate` rule forces "could a single prompt or fixed workflow do this?" before any fan-out, then picks the smallest of the five effective-agent patterns that fits. (Anthropic, *Building Effective Agents*; Cognition, *Don't Build Multi-Agents*.)
2. **Single writer, many readers.** Parallel subagents read, analyze, and review freely; exactly one agent mutates files or commits at a time. This reconciles "parallel reads win" with "parallel writes corrupt state."
3. **Prove work with artifacts.** "Done" means a commit SHA, verbatim test output, or a passing check, never "looks good." The orchestrator re-runs the acceptance command itself, and a phantom-file guard catches files an agent claims to have written but did not. (`ai-agent-engineering` rule.)

## Repository structure

```
claude-multi-agent-architecture/
  CLAUDE.md                     # project instructions (customize)
  AGENTS.md                     # cross-tool agent config
  README.md
  LICENSE                       # MIT
  CONTRIBUTING.md
  catalogue.json                # generated component catalog (never hand-edited; see docs/CATALOGUE.md)
  .claude-plugin/
    plugin.json                 # plugin manifest
    marketplace.json            # single-plugin marketplace
  .claude/
    settings.json               # safe-by-default permissions + real hooks
    settings.local.json.example # personal/machine overrides (gitignored)
    agents/<name>.md            # 25 subagents, flat files, YAML frontmatter
    skills/<name>/SKILL.md      # 51 skills (several ship scripts and references)
      eng/, eng-*/              #   the optional eng pack: orchestrator plus 16 specialists, see docs/ENG-PACK.md
      adopt/                    #   packs.json and scripts/catalogue.mjs: copy a subset into another project
    rules/<name>.md             # 29 enforcement rules (4 are lean cores, see standards/)
    standards/                  # long-form doctrine behind short rules, read on demand
      OPERATING-STANDARD.md          #   behavioral contract, every model tier
      AI-AGENT-ENGINEERING.md        #   dispatch/verification full doctrine
      ANTI-ENTROPY.md                #   drift-prevention full doctrine
      DEPTH-FIRST-IMPACT-ANALYSIS.md #   cross-layer change-tracing full doctrine
      GIT-SHARED-CHECKOUT.md         #   committing safely when sessions share one working tree
      DATABASE-SAFETY.md             #   hardening lessons behind the four database-safety layers
      CONTEXT-BUDGET.md              #   measuring and holding the context budget
      WORK-RECORDS.md                #   journal write safety and cadence
    bin/claude-standard(.ps1)   # launch wrapper: appends the standard to the system prompt
    hooks/                      # file-guard.py, auto-format.py, verification-gate.py, checkpoint.sh/.ps1, session-context.sh, hooks.json
                                #   plus opt-in git-guard.py, dispatch-guard.py, ask-guard.py, work-record-and-livedoc-gate.py and tests/
    prompts/review-board.md     # multi-agent review board
    plans/plan-template.md      # plan-mode template
    workflows/                  # feature-flow.example.js, deliver-round.js, retire-audit.js, __tests__/
    governance/quality-gates.json
    templates/work-record/      # session documentation templates
    progress/                   # cross-session state
  context/                      # fill-in templates for your project's context
  docs/
    AGENT-GUIDE.md              # when to use which agent
    WORKFLOW-PATTERNS.md        # orchestration patterns, diagrammed
    MODEL-ROUTING.md            # per-agent model tiers and cost rationale
    SECURITY.md                 # permission hygiene + untrusted-content posture
    OPERATING-STANDARD.md       # doctrine vs. capability, and how to apply it
    HARNESS-VERIFICATION.md     # verify agents/hooks/rules actually load before trusting them
    CUSTOMIZATION.md            # how to adapt for your project, and the three ways to adopt it
    CATALOGUE.md                # every pack and component, generated from catalogue.json
    HOOKS-OPT-IN.md             # the four opt-in hooks: policy, snippets, tests
    WORKFLOW-SKILLS.md          # ponytail, claude-mem, napkin, founder-skill
    ENG-PACK.md                 # the optional engineering-lifecycle (eng) pack
    WHICH-TO-USE.md             # each eng skill against its core counterpart
    workrecords/                # your session records land here
```

## Model routing

Per-agent model selection is the biggest cost lever. The kit routes frontier models (`opus`) to design, security, and critique; the balanced model (`sonnet`) to implementation, testing, and review; and the fast model (`haiku`) to search, prompt-writing, and documentation. See [docs/MODEL-ROUTING.md](docs/MODEL-ROUTING.md).

## Operating standard: same doctrine, every model tier

Routing cheaper models to cheaper work saves money, but it surfaces a real gap: model tiers differ in conduct as much as capability. A fast or balanced model is more likely to declare a task done without running the test, or stop mid-task to ask something it could have resolved itself. That gap is not intelligence, it is doctrine, and doctrine is fully portable. The kit ships one behavioral contract (`.claude/standards/OPERATING-STANDARD.md`) applied two ways so it can't be skipped: at launch via `.claude/bin/claude-standard`, and in-session via the always-loaded `.claude/rules/operating-standard.md`. An inert-by-default `Stop` hook (`.claude/hooks/verification-gate.py`) enforces the evidence-backed-completion bar mechanically, adversarially tested for loop-safety and fail-open behavior before it was wired in. See [docs/OPERATING-STANDARD.md](docs/OPERATING-STANDARD.md).

The same lean-core / full-doctrine split is now applied to the kit's other three largest rules (`ai-agent-engineering`, `anti-entropy`, `depth-first-impact-analysis`), each backed by a matching file in `.claude/standards/`. An always-loaded audit measured every universal rule in bytes against `context-budget.md`'s own 30 KB target, found the total 4x over, and cut it by roughly a third with zero content loss, since the full text moved rather than was deleted.

## Orchestration patterns

Swarm, council, watchdog, evaluator-optimizer, and the five Anthropic primitives (prompt-chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer), each with when-to-use and when-not-to-use notes, are diagrammed in [docs/WORKFLOW-PATTERNS.md](docs/WORKFLOW-PATTERNS.md).

## Delivery, design and motion

Three capability sets sit on top of the core kit. Their scripts are cited as `.claude/...` paths from the project root, so they run as written in a scaffold copy (Option A).

**Multi-lane delivery.** `/deliver` runs work that spans several work packages, lanes or releases from intake to closure: a nine-phase spine where each phase exits only on runnable evidence, risk tiers computed from the planned paths, lanes that hand off through contracts to an integration and quality lane (the `integration-lead` agent), rounds driven by the workflow script `.claude/workflows/deliver-round.js`, a timeline ledger with P50 and P80 deadlines, a scored rubric, a closure gate, and a lessons ledger. Each rule is enforced by a Node script in `.claude/skills/deliver/scripts/`, and each script carries a `--self-test`. For a single change, use `/plan-feature` instead. Round mode needs the Workflow tool, and the recurring monitor needs CronCreate. Both are Claude Code harness features, not part of this kit. Without them, dispatch the round's seats by hand: `.claude/skills/deliver/SKILL.md` "Runtime requirements" says how.

**Verification that can fail.** The `verifier` agent re-runs acceptance commands verbatim and classifies every claim CONFIRMED, HOLLOW, RED or COULD-NOT-RUN. `/preflight` runs the project's fast pre-push gates against your own change before you claim it complete, reading the gate list from the hook at run time rather than retyping it. `/verification-integrity-sweep` audits whether green checks are about the property you care about, proving each finding by mutation. `/retire-audit` finds dead files, unused exports and legacy paths in named folders, reuses a committed verdict ledger so unchanged code costs nothing on the next run, and never deletes anything itself; it needs `knip` installed in the scanned repository. The `librarian` agent answers one "where does this live" question with resolved `path#Lnn` pointers, so other agents do not load whole indexes.

**Design and motion direction.** A design session runs its seats in a fixed order: `uiux-designer` writes the UX contract (content, actions, states, accessibility, copy), `design-director` composes the visual spec from it, the owner approves, `frontend-impl` builds, and `design-critic` returns a visual QA verdict against a numbered rubric with per-surface profiles. `/design-director` also has a diagnose mode that measures an existing page before a rethink, and ships `measure-page.mjs`, which renders a page in Chromium, WebKit or Firefox and writes metrics and one screenshot per viewport for the critic to score. `/motion-director` decides what moves and why, specifies scroll scenes as a storyboard, and adds numbered motion review checks that stay advisory until a project adopts them into its rubric. The design scripts need Playwright, which the kit does not ship: run them from a folder whose `node_modules` holds it, or point `NODE_PATH` at one.

## Engineering lifecycle (eng) pack

An optional pack of seventeen skills runs one engineering change through its whole lifecycle with explicit ownership, gates and resumable state: an orchestrator, `/eng`, and sixteen specialists (`eng-scope`, `eng-architect`, `eng-uiux`, `eng-audit`, `eng-develop`, `eng-data`, `eng-dependency`, `eng-test`, `eng-debug`, `eng-devsecops`, `eng-telemetry`, `eng-feedback`, `eng-verify`, `eng-review`, `eng-document` and `eng-sync`). The orchestrator makes no engineering decision itself: it triages the request, rates a risk tier (T0 to T3), builds the smallest dependency graph of specialists, checks each gate on its proving artifact, and keeps a workflow record so a later session resumes without redoing finished work. The pack sits alongside the core skills and `deliver`, not above them: use `/plan-feature` for a single change, `/eng` when one change needs several specialists with gates and resumable state, and `/deliver` for a multi-lane program of many work packages, which keeps its own tiers and never composes eng. The pack cites the kit's skills, agents and rules, and nothing else in the kit depends on it, so leaving it out costs nothing. To copy it, copy `eng` and every `eng-*` folder together, because each specialist reads `../eng/references/`; a project skill of the same name overrides the pack's. See [docs/ENG-PACK.md](docs/ENG-PACK.md), and [docs/WHICH-TO-USE.md](docs/WHICH-TO-USE.md) for each eng skill against its core counterpart.

## Navigation and infrastructure skills

Four optional skills work with or without the eng pack. `/codemap` queries a project's living code map before exploring code, and falls back to Grep and Glob when no map is installed. `/kb-nav` and `/kb-graph-walk` find prior decisions, specs and incidents in a project's own knowledge base through targeted catalog and graph queries, never whole-file reads. None of the three ships its generator or query tooling: each states the interface contract a tool must meet, with `[CUSTOMIZE]` placeholders for yours. `/infra-engineer` covers the layer under the services (hosts, operating systems, small Kubernetes clusters and production bring-up), measures before it trusts a document, and leaves every live production change to the owner.

## Conforms to the current Claude Code spec

Subagents are flat `.claude/agents/<name>.md` files with YAML frontmatter (`name`, `description`, `tools`, `model`). Skills are `.claude/skills/<name>/SKILL.md`. Hooks are real `settings.json` event arrays (`PreToolUse`, `PostToolUse`, `Stop`) that read their event from stdin. Reasoning depth uses `/effort`, not deprecated trigger words. The kit ships as a clone-and-copy scaffold (the proven path), plus an experimental plugin manifest.

## Documentation

- [docs/CUSTOMIZATION.md](docs/CUSTOMIZATION.md) - adapt the kit to your project
- [docs/CATALOGUE.md](docs/CATALOGUE.md) - every pack and component, with purpose, dependencies, runtime needs and placeholder counts (generated)
- [docs/AGENT-GUIDE.md](docs/AGENT-GUIDE.md) - when to use which agent
- [docs/WORKFLOW-PATTERNS.md](docs/WORKFLOW-PATTERNS.md) - orchestration patterns
- [docs/MODEL-ROUTING.md](docs/MODEL-ROUTING.md) - model tiers and cost
- [docs/OPERATING-STANDARD.md](docs/OPERATING-STANDARD.md) - doctrine vs. capability, and the portable behavioral contract
- [docs/WORKFLOW-SKILLS.md](docs/WORKFLOW-SKILLS.md) - ponytail, claude-mem, napkin and founder-skill: what each fixes, how they compose, test prompts
- [docs/HARNESS-VERIFICATION.md](docs/HARNESS-VERIFICATION.md) - verify your agents, hooks, and rules actually load
- [docs/HOOKS-OPT-IN.md](docs/HOOKS-OPT-IN.md) - the four opt-in hooks (the git, dispatch and ask guards, and the work-record reminder): what each enforces, how to register it, how to test it
- [docs/ENG-PACK.md](docs/ENG-PACK.md) - the optional engineering-lifecycle (eng) pack: what it is, how to install and run it
- [docs/WHICH-TO-USE.md](docs/WHICH-TO-USE.md) - which to use when: each eng skill against its core skill and agent counterparts
- [docs/SECURITY.md](docs/SECURITY.md) - security posture

## License

MIT. See [LICENSE](LICENSE). Use and adapt freely.

## Attribution

Created by Manazir Ali. Architecture grounded in Anthropic's published guidance on effective agents, context engineering, and Claude Code best practices, plus the counterpoint from Cognition on single-threaded robustness. Distilled from real production multi-agent use.

The engineering lifecycle (eng) pack, the code map, the infrastructure engineer and the knowledge-base navigation skills were contributed by a fellow engineer on the source project, and are published here, generalized, with their agreement.
