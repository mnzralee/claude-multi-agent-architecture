---
paths:
  # [CUSTOMIZE: add your own request, handler and worker folders]
  - "**/route.ts"
  - "**/*.controller.ts"
  - "**/middlewares/**"
  - "**/error*.ts"
  - "**/errors/**"
  - "**/lib/bff/**"
  - "**/lib/http/**"
  - "**/logger*.ts"
  - "**/telemetry/**"
  - "**/workers/**"
  - "**/*.use-case.ts"
  - "**/handlers/**"
---

# Error Observability

> The question this rule answers: are errors and logging strong in every layer, end to end, so
> that when something fails we know exactly where it is failing?

**A failure must be locatable from the evidence the system emits.** That is the whole
rule, and it is a different question from whether the failure is handled.
`production-grade-code.md` governs whether an error is CAUGHT and TYPED; this one
governs whether an engineer holding only the logs, the response and the user's
report can name the failing component without guessing.

An error that is caught, logged as `Operation failed`, and returned as a 500 is
handled and unlocatable. It satisfies every other rule in this kit and is
worthless at 3am.

---

## Why this rule exists, measured rather than assumed

A measured incident: a five-layer audit of one project, each layer's verdict then attacked by an
independent reviewer instructed to default to refuting. **Four layers self-graded ADEQUATE and
one WEAK. All five verdicts were REFUTED.** 13 blocking or critical findings, 55 silent
swallows. The audits were not careless: every one of them **traced the tidy path and
generalized from it**, which is the failure mode this rule is shaped around.

The five findings worth carrying, because each one is a class rather than an instance:

