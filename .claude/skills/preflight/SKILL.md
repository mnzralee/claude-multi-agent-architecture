---
name: preflight
description: "Run the project's pre-push gates that are fast and cluster-free against YOUR current change before claiming a task COMPLETE. Catches whatever disk gates the hook defines (the fixture's examples: a house-style dash sweep, invented commit hashes in work records, submodule pointers on no remote), in under a minute, instead of at somebody else's push. Gates are derived from the hook at run time, never retyped."
---

# Preflight

Run this before you report a change as COMPLETE, and before you hand work to the orchestrator for committing. It runs the gates of the project's pre-push hook that can finish on this machine without a cluster or a live environment, against the change you are about to claim, and labels every line with the hook's own gate number.

It exists because most red pushes are caught correctly but late: a banned character, a bare hex token in a work record, or an unpushed submodule pointer written in one session and discovered at the next session's push. Preflight moves that discovery to the moment the work is finished.

## Prerequisites

- Node 18 or later, and git.
- A pre-push hook written in the marker convention below, at `.husky/pre-push` by default (`[CUSTOMIZE: your hook path, or pass --hook]`). `scripts/tests/fixtures/pre-push.example` is a working three-gate hook to start from.

## Run it

```bash
# From anywhere inside the checkout (or a submodule of it):
node .claude/skills/preflight/scripts/preflight.mjs -- <every file you changed>
```

Always pass your own files after `--`. Without them, the dash and record gates judge the whole current change of the checkout, which may include other sessions' uncommitted work, and a red there may not be yours. Relative paths resolve from your current directory; a submodule file is named with its prefix (`<submodule>/src/...`).

`P` below is `.claude/skills/preflight/scripts`.

| Need | Command |
|---|---|
| Normal check before COMPLETE | `node P/preflight.mjs -- <files>` |
| See which gates it will run and why | `node P/preflight.mjs --list` |
| Only some gates | `node P/preflight.mjs --only 1,3 -- <files>` |
| A gate reported EXCLUDED that matters for your change | `node P/preflight.mjs --only <N> --timeout 120 -- <files>` |
| Force every gate to be timed again | `node P/preflight.mjs --remeasure -- <files>` |
| Fewer gates at once on a busy host | `node P/preflight.mjs --jobs 1 -- <files>` |
| File list from another tool | `node P/preflight.mjs --paths-from <file>` (NUL or newline separated) |
| Check a proposed hook before it lands | `node P/preflight.mjs --hook <path/to/pre-push> --list` |
| Self-test | `node P/tests/preflight.test.mjs` and `sh P/tests/check-dashes.test.sh` |

The dash sweep is also callable on its own, at commit time or by hand: `sh P/check-dashes.sh --staged`, `--range <base> <sha>`, or `<file>...`.

## The marker convention

preflight retypes nothing. It reads the hook and derives every gate from these patterns:

