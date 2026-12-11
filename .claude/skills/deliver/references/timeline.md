# Timeline ledger, deadlines and monitoring

Read at phase 3 and at every round boundary. `L=.claude/skills/deliver/scripts/ledger.mjs`.

## 1. The ledger

`$STATE/TIMELINE.json` is a JSON array. The 14 required keys:

`id`, `kind` (package or milestone), `title`, `owner`, `depends_on`, `planned_start`, `planned_end`, `p50_end`, `p80_end` (the deadline), `status` (starts with OPEN, ACTIVE, BLOCKED or DONE; a DONE status may carry its commit SHA, as in `DONE <40-hex>`), `actual_start`, `actual_end` (null until known), `slip_days`, `forecast_history`.

Optional keys, each validated when present: `lane`, `phase`, `tier` (S, F, P, I, M), `acceptance` (AC ids), `contracts` (contract ids), `evidence` (SHAs or paths), `layers` (which triggers the trace file), `ui_contract` (which triggers the approval check), `external`, `external_reason`, `repo`, `train`, `stage`, `size`, `critical`.

Timestamps are UTC in the form `2026-10-20T06:51Z` (seconds optional), read from `date -u` and never typed (lesson L-016). `node $L check $STATE/TIMELINE.json; echo "EXIT=$?"` exits 1, with each defect on stderr, on: unparsable JSON; a missing required key; a value of the wrong type or form; a `depends_on` id that does not exist, a self-dependency or a cycle; a planned or actual end before its start; a p50_end before planned_start; a p80_end earlier than its p50_end; a duplicate id; and the external rule below. It checks values, never only key names.

## 2. External work cannot be compressed

An item is external when its owner is `owner`, `ops` or `external` (`EXTERNAL_OWNERS` in `scripts/lib/timeline.mjs`, `[CUSTOMIZE]`), or when `external` is true. If the key is present it must agree with the owner: `check` exits 1 when the owner is one of those and `external` is false, or when `external` is true and the owner is orchestrator. External items keep their stated durations through every re-forecast, whatever the lane count, and the owner report lists those on the critical path as supplies needed. More lanes absorb only non-external slip.

## 3. Slip and re-forecast

`node $L slip $STATE/TIMELINE.json; echo "EXIT=$?"` computes, for each item not DONE, the days past p80_end (and for DONE items, actual_end against p80_end), and exits 1 when an item on the critical path has slipped. The critical path is the items marked `critical: true`, or, when none is marked, the chain of latest-finishing dependencies back from the latest p80_end. Durations are elapsed days on the estimate's calendar.

Re-forecast triggers: a critical-path slip above 0; an approved change request; an external item that resolves or blocks; every third round. `node $L forecast $STATE --reason <trigger>; echo "EXIT=$?"` propagates actuals through `depends_on`: each open item starts no earlier than its dependencies' new ends and keeps its own P50 and P80 durations, nothing open ends before now, and every moved item gains `{ at, reason, p50_end, p80_end }` in forecast_history. This is a deterministic propagation, not a Monte Carlo run. When the programme has a Monte Carlo estimate script (`[CUSTOMIZE: path, if any]`), the program lead re-runs it after `forecast` on every third re-forecast and quotes both results. A re-forecast moves dates, or scope through change control; it never removes a gate, a test level or the closure gate.

The token seed for a lane with no BUDGET.jsonl rows yet is `SEED_MEANS` in `scripts/lib/budget.mjs` (mean processed tokens per round, measured in one programme; `[CUSTOMIZE]` once your own rows exist).

## 4. Monitoring

A scheduler exists in the harness: CronCreate schedules a prompt in this session (session-only; recurring jobs expire). At session start the program lead creates one recurring job, for example `7 4 * * *` (`[CUSTOMIZE: a time early in the owner's working day, in UTC]`), whose prompt runs:

```
node .claude/skills/deliver/scripts/ledger.mjs slip $STATE/TIMELINE.json; echo "EXIT=$?"
node .claude/skills/deliver/scripts/ledger.mjs report $STATE --by cron; echo "EXIT=$?"
```

It is re-created every session and before it expires. `$STATE/STATUS.md`, which `report` rewrites, is the fallback when no session runs; it states which mechanism produced it (`--by cron`, `round` or `session`), the next boundary actions, open leases and the weekly maintenance due date. A slip on a day with no round is therefore reported by the next scheduled run, not at the next round.

## 5. Owner report

Daily from the scheduled run, at every stage gate pass or failure, and immediately on a critical-path slip of more than one day or a new external block. `node $L report $STATE --by <cron|round|session>; echo "EXIT=$?"` writes it; it is never typed from memory. Plain and short: the outcome first; P50 and P80 of the next gate and of GA; what slipped and why; what the owner and operations must supply on the critical path (from the external rule); open BLOCKING and CRITICAL findings.