| Measured | Why it is the interesting kind of broken |
|---|---|
| **181 of 187 backend-for-frontend (BFF) proxy routes emitted no log line on an upstream non-2xx**, and the shared error envelope carried no request id (`grep -c logger` over the shared proxy factory returned 0, against a control of 33 across the app's API route folder) | It is silent on the layer's MOST COMMON failure. The fix already existed at 6 call sites instead of in the factory, so the fix was real and did not reach 181 routes |
| **A 2xx carrying `success:false` was delivered to the client as a SUCCESS** (44 route files). The client branched on `response.ok`, so nothing threw | A failure that arrives as a success is invisible to every error path ever written. The two tests covering it asserted the body and never the status, so the defect sat INSIDE the tested region |
| **`correlationId` was written by 2 of 21 outbox producers**, and the submitter fell back to `requestId` then to `command.id` | **The field was never null and was often the row's own primary key, so its PRESENCE proved nothing.** A join key that always has a value and is usually unjoinable is worse than an absent one, because it reads as working |
| **Five services registered no `unhandledRejection` or `uncaughtException` handler**, and pino logs rejections under `reason`, which was absent from the serializers | The process dies or leaks and the one line that would say why is unserialized |
| **No timeout existed anywhere in the BFF.** The only hit for `AbortSignal\|AbortController\|timeout` was a docstring CLAIMING one | A docstring asserting a control that does not exist is worse than no docstring: it stops the next reader looking |

---

## Rule 1: every failure carries a join key, and the key must be able to be absent

A correlation id is only useful if it can FAIL to be present. A field that is
defaulted, coalesced or fallen back to some other identifier is not a join key, it is
a decoration that always renders.

- **Mint once at the edge, adopt on every hop, log at both ends.** For example, mint
  `x-request-id` as `req_<32hex>`, deliberately non-UUID so a PII scrubber that redacts
  UUIDs cannot redact it. Adopt an inbound id; never re-mint one that arrived.
- **NEVER fall back to another identifier.** `correlationId ?? requestId ?? command.id`
  produces a field that is always populated and usually unjoinable. Log it as absent
  and let the gap be visible.
- **The retry and the refresh paths need it too, and they are where it goes missing.**
  In the audited project the whole auth token refresh path carried zero references to the
  header. A join that breaks precisely on the retry breaks when you most need it.
- **Rebuilding a `Request` drops every header.** 10 of 11 `new Request(...)` sites in
  the audited app dropped the id and then re-entered the scope, minting a different one. If you
  rebuild, copy the id explicitly.

## Rule 2: the shared path is the only place a fix counts

If a defect is in a factory, a middleware or a base class, **fix it there**. Fixing it
at call sites produces exactly the state measured above: a correct implementation that
reaches 6 routes out of 187, while the other 181 carry the defect verbatim and look
identical from the outside.

Before fixing an observability defect at a call site, ask what fraction of the callers
the fix reaches. If the answer is not "all of them", the fix is in the wrong file.

## Rule 3: a non-2xx is an event, not a return value

Every upstream failure gets a server-side log line naming the upstream, the status, the
route and the join key, BEFORE the response is shaped. The response envelope carries
the join key so the user can quote a token that an engineer can grep.

An envelope with no id gives the user nothing to report and the engineer nothing
to search, which reduces debugging to guessing the route from a description.

## Rule 4: success is a status AND a body, and both must agree

A 2xx whose body says `success:false` must not reach a client that branches on
`response.ok`. Normalize it to a real error status at the boundary that first sees it.

**Test the STATUS, not only the body.** The tests covering this in the audited app asserted
the envelope and never the code, which is why a two-hundred-with-a-failure sat inside
covered code for its whole life.

## Rule 5: a timeout is part of error handling

An unbounded upstream call has no failure mode, it has a hang, and a hang produces no
error to observe at all. Every network call carries a deadline and the deadline's
expiry is a typed, logged, locatable failure.

**And never let a docstring stand in for the control.** If a comment claims a timeout,
a retry or a circuit breaker, grep for the mechanism before believing it.

## Rule 6: the process-level handlers are not optional

Every long-lived service and worker registers `unhandledRejection` and
`uncaughtException`, logs with the SAME serializers as everything else, and exits
deliberately. Check that the field your runtime uses (pino puts a rejection under
`reason`) is actually in the serializer set, or the one line that explains the death
is emitted unserialized.

## Rule 7: an async failure needs a subject, because it has no request

Outbox commands, projector events, OCR jobs and webhooks fail with nobody waiting. The
log line must carry the command or job id AND the correlation id of whatever produced
it, or a dead letter is an orphan. In the audited project, the submission path that recorded a
fresh external transaction id logged neither, so that one line could not be joined to the
command that produced it.

---

## What "measured" means here, and it binds this rule to itself

Every count in this file states the search behind it, and every ABSENCE carries a negative
control. A `grep` returning zero has two explanations and only one of them is "the thing
is not there".

**If your subject and your control both return zero, you have measured your own grep.**
Report COULD_NOT_ESTABLISH rather than absence. This rule was written from an audit in
which the reviewers overturned all five self-verdicts, and the recurring cause was a
correct measurement of the wrong set of paths.

---

## Checklist before shipping anything that can fail

- [ ] The failure path emits a log line naming the component, the upstream and the join key.
- [ ] The join key is absent when unknown, never coalesced to another identifier.
- [ ] The fix is in the shared factory or middleware, not at one call site.
- [ ] A non-2xx is logged before it is shaped into a response.
- [ ] Status and body agree; the test asserts the STATUS.
- [ ] The call has a deadline, and the deadline is a real mechanism rather than a comment.
- [ ] The service registers process-level handlers and their fields are serialized.
- [ ] An async failure names its command or job id.
- [ ] Nothing logs a token, an `Authorization` header, or a PII field.
- [ ] Every count in the evidence states the search; every absence has a negative control.

---

## Related

- `.claude/rules/production-grade-code.md` (no silent fallbacks, typed errors, no secrets in logs: the ingredients this rule assembles)
- `.claude/rules/deterministic-review.md` (a finding needs evidence; a log line IS the evidence at runtime)
- `.claude/rules/live-testing-rigor.md` (Gate 2's five layers; this rule is what makes the logs layer possible)
- `.claude/rules/depth-first-impact-analysis.md` (an observability defect ripples exactly as a schema change does)
