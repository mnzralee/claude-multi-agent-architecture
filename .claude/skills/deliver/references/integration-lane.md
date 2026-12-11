# The integration and quality lane, the testing trophy and the closure gate

Read at phase 2 (contracts), phase 6 (integration) and phase 9 (closure). `L=.claude/skills/deliver/scripts/ledger.mjs`.

## 1. The lane

A first-class team with a lead, a register and the authority to refuse a layer's handoff.

- Lead: integration-lead (`.claude/agents/integration-lead.md`).
- Seats: tester (writes contract and integration specs, red first), e2e-tester (live journeys in Chromium and WebKit), verifier (re-runs every acceptance command; revert proofs as `.claude/rules/operating-standard.md` item 2: two or three sampled per round, every one when the brief says so), reviewer (adversarial review), security (second review on auth, data and money paths).
- Owns: the contract register `$STATE/CONTRACTS.json`, the cross-layer contract suites, the integration and end-to-end suites at the release SHA, the rubric score, and the programme definition of done (section 3).

One contract model. integration-lead is the integrator and the register keeper. Contracts are frozen before consumers build; the contract owner of each kind freezes and versions it: API, events and shared types, architect; schema, the data lane (db-specialist); telemetry names, the infra lane; package set, the dependency approval of `references/spine.md` section 1. The status ladder: PROPOSED is a draft; FROZEN is frozen and versioned; PRODUCER-GREEN and CONSUMER-GREEN are the two sides' suites green against it; ACCEPTED is integration-lead's acceptance at a SHA.

Register entry: `id`; `kind` (API, schema, event, interface, metrics, storage; `[CUSTOMIZE: your kinds]`); `producer_lane`; `consumer_lanes`; `producer_test` and `consumer_test` (exact commands); `fixture` (the one shared example; two copies must be proven to agree, `.claude/rules/operating-standard.md` item 5); `paths.producer` and `paths.consumer` (globs); `status`; `evidence`; `history`.

The only writer of the register: `node $L contracts-set $STATE/CONTRACTS.json <id> <status> --evidence <file> [--sha <sha>]; echo "EXIT=$?"`. It moves one step at a time (PROPOSED, FROZEN, PRODUCER-GREEN, CONSUMER-GREEN, ACCEPTED; PROPOSED from any status re-opens a changed contract), requires for PRODUCER-GREEN a log whose command is exactly `producer_test` and for CONSUMER-GREEN one whose command is exactly `consumer_test` (logs from `ledger.mjs run`), writes a temporary file and renames it, and appends the transition to `history`.

Handoff rule, enforced at every round boundary, not only at closure:
- A WP that touches a contract cannot be DONE until the contract is ACCEPTED. The touched set is the WP's `contracts` key plus every contract whose `paths` globs match a file changed by the WP's commits. `node $L check $STATE/TIMELINE.json --contracts $STATE/CONTRACTS.json; echo "EXIT=$?"` exits 1 otherwise.
- Both test commands of a contract sit in the acceptance list of the producer lane and of every consumer lane; `node $L lanes $STATE/PLAN.json --contracts $STATE/CONTRACTS.json; echo "EXIT=$?"` exits 1 otherwise.
- If the push gate does not run the contract suite, every lane gate runs it explicitly until it does. Check with a Grep of the pre-push hook and the verify script for the contract command, never from memory.

Where the suites run; counts come from commands, never from this file. `[CUSTOMIZE: one line per suite]`:
- API and event contracts: `[CUSTOMIZE: contract test command]`, with any live database variable removed from the environment. Count: a `find` for the contract spec name pattern, never a typed number.
- Consumer side: `[CUSTOMIZE: consumer contract command]`.
- Schema contracts: `[CUSTOMIZE: schema parity or drift check]`.
- Published interfaces (ABI, wire format, generated clients): `[CUSTOMIZE: drift check]`.
- Integration against real dependencies: `[CUSTOMIZE: integration command]` (containers, never a shared database).

## 2. The testing trophy

Every level is required. Tier changes breadth only. Ground: `.claude/rules/testing-pyramid.md` and `.claude/rules/tdd-discipline.md`. Where testing-pyramid.md lists cases that skip a level, programme closure still requires all four levels. Each command runs through `node $L run --repo <repo> --log $STATE/logs/<name>.log -- <command>` so its log carries the SHA and EXIT.

