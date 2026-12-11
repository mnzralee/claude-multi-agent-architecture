---
name: deliver
description: "Runs a multi-lane programme from intake to closure: nine-phase spine, SERB, lanes with contract handoff, rounds, deadlines and the closure gate. Use when work spans several work packages, lanes or releases. Not for a single change: use plan-feature."
argument-hint: "[intake|plan|round|release|status|close|maintain] <request or programme-id>"
---

# deliver

The programme layer for multi-lane delivery. It composes what the template already has (plan-feature for one change, review-board for SERB, multi-agent-orchestration for dispatch, ralph-loop for long arcs, verification-before-completion and preflight for gates, the Workflow tool for rounds) and adds only what was missing: a nine-phase spine with runnable exits, risk tiers, lanes with contract handoff to an integration and quality lane, a timeline ledger with P50 and P80 deadlines, a scored rubric, a closure gate and a lessons ledger. Every rule here is enforced by a script in `scripts/`. Input: $ARGUMENTS

## When to use it, and when not

- Use it when work spans several work packages, lanes, repos or releases, needs SERB, or carries a deadline the owner tracks.
- A small fix routed here runs as tier S: the same gates, selected breadth, a one-item ledger.
- Not for a question, a read-only audit, or a one-skill job (use that skill, or plan-feature for one change).
- Only the main session runs this skill: it alone starts subagents and talks to the owner.

## Modes

| Mode | What it does | First command |
|---|---|---|
| intake | phase 1: scope, AC ids, disk audit, trace files, tier | `node .claude/skills/deliver/scripts/ledger.mjs init $STATE` then `ledger.mjs scope $STATE` and `ledger.mjs tier $STATE` |
| plan | phases 2 and 3: contracts, design, estimate, lanes, SERB, approval | `ledger.mjs contracts`, `ledger.mjs lanes`, `ledger.mjs config $STATE` |
| round | phases 4 and 5: the round of `references/round.md` section 1 | `premise-check.mjs <task text>`, then the canonical round script `.claude/workflows/deliver-round.js` (`references/round.md` section 4); after each run `ledger.mjs findings-append`, after the last `ledger.mjs round` |
| release | phases 6 and 7: trophy at one SHA, contracts accepted, roll, verify by content | `ledger.mjs contracts $STATE/CONTRACTS.json --accepted` |
| status | slip, re-forecast and the owner report | `ledger.mjs slip`, `ledger.mjs report $STATE --by session` |
| close | phase 9: the closure gate | `ledger.mjs close $STATE` |
| maintain | the agent and skill sweep | `agents.mjs stale`, `agents.mjs template`, `agents.mjs budget` |

`$STATE` is `${DELIVER_STATE_ROOT:-$HOME/deliver-build}/<programme-id>` (durable disk; never only a scratch folder). Every command is run with `; echo "EXIT=$?"` on its own line, or through `ledger.mjs run` when its log is evidence.

## Runtime requirements

- **Node.js** runs every script under `scripts/` (no npm packages; built-ins only). Check with `node --version`.
- **The Workflow tool** runs round mode: `.claude/workflows/deliver-round.js` exports `meta` and calls `agent()`, `phase()` and `parallel()`. It is a Claude Code harness feature, not part of this kit. To check, ask the session whether a tool named `Workflow` is available. Without it, dispatch the round's seats by hand with the Agent tool, in the seat order of `references/round.md` section 1, using the prompt strings in the script as briefs; the ledger gates (`ledger.mjs round`) work the same either way.
- **CronCreate** creates the recurring monitor (step 5 below), also a harness feature. Without it, run `node scripts/stall-watch.mjs` by hand at each checkpoint.

## Start of every run

1. Read `references/lessons.md`, and state which entries the work checks.
2. Read `$STATE/STATUS.md` and today's work record; read the progress file (its shape is `.claude/progress/current-task.json.example`) by key, never whole.
3. Keep the session-start budget (`references/dispatch.md` section 2): at most 20 tool calls and 100,000 bytes before the first dispatch on a cold start.
4. Read the fan-out budget (`references/dispatch.md`, "Fan-out budget"), run the host-capacity check when one is configured, and take a lease before any fan-out.
5. Create the recurring monitor (CronCreate, `references/timeline.md` section 4) if this session has none.

## The spine at a glance

Full table with entry, exit, owner and evidence: `references/spine.md` section 1. A phase exits only on its evidence.

