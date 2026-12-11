# Git on a Shared Checkout

`.claude/rules/git-workflow.md` sets branch, message and commit conventions. This standard covers one case that rule does not: **several sessions (human, agent, or both) working in one working tree at once**, sharing one index, one `HEAD` and one set of hooks. Everything here was learned from measured incidents on such a checkout; each is anonymized and keeps its numbers. Read it before committing or pushing wherever another session may be active in the same tree.

Commit shape is unchanged: the rule's file-by-file discipline still decides how a change is split into commits. This standard decides how each commit is written so it carries only what you mean.

The optional enforcement for sections 5 and 6 is the opt-in hook `.claude/hooks/git-guard.py` (see `docs/HOOKS-OPT-IN.md`): it denies `git commit --amend` and a backgrounded push whose SHA is resolved inside the deferred command, and asks before `--no-verify`.

---

## 1. Commit by pathspec; staging is not scoping

`git add <file>` narrows what you add. A bare `git commit` still ships the whole index, including a file a peer staged a minute ago. A measured incident: a commit whose message described one journal entry carried four of a peer's staged entries. Explicit staging is not scoping.

Name the paths on the commit itself:

```bash
# Bad on a shared checkout, even though it looks careful
git add src/application/dto/request/index.ts
git commit -m "fix(auth): remove unsupported document type from DTO enum"

# Good: the pathspec scopes the commit, whatever else is staged
git commit -m "fix(auth): remove unsupported document type from DTO enum" \
  src/application/dto/request/index.ts
```

- **A new file needs `git add` first**, or the commit aborts with `pathspec ... did not match any file(s) known to git`: the pathspec resolves against tracked paths. The rule is pathspec on the commit always, and `git add` only for a new path, only that path. The commit still contains only the named path, whatever else is staged.
- **Caveat, `git add -p`:** a pathspec commit records the working-tree state of the path, so a staged partial hunk is not lost but silently exceeded, under a message describing less. Splitting hunks is the one case for the index form; own the collision risk when you use it.

---

## 2. The orphaned-index sweep

Pathspec protects the commit you write. It does nothing about the index you inherited.

A pre-commit formatter (for example `lint-staged` running `eslint --fix`) writes its fixes over the staged index. When the working tree does not take that write, the index keeps a variant that exists in no commit and not on disk, authored by nobody. A measured incident: 21 paths in that state in one repository, each with `git diff HEAD -- <path>` empty, left over from an earlier sitting. Nothing on disk was wrong and nothing was uncommitted; the next bare `git commit` from any session would have shipped all 21 under whatever message it carried.

The tell is the second letter of `git status --porcelain`: `MM` is staged and modified, `M ` is staged only. Both hide in the plain `git status` summary.

Run this before any commit on a shared checkout:

```bash
n=0; orphans=0
while IFS= read -r -d '' f; do
  n=$((n + 1))
  git diff --quiet -- "$f" || { echo "ORPHANED IN INDEX: $f"; orphans=$((orphans + 1)); }
done < <(git diff --cached --name-only -z)
echo "checked $n staged path(s), $orphans orphaned"
```

Every part of it is load-bearing:

- **It prints its denominator.** A first version printed only orphans, so an empty index and a clean full index both printed nothing. Two sessions ran it the same evening, one with staged paths and one with none, and both read the silence as a pass. A filter that reports only hits cannot tell you it looked.
- **The comparison is index versus worktree, which is bare `git diff`** (no `HEAD`, no `--cached`). Measured across three cases in a throwaway repository:

  | Case | `git diff HEAD` | `git diff --cached HEAD` | `git diff` (correct) |
  |---|---|---|---|
  | ordinary staged edit | clean | ORPHAN (wrong) | clean |
  | orphan, clean worktree | ORPHAN | ORPHAN | ORPHAN |
  | orphan, dirty worktree | clean (wrong) | ORPHAN | ORPHAN |

  `git diff HEAD` compares worktree to `HEAD` and never consults the index, so it misses a real orphan whenever the worktree is also dirty, which is the common state on a shared checkout. Adding `--cached` is wrong the other way: every enumerated path already differs from `HEAD` by construction, so that form reports every path as orphaned forever. Neither error shows on a day when every staged path has a clean worktree.
