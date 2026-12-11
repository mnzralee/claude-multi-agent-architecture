# Hollow-green checklist

A hollow green is a check that passes for a reason other than the property it claims to prove. It is worse than a red: a red gets looked at, a green is the state nobody re-examines. This checklist is the single reference for spotting one. It is read by the `verifier` agent before its first verdict, by every lane of the `verification-integrity-sweep`, and by anyone deciding whether a COMPLETE claim is evidence.

Open it at the section your verdict turns on. You do not need to read it top to bottom on every run.

## 1. The one question

Ask it of every green before you accept it:

> **What specific change would have made this red, and has anyone seen it red?**

If nobody can name the change, the check has not been shown to test anything. If the change can be named but nobody has watched the check go red under it, the check is a hypothesis, not evidence. Both answers are findings.

"Seen red" means one of:

- a **positive control**: an input the check must refuse, run through the exact invocation the real gate uses (same flags, same working directory, enforce mode on), and observed failing;
- a **revert proof**: the rule the check guards is reverted (the rule, not the whole file), the check is run and fails, the rule is restored and the check passes. Run it in a detached worktree, never in a shared checkout, and prove the restore byte-identical with a sha256 before and after;
- a **recorded red run** from when the test was written (test-driven work records the failing run before the passing one, see `.claude/rules/tdd-discipline.md`).

A green with none of these is reported as NOT SEEN RED, with the reason.

## 2. The four failure shapes

Every hollow green found by a sweep so far fits one of four shapes. Name the shape in the finding; it tells the reader where the next one hides.

### Shape 1: behavior without reachability

The unit works and its test passes, but nothing that runs ever reaches it: an exported hook nobody calls, a route that is never mounted, a handler registered on a bus nobody publishes to, a component only its own test renders.

- Tell: the acceptance proves the function's behavior and has no leg that proves a running entry point reaches it.
- Check: trace from an entry point (a mounted route, a page, a scheduled job, a CLI command) to the unit, with file:line at each hop, or run a reachability detector (`[CUSTOMIZE: your reachability or dead-code detector, for example knip]`).
- Measured baseline in one codebase: 119 of 120 acceptances had no reachability leg, and six shipped capabilities were unreachable before anyone noticed.

### Shape 2: assertions that cannot fail

The assertion is wired so that no plausible defect can turn it red. Three species:

- **Timing.** A negative assertion (`not.toHaveBeenCalled()`, "no row written") sampled in the same synchronous turn as a fire-and-forget or `void`-ed call. It passes because the effect has not happened yet, not because it never will.
- **Shared constant.** The spec imports the constant it asserts on, or builds its expected value through the production function it is meant to check. A symmetric change to the constant or the function moves both sides, so the test cannot see it by construction.
- **Presence for property.** The test asserts that a thing is rendered, exported or present, standing in for the property that matters: that it gates, refuses, decides, or rounds correctly.

Check: mutate the code under test in the way the claim says it guards against, run the test, and watch it. "This assertion looks weak" is a hypothesis; "I neutered the gate and it stayed green" is a finding.

### Shape 3: the seam between two correct instruments

Each tool is right about what it covers, and the defect sits where their coverage does not meet. Each tool misses it for a different reason, so neither owner ever sees a miss.

- Typical seams: type-checker `include` globs against the test directories on disk; test-runner project globs against the files that exist; lint ignore lists; the set of gates a pre-push hook runs against the inventory of checks that exist.
- Check: list what each instrument actually covers (from its config, not its documentation) and diff the lists against the files on disk. Count.
- Measured baseline in one codebase: 13 backend test files sat outside every type-checker config, and a seven-for-five argument error was invisible to both the test runner and the type checker. It was found by counting.

### Shape 4: unowned controls

A check exists and passes when run by hand, but it is wired into nothing, so it never runs. Every check is in exactly one honest state: **wired** (a hook or CI job runs it), **scheduled** (a timer runs it), **retired** (deleted or marked so), or **unowned**.

