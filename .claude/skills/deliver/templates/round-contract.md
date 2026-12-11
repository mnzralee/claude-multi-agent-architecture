# Round contract: <round label>

round: <label>
author: <uiux-designer for a change to a user-facing screen, integration-lead for any other>
version: v<n>
files touched: <every file any lane may edit>

One page, written with noclobber into `$STATE/design/` or the arc's plan folder before any build seat
(`.claude/skills/deliver/references/round.md` section 1, Contract). Builders build to this file: a question it does not
answer is a PAUSE, never a choice, and never an orchestrator ruling mid-build.

## States matrix

| State | Trigger | What the user sees | Focus lands on | AC id |
|---|---|---|---|---|

## Motion

One row per state or change that moves, or "none", bounded by `.claude/rules/hig-design-principles.md` sections 3 and
10 and the project's motion tokens (`[CUSTOMIZE: your design-system canon]`; the token layers of
`.claude/skills/frontend-design-system/references/06-design-tokens.md`). Job is the change the motion explains. Build
with the app's own engine and motion tokens. Optional reference: `.claude/skills/motion-director/SKILL.md` product
mode, its job names (orient, connect, focus, reveal, explain, reward) and its `references/stack.md`; label any value
taken from it proposal.

| State or change | Job | What moves | Property | Duration | Easing (token) | Reduced motion |
|---|---|---|---|---|---|---|

## Sort and order rules

Every list: its order, its tie-break, and where a new item appears.

## Focus and label rules

Arrival focus per step, focus after an error, every accessible name.

## Copy

The project terminology (`[CUSTOMIZE: your glossary]`); every string a catalogued translation key, written as
`namespace.key = text`.

## Data shape

Pasted verbatim from the route and model source, with each file:line, nulls included.

## Touched tests

The test files found by a Grep for the changed modules and their importers, pasted verbatim with the command.

## Mechanism, probes and self-test walk

Required for a contract that is not a screen (a gate, script, harness or service); a screen contract writes "not a
mechanism contract". Name the mechanism each check uses (the parser, loader, counting unit and module cache), then:

| Expected output (count, exit code or printed line) | Derived by (a read-only probe for what the files say; a run at the pins, or BUILDER PROBE, for what code or a harness does) | Probe output or log path |
|---|---|---|

| Planted case | Every check that fires on it | Exit code |
|---|---|---|

No expected output is copied from another tool, an earlier version or a summary, and text carried from an earlier
version is derived again like new text. A read-only probe settles only what the files say. A value that depends on
how code or a test harness runs (a mock and its reset, a token or fixture helper, a seed against an index, an exit
code) is run at the pins in a scratch worktree with the real helpers, its log path in the table, or it is marked
BUILDER PROBE for the builder's red run; it is never asserted from a read (lessons L-017 and L-019). State the
property and the command that proves it rather than the test mechanism wherever the builder can choose the mechanism.
Every gate states its floor: what it prints on zero inputs, on one and on a missing one (lesson L-023). The critic's
seventh attack, derive, recomputes every row (`.claude/workflows/deliver-round.js`, `CONTRACT_ATTACKS`).

## Lanes

| id | agent_type | files (exact paths) |
|---|---|---|

Lanes are pairwise disjoint by exact path; a shared translation file sits in one lane only. Each builder commits its
test alone first, then the change that turns it green (`.claude/rules/tdd-discipline.md`, "The two-commit rule for
agent work"). Lanes that depend on each other say so here, and the launch args carry `"sequential": true` (lesson
L-018).

## Render matrix

`.claude/skills/deliver/references/test-patterns.md`, "Render matrix", the one home of the engines and viewports;
never restate them here.

## Open questions

| # | Question | Recommended default | Who decides (owner or default) | Lanes it holds |
|---|---|---|---|---|

Owner-class (the kinds in `round.md` section 1): a money destination, a control, a credential, a production action, a contradiction with a written project rule or a recorded owner decision, or a UI choice; a UI choice is offered as choices with ASCII previews, and a contract that builds or changes a user-facing screen is owner-class in itself (wireframes to the owner before any build). Every other question is default-class.

## Trailer

The orchestrator appends the lines flush left with `cat >>` after the critique, never the author; no build run launches
until both exist (round.md section 1, step 1). Their shape (indented here so this template never satisfies the check):

    reviewed-by: critic <label> <utc> blocking_or_critical=0
    go: owner <utc> "<quoted answer>" lanes=<ids>
    go: defaults stand <utc> lanes=<ids> held=<question numbers>    (only lanes no open owner-class question touches)
