---
paths:
  - ".claude/skills/**"
  - ".claude/workflows/**"
  - ".claude/plans/**"
  # [CUSTOMIZE: add your host and build script folders, for example "scripts/**"]
---

# Fan-Out Budget

> Every number of the concurrency policy (the agent cap, the token budget, the lease mechanism and the host-capacity command) lives in ONE place: `.claude/skills/deliver/references/dispatch.md`, section `## Fan-out budget`. This rule restates none of them. It carries the evidence and the method behind that section. Where the two seem to disagree, the anchor wins.
>
> Path-scoped deliberately: it is long, the always-loaded tier is a budget (`.claude/rules/context-budget.md`), and this rule matters only where fan-outs are written.

## The incident this exists to prevent

**A shared development host livelocked for hours.** Load average **138 on 16 cores**, an 8.6x oversubscription, with **12 GiB pushed into swap** on a 60 GiB host.

The host never rebooted (`uptime` showed 9 days throughout) and the cluster rode it out: the node stayed `Ready`, and the only pods not Running were days old and unrelated. **So nothing in the cluster recorded the outage.** No alert fired, no restart counted, no probe failed. The only casualties were every human and agent trying to work, for hours.

That is the first lesson, and it reaches well past this rule: **an outage that harms only the people using a system may leave no trace in the system.** If you look for it in the cluster afterwards, you will conclude nothing happened.

## The cause was composition, not a runaway process

No single process misbehaved. Measured at the peak: **10 `claude` processes and 57 `node`**. The arithmetic that produced them:

| Layer | Bound | Composes? |
|---|---|---|
| One workflow | `min(16, cores - 2)` = 14 agents | Correct in isolation |
| Five concurrent workflows | 5 x 14 = up to 70 | **No.** The cap was per workflow |
| Each agent's children | test runner, type checker, bundler, cluster CLI, container builds | **No.** Unbounded |
| Two Claude sessions | each assumed the whole box | **No.** No shared budget existed |

Every layer was individually defensible. The product was 8.6x.

**The project already knew.** One service's CLAUDE file stated that its pre-push gate was bounded by a concurrency of 4 and a `MemoryMax` scope "because an unbounded fan-out livelocks the box". That knowledge was attached to ONE command and never generalized, so it protected that command and nothing else.

---

## The rules

### 1. Measure before you fan out, and subtract what is already running

Read host capacity with the anchor's host-capacity command (`[CUSTOMIZE: host capacity check]`, item 3 of the anchor) before dispatching a workflow, before a parallel build, and before any `parallel()` over more than a handful of items. A reading that could not be taken counts as saturated.

The number that matters at dispatch time is a budget that **subtracts what is already running**, which is precisely the arithmetic `cores - 2` gets wrong: `cores - 2` re-grants the entire box to every caller that asks.

**Budget per workload class, and using the wrong class is the mistake to avoid.** One formula once governed two unlike things. Measured with three sessions and a thirteen-lane wave live: `vmstat` showed `us=7 sy=4 id=88 wa=0` while every `claude` and `node` process summed to 47% of 1600%, and the cap still read 5.

- **An agent lane is network-bound**: blocked on a model round-trip, it cost about **0.09 cores**. The old formula assumed 2, about 20x out, and that was the sole binding term.
- **A verify run is CPU-bound** (a full build, a full test sweep, a container build), and a couple of cores each is fair for it.

A capacity command that serves both classes must refuse an unrecognized class rather than default, because a typo that granted the LARGER budget is the one failure it must not have. Load average misleads for the agent class: it counts runnable AND uninterruptible processes, so an agent's brief spikes smear across the one-minute window into what reads as sustained demand (observed: `r=7` in one sample against 88% idle). Every saturation refusal (load ratio, swap rate, memory floor) applies to both classes; the split only decides how finely healthy headroom divides.

### 2. Rounds run in parallel only inside the cap, and only in separate areas

Five workflows running at once caused the incident above. Rounds may run in parallel, within the anchor's cap (item 1), bounded by:

