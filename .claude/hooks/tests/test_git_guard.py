#!/usr/bin/env python3
"""
Acceptance table for .claude/hooks/git-guard.py.

Pipes PreToolUse JSON into the hook and compares the decision with the table.
"allow" means the hook printed nothing (the normal permission flow applies).
Push-SHA cases run against a throwaway repo created under HOOK_TEST_TMP
(default: the system temp dir), never against a real checkout. HOOK_TEST_TMP must sit
under a temp root (/tmp, /var/tmp, /dev/shm or the system temp dir), because the
throwaway-directory cases expect the shared-checkout rules to skip it.

Every case runs with GIT_GUARD_CLONE_ROOTS=$HOME/clones (the private-clone rows) and with
GIT_GUARD_ALLOW_AI_TRAILER removed, so a developer's own settings never change a verdict.

The second table runs the hook with --only-under=<dir>, the scoping a user-level
settings entry can use so that sessions in other repositories are not judged.

Usage: python3 test_git_guard.py [path/to/git-guard.py]
Exit:  0 all cases pass, 1 any case fails, 2 the fixture could not be built.
"""

import json
import os
import subprocess
import sys
import tempfile
import time

HERE = os.path.dirname(os.path.abspath(__file__))
HOOK = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "git-guard.py")
MISSING_FULL = "0123456789abcdef0123456789abcdef01234567"
MISSING_SHORT = "0badc0de"
TRAILER = "Co-Authored-By: Claude Opus 5.5 (1M context) <noreply@anthropic.com>"
# A path that is NOT under a temp root, so the shared-checkout rules apply to it.
# It need not exist: those rules judge the command, not the directory contents.
SHARED = "/srv/git-guard-test/shared-checkout"
SCOPE = "/srv/git-guard-test"          # the --only-under root for the scoped table
OUTSIDE = "/srv/other-repo"            # a session rooted in some other repository
SIBLING = "/srv/git-guard-test-other"  # shares SCOPE's prefix but is NOT under it
CLONE_ROOT = "$HOME/clones"            # GIT_GUARD_CLONE_ROOTS for every case (expanded below)


def nested(depth, inner):
    """`echo $( $( ... inner ... ) )`: inner sits `depth` substitution levels deep."""
    return "echo " + "$(" * depth + inner + ")" * depth


def build_fixture():
    base = tempfile.mkdtemp(prefix="git-guard-", dir=os.environ.get("HOOK_TEST_TMP") or None)
    repo = os.path.join(base, "repo with space")
    os.makedirs(repo)
    git = ["git", "-C", repo]
    subprocess.run(git + ["init", "-q"], check=True)
    subprocess.run(git + ["-c", "user.name=t", "-c", "user.email=t@example.test",
                          "-c", "core.hooksPath=/dev/null", "commit", "-q",
                          "--allow-empty", "-m", "init"], check=True)
    head = subprocess.run(git + ["rev-parse", "HEAD"], check=True,
                          capture_output=True, text=True).stdout.strip()
    notrepo = os.path.join(base, "not-a-repo")
    os.makedirs(notrepo)
    with open(os.path.join(repo, "msg.txt"), "w", encoding="utf-8") as f:
        f.write("feat: x\n\n" + TRAILER + "\n")
    with open(os.path.join(repo, "clean-msg.txt"), "w", encoding="utf-8") as f:
        f.write("feat: x\n\nA plain body.\n")
    return base, repo, notrepo, head


