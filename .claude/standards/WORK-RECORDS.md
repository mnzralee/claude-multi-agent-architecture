# Work Records: Write Safety and Cadence

`.claude/rules/work-records.md` sets where a work record lives, who its author is, its voice and its structure. This standard is the long form of two parts of that rule, read on demand: how to write to a dated journal without destroying another session's entry, and who writes each beat and when. Section 3 is the append protocol the `work-recorder` agent follows. Both come from measured incidents on a checkout several sessions shared; each is anonymized and keeps its numbers.

---

## 1. The file-creation gap

The append-only rule protects content: never edit what is already written. It says nothing about creating the file, and that is where entries were lost.

A measured incident: two sessions created the same dated record minutes apart. The second used a create-shaped write (`cat > path`, a `Write` tool call on the path, `tee` without `-a`) because in its own memory of the session the file did not exist. It did. The redirect truncated the other session's committed entry and nothing errored, because creating a file cannot, in the writer's mind, destroy anything. A careful reader following the append-only rule exactly still walks into this, so the guard belongs in the rule and not in anyone's memory.

### 1.1 Never use a create-shaped write on a dated journal path

**Append, always, and let the first append create the file.** `cat >> path` creates the file when it is absent and appends when it is present, so the two cases stop being different decisions and there is nothing left to get wrong. This is the only guard here that removes the class rather than narrowing it, and it comes first because every guard below it has failed in practice on its own. Reserve `Write` and `>` for paths no other session can derive.

```bash
cat >> "docs/workrecords/<author>/work-record-$(date -u +%F).md" <<'EOF'

### Sibling C (Stream 1) - <focus>

<first-person narrative>
EOF
```

The quoted heredoc delimiter (`<<'EOF'`) stops the shell from expanding `$`, backticks and `\` inside the narrative.

### 1.2 Existence comes from the filesystem, and the check sits beside the write

Establish whether the file exists from the filesystem (`ls -la`, or a `Read` of the dated path), never from memory: your recollection of what you created this session is not evidence about a disk other sessions share.

That check alone is not enough. A second measured incident: a session did run `ls -la` and did get "No such file or directory". It then read the prior day's record for open items, pulled commit ranges from two repositories and sorted its work from the other session's. By the time it wrote, its check was about a minute old, and the other session's file had landed inside that window (created at 12:47:07, written over at 12:48:00). That is a time-of-check to time-of-use gap, and a rule that only says "check the filesystem" cannot close it.

So the guard has two properties:

1. **The check is immediately adjacent to the write**, with no other work between them. A check separated from its write by minutes of legitimate research is a memory, not a check.
2. **The write fails loudly on an occupied path rather than truncating it.** Where a shell does the writing, `set -o noclobber` makes `>` refuse an existing file: enforcement an instruction cannot supply. With `cat >>` (section 1.1) the question does not arise.

### 1.3 `>>` appends to the end of the file, not the end of your section

If the file is present, append. But a file carrying two streams (two parallel streams of one author) ends with whichever stream wrote last, so a bare append lands your entry inside the other stream. Write under your own explicit `# Stream N: <name>` heading and qualify your sub-headings (`### Sibling C (Stream 1) ...`), so each append is anchored to your own stream. An `Edit` anchored inside your own stream section is the alternative where the tool set has no shell.

### 1.4 Shared JSON that several sessions extend

For a shared state file in JSON (for example a task state file made from `.claude/progress/current-task.json.example` when several sessions record into it), add your own key and assert that every pre-existing key survived before writing: read the keys, write, read the keys again, and compare the two sets.

### 1.5 Recovery, if it happens anyway

The content is in git. Restore the other party's section additively, beside your own, rather than reverting your own work; verify the restoration against their commit (`git show <their-sha>:<path>`), not by eye; and say plainly that the overwrite was yours.

---

## 2. Cadence and who writes

Records stay comprehensive, storytelling and first person, and they are written at each beat: each planning decision, each brainstorm that changed the approach, each closed round, each owner ruling, each surprise. Nothing is batched to the end of the day.

