# SERB board, the critic and the attack list

Read before phase 3 and before any review. The seat list matches the review-board skill (`.claude/skills/review-board/SKILL.md`), its prompt `.claude/prompts/review-board.md` and `.claude/rules/deterministic-review.md` ("Discovery-Wave Agent Outputs Must Be Ground Truth"). Which tiers run the board is in `references/spine.md` section 4: every tier that writes a plan runs all nine seats; only the two Wave 1 skips below exist.

## 1. Seats

| Wave | Seat | Agent type | Model | Tools | Evidence it must return |
|---|---|---|---|---|---|
| 1 | Agent 1 Codebase Deep Explorer | researcher | its frontmatter | Read, Grep, Glob | file paths, selectors, endpoints with file:line |
| 1 | Agent 2 Best-Practices Researcher | architect | its frontmatter | Read, Grep, Glob, WebSearch (from its frontmatter; a brief cannot add tools) | recommendations with URLs |
| 1 | Agent 3 Live-State Verifier | verifier | sonnet | Bash, the read-only list in its brief (the namespace or target listed first) | literal output; an empty result only after the target was shown to exist |
| 1 | Agent 4 Dependency and Risk Mapper | supervisor | sonnet | Read, Grep, Glob (`git log` through an evidence request) | dependency graph with file:line, risk matrix, rollback per phase |
| 2 | Agent 5 Chief Architect | architect | opus | Read, Grep, Glob, WebSearch | findings citing Wave 1 output or file:line; `evidence_request` for any command |
| 2 | Agent 6 Testing and Reliability Lead | integration-lead | opus | Read, Grep, Glob, Bash | selector audit against Agent 1's ground truth; flakiness with run evidence |
| 2 | Agent 7 Security and Compliance Lead | security | opus | Read, Grep, Glob | as Agent 5, plus the domain security checklist of `references/department.md` section 2 on irreversible changes |
| 2 | Agent 8 DevOps and Infrastructure Lead | verifier | sonnet | Bash, read-only list in the brief | cross-reference with Agent 3; startup and cleanup scripts returned in the report, never written |
| 2 | Agent 9 Quality and Standards Lead | reviewer | opus by override in the dispatch | Read, Grep, Glob | plan quality (below), never a code score at plan time |
| 3 | Synthesis | main session, plus one verifier dispatch for evidence requests | session model | all | dedup, conflicts settled by re-running the check (deterministic-review.md "Cross-Agent Validation"), GO, YELLOW or RED |

Agent 6 runs on the integration-lead at opus: its acceptance decisions are the integration lane's, and the dispatch table sets that seat at opus (`references/dispatch.md` section 1). Agent 9 runs the reviewer at opus by override, matching the frontier tier `.claude/prompts/review-board.md` gives that seat: a plan-quality verdict that gates execution is worth the top tier.

Agent 8 never runs on infra-impl: infra-impl holds Write and Edit, and "review-only" in a brief is not a control. Production, credential and metered steps never run in a subagent, with one exception this skill makes: read-only live-state reads by Agents 3 and 8, because Wave 1 requires live checks (`.claude/prompts/review-board.md`, rule 5). The guard is a detector the main session runs before and after each of those seats, printing versions and never values:

```
set -o pipefail; [CUSTOMIZE: a read-only listing of resource versions, for example kubectl get deploy,sts,cm,secret -A -o jsonpath='{..resourceVersion}'] | sha256sum; echo "EXIT=$?"
```

A changed hash is a finding; because another session may roll something in the same window, the finding is settled by reading the event log for the window, not by assumption.

Agent 9 at plan time judges the plan, since no code exists yet (estimates realistic, success criteria measurable). Its brief carries, and it scores:
1. Plan completeness: `node .claude/skills/deliver/scripts/ledger.mjs scope $STATE` and `ledger.mjs check $STATE/TIMELINE.json` output on the proposed ledger.
2. Estimate realism: each WP's P50 and P80 against the programme's measured velocity file (`[CUSTOMIZE: path to your velocity record]`), with the outliers named.
3. Acceptance quality: every acceptance command in PLAN.json is runnable (captures its own EXIT, names a path that `ls` finds, expects a stated exit code).
The code rubric (`references/rubric.md`) runs only in the Review phase of a round.

## 2. Evidence route for seats without Bash