def cases(repo, notrepo, head):
    r, q, g = repo, "'" + repo + "'", SHARED
    heredoc_attr = ("git commit -m \"$(cat <<'EOF'\nfeat(x): handle \"quoted\" and don't\n\n"
                    + TRAILER + "\nEOF\n)\" f.md")
    heredoc_clean = ("git commit -m \"$(cat <<'EOF'\nfeat(x): handle \"quoted\" and don't\n\n"
                     "Explain why git push --force and --amend are refused.\nEOF\n)\" f.md")
    return [
        # ---- allow: text inside messages, echo, grep and comments never triggers
        ("allow", "git status", g, False),
        ("allow", 'git commit -m "docs: explain --no-verify" f.md', g, False),
        ("allow", 'git commit -m "docs: never --amend, never git add -A" f.md', g, False),
        ("allow", 'git commit -m "fix(x): y" -- "path with space.md"', g, False),
        ("allow", 'git add src/a.ts "dir with space/na\u00efve.ts"', g, False),
        ("allow", "git add -A src/a.ts src/gone.ts", g, False),
        ("allow", "git add -u src/", g, False),
        ("allow", "git push origin release", r, False),
        ("allow", f"git push origin {head}:refs/heads/release", r, False),
        ("allow", f"git push origin {head[:8]}:release", r, False),
        ("allow", "git log --oneline -5 | head -3", g, False),
        ("allow", 'echo "git push --force && git commit --amend" > notes.txt', g, False),
        ("allow", 'grep -n "git commit --amend" .claude/rules/git-workflow.md', g, False),
        ("allow", "git config --get core.hooksPath", g, False),
        ("allow", "git config core.hooksPath", g, False),
        ("allow", 'P=$(git rev-parse HEAD) && git push origin "$P":release', r, False),
        ("allow", f"git push origin {MISSING_FULL}:release", notrepo, False),
        ("allow", "git commit -F - f.md <<'EOF'\nfix: x\n\nplain body\nEOF", g, False),
        ("allow", 'git commit -m "docs: stop adding Co-Authored-By: Claude trailers" f.md',
         g, False),
        ("allow", heredoc_clean, g, False),
        ("allow", "git commit -F clean-msg.txt f.md", r, False),
        ("allow", 'git commit -m "a" f.md  # then --amend? no', g, False),
        ("allow", "HUSKY=0 npm install", g, False),
        ("allow", "git push --force-if-includes origin release", r, False),
        ("allow", 'git commit -m "unterminated', g, False),
        ("allow", 'cat <<<"git push --force" | wc -l', g, False),
        # ---- nesting: judged down to MAX_DEPTH (6); deeper is asked, never silently allowed
        ("deny", nested(6, "git commit --amend"), g, False),
        ("ask", nested(7, "git commit --amend"), g, False),
        ("ask", nested(50, "git commit --amend --no-edit"), g, False),
        ("allow", "git status; " + nested(9, "echo hi"), g, False),
        # ---- allow: rev-parse used only for logging around a backgrounded push
        ("allow", 'git push origin release && echo "landed $(git rev-parse --short origin/release)"',
         r, True),
        ("allow", '{ echo "BEFORE=$(git rev-parse --short HEAD)"; git push origin release; } > l 2>&1',
         r, True),
        ("allow", 'P=$(git rev-parse HEAD); P=release; git push origin "$P"', r, True),
        # ---- allow: a backgrounded push of a BRANCH NAME from rev-parse is not a SHA pin
        ("allow", 'git push origin "$(git rev-parse --abbrev-ref HEAD)"', r, True),
        ("allow", 'B=$(git rev-parse --abbrev-ref HEAD) && git push origin "$B"', r, True),
        ("allow", 'git push origin "$(git rev-parse --symbolic-full-name HEAD)"', r, True),
        # ---- allow: shared-checkout rules skip a KNOWN throwaway dir under a temp root
        ("allow", "git commit --amend --no-edit", r, False),
        ("allow", f"cd {q} && git add .", g, False),
        ("allow", f'D={q}; cd "$D" && git add -A', g, False),
        ("allow", f"git -C {q} config core.hooksPath /dev/null", g, False),
        ("allow", 'D=$(mktemp -d /tmp/lab.XXXXXX); cd "$D" && git init -q . && git add -A',
         g, False),
        ("allow", 'D=$(mktemp -d); cd "$D/sub" && git commit --amend --no-edit', g, False),
        ("allow", 'SP=/tmp/lab; T=$SP/hooktest-$$; cd "$T" && git add .', g, False),
        ("deny", 'D=$(mktemp -d /srv/lab.XXXXXX); cd "$D" && git add .', g, False),
        ("deny", 'D=$(mktemp -d lab.XXXXXX); cd "$D" && git add .', g, False),
        # ---- deny: amend on the shared checkout (or an unknown directory)
        ("deny", "git commit --amend --no-edit", g, False),
        ("deny", 'git commit -m "x" --amend f.md', g, False),
        ("deny", "git commit --amen -m x", g, False),
        ("deny", "cd sub && git commit --amend", g, False),
        ("deny", 'cd "$UNSET_DIR" && git commit --amend', r, False),
        ("deny", "git status\ngit commit --amend -m x", g, False),
        ("deny", "bash -c 'git commit --amend -m x'", g, False),
        ("deny", 'sh -o noclobber -lc "cd x; git commit --amend"', g, False),
        ("deny", "timeout 60 git commit --amend", g, False),
        ("deny", "git -C some/dir commit --amend", g, False),
        ("deny", 'echo "$(git commit --amend)"', g, False),
        ("deny", "git commit --amend --no-verify", g, False),
        # ---- deny: sweeping adds on the shared checkout
        ("deny", "git add -A", g, False),
        ("deny", "git add --all", g, False),
        ("deny", "git add .", g, False),
        ("deny", "git add -- .", g, False),
        ("deny", "git add -A .", g, False),
        ("deny", "git add -Av", g, False),
        ("deny", "git add ./", g, False),
        ("deny", "git -C services/api add .", g, False),
        ("deny", "git add --no-ignore-removal", g, False),
        # ---- deny: push of a SHA that does not resolve (applies everywhere)
        ("deny", f"git push origin {MISSING_FULL}:release", r, False),
        ("deny", f"git push origin {MISSING_SHORT}:release", r, False),
        ("deny", f"cd {q} && git push origin {MISSING_FULL}:release", notrepo, False),
        ("deny", f"git -C {q} push origin {MISSING_FULL}:refs/heads/release", notrepo, False),
        # ---- deny: late-bound pin inside a backgrounded push
        ("deny", 'P=$(git rev-parse HEAD) && git push origin "$P":release', r, True),
        ("deny", 'P=$(git rev-parse HEAD); git push origin "${P}:refs/heads/release"', r, True),
        ("deny", 'git push origin "$(git rev-parse HEAD)":release', r, True),
        ("deny", "git push origin `git rev-parse HEAD`:release", r, True),
        ("deny", 'git push origin "$(git rev-parse --verify HEAD)":release', r, True),
        ("deny", 'P=$(git rev-parse --short HEAD); git push origin "$P":release', r, True),
        # ---- deny: AI attribution trailer in the commit message (applies everywhere)
        ("deny", heredoc_attr, g, False),
        ("deny", "git commit -F - f.md <<'EOF'\nfeat: x\n\n" + TRAILER + "\nEOF", g, False),
        ("deny", "git commit -F msg.txt f.md", r, False),
        ("deny", 'git commit --trailer "Co-authored-by: Claude <noreply@anthropic.com>" '
                 '-m x f.md', g, False),
        ("deny", 'git commit -m "feat: x" -m "' + TRAILER + '" f.md', g, False),
        # ---- ask: hook bypasses
        ("ask", "git push --no-verify origin release", r, False),
        ("ask", "git commit --no-verify -m x f.md", g, False),
        ("ask", "git commit -n -m x f.md", g, False),
        ("ask", "git commit -nm x f.md", g, False),
        ("ask", "HUSKY=0 git commit -m x f.md", g, False),
        ("ask", "env HUSKY=0 git push origin release", r, False),
        ("ask", "export HUSKY=0; git push origin release", r, False),
        ("ask", "git -c core.hooksPath=/dev/null commit -m x f.md", g, False),
        ("ask", "git -c core.hookspath=/dev/null push origin release", r, False),
        ("ask", "git config core.hooksPath /dev/null", g, False),
        ("ask", "git config --unset core.hooksPath", g, False),
        ("ask", "GIT_CONFIG_PARAMETERS=\"'core.hooksPath'='/dev/null'\" git push origin release",
         r, False),
        ("ask", "git merge --no-verify release", g, False),
        # ---- a .husky hooksPath write in a private clone under GIT_GUARD_CLONE_ROOTS is
        #      allowed; every other value, an unset and the shared checkout still ask, and the
        #      clone gets no more leniency for amend or sweep
        ("allow", "git -C $HOME/clones/feature-a config core.hooksPath .husky && npm run "
                  "build -- --label=x", g, False),
        ("allow", "git -C ${HOME}/clones/feature-a config core.hooksPath .husky", g, False),
        ("ask", "git -C $HOME/clones/feature-a config core.hooksPath /dev/null", g, False),
        ("ask", "git -C $HOME/clones/feature-a config --unset core.hooksPath", g, False),
        ("ask", "git config core.hooksPath .husky", g, False),
        ("deny", "git -C $HOME/clones/feature-a commit --amend --no-edit", g, False),
        ("deny", "git -C $HOME/clones/feature-a add -A", g, False),
        # ---- ask: force pushes (applies everywhere)
        ("ask", "git push --force origin release", r, False),
        ("ask", "git push -f origin release", r, False),
        ("ask", "git push -uf origin release", r, False),
        ("ask", "git push origin +release", r, False),
        ("ask", "git push --force-with-lease origin release", r, False),
        ("ask", "git push origin release --force", r, False),
        ("ask", "git fetch && git push --force origin release", r, False),
        ("ask", "sudo -u deploy git push -f origin release", r, False),
        ("ask", "git push \\\n  --force origin release", r, False),
        # ---- ask: the same sweep hazard in forms not listed under deny
        ("ask", "git add -u", g, False),
        ("ask", "git commit -a -m x", g, False),
        ("ask", "git add :/", g, False),
    ]