- **`-z`, `IFS= read -r -d ''` and process substitution.** The obvious `for f in $(...)` form word-splits a path containing a space into fragments, and a comparison against a path that does not exist reports no difference. Measured: one real path reported as seven false orphans, with a real orphan buried among them (8 checked, 8 orphaned, where the truth was 2 checked and 1 orphaned). `git` also quotes non-ASCII names in `--name-only`; `-z` suppresses the quoting. The loop must read from process substitution, never a pipe: a pipe runs the loop in a subshell, both counters come back 0, and the output reads `checked 0 staged path(s), 0 orphaned`, a clean-looking pass.

Clearing an orphan:

1. **Archive to a real file first**: `git show ":$f" > <scratch>/<name>`. Once unstaged, the blob is unreachable and survives only until something runs `git gc`, which gives no warning and is not yours to schedule.
2. Then `git restore --staged "$f"`.
3. **Establish which outcome happened**, because they are opposite: a swept orphan is the harm landing, a discarded one is a near miss. `git diff --quiet <commit-that-created-the-path> HEAD -- <path>` settles it. "Cosmetic, nothing lost" without that command is an outcome you did not measure.

---

## 3. Pathspec scopes across files, not within one

A pathspec commit takes the whole working-tree state of each named path, whoever wrote it. On an append-only file several sessions extend (a shared journal, a changelog), that is maximally wide. A measured incident: a pathspec commit describing its author's four entries carried eight of another session's, 592 insertions where 268 were the author's.

Count what you appended and require the commit's insertion count to equal it:

```bash
before=$(wc -l < "$f")
#  ... your append ...
mine=$(( $(wc -l < "$f") - before ))
shipped=$(git diff --numstat -- "$f" | awk '{print $1}')
[ "$mine" = "$shipped" ] || echo "GAP: $((shipped - mine)) line(s) are somebody else's"
```

**Do not compare `git diff --stat` before against `git show --stat` after.** That comparison checks two readings against each other, so it catches a peer who writes during your window and is blind to a peer whose lines were already in the file when you started, because they sit inside your "before" reading too. Measured the day it failed: both readings said 493, they matched, the commit was declared clean, and 293 of those lines were another session's. The author's own correct count, 200, had been printed one command earlier and never subtracted. Not a missing measurement: an uncompared one.

The asymmetry this exposes: for a shared file there is no safe committing form at all, since pathspec takes the whole file and the index form takes the whole index. Separate worktrees are the only real scoping `[CUSTOMIZE: whether your project adopts them]`. Until then, the count check above is what tells you the commit is wider than your work.

---

## 4. `pre-push` judges the tree you keep, not the tree you send

A pre-push hook that runs the project's verify command judges the working tree. The push sends commits. The two differ whenever anything is committed-and-unpushed or uncommitted, which on a shared checkout is nearly always.

- **False red:** any session's uncommitted red file blocks every push. Scoping the gate to changed paths would weaken it exactly where it earns its keep. Commit red steps promptly to shorten the window, and tell the peer whose file it is.
- **False green, which is worse:** a measured incident: a session pushed 45 commits, the full pre-push gate ran and passed, and it reported the pushed tree green. The pushed tree was red: the gate had judged a working tree holding a peer's committed but unpushed implementation, which the shipped tip did not contain. A blocked push announces itself; a false green is silent and lands on the remote, where the next clone pays.

To prove the shipped tree, ask git rather than the gate: `git diff origin/<branch> HEAD` empty after the push means what you verified is what you sent. A green is about the object it ran against; name that object.

---

## 5. Do not amend on a shared checkout; commit a follow-up

`git commit --amend` amends whatever `HEAD` points at when it runs, not the commit you made. A measured incident: a session committed, then went to amend its own message; a peer committed in the gap; the amend replaced the peer's message and dropped their commit from the branch. A clean `git diff --cached` checked just before did not help, and pathspec does not either: it scopes the commit you write, and amend mutates one that exists.

A pinned-`HEAD` guard (capture the SHA, compare, then amend) narrows the race and does not close it, and it was run verbatim and failed: the comparison passed, a peer committed between the check and the amend, and `--amend --no-edit` folded the amending session's change into the peer's commit under the peer's message. Both incidents were cosmetic (a message tweak, one character). Tidiness is not worth rewriting an object somebody else may own. So the rule is simply: **do not amend; commit a follow-up.**

