---
paths:
  - "**/*.test.ts"
  - "**/*.spec.ts"
  - "**/*.test.tsx"
  - "**/*.spec.tsx"
  - "**/__tests__/**"
  - "**/test/**"
  - "**/tests/**"
  - "**/e2e/**"
  - "**/playwright.config.*"
  - "**/playwright/**"
---

# Live-Testing Rigor

> Path-scoped (loads only on test, e2e and Playwright files) so the always-loaded baseline stays inside `context-budget.md`. When live-testing without a test file open, read this rule beside the `interactive-live-testing` skill, which is the operating playbook these gates check.

## Why this rule exists

A measured incident: a live-test session declared flows "working" off a single green signal, and the flows were broken in reality. A chat message rendered as a UI bubble while ZERO rows persisted to the `Message` table. A WebSocket send "failed" only because the browser CSP blocked `ws://localhost`, not because the code was wrong, and the environment limitation was misreported as a product bug. This rule is the hard gate every live test must pass before any flow may be called "working". It is the runtime-evidence sibling of `deterministic-review.md` (every finding cites an artifact).

---

## Gate 1: Environment representativeness (state it BEFORE testing)

The test target must be representative of what is being claimed, and the environment plus its known limits must be named at the top of every session. A non-representative environment produces FALSE results.

| Confounder | False result it produces | Mandate |
|---|---|---|
| Browser CSP blocks `ws://localhost` | WebSocket, realtime or socket sends always "fail" locally, regardless of code | Test WebSocket and realtime flows on a DEPLOYED build where `wss` is allowed. Never judge them against `localhost`. |
| `kubectl port-forward` (or any tunnel) dies on every pod roll | 502 or connection-refused that looks like an app bug | Re-establish the forward and retry before triaging; a dead tunnel is never a product finding. |
| A local frontend calls a STALE deployed backend | A backend fix appears absent; a fixed bug appears live | Confirm which backend the frontend actually dials; verify the running image is the one under test. |

State at session top: the environment (local dev or deployed), the exact build or image under test, and the environment's known limits. A claim made in a non-representative environment is inadmissible.

---

## Gate 2: Full-stack verification (UI is NOT proof)

A flow is "working" only when verified at EVERY layer, each with its own artifact. A 200 or 201 plus a rendered UI element is NOT proof.

1. **UI** shows the correct TERMINAL state (not an optimistic intermediate). Artifact: screenshot path.
2. **Network** request returned the right status. Artifact: method, URL, status code.
3. **Persistence**: the data actually landed. Artifact: the database row count went up (for example `Message` count +1), shown verbatim.
4. **Service logs** are clean across the involved services. Artifact: the relevant log lines (or "no errors" with the command run). `error-observability.md` is what makes this layer readable.
5. **Async settlement** (outbox, projector, queue, webhook) reached its TERMINAL state. Artifact: the terminal status row.

Persistence and settlement are the layers that lie when only the UI is checked. Always verify the database and the async terminal state directly.

---

## Gate 3: No "working" on a partial signal

Declaring a flow fixed or working from a single green signal is forbidden. A green request status is not a working feature. The complete chain in Gate 2 is mandatory before the word "working", "fixed", or "passing" is used. An optimistic UI render with no persisted row is a FAIL, not a PASS.

---

## Gate 4: Triage every failure into exactly one bucket

Every observed failure is exactly one of:

- **(a) real product bug**: a defect in the code under test.
- **(b) environment limitation**: name which one (CSP and `ws`, dead port-forward, stale backend, and so on).
- **(c) test-harness artifact**: for example "Unable to add filesystem: <illegal path>" is a benign Chrome DevTools message, not a product bug.

Never report environment noise (b) or harness noise (c) as a product bug, and never report product misbehavior as "working". The bucket and its evidence are stated with each failure.

---

## Gate 5: Systematic coverage, not reactive one-bug-at-a-time

Enumerate EVERY operation up front with its user stories, functional requirements (FR), and non-functional requirements (NFR). Test each. Record an honest verdict per operation: PASS, PARTIAL or FAIL, each citing an artifact. Reacting to one bug at a time, then stopping when it goes green, is not coverage.

### Mandatory edge and adversarial cases

Per operation, also test: self-send or self-add, invalid identifier, session expiry mid-flow, double submit and idempotency, empty states, and permission boundaries. A flow with only the happy path verified is PARTIAL, never PASS.

---

## Gate 6: Six-lens audit

Every operation is judged through all six lenses; a finding from any lens is tracked:

- **Developer**: code is clean and tested.
- **Engineer**: end-to-end, no gaps, no stubs, no silent fallbacks.
- **Architect**: correct service boundary, no wrong-service coupling.
- **Review board**: every finding carries deterministic evidence (`deterministic-review.md`).
- **User**: the experience is complete, no dead ends.
- **Owner**: product-complete and trustworthy for the decisions people make with it (money, identity, anything irreversible).

---

## Evidence requirement (binds all gates)

Every PASS, PARTIAL or FAIL cites a verifiable artifact: an HTTP status code, a database row count (before and after), a log line, or a screenshot path. Narrative without an artifact is inadmissible, the same bar as `deterministic-review.md`. Capture network requests, console output, the database query and the service logs as evidence, not screenshots alone.

---

## Pre-"working" checklist

- [ ] Environment named and confirmed representative for this flow (Gate 1); realtime and socket flows tested on a deployed build, not `localhost`.
- [ ] All five layers verified with artifacts: UI terminal state, network status, database persistence (+1 row), clean logs, async terminal state (Gate 2).
- [ ] No single-signal "working" claim made (Gate 3).
- [ ] Every failure triaged into (a), (b) or (c) with evidence (Gate 4).
- [ ] Every operation has a PASS, PARTIAL or FAIL verdict; edge and adversarial cases run (Gate 5).
- [ ] Six lenses applied; findings tracked (Gate 6).

A flow missing any applicable box is NOT "working".

---

## Related rules and skills

- `.claude/skills/interactive-live-testing/SKILL.md` (the playbook this rule gates)
- `.claude/rules/deterministic-review.md` (every finding needs evidence; same bar)
- `.claude/rules/ai-agent-engineering.md` (verify the artifact, not the claim)
- `.claude/rules/error-observability.md` (what makes the logs layer locatable)
- `.claude/rules/depth-first-impact-analysis.md` (the layer stack a flow traverses)
- `.claude/rules/database-safety.md` (database verification must never run against a live database from a test shell)
