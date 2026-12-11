#!/usr/bin/env python3
"""Work-record and living-doc reminder (Stop and SessionStart). Opt-in: not registered by default.

Why this exists
---------------
Two standing obligations in this kit are stated in prose and enforced by nothing:

  1. `.claude/rules/work-records.md`: append to the author's dated journal continuously,
     never batched at the end of the day.
  2. `.claude/rules/anti-entropy.md` rule 8 ("Docs follow the schema, same commit"): the
     living documents (the CLAUDE files, the rules, the ADRs and decision records) are fixed
     in the SAME change that makes them untrue.

Both are remembered rather than checked, so both are obeyed exactly as often as somebody
happens to think of them. This hook makes the omission VISIBLE at the moment it happens,
which is the only point at which it is cheap to fix.

What it measures, and what it deliberately does NOT
---------------------------------------------------
It asks one question of git, never of memory: did CODE commits land today without the
author's dated work record moving today, or without any living document moving today? If
no code landed today it says nothing at all: a hook that speaks on a quiet day teaches
people to ignore it.

It does NOT judge the CONTENT of either. A one-line journal append satisfies it. That is
intentional: this is a presence check, never a content check, and claiming otherwise would
be a control whose detection is narrower than the property it protects. It calls itself a
REMINDER for that reason, and it says so in its own output.

Safety design (this hook can never wedge a session)
---------------------------------------------------
1. NON-BLOCKING. Emits `systemMessage` only (plus `additionalContext` on SessionStart).
   Never sets `continue: false`, never `decision: block`. The turn always ends.
2. LOOP-SAFE. Honors `stop_hook_active`.
3. FAIL-OPEN. Any exception, missing repository or missing git: exit 0, silently.
   A bug here degrades to a no-op, never to a stuck session.
4. READ-ONLY. Reads stdin, runs read-only `git log`, `git --no-optional-locks status`
   and `git submodule status`, and stats files. Writes nothing, takes no index lock.
5. BOUNDED. Every git call carries a timeout, the repository count is capped, and the
   whole run stops scanning once RUN_BUDGET seconds have passed.

Author and journal location
---------------------------
WORK_RECORD_AUTHOR (set it in your local, gitignored settings `env` block) names whose
journal to check. Several sessions often run as one OS user under one git identity, so
authorship is NOT derivable and is never inferred here: with the variable unset the hook
stays silent rather than guessing. That mirrors `.claude/rules/work-records.md`: when the
author is ambiguous, ask before writing anything to a work record.

The journal directory, relative to the project root unless absolute, is the first of:
  1. WORK_RECORD_DIR, when set (an override for any other layout);
  2. docs/workrecords/<author>/  when that directory exists (per-author layout,
     `.claude/rules/work-records.md`);
  3. docs/workrecords/           when that directory exists and holds dated journals
     directly or no author folders (flat layout, the `work-recording` skill and the
     `work-recorder` agent).
The file is <dir>/work-record-YYYY-MM-DD.md. When no candidate directory exists the hook
stays silent: nagging about a path nobody writes to helps no one.

A measured bug in an earlier version of this hook: the expected journal path was built from
the author variable with a different spelling than the directory on disk, so the record
could never be seen as moved and the reminder fired forever. The scratch fixture had been
built from the same wrong assumption as the code, so the positive control passed and
confirmed the bug instead of catching it. Hence: every candidate directory is checked
against disk, and the test writes its fixture paths as literals copied from the rule and
the skill, never derived from this file.

Repositories scanned
--------------------
The project root, every submodule `git submodule status` lists, and any extra repository
named in WORK_RECORD_REPOS (os.pathsep separated; relative to the root unless absolute).
Living documents count in any of them (committed today, or uncommitted and modified today);
the journal is looked for in the root only.
"""
import json
import os
import subprocess
import sys
import time
from datetime import datetime

TIMEOUT = 8          # seconds per git call
RUN_BUDGET = 20      # seconds for the whole scan; repositories left after it are skipped
MAX_REPOS = 50       # root plus discovered and named repositories

