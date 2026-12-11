# Opt-in hooks

Four hooks ship in `.claude/hooks/` but are not registered by default: three PreToolUse guards, `git-guard.py`, `dispatch-guard.py` and `ask-guard.py`, and one `Stop` and `SessionStart` reminder, `work-record-and-livedoc-gate.py`. Each one encodes a house policy rather than neutral behavior, so registering it for every user of this kit would refuse work, or nag about records, that other projects consider normal. Read the section for a hook, decide whether its policy is yours, then add its snippet.

Nothing here changes `.claude/settings.json` or `.claude/hooks/hooks.json` for you. You add the entries yourself.

## How the guards behave

This section covers the three PreToolUse guards. The reminder hook never denies or asks; its own section below says how it behaves.

- Each guard reads the PreToolUse event JSON on stdin and answers with the documented `hookSpecificOutput` object: `permissionDecision` `"deny"` or `"ask"` plus a `permissionDecisionReason` that tells the agent what to do instead. An allowed call prints nothing and exits 0, so the normal permission flow still applies.
- Each guard fails open: malformed input, an unreadable file or any internal error prints nothing and exits 0. A broken guard never wedges a session.
- Each guard runs through `.claude/hooks/py.sh`, which picks `python3` or `python`, the same way the default hooks do (the user-level git-guard snippet below calls `python3` directly).
- Requirements: Python 3.9 or later (`ask-guard.py` uses `zoneinfo`). `git-guard.py` calls `git` only to check that a pushed SHA exists. On Windows, a named `ASK_GUARD_TZ` needs the `tzdata` package; without it the guard fails open.

## Where the snippets go

This kit has two wiring files, as described in `.claude/hooks/hooks.json`:

- **Scaffold mode** (you copied `.claude/` into a project): add the entry to the `hooks.PreToolUse` array in `.claude/settings.json`. Paths use `$CLAUDE_PROJECT_DIR`.
- **Plugin mode** (you installed the kit as a plugin): add the entry to the `hooks.PreToolUse` array in `.claude/hooks/hooks.json`. Paths use `${CLAUDE_PLUGIN_ROOT}`.

Each snippet below is one object for the `PreToolUse` array. Keep the existing entries (such as the `Write|Edit|NotebookEdit` file guard) and append the new object next to them.

## Running the tests