| Level | Owner lane | Command at the candidate SHA |
|---|---|---|
| Static: types | each layer lane; integration lane at release | `[CUSTOMIZE: type-check per workspace, for example npx tsc --noEmit]` |
| Static: lint | each layer lane | `[CUSTOMIZE: npx eslint --max-warnings 0 <changed files>]` |
| Static: dead code | each layer lane | `[CUSTOMIZE: npx knip]` (new findings against the round baseline) |
| Static: gates | integration lane | `node .claude/skills/preflight/scripts/preflight.mjs -- <changed paths>` (needs a pre-push hook in the preflight marker convention, `[CUSTOMIZE: hook path]`; start from `.claude/skills/preflight/scripts/tests/fixtures/pre-push.example`); `[CUSTOMIZE: your verify and design-check scripts]`; `node .claude/skills/deliver/scripts/standards.mjs scan --base <sha> <changed files>` |
| Unit | each layer lane (tester writes the red test) | `[CUSTOMIZE: unit command]` with any live database variable unset |
| Integration, backend | testing lane writes, integration lane runs at release | `[CUSTOMIZE: integration command]` and the contract suites above; any new destructive test path calls `assertEphemeralTestDatabase()` (`.claude/rules/database-safety.md`) |
| Integration, frontend | testing lane | the server route handlers against the running backend, `[CUSTOMIZE: smoke command]`; a WP whose change has no server route records "N/A: reason", reviewed by integration-lead as a finding |
| Integration, domain lane | the domain lane | `[CUSTOMIZE: for example a rehearsal against a local node, and a stored-layout parity test for a change that touches storage]` |
| End to end, Chromium | testing lane writes, e2e-tester runs, integration lane accepts | `[CUSTOMIZE: npx playwright test <specs> --project=chromium]` against the running system |
| End to end, WebKit | same | `[CUSTOMIZE: npx playwright test <specs> --project=webkit]`; a WebKit run that cannot start is COULD-NOT-RUN and never a pass (`references/test-patterns.md`, "Render matrix") |
| End to end, live | e2e-tester under `.claude/rules/live-testing-rigor.md` | `[CUSTOMIZE: live smoke command]`; journeys that need more test accounts wait for the owner to supply them |

Red first, two commits, and a revert proof, for every new test at every level. The red run is recorded before the change (a failing assertion; a compile error does not count). The test lands alone in a `test(scope)` commit, then the production change that turns it green in a `feat(scope)` or `fix(scope)` commit (`.claude/rules/tdd-discipline.md`, "The two-commit rule for agent work"). After the change commit the revert proof runs in a detached worktree, never in the shared checkout, because an uncommitted red file in the shared tree turns every peer's pre-push gate red and `git checkout -- <file>` would discard a peer's edit:

```
git -C <repo> worktree add --detach $STATE/worktrees/<wp> <sha>
git -C $STATE/worktrees/<wp> show <sha> -- <prod file> | git -C $STATE/worktrees/<wp> apply -R
(cd $STATE/worktrees/<wp> && <the test command>); echo "EXIT=$?"     # must fail on the intended assertion
git -C <repo> worktree remove --force $STATE/worktrees/<wp>
```

A worktree lacks ignored files such as `node_modules`; link the repo's own (`ln -s <repo>/node_modules $STATE/worktrees/<wp>/node_modules`) before running, and say so in the log. A timing or multi-node red runs at least 3 times. Closure item 11 fails while any worktree is left under `$STATE/worktrees`. What makes a green hollow, and how to see it red: `.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md`.

A level that has never passed in the programme window (for example no passing WebKit run, or a live journey never run for lack of test accounts) is a closure blocker, not waivable by this skill.

## 3. The closure gate

A programme closes only when `node $L close $STATE; echo "EXIT=$?"` exits 0. No item is satisfied by a statement:
- Cheap commands (types, lint, dead code, preflight, contract suites, verify-by-content) are listed in `$STATE/RELEASE.json` under `cheap` and re-run by the script.
- Heavy suites (integration, end to end, live) are listed under `heavy` and `live` with a log each. A log counts only when its first line is `SHA=<40-hex> CMD=<command> START=<UTC>`, its last line `EXIT=0`, its SHA equals the release SHA of its repo, and its CMD equals the listed command; `ledger.mjs run` writes exactly this format. The script then re-runs one heavy suite it picks at random and fails if it is red, so a typed log is caught with the probability of being picked; it prints which suite it picked.
- Every repo's `git rev-parse HEAD` must equal its release SHA when closure runs.