| Phase | Exit evidence |
|---|---|
| 1 Discovery and scope | `ledger.mjs scope $STATE` and `ledger.mjs tier $STATE` exit 0 |
| 2 Architecture and design | `ledger.mjs contracts $STATE/CONTRACTS.json` exits 0; threat model file; UI contracts and new dependencies approved in APPROVALS.md |
| 3 Plan, estimate and SERB | `ledger.mjs check`, `ledger.mjs lanes --contracts`, `VERDICT: GO` in the synthesis, `ledger.mjs config $STATE` (plan SHA approved) |
| 4 Build | the red run recorded, the test commit, then the change commit; revert proof in a worktree; `standards.mjs scan --base` clean |
| 5 Review | `ledger.mjs round <dir> --findings <file> --round <label>` exits 0; rubric 10 of 10 or each shortfall filed |
| 6 Integrate and test | every contract ACCEPTED; the trophy green at one SHA per repo |
| 7 Release | push proven by `git branch -r --contains`; deployed artifact equals the release; rollback floor present with an absent control |
| 8 Operate and observe | restarts zero; no new error class in `[CUSTOMIZE: log store]` over the soak; alert present and firable |
| 9 Close and learn | `ledger.mjs close $STATE` exits 0 |

## Tiers at a glance

S small fix, F feature, P programme, I production or infrastructure, M money path. Every tier that writes a plan runs the full nine-seat SERB of the review-board skill; only the Wave 1 skips that skill names apply. `ledger.mjs tier` computes the minimum tier from the planned paths (`tier_paths` in PROGRAMME.json, `references/spine.md` section 4) and refuses a lower stated tier. `ledger.mjs config` refuses a gate list below the tier's set. Detail: `references/spine.md` section 4.

## The department

