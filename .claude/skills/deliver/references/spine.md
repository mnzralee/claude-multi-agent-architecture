# The spine: nine phases, barriers, change control and tiers

Read this at intake and whenever a phase is about to exit. Commands use `L=.claude/skills/deliver/scripts/ledger.mjs` and `STATE=${DELIVER_STATE_ROOT:-$HOME/deliver-build}/<programme-id>`. A phase exits only on its evidence; a statement is not evidence.

## 1. The nine phases

| Phase | Entry | Exit | Owner | Evidence (each command quoted with its EXIT) | Template skill |
|---|---|---|---|---|---|
| 1 Discovery and scope | Intake with a proposed tier; `references/lessons.md` read; session-start budget met (`references/dispatch.md` section 2) | Requirements with AC ids in `$STATE/REQUIREMENTS.json`; every WP names an AC id and every AC id has a WP; a brownfield disk audit; a trace file for every cross-layer or data-layer WP (section 5); tier stated with its reason and not below the computed minimum | program lead with researcher seats | `node $L scope $STATE; echo "EXIT=$?"` and `node $L tier $STATE; echo "EXIT=$?"` | plan-feature (Explore), module-planning |
| 2 Architecture and design | Phase 1 exit | ADRs for material decisions; every cross-layer contract registered (`references/integration-lane.md` section 1); data model decided; threat model for auth, money and data paths; a UI build contract, owner-approved, for every new or changed screen; every new runtime dependency approved by the owner | architect, security, uiux-designer, data lane | `node $L contracts $STATE/CONTRACTS.json; echo "EXIT=$?"`; `ls -la $STATE/design/THREAT-MODEL.md`; `grep -c -E '^> ".+"' $STATE/APPROVALS.md; echo "EXIT=$?"` for each UI contract and dependency approval | api-design, frontend-design-system, plan-feature |
| 3 Plan, estimate and SERB | Phase 2 exit | Lane plan with disjoint file sets; P50 and P80 per WP (p80_end is the deadline); SERB verdict GO with BLOCKING and CRITICAL folded in; fan-out budget read; the owner's approval of the plan SHA quoted in APPROVALS.md | program lead; supervisor per lane; the board (`references/serb.md`) | `node $L check $STATE/TIMELINE.json; echo "EXIT=$?"`; `node $L lanes $STATE/PLAN.json --contracts $STATE/CONTRACTS.json; echo "EXIT=$?"`; `grep -n -E '^VERDICT: GO$' $STATE/serb/SYNTHESIS.md; echo "EXIT=$?"`; `node $L config $STATE; echo "EXIT=$?"` (fails when PROGRAMME.json `plan_sha` has no approval entry) | plan-feature (Plan), review-board, ralph-loop, multi-agent-orchestration |
| 4 Build, TDD red first in parallel lanes | Approved plan; the fan-out budget and, when configured, the host-capacity check pass, and a lease is taken (`references/dispatch.md`, "Fan-out budget"); every brief passes `brief.mjs check` | Per WP: the failing run recorded, the test commit, then the change commit that turns it green, then a revert proof in a worktree; one logical change per commit by pathspec under the commit lock; banned-pattern scan clean | the layer lane that owns the files | `git -C <repo> log --format='%h %s' <base>..HEAD; echo "EXIT=$?"` (a `test(scope)` commit before each `feat(scope)` or `fix(scope)` commit, `.claude/rules/tdd-discipline.md`, "The two-commit rule for agent work"); `node .claude/skills/deliver/scripts/standards.mjs scan --base <sha> <changed files>; echo "EXIT=$?"` | tdd-workflow, backend, frontend-design-system |
| 5 Review, adversarial, per round | Every seat of the round returned DONE | Verifier per_item all CONFIRMED, or each other verdict tracked; reviewer blocking_or_critical 0; every evidence request answered; rubric 10 of 10 or each shortfall filed | integration and quality lane | `node $L round $STATE/rounds/<round> --findings $STATE/FINDINGS.jsonl --round <label>; echo "EXIT=$?"`; `node .claude/skills/deliver/scripts/standards.mjs rubric --base <sha> --logs $STATE/logs/<round> --sha <head> <changed files>; echo "EXIT=$?"` | review, verification-before-completion |
| 6 Integrate and test | Every WP of the stage gate through phase 5; every touched contract at PRODUCER-GREEN or later | Every contract ACCEPTED; the full trophy green at one recorded SHA per repo; integration-lead acceptance recorded | integration-lead | the trophy commands of `references/integration-lane.md` section 2, each through `node $L run`; `node $L contracts $STATE/CONTRACTS.json --accepted; echo "EXIT=$?"` | verification, interactive-live-testing, preflight |
| 7 Release | Phase 6 accepted; release approval for the class (section 4) | Local pre-push gate green; push proven on the remote; artifact rolled; deployed artifact equals the release SHA; release record committed; rollback floor present with a control that reads absent | infra and devops; production steps in the main session | `git -C <repo> branch -r --contains <sha>; echo "EXIT=$?"`; the deployed artifact read back (`[CUSTOMIZE: for example kubectl get deploy <svc> -o jsonpath='{..image}']`); the rollback floor inspected and the control `[CUSTOMIZE: inspect <made-up-ref>]` (must be nonzero, lesson L-001); `grep -n -E '^\*\*Commit:\*\* .[0-9a-f]{40}' [CUSTOMIZE: releases]/<release>/RELEASE.md; echo "EXIT=$?"` (lesson L-004) | preflight, commit, pr |
| 8 Operate and observe | Release rolled | Telemetry for every new path; the SLO and alert of the change exist; zero restarts and no new error class over the soak window; a flag or kill switch where the change needs one | infra and devops with integration and quality | restarts: `[CUSTOMIZE: restart count of the service]`; new error classes: a query of `[CUSTOMIZE: log store]` over the soak window, compared with the window before the roll; alert present: a Grep for the alert name in `[CUSTOMIZE: alert rules folder]` and `[CUSTOMIZE: your alert-firability check]` | verification |
| 9 Close and learn | Every gate of the programme passed | The closure gate passes in full (`references/integration-lane.md` section 3) | program lead with integration-lead | `node $L close $STATE; echo "EXIT=$?"` | work-recording, napkin, claude-mem |