def scoped_cases(base, repo):
    """(expected, command, cwd, hook args). The shared-checkout rules apply to SCOPE."""
    only = ["--only-under=" + SCOPE]
    inside, sub = SHARED, SHARED + "/services/api"
    link = os.path.join(base, "scope-link")
    os.symlink(os.path.dirname(repo), link)
    push_missing = f"git push origin {MISSING_FULL}:release"
    q_repo = "'" + repo + "'"
    return [
        # ---- outside the scope: no opinion at all, whatever the command
        ("allow", "git add -A", OUTSIDE, only),
        ("allow", "git commit --amend --no-edit", OUTSIDE, only),
        ("allow", 'git commit -m "x" -m "' + TRAILER + '" f.md', OUTSIDE, only),
        ("allow", "HUSKY=0 git push origin release", OUTSIDE, only),
        ("allow", nested(7, "git commit --amend"), OUTSIDE, only),
        ("allow", "git add -A", SIBLING, only),
        ("allow", 'cd "$UNKNOWN" && git add -A', OUTSIDE, only),
        ("allow", "git add -A", OUTSIDE, ["--only-under", SCOPE]),
        # ---- inside the scope (the root, a checkout, a submodule): rules apply
        ("deny", "git commit --amend", SCOPE, only),
        ("deny", "git add -A", sub, only),
        ("deny", 'cd "$UNKNOWN" && git add -A', inside, only),
        ("ask", "HUSKY=0 git push origin release", inside, only),
        ("ask", nested(7, "git commit --amend"), sub, only),
        # ---- a session rooted INSIDE is judged exactly as with no flag, wherever its
        #      git runs: the everywhere rules still reach a throwaway worktree
        ("deny", f"git -C {OUTSIDE} add -A", inside, only),
        ("deny", f"git -C {q_repo} push origin {MISSING_FULL}:release", inside, only),
        ("deny", f"cd {q_repo} && git commit -m x -m '{TRAILER}' f.md", sub, only),
        # ---- reaching INTO the scope from a session outside it is still judged
        ("deny", f"git -C {inside} add .", OUTSIDE, only),
        ("deny", f"cd {inside} && git commit --amend", OUTSIDE, only),
        # ---- the scope root is compared by real path, so a symlinked root still matches
        ("deny", push_missing, repo, ["--only-under=" + link]),
        ("deny", 'cd "$UNKNOWN" && git add -A', os.path.join(link, os.path.basename(repo)),
         ["--only-under=" + repo]),
        ("allow", push_missing, repo, only),
        # ---- a malformed scope argument keeps the guard on everywhere (conservative)
        ("deny", "git add -A", OUTSIDE, ["--only-under="]),
        ("deny", "git add -A", OUTSIDE, ["--only-under=relative/dir"]),
        ("deny", "git add -A", OUTSIDE, []),
    ]


