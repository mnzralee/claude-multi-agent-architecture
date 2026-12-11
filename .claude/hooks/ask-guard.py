#!/usr/bin/env python3
"""
ask-guard: PreToolUse hook for the AskUserQuestion tool. Opt-in: see docs/HOOKS-OPT-IN.md.

Why: a question put to the owner during quiet hours, while a workflow round is in flight, blocks the orchestrator
until the owner wakes (a measured incident: one question held a session for 10.3 hours) and the round waits with
it. The rule is to write the question with its default into the plan or the round's contract and continue. This hook
holds the question during quiet hours and says so.

DENY: all of these hold together.
  1. It is quiet hours. ASK_GUARD_QUIET_HOURS is "START-END" in whole hours, END exclusive (default 22-7, so 22:00
     to 06:59); a range may wrap past midnight. The clock is read in ASK_GUARD_TZ (an IANA zone name; default: the
     system zone). ASK_GUARD_NOW, an ISO 8601 time with an offset, overrides the clock for the acceptance table.
  2. A round is in flight. The runs folder is <dirname of transcript_path>/<session_id>/subagents/workflows
     (ASK_GUARD_RUNS_DIR overrides it). A run is in flight only when BOTH hold: its journal.jsonl has more
     `started` lines than `result` plus `failed` lines, AND an agent-*.jsonl in the same folder was written in the
     last 20 minutes. A count imbalance alone also reads a finished run that lost one result line as running, and
     would hold every quiet-hours question for good.
  3. The question is not exempt: the joined question text matches none of the QUIET_EXEMPT pattern below (the one
     list; not repeated here) and does not begin `urgent:`.
Anything else passes: a daytime question, a quiet-hours question with no run in flight, an exempt question.

QUIET_EXEMPT is an exemption list: the questions the quiet-hours hold never holds, matched by keyword on the text. It
is not the definition of an owner-class decision, which is the set of decision kinds in
.claude/skills/deliver/references/round.md section 1 (a money destination, a control, a credential, a production
action, a contradiction with a binding rule, or a UI choice). A UI choice or a control matches no word of the list
unless its text happens to carry one, so during quiet hours it is held: its question is written with its default into
the plan or the round's contract, and the work that depends on it waits for the owner's quoted answer.

Output follows the PreToolUse schema used by git-guard.py: hookSpecificOutput with permissionDecision "deny" and a
permissionDecisionReason. A passing question prints nothing and exits 0, so the normal permission flow applies.
FAIL OPEN: a missing transcript_path, an unreadable folder, an unknown zone, malformed input or any internal error
prints nothing.
"""

import glob
import json
import os
import re
import sys
import time
from datetime import datetime
from zoneinfo import ZoneInfo

DEFAULT_QUIET_HOURS = (22, 7)
YOUNG_SECONDS = 20 * 60
# QUIET_EXEMPT is the set of questions the quiet-hours hold never holds (an exemption list, not the definition of an
# owner-class decision: round.md section 1 gives that). A UI choice or a control is held during quiet hours, and the
# work that depends on it waits for the owner's quoted answer. Short words take word boundaries (as substrings, down
# and lock match countdown, clock and block, which would let ordinary UI questions through the hold); every other word
# matches as a substring, which errs toward letting a question through. drop stays a substring and still matches
# dropdown, for the same reason.
QUIET_EXEMPT = re.compile(
    r"credential|password|passphrase|secret|token|\bkeys?\b|\.env|rotate|revoke|sudo|staging|preprod|release"
    r"|production|\bprod\b|deploy|promote|rollback|kubectl|outage|incident|\bdown\b|push|\blocks?\b|delete|destroy"
    r"|drop|truncate|reset|force|purge|wipe|erase|remove|\brm\b|overwrite|irreversib|destructive|migrat|database"
    r"|schema|personal data|privacy|admin|approv|permission|grant|rbac|money|payment|transfer|refund|payout|withdraw"
    r"|\bfee\b|pause", re.I)