## 2. One lifecycle, mapped to the one that exists

The spine does not replace the Explore, Plan, Code, Commit workflow of the plan-feature skill or the methodology in `docs/AGENT-GUIDE.md`. It groups them into programme phases with exits:

| Deliver phase | plan-feature step it contains |
|---|---|
| 1 Discovery and scope | Explore |
| 2 Architecture and design | Plan (design part) |
| 3 Plan, estimate and SERB | Plan (the plan, SERB through review-board, approval) |
| 4 Build | Code (red first) and Commit |
| 5 Review | Code (review part) |
| 6 Integrate and test | Code (full verification) |
| 7 Release | Commit, then the release steps |
| 8 Operate and observe | the post-roll checks |
| 9 Close and learn | the record and the lessons |

## 3. Pipelines and barriers

| Phase | Pipelined or barrier | Reason |
|---|---|---|
| 1 | Barrier for the first plan, then per change request | The estimate needs the scope register |
| 2 | Barrier per contract | A consumer never builds on an unfrozen contract |
| 3 | Barrier | No build before an approved plan with SERB GO |
| 4 | Pipelined across WPs and lanes on disjoint files | Always-serialize files (manifests, lockfiles, schema, barrels, `CLAUDE*.md`, `.claude/rules/*.md`) never in two parallel lanes; one schema train at a time |
| 5 | Pipelined per round | One lane reviews while another fixes |
| 6 | Barrier per stage gate | The trophy at mixed SHAs proves nothing (`.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md`: the gate judged a different object than the one shipped) |
| 7 | Serialized per repo | A release of a single-replica service is an outage; adjacent artifacts must agree on storage layouts |
| 8 | A soak is a barrier for its dependants | A WP that depends on a soak starts after it ends |
| 9 | Barrier | Closure judges the whole programme |

## 4. Risk tiers

A change is rated the higher of the project baseline and its own factors; the one exception is a docs-only change. `[CUSTOMIZE: your baseline: a project that serves real users, real data, external systems or money sets every code change to F or above.]`

| Deliver tier | Applies when | SERB |
|---|---|---|
| S small fix | One lane, one or two files, no contract change, no production state, no money path | No plan mode. If a plan is written and approved, the full board runs |
| F feature | Real users or data; under 3 services and 500 LOC; no infrastructure change | Full nine seats; only the Wave 1 skips that the review-board skill names |
| P programme | Several WPs or lanes, 3+ services or 500+ LOC | Full nine seats |
| I production or infrastructure | Live workloads, migrations, manifests, images, ingress | Full nine seats |
| M money path | Money movement or irreversible effects | Full nine seats |

A lighter board for S or F needs a dated, written owner decision that says so. Where two written project rules disagree on when SERB is mandatory, the stricter text governs until the owner settles it, and the conflict goes to the owner-decision list at `[CUSTOMIZE: path to the owner-decision list]`.

The tier is computed, not only stated: `node $L tier $STATE; echo "EXIT=$?"` derives the minimum from PLAN.json paths and exits 1 when PROGRAMME.json states a lower tier. It runs at phase 1 exit and after every change request. The paths that set a tier come from PROGRAMME.json `tier_paths` (`scripts/lib/programme.mjs`, the one source):