Each layer has a named lane, a lead and its seats: architecture (architect), security (security), UI and UX (uiux-designer), frontend, backend, data, CQRS, infra and devops (supervisor plans each; the lane's agent builds), testing (tester, e2e-tester), integration and quality (integration-lead), docs and records (main session, work-recorder), plus `[CUSTOMIZE: your domain lanes]`. Lane table, roster decisions and capability maps: `references/department.md`.

## Contracts and the integration lane

1. Every cross-layer interface is a contract in `$STATE/CONTRACTS.json` with producer and consumer test commands and path globs.
2. Contracts are frozen before consumers build; integration-lead is the integrator and register keeper.
3. Only `ledger.mjs contracts-set` changes a status, one step at a time, with the log of the exact registered command.
4. A WP that touches a contract is not DONE until the contract is ACCEPTED (`ledger.mjs check --contracts`), and both test commands sit in every lane that produces or consumes it (`ledger.mjs lanes --contracts`).
5. integration-lead accepts or refuses each layer's handoff and runs the full trophy at the release SHA.

Detail, the trophy table and the closure gate: `references/integration-lane.md`.

## The round

The round of `references/round.md` section 1, run by `.claude/workflows/deliver-round.js` (its prompt-writer runs inside it; the older `brief.mjs config` generator remains in `references/round.md` section 3). Before the prompt-writer, `node .claude/skills/deliver/scripts/premise-check.mjs` checks the task text. After each run, stopped or not, `ledger.mjs findings-append` files its findings; after the last run `ledger.mjs round` judges the result. Then evidence requests answered by one verifier; then the main session's sampled re-run (`.claude/rules/operating-standard.md` item 2); then release; then record. The script's own test is `node .claude/workflows/__tests__/deliver-round.test.mjs` (it has no `--self-test`). Steps, args, result shapes, the stopping rule and the commit lock: `references/round.md`.

## Hard rules

Each line cites its source; none is waived by this skill.

1. No quality gate is traded for speed or a deadline: a slip moves a date, scope (through change control) or the lane count for non-external work, never a gate (`references/spine.md` section 6).
2. prompt-writer first, enforced: every brief comes from `brief.mjs build` and passes `brief.mjs check` (lesson L-007), except deliver-round.js rounds, whose brief set the script takes from the prompt-writer inside the workflow; that gap is the orchestrator's (`references/round.md` section 4).
3. TDD red first with a failing assertion, then two commits per change: the test alone, then the production change that turns it green (`.claude/rules/tdd-discipline.md`, "The two-commit rule for agent work"); then a revert proof in a detached worktree (`references/integration-lane.md` section 2).
4. All four testing levels, and the render matrix for every user-facing change: Chromium and WebKit; a WebKit run that cannot start is COULD-NOT-RUN, never a pass (`references/integration-lane.md` section 2, the four-level trophy, which overrides the skip cases of `.claude/rules/testing-pyramid.md`, background only; `references/test-patterns.md`, "Render matrix").
5. Never a live database in a test; never export a live database URL into a test shell; destructive test paths call `assertEphemeralTestDatabase()` (`.claude/rules/database-safety.md`).
6. Commits: one logical change by pathspec, each passing alone (`.claude/rules/git-workflow.md`), under the commit lock; no amend; seats never push (`references/round.md` section 2).
7. Every done, fixed or passing claim carries an artifact; the main session re-runs the acceptance commands itself when no verifier seat ran, or one sampled command when the verifier seat re-ran the full set (`.claude/rules/operating-standard.md` item 2).
8. Ask of every green what would have made it red, and whether it was seen red (`.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md`).
9. No silent fallback, no swallowed catch, no forbidden top type in any code or script (`.claude/rules/production-grade-code.md`; `standards.mjs scan`).
10. Every finding is fixed or tracked with an owner; BLOCKING and CRITICAL are fixed before the phase exits (`ledger.mjs findings`).
11. Approvals are quoted: a broad instruction is not approval of a list (lesson L-006; `$STATE/APPROVALS.md`).
12. External items keep their durations; more lanes do not shorten owner, operations or external work (`references/timeline.md` section 2).
13. Rounds run in parallel only within the fan-out budget: each in a different area with no shared working tree or file, each holding its own lease, every agent with its model named; the host-capacity check, when configured, is read alone before each launch, and `session-cost.mjs project` must show the rounds in flight can finish (`references/dispatch.md`, "Fan-out budget").
14. Work records: append-only, in the author's own folder, by the work-recorder or the orchestrator, never a build seat (`.claude/rules/work-records.md`).
15. Never edit `CLAUDE*.md` or `.claude/rules/*.md` from a seat; such edits go to the orchestrator, serialized.

## State root and files

`$STATE/` holds: PROGRAMME.json (tier, gates, plan_sha, optional tier_paths), REQUIREMENTS.json, PLAN.json (lanes, files, parallel groups, acceptance), TIMELINE.json, CONTRACTS.json, FINDINGS.jsonl (appended by `ledger.mjs findings-append`), CHANGES.md and APPROVALS.md (append-only, `cat >>`), BUDGET.jsonl (one row per round and lane, written only by `session-cost.mjs budget`), STATUS.md, CANDIDATE.json, RELEASE.json, and the folders briefs, workflows, rounds, logs, serb, trace, design, closure, worktrees. `ledger.mjs init` creates them and never overwrites. At closure the closed ledger, findings and contracts are committed under `[CUSTOMIZE: docs/programs]/<programme-id>/`, so the evidence lives in a SHA.

## Scripts

Plain node, no dependencies. Exit 0 pass, 1 defect with each defect on stderr, 2 usage or unreadable input. Each has `--self-test`, which plants every defect it detects and must report each one red; the self-tests build their fixture repositories under `DELIVER_TEST_TMP` (an absolute path; default `tmp/deliver-selftest` in the repository).

| Script | Subcommands | Purpose |
|---|---|---|
| `scripts/ledger.mjs` | init, check, scope, contracts, contracts-set, lanes, config, tier, round, findings, findings-append, slip, forecast, report, lessons, ruling, deps, close, run | programme state, the spine's exits and the closure gate |
| `scripts/standards.mjs` | scan, layering, boundaries, observability, rubric, boyscout, control | the enforced standards and the rubric score |
| `scripts/agents.mjs` | template, budget (`--write-baseline`), stale, paths | agent-file template, byte budget, staleness sweep, cited paths |
| `scripts/brief.mjs` | build, check, check-set, config, check-workflow | briefs bound to prompt-writer returns; round workflow generation |
| `scripts/session-cost.mjs` | (one transcript), budget, project | session-start cost before the first dispatch; the round's BUDGET.jsonl row; the day's projected spend |
| `scripts/premise-check.mjs` | (task text or FINDINGS.jsonl) | every cited path, line range and anchor exists, before the prompt-writer runs |
| `scripts/stall-watch.mjs` | --run | the stall watchdog for a running workflow, run from a background shell |

Project-specific inputs live beside the scripts: `stale-patterns.json` (retired names, line rules and the folders a cited path may start with, read by `agents.mjs stale` and `paths`), `stale-baseline.json` (shrink-only) and `agents-baseline.json` (regenerate with `agents.mjs budget --write-baseline` after adding agents).

## Router

| Need | Read |
|---|---|
| Phases, tiers, change control, approvals, trace files | `references/spine.md` |
| Lanes, roster, capability maps, lane leads | `references/department.md` |
| SERB seats, the critic, the attack list, severity | `references/serb.md` |
| Writing or editing an agent file; the maintenance sweep | `references/agent-template.md` |
| Contracts, the testing trophy, the closure gate | `references/integration-lane.md` |
| The rubric | `references/rubric.md` |
| Models, briefs, tokens, harness loop, fan-out budget | `references/dispatch.md` |
| The round workflow, the stopping rule and the commit lock | `references/round.md` |
| The round contract template | `templates/round-contract.md` |
| Lessons and their detectors | `references/lessons.md` |
| The ledger, slip, forecast, monitoring, owner report | `references/timeline.md` |
| Frontend test patterns and the render matrix | `references/test-patterns.md` |
| Routing evals for this description | `references/evals.md` |

## Related

Skills: plan-feature, review-board, multi-agent-orchestration, ralph-loop, verification-before-completion, preflight, tdd-workflow, interactive-live-testing, verification-integrity-sweep, frontend-design-system, work-recording, commit. Rules: depth-first-impact-analysis.md, deterministic-review.md, testing-pyramid.md, tdd-discipline.md, live-testing-rigor.md, database-safety.md, git-workflow.md, operating-standard.md. Agents: integration-lead, uiux-designer, design-director, design-critic, supervisor, prompt-writer, verifier, reviewer, and the lane agents in `references/department.md`.