- Check: enumerate every check script (`[CUSTOMIZE: glob for your check scripts, for example scripts/check-*.mjs]`) and find the caller of each. For each wired gate also report its blast radius: whose work it can block, and whether they get any signal about whose change caused the red.
- Measured baseline in one codebase: 13 of 18 guards were wired into nothing.

## 3. HOLLOW tells

These are the concrete signs that a green is hollow. The `verifier` classifies a claim HOLLOW when any of them holds and the claim cannot be re-proven another way.

| Tell | What it looks like | How to rule it out |
|---|---|---|
| The subject did not move | the check reports the state of something that was the same before and after the change | read the subject independently on both sides (a count, a row, a file listing) |
| A different subject supplied the effect | the pass came from a fixture, a mock, a cached build or a namesake service, not the artifact under test | prove which subject answered: an image digest, a build marker, the request log line |
| Empty result with exit 0 | a query, jsonpath or grep returns nothing and the wrapper exits 0, which reads as "none found" | run a positive control that must return a hit through the same command |
| Exit code taken from the wrong process | `$?` read after a pipe, or the exit of a trailing `tail` or `echo` | capture `${PIPESTATUS[0]}` on its own line, or run without a pipe |
| Transient state asserted | the check passed during a window (a pod restarting, a cache warming, a retry in flight) | re-run after the window, or assert the steady state explicitly |
| The instrument could not look | a search over the wrong directory, stale data, a tool that skipped files it could not parse | distinguish "looked and found nothing" from "could not look"; report the second as COULD-NOT-RUN |
| Silent truncation | a list capped at N with no mention of the cap | disclose the cap and the count beyond it |
| The acceptance changed with the fix | the same commit that satisfies a check also edits the check or its baseline | split them; judge the fix against the acceptance as it stood before |
| A baseline absorbed the finding | a ratchet or allow-list was regenerated to turn a red green | a baseline is a written admission, not a fix: revert the regeneration and report the red |
| A harmless mount satisfied a scan | a surface was wired somewhere inert so a reachability scan stops flagging it | trace the mount to a real caller; a false mount is a hollow green by design |

## 4. Rules for proving it

1. **A finding without file:line or verbatim output is inadmissible.** File it as an unverified concern or drop it (`.claude/rules/deterministic-review.md`, "Required Finding Format").
2. **Commit before you mutate.** `git checkout -- <file>` restores to HEAD and destroys uncommitted work alongside the mutation. Prefer a detached worktree for every mutation.
3. **Restore byte-identically and prove it** with sha256 before and after.
4. **Distinguish "I looked and found nothing" from "I could not look."** An instrument that answers about the wrong thing, or on stale data, returns a confident empty, not an error.
5. **A lane or seat that finds nothing reports how it looked**, so a later reader can tell a clean area from a blind instrument.
6. **Disclose the long tail uncapped** (`.claude/rules/operating-standard.md`, item 6).

## 5. Classification

Use the verifier's four verdicts everywhere, so a sweep finding and a verification report read the same way:

- `CONFIRMED`: re-ran green, the subject moved, and a red state was observed or constructed. It certifies the command's claim, never the prose around it.
- `HOLLOW`: green for a reason other than the claim; name the tell from section 3 and the shape from section 2.
- `RED`: the re-run fails. Quote the failure verbatim.
- `COULD-NOT-RUN`: an environment, port or credential you cannot reach. Never a pass, never silently omitted.

## Related

- `.claude/skills/verification-integrity-sweep/SKILL.md`: the recurring audit that hunts these shapes
- `.claude/agents/verifier.md`: the independent seat that classifies every claim
- `.claude/skills/verification-before-completion/SKILL.md`: the gate before any COMPLETE claim
- `.claude/skills/preflight/SKILL.md`: the fast disk gates run before COMPLETE
- `.claude/rules/deterministic-review.md`: the evidence bar
- `.claude/rules/tdd-discipline.md`: the recorded red run