# Living documents: files whose job is to stay true as the code moves.
LIVING_NAMES = ("CLAUDE.md",)
LIVING_NAME_PATTERNS = (("CLAUDE-", ".md"),)       # (prefix, suffix) on the file name
LIVING_PREFIXES = (".claude/rules/",)
LIVING_SEGMENTS = ("/adrs/", "/decisions/")
# [CUSTOMIZE: extra living documents of your project, as path substrings, for example
# "PROJECT_CONTEXT.md", "AGENTS.md", "/specs/as-built.md" or the project plan's file name]
LIVING_EXTRA = ()

# Prose that is neither code nor a living document: a commit touching only these is not "code".
NON_CODE_PREFIXES = ("docs/",)
NON_CODE_SUFFIXES = (".md", ".mdx", ".txt")


def git(repo, *args):
    """Read-only git call. Returns stdout lines, or [] on any failure."""
    try:
        out = subprocess.run(
            ["git", "-C", repo, *args],
            capture_output=True, text=True, timeout=TIMEOUT, check=False,
        )
        if out.returncode != 0:
            return []
        return [ln for ln in out.stdout.splitlines() if ln.strip()]
    except Exception:
        return []


def is_living_doc(path):
    name = path.rsplit("/", 1)[-1]
    if name in LIVING_NAMES:
        return True
    if any(name.startswith(p) and name.endswith(s) for p, s in LIVING_NAME_PATTERNS):
        return True
    if path.startswith(LIVING_PREFIXES):
        return True
    rooted = "/" + path
    if any(seg in rooted for seg in LIVING_SEGMENTS):
        return True
    return any(marker in path for marker in LIVING_EXTRA)


def is_work_record(path):
    """Any dated journal, whoever wrote it and in whichever layout."""
    name = path.rsplit("/", 1)[-1]
    return name.startswith("work-record-") and name.endswith(".md")


def is_non_code(path):
    return path.startswith(NON_CODE_PREFIXES) or path.endswith(NON_CODE_SUFFIXES)


def modified_today(path, today):
    try:
        return datetime.fromtimestamp(os.path.getmtime(path)).strftime("%Y-%m-%d") == today
    except OSError:
        return False


def resolve(root, value):
    return value if os.path.isabs(value) else os.path.join(root, value)


def journal_dir(root, author):
    """The journal directory as an absolute path, or None when no candidate exists on disk."""
    override = os.environ.get("WORK_RECORD_DIR", "").strip()
    if override:
        path = resolve(root, override)
        return path if os.path.isdir(path) else None
    per_author = os.path.join(root, "docs", "workrecords", author)
    if os.path.isdir(per_author):
        return per_author
    flat = os.path.join(root, "docs", "workrecords")
    if not os.path.isdir(flat):
        return None
    try:
        entries = os.listdir(flat)
    except OSError:
        return None
    # Flat only when the folder holds dated journals directly or holds no author folders.
    # Author folders without this author's one mean the per-author layout with this
    # author's folder not created yet: silent, rather than nagging about the wrong path.
    has_journal = any(is_work_record(e) for e in entries)
    has_folder = any(os.path.isdir(os.path.join(flat, e)) for e in entries)
    return flat if has_journal or not has_folder else None


def repositories(root):
    """(label, path) for the root, its submodules and the named extra repositories."""
    repos = [(".", root)]
    seen = {os.path.realpath(root)}
    for line in git(root, "submodule", "status"):
        parts = line[1:].split()
        if len(parts) >= 2:
            repos.append((parts[1], os.path.join(root, parts[1])))
    for item in os.environ.get("WORK_RECORD_REPOS", "").split(os.pathsep):
        if item.strip():
            repos.append((item.strip(), resolve(root, item.strip())))
    out = []
    for label, path in repos:
        real = os.path.realpath(path)
        if label != "." and real in seen:
            continue
        seen.add(real)
        if os.path.exists(os.path.join(path, ".git")):
            out.append((label, path))
    return out[:MAX_REPOS]


