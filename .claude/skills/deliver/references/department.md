# The delivery department

Read when assigning lanes, choosing a seat, or deciding which agent owns a capability.

## 1. Organization

```
                     Owner (scope, decisions, production go)
                                      |
               Program lead: main session, skill deliver (+ plan-feature)
                                      |
  +------------+----------+-----------+------------+----------------+--------------+
  |            |          |           |            |                |              |
Architecture Security   UI/UX      Layer lanes  Testing and      Integration    Docs and
(architect) (security) (uiux-      (below)      e2e (tester,     and quality    work records
                       designer)                e2e-tester)      (integration-  (main session,
                                                                 lead)          work-recorder,
                                                                                librarian)
  Layer lanes, each led by supervisor (lane planner) with the lane's skill; seats are the lane's agent:
    frontend (frontend-impl) | backend (backend-impl) | data (db-specialist) | CQRS (cqrs-specialist)
    infra and devops (docker-deploy, infra-impl; [CUSTOMIZE: the operations owner] decides cluster changes)
    [CUSTOMIZE: your domain lanes, each with its builder agent]
  Shared seats: prompt-writer (every brief), verifier (every round), reviewer (critic),
    debugger (two-failure stop), researcher (discovery, SERB Wave 1)
```

Only the main session starts subagents and talks to the owner, so the program lead and the docs lead are the main session. Models per role are in `references/dispatch.md` section 1. The round every lane runs is `references/round.md` section 1 (contract first); this file assigns its seats.

| Lane | Lead | Seats | Skill or rule named in the brief | Contract kinds it produces |
|---|---|---|---|---|
| Architecture | architect | architect | plan-feature, api-design, `.claude/rules/clean-architecture.md` | API, event (freezes them) |
| Security | security | security | `.claude/rules/security-standards.md`, review | none (reviews) |
| UI and UX | uiux-designer | uiux-designer, design-director, design-critic | frontend-design-system, design-director, `.claude/rules/hig-design-principles.md` | UI build contract; visual design spec |
| Frontend | supervisor | frontend-impl | frontend-design-system, `.claude/rules/frontend-engineering.md` | frontend consumer tests |
| Backend | supervisor | backend-impl | backend, api-design | API, event |
| Data | supervisor | db-specialist | `.claude/rules/database-safety.md` | schema |
| CQRS | supervisor | cqrs-specialist | backend (the outbox section) | event |
| Infra and devops | supervisor ([CUSTOMIZE: the operations owner] for cluster changes) | docker-deploy, infra-impl | `.claude/rules/container-image-naming.md`, `.claude/rules/container-instance-naming.md` | metrics, storage |
| [CUSTOMIZE: domain lane] | supervisor | [CUSTOMIZE: builder agent] | [CUSTOMIZE: the lane's skill or rule] | [CUSTOMIZE: contract kind] |
| Testing | tester | tester, e2e-tester | tdd-workflow, `.claude/rules/tdd-discipline.md`, `.claude/rules/testing-pyramid.md`, `references/test-patterns.md` | none |
| Integration and quality | integration-lead | tester, e2e-tester, verifier, reviewer, security | `references/integration-lane.md`, `references/rubric.md` | accepts all |
| Docs and records | main session | work-recorder, librarian | work-recording, claude-mem | none |

## 2. Roster and discriminators

The roster is the agent files in `.claude/agents/`. Overlap is settled by the discriminator in each description, never by a merge or rename:

- reviewer is the per-change adversarial verdict; code-quality-auditor is the audit of existing code (`standards.mjs rubric --all <dir>`, `references/rubric.md`); security owns authorization, money and personal-data paths.
- tester authors tests; e2e-tester runs live journeys; verifier re-runs the claims of a round and judges each item.
- infra-impl owns manifests and rollout; docker-deploy owns images.
- researcher reads code with Grep and Glob; librarian reads documents and the project memory.
- supervisor plans a lane; it cannot spawn, so every spawning step belongs to the main session.
- evaluator scores against an explicit rubric (evaluator-optimizer skill); watchdog watches a long run for stalls.

A domain lane with irreversible effects (`[CUSTOMIZE: for example a ledger, a smart contract or a payments integration]`) gets: a test written red first in the lane's own runner; a drift check of every published interface it owns (ABI, schema or wire format); a parity test for every change that touches stored layout; its interface handed to the integration lane as a contract; and a security checklist written for that domain. Run its builder at the opus tier when its changes cannot be undone.

## 3. The UI and UX design lead

A UI design skill run inline puts a large skill and its renders into the program lead's context. uiux-designer designs and audits screens, flows, states, accessibility and copy, renders them in Chromium and WebKit (`references/test-patterns.md`, "Render matrix"), and writes the build contract that frontend-impl implements; frontend-impl composes and does not invent, so it cannot set the contract it is judged against.

Owner-level design decisions need the owner, and a subagent cannot ask the owner. So uiux-designer returns owner-level decisions as PAUSE with a decision list; the main session puts the list to the owner and appends the quoted answer to `$STATE/APPROVALS.md` (`- subject: ui-contract <id> <version>`). The build contract stays DRAFT until then, and `ledger.mjs check --approvals` refuses a WP that starts building a screen whose contract has no approval entry (`references/spine.md` section 7). The owner-class decision kinds and the `go:` line are defined in `references/round.md` section 1.

## 4. When to dispatch the design and integration agents

- integration-lead: at every layer handoff, at phase 6 and before closure.
- uiux-designer: before frontend-impl on any new or changed screen, and to audit a rendered screen.
- design-director and design-critic, in the order the design-director skill sets (`.claude/skills/design-director/SKILL.md`). On a product screen uiux-designer writes the UX contract first, design-director composes it into a visual spec and may not redefine behavior, states, data or accessibility (where the contract cannot be composed clearly it sends uiux-designer a revision request and waits for the answer), then the owner's go, frontend-impl, design-critic (visual QA) and the uiux-designer audit or the verifier for acceptance. On a marketing page design-director runs alone before the build. In a round the director is a documented pre-step: it runs before the round, and the contract seat cites its spec in the round contract; the round's seats and `deliver-round.js` are unchanged. design-critic's VISUAL QA PASS is not acceptance.