Writing at every beat used to slow the work, and the fix is who writes and when, not writing less:

- **The orchestrator writes the beat between its own tool calls**, or **the `work-recorder` agent is dispatched beside the round** with the beat to record.
- **A builder never writes a record mid-round.** Build seats do not touch work records at all (`.claude/rules/ai-agent-engineering.md` item 8).
- **No seat's critical path waits on a record.** The record is written beside the work, never as a step the work blocks on.
- Every append is `cat >>` to the author's own dated file, under a heading qualified with the session's stream label (`### Sibling X (Stream N) ...`), so two parallel sessions never mix: each writes its own stream heading and only under it.
- Commits to the journal serialize with every other commit in the repository (`.claude/standards/AI-AGENT-ENGINEERING.md`, "Per-developer journals do not eliminate same-repo commit-race"), and a journal commit is checked for width as in `.claude/standards/GIT-SHARED-CHECKOUT.md` section 3.

Practical triggers for a beat are listed in the rule under "Continuous mid-session updates".

---

## 3. The append protocol (the `work-recorder` agent)

`.claude/agents/work-recorder.md` follows this on every write, beside its storytelling guidance. Sections 1 and 2 say why each step exists.

**Tool set.** The protocol runs in a shell. The agent's default tool set has no `Bash`, so by default it returns the exact block, the target path and its stream heading to the orchestrator, which runs the append and the acceptance below and quotes them. Granting the agent `Bash` lets it run the protocol itself; removing `Edit` and `Write` at the same time makes append the only write path. Both are an owner decision: `[CUSTOMIZE: your tool set for this agent]`. Without a shell, an `Edit` anchored at the end of your own stream section is the fallback, never a `Write` to the dated path.

**Method**

1. Target: the authoring developer's own dated file (UTC date) and nowhere else, under the session's stream heading (`### Sibling X (Stream N) ...`). The directory is the first of `WORK_RECORD_DIR`, `docs/workrecords/<author>/` when it exists, and `docs/workrecords/` (the single-developer layout); this is the order `.claude/rules/work-records.md` and `.claude/hooks/work-record-and-livedoc-gate.py` use. `>>` appends to the end of the file, not the end of your section, so the heading is what keeps two streams apart.
2. Immediately before writing, with no other work between, confirm from the filesystem the target path and its last heading: `ls -la <file>; tail -5 <file>`. A file that changed since you read it is read again.
3. Append only with `cat >> <file> <<'EOF'` and a quoted heredoc. Never `>`, never `tee` without `-a`, never a create-shaped write; the first append creates the file.
4. Cite commits only by SHAs that resolve (`git -C <repo> cat-file -e <sha>`) and are pushed (`git -C <repo> branch -r --contains <sha>`), or by ticket id. Never write "pushed" before that proof.
5. No AI attribution in the record's commit (`.claude/rules/git-workflow.md`, DON'T list; `CLAUDE.md`, Git). Never copy a secret, token, password or personal data into the record.

**Acceptance** (quoted verbatim, each with its exit code)

- `wc -l <file>` before and after: after is greater.
- `grep -n '<your heading>' <file>`: exactly one new match.
- `git status --porcelain -- <file>`: shows only that file.

**Failure modes**

- No `author:` in the dispatch, or a target other than the author's own dated file in the directory step 1 names: `pause_for_human`, nothing written.
- The line count did not rise, or your heading appears twice: stop and report. Never repair by rewriting the file.
- Anything destructive: `pause_for_human` with the action, the reason and the rollback.

---

## Related

- `.claude/rules/work-records.md` (location, author, voice, structure, required elements)
- `.claude/agents/work-recorder.md` (follows the append protocol in section 3)
- `.claude/skills/work-recording/SKILL.md` (the storytelling method)
- `.claude/standards/GIT-SHARED-CHECKOUT.md` (check-then-act, and committing a shared append-only file)