HOLD = ("ask-guard: it is {clock} ({zone}), inside quiet hours, and a round is in flight ({runs}). Write the question "
        "with its recommended default into the plan or the round's contract and continue with OTHER work. Never act "
        "on a default for a destructive, irreversible, credential, production, admin or money action, a control, a "
        "contradiction with a rule or a UI choice: the work that depends on it waits for the owner's quoted answer. "
        "A question that cannot wait (an outage, an incident, a live safety issue) is asked again beginning with "
        "urgent:.")


def zone():
    """The configured zone, or None for the system zone. An unknown name raises, and the hook fails open."""
    name = os.environ.get("ASK_GUARD_TZ", "").strip()
    return ZoneInfo(name) if name else None


def local_now():
    tz = zone()
    stamp = os.environ.get("ASK_GUARD_NOW", "").strip()
    moment = datetime.fromisoformat(stamp) if stamp else datetime.now(tz)
    return moment.astimezone(tz)


def quiet_hours():
    """(start, end) whole hours, end exclusive; the default when the variable is unset or malformed."""
    hit = re.fullmatch(r"\s*(\d{1,2})\s*-\s*(\d{1,2})\s*", os.environ.get("ASK_GUARD_QUIET_HOURS", ""))
    if not hit:
        return DEFAULT_QUIET_HOURS
    start, end = int(hit.group(1)), int(hit.group(2))
    return (start, end) if start <= 23 and end <= 24 and start != end else DEFAULT_QUIET_HOURS


def is_quiet(hour):
    start, end = quiet_hours()
    return start <= hour < end if start < end else (hour >= start or hour < end)


def runs_folder(payload):
    override = os.environ.get("ASK_GUARD_RUNS_DIR", "").strip()
    if override:
        return override
    transcript = payload.get("transcript_path")
    if not isinstance(transcript, str) or not transcript:
        return None
    session = payload.get("session_id") or os.path.splitext(os.path.basename(transcript))[0]
    return os.path.join(os.path.dirname(transcript), str(session), "subagents", "workflows")


def open_seats(journal):
    """started minus (result plus failed) lines of one journal; an unreadable line counts for nothing."""
    balance = 0
    with open(journal, encoding="utf-8", errors="replace") as f:
        for line in f:
            try:
                kind = json.loads(line).get("type")
            except (ValueError, AttributeError):
                continue
            balance += (kind == "started") - (kind in ("result", "failed"))
    return balance


def has_young_transcript(run):
    now = time.time()
    return any(now - os.path.getmtime(path) < YOUNG_SECONDS for path in glob.glob(os.path.join(run, "agent-*.jsonl")))


def runs_in_flight(folder):
    live = []
    for journal in sorted(glob.glob(os.path.join(folder, "wf_*", "journal.jsonl"))):
        run = os.path.dirname(journal)
        if open_seats(journal) > 0 and has_young_transcript(run):
            live.append(os.path.basename(run))
    return live


def question_text(tool_input):
    questions = tool_input.get("questions")
    if not isinstance(questions, list):
        return ""
    return " ".join(str(q.get("question", "")) for q in questions if isinstance(q, dict))


def hold_reason(payload):
    """The deny reason for a held question, or '' when it passes."""
    if payload.get("tool_name") not in (None, "AskUserQuestion"):
        return ""
    now = local_now()
    if not is_quiet(now.hour):
        return ""
    text = question_text(payload.get("tool_input") or {})
    if QUIET_EXEMPT.search(text) or text.lstrip().lower().startswith("urgent:"):
        return ""
    folder = runs_folder(payload)
    live = runs_in_flight(folder) if folder and os.path.isdir(folder) else []
    if not live:
        return ""
    return HOLD.format(clock=now.strftime("%H:%M"), zone=now.tzname() or "local time", runs=", ".join(live))


def main():
    try:
        reason = hold_reason(json.loads(sys.stdin.read()))
    except Exception:  # fail open: a broken guard must never swallow a question silently or crash the turn
        return 0
    if reason:
        print(json.dumps({"hookSpecificOutput": {
            "hookEventName": "PreToolUse",
            "permissionDecision": "deny",
            "permissionDecisionReason": reason,
        }}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