```json
"tier_paths": {
  "money": ["[CUSTOMIZE: globs of money, auth and irreversible paths]"],
  "infra": ["[CUSTOMIZE: globs added to the built-in schema, migration, image and manifest globs]"],
  "services": "[CUSTOMIZE: one glob with one * for the service name, default apps/*/**]"
}
```

A path under `money` makes M; schema, migrations, a Dockerfile or a manifest folder, or a path under `infra`, makes I; two or more lanes or three services make P.

| Ceremony | S | F | P | I | M |
|---|---|---|---|---|---|
| Nine phases | yes; phases 1 to 3 may share one plan note, each exit still runs | yes | yes | yes | yes |
| prompt-writer before every dispatch (`brief.mjs check`) | yes | yes | yes | yes | yes |
| TDD red first, two commits, revert proof | yes | yes | yes | yes | yes, plus `[CUSTOMIZE: your mutation-testing command]` on changed money paths |
| Verifier per round | yes | yes | yes | yes | yes |
| Adversarial review | reviewer | reviewer | reviewer, plus security on auth and data paths | reviewer plus infra review | reviewer plus security, at a second level (a different model or tooling) |
| Dependency gate, when a manifest, lockfile or base image changes | yes | yes | yes | yes | yes, HIGH also blocks |
| Testing trophy, all four levels (`references/integration-lane.md` section 2) | breadth selected by a Grep for the changed modules' importers | selected breadth | full at the release SHA | full | full |
| Integration lane acceptance | the contracts touched | yes | yes | yes | yes |
| Timeline ledger | one item | yes | yes, P50 and P80 | yes | yes |
| Release approval | non-production: none; production: owner | same | same | owner, with a blast-radius brief | owner, with a blast-radius brief |
| Closure gate | every item; item 4 (live verification) only when a release happened | all | all | all | all |

PROGRAMME.json lists its gates; `node $L config $STATE` fails when the list is not a superset of the tier's set (the sets are `REQUIRED_GATES` in `scripts/lib/programme.mjs`, the one source). An end-to-end level marked not applicable needs a Grep of the routes and callers proving no user journey reaches the change, reviewed by integration-lead as a finding.

## 5. Trace files

Every WP whose `layers` has two or more entries, or includes `data`, needs `$STATE/trace/<id>.md` with the L1 to L11 table of `.claude/standards/DEPTH-FIRST-IMPACT-ANALYSIS.md` ("The Depth"): one row per layer, `| L<n> | <layer> | <file:line or N/A: reason> |`, and that standard's Decision Gate copied as nine `- [x]` lines, each with its evidence. `ledger.mjs scope` fails on a missing row, a row with neither file:line nor "N/A: reason", or any unticked box. A phase 1 brief names the standard by path, because a planning session may not have loaded it.

## 6. Change control mid-flight

The deliver skill adds the record, the approver and the re-forecast to the change control of plan-feature.

- Record: `$STATE/CHANGES.md`, append-only with `cat >>`: CR id, UTC date, requester, AC and WP ids added, removed or changed, reason, the impact (a Grep for the changed symbols' callers and importers), the tier after the change, approver, the approval quoted.
- Approver: the owner for requirements, the GA definition, a tier or a deadline that moves a stage gate; the program lead for re-sequencing inside approved scope; `[CUSTOMIZE: the operations owner]` for infrastructure work. A broad instruction is not approval of a list (lesson L-006): set out the list, get the confirmation on the list, and append it to `$STATE/APPROVALS.md` as an entry with `- subject:` and the quoted line.
- Re-forecast: `node $L forecast $STATE --reason <CR-id>; echo "EXIT=$?"`, then `node $L tier $STATE`.
- What a change request cannot remove: the tier's gates, the four testing levels (`references/integration-lane.md` section 2, over testing-pyramid.md's skip cases), red first with revert proof, the verifier, the adversarial review, integration acceptance, the closure gate. `ledger.mjs config` refuses a gate list below the tier. A slip is absorbed by more lanes (non-external work only), an owner-approved scope change, or a later date.

## 7. Owner approvals file

`$STATE/APPROVALS.md` is append-only (`cat >>`). Each entry:

```
### A-<nnn> <UTC timestamp>
- subject: plan <plan SHA> | ui-contract <id> <version> | dependency <id> | scope <CR id> | release <id>
- items: <the numbered list that was put to the owner, or its file:line>
> "<the owner's words, verbatim>"
```

`ledger.mjs config` fails when PROGRAMME.json `plan_sha` has no entry with a quoted line. A UI contract stays DRAFT, and its frontend WP may not start, until an entry names it: a WP carries `ui_contract: "<id> <version>"`, and `node $L check $STATE/TIMELINE.json --approvals $STATE/APPROVALS.md; echo "EXIT=$?"` exits 1 for any such WP that is ACTIVE, DONE or has an actual_start while no `- subject: ui-contract <id> <version>` entry with a quoted line exists. Run it at every round boundary.