RELEASE.json carries: `released_at`; `repos` (`{ name: { path, base, sha } }`); `cheap` (`[{ cwd, cmd }]`); `heavy` (`[{ repo, cwd, cmd, log }]`); `live` (one entry per live-testing-rigor.md gate, below); `images` (`[{ cmd, expect }]`, the verify-by-content reads); `docs` (`[{ cwd, cmd }]`); `as_built` (the as-built document's path, `[CUSTOMIZE: docs/as-built.md]` by default); `committed` (`{ repo, sha, paths }`); `programme_start`.

Live verification, one command per gate of `.claude/rules/live-testing-rigor.md`, each a `live` entry with its own log:

| Gate | Command (the programme may substitute an equivalent; the log must still come from `ledger.mjs run`) |
|---|---|
| 1 Environment representative | `[CUSTOMIZE: read the deployed artifact]` (the artifact under test is the release artifact) |
| 2 Full stack | `[CUSTOMIZE: live smoke command]` against the deployed build, with the spec asserting UI terminal state and network status |
| 3 No single signal | `[CUSTOMIZE: count of error-level lines in the service logs over the window]` read beside the Gate 2 run (zero new errors for the journeys run) |
| 4 Every failure triaged | `node $L findings $STATE/FINDINGS.jsonl` (every live failure is a row with owner and status) |
| 5 Systematic coverage | `node $L scope $STATE --tests [CUSTOMIZE: e2e folder]` (every AC id in an end-to-end test title, with a red log) |
| 6 Six-lens audit | `node $L round $STATE/rounds/<release-review> --findings $STATE/FINDINGS.jsonl --round <label>` on the reviewer's release review, which the workflow journal produced |

A programme with its own before-activation verification plan (privacy, compliance, performance) lists each of its checks as a `live` entry with its own command and log.

| # | Item | What `close` runs | Definition of done part |
|---|---|---|---|
| 1 | Every WP DONE with resolvable evidence; touched contracts ACCEPTED | `check --closure` and the handoff rule (lesson L-005) | objective addressed, implementation complete |
| 2 | Every contract ACCEPTED with its log | `contracts --accepted` | implementation complete |
| 3 | The trophy at the release SHA | HEAD equals RELEASE.json; `cheap` re-run; `heavy` logs checked; one heavy re-run | tests, real behavior verified |
| 4 | Live verification and verify by content | the six gate logs; every `images` read printing its `expect` | real behavior verified |
| 5 | Every finding fixed or tracked | `findings` (BLOCKING and CRITICAL must be FIXED with `fixed_by`) | review findings resolved |
| 6 | Docs, as-built, stale sweep | as-built committed after `released_at`; `docs` commands re-run (`[CUSTOMIZE: your doc-freshness checks]`); `agents.mjs stale` | documentation, context synchronized |
| 7 | Timeline closed and committed (every tier) | `check --closed` (actuals present, slip_days computed); `committed.paths` exist at `committed.sha` | objective addressed, limitations visible |
| 8 | Lessons written | `lessons` with `programme_start` and FINDINGS.jsonl | nothing hidden |
| 9 | Dependency gate | for each repo, `git diff --name-only base..sha`; a changed manifest, lockfile or Dockerfile needs `$STATE/closure/deps-<repo>.log` at the release SHA whose command runs `npm audit`, `trivy` or `osv-scanner`, EXIT 0 (an SBOM at release for tiers I and M) | conditional gates |
| 10 | Limitations visible | `$STATE/closure/LIMITATIONS.md` names every finding not FIXED | limitations and follow-up visible |
| 11 | Nothing left behind | no worktree under `$STATE/worktrees` | no claim or worktree left |

Scope explicit and approved is proved at phase 1 and phase 3 by `ledger.mjs scope` and `ledger.mjs config` (the approval quote); closure reads the same files through items 1 and 8. Item 7 runs for every tier; only item 4 is release-conditional. The closed ledger, findings and contracts are then committed under `[CUSTOMIZE: docs/programs]/<programme-id>/`.
