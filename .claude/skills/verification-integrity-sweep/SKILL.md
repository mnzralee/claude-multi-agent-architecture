---
name: verification-integrity-sweep
description: Run the recurring multi-agent audit that asks whether the project's GREEN signals are about the property anyone cares about. Hunts the four failure shapes (behavior without reachability, assertions that cannot fail, seams between correct instruments, unowned controls) plus authorization and premise drift, proves each by mutation, and returns findings with evidence. Use on a cadence (weekly, or before any release gate), after any wave that closed three or more acceptance rows, or whenever a check that was green is later found hollow.
---

# Verification Integrity Sweep

This skill is a recurring practice. `references/hollow-green-checklist.md` says what a hollow green looks like; this skill says how a read-only board goes and finds where the project has them.

## The question this sweep exists to ask

Not "are the tests passing". They are. The question is:

> **What specific change would have turned this green red, and has anyone seen it red?**

A check can be sound, well written, reviewed, and still be about something other than the property anyone cares about. That gap is invisible to the person who wrote the check, because they chose the question. It takes a different reader, and usually a mutation, to see it.

## When to run

| Trigger | Why |
|---|---|
| Weekly, or before any release gate | Drift is continuous; measurement is not |
| After a wave closes 3 or more acceptance rows | Closure velocity is when hollow greens accumulate |
| Whenever a green check is later found hollow | One instance is a defect, three is a shape |
| Before promoting anything to a shared or production environment | Non-negotiable |

## Bounding the fan-out, first

Read the cap in `.claude/skills/deliver/references/dispatch.md`, section `## Fan-out budget`, and treat it as a cap, not a suggestion. If the project has a host capacity check, run it first: `[CUSTOMIZE: host capacity check command, or delete this line]`. A measured incident behind this step: one shared host livelocked at 8.6x CPU oversubscription when several sessions fanned out at once.

Announce the sweep to peer sessions before starting when several sessions share one checkout and one branch.

**This sweep is read-only except for its own findings file.** Every lane brief must say so explicitly, name the shared-checkout hazard, and forbid `git push`, `git checkout` of files the lane did not write, and any mutating command outside a prove-then-restore cycle in a detached worktree.

## The board: six lanes, one synthesis

Run lanes in parallel up to the fan-out cap. Each returns structured findings with file:line evidence; a finding without evidence is inadmissible. Name a model on every lane (`docs/MODEL-ROUTING.md`).

### Lane 1, reachability (shape 1)

Does every shipped surface have a path from something that runs? Run the project's reachability or dead-code detector (`[CUSTOMIZE: for example npx knip, or a requirements-reachability check]`) and cross-join its output against the acceptance register (`[CUSTOMIZE: path to your requirements or acceptance register]`): any row marked done whose deliverable appears in the detector's output is a false close. Also flag every user-facing row whose acceptance has no reachability leg.

*Measured baseline in one codebase: 119 of 120 acceptances had no reachability leg; six shipped capabilities were unreachable before anyone noticed.*

### Lane 2, assertions that cannot fail (shape 2)

Hunt the three species from the checklist, section 2, shape 2:

- **Timing**: any `not.toHaveBeenCalled()` or other negative assertion sampled in the same synchronous turn as a `void`-ed or fire-and-forget call.
- **Shared constant**: any spec importing the constant it asserts on, or building its expected value through the production function it is meant to check. A symmetric change is invisible to these by construction.
- **Presence for property**: assertions that a thing is rendered, exported or present, standing in for assertions that it gates, refuses or decides.

For each candidate, prove it by mutation rather than reporting a suspicion.

### Lane 3, the seam (shape 3)

Where do two correct instruments fail to meet? Compare what each tool's config actually covers: type-checker `include` globs against test directories, test-runner project globs against files on disk, lint ignore lists, the pre-push gate set against the inventory of checks. The tell is that a defect here is invisible to each tool for a different reason, so neither owner ever sees a miss.

