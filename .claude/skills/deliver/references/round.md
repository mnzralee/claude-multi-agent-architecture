# The round: contract, critique, brief, build, verify, review, closing, release, record

The canonical script is `.claude/workflows/deliver-round.js` (section 4); section 3 keeps the older generator. A round is up to two workflows, then main-session steps: mode `contract` (phases Contract and Critique), and mode `build` or `continue` (phases Brief, Build, Verify, Review and Closing).

## 1. The round

Seat order: contract, critique, brief, build, verify, review, closing, release

0. Contract. Before any build seat, the uiux-designer (a change to a user-facing screen) or the integration-lead (any
   other change: a gate, a script, a harness or a service) writes a one-page contract from templates/round-contract.md:
   every state, sort order, focus and label rule, copy, the data shape pasted from the route and model source with its
   file:line, the touched tests found by a Grep for the changed modules, each builder's lane (id, agent type, exact file
   list; a shared translation file in one lane only), the render matrix pointer (references/test-patterns.md, "Render
   matrix"), and every open question with a recommended default. A design question on a user-facing screen is answered
   here or by the owner; never by the orchestrator mid-build. The seat writes it with noclobber into $STATE/design/ or
   the arc's plan folder.
1. Critique. The critic (reviewer, opus) attacks the contract, not a diff: premise, duplication, hollow checks, data
   shape, copy, scope, derive. BLOCKING and CRITICAL go back to the contract seat; the run returns.
   Owner-class decisions. The owner sees the contract once (one list or wireframe). Each open question carries its
   class in the template's Who decides column. A question is owner-class when it is one of these kinds:
   - a money destination (where funds go, or who is charged);
   - a control (a security, permission or safety control turned on, off or weakened);
   - a credential (creating, rotating or exposing a key, token or password);
   - a production action (anything that changes a live environment or live data);
   - a contradiction with a written project rule or a recorded owner decision;
   - a UI choice (a visible choice on a user-facing screen), put to the owner as choices with ASCII previews.
   Every other question is default-class. A contract that builds or changes a user-facing screen is owner-class in
   itself, whatever its open questions: the owner sees its wireframes (ASCII, offered with previews in the question
   tool) before any build.
   The go line. Only the owner's quoted answer is a go for an owner-class question or contract: a line
   go: owner <utc> "<quoted answer>" quotes the owner's words verbatim, and before the launch the orchestrator compares
   them with the owner's message. The orchestrator writes go: defaults stand <utc> only when neither the contract nor
   any open question is owner-class and the contract window has passed. While an owner-class question is open on a
   contract that is not owner-class in itself, it writes go: defaults stand <utc> lanes=<ids> held=<question numbers>
   naming the lanes no open owner-class question touches: those lanes build, and the commits that depend on the open
   question wait for a later build run under go: owner <utc> "<quoted answer>" lanes=<ids>.
   The reviewed-by line. The orchestrator appends reviewed-by: critic <label> <utc> blocking_or_critical=0 and the go
   line with cat >>, and before every build launch checks them itself: grep -c '^reviewed-by: ' <contract> and
   grep -c '^go: ' <contract> each print 1 or more, and the launch's lanes are the lanes its go lines name. The
   dispatch guard's contract rule, where installed (.claude/hooks/dispatch-guard.py), refuses a launch without the two
   lines.
2. Brief. The prompt-writer (its frontmatter tier) runs inside the script as pw:<label>, reads the contract, and returns
   the brief set; brief.mjs check-set binds it. premise-check.mjs runs on the contract text before the launch.
3. Build. Builders run in parallel, one per lane, when the lanes are disjoint (ledger.mjs lanes on the PLAN.json the
   orchestrator derives from the contract, and the script's own lexical check); in order only with sequential. A
   builder builds to the contract; a question it does not answer is PAUSE, never a choice. Each builder writes its test
   first, records the red run, commits the test alone as test(scope), then commits the production change that turns
   it green as feat(scope) or fix(scope) (.claude/rules/tdd-discipline.md, "The two-commit rule for agent work"),
   proves its own tests with one revert, and commits one logical change at a time by pathspec under the commit lock
   (section 2). At the end it runs its ONE gate once, under the gate lock (section 2): [CUSTOMIZE: the one gate command
   over the touched range, for example a preflight run on --range <base>..HEAD], and returns every EXIT line verbatim
   with its self-checked return file.
4. Verify. One verifier (sonnet): the one gate once on the merged range; the render matrix once when the round changes
   a user-facing screen (references/test-patterns.md, "Render matrix"); two or three sampled revert proofs in the
   detached worktree; every EXIT line verbatim; per item CONFIRMED, HOLLOW, RED or COULD-NOT-RUN.
5. Review, scoped. Security (opus when the round is sensitive: its files touch login, keys, money, permissions or
   personal data; sonnet otherwise) and the critic (sonnet) in parallel, over this round's commits followed into what
   they reach: callers and consumers (queues, workers, frontends), the data model, configuration and security
   boundaries. A finding is one of the five classes of the stopping rule item 2 (below) and carries its class; a
   pre-existing security, privacy, data-loss or monetary-integrity defect seen within that reach is reported too,
   marked PRE-EXISTING (item 8). An open-scope review runs only when the brief says so, and before a release over the
   whole train: the orchestrator dispatches the reviewer (read-only, its frontmatter tier) with review_scope: open over
   the release range, as one Agent call; this script never runs it.
6. Stopping rule and closing batch. If the scoped review raises any finding at MAJOR or above, PRE-EXISTING included,
   the run returns next, and the next scoped round takes this round's whole list (item 3). Otherwise every remaining
   finding goes into one closing batch: one closing seat fixes each with a test seen red, the verifier runs once more,
   and one bounded security review (no critic) checks the fixes and that they do not conflict (item 7). If that review
   raises a class (2), (3) or (4) finding at any severity, or a class (1) or (5) finding at MAJOR or above, the run
   returns reopen and the lane reopens with a scoped round. Its remaining MINORs are fixed once by a touch seat, each
   with a test seen red, verified, and not reviewed again. A result carrying next or reopen is not releasable
   (ledger.mjs round refuses it). A finished lane reopens on any new security, privacy, data-loss or
   monetary-integrity finding (item 9).

Mutation: only when a new check or gate is added, or a money path changes ([CUSTOMIZE: mutation command], references/spine.md tier M); never a standing seat.

7. Release. The project's release path: the push under its own hook (the hook is the suite's one run; never a
   pre-run), taken in the background under the round's lease; the deploy; verification by content plus the live
   journeys; the release record and tag. [CUSTOMIZE: your release steps.] No plan document is written for a slice the
   owner has not scheduled.
8. Record. Record cadence and author: .claude/rules/work-records.md. The recorder runs beside the round, never inside
   a build seat.

Leases per run: the orchestrator records one lease for the round before the launch, sized to its seat count, by the
lease mechanism of references/dispatch.md, "Fan-out budget", and releases it after the run. The one gate run at a time
inside the run is serialized by the gate lock (section 2). Seats never take or release a lease and never call the
host-capacity check; the lease is its own tool call with nothing else in it. Read-only seats (prompt-writer, critic,
reviewer, security, designer) count as agents against the cap like any other seat.

Exit and forecast: a lane is done when a closing batch returns with neither next nor reopen (stopping rule items 3 and 7).

### The stopping rule

Every round follows these nine items; the script and `ledger.mjs round` cite them by number.

1. Nothing raised is dropped or deferred past its release. A finding a seat cannot fix goes to `paused_items`, and a paused item stops the round.
2. The scoped review reports a finding only in one of five classes: (1) a listed finding that was not actually fixed, or whose test passes with the fix reverted; (2) a BLOCKING or CRITICAL defect; (3) a security, privacy or personal-data defect; (4) data loss or corruption, monetary integrity included; (5) a defect a user or operator would meet. Wording, style, ledger, docblock, commit-message and test-structure points are out of scope unless they make one of the five true.
3. Per lane: any finding at MAJOR or above sends the whole list to the next scoped round; otherwise the lane runs one closing batch.
4. The in-round critic runs at sonnet; security runs at opus only when the round is sensitive (login, keys, money, permissions or personal data), at sonnet otherwise.
5. Priority among lanes within the daily token budget is the owner's (`[CUSTOMIZE: daily token budget]`).
6. Progress is reported as releases live and findings closed, never as rounds run.
7. The closing batch gets one bounded review with no critic. It reopens the lane on a class (2), (3) or (4) finding at any severity, or a class (1) or (5) finding at MAJOR or above; its MINORs go to one touch seat, verified and not reviewed again.
8. The scoped review follows the change into what it reaches: callers, consumers, the data model, configuration and security boundaries. A pre-existing security, privacy, data-loss or monetary-integrity defect seen within that reach is reported, marked PRE-EXISTING.
9. A finished lane reopens on any new security, privacy, data-loss or monetary-integrity finding.

Why it exists, a measured incident: across 100 workflow runs of one programme (about 250 million tokens), 73 fix rounds took 158 million tokens and 2,826 commits; every round returned 15 to 35 MINORs, and one lane's MAJOR count went 5, 3, 6, 7, 7, 13, 20. Of 612 findings at MAJOR or worse, about 229 cited production code or configuration and about 383 cited tests, ledgers, docs or process. An open, fresh adversarial review of a growing surface, with every finding starting a new round, has no stopping point; the classes, the scope and the single closing batch give it one.

### After the run, in the main session

The per-run filing steps are in section 4, "After each run". Once a run has returned, the program lead does these in order.

- Contract window. The owner sees the contract once. The window after which `go: defaults stand` is written is `[CUSTOMIZE: for example 30 minutes in the owner's working hours, and until the start of the next working day for a contract written out of hours]`. The window applies to default-class questions only; an owner-class question or contract has no window, and its lanes wait for the owner's quoted answer.
- Evidence. The main session sends every `evidence_request` of the round (review, security and critic) to one verifier dispatch and saves the answers to `$STATE/rounds/<round>/evidence.json` as `[{ command, exit, output }]`. A finding the output does not confirm becomes an unverified concern in FINDINGS.jsonl.
- Sampled re-run. The program lead saves the run's return as `$STATE/rounds/<round>/result.json`, reads the verifier's verbatim EXIT lines, re-runs one sampled command itself and compares it with the verifier's quoted line (a mismatch is RED), re-checks every asserted file (`ls -la` and `wc -l`), and compares `git -C <repo> status --porcelain` with the snapshot taken before the workflow. The rule is `.claude/rules/operating-standard.md` item 2; when no verifier seat ran, the program lead runs the acceptance command itself. Then `node .claude/skills/deliver/scripts/ledger.mjs round $STATE/rounds/<round> --findings $STATE/FINDINGS.jsonl --round <label>; echo "EXIT=$?"`.
- Release only when that gate exits 0 and the trophy is green: the phase 7 steps (`references/spine.md` section 1), by the release path of step 7, taken by the orchestrator and never by a seat; a long push or suite runs with `run_in_background`.
- Record. The ledger gets actual_end and slip; BUDGET.jsonl gets one row per round and lane, written by `session-cost.mjs budget` after the round's last run (section 4); any process mistake becomes a lesson (`references/lessons.md`).

## 2. The commit lock

Every commit in the programme takes the same lock, seats, the main session and the work-recorder alike. Use exactly this form:

```
LOCK=${DELIVER_STATE_ROOT:-$HOME/deliver-build}/locks/<repo>.commit
if [ -d "$LOCK" ] && [ $(( $(date +%s) - $(stat -c %Y "$LOCK") )) -gt 600 ]; then cat "$LOCK/owner"; echo "PAUSE: commit lock older than 10 minutes"; exit 3; fi
until mkdir "$LOCK" 2>/dev/null; do sleep 3; done
printf 'session=%s seat=%s utc=%s\n' "<session id>" "<seat id>" "$(date -u +%FT%TZ)" > "$LOCK/owner"
git -C <repo> commit -m "type(scope): subject" <file>; echo "EXIT=$?"
rm "$LOCK/owner"; rmdir "$LOCK"
```

The stderr discard in the `until` line is the one sanctioned use: a failed `mkdir` is the lock being held. `standards.mjs scan` allows it only in that exact form (`BANNED` in `scripts/lib/patterns.mjs`); anywhere else a discarded stderr is a defect (lesson L-002).

A seat never loops and never sleeps (no waiting inside an agent). A seat takes the lock in one attempt, and writes the owner file in the same command so it is written only when its own `mkdir` succeeded: `L=${DELIVER_STATE_ROOT:-$HOME/deliver-build}/locks/<repo>.commit; mkdir "$L" && printf '%s\n' "session=<round> seat=<id> utc=$(date -u +%FT%TZ)" > "$L/owner"; echo "EXIT=$?"`. Never write `<lock>/owner` after a failed `mkdir`: that overwrites the holder's line (a measured incident: two seats in two lanes did it on one day). EXIT 0 means held; commit, then `rm` the owner file and `rmdir` the lock. EXIT 1 means busy: read `cat <lock>/owner` and `stat -c %Y <lock>`, do other work, retry later; after five busy attempts, or on a lock older than 10 minutes, return PAUSE with the owner line. The `until` form above is for the main session and the work-recorder only.

A waiter that finds a lock older than 10 minutes reports PAUSE with the owner file and never removes the lock; the program lead decides. `stat -c %Y` is the GNU form; on macOS use `stat -f %m`.

The gate lock. A seat's one gate run takes `${DELIVER_STATE_ROOT:-$HOME/deliver-build}/locks/<repo>.gate`, where `<repo>` is the repository whose gate runs, so two gate runs never share the host at once inside a run or across runs. Take it with one attempt before the gate run, the owner file written in the same command exactly as for the commit lock (`L=${DELIVER_STATE_ROOT:-$HOME/deliver-build}/locks/<repo>.gate; mkdir "$L" && printf '%s\n' "session=<round> seat=<id> utc=$(date -u +%FT%TZ)" > "$L/owner"; echo "EXIT=$?"`), and release it (`rm` the owner file, `rmdir` the lock) after the run, whatever its exit. EXIT 0 means held. EXIT 1 means busy: read `cat <lock>/owner` and `stat -c %Y <lock>`, do other work, retry later; after five busy attempts, or on a lock older than 30 minutes, return PAUSE with the owner line and never remove the lock. A gate run is long, which is why its age limit is 30 minutes and the commit lock's is 10.

## 3. Generating the workflow (older generator)

Retired for new rounds; kept for the body `brief.mjs` copies.

`brief.mjs config` is the older generator: it produces a round script from a seats file, with a body that is not the canonical script. New rounds run `.claude/workflows/deliver-round.js` (section 4); this section stays for rounds already generated and for the body that `brief.mjs` copies verbatim.

`node .claude/skills/deliver/scripts/brief.mjs config --round <name> --prefix $STATE/briefs/PREFIX-<lane>.md --seats <seats.json> --verify <brief> --review <brief> [--security <brief>] --out $STATE/workflows/<round>.js; echo "EXIT=$?"` writes two generated lines, `export const meta = {...}` and `const C = {...}` (round, prefix, seats with id, task, agentType, model and effort, verifyTask, verifyModel, reviewTask, securityReview, securityTask), followed by the body below. Every task must be an engineered brief; `brief.mjs check-workflow` proves it. The body's review findings carry `issue` (required) and `evidence_request` (optional).

Run one small round and read its journal before relying on a generated script: the first round of a programme is its test.

<!-- round-body:start -->
```js
const RESULT = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['DONE', 'FAILED', 'PAUSE'] },
    commits: { type: 'array', items: { type: 'object', properties: { sha: { type: 'string' }, subject: { type: 'string' } }, required: ['sha', 'subject'] } },
    summary_lines: { type: 'array', items: { type: 'string' } },
    findings: { type: 'array', items: { type: 'string' } },
  },
  required: ['status', 'commits', 'summary_lines', 'findings'],
}
const VERDICT = {
  type: 'object',
  properties: {
    per_item: { type: 'array', items: { type: 'object', properties: { item: { type: 'string' }, verdict: { type: 'string', enum: ['CONFIRMED', 'HOLLOW', 'RED', 'COULD-NOT-RUN'] }, note: { type: 'string' } }, required: ['item', 'verdict', 'note'] } },
    summary_lines: { type: 'array', items: { type: 'string' } },
    findings: { type: 'array', items: { type: 'string' } },
  },
  required: ['per_item', 'summary_lines', 'findings'],
}
const REVIEW = {
  type: 'object',
  properties: {
    blocking_or_critical: { type: 'integer' },
    findings: { type: 'array', items: { type: 'object', properties: {
      severity: { type: 'string', enum: ['BLOCKING', 'CRITICAL', 'MAJOR', 'MINOR'] },
      ticket: { type: 'string' }, where: { type: 'string' }, evidence: { type: 'string' }, issue: { type: 'string' }, fix: { type: 'string' },
      evidence_request: { type: 'array', items: { type: 'string' } } },
      required: ['severity', 'ticket', 'where', 'evidence', 'issue', 'fix'] } },
  },
  required: ['blocking_or_critical', 'findings'],
}
const TDD_RULE = '\n\nTest first, two commits per change (.claude/rules/tdd-discipline.md, "The two-commit rule for agent work"): record the failing run of the new test, commit the test alone as test(scope),' +
  ' then commit the production change that turns it green as feat(scope) or fix(scope), each commit by pathspec under the commit lock (.claude/skills/deliver/references/round.md section 2). Prove each of your own tests once by reverting its change and seeing it red.'
const out = { seats: {} }
phase('Fix')
const running = C.seats.map((s) => agent(C.prefix + s.task + TDD_RULE,
  { label: 'fix:' + s.id, phase: 'Fix', schema: RESULT, agentType: s.agentType, model: s.model, effort: s.effort }))
const results = await Promise.all(running)
C.seats.forEach((s, i) => { out.seats[s.id] = results[i] })
const failed = C.seats.filter((s) => !out.seats[s.id] || out.seats[s.id].status !== 'DONE')
if (failed.length > 0) {
  out.stopped = 'Fix did not finish: ' + failed.map((s) => s.id).join(', ')
  return out
}
phase('Verify')
const reports = C.seats.map((s) => s.id + ': ' + JSON.stringify(out.seats[s.id].summary_lines)).join('\n')
out.verify = await agent(C.prefix + C.verifyTask + '\nSeat reports:\n' + reports,
  { label: 'verify:' + C.round, phase: 'Verify', schema: VERDICT, agentType: 'verifier', model: C.verifyModel, effort: 'high' })
phase('Review')
const reviews = [agent(C.prefix + C.reviewTask,
  { label: 'review:' + C.round, phase: 'Review', schema: REVIEW, agentType: 'reviewer', model: 'opus', effort: 'high' })]
if (C.securityReview) {
  reviews.push(agent(C.prefix + C.securityTask,
    { label: 'security:' + C.round, phase: 'Review', schema: REVIEW, agentType: 'security', model: 'opus', effort: 'high' }))
}
const done = await Promise.all(reviews)
out.review = done[0]
out.security = C.securityReview ? done[1] : null
out.notConfirmed = out.verify ? out.verify.per_item.filter((x) => x.verdict !== 'CONFIRMED').map((x) => x.item) : ['verify returned nothing']
return out
```
<!-- round-body:end -->

## 4. The canonical round script

`.claude/workflows/deliver-round.js` runs the round of section 1. Its test is `node .claude/workflows/__tests__/deliver-round.test.mjs; echo "EXIT=$?"`; the script has no `--self-test`. `ROUND_SCRIPT=<path>` points the test at another script (it must resolve under `.claude/workflows/` or `tmp/workflows/`, the header of `deliver-round.test.mjs`); an env-prefixed command runs through `ledger.mjs run`.

The script's phases (`meta.phases`) are Contract, Critique, Brief, Build, Verify, Review and Closing, the seat order of section 1 without release, which is a main-session step; the test's check k1 reads the `Seat order:` line of section 1 and fails when the two differ. Labels: `contract:<label>`, `critique:<label>`, `pw:<label>`, `build:<lane id>`, `verify:<label>`, `review:<label>`, `critic:<label>`, then at most once `closing:<label>`, `verify-closing:<label>` and `review-closing:<label>`, and at most once after them `touch:<label>` and `verify-touch:<label>`. There is no `mutants:` stage.

Args, checked before any agent call (`checkArgs`, then the build checks and `checkContinue` in continue mode, all in `deliver-round.js`). An unknown mode makes the script throw, naming the mode:

| Mode | Args |
|---|---|
| contract | `mode`, `label`, `critic_type`, `task`, `contract_dir`, optional `contract_type` (`uiux-designer`, the default, or `integration-lead` for a round with no user-facing screen), `version` (a positive integer, default 1), `prior_contract` (required from version 2), `sensitive` |
| build | `mode`, `label`, `returns_dir`, `critic_type`, `seat_types`, `contract`, `lanes` as `[{ id, agent_type, files }]`, `sensitive`, optional `sequential`, `base` |
| continue | the args of build, plus `brief_file`, `seats` as `[{ id, agent_type, model, effort, note? }]`, `prior` as `{ seat id: return path }`, `earlier_returns_dirs` |

`label` and every seat id are file-safe names (letters, digits, dot, dash, underscore); seat ids are unique. `returns_dir`, `brief_file`, every `prior` path and every `earlier_returns_dirs` entry match `^/[A-Za-z0-9_./-]+$`, with no trailing slash and no ".", ".." or empty segment, so no path the script splices into a shell line can carry a space or a shell metacharacter. `seat_types` is required in build and continue modes: a non-empty array of agent type names, with no string form, holding no read-only type; the prompt-writer's prompt lists it joined by ", ". Every seat's `agent_type` must be in `seat_types`: in build mode the script checks every seat of the returned brief set and throws before any build call, naming the seat id and the type; in continue mode it checks `args.seats` and throws before any call. `critic_type` must be a read-only type, because the critic runs after verify and must not be able to rewrite a return file. The read-only types are those whose frontmatter `tools:` line (`.claude/agents/<type>.md`) holds neither Write nor Bash; in the template: architect, code-quality-auditor, librarian, prompt-writer, researcher, reviewer, security, supervisor. A seat of one of them is refused before any build call, because it could not write its return file. The test's check p1 derives that set from every agent file and fails when `READ_ONLY_TYPES` differs. `brief_file` is a JSON file with the fields that `continueStages` points at: `pre`, `seats[].id` with its `tail`, `verify_tail`, `review_tail` and `critic_tail`. Continue mode accepts `seats: []` when `prior` is non-empty: no build seat runs and the round goes straight to Verify. An error the script raises names a value only when it is in the id class, otherwise by its length (the no-echo rule); the C1 throw in `checkPointer` is unchanged.

**I-0, contract, lanes, scope.** `contract` (build and continue) is an absolute path under the same path rule as `returns_dir`. The workflow runtime has no file system, so the script never reads the contract; the orchestrator checks its trailer lines before the launch (section 1, step 1), and the dispatch-guard contract rule, where present, refuses a launch without them. The script still refuses a path outside that rule. `lanes` holds one to three entries `{ id, agent_type, files }`: `id` a file-safe name, unique; `agent_type` a builder type (`BUILDER_MODELS` in the script; in the template backend-impl, cqrs-specialist, db-specialist, docker-deploy, frontend-impl or infra-impl) that is also in `seat_types`; `files` a non-empty list of exact paths, repo-relative or absolute, with no space or shell character, no ".", ".." or empty segment, and never an `.env` file or a file whose name contains `credentials` (`SECRET_FILE` in the script, `[CUSTOMIZE]`). Lanes are pairwise disjoint by exact path: two lanes that both claim one file, a shared translation file included, make the script throw before any call, naming both lane ids and the file. In build mode every seat of the prompt-writer's set must be a lane, with that lane's `agent_type` and exactly its `files`, or the script throws before any build call; in continue mode every entry of `args.seats` must be a lane with the same `agent_type`. Each lane's build seat is `build:<lane id>` and writes `<returns_dir>/fix-<lane id>.json`: the return file keeps the `fix-` name because `ledger.mjs findings-append` reads `fix-*.json`. `sensitive` (a boolean, required in build and continue modes so the security tier is always chosen, never defaulted; optional in contract mode) is true when the contract's files touch login, keys, money, permissions or personal data: it sets the security seat of the Review phase, and of the closing review, to opus; every other round runs it at sonnet, and the critic of the Review phase always at sonnet (the stopping rule item 4). `base` (optional, a commit sha of 7 to 40 lowercase hex digits) is the start of this round's commit range: the verify, review and critic prompts name `<base>..HEAD`, and without it they say "the commits named in the build seats' return files". Every review prompt opens with the scope paragraph of section 1 step 5 (item 8 reach, the five classes with a class per finding, PRE-EXISTING); every REVIEW and CRITIC finding carries `class` (1 to 5) and `pre_existing` (boolean), both required. An open-scope review is not run by this script (section 1, step 5 names its runner).

Mode `contract` runs `contract:<label>` and `critique:<label>` and then returns. The contract seat is `args.contract_type` (the uiux-designer or the integration-lead, both at opus, the tiers of their agent files; both hold Bash, so both can write the file); it writes `<contract_dir>/contract-<label>-v<version>.md` with noclobber from the template `.claude/skills/deliver/templates/round-contract.md` and returns `{ status, digest, contract_path, lanes, questions }`; a `contract_path` other than the planned one throws before the critique. The critique seat is `args.critic_type` at opus, over the contract file and not a diff. A new version after the critique is a new run of mode `contract` with `version` 2 or more and `prior_contract` naming the file it folds the BLOCKING and CRITICAL findings into; an earlier version is never rewritten.

**I-1, runs and returns folders.** A round has one label and one or more workflow runs: one build run, then any continue runs (a contract run is a separate, earlier run that writes no return file). Every run has its own `returns_dir`, never reused. In continue mode `earlier_returns_dirs` lists the `returns_dir` of every earlier run of the round, and the script throws before any agent call when `returns_dir` equals one of them, lies inside one, or holds one. This holds even when `prior` is `{}`, the case where no seat of the earlier run finished and its folder holds only FAILED and PAUSE returns. The script also throws when a path in `args.prior` lies inside `args.returns_dir`. Return files are `<returns_dir>/fix-<seat id>.json` and `<returns_dir>/verify-<label>.json`. A stage that has no Write tool writes its return file as `set -o noclobber; cat > <path> <<'EOF'` ... `EOF`, so an existing file is refused and never overwritten, and every build stage is told: "With either tool, never replace a file already at that path: return PAUSE naming it". The script's containment checks are lexical, because the workflow runtime has no file system: a symbolic link inside `returns_dir` that points elsewhere passes them. `findings-append` compares real paths and refuses symbolic links (I-6).

**I-2, the finding string **, in fix and verify return files: `<SEVERITY> <where> <text>` or `<SEVERITY> <where> (anchor: "<anchor>") <text>`. SEVERITY is BLOCKING, CRITICAL, MAJOR or MINOR (`references/serb.md` section 4). `where` is `<path>:<n>`, `<path>:<n>-<m>`, `<path>:0` (the whole file) or `commit:<7 to 40 lowercase hex>`. The anchor is optional, non-empty and one line; `\"` stands for a double quote and `\\` for a backslash; it must appear on the cited lines (for `<path>:0`, anywhere in the file). The script's contract text states this grammar, `ledger.mjs findings-append` parses it and `premise-check.mjs` checks it.

**I-3, result shapes.** `seats` is `{ <id>: { id, status, digest, return_path } }` with status DONE, FAILED, PAUSE, NO RETURN or NOT RUN.

- Contract run: `{ phase: "contract", contract_path, critic: <CRITIC>, contract: { status, digest, lanes, questions } }`; the orchestrator appends the trailer lines to the contract file after a go that section 1 step 1 allows, before any build run. A contract seat that is not DONE returns `{ stopped: "Contract did not finish: <status>", contract }` and the critique never runs; a critique that returns nothing returns `{ stopped: "Critique did not finish: NO RETURN", contract_path, contract }`.
- Fix stopped (the text keeps the word "Fix", the form `ledger.mjs` recognizes, although the phase is called Build): `{ stopped: "Fix did not finish: <ids>", paused: [{ id, status, digest, return_path }], owes_verification: true, seats }`.
- Verify stopped: when the verify return is null (status recorded as NO RETURN) or its status is not DONE, `{ stopped: "Verify did not finish: <status>", verify: <pointer or null>, seats, owes_verification: true }`, returned before phase Review; review and critic never run.
- Complete: `{ brief, seats, verify: { status: "DONE", digest, return_path }, review: <REVIEW>, critic: <CRITIC> }`, plus `stopped: "Review did not finish: ..."` when review or critic returned nothing.
- Next (section 1, step 6, item 3): when review or critic raised any finding at BLOCKING, CRITICAL or MAJOR, PRE-EXISTING included, the complete result also carries `next: { rule, findings }`, every finding of review and critic, and no closing stage runs. The next scoped round takes that list.
- Closing (section 1, step 6, item 7): when findings remain and none is at MAJOR or above, the complete result also carries `closing: { lane, findings, seat: { id, status, digest, return_path }, verify, review }`. One closing seat runs for the lane whose files the most findings name (the first lane on a tie, and on none): `closing:<label>`, the lane's `agent_type` at its frontmatter tier, writing `<returns_dir>/fix-closing-<lane id>.json`; it fixes every finding on its lane's files, each with a test seen red, and lists a finding on any other file in `paused_items`. Its pointer is `{ status, digest, return_path, paused_count }`, `paused_count` the number of items in that list, and an item left in `paused_items` makes its status PAUSE, never DONE. Then `verify-closing:<label>` (return file `<returns_dir>/verify-<label>-closing.json`) and one `review-closing:<label>` (REVIEW shape, no critic). A closing seat or closing verify that is not DONE returns `stopped: "Closing did not finish: <detail>"` with `owes_verification: true` and no later closing stage. The same holds for a closing seat that returns DONE with a `paused_count` above 0, which would otherwise drop a finding past its release (the stopping rule item 1): `ledger.mjs round` refuses the stopped result. The script has no file system, so it reads only the count, and throws, naming `paused_count`, when a closing or touch pointer lacks it or it is not a non-negative whole number; the count is the seat's own statement, and `findings-append` files the items of `fix-closing-<lane id>.json` as MAJOR rows.
- Reopen (item 7): when the closing review raises a finding of class (2), (3) or (4) at any severity, or of class (1) or (5) at MAJOR or above (a class outside 1 and 5 counts as reopening), the result also carries `reopen: { rule, findings }` and no touch seat runs; the lane reopens with a scoped round.
- Touch (item 7): when the closing review leaves only MINORs of class (1) or (5), one `touch:<label>` seat (the closing lane's `agent_type` at its frontmatter tier, return file `<returns_dir>/fix-touch-<lane id>.json`) fixes each once with a test seen red, then one `verify-touch:<label>` (return file `<returns_dir>/verify-<label>-touch.json`) runs, with no review, and the result carries `touch: { lane, seat, verify }`. Its pointer carries `paused_count` as the closing seat's does. A touch seat or touch verify that is not DONE, or a touch seat that returns DONE with a `paused_count` above 0, returns `stopped: "Closing did not finish: touch <detail>"` with `owes_verification: true`.
- Filing: `findings-append` reads `fix-*.json` and only `verify-<label>.json`, so the closing and touch seats' files are filed by it, and `verify-<label>-closing.json`, `verify-<label>-touch.json` and the closing review are filed by hand. `ledger.mjs round` resolves `closing.verify` and `touch.verify` as it resolves `verify` and judges the closing review as a review key, so a result carrying next or reopen, or a closing or touch item that is not CONFIRMED and has no row of the round, is refused (I-5).

A fix return file is `{ status, commits: [{ sha, subject }], summary_lines, findings, out_of_list_files, paused_items: [{ item, reason }] }`. A verify return file is `{ per_item: [{ item, verdict: CONFIRMED|HOLLOW|RED|COULD-NOT-RUN, note }], summary_lines, findings, paused_items: [{ item, reason }] }`, and a verifier that returns FAILED or PAUSE lists each unfinished item in `paused_items`. Every digest is at most 2,000 characters, and seats are asked for at most 1,800 so that an overshoot does not cost the run (a measured incident: a contract seat returned 2,001 characters five times after writing a complete contract); the full return is the file at `return_path`. A contract seat whose return fails stops the round with the contract path to read before any re-run, never a crash. A longer digest, or a `return_path` other than the expected one, breaks contract C1 and still throws (`checkPointer`), so that run returns no result object; "After each run" step 2 says how to file it.

**I-4, the critic schema.** CRITIC is REVIEW plus `attack_list`, a required, uncapped array of strings, one line per item of `references/serb.md` section 3: `<n> <name>: <tickets of its findings, or no finding>`. The record is not a finding: `findings-append` writes no row for it and `ledger.mjs round` ignores it. The security review keeps the REVIEW schema. Under a script with no `attack_list` (the round body of section 3) the record is one MINOR finding with ticket `<round>-ATTACK-LIST` whose fix reads "record only; close REJECTED once read".

**I-5, the round gate.** `ledger.mjs round <dir> --findings <FINDINGS.jsonl> --round <label>` reads `<dir>/result.json`. `--round` is required: a missing or empty value, or one outside `[A-Za-z0-9_.-]+`, exits 2 with the usage. A `stopped` field gives one defect, "round stopped: <text>", exit 1. `verify` is inline `{ per_item }` (kept for compatibility with earlier versions of this kit) or a pointer `{ status, digest, return_path }`. When a pointer's status is present and not DONE, and the result has no `stopped` field, the gate gives one defect and exits 1: "verify status <s> is not DONE" when s is FAILED, PAUSE or NO RETURN, and "verify status is not DONE" for any other value. For a pointer the gate reads `per_item` from that file, and a missing or unparsable file, or one without a `per_item` array, is a named defect. `verify` and `review` are required; `security` and `critic` are optional; any review, security or critic that is present carries an integer `blocking_or_critical` and a `findings` array, and each missing field is a defect that names it (for example "result.json: critic.findings is missing or not an array"), exit 1, never a stack trace. BLOCKING and CRITICAL findings of review, security and critic each block, and the `evidence_request` commands of all three must be answered in `evidence.json`. A result carrying `next` or `reopen` gives one defect each, naming its finding count (the stopping rule items 3 and 7), so it is never releasable. `closing.verify` and `touch.verify` are resolved and judged as `verify` is (a pointer status other than DONE, or an item that is not CONFIRMED and has no row of the round, is a defect named `closing.verify per_item[<i>]` or `touch.verify per_item[<i>]`), and each is required once its batch is present; `closing.review` is judged as a review key, so its BLOCKING and CRITICAL findings block and its evidence requests must be answered. A verify item that is not CONFIRMED is tracked only by a FINDINGS.jsonl row whose `round` equals the `--round` label and whose `item` equals its item text; rows of other rounds, and rows with no round, never count. `findings-append` writes that row. No defect, error or log line echoes text an agent or a transcript can shape (the no-echo rule): an id prints only when it matches `^[A-Za-z0-9_.-]+$`, otherwise `<id withheld>`; a path only when it matches `^[A-Za-z0-9_./-]+$`, otherwise `<path withheld>`; a status or verdict only as a member of its set, otherwise a fixed word; and free text (an anchor, an item text, a note, a transcript line) by kind, index and length only, such as "anchor of 17 characters".

**I-6, filing findings.** `node .claude/skills/deliver/scripts/ledger.mjs findings-append $STATE/FINDINGS.jsonl --returns <returns_dir> --round <label> [--result <result.json>] [--owner <name>]; echo "EXIT=$?"` reads every `fix-*.json` in `--returns` and only `verify-<label>.json` there; each must be a regular file, and a symbolic link is refused, named by its file name only. With `--result`, every seat `return_path` whose status is DONE, FAILED or PAUSE, and `verify.return_path` when present, must lie inside `--returns` by its real path (both sides resolved), not be a symbolic link, exist and parse, or every defect is listed and nothing is appended. With `--result`, a seat whose status is NO RETURN or NOT RUN gets one MAJOR row owned by that seat ("seat <id> <status>: its brief is still owed"), and a seat whose status is FAILED gets one MAJOR row besides its finding and paused rows: id `<label>-failed-<id>-<h>-1`, stage `failed`, owner the seat, where "failed seat <id>", evidence "<result path> seats.<id>", issue "seat <id> FAILED: its return file holds the detail". A Verify-stopped result (`stopped` begins "Verify did not finish: ") is filed as follows with `--result`: every seat's rows go in as for a complete run; a missing `verify-<label>.json`, or one without a `per_item` array, is not a defect, though present items still give item rows; and exactly one owed-verification row is appended, id `<label>-owed-verify-<h>-1` with `h` from the result file, stage `owed`, source `verify`, MAJOR, owner orchestrator, where "owed verification of round <label>", evidence "<result path> stopped", issue "verify <status>: the round's verification is still owed" (the status printed only when it is NO RETURN, FAILED or PAUSE, otherwise "not DONE"), fix "re-dispatch the verifier in a continue run with seats [] and prior naming every finished seat". Without `--result`, or for any other result, a verify file without `per_item` stays a defect. The verifier's `paused_items`, when present, give one row each: stage `pause`, source `<label>`, MAJOR, owner orchestrator, where `paused item "<item>" of verify <label>`, evidence `<file> paused_items[<i>]`, issue `paused: <reason>`; absent `paused_items` give no row and no defect, and a malformed entry is a defect named by its index only. A row is `{ id, round, stage, source, severity, status: "OPEN", owner, where, evidence, issue, fix }`, plus `anchor` when the string carries one, `ticket` and `evidence_request` for review, security and critic findings, and `item` for verify rows. One row per finding string, per paused item (MAJOR, owner the seat), per review, security or critic finding, and per verify `per_item` whose verdict is not CONFIRMED (stage `item`, MAJOR, owner orchestrator). Ids are `<label>-<stage>-<source>-<h>-<n>`, where `h` is the first 8 hex digits of the SHA-256 of the file the row came from and `n` counts from 1 within that file and kind. Appending a row whose id is present with identical content skips it ("skipped <k> identical row(s)"); the same id with different content refuses the whole append. `--owner` without a value exits 2. No defect echoes input text (the no-echo rule). The append goes through the shared guard of `lib/common.mjs` (I-11).

**I-7, BUDGET.jsonl.** Its only writer is `node .claude/skills/deliver/scripts/session-cost.mjs budget --run <run dir>[,<run dir>...] --round <label> --lane <lane> --out $STATE/BUDGET.jsonl; echo "EXIT=$?"`, run once per round after the round's last run, so a stopped run and its continuations make one row. The row is `{ round, lane, utc, appended_utc, runs, processed, agents: [{ run, agentId, label, agentType, turns, new, cache_creation, cache_read, output, processed }] }`. `utc` is the newest timestamp of any assistant turn in the runs' transcripts (when the tokens were spent); `appended_utc` is the time of the append. One row per round and lane; a second is refused. `session-cost.mjs project` counts a day's spend by `utc`; rows written before this change (no `appended_utc`, no `runs`) stay valid. The host-capacity output never goes into BUDGET.jsonl; it goes to the round's log.

**I-10, capacity.** The script takes no lease (the workflow runtime has no shell). The orchestrator records the round's lease ("Leases per run", section 1) by the mechanism of `references/dispatch.md`, "Fan-out budget", before launching the script, releases it after the round, and re-reads the leases at every run boundary. The lease label carries the round, the lane count and the expected minutes. One rule keeps the count honest: a seat inside a round never reads the host-capacity check or the leases itself, because a seat that reads the budget against its own round's claim subtracts that very claim and can read zero headroom; a measured incident of exactly this wasted a run. A long round keeps its lease alive by renewing it in place, never by releasing and taking a new one: under load the new claim is refused and the lease is lost. A background renewer, where used, is launched as one Bash call with `run_in_background`, never with a trailing `&` or `nohup` inside a foreground call (see "Stall watchdog"). A builder or tester dispatched outside a round first checks the fan-out budget and returns PAUSE when there is no headroom.

**I-11, the append guard.** `appendJsonRows` in `lib/common.mjs` guards every append to FINDINGS.jsonl and BUDGET.jsonl. Its lock is a directory named after the file's real path, `<real path>.lock` (or the real folder joined with the file name when the file is new), so every spelling of one file, a symbolic link included, takes the one lock. It makes one `mkdirSync` attempt: a held lock is a defect that names the lock and its age (exit 1, never a wait), and the command never removes it. A file that does not end with a newline, or holds an unparsable line, is refused. Recovery belongs to the program lead, never a seat. For a held lock: confirm that no append is running (`ls -ld <file>.lock` and its age, and no ledger or session-cost process in `ps`), then `rmdir <file>.lock`. For a torn last line: copy the file to a backup under `$STATE/logs/`, save the torn line there as its own file, remove only that line, then run the append again.

### After each run

1. Save every run's return as `$STATE/rounds/<round>/result-run<n>.json`, never overwritten. Once no continue follows, copy the last one to `result.json`, the file `ledger.mjs round` reads. A contract run returns `{ phase: 'contract', contract_path, critic }`; its trailer lines are appended by the orchestrator before the build run, and it has no returns folder, no `result.json` and no ledger gate.
2. Run `ledger.mjs findings-append ... --round <label> --result <the saved result-run<n>.json>` (I-6) on every run, stopped or not, before any continue: `--result` is what files the owed, failed and owed-verification rows and checks every return path. A run that threw (a C1 breach, I-3) has no result: file it with `findings-append` without `--result`, plus one hand-written MAJOR row per seat that never ran, owned by that seat, with issue "seat <id> never ran: the run threw before it".
3. A stopped run is continued, not restarted: a new `returns_dir`, mode `continue`, the `brief_file`, `contract`, `lanes`, `seat_types`, `earlier_returns_dirs` naming the `returns_dir` of every earlier run, only the seats still owed, and `prior` naming the return file of each seat that finished. `seats: []` with a non-empty `prior` goes straight to Verify. There is no Review-only resume, so a round stopped in Review costs one more verify on continue. Re-read `--leases` first, and renew the round's lease with `--renew=<id>` (I-10). The `brief_file` is the result object of the prompt-writer stage (label `pw:<label>`, the pw stage), taken from the build run's journal (`~/.claude/projects/<project>/<session>/subagents/workflows/wf_<id>/journal.jsonl`) and written as JSON. Before every continue launch, run this required command through `ledger.mjs run` and file its log: `node <repo>/.claude/skills/deliver/scripts/ledger.mjs run --repo <repo> --log $STATE/logs/<round>-check-set-run<n>.log -- node <repo>/.claude/skills/deliver/scripts/brief.mjs check-set <brief_file> --journal <the build run's journal.jsonl> --agent <the pw stage's agentId>; echo "EXIT=$?"`. The `echo` sits outside the logged command, so the log's last line is check-set's own EXIT and the echo prints the same code. Launch only on EXIT=0 (Door 2 below).
4. After a continue run n, the program lead closes the owed, pause, failed and item rows of run n-1 that run n delivered, and marks every finding that run n repeats as a duplicate of the earlier id: a new return file has a new hash, so a repeated finding gets a new row id.
5. After the last run: one `session-cost.mjs budget --run <dir>[,<dir>]` row (I-7), then `ledger.mjs round $STATE/rounds/<round> --findings $STATE/FINDINGS.jsonl --round <label>` (I-5).

### Stall watchdog

The orchestrator runs the watchdog every 10 minutes while the run is live, from one background loop in the main session, launched as one Bash call with `run_in_background` (never a trailing `&` or `nohup` inside a foreground call, which is still a foreground wait (section 2)), never in an agent, appending to the same `--log` each time: `node .claude/skills/deliver/scripts/stall-watch.mjs --run <workflow run dir> --log $STATE/logs/<round>-stall.log` (the run folder is the one `.claude/skills/deliver/scripts/lib/runfolder.mjs:1-3` describes: `journal.jsonl` plus one transcript and meta file per agent). One run checks once and exits, so a single run at launch never fires. A line reads `<label> <agentId> idle <m> min, last tool <Name>[ (<detail>)]`. For a tool with a `file_path`, `detail` is that path when it matches `^[\x21-\x7e][\x20-\x7e]*$` (printable ASCII with no newline or escape byte), otherwise `path hidden`. For Bash, `detail` is the command word, printed only when it passes three guards: every leading `VAR=value` assignment is quoted or has a plain value (`[A-Za-z0-9_./:@%+,-]*`); no backslash, `$(`, `${` or backtick occurs before the word; and the word matches `^[A-Za-z0-9_./-]+$`. Otherwise `detail` is `command word hidden`, so the line ends `last tool Bash (command word hidden)`, in the form `<Name> (<detail>)` with single parentheses. Each guard has its own planted case in the stall-watch self-test. No argument value, message text or tool output reaches stdout, stderr or the log. An idle time of exactly `--minutes` (20 by default) is a stall. A cut last line of `journal.jsonl` is skipped, not a defect; an `agentId` outside `[A-Za-z0-9_-]+` is a defect that names the journal line number only.

### Shared helpers and the premise check

`lib/common.mjs` holds the one JSONL reader (`parseJsonLines`, `readJsonLines`, both with a `partialTail` option), the JSON readers `parseJson` and `readJson` (a defect reads "<label> line <n>: unparsable JSON (<error name>)" with no input text), the no-echo helpers `showId` and `showPath`, and the one append guard (`appendJsonRows`, I-11). Its export names and signatures are a contract between seats: a change may add an export, never rename or re-sign one; `selftest/harness.mjs` likewise only adds exports, among them `gitRead`, which throws with git's stderr on a failed read, and keeps `createHarness` and `TRANSCRIPT_HUMAN_ROLE`. `brief.mjs` reads every journal, meta, seats and workflow JSON through those readers, so a corrupt line is the defect "<label> line <n>: unparsable JSON (<error name>)", exit 1, with no stack trace and no input text; its `--agent` must match `^[0-9a-z]+$`, the class of the Agent header it writes, or the command exits 2. `premise-check.mjs`: `<path>:0` without an anchor checks only that the file exists, and with an anchor checks that the anchor appears anywhere in the file; a mismatched anchor prints as "the anchor (<n> characters) is not on those lines", never its text, and a row id prints only in the id class; `commit:<sha>` is not a path citation; an empty anchor is a defect in a task text and in a ledger row; a task-text anchor accepts the `\"` and `\\` escapes; DSN user-info is never a citation and a token containing `@` is printed as "<token withheld: contains @>". Rows written by `findings-append` carry `anchor`, so the check covers ledger rows. `standards.mjs <check> --base <sha> <file>` scans every line of a file git does not track (untracked or ignored) as added, and its `scan` check flags `silent-catch-block`, a catch block or a `.catch(` callback with a block body that holds no `throw` and returns a literal (null, undefined, true, false, a number, an empty string, `[]` or `{}`), reported at the catch line in any .ts, .tsx, .js, .jsx, .mjs or .cjs file.

### Open item for the orchestrator (lesson L-007)

Every brief should come from prompt-writer. Inside a round the script runs it as the `pw:<label>` stage, its main input is the reviewed contract file (`args.contract`), and `brief.mjs check-set` binds its return; outside a round the main session binds a brief with `brief.mjs build` and `check`. `brief.mjs build` binds a markdown brief to a prompt-writer return in a journal, and `check` proves it again. `deliver-round.js` runs the prompt-writer inside the workflow as the `pw:<label>` stage, and that stage returns a brief set (`pre`, `seats`, `verify_tail`, `review_tail`, `critic_tail`, `premise_failures`, `questions`), not a `brief` text, so neither can bind it: `build` needs `result.brief`, and `check` needs the `Engineered-by:` header while `brief_file` is JSON. `brief.mjs check-set <brief_file> --journal <journal.jsonl> --agent <agentId>` binds it instead. It applies the containment of `build` (the journal realpaths into a `wf_*` run folder under the runs root, journal and meta regular files), requires the agent's meta file to name a prompt-writer and its result to be an object holding a non-empty string `pre` and an array `seats`, and passes only when the parsed `brief_file` serializes exactly as that result; no defect echoes the file's content. Exit 0 pass, 1 defect, 2 usage (an `--agent` outside `[0-9a-z]+` is usage). "After each run" step 3 makes it a required command before every continue launch. The runs root is `~/.claude/projects` under the passwd entry's home folder (`os.userInfo().homedir`), never `$HOME`. The five doors that the header of `brief.mjs` names:

- Door 1 (closed): HOME chose the runs root; it now comes from os.userInfo().homedir.
- Door 2: a continue run reads `args.brief_file` (`deliver-round.js` checkContinue, pointer) and the script cannot check where it came from. The orchestrator closes this per launch with `brief.mjs check-set` (step 3 above); a launch without that log leaves it open.
- Door 3: `check-workflow` reads only the `const C = ` line (readConfig, checkWorkflow); the round body after it is never compared with this file.
- Door 4: `config` reads `C.prefix` raw, and nothing checks it against an engineered file.
- Door 5: every same-uid seat with Write or Bash can plant a journal and meta under `~/.claude/projects/*/*/subagents/workflows/wf_*/`. No settings deny rule exists; closing this needs harness-side signing or a permission deny rule.

Doors 3 to 5 stay the orchestrator's to watch until a later round closes them.