def hook_env():
    """The environment every hook call gets: a fixed clone root and no trailer opt-out."""
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_GUARD_")}
    env["GIT_GUARD_CLONE_ROOTS"] = CLONE_ROOT.replace("$HOME", os.path.expanduser("~"))
    return env


def run_hook(payload, args=()):
    started = time.monotonic()
    proc = subprocess.run([sys.executable, HOOK, *args], input=json.dumps(payload),
                          capture_output=True, text=True, timeout=15, env=hook_env())
    elapsed = time.monotonic() - started
    out = proc.stdout.strip()
    if not out:
        return "allow", "", proc.returncode, elapsed
    spec = json.loads(out)["hookSpecificOutput"]
    return spec["permissionDecision"], spec["permissionDecisionReason"], proc.returncode, elapsed


def run_edge_inputs(failures):
    """Non-Bash tools, junk stdin and a missing command must all be silent passes."""
    edges = [
        ("non-Bash tool", {"tool_name": "Edit", "tool_input": {"file_path": "/x"}}),
        ("missing command", {"tool_name": "Bash", "tool_input": {}}),
        ("command not a string", {"tool_name": "Bash", "tool_input": {"command": 7}}),
    ]
    for label, payload in edges:
        decision, _, rc, _ = run_hook(payload)
        ok = decision == "allow" and rc == 0
        print(f"{'PASS' if ok else 'FAIL'}  allow  {label}")
        failures += 0 if ok else 1
    proc = subprocess.run([sys.executable, HOOK], input="not json", capture_output=True,
                          text=True, timeout=15, env=hook_env())
    ok = proc.returncode == 0 and not proc.stdout.strip()
    print(f"{'PASS' if ok else 'FAIL'}  allow  junk stdin (fail open)")
    return failures + (0 if ok else 1)