Judgment seats (architect, reviewer, security) hold no Bash, for two reasons: Bash cannot be made read-only by frontmatter, and a seat without a shell gives the tooling independence a second review level asks for. Every finding that needs a command carries `evidence_request: ["<exact command>"]`. The main session sends all requests of a wave or a round to one verifier dispatch, saves its answers as `[{ command, exit, output }]` (in a round, `$STATE/rounds/<round>/evidence.json`), and `ledger.mjs round` fails while a request is unanswered. A finding whose output does not confirm it is filed as an unverified concern (deterministic-review.md "When Findings Are Rejected"), never dropped. Wave 2 seats also cite Wave 1 output directly.

Detector for a read-only seat that wrote anyway: `git -C <repo> status --porcelain` before and after, compared by the main session; and the version hash above for live-state seats.

Skip rules: Wave 1 Agent 2 may be skipped when the state of the art is well known; Agent 3 for pure code changes that touch no live state. Fold-in cap: BLOCKING and CRITICAL only; MAJOR and MINOR become rows in `$STATE/FINDINGS.jsonl`, which the work-recorder summarizes in the work record.

## 3. The critic

One agent: reviewer. It is the per-change adversarial verdict, the SERB Agent 9 seat and the phase-2 design-review critic (a critique of the architecture design, not of rendered pages: visual QA of renders belongs to the `design-critic` agent). It holds no Write, so the main session writes any critique file from the reviewer's structured return.

Attack list. The reviewer runs every item and writes a result line for each, including "no finding". The lines go in the critic's `attack_list`, a required, uncapped array of strings in the critic schema of `.claude/workflows/deliver-round.js`, one line per item: `<n> <name>: <tickets of its findings, or no finding>`. The record is not a finding: `ledger.mjs findings-append` writes no row for it and `ledger.mjs round` ignores it. Under a script with no `attack_list` (the older round script and the round body of `references/round.md` section 3) the reviewer returns the record as one MINOR finding with ticket `<round>-ATTACK-LIST` whose fix reads "record only; close REJECTED once read". Detail: `references/round.md` section 4.
1. Premise: the defect, file or behavior the brief asserts exists (`scripts/premise-check.mjs` checks every cited path; the reviewer checks the claim).
2. Duplication: an existing helper, type, skill or agent does this (a Grep for the name as an evidence request; `.claude/rules/operating-standard.md` item 5).
3. Hollow check: would the test or gate pass with the change reverted; what makes it red; was it seen red (a revert re-run as an evidence request).
4. Missing gate: the round's gates against the tier row in `references/spine.md` section 4.
5. Contract drift: producer and consumer disagree; a stale published interface.
6. Partial failure and rollback: an old instance beside a new one; a migration half applied.
7. Concurrency: two replicas, retries, idempotency, races between sweeps.
8. Security: authentication, ownership-level authorization, input validation, secrets in code or logs.
9. Data safety: destructive operations, live database exposure, the migration path (`.claude/rules/database-safety.md`).
10. Observability: join key, non-2xx as an event, timeouts, process handlers (`.claude/rules/error-observability.md`, Rules 1 to 7).
11. Terminology and presentation: the project terminology `[CUSTOMIZE: your glossary]`; no internal ids in the UI; faithful presentation of every rendered value (`.claude/rules/faithful-presentation.md`).
12. Stale facts: namespaces, hosts and counts typed rather than computed.
13. Scope creep: unrequested tidying or features.
14. Efficiency: N+1 queries, unbounded loops or fan-out, missing pagination.
15. Behavior preservation in a refactor: characterization tests first (`.claude/rules/anti-entropy.md` item 5).

Triggers: after phase 2 (architecture design review); on every round contract (the Critique step of `references/round.md` section 1); as SERB Agent 9; in the Review phase of a round whose brief says open scope; before every release (a read of the whole train); on any change request that touches a gate.

## 4. Severity, one vocabulary

| Deliver severity | Meaning | deterministic-review.md severity |
|---|---|---|
| BLOCKING | a missing or hollow gate; a production or money path without evidence; a destructive data path without `assertEphemeralTestDatabase()`; an exposed secret; a false premise | CRITICAL (and it blocks the phase) |
| CRITICAL | wrong behavior a user can reach; a broken contract | CRITICAL |
| MAJOR | a defect with limited reach; a behavior without a test | HIGH |
| MINOR | drift, naming, documentation | MEDIUM |

An expected output a contract asserts that its own mechanism cannot produce (the contract critic's seventh attack, derive) is rated by its effect: CRITICAL when it would flip a gate verdict (a correct build read red, or a broken one green), MAJOR otherwise.

LOW is not used, so the mapping is a function. Every finding carries the Required Finding Format fields: severity, evidence, location (`where`), issue, fix, and `evidence_request` when a command is needed; a finding without evidence is inadmissible. A round exits on zero BLOCKING and CRITICAL, not on zero findings.
