#!/usr/bin/env python3
"""
Acceptance table for .claude/hooks/ask-guard.py.

Pipes PreToolUse JSON into the hook and compares the decision with the table.
"allow" means the hook printed nothing (the normal permission flow applies).
Every case builds its own throwaway session folder under HOOK_TEST_TMP (default: the
system temp dir), in the layout the hook reads
(<transcript dir>/<session>/subagents/workflows/wf_*), never in the real ~/.claude. The
clock comes from ASK_GUARD_NOW and the zone from ASK_GUARD_TZ (set to UTC here), so no case
depends on the hour or the machine zone the table runs at. ASK_GUARD_QUIET_HOURS is left
unset, so the default 22-7 window is what the table proves.

Usage: python3 test_ask_guard.py [path/to/ask-guard.py]
Exit:  0 all cases pass, 1 any case fails, 2 the hook or the fixture could not be found.
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
HOOK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "ask-guard.py")
SESSION = "sess-0001"
ZONE = "UTC"                               # ASK_GUARD_TZ for every case
NIGHT = "2026-11-08T01:30:00+00:00"        # 01:30 in the configured zone
NIGHT_OFFSET = "2026-11-08T03:30:00+02:00" # the same instant written with another offset: still 01:30
DAY = "2026-11-08T11:00:00+00:00"
PLAIN = "Should the list sort newest first?"
EXEMPT = "Which credential should the deploy use?"
URGENT = "urgent: which sort order do you want now?"
HOUR = 3600
# One row per alternative of the hook's QUIET_EXEMPT pattern, written out here and never imported from the hook, so
# deleting any word from the hook turns its row red. Each is asked at night with a round in flight: want allow.
WORDS = [
    "credential", "password", "passphrase", "secret", "token", "key", "keys", ".env", "rotate", "revoke", "sudo",
    "staging", "preprod", "release", "production", "prod", "deploy", "promote", "rollback", "kubectl", "outage",
    "incident", "down", "push", "lock", "locks", "delete", "destroy", "drop", "truncate", "reset", "force", "purge",
    "wipe", "erase", "remove", "rm", "overwrite", "irreversible", "destructive", "migration", "migrate", "database",
    "schema", "personal data", "privacy", "admin", "approve", "approval", "permission", "grant", "rbac", "money",
    "payment", "transfer", "refund", "payout", "withdraw", "fee", "pause",
]
# Ordinary UI questions that contain a short word only inside a longer one (keyboard, form, product, countdown,
# clock): the short words take word boundaries, so these are held during quiet hours like any plain question.
BOUNDARY = [
    "Should keyboard focus start on the search field?",
    "Should the form confirm before it closes?",
    "Is the product card shown first?",
    "Should the countdown show seconds?",
    "Should the clock show seconds?",
]
HOLD_CARRIES = ["OTHER work", "never act on a default", "urgent:"]


def journal(started, results, failed=0):
    """Journal lines of a run: a launch, `started` seats begun, `results` returned, `failed` ended in failure."""
    lines = [{"type": "launched"}]
    lines += [{"type": "started", "agentId": "a%d" % k} for k in range(started)]
    lines += [{"type": "result", "agentId": "a%d" % k} for k in range(results)]
    lines += [{"type": "failed", "agentId": "a%d" % (results + k)} for k in range(failed)]
    return "\n".join(json.dumps(line) for line in lines) + "\n"


def build_session(base, runs):
    """A transcript path and the runs folder; runs is [(wf name, journal text, transcript age)]."""
    workflows = os.path.join(base, SESSION, "subagents", "workflows")
    os.makedirs(workflows)
    for name, text, age in runs:
        run = os.path.join(workflows, name)
        os.makedirs(run)
        with open(os.path.join(run, "journal.jsonl"), "w", encoding="utf-8") as f:
            f.write(text)
        seat = os.path.join(run, "agent-aaaa.jsonl")
        with open(seat, "w", encoding="utf-8") as f:
            f.write("{}\n")
        stamp = time.time() - age
        os.utime(seat, (stamp, stamp))
    return os.path.join(base, SESSION + ".jsonl"), workflows


def payload_for(question, transcript):
    payload = {"hook_event_name": "PreToolUse", "tool_name": "AskUserQuestion", "session_id": SESSION,
               "tool_input": {"questions": [{"question": question, "header": "Ask", "options": []}]}}
    if transcript:
        payload["transcript_path"] = transcript
    return payload


def run_hook(stdin_text, env_extra):
    env = {k: v for k, v in os.environ.items() if not k.startswith("ASK_GUARD_")}
    env["ASK_GUARD_TZ"] = ZONE
    env.update(env_extra)
    proc = subprocess.run([sys.executable, HOOK], input=stdin_text, capture_output=True, text=True,
                          timeout=15, env=env)
    out = proc.stdout.strip()
    if proc.returncode != 0:
        return "error", proc.stderr.strip()[:160]
    if not out:
        return "allow", ""
    spec = json.loads(out)["hookSpecificOutput"]
    return spec["permissionDecision"], spec.get("permissionDecisionReason", "")


def adder(base, table):
    """add(...) appends one row to table; its session folder is built under base."""
    def add(name, now, runs, question, want, carries=(), with_transcript=True):
        transcript, _ = build_session(tempfile.mkdtemp(dir=base), runs)
        stdin = json.dumps(payload_for(question, transcript if with_transcript else None))
        table.append((name, stdin, {"ASK_GUARD_NOW": now}, want, list(carries)))
    return add


def word_cases(base):
    """One row per exempt word (allow) and per boundary question (deny), all at night with a round in flight."""
    table = []
    add = adder(base, table)
    live = [("wf_live-0001", journal(1, 0), 30)]
    for word in WORDS:
        add("night, in flight, exempt word '" + word + "' passes", NIGHT, live,
            "May I " + word + " it before morning?", "allow")
    for question in BOUNDARY:
        add("night, in flight, ordinary question is held: " + question, NIGHT, live, question, "deny",
            ["wf_live-0001"])
    return table


def cases(base):
    """(name, stdin text, env, want, texts the deny reason must carry)."""
    live = [("wf_live-0001", journal(1, 0), 30)]                 # one seat open, transcript 30 s old
    finished = [("wf_done-0002", journal(5, 4), 3 * HOUR)]       # a lost result line, transcript 3 h old
    settled = [("wf_fail-0003", journal(2, 1, 1), 30)]           # every seat returned or failed, transcript young
    table = []
    add = adder(base, table)

    add("night with a round in flight is held", NIGHT, live, PLAIN, "deny", ["wf_live-0001"] + HOLD_CARRIES)
    add("night with no run at all passes", NIGHT, [], PLAIN, "allow")
    add("day with a round in flight passes", DAY, live, PLAIN, "allow")
    add("night, in flight, exempt text passes", NIGHT, live, EXEMPT, "allow")
    add("night, in flight, urgent prefix passes", NIGHT, live, URGENT, "allow")
    add("night with a finished run (lost result line) passes", NIGHT, finished, PLAIN, "allow")
    add("night with every seat returned or failed passes", NIGHT, settled, PLAIN, "allow")
    add("night with no transcript_path passes", NIGHT, live, PLAIN, "allow", with_transcript=False)
    table.append(("malformed stdin passes", "this is not json", {"ASK_GUARD_NOW": NIGHT}, "allow", ""))
    add("the clock is read in the configured zone, whatever offset it carries", NIGHT_OFFSET, live, PLAIN,
        "deny", ["01:30", ZONE])
    folder = tempfile.mkdtemp(dir=base)
    _, workflows = build_session(folder, live)
    table.append(("the runs folder can be overridden", json.dumps(payload_for(PLAIN, None)),
                  {"ASK_GUARD_NOW": NIGHT, "ASK_GUARD_RUNS_DIR": workflows}, "deny", ["wf_live-0001"]))
    return table


def main():
    if not os.path.isfile(HOOK):
        print("HOOK NOT FOUND: " + HOOK)
        return 2
    try:
        base = tempfile.mkdtemp(prefix="ask-guard-", dir=os.environ.get("HOOK_TEST_TMP") or None)
    except OSError as err:
        print("FIXTURE FAILED: " + str(err))
        return 2
    failures = 0
    table = cases(base) + word_cases(base)
    for name, stdin, env, want, carries in table:
        got, reason = run_hook(stdin, env)
        ok = got == want and (want != "deny" or ("ask-guard" in reason
                                                 and all(text.lower() in reason.lower() for text in carries)))
        failures += 0 if ok else 1
        print(("PASS " if ok else "FAIL ") + name + ": want " + want + ", got " + got
              + ("" if ok else " :: " + reason[:200]))
    shutil.rmtree(base, ignore_errors=True)
    print(str(len(table) - failures) + " of " + str(len(table)) + " cases pass")
    return 0 if failures == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