Recovery, cheap while nothing is pushed:

1. Scope it: `git diff --stat <peer-sha> HEAD`, and confirm the peer's commit is still the parent chain you expect.
2. `git reset --soft <peer-sha>`. **Soft, never `--hard`:** the peer's tree was already right and only `HEAD` was wrong; soft leaves your own change staged rather than destroyed.
3. Commit your change separately, by pathspec.

---

## 6. Check-then-act across two commands has a window by construction

The class behind sections 3 to 5 is bigger than git. Between a check and the action it licenses, the world is free to move, and on a shared checkout it does. The same shape caused a journal collision: list the dated path, find it absent, then create it, with a peer creating the file inside the gap (the fix there was a write that cannot truncate, `cat >>`; see `.claude/standards/WORK-RECORDS.md`). When you catch yourself writing check-then-act, ask whether one command does both, and if none does, whether the action is worth doing at all.

**A late-bound reference is a query, not a fact.** `HEAD`, `origin/<branch>`, `@{-1}` and a bare branch name resolve when the command runs, not when you wrote it, and on a shared checkout each run can return a different answer. Name objects by SHA.

- **Reads too.** Verifying a push against `HEAD` asks what `HEAD` means now, so a peer committing in the gap reports a landed push as not landed, exactly when the branch is busy. Pin the SHA once and verify that one:

  ```bash
  P=$(git rev-parse HEAD)
  git push origin "$P":<branch>
  git merge-base --is-ancestor "$P" origin/<branch>; echo "VERIFY-EXIT=$?"
  ```

  Two sessions hit this independently; the second had pinned the SHA for the push and then re-resolved `HEAD` for the verification.
- **A pin written inside a deferred command is not a pin.** `P=$(git rev-parse HEAD)` pins only if the substitution runs when you decide. Inside a backgrounded or queued command it runs later and captures whatever `HEAD` means then. A measured incident: a push written as `P=$(git rev-parse HEAD) && git push origin "$P":<branch>`, backgrounded so a long gate would not time out, shipped the author's three commits and two of a peer's that landed between writing and running it. The gate passed and nothing broke, which is why it is easy to miss. **Resolve the SHA in the foreground, then pass the literal into the deferred command.** Deferring execution defers every unquoted reference inside it.
- **Verify the pushed range, not only the tip:** `git log --oneline <pinned>..<pushed-tip>` empty proves you sent what you meant to send. A tip check answers "did my commit land", which stays true while you also published somebody else's.

---

## 7. Submodule pointers: push and prove first

A pathspec commit records a submodule's checked-out `HEAD`, not a staged gitlink. So `git update-index --cacheinfo 160000,<sha>,<path>` followed by `git commit <path>` silently records the submodule's actual `HEAD` and discards the staged value, with no error.

The case that needs the staged value is ordinary: the parent should record the last remote-verified submodule SHA while the submodule's local `HEAD` has moved onto commits another session has not pushed. The only forms that can express it are the index form (which section 1 avoids on a shared checkout) and checking the submodule out to the older SHA (which moves a working tree a peer may be editing). There is no safe unilateral fix; the answer is coordination: ask the owner of those commits to push, which makes the pointer true, and hold the parent push until it lands. Do not check out a shared submodule to repair your own bookkeeping: the peer meets it as unexplained file changes mid-build.

Prevention is the ordering:

1. Push the submodule commit.
2. Prove it landed by asking the remote: `git -C <submodule> branch -r --contains <sha>` (never the push exit code, never your own earlier reading).
3. Only then commit the parent pointer, by pathspec.

A measured near miss: the check printed "UNSAFE, 3 unpushed" and the commit ran anyway on the next line, the same check-then-act-regardless shape as section 6, one layer out.

---

## Related

- `.claude/rules/git-workflow.md` (commit conventions; links here for the shared-checkout case)
- `.claude/hooks/git-guard.py` and `docs/HOOKS-OPT-IN.md` (optional enforcement of sections 5 and 6)
- `.claude/standards/AI-AGENT-ENGINEERING.md` (single writer per repository at the commit step)
- `.claude/standards/WORK-RECORDS.md` (the append-only journal case of check-then-act)
- `.claude/skills/deliver/references/dispatch.md` (a push is proven by `git branch -r --contains`)
