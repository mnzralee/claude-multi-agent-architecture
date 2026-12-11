#!/usr/bin/env python3
"""
Acceptance table for .claude/hooks/work-record-and-livedoc-gate.py.

Builds throwaway git repositories under HOOK_TEST_TMP (default: the system temp dir), pipes a
Stop or SessionStart event into the hook with CLAUDE_PROJECT_DIR pointed at the fixture, and
compares what it printed with the table. "silent" means the hook printed nothing.

Fixture paths are written here as literal strings copied from `.claude/rules/work-records.md`
(per-author: docs/workrecords/<author>/work-record-YYYY-MM-DD.md) and the `work-recording`
skill (flat: docs/workrecords/work-record-YYYY-MM-DD.md). They are never derived from the
hook's helpers: an earlier version of the hook passed a positive control whose fixture shared
the code's wrong path assumption, and nagged forever in real use.

Every git call is `git -C <dir>` with <dir> asserted to sit inside the fixture folder, with
global and system git config disabled, so nothing here can touch the repository the table runs
from. "Today" is the local date; a run that straddles midnight can fail and should be re-run.

Usage: python3 test_work_record_livedoc_gate.py [path/to/work-record-and-livedoc-gate.py]
Exit:  0 all cases pass, 1 any case fails, 2 the hook or the fixture could not be built.
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
HOOK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "work-record-and-livedoc-gate.py")
AUTHOR = "alice"
TODAY = datetime.now().strftime("%Y-%m-%d")
OLD = (datetime.now() - timedelta(days=5)).strftime("%Y-%m-%dT12:00:00")
BASE = None  # the mkdtemp folder every fixture lives in


def git_env(date=None):
    env = {k: v for k, v in os.environ.items()
           if not k.startswith("GIT_") and not k.startswith("WORK_RECORD_")}
    env.update({
        "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_AUTHOR_NAME": "Test", "GIT_AUTHOR_EMAIL": "test@example.com",
        "GIT_COMMITTER_NAME": "Test", "GIT_COMMITTER_EMAIL": "test@example.com",
    })
    if date:
        env["GIT_AUTHOR_DATE"] = date
        env["GIT_COMMITTER_DATE"] = date
    return env


def inside(path):
    real = os.path.realpath(path)
    return real == BASE or real.startswith(BASE + os.sep)


def git(repo, *args, date=None):
    assert inside(repo), "refusing to run git outside the fixture folder: " + repo
    subprocess.run(["git", "-c", "commit.gpgsign=false", "-c", "protocol.file.allow=always",
                    "-C", repo, *args], check=True, capture_output=True, env=git_env(date))


def write(repo, rel, text="x\n"):
    path = os.path.join(repo, *rel.split("/"))
    assert inside(path), "refusing to write outside the fixture folder: " + path
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def commit(repo, files, date=None, msg="change"):
    for rel in files:
        write(repo, rel, rel + " " + msg + "\n")
    git(repo, "add", "--", *files)
    git(repo, "commit", "-q", "-m", msg, date=date)


def new_repo(name, layout):
    """A repository with one old commit, so `--since=midnight` sees only what a case adds."""
    repo = os.path.join(BASE, name)
    os.makedirs(repo)
    git(repo, "init", "-q", "-b", "main")
    seed = ["src/app.ts"]
    if layout == "per-author":
        seed.append("docs/workrecords/alice/work-record-2000-01-01.md")
    elif layout == "flat":
        seed.append("docs/workrecords/work-record-2000-01-01.md")
    elif layout == "custom":
        seed.append("journal/work-record-2000-01-01.md")
    commit(repo, seed, date=OLD, msg="seed")
    return repo


def run_hook(repo, event="Stop", env_extra=None, payload_extra=None, raw=None):
    env = {k: v for k, v in os.environ.items() if not k.startswith("WORK_RECORD_")}
    env.update({"CLAUDE_PROJECT_DIR": repo, "WORK_RECORD_AUTHOR": AUTHOR,
                "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1"})
    for k, v in (env_extra or {}).items():
        if v is None:
            env.pop(k, None)
        else:
            env[k] = v
    payload = {"hook_event_name": event, "session_id": "s1", "cwd": repo}
    payload.update(payload_extra or {})
    stdin = raw if raw is not None else json.dumps(payload)
    out = subprocess.run([sys.executable, "-I", HOOK], input=stdin, capture_output=True,
                         text=True, env=env, timeout=60)
    return out.returncode, out.stdout.strip()


def build_cases():
    """[(name, want, repo, kwargs, must_contain)]; want is 'fire' or 'silent'."""
    cases = []
    per_author_journal = "docs/workrecords/alice/work-record-%s.md" % TODAY
    flat_journal = "docs/workrecords/work-record-%s.md" % TODAY

    # 1. POSITIVE CONTROL: code committed today, no journal, no living doc (per-author layout).
    r = new_repo("pos-per-author", "per-author")
    commit(r, ["src/app.ts"])
    cases.append(("positive control, per-author layout", "fire", r, {},
                  ["REMINDER, not a gate", per_author_journal, "no living document moved",
                   "root(1)", "PRESENCE only"]))

    # 2. Positive, flat layout: the expected path is the flat one.
    r = new_repo("pos-flat", "flat")
    commit(r, ["src/app.ts"])
    cases.append(("positive, flat layout", "fire", r, {}, [flat_journal]))

    # 3. Positive on SessionStart: the reminder reaches the model's context too.
    r = new_repo("pos-session-start", "per-author")
    commit(r, ["src/app.ts"])
    cases.append(("positive, SessionStart carries additionalContext", "fire", r,
                  {"event": "SessionStart"}, ["additionalContext", "SessionStart"]))

    # 4. Positive, journal moved but no living document: only the living-doc gap is named.
    r = new_repo("pos-living-only", "per-author")
    commit(r, ["src/app.ts", per_author_journal])
    cases.append(("positive, journal moved, no living doc", "fire", r, {},
                  ["no living document moved"]))

    # 5. Positive, WORK_RECORD_DIR override names the custom path.
    r = new_repo("pos-custom-dir", "custom")
    commit(r, ["src/app.ts", "CLAUDE.md"])
    cases.append(("positive, WORK_RECORD_DIR override", "fire", r,
                  {"env_extra": {"WORK_RECORD_DIR": "journal"}},
                  ["journal/work-record-%s.md" % TODAY]))

    # 6. Positive, code only in a submodule found by `git submodule status`.
    sub_src = new_repo("sub-src", "none")
    r = new_repo("pos-submodule", "per-author")
    git(r, "submodule", "add", "-q", sub_src, "svc-orders")
    git(r, "commit", "-q", "-m", "add submodule", date=OLD)
    commit(os.path.join(r, "svc-orders"), ["src/order.ts"])
    cases.append(("positive, code in a discovered submodule", "fire", r, {}, ["svc-orders(1)"]))

    # 7. Positive, code only in an extra repository named by WORK_RECORD_REPOS.
    r = new_repo("pos-extra-repo", "per-author")
    extra = new_repo("pos-extra-repo-sibling", "none")
    commit(extra, ["lib/util.ts"])
    cases.append(("positive, code in a WORK_RECORD_REPOS repository", "fire", r,
                  {"env_extra": {"WORK_RECORD_REPOS": extra}}, ["(1)"]))

    # 8. Negative: no code today (the only commits are five days old).
    r = new_repo("neg-no-code-today", "per-author")
    commit(r, ["src/app.ts"], date=OLD, msg="old work")
    cases.append(("negative, no code today", "silent", r, {}, []))

    # 9. Negative: author unset.
    r = new_repo("neg-author-unset", "per-author")
    commit(r, ["src/app.ts"])
    cases.append(("negative, WORK_RECORD_AUTHOR unset", "silent", r,
                  {"env_extra": {"WORK_RECORD_AUTHOR": None}}, []))

    # 10. Negative: stop_hook_active.
    r = new_repo("neg-stop-active", "per-author")
    commit(r, ["src/app.ts"])
    cases.append(("negative, stop_hook_active", "silent", r,
                  {"payload_extra": {"stop_hook_active": True}}, []))

    # 11. Negative: journal and a living doc moved, per-author layout.
    r = new_repo("neg-done-per-author", "per-author")
    commit(r, ["src/app.ts", per_author_journal, ".claude/rules/api.md"])
    cases.append(("negative, journal and living doc moved, per-author", "silent", r, {}, []))

    # 12. Negative: journal and a living doc moved, flat layout.
    r = new_repo("neg-done-flat", "flat")
    commit(r, ["src/app.ts", flat_journal, "docs/adrs/ADR-001-orders.md"])
    cases.append(("negative, journal and living doc moved, flat", "silent", r, {}, []))

    # 13. Negative: journal and a living doc moved, WORK_RECORD_DIR layout.
    r = new_repo("neg-done-custom", "custom")
    commit(r, ["src/app.ts", "journal/work-record-%s.md" % TODAY, "CLAUDE-testing.md"])
    cases.append(("negative, journal and living doc moved, WORK_RECORD_DIR", "silent", r,
                  {"env_extra": {"WORK_RECORD_DIR": "journal"}}, []))

    # 14. Negative: the journal is appended but not committed, the living doc is uncommitted.
    r = new_repo("neg-uncommitted", "per-author")
    commit(r, ["src/app.ts"])
    write(r, per_author_journal, "one line\n")
    write(r, "CLAUDE.md", "edited\n")
    git(r, "add", "--", "CLAUDE.md")
    cases.append(("negative, uncommitted journal and staged living doc", "silent", r, {}, []))

    # 14b. Positive: a living doc left dirty days ago does not count as moved today.
    r = new_repo("pos-stale-dirty-living", "per-author")
    commit(r, ["src/app.ts", per_author_journal])
    write(r, "CLAUDE.md", "edited long ago\n")
    old_ts = (datetime.now() - timedelta(days=5)).timestamp()
    os.utime(os.path.join(r, "CLAUDE.md"), (old_ts, old_ts))
    cases.append(("positive, stale uncommitted living doc does not count", "fire", r, {},
                  ["no living document moved"]))

    # 14c. Negative: the journal moved by commit alone (its file time is old), living doc too.
    r = new_repo("neg-journal-commit-only", "per-author")
    commit(r, ["src/app.ts", per_author_journal, "docs/decisions/0001-carts.md"])
    os.utime(os.path.join(r, *per_author_journal.split("/")), (old_ts, old_ts))
    cases.append(("negative, journal moved by today's commit only", "silent", r, {}, []))

    # 15. Negative: no journal directory exists at all.
    r = new_repo("neg-no-journal-dir", "none")
    commit(r, ["src/app.ts"])
    cases.append(("negative, no journal directory", "silent", r, {}, []))

    # 16. Negative: per-author layout where this author's folder does not exist yet.
    r = new_repo("neg-other-author-only", "none")
    commit(r, ["docs/workrecords/bob/work-record-2000-01-01.md"], date=OLD, msg="bob")
    commit(r, ["src/app.ts"])
    cases.append(("negative, only another author's folder", "silent", r, {}, []))

    # 17. Negative: a journal-only and docs-only day is not code.
    r = new_repo("neg-prose-only", "per-author")
    commit(r, ["docs/guide.md", "README.md"])
    cases.append(("negative, prose-only commits are not code", "silent", r, {}, []))

    # 18. Fail-open: malformed stdin still exits 0 (and, with code and no journal, fires).
    r = new_repo("fail-open-bad-json", "per-author")
    commit(r, ["src/app.ts"])
    cases.append(("fail-open, malformed stdin is treated as an empty event", "fire", r,
                  {"raw": "{not json"}, ["REMINDER"]))

    # 19. Fail-open: project dir is not a repository.
    notrepo = os.path.join(BASE, "not-a-repo")
    os.makedirs(notrepo)
    cases.append(("fail-open, project dir is not a repository", "silent", notrepo, {}, []))
    return cases


def main():
    global BASE
    if not os.path.isfile(HOOK):
        print("hook not found: " + HOOK)
        return 2
    root = os.environ.get("HOOK_TEST_TMP") or tempfile.gettempdir()
    try:
        os.makedirs(root, exist_ok=True)
        BASE = os.path.realpath(tempfile.mkdtemp(prefix="wr-gate-", dir=root))
        cases = build_cases()
    except Exception as exc:  # fixture could not be built
        print("fixture error: %r" % (exc,))
        return 2

    failed = 0
    control_msg = None
    for name, want, repo, kw, must in cases:
        code, out = run_hook(repo, **kw)
        problems = []
        if code != 0:
            problems.append("exit %d" % code)
        if want == "silent" and out:
            problems.append("printed: " + out[:200])
        if want == "fire":
            try:
                obj = json.loads(out)
                text = json.dumps(obj)
                if "systemMessage" not in obj:
                    problems.append("no systemMessage")
                if obj.get("continue") is False or obj.get("decision") == "block":
                    problems.append("blocking output")
            except Exception:
                problems.append("did not fire, printed: %r" % out[:200])
                text = ""
            for needle in must:
                if needle not in text:
                    problems.append("missing %r" % needle)
            if name.startswith("positive control") and not problems:
                control_msg = obj["systemMessage"]
        status = "PASS" if not problems else "FAIL"
        failed += bool(problems)
        print("%s  %-62s want=%-6s %s" % (status, name, want, "; ".join(problems)))

    print("positive control message: %s" % (control_msg or "(did not fire)"))
    print("%d of %d cases pass" % (len(cases) - failed, len(cases)))
    shutil.rmtree(BASE, ignore_errors=True)
    return 0 if failed == 0 and control_msg else 1


if __name__ == "__main__":
    sys.exit(main())