def main():
    try:
        base, repo, notrepo, head = build_fixture()
    except (OSError, subprocess.SubprocessError) as err:
        print(f"COULD NOT BUILD FIXTURE: {err}")
        return 2
    failures, slowest, table = 0, 0.0, cases(repo, notrepo, head)
    for expected, command, cwd, background in table:
        payload = {"hook_event_name": "PreToolUse", "tool_name": "Bash", "cwd": cwd,
                   "tool_input": {"command": command, "run_in_background": background}}
        decision, reason, rc, elapsed = run_hook(payload)
        slowest = max(slowest, elapsed)
        ok = decision == expected and rc == 0 and (expected == "allow" or reason)
        failures += 0 if ok else 1
        shown = command.replace("\n", "\\n")[:96]
        bg = " [background]" if background else ""
        print(f"{'PASS' if ok else 'FAIL'}  {expected:<5}  {shown}{bg}"
              + ("" if ok else f"   (got {decision})"))
    scoped = scoped_cases(base, repo)
    for expected, command, cwd, args in scoped:
        payload = {"hook_event_name": "PreToolUse", "tool_name": "Bash", "cwd": cwd,
                   "tool_input": {"command": command, "run_in_background": False}}
        decision, reason, rc, elapsed = run_hook(payload, args)
        slowest = max(slowest, elapsed)
        ok = decision == expected and rc == 0 and (expected == "allow" or reason)
        failures += 0 if ok else 1
        shown = command.replace("\n", "\\n")[:72]
        print(f"{'PASS' if ok else 'FAIL'}  {expected:<5}  {shown}  [cwd {cwd}; {' '.join(args)}]"
              + ("" if ok else f"   (got {decision})"))
    failures = run_edge_inputs(failures)
    total = len(table) + len(scoped) + 4
    print(f"\n{total - failures} of {total} passed, {failures} failed; "
          f"slowest hook call {slowest * 1000:.0f} ms; fixture {base}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