def main():
    started = time.monotonic()
    raw = sys.stdin.read()
    try:
        payload = json.loads(raw) if raw.strip() else {}
    except Exception:
        payload = {}
    if not isinstance(payload, dict):
        payload = {}

    # Loop safety: the Stop hook already fired and the model is continuing. Say nothing again.
    if payload.get("stop_hook_active"):
        return 0

    root = os.environ.get("CLAUDE_PROJECT_DIR") or payload.get("cwd") or ""
    if not root or not os.path.exists(os.path.join(root, ".git")):
        return 0

    author = os.environ.get("WORK_RECORD_AUTHOR", "").strip()
    if not author:
        return 0  # authorship is not derivable: stay silent rather than guess

    jdir = journal_dir(root, author)
    if jdir is None:
        return 0

    today = datetime.now().strftime("%Y-%m-%d")
    journal_abs = os.path.join(jdir, f"work-record-{today}.md")
    journal_rel = os.path.relpath(journal_abs, root).replace(os.sep, "/")
    jdir_rel = os.path.relpath(jdir, root).replace(os.sep, "/")
    if jdir_rel == ".":
        jdir_rel = ""

    code_repos = {}      # label -> count of code files committed today
    record_moved = False
    living_moved = []

    # An uncommitted append counts: the file exists and was modified today. Presence only.
    if modified_today(journal_abs, today):
        record_moved = True

    for label, path in repositories(root):
        if time.monotonic() - started > RUN_BUDGET:
            break
        committed = git(path, "log", "--since=midnight", "--name-only",
                        "--pretty=format:", "--no-merges")
        # --no-optional-locks: status must not refresh the index or take index.lock, which
        # could collide with another session's git command on a shared checkout.
        pending = [ln[3:].split(" -> ")[-1].strip().strip('"')
                   for ln in git(path, "--no-optional-locks", "status", "--porcelain")
                   if len(ln) > 3]
        prefix = "" if label == "." else label.rstrip("/") + "/"
        n = 0
        for f in committed:
            if is_work_record(f):
                if label == "." and f == journal_rel:
                    record_moved = True
                continue
            if is_living_doc(f):
                living_moved.append(prefix + f)
                continue
            if label == "." and jdir_rel and f.startswith(jdir_rel + "/"):
                continue  # prose in the journal directory
            if is_non_code(f):
                continue
            n += 1
        if n:
            code_repos[label if label != "." else "root"] = n
        for f in pending:
            # An uncommitted living document counts only when it was modified today: a file
            # left dirty last week must not silence the reminder forever.
            if is_living_doc(f) and modified_today(os.path.join(path, f), today):
                living_moved.append(prefix + f)

    if not code_repos:
        return 0  # nothing shipped today: silence is the correct output

    gaps = []
    if not record_moved:
        gaps.append(f"today's work record has NOT moved ({journal_rel})")
    if not living_moved:
        gaps.append("no living document moved today (a CLAUDE file, a rule, an ADR or a "
                    "decision record)")
    if not gaps:
        return 0

    where = ", ".join(f"{r}({n})" for r, n in sorted(code_repos.items()))
    msg = (
        "REMINDER, not a gate. Code landed today in " + where + " but " +
        " AND ".join(gaps) + ". "
        "Append the narrative while the reasoning is fresh (.claude/rules/work-records.md: "
        "never batch at the end of the day) and fix whichever living document your change "
        "made untrue in the same change (.claude/rules/anti-entropy.md rule 8). "
        "This checks PRESENCE only, never content: a one-line append silences it, so it "
        "cannot tell you the writing was any good."
    )
    out = {"systemMessage": msg}
    # On SessionStart the reminder is only useful if it reaches the MODEL's context, not just
    # the terminal: a session about to start writing code is the one that needs to know.
    if payload.get("hook_event_name") == "SessionStart":
        out["hookSpecificOutput"] = {
            "hookEventName": "SessionStart",
            "additionalContext": msg,
        }
    print(json.dumps(out))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:
        sys.exit(0)  # fail-open, always