- the budget, read alone in its own tool call before each launch, never in the same parallel batch as the launch it gates;
- a lease per round (rule 6, and the anchor's item 5);
- isolation: no two rounds share a repository working tree or a file.

Overlapping work must fit the budget as measured, not as estimated. The token budget projection (the anchor's item 4) remains the check that the rounds in flight can finish.

### 3. Bound the consumer, because measurement is advice and a scope is enforcement

Nothing in rule 1 can stop a caller that does not ask. The kernel can. Run anything that fans out internally (a full verify, a monorepo task runner, a container build, a full test sweep) inside a resource scope:

```bash
systemd-run --user --scope -p CPUQuota=[CUSTOMIZE: CPU quota] -p MemoryMax=[CUSTOMIZE: memory cap] \
  -p MemorySwapMax=[CUSTOMIZE: swap cap] -- <command>
```

Confirm the host supports it first: `systemctl --user is-system-running` reports `running`, and a scope with a `MemoryMax` starts cleanly. On a host without user systemd, `[CUSTOMIZE: your equivalent, for example a container with CPU and memory limits]`.

**`$(...)` carries plain words only.** If your capacity tool prints a scope command for the caller to run through command substitution, know that substitution splits the printed line on whitespace and expands globs, but never reads quotes again. A measured case: a gate wrapped as `sh -c 'cd <clone> && sh <pre-push hook>'` ran as the words `sh -c cd ...`, which exited 0 having run nothing, and the report read exit 0 for a gate that never ran. So:

- a print-for-substitution form must refuse any argument holding whitespace, a quote, a backslash or a glob character, and on refusal print nothing on stdout, so the empty `$(...)` fails loudly;
- a command that needs quotes runs through a form that executes inside the scope directly, quotes intact, with its exit status passed through.

**Every gate prints a count of what ran** (tests, files) beside its exit line. An exit code alone cannot tell a gate that passed from one that ran nothing.

### 4. Swap RATE is a signal. Swap OCCUPANCY is not

The first version of the guard behind this rule gated on how MUCH swap was in use. Within the hour that proved wrong, and the correction is the more useful half of this rule.

Occupancy is a **high-water mark**. After the livelock the box held 12.3 GiB of swapped pages while 44.6 GiB of RAM sat available, so nothing had any reason to fault them back in. Measured drain: **0.3 GiB in twenty minutes**, roughly thirteen hours to clear. The guard would have reported red for thirteen hours on a box that was, by then, idle. A permanently red gate carries exactly as much information as a permanently green one, and this one had already been adopted by a peer session before the error surfaced.

Thrashing is a **rate**: pages moving right now (`vmstat` `si` and `so`). Measured on the recovering box, occupancy sat pinned at 12.3 GiB while the rate swung from 7,520 KiB/s in one interval to 2 KiB/s in the next. Only the rate separates a box under real memory pressure from a box carrying cold pages nobody wants back. Print occupancy, because a human should see it; never make it a verdict.

**The general lesson, which outlives this guard: before gating on a metric, ask whether it can go DOWN on its own.** A metric that only ratchets up will pin your gate red forever after one bad event. Rates recover; levels do not.

### 5. Cross-session courtesy is not a mechanism, so say so

Two Claude sessions cannot see each other's fan-out. An advisory budget that neither session is required to consult is worse than none: it reads like a control. Announce heavy work to peer sessions before starting it (over `SendMessage` where your setup has it, the same protocol used for shared files), so a peer about to run a large review board can wait. Then do rule 6, because announcing is not enough.

### 6. Claim the capacity with a lease, because a reading is not a claim

Rule 5 was once followed exactly and the box still went to 1.59x per core. Both sessions announced. Both measured first. Both were told the same healthy number. One dispatched ten lanes, the other four. **Neither did anything wrong, and that is the point.** Each reading was correct WHEN TAKEN. **A budget is a reading of the present; a dispatch is a claim on the future.** Two callers reading the same true number both spend it. That is a time-of-check-to-time-of-use gap on a shared resource: check, then act, with the world free to move in between. Announcing narrows the window; it cannot close it.

What it cost was TRUST rather than the host: a heavy verify began failing on a 5000 ms test timeout for a spec that needs 844 ms on a quiet box, and on a worker that failed to terminate after all 17 files and 182 tests PASSED. Both reds were about the box. In an exit code, both were indistinguishable from a defect.

**So take a lease** (the mechanism is the anchor's item 5, `[CUSTOMIZE: lease store]`): a record naming the units you have claimed, which every later reader subtracts. Whatever the mechanism, use the braced guard form:

```bash
LEASE=$([CUSTOMIZE: reserve command] ) || { echo "no capacity; run serially"; exit 1; }
# ... dispatch ...
[CUSTOMIZE: release command] "$LEASE"
```

**The `||` is mandatory, and the first documented version of this line omitted it.** A peer found the hole within the hour by TESTING the refusal path rather than reading it. Command substitution captures stdout only and the exit status is lost unless the caller checks it, so on a busy box the refusal (loud on stderr, exit 1) went unread and the caller dispatched anyway. A contract that only works when the caller reads the prose is not a contract, so the mechanism must be hardened too:

- **A refusal prints NOTHING on stdout.** An earlier version printed `0`, which handed an unchecked caller a plausible token. An empty token fails loudly at release; a `0` fails silently at dispatch and then reports a clean teardown.
- **Releasing an empty id is an error** with an explanation, because an empty id is exactly what a shell produces when a refused reserve was captured anyway.
- **Releasing an unknown id says nothing was released** rather than printing a value that reads like success. Not fatal: a lease can legitimately have expired.
- **A lease store the tool cannot create, read, write or release is a hard error** with nothing on stdout and the fix named on stderr. A dead lease it cannot reap is a warning only, and the run carries on.

**`|| echo` is not a guard, and it is the form you will reach for.** A measured case: the author of this very guidance, within hours of editing it, typed `LEASE=$(...) || echo "no lease"` from memory with the work on the next line. That prints and continues. The reserve had genuinely been refused (the heavy budget was 0, held by the same author's own audit lease), "no lease" appeared on screen, and an eight-minute, sixteen-segment gate then ran on a box with no headroom. The mechanism worked exactly as designed; the only defect was the caller walking past its answer. **Copy the braced form; never retype it from memory.** A refusal that is loud in a channel nobody branches on is a refusal nobody heard.

Properties a lease mechanism needs, each learned from a failure:

- **Sum leases in cores and GiB, not per class.** Ten agent lanes and one heavy verify compete for the same silicon. A per-class subtraction lets a heavy caller ignore a fleet that is already saturating the machine, which is the composition failure this rule is about.
- **Self-heal**: a lease past its safety expiry is dead. The failure mode of a reservation system is a stuck lease wedging the box forever, which is worse than the problem it solves.
- **Tie a lease to an owner process only when that process outlives the work.** A shell script's own PID, paired with an exit trap, lets a killed run release its own lease. From an agent driving discrete tool calls, every command is its own shell, so the PID exits the instant the reserve returns: the lease is reaped within seconds, the release later finds nothing, and **the next reader is told there is full headroom**. It fails silently and in the harmful direction. Omit the owner and let the expiry govern. The mechanism was not broken; its precondition ("a caller that knows a long-lived PID") was false, and reading a mechanism description as a prescription was the mistake.
- **An expired lease reads as ABSENT, not stale.** Measured: a workflow outlived its own lease, seven agents still running while the lease list said nothing was held and the budget read full. Absent is indistinguishable from nobody working, so the reading is confident and wrong in the direction that causes the incident. The remedy is not a longer expiry (that trades this hole for the stuck-lease one): **renew on a long job** in place (same id, new expiry, no release first, no host reading needed), and when the renew says the lease is no longer live, take a new one with the braced form. The expiry is a safety limit, never an estimate of how long the work takes.
- **It is cooperative, and says so.** A caller that never asks is unaffected. But a caller that asks now sees what its peers have taken, which is the difference between courtesy and coordination.
- **A headcount without a duration is half the information.** Ten lanes for four minutes and ten for forty are the same number and different decisions for a peer. Put the shape of the work in the lease label, for example `--label='wave-2: 10 lanes, tdd+verify, ~20min'`. A convention, written here as one.
- **Seats never take or release a lease**; the orchestrator does, per round (anchor item 5). Leases are summed across classes, so a seat reading its own heavy budget subtracts its own round's lease and can read 0 against its own claim.
- An override that ignores leases restores the present-tense reading, which is a reading of capacity other callers are already committed to consuming. Use it only to diagnose.

---

## Checklist before any fan-out

- [ ] The host-capacity reading (anchor item 3) was taken this minute, alone in its own call, and did not say saturated or could-not-measure.
- [ ] The agent count is within the anchor's cap (item 1) and within the measured budget for the right workload class.
- [ ] A lease was taken with the braced `||` form for what you are about to dispatch, and you know how you will release it (and renew it, if the job may outlive the expiry).
- [ ] No other round shares this round's working tree or any of its files.
- [ ] A peer session, if any, has been told.
- [ ] Anything that fans out internally runs inside a resource scope (rule 3), through a form that keeps its quotes.
- [ ] Swap RATE is low. Neither low load nor low swap OCCUPANCY is recovery on its own.

---

## Related

- `.claude/skills/deliver/references/dispatch.md`, section `## Fan-out budget`: the one home of every number this rule refers to
- `.claude/rules/ai-orchestration-decision-gate.md`: Gate 4, state the agent count and cost before a fan-out
- `.claude/rules/context-budget.md`: the other finite resource, and why this rule is path-scoped
- `.claude/skills/ralph-loop/SKILL.md`: bounded iteration, of which this is the resource dimension
- `docs/HOOKS-OPT-IN.md`: `dispatch-guard.py`, which refuses a dispatch with no model and cites the anchor