| In the hook | preflight treats it as |
|---|---|
| `echo "[pre-push] (N/M) label..."` | the start of gate N; the label is printed beside every result |
| `node <script>` or `bash <script>` in the block | a script gate: preflight runs the same command from the same directory |
| `if [ "$rc" -eq K ]; then ... gates_skipped=...` | exit K means "could not look": reported COULD NOT MEASURE, never PASS |
| a block wrapped in `run-cluster-guard.sh`, counting itself in `cluster_gates_skipped`, or whose script names `kubectl`, `helm`, `crictl`, `psql`, `systemctl`, `journalctl` or `sudo` | a cluster gate: SKIPPED, never run |
| a block with no script whose label names a dash sweep | built in: the dash sweep over every copy of your change (path filter read from the block's `grep -zE '...'`) |
| a block with no script whose label names submodule pointers | built in: every checked-out submodule pointer is on a remote-tracking branch |
| `"$PUSH_SHA"`, `"$PUSH_BASE"` passed to a script | HEAD and the upstream commit; any other variable makes the gate COULD NOT MEASURE (`[CUSTOMIZE: the variable names your hook passes]`, constants at the top of `preflight.mjs`) |
| `gate_total=M` | the end of the last block |

The fixture's three example gates show each kind: a dash sweep (built in), submodule pointers on a remote (built in), and commit hashes in work records (a script gate, `[CUSTOMIZE: scripts/check-record-hashes.mjs, your own checker]`).

## Read the result

Every gate gets one line: `gate N  STATUS  seconds  label`.

| Status | Meaning | What you do |
|---|---|---|
| PASS | the gate ran and passed | nothing |
| FAIL | the gate ran and found something | read the lines under it; fix it if it is in YOUR change |
| EXCLUDED | over the per-gate budget (default 30s) or the run deadline (default 55s); it did NOT run | if your change is in that gate's area, run it with `--only N --timeout 120` |
| SKIPPED | a cluster gate; preflight never runs these | nothing; the pre-push hook runs them |
| COULD NOT MEASURE | the gate said it could not look, or the hook passes it a value preflight cannot supply | not a pass; say so in your report |
| NOT APPLICABLE | the gate's directory is not checked out | nothing |

Exit 1 means at least one FAIL. Exit 0 means no FAIL, which is NOT the same as "all gates green": the summary line counts what was skipped, excluded or could not measure, and your report must quote that line, not just the exit code. The line gives the derived total and the chosen count separately, so an `--only` run cannot read as a full one. Exit 2 is a usage error, including an `--only` number the hook does not have and a `--paths-from` file that cannot be read. If preflight itself breaks it prints `preflight DID NOT RUN` and exits 0 so it never blocks you; report that as "preflight did not run", never as a pass.

Which gate catches what, for the three example gates of the fixture hook. Each runs only when your hook declares it; none is a policy of this template. The dash sweep, for instance, enforces a house rule some projects keep (no em or en dashes in prose), and runs only if your hook has a dash-sweep block:

- **The dash sweep**: an em dash (U+2014) or en dash (U+2013) in a changed file, including files inside submodules. Every copy that matters is read: the HEAD blob of a file in an unpushed commit (what the push gate reads), the index blob of a staged file (what your next commit ships) and the file on disk. The finding names the copy, so a dash you removed on disk but left staged or committed is still reported. Replace it with a comma, colon, period or parentheses, in that copy.
- **Submodule pointers**: a submodule pointer in the index that is on no remote-tracking branch. Push the submodule first. If a peer pushed it, `git -C <sub> fetch` and re-run.
- **Record hashes**: a 7 to 40 character hex token in a work record that resolves to no commit. Use the real hash from `git log`, or remove the claim. When you name files after `--`, only the work records you named are handed to this gate (`[CUSTOMIZE: RECORD_GATE and RECORD_PATH in preflight.mjs]`; the default follows `.claude/rules/work-records.md`).

**Ref mode and the working tree.** Preflight judges your change on disk; the push hook judges the pushed commit. When a hook runs a gate with `"$PUSH_SHA"` and, on an exit status meaning "ref mode could not run", runs the same script again without it, preflight runs only that working-tree form and says "judged the working tree" beside the verdict. So an uncommitted change is in scope here, and a green here does not prove the pushed commit is green.

## Rules

1. **A FAIL is not proof the defect is yours.** The script gates read the whole working tree, which may carry other sessions' work. Open the named path. If it is not in your change, report it as "red, not mine: <path>" and leave the file alone. Never fix, commit, stash or delete another session's file to clear your own run.
2. **Never weaken a gate to get green.** No baseline regeneration, no `--write-baseline`, no narrowing of an acceptance. A ratchet that goes red on your change means your change added debt.
3. **Preflight is not the pre-push gate.** It runs the fast disk gates only. The cluster gates, and anything EXCLUDED, still run at push time.
4. **Quote the summary line in your COMPLETE report**, verbatim, with the command you ran. "Preflight passed" without the line is not evidence (`.claude/rules/operating-standard.md`, item 2).

## Cost and host load

The time is bounded, not typical: every gate is killed at 30 seconds (`--timeout`) and the whole run at 55 seconds (`--deadline`), so a run ends in under a minute whatever the host is doing; what varies with load is how many gates finish inside those bounds, which the summary line counts. It runs up to four gates at once (`--jobs`, default 4); lower it on a busy host or when several agents finish at once (`.claude/skills/deliver/references/dispatch.md`, section `## Fan-out budget`). A timing memo in the git directory (`preflight-timings.json`, never committed) excludes for 24 hours any gate that went over budget last time and orders the rest. Do not quote a duration from an earlier run as what yours will take; quote your own summary line, which ends with the seconds it took.

## Related

- `.claude/skills/verification-before-completion/SKILL.md`: the full gate before any COMPLETE claim; preflight is one of its artifacts
- `.claude/skills/commit/SKILL.md`: commit by pathspec after preflight is clean on your files
- `.claude/agents/verifier.md`: runs preflight once per round on the merged range
- `.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md`: why "exit 0" alone is not a pass
- `.claude/rules/git-workflow.md`: the push discipline these gates protect
- `.claude/rules/work-records.md`: where work records live, for the record-hash gate