Run every acceptance table from the repository root. `HOOK_TEST_TMP` chooses where fixtures are built (default: the system temp dir); it must sit under a temp root (`/tmp`, `/var/tmp`, `/dev/shm` or the system temp dir) because some git-guard cases expect the shared-checkout rules to skip a throwaway directory.

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -I .claude/hooks/tests/test_git_guard.py
PYTHONDONTWRITEBYTECODE=1 python3 -I .claude/hooks/tests/test_dispatch_guard.py
PYTHONDONTWRITEBYTECODE=1 python3 -I .claude/hooks/tests/test_ask_guard.py
PYTHONDONTWRITEBYTECODE=1 python3 -I .claude/hooks/tests/test_work_record_livedoc_gate.py
```

Each exits 0 when every case passes, 1 when any case fails and 2 when its fixture cannot be built. Measured when the three guards were added (macOS, Python 3.14, git 2.55): git-guard 141 of 141, dispatch-guard 53 of 53, ask-guard 76 of 76, each with exit 0, both with `HOOK_TEST_TMP` unset and with it pointing under `/private/tmp`. The git-guard fixture directory is left in place for inspection and its path is printed on the last line. The reminder hook's test (21 cases) is described in its section below.

---

## git-guard

**What it does.** Judges every `git` invocation inside a Bash command: compound commands (`&&`, `||`, `;`, `|`, newlines, subshells), `bash -c` and `sh -c` strings, `eval`, `$(...)` and backtick substitutions, heredocs, and wrappers such as `env`, `sudo`, `timeout`, `nice` and `nohup`. Only git's own arguments are judged, so text inside a `-m` message never triggers it.

| Verdict | Commands |
|---|---|
| deny | `git commit --amend` on a shared checkout; `git add -A`, `--all` or `--no-ignore-removal` with no pathspec, or with `.` as the pathspec; a push refspec whose 7 to 40 hex source does not resolve (`git cat-file -e`); a backgrounded push whose SHA comes from `$(git rev-parse ...)` inside the deferred command; a commit whose message, `-F` file or `--trailer` carries a `Co-Authored-By` trailer naming Claude or Anthropic |
| ask | `--no-verify` and `commit -n`; `HUSKY=0`; any `core.hooksPath` override (`git -c`, `--config-env`, `GIT_CONFIG_*` variables, `git config` writes); `push --force`, `--force-with-lease`, `-f` or a `+refspec`; `add -u` with no pathspec, `add :/`, `commit -a` |

**Why it exists.** Several agent sessions often share one working tree. In that setting:

- `--amend` rewrites whatever HEAD is when it runs, which can be a peer session's commit. The fix is a follow-up commit.
- `git add -A` and `git add .` stage other sessions' edits. `.claude/rules/git-workflow.md` already lists them under DON'T; the guard enforces it at the moment of the command.
- Pushing an invented or mistyped SHA runs the whole pre-push gate before git reports the missing object. The guard checks the object first.
- A SHA pin written inside a backgrounded command (`git push origin "$(git rev-parse HEAD)":main &`) is resolved when the command runs, not when the agent decided. If another session commits in between, the wrong commit ships. A pin written inside a deferred command is not a pin: resolve it in the foreground and pass the literal.
- `CLAUDE.md`, `.claude/rules/git-workflow.md` and `.claude/skills/commit/SKILL.md` forbid AI attribution in commits. A harness reminder to add the trailer does not override a project instruction.
- Force pushes and hook bypasses need explicit permission (`.claude/rules/git-workflow.md`, Protected Operations), so they ask instead of deny.

**Scope.** The amend, sweep and `core.hooksPath` write rules protect the shared checkout. They are skipped only when git provably runs in a known directory under a temp root, such as a scratchpad lab or a detached verification worktree. Temp roots are compared by real path, so `/tmp` and its resolved form (`/private/tmp` on macOS) both count. A directory the guard cannot know (`cd "$X"` where `X` was not assigned a literal in the same command) is treated as shared. The other rules apply everywhere. Substitutions and shell strings are judged six levels deep; a command nested deeper that still mentions git is asked, never silently allowed.

**Scaffold mode** (`.claude/settings.json`):

```json
{
  "matcher": "Bash",
  "hooks": [
    { "type": "command", "command": "sh \"$CLAUDE_PROJECT_DIR/.claude/hooks/py.sh\" \"$CLAUDE_PROJECT_DIR/.claude/hooks/git-guard.py\"" }
  ]
}
```

**Plugin mode** (`.claude/hooks/hooks.json`):

```json
{
  "matcher": "Bash",
  "hooks": [
    { "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/py.sh\" \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/git-guard.py\"" }
  ]
}
```

**User-level, scoped to one checkout.** To guard one shared checkout from every session on the machine, register the hook in `~/.claude/settings.json` with `--only-under`. A session whose own working directory is inside that directory is judged in full. A session rooted anywhere else is judged only for git invocations that reach into it (`git -C DIR`, `cd DIR`). An empty or relative value is ignored, which keeps the guard on everywhere.

```json
{
  "matcher": "Bash",
  "hooks": [
    { "type": "command", "command": "python3 \"[CUSTOMIZE: absolute path to git-guard.py]\" --only-under=[CUSTOMIZE: absolute path to the shared checkout]" }
  ]
}
```

**Environment variables.**

| Variable | Default | Effect |
|---|---|---|
| `GIT_GUARD_CLONE_ROOTS` | empty | Colon-separated absolute directories (on Windows, the `os.pathsep` separator) that hold private throwaway clones. In a clone strictly under one of them, writing exactly `git config core.hooksPath .husky` is allowed. Any other value, an unset and the shared checkout still ask, and amend and sweep stay judged. |
| `GIT_GUARD_ALLOW_AI_TRAILER` | unset | Set to `1` to turn off the AI co-author trailer deny for a project that wants the trailer. Every other rule is unchanged. |

**Test.** `.claude/hooks/tests/test_git_guard.py`: 141 cases (113 in the main table, 24 with `--only-under`, 4 edge inputs). The table pins `GIT_GUARD_CLONE_ROOTS` to `$HOME/clones` and removes `GIT_GUARD_ALLOW_AI_TRAILER`, so your own settings never change a verdict.

---

## dispatch-guard

**What it does.** Judges `Workflow` and `Agent` tool calls.

| Verdict | Dispatch |
|---|---|
| deny (Workflow) | an `agent()` call in the script (inline `script`, a `scriptPath`, or a saved `name` under `.claude/workflows/<name>.js`) whose options carry no `model` and no `agentType` naming a definition that fixes one. Options passed as a variable cannot be read and are refused. `model: undefined` or `model: null` counts as no model. A resume (`resumeFromRunId`) skips this check, because it must replay its original script byte for byte. |
| deny (Agent) | no `model`, and a `subagent_type` (default `general-purpose`) with no definition that fixes one. A `fork` inherits the parent's model by design and passes. |
| deny (Agent) | a builder `subagent_type`, whatever its model: builders run only inside a Workflow round. |
| deny (Workflow) | a launch whose `args.mode` is `build` or `continue` and whose `args.contract` file lacks a line starting `reviewed-by: ` or one starting `go: `, or has a lane in `args.lanes` that no `go:` line's `lanes=` field names. Indented template lines do not count. A resume is checked too, and a contract path that does not exist is refused. |

Strings, template-literal text and comments are masked before scanning, so `agent(` inside a prompt is not a call. Member calls (`x.agent`) and longer identifiers (`myagent`) are not the workflow `agent`.

**Why it exists.** Measured incidents, anonymized:

- Three workflows, about 60 agents, were launched with no model on any `agent()` call. Every agent inherited the session's top model and the account reached its usage limit mid-day. The same miss had been written down as a lesson twelve times before. A remembered rule did not hold, so the guard refuses the dispatch and puts the tier table (`.claude/standards/OPERATING-STANDARD.md` section 2, `docs/MODEL-ROUTING.md`) in front of the author when it matters. The concurrency cap it cites is `.claude/skills/deliver/references/dispatch.md`, section Fan-out budget.
- A builder dispatched in the foreground stalled the whole session with it for 10.3 hours. Inside a Workflow round a builder runs in the background.
- A build round launched without its contract's review and go lines, and only the build seat's own premise check refused it. The trailer rule moves that refusal to launch time. The line formats and the owner-class decision kinds are defined in `.claude/skills/deliver/references/round.md` section 1.

**Agent lookup.** A definition fixes a model when its frontmatter has `model:` with a value other than `inherit`. The guard looks in the project's `.claude/agents/` first, then in `~/.claude/agents/`, and in each it tries the flat `<name>.md` before the legacy `<name>/AGENT.md`.

**Builder list.** `WRITER_TYPES` in `dispatch-guard.py` holds this kit's builders: `frontend-impl`, `backend-impl`, `infra-impl`, `cqrs-specialist`, `db-specialist` and `docker-deploy`. Edit it to match your roster (`[CUSTOMIZE: the builder agent names in your .claude/agents/ roster]`).

**When to enable it.** The "model on every dispatch" rule is generic and useful anywhere. The builder rule and the contract rule belong to the deliver program (`.claude/skills/deliver/`). If you do not run deliver rounds, either accept that foreground builders are refused or remove the builder names from `WRITER_TYPES`. The contract rule only fires for launches whose `args.mode` is `build` or `continue`.

**Scaffold mode** (`.claude/settings.json`):

```json
{
  "matcher": "Workflow|Agent",
  "hooks": [
    { "type": "command", "command": "sh \"$CLAUDE_PROJECT_DIR/.claude/hooks/py.sh\" \"$CLAUDE_PROJECT_DIR/.claude/hooks/dispatch-guard.py\"" }
  ]
}
```

**Plugin mode** (`.claude/hooks/hooks.json`):

```json
{
  "matcher": "Workflow|Agent",
  "hooks": [
    { "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/py.sh\" \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/dispatch-guard.py\"" }
  ]
}
```

**Environment variables.** None of its own. It reads `CLAUDE_PROJECT_DIR` (then the event's `cwd`) to find the project's agents and saved workflows, and `HOME` for the user-level ones.

**Test.** `.claude/hooks/tests/test_dispatch_guard.py`: 53 cases (28 Workflow model cases, 11 Agent cases, 12 contract cases, 2 others). Agent definitions are built as flat `.claude/agents/<name>.md` files in a throwaway project, with `HOME` pointed inside it.

---

## ask-guard

**What it does.** Holds an `AskUserQuestion` call when all three conditions hold:

1. It is quiet hours in the configured zone (default 22:00 to 06:59).
2. A workflow round is in flight. The runs folder is `<dirname of transcript_path>/<session_id>/subagents/workflows`. A run counts as in flight only when its `journal.jsonl` has more `started` lines than `result` plus `failed` lines **and** an `agent-*.jsonl` in the same folder was written in the last 20 minutes. The second condition stops a finished run that lost one result line from holding every quiet-hours question for good.
3. The question is not exempt: its text matches no word of the `QUIET_EXEMPT` list in the hook (credentials, production and deploy actions, destructive or irreversible operations, migrations, permissions, money) and does not begin with `urgent:`.

Everything else passes. The deny reason tells the agent to write the question with its recommended default into the plan or the round's contract, carry on with other work, and never act on a default for a destructive, credential, production, admin or money action, a control, a contradiction with a rule, or a UI choice. Work that depends on such a decision waits for the owner's quoted answer.

`QUIET_EXEMPT` is a keyword exemption list, not the definition of an owner-class decision. That definition is the list of decision kinds in `.claude/skills/deliver/references/round.md` section 1. A UI choice usually carries none of the exempt words, so during quiet hours it is held and written down with its default.

**Why it exists.** A measured incident: one question asked of an absent owner while a round was in flight held the session for 10.3 hours, and the round waited with it. Writing the question down with its default lets everything that does not depend on it continue.

**When to enable it.** Quiet hours and time zone are personal, and the hook only does anything while Workflow rounds are running. Enable it when you leave long rounds running unattended.

**Scaffold mode** (`.claude/settings.json`):

```json
{
  "matcher": "AskUserQuestion",
  "hooks": [
    { "type": "command", "command": "sh \"$CLAUDE_PROJECT_DIR/.claude/hooks/py.sh\" \"$CLAUDE_PROJECT_DIR/.claude/hooks/ask-guard.py\"" }
  ]
}
```

**Plugin mode** (`.claude/hooks/hooks.json`):

```json
{
  "matcher": "AskUserQuestion",
  "hooks": [
    { "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/py.sh\" \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/ask-guard.py\"" }
  ]
}
```

To set the zone and window for your machine only, put the variables in the `env` block of your local, gitignored settings file (created from `.claude/settings.local.json.example` during setup, see `docs/CUSTOMIZATION.md`):

```json
{
  "env": {
    "ASK_GUARD_TZ": "[CUSTOMIZE: IANA zone, for example Europe/Berlin]",
    "ASK_GUARD_QUIET_HOURS": "22-7"
  }
}
```

**Environment variables.**

| Variable | Default | Effect |
|---|---|---|
| `ASK_GUARD_TZ` | the system zone | IANA zone name the clock is read in. An unknown name makes the guard fail open. |
| `ASK_GUARD_QUIET_HOURS` | `22-7` | `START-END` in whole hours, END exclusive. A range may wrap past midnight (`22-7` is 22:00 to 06:59; `13-15` is 13:00 to 14:59). A malformed value falls back to the default. |
| `ASK_GUARD_NOW` | unset | An ISO 8601 time with an offset that replaces the clock. Used by the tests. |
| `ASK_GUARD_RUNS_DIR` | unset | Overrides the runs folder. Used by the tests. |

**Test.** `.claude/hooks/tests/test_ask_guard.py`: 76 cases (11 behavior cases, 60 exempt words, 5 ordinary questions that hold a short exempt word only inside a longer one, such as "keyboard" or "countdown"). Every exempt word is written out in the test rather than imported from the hook, so deleting a word from the hook turns its row red. The table sets `ASK_GUARD_TZ=UTC`, removes every other `ASK_GUARD_*` variable from its environment, and keeps one case where the clock carries a different offset from the zone.

---

## work-record-and-livedoc-gate

**Not a PreToolUse guard.** Everything above this section covers the three PreToolUse guards. This hook is different in kind: it runs on the `Stop` and `SessionStart` events, never denies or asks, and only reminds. It is opt-in for the same reason as the guards (it encodes a house policy, a dated journal per author), and you register it the same way, in the `hooks.Stop` and `hooks.SessionStart` arrays instead of `hooks.PreToolUse`.

**What it does.** Asks git one question: did code commits land today while the author's dated work record did not move, or while no living document moved? If so, it prints a `systemMessage` that says so and names the expected journal path. On `SessionStart` it also returns the same text as `hookSpecificOutput.additionalContext`, so a session about to write code knows its journal is behind. If no code landed today it prints nothing.

| Term | Meaning in the hook |
|---|---|
| Code | any file committed today (`git log --since=midnight`, merges excluded) that is not a work record, not a living document, not under `docs/` and not `.md`, `.mdx` or `.txt` |
| Work record moved | `<journal dir>/work-record-YYYY-MM-DD.md` for today appears in today's commits of the project root, or the file exists with today's modification time (an uncommitted append counts) |
| Living document moved | a living document appears in today's commits, or is uncommitted (`git --no-optional-locks status --porcelain`) with today's modification time, in any scanned repository. Default markers: `CLAUDE.md`, `CLAUDE-*.md`, anything under `.claude/rules/`, any path with an `/adrs/` or `/decisions/` segment. Add your own in `LIVING_EXTRA` (`[CUSTOMIZE: for example PROJECT_CONTEXT.md, AGENTS.md or your project plan]`) |
| Repositories scanned | the project root, every submodule `git submodule status` lists, and any repository named in `WORK_RECORD_REPOS` |

It checks presence, never content: a one-line append silences it, and the message says so.

**Why it exists.** `.claude/rules/work-records.md` asks for a journal appended continuously, never batched at the end of the day, and `.claude/rules/anti-entropy.md` rule 8 asks for docs fixed in the same commit as the change that makes them untrue. Both were stated in prose and checked by nothing, so both held exactly as often as somebody remembered them. The reminder makes the omission visible at the moment it is cheap to fix. A measured bug in an earlier version of this hook: the expected journal path was spelled differently from the directory on disk, so the record could never be seen as moved and the reminder fired forever. Its positive control had passed, because the fixture shared the code's wrong assumption. That is why this hook checks every candidate directory against disk and why its test writes both layouts as literal paths.

**Journal location.** The hook needs `WORK_RECORD_AUTHOR`; with it unset it stays silent, because several sessions often share one OS user and one git identity, so the author cannot be inferred. The journal directory is the first of: `WORK_RECORD_DIR` when set; `docs/workrecords/<author>/` when it exists (the per-author layout of `.claude/rules/work-records.md`); `docs/workrecords/` when it exists and holds dated journals directly or no author folders (the flat layout of the `work-recording` skill and the `work-recorder` agent). With no candidate on disk it stays silent.

**Safety.** Non-blocking (never `continue: false`, never `decision: block`), loop-safe (`stop_hook_active` silences it), fail-open (any error exits 0 with no output), read-only (`git log`, `git --no-optional-locks status`, which takes no index lock, `git submodule status` and file stats), and bounded (8 seconds per git call, at most 50 repositories, and no new repository is scanned after 20 seconds).

**When to enable it.** When your team keeps dated work records and wants a nudge on the day code lands without one. Set `WORK_RECORD_AUTHOR` in the `env` block of your local, gitignored settings file (created from `.claude/settings.local.json.example`, see `docs/CUSTOMIZATION.md`), one value per developer.

**Scaffold mode** (`.claude/settings.json`): add one object to each of the `hooks.Stop` and `hooks.SessionStart` arrays, next to the existing entries.

```json
{
  "matcher": "",
  "hooks": [
    { "type": "command", "command": "sh \"$CLAUDE_PROJECT_DIR/.claude/hooks/py.sh\" \"$CLAUDE_PROJECT_DIR/.claude/hooks/work-record-and-livedoc-gate.py\"" }
  ]
}
```

**Plugin mode** (`.claude/hooks/hooks.json`): the same object for each of the two arrays, with plugin paths.

```json
{
  "matcher": "",
  "hooks": [
    { "type": "command", "command": "sh \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/py.sh\" \"${CLAUDE_PLUGIN_ROOT}/.claude/hooks/work-record-and-livedoc-gate.py\"" }
  ]
}
```

In plugin mode the hook still reads the project from `CLAUDE_PROJECT_DIR` (then the event's `cwd`), so it checks your project, not the plugin folder.

**Environment variables.**

| Variable | Default | Effect |
|---|---|---|
| `WORK_RECORD_AUTHOR` | unset | Whose journal to check. Unset: the hook is silent. |
| `WORK_RECORD_DIR` | unset | Journal directory, relative to the project root unless absolute. Overrides both default layouts. A value that is not an existing directory makes the hook silent. |
| `WORK_RECORD_REPOS` | unset | Extra repositories to scan for code and living documents, separated by `os.pathsep` (`:` on macOS and Linux, `;` on Windows), relative to the project root unless absolute. |

**Test.** `.claude/hooks/tests/test_work_record_livedoc_gate.py`: 21 cases (8 that must fire, including the positive control, 11 that must stay silent, 2 fail-open). It builds throwaway repositories under `HOOK_TEST_TMP`, runs every git call as `git -C <fixture>` with global and system git config disabled, and removes its fixture folder at the end. Run it from the repository root:

```bash
PYTHONDONTWRITEBYTECODE=1 python3 -I .claude/hooks/tests/test_work_record_livedoc_gate.py
```

It exits 0 when every case passes and the positive control fired, 1 otherwise, and 2 when the fixture cannot be built. "Today" is the local date, so a run that straddles midnight can fail; re-run it. Measured when the hook was added (macOS, Python 3.14): 21 of 21, exit 0, with `HOOK_TEST_TMP` pointing under `/private/tmp`.

---

## Related

- `.claude/hooks/hooks.json` and `.claude/settings.json`: the hooks registered by default.
- `docs/HARNESS-VERIFICATION.md`: confirm a hook you registered actually loads.
- `docs/CUSTOMIZATION.md`: permissions, hooks and the rest of the setup.
- `.claude/rules/git-workflow.md`: the commit and push policy git-guard enforces.
- `.claude/skills/deliver/`: the program whose rounds dispatch-guard and ask-guard protect.
- `.claude/rules/work-records.md` and `.claude/standards/WORK-RECORDS.md`: the journal policy the reminder hook checks.
- `docs/ENG-PACK.md`: the optional eng pack, whose references name git-guard and dispatch-guard as the opt-in guards a project may register (`orchestration-mechanics.md` section 16, `team-mode.md` rule 2).