*Measured baseline in one codebase: 13 backend test files outside any type-checker config; a seven-for-five argument error was invisible to both the test runner and the type checker and was found by counting.*

### Lane 4, unowned controls (shape 4)

Every check script (`[CUSTOMIZE: glob, for example scripts/check-*.mjs]`) is in exactly one honest state: **wired**, **scheduled**, **retired**, or **unowned**. Enumerate and classify. Report the unowned, and for each wired gate report its blast radius: whose work it can block, and whether they get any signal about whose change caused the red.

*Measured baseline in one codebase: 13 of 18 guards wired into nothing.*

### Lane 5, authorization

Enumerate every route that takes an id path parameter naming a principal (for example `:userId`, `:accountId`, `:organizationId`, `[CUSTOMIZE: your principal parameters]`) and assert that the handler compares it to the authenticated session. Report each handler that does not, quoting the file's own contrary convention where one exists.

*Measured incident: an insecure direct object reference (IDOR) on a list endpoint that took the payer id from the path was found by an agent writing an unrelated spec, while the same controller derived the principal from the session correctly in two other handlers.*

### Lane 6, premise drift

Sample acceptance or ticket rows and check their stated premise against disk: cited paths exist, cited line numbers say what the row claims, cited functions are not retired, cited actors are the right way round.

*Measured baseline: three consecutive rows had a false premise (a directory named in the singular where the code used the plural, a path missing one segment, and an inverted actor where the row said the client calls the endpoint and the server does).*

### Synthesis

Deduplicate, rank by risk closed over effort, and write the findings to `[CUSTOMIZE: docs/audits]/VERIFICATION-INTEGRITY-SWEEP-<date>.md`. Every finding carries evidence, its failure shape, a proposed acceptance that can fail, and an honest cost. File what cannot be fixed now as a carry-forward rather than dropping it.

## The rules that make the output trustworthy

1. **A finding without file:line or verbatim output is inadmissible.** It is filed as an unverified concern or discarded.
2. **Prove by mutation, not by reading.** "This assertion looks weak" is a hypothesis. "I neutered the gate and it stayed green" is a finding.
3. **Commit before you mutate.** `git checkout --` reverts to HEAD and destroys uncommitted work alongside the mutation. Prefer a detached worktree.
4. **Restore byte-identically and prove it** with sha256 before and after.
5. **Distinguish "I looked and found nothing" from "I could not look."** An instrument that answers about the wrong thing, or on stale data, returns a confident empty rather than an error.
6. **Disclose the long tail uncapped.** If a lane bounds its coverage, it says so; silent truncation reads as "covered everything".
7. **A lane that finds nothing reports how it looked**, so a later reader can tell a clean area from a blind instrument.

## What the sweep must never do

- Baseline a finding to make a gate green. A baseline is a written admission, not a fix.
- Wire a surface somewhere harmless to satisfy a reachability scan. A false mount leaves a green gate whose meaning is wrong, and green is the state nobody re-examines. That is worse than a red.
- Change an acceptance in the same act as satisfying it.
- Add new doctrine to the always-loaded rule tier. New doctrine goes in a lazily loaded reference with a one-line pointer (`.claude/rules/context-budget.md`).

## Related

- `references/hollow-green-checklist.md`: the four failure shapes, the HOLLOW tells and how to prove them
- `.claude/agents/verifier.md`: the independent seat that classifies a claim CONFIRMED, HOLLOW, RED or COULD-NOT-RUN
- `.claude/skills/deliver/references/dispatch.md` (`## Fan-out budget`): the resource cap this sweep runs under
- `.claude/rules/deterministic-review.md`: the evidence bar every lane inherits
- `.claude/rules/unresolved-references.md`: a cited path or id that resolves to nothing
- `.claude/skills/verification-before-completion/SKILL.md`: the per-task gate this sweep audits from above
- `.claude/skills/retire-audit/SKILL.md`: what to do with the unreachable code lane 1 finds
