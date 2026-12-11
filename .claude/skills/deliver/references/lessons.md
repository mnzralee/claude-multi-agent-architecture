# Lessons ledger

Programme delivery mistakes, each with a detector. Read at intake (phase 1 entry). No script puts these entries into a prompt: each task author cites the entries for its lanes by id, every seat states which entries it checked, and the contract-writer prompt in `.claude/workflows/deliver-round.js` carries the rule of L-017 and L-019 itself. Validate this file with `node .claude/skills/deliver/scripts/ledger.mjs lessons .claude/skills/deliver/references/lessons.md` (exit 0 when every entry is well formed).

The entries below were measured in one programme and anonymized; they keep their ids (gaps are entries that were specific to that project), their dates and their numbers. Add your own from L-100 up.

## Where a lesson belongs

| Home | Holds |
|---|---|
| `.claude/skills/multi-agent-orchestration/SKILL.md` | agentic dispatch failures (parallel boundaries, hooks, races) |
| `.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md` | false greens: a check that reported success while proving nothing |
| a skill's own gotchas section | layer gotchas for that skill's files |
| `mistakes.log` at the repository root (the napkin skill) | tool and stack gotchas with no owning skill, one line each with its prevention rule |
| `PROJECT_CONTEXT.md` (the claude-mem skill) | durable project facts and decisions |
| this file | programme mistakes with a runnable detector and an escalation |

A lesson that is also a hollow-green pattern or a gotcha cites that home instead of restating it.

## Entry format

Each field is one line. `ledger.mjs lessons` fails on a missing field, an escalation other than none, preflight or gate, or a detector with no command in backticks.

A detector is one bare command whose exit status is the verdict: 0 when the mistake is absent, anything else when it is present or the command could not look. It never ends in `echo "EXIT=$?"`, which makes every run exit 0 (a measured incident: until one audit, every detector here did, and one had been red unseen for six weeks). It never discards stderr (L-002). It searches with `command grep` or `git grep`, because in some agent shells `grep` is a function that skips gitignored files (L-009). A search that exits 1 on no match is written `...; test $? -eq 1`, so a missing folder (grep exit 2) stays red.

```
### L-<nnn> <short name>
- date: YYYY-MM-DD (UTC)
- lanes: <lane ids whose briefs receive it>
- source: <file:line>
- mistake: <what happened>
- cause: <why>
- rule: <what to do instead>
- detector: <one bare command; exit 0 when the mistake is absent, non-zero when it is present or the command could not look>
- escalation: none | preflight | gate
```

Escalation: a repeated mistake moves up one level, from none to preflight (run in every round's Verify phase) to gate (the workflow generator or a pre-push hook refuses). A pre-push change is listed for the orchestrator, because hooks are outside this skill.

## Entries

### L-001 A presence check with no absent control
- date: 2026-10-20
- lanes: infra, integration-quality
- source: a programme work record of that day (anonymized)
- mistake: a roll script tested the rollback image with `crictl images -q <ref> | grep -q .`, which printed output for every reference, a made-up tag included.
- cause: `crictl images -q` ignores the reference argument, so the presence check passed on any image.
- rule: every presence check has a control that must read absent; inspect the exact reference (for example `crictl inspecti <ref>`) and show that a made-up reference exits nonzero.
- detector: `command grep -rl -E 'crictl images -q[^|]*\|' [CUSTOMIZE: your scripts folders] --include=*.sh; test $? -eq 1` (non-zero when a file is listed or a folder is missing; it sees only this spelling in `*.sh` files, so `--quiet`, an alias, a pipe on a continuation line, output captured and then tested, and extensionless scripts pass)
- escalation: preflight

### L-002 An authentication error hidden by a stderr discard
- date: 2026-10-20
- lanes: infra, cqrs, integration-quality
- source: a programme work record of that day (anonymized)
- mistake: a key-expiry sample read zero keys under every pattern and an empty server version.
- cause: the cache client ran without a credential, and discarding stderr turned "NOAUTH Authentication required." into silence.
- rule: never discard stderr on a read whose empty answer counts as a pass; read a value that must exist (the server version) as a positive control.
- detector: `command grep -rl -E 'redis-cli.*2>/dev/null' [CUSTOMIZE: your scripts folders] --include=*.sh; test $? -eq 1` (non-zero when a file is listed or a folder is missing; it sees only the literal `2>/dev/null` on the client line of a `*.sh` file, so `2> /dev/null`, `&>/dev/null`, `>/dev/null 2>&1` and an earlier `exec 2>/dev/null` pass); `standards.mjs scan` also bans the discard in briefs and seat-written scripts, except the commit-lock form
- escalation: preflight

### L-003 Flaky positive control on a lease key
- date: 2026-10-20
- lanes: cqrs, infra, integration-quality
- source: a programme work record of that day (anonymized)
- mistake: a sweep-lease key was proposed as a positive control that "always exists while the relay runs".
- cause: each lease is set with an expiry and retaken on a longer period, so the key is absent for part of every minute and the control would flicker red and read as flake.
- rule: a positive control must be present at every read; read it at least 7 times over at least 60 seconds before relying on it.
- detector: `node .claude/skills/deliver/scripts/standards.mjs control --cmd '<control command>' --reads 7 --interval 10` (non-zero when any read is empty or exits nonzero; its self-test plants a command absent on every third read)
- escalation: none, then preflight on a repeat

### L-004 Release note drafted from a moving tree
- date: 2026-10-19
- lanes: docs, infra
- source: a programme work record of that day (anonymized)
- mistake: the release note for five rounds was drafted while the tree kept moving.
- cause: claims were read from the working tree, not from the commit that would ship.
- rule: a release note pins the shipped commit as a 40-hex SHA and is re-read against that SHA before it is filed.
- detector: `node -e 'const fs=require("fs"),d=process.argv[1];const bad=fs.readdirSync(d).filter(n=>/^\d{4}-\d{2}-\d{2}/.test(n)).filter(n=>!/^\*\*Commit:\*\* .[0-9a-f]{40}/m.test(fs.readFileSync(d+"/"+n+"/RELEASE.md","utf8")));console.log(bad.join("\n"));process.exit(bad.length?1:0)' [CUSTOMIZE: releases folder]` (non-zero for a dated release folder whose note has no 40-hex Commit line, or with no RELEASE.md; a made-up value passes, hence the second step), then `git -C <repo> cat-file -e <sha>`
- escalation: preflight

### L-005 Evidence only in a terminal
- date: 2026-10-20
- lanes: all
- source: a programme work record of that day (anonymized)
- mistake: the rollback images by tag, the authentication control and the key shapes existed only in a terminal.
- cause: commands were run by hand and their output was not captured to a file.
- rule: every claim's evidence is a file the next reader can open or a SHA; run commands through `ledger.mjs run` so the log carries its SHA and EXIT.
- detector: `node .claude/skills/deliver/scripts/ledger.mjs check $STATE/TIMELINE.json --closure` (non-zero on a DONE item whose evidence is not an existing path or a commit that `git cat-file -e` accepts)
- escalation: gate (closure item 1)

### L-006 Broad instruction turned into a decision without confirmation
- date: 2026-10-20
- lanes: program
- source: a programme work record of that day (anonymized)
- mistake: a one-line "proceed with your recommendations" was turned into a decision file, and the permission check refused the first write.
- cause: a broad instruction was read as approval of a specific list.
- rule: set out the list as numbered items, get the confirmation on the list, and quote it after the list in the decision record and in `$STATE/APPROVALS.md`.
- detector: `node .claude/skills/deliver/scripts/ledger.mjs ruling <decision file>` (non-zero when the file has no numbered list, or no quoted owner line after the last numbered item)
- escalation: preflight

### L-007 Prompts dispatched without prompt-writer
- date: 2026-10-20
- lanes: program
- source: a programme work record of that day (anonymized)
- mistake: a round's brief and the first workflow of the delivery skill went out with prompts written directly; one workflow was stopped for it.
- cause: a known rule was skipped under momentum, with no check to stop it.
- rule: every brief is written by `brief.mjs build` from a prompt-writer return in a workflow journal, and every generated round script by `brief.mjs config`; a deliver-round run binds its brief set with `brief.mjs check-set`.
- detector: `node .claude/skills/deliver/scripts/brief.mjs check-workflow <workflow script> $STATE/briefs && node .claude/skills/deliver/scripts/brief.mjs check $STATE/briefs/<brief>.md` (non-zero on a task that is not an engineered brief, or a brief whose hash does not match its journal entry; a header typed by hand fails)
- escalation: gate

### L-008 Parent gates that read child repositories run only at the parent push
- date: 2026-12-01
- lanes: every lane that changes a file in a child repository (submodule or workspace package)
- source: a programme's parent pre-run log (anonymized)
- mistake: a lane's changes were pushed, rolled and checked live, and only the parent pre-run found two reds they caused: a file left reachable only from tests, and 17 as-built pins made stale.
- cause: lane acceptance runs each repository's own gates; parent gates read the child trees at the parent pointers, and no lane's acceptance or file set named them or the as-built pages.
- rule: for a lane that changes a child-repository file, the contract adds the parent gates that read child trees, run in a push clone at the lane tips, and lists the as-built pages that cite its files in the lane's file set.
- detector: `cd <push clone> && [CUSTOMIZE: the parent gates that read child trees, chained with &&]` (non-zero when either gate is red with the clone at the lane tips, or the clone is missing; it does not check that the clone is at the lane tips, so compare `git -C <clone> rev-parse HEAD` with each tip first)
- escalation: none

### L-009 A check that reads no output as clean
- date: 2026-12-01
- lanes: all
- source: a programme plan's review findings (anonymized)
- mistake: a dependency gate was `test -z "$(git diff --name-only <rev> HEAD -- package.json package-lock.json)"`; on a revision that does not exist git wrote only to stderr, the substitution was empty and the gate exited 0. Four more commands counted search hits with no control, so a renamed folder would have read as zero hits.
- cause: the check tested the text a command printed, not the command's own exit, and nothing proved the search could see what it searched. In some agent shells `grep -r` also skips gitignored files, so a planted script under a gitignore reads clean.
- rule: test the producing command's own exit (`git rev-parse --verify` both revisions, then `git diff --quiet A B -- <paths>`); give every negative search a positive control in the same path class; search with `command grep` or `git grep`. See the empty-answer pattern in `.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md`.
- detector: `command grep -n -P '(test|\[\[?)(\s|\\t)+(-z|!(\s|\\t)+-n)(\s|\\t)+(\\*"|\\u0022)?(\$\(|\x60|\$\{[^}]*\$\()' $STATE/PLAN.json $STATE/CONTRACTS.json; test $? -eq 1` (non-zero when a planned command tests a substitution's output with `-z` or `! -n`, quoted or not, escaped or not, with `$(`, a backtick or a `${X:-$(` default, or when a state file is missing. It misses a two-step assignment, `test "$(...)" = ""` and `if [ -n "$(...)" ]; then exit 1`, and the zero-count half has no generic detector)
- escalation: preflight, because it repeats the class of L-002 (an empty answer counted as a pass); the next level is a gate in `ledger.mjs lanes` and `contracts`

### L-010 FIXED recorded on the author's own say-so
- date: 2026-12-01
- lanes: program
- source: a programme plan's review addendum (anonymized)
- mistake: a review fold marked FIXED 31 rows (3 BLOCKING, 11 CRITICAL, 17 MAJOR) that the delta review then found partial; they were reopened, and after the next version 29 were FIXED (plan-resolved, not built) and 2 TRACKED.
- cause: the author of each fix also wrote its status, naming no changed artifact and no command seen red before the change: a status can run ahead of the commit that would justify it.
- rule: a FIXED row names the changed artifact (a commit or a path) and a command that fails before the change and passes after; an independent read samples the FIXED rows before the plan goes for approval.
- detector: `node .claude/skills/deliver/scripts/ledger.mjs findings $STATE/FINDINGS.jsonl` (non-zero on a BLOCKING or CRITICAL row that is not FIXED, or a FIXED row whose fixed_by is missing or empty; it checks only that fixed_by is not empty, so prose, a made-up SHA or a missing path passes, and an empty ledger passes; all of that stays with the independent read)
- escalation: none

### L-012 A contract prescribed a shell form the settings deny
- date: 2026-12-03
- lanes: program
- source: a contract critic's BLOCKING finding (anonymized)
- mistake: to clean up a scratch fixture, the orchestrator told a lane to end a check with `rm -rf <folder>`, and the contract wrote it in. The settings deny recursive `rm`, so no seat could ever run that block, and the one check that turns red when the fixture is missing would have been lost. The contract writer flagged that the command "may refuse it", and still followed the literal text.
- cause: the orchestrator wrote a shell form from memory into an instruction a builder follows word for word, without reading the deny list, and the writer took the brief's text over its own doubt.
- rule: before a brief or contract prescribes a shell command, check it against the `deny` list in your `.claude/settings.json`, if it has one. Recursive `rm`, `git checkout .`, `git restore .`, `git reset --hard` and `git stash` as a control are never prescribed. A cleanup step restores rather than deletes: move the file back, prove it with `git diff --exit-code`, remove an emptied folder with a plain `rmdir`, then check that porcelain prints nothing.
- detector: `node -e 'const fs=require("fs");if(!fs.existsSync(".claude/settings.json")){console.log("no .claude/settings.json: no deny list to check");process.exit(0)}const d=((require("./.claude/settings.json").permissions||{}).deny||[]).map(s=>s.replace(/^Bash\(|:\*\)$/g,""));const t=require("fs").readFileSync(process.argv[1],"utf8");const h=d.filter(p=>t.includes(p));console.log(h.join("\n"));process.exit(h.length?1:0)' <contract or brief>` exits 1 when the file names a denied form (it matches text, so a quoted warning also trips it; read each hit)
- escalation: none

### L-013 A contract slot granted before the package's own start precondition
- date: 2026-12-03
- lanes: program
- source: a programme slot grant, withdrawn before launch (anonymized)
- mistake: a contract round was granted because the package came next in its queue and the token check read room. The plan said a decision record is "written before" that package starts and that its check cites it. The record was another package's output, not yet started. A contract written then would have rested on a file that did not exist. The lane's own premise check found the same gap; nothing launched.
- cause: the grant procedure checked tokens, capacity and the queue, never the package's plan section. A package's dependencies gate its build, so a contract may run before them, and that made it easy to assume nothing gates a contract at all.
- rule: before granting a contract slot, read the package's plan section and the plan's phase table for a start precondition ("written before <package> starts", "starts after"). A document or decision the contract must cite has to exist before the contract round, not only before the build.
- detector: `git show <plan sha>:<plan path> | command grep -n -E "before <package>( starts| start|\b)"` lists the lines to read before the grant (it matches text, so read each hit)
- escalation: none

### L-014 A threshold gate retyped without its exit code
- date: 2026-12-03
- lanes: program
- source: a lane's round-start disk reads against its brief (anonymized)
- mistake: a session's round-start disk reads printed 59.75 to 59.88 percent. That is used divided by the size column, which counts the filesystem's reserved blocks and reads about 3 points low. The runbook's basis, used / (used + avail), read 63.01 percent at the same time. The brief already held the right command, with an exit gate; the session retyped a shorter form without it.
- cause: a command retyped from memory or from a summary keeps the number and loses the decision. A printed percentage with no exit code is advice, and a low reading is the unsafe direction on a gate that lets work start below a threshold.
- rule: copy a threshold command verbatim from the brief, with its exit gate; the exit code is the verdict and the printed figure is for the record. Never retype it.
- detector: the command's own exit code, for example `df -B1 / | awk 'NR==2{p=$3*100/($3+$4); printf "root %.4f%%\n", p; exit !(p<[CUSTOMIZE: threshold])}'`. Proved with a planted line: the brief's form exits 1 (63.03 percent) while the used/size form exits 0 (59.82 percent), so the wrong basis passes a gate the right one refuses.
- escalation: none

### L-015 A backslash-u escape in a task text arrived as the character it names
- date: 2026-12-03
- lanes: program
- source: a round stopped before any contract write; a byte comparison of the delivered writer prompt with the task file (anonymized)
- mistake: a task's dash check named its characters as backslash-u escapes, so the task file itself held no dash. The writer prompt the workflow delivered held two literal dashes in their place. The writer would have pasted a dash check that fails on its own contract text.
- cause: the text reached the run as a string in the Workflow call's `args`, and somewhere on that path the escape was decoded into the character. Newline escapes survived. Which layer decodes it was not isolated.
- rule: a command a seat must paste verbatim names no character by a backslash escape. Build the character at run time instead: `String.fromCharCode(8211,8212)` in node, or `printf` with octal escapes in a shell. Keep task files pure ASCII, and before trusting a run, compare its delivered prompt with the task file.
- detector: `command grep -c -F '\u' <task file>` prints 0, and `command grep -c -P '[^\x00-\x7F]' <task file>` prints 0 (both exit 1 on a clean file, so read the count, not the exit)
- escalation: none

### L-016 A board or timeline time written from an estimate instead of the clock
- date: 2026-12-05
- lanes: program
- source: a programme board and TIMELINE, corrected from the clock and the handoff log (anonymized)
- mistake: times were typed for events that had just happened or were about to happen, as though they were readings: a gate marked held 13 minutes in the future, an actual_end 18 minutes ahead, a placeholder minute ("09:3x"), and a minute rounded up. It recurred six times in one programme after the first correction.
- cause: the stamp is written in the same call as the payload, and no command reads the clock for that call. A remembered "it is about now" stands in for a reading, and it drifts forward, because an action feels later than the clock says.
- rule: every time written to a board, TIMELINE, a handoff log, APPROVALS or a work record comes from `date -u` read in the same beat, or is copied from a recorded event (a push time, a commit date, a log line). Take a minute stamp only from `date -u +%Y-%m-%dT%H:%MZ`, which truncates by construction. A value with a placeholder digit is never written.
- detector: `python3 -I -c 'import json,sys,datetime as d; t=json.load(open(sys.argv[1])); t=t if isinstance(t,list) else t["items"]; n=d.datetime.now(d.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"); b=[(i["id"],k,i[k]) for i in t for k in ("actual_start","actual_end") if i.get(k) and i[k]>n]; print(b); sys.exit(1 if b else 0)' $STATE/TIMELINE.json` exits 1 on a future stamp; for a placeholder, `command grep -n -E '[0-9]{1,2}:[0-9]x|[0-9]x(:[0-9]{2})?Z' <file>; test $? -eq 1` (positive control: a line "10:5xZ" hits; "10:59:30Z" does not)
- escalation: gate (a written lesson that recurred: `ledger.mjs check` should refuse an actual_start or actual_end later than the clock)

### L-017 A finding that predicted a red build was filed MAJOR and let through the fold
- date: 2026-12-05
- lanes: program, every contract lane
- source: a contract critic's MAJOR finding and the build round that then stopped on exactly that failure (anonymized)
- mistake: a critic's MAJOR said a prescribed file read would fail the package's type-check; the fold takes only BLOCKING and CRITICAL into the next version, so the next version kept the form, and the build round stopped on that failure. In the same beat a replacement control was ruled that could never go red, because the barrel it checked did not export the subject. Later recurrences: an acceptance command that throws ENOENT, a hollow gate whose `cd` can fail and still exit 0, a spy made before the logger rebuilds its methods so a correct build reads red, and a build amendment whose edits changed the count a named gate expected.
- cause: severity is the critic's view of design impact, not of whether the tree compiles, so a sure build failure can arrive labeled MAJOR. A control named after a mechanism reads as able to fail until someone looks at what it imports.
- rule: any finding, whatever its label, that predicts a red or paused build on correct code is folded as BLOCKING: a compile, type-check, build or test-collection failure, an acceptance command that errors or whose expected exit contradicts its own probe, a hollow gate, or a correct build read red. Before a ruling names a control, open the control's file and confirm it imports or reads the subject. Before accepting a build amendment, re-derive the expected value of every gate that reads a file the amendment edits.
- detector: `command grep -n -i -E 'TS[0-9]{4}|does not compile|type-check|tsc |build (fails|breaks)|cannot (find|resolve) module|collection|ENOENT|hollow|exits? (0|1|2) (where|when|but)|reads? (it )?red|red on a correct|throws' <findings file>; test $? -eq 1` over every MAJOR and MINOR row (non-zero on a hit, which is re-labeled BLOCKING; proved on one critic's rows: it matched two of three such MAJORs, and the third, the early spy, matched nothing, which is why each remaining MAJOR is also classified by hand against the rule before a contract is accepted)
- escalation: preflight (a written lesson that recurred)

### L-018 A build round with ordered lanes was launched in parallel, twice
- date: 2026-12-05
- lanes: every lane with ordered seats
- source: a build round stopped before any seat wrote, and resumed with `sequential: true` (anonymized)
- mistake: the launch args were rebuilt from the lane list and the earlier round's args, and nothing in either said the lanes depend on each other. The earlier round had hit the same pause and the note did not carry forward.
- cause: the lane order lives in the contract and in the brief writer's notes, but the args the launch reads hold only the lanes, and the round script's default is parallel. A launch that leaves `sequential` out is valid to the script, so nothing refuses it.
- rule: a round whose lanes depend on each other carries `"sequential": true` in its args source file, and the launch passes that file verbatim, never args retyped from a lane list. Make the args file read-only once written.
- detector: `node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); process.exit(a && a.sequential===true ? 0 : 1)' $STATE/rounds/<label>/args.json` exits 0 before launch (proved: the args file exits 0; the same file with sequential removed exits 1)
- escalation: preflight (a lesson that recurred)

### L-019 A critic's zero was read as proof that a contract was sound
- date: 2026-12-05
- lanes: every contract lane
- source: two 5-Whys of contract rounds that hit the two-failure stop (anonymized)
- mistake: a contract version was accepted when its critic counted zero BLOCKING or CRITICAL, and each new version's count was read as the measure of progress. One contract took six versions and another four; a CRITICAL sat unchanged through three versions while critics reported zero, and a MAJOR was byte-identical in three versions, missed by two critics. A later contract failed twice on the same cause: a mock reset that wiped the prescribed mock, then a token helper that minted a new identity on every call.
- cause: the task asked the contract to design and verify harness mechanics (commands, expected exits, fixture behavior) that the writer could not run and the critic could only read. A critic reading two thousand lines samples them; its zero reports what it read, not what the contract holds. Text carried from an earlier version was fenced off from the walk, so latent defects survived.
- rule: a contract prescribes product properties and the commands that prove them. A read-only probe settles only what the files say. An output that depends on how code or a test harness runs (a mock and its reset, a token or fixture helper, a seed, an exit code) is run by the writer at the pins in a scratch worktree with the real helpers, its log path cited, or marked BUILDER PROBE. Text carried from an earlier version is held to the same rule. A critic's count is one input to acceptance, beside L-017 and a hand classification of every remaining MAJOR; after two failed versions the package goes to the two-failure procedure, not to another version.
- detector: `node .claude/workflows/__tests__/deliver-round.test.mjs` (checks k16a and k16b: the contract-writer prompt and the round contract template require the run or the BUILDER PROBE mark, carried text included, and never say a read-only probe suffices)
- escalation: none as a gate (the rule lives in the prompt and the template every contract writer reads, and the k16 checks guard that text)

### L-020 A deletion was checked for its readers, but not for what it read
- date: 2026-12-06
- lanes: every lane that deletes code
- source: a builder's BLOCKING pause on a build amendment (anonymized)
- mistake: an amendment told a seat to delete eight unused exported types. Each had no reader, but one was the only reader of a schema, and the dead-code tool makes unused exports an error, so the deletion would have made a new failure at the push. The seat measured it (unused exports 3 to 4) and paused.
- cause: an unused-export check treats each name on its own, but a deleted line can be the last use of another name. The amendment's expected tool output was derived from the names being deleted, not again for the tree after the deletion.
- rule: before a plan, an amendment or a seat deletes a line, it lists every name the line reads as well as every reader of the line, and greps each read name for a remaining reader outside the deleted lines, its own definition and comments. A name left with none is a PAUSE, or the plan keeps the line. An expected tool count after a deletion is derived again for every category the tool reports.
- detector: `[CUSTOMIZE: npx knip]` run on the tree after the deletion, compared with the expected count per category (non-zero on any new unused export)
- escalation: none

### L-021 A gate run in a clone measured the clone's copy of the documents
- date: 2026-12-06
- lanes: every lane that pushes from a clone, and any gate that reads parent documents
- source: a freshness gate run in a clone parent and again in the shared parent (anonymized)
- mistake: a freshness gate read 16 stale as-built pins in a clone and the red was attributed to the shared branch. The same gate in the shared parent was green: the clone had been cut before the as-built refresh commit.
- cause: a clone is a snapshot of the documents as well as of the code. A gate that compares a page's stamp with the code it checks out measures the distance between the clone's old pages and the new code, which is not the push tree's distance.
- rule: before a gate that reads parent documents is attributed to a lane or to the shared branch, either run it in the tree that will push or compare what it reads between that tree and the clone. A difference means the red belongs to the clone's snapshot. Merge the shared branch into a clone before using it for such gates.
- detector: `git -C <clone> diff --quiet <shared branch> -- [CUSTOMIZE: the documents folder the gate reads]` (non-zero when the clone's documents differ from the shared branch)
- escalation: none

### L-022 A wrapper was accepted on a trivial command and broke on the contract's own lines
- date: 2026-12-06
- lanes: every lane whose contract runs commands inside a wrapper (a CPU scope, a gate lock, a log filter)
- source: an amendment's wrapper form tested by the orchestrator on the contract's own lines (anonymized)
- mistake: a wrapper form was specified without its shape, accepted on a command that shares nothing with the lines it will carry, and failed on four of the contract's lines. The test of it printed the shell's environment, including two session-local tokens, which were deleted at once.
- cause: a command line is also a program text. A line that starts with a builtin (`cd`), starts with an assignment, carries its own single quotes or reads an unexported variable changes meaning when a quoting layer or a prefix is put around it, and a trivial stand-in has none of those properties.
- rule: a wrapper is specified as a property (the line is run byte for byte as the contract writes it, its exit code passes through) and proven on at least one real line of each shape the contract holds (leading builtin, leading assignment, embedded quotes, an exported variable). The portable form is a file written with a quoted heredoc and run as `bash <file> </dev/null` under the wrapper. A wrapper test never uses a stand-in that can reduce to a bare `env`.
- detector: `bash "$SCRATCH/<id>.sh" </dev/null` under the wrapper, for each line shape, with the heavy command replaced by `true` (prints the line's own EXIT and the wrapper's, both 0)
- escalation: none

### L-023 A gate was proven on what it refuses and never run on nothing
- date: 2026-12-06
- lanes: every lane that builds a gate, check or guard that reads a set of inputs and reports a count
- source: an independent review's BLOCKING finding on a gate that three build rounds, a critic, a verifier and the ledger had passed (anonymized)
- mistake: the gate, run against a folder that exists and holds no input, printed PASS with "0 files read" and exit 0. A planted offending input exited 1; a missing folder exited 2. Each check had asked what the gate refuses and none what it prints on nothing.
- cause: an existence check was read as an input check. A gate that passes on an empty input has confirmed that it found nothing, not that nothing is there to find. The count was computed and printed and compared with nothing.
- rule: every gate has a floor, written in its contract: the least number of inputs it must have read, and below it the gate refuses in its "could not read" class and never passes. The contract critic carries a standing lens: what does the gate print on zero inputs, on one and on a missing one.
- detector: `! <gate command> <empty folder of the right shape>` (non-zero when the gate exits 0 on an empty input; also run it on one planted offending input, which must refuse, and on a missing folder)
- escalation: none, then a shared helper that runs the three roots for any gate script on a second occurrence

### L-024 A delta moved a shared definition for five rows and left the sixth on the old one
- date: 2026-12-06
- lanes: every lane that writes a contract as a delta of an earlier one
- source: a contract critic's CRITICAL finding (anonymized)
- mistake: a contract version changed the spec set a mutation check runs and moved five rows to the new definition. The sixth kept a revert that pointed the harness at one spec file through an override, so its control could not exit 0 on a correct build.
- cause: the delta table named the rows its author remembered. A shared definition has more users than the one the change started from, and nothing listed them.
- rule: a delta that changes a definition used by more than one row names every row that uses it, found by a search of the contract text for the definition's name, and the delta table lists the search and its hit count. A row that narrows a check states what it leaves out and shows that the expected exit still holds without it.
- detector: `command grep -c -F '<definition name>' <contract file>` printed beside the delta table's row count (the two must agree; read the count, not the exit)
- escalation: none
