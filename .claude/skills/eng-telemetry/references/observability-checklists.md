# Observability checklists

Load this file at steps 3, 9 and 10 of the eng-telemetry workflow, and when a review asks whether a signal is complete. Terms come from [common-contract.md](../../eng/references/common-contract.md). The gate, the data classes and the numeric limits are in [risk-and-gates.md](../../eng/references/risk-and-gates.md), sections 2, 6 and 17. Nothing here changes a rule that a shared file owns. Each list says what a signal of that kind must carry. A signal that fails an item is fixed, dropped, or recorded as a U- with a reason.

Contents. 1 Logs. 2 Metrics. 3 Traces. 4 Health signals. 5 SLIs and SLOs. 6 Alerting quality. 7 Context propagation. 8 Privacy. 9 Cost and cardinality. 10 Proportion.

## 1. Logs

A log records a discrete event with its context. It is not a place for a payload.

- Structured and machine-readable, one event per line, in the project's own format (usually JSON).
- Required fields on every line: time in UTC, level, service, version, environment, event name, correlation identifier, outcome.
- An event name that is stable and searchable, never a sentence built from data.
- Error events carry the error class, a message with no user data, the operation and the duration. They never carry a whole error object, stack with arguments, request body, header set or URL query string.
- Levels mean something: error for a failure someone may act on, warn for a degraded path that recovered, info for a business event that matters, debug off by default in production.
- Volume is bounded: no log inside a hot loop, sampling for high-rate info events, a size limit or rotation on any file sink.
- Logging never throws into the request path, and a failed log write never fails the request.
- The correlation identifier and the trace identifier appear on every line of a request, so a log can be joined to its trace.
- No secret, credential, token or password in any field, at any level.
- A personal field appears only with a purpose, a DATA_FLOW row and the owner's D-. A hashed or tokenized user id counts as personal until the owner classes it otherwise.

## 2. Metrics

A metric is a number over time. It answers "how much" and "how often".

- Each has a defined meaning, a unit in its name, and a type: counter for events, gauge for a level, histogram for a duration or size.
- Names follow the project's convention and are stable. A rename that a dashboard or alert uses is a change made in the open.
- For a request path, measure the rate, the errors and the duration (rate, errors, duration). For a resource, measure utilization, saturation and errors.
- Latency is a histogram with buckets that straddle the user-facing target, never an average alone.
- Success and failure are counted by an outcome label with a closed set of values.
- Each label has a bounded value set. An id, an email, a raw path, a free-text message or a timestamp is never a label. Route templates are, raw paths are not.
- Each metric has a cardinality estimate: the product of its label value counts, against the limits row in risk-and-gates.md, section 17.
- A metric no dashboard, alert or SLI uses has a stated reason, or it is removed.

## 3. Traces

A trace follows one request across boundaries. It answers "where did the time or the failure go".

- One span at each boundary a Critical journey crosses: inbound request, outbound call, queue publish and consume, store call, and any external provider.
- Span names are low-cardinality operation names. Attributes carry the outcome, the status and a bounded set of safe keys. They never carry a payload, a secret or an unclassified personal field.
- Errors are recorded on the span with the error class, and the span status is set.
- The trace identifier is on the logs of the same request.
- Sampling is stated. Errors and slow requests are kept where the platform allows. A change to a sampling rate in a shared or production project is A3.
- Baggage or propagated context carries identifiers only, never personal data.
- The span count per request is bounded. Tracing inside a tight loop is a finding.

## 4. Health signals

- Liveness says the process should be restarted. Readiness says it can take traffic. Startup says it is still starting. They are separate.
- A health check is cheap and does not write. A readiness check that calls a dependency does not cascade a dependency outage into a restart storm.
- A health route reveals no version detail, credential or internal address to an unauthenticated caller.
- A scheduled job has a last-success timestamp and an outcome. A missing run is detected by the absence of the timestamp advancing, not by a log line that never appears.
- A queue or worker has a depth or an age of the oldest item, so a stall is seen.

## 5. SLIs and SLOs

- An SLI is the fraction of good events over valid events, or a percentile of a duration, for one user-visible condition of a Critical journey. Define good and valid in words and in the query.
- Choose the SLI from the failure condition Scope named, not from what is easy to count.
- An SLO is a target for an SLI over a window. Its value comes from the owner or a Scope requirement, with its source. A value with no source is a proposal with a U-, and the gate stays open.
- An error budget is the allowed share of bad events. Alerts on budget burn are a proposal until the owner sets the objective.
- One or two SLIs per journey are enough. A dozen with no owner are noise.
- Availability and latency SLIs are measured where the user meets the service, not only inside it.

## 6. Alerting quality

An alert is actionable when someone can do something about it. Test each alert against these.

- It fires on a symptom the user or the business feels, not on a cause that may not matter.
- It has an owner role, a severity and a condition with a duration, so a single spike does not fire it.
- Its threshold has a source: a Scope requirement or an owner D-. Otherwise it is a proposal with a U-.
- Its runbook exists, opens, and gives the first responder three concrete steps and the values to expect.
- It was fired on a synthetic failure into a non-paging sink, and the result is recorded.
- A new paging alert runs first in a non-paging channel for the observation period the owner set.
- It does not duplicate another alert for the same failure. Related alerts group.
- Every mute has an expiry date.
- A route or a notification target that changes who is woken is an A3 step in a shared or production project.
- An alert that fired and led to no action is a defect to fix or remove, through a D-. It is never left to be ignored.

## 7. Context propagation

- Every inbound request carries or is given a correlation identifier and a trace context at the edge. An inbound value is validated and length-limited, because it is untrusted input.
- Every outbound call, queue message and job invocation carries the context forward. A gap at an asynchronous hop is the usual break.
- Background work started by a request keeps its parent context, or links to it.
- The context format is one convention across services, and across languages where several exist.
- The identifier is generated once, at the first boundary, and never regenerated downstream.
- A third-party boundary receives only what its contract needs. Do not send an internal identifier that would leak structure.
- Validate by following one identifier through every boundary in E0 or E1 (validation-methods.md, section 4).

## 8. Privacy

- Every field has a data class: none, personal, sensitive or secret. The owner names the personal and sensitive fields. Your own guess is INFERRED, and you ask.
- Secrets never enter telemetry: not passwords, credentials, tokens, keys or session identifiers.
- Personal or sensitive fields enter only with a stated purpose that needs them, a DATA_FLOW row, and the owner's D-.
- An exporter or collector holds a field allowlist. Unknown fields drop by default. A denylist alone is not enough.
- Common leaks: a whole error object, a request or response body, headers, a URL with a query string, an SQL statement with values, a form field, a user agent string joined to an identity.
- Redaction is enforced in one place, at the exporter or collector, and not left to each call site.
- Evidence samples are synthetic and redacted. A real user's value never enters an artifact.
- Exported dashboard or alert files may hold data-source credentials or webhook addresses. Check each, and name any hit by location.
- A vendor row in DATA_FLOW names the destination, the onward forwarding, the purpose, the basis, the retention, the region and the agreement, or writes UNKNOWN. A row with any UNKNOWN runs only on synthetic data.
- The proof is the canary search (validation-methods.md, section 2), never a reading of the code.

## 9. Cost and cardinality

- Series per metric and values per label stay within the limits row in risk-and-gates.md, section 17. Over the limit is a stop.
- Estimate before enabling: events or bytes a day, times the published unit price, times retention, against the owner's monthly cap. Log ingest, custom metrics, trace spans, retention and analytics events are all metered by some vendors.
- A signal that bills by volume in production is a metered action. An estimate is not approval.
- Unlimited retention is never the default. Shortening retention or deleting vendor data is destructive and A3.
- A missing vendor quota, budget alert or spend cap is UNKNOWN.
- Prefer a metric to a log for a rate, a sampled trace to a full one, and a bounded label to a free field.
- Enabling full tracing or a new high-cardinality label can multiply a bill before anyone reads it. Estimate first.

## 10. Proportion

Depth follows risk. Match the instrumentation to the tier and the journey.

| Case | Depth |
| --- | --- |
| A path Scope tagged Critical, at T2 | The signals its failure needs: an error or latency SLI with a sourced threshold, a structured log with a correlation identifier, an alert with a runbook. A trace where it crosses more than one process, and a health signal where it can stall |
| A path tagged Critical, at T3 | As T2, plus an L2 review of alerts and privacy, and the owner signs the production step |
| A path tagged Critical, at T1 | One error signal and one alert |
| A low-risk internal operation | The log Develop wrote. No new signal |
| An untagged path | Nothing beyond that log. The gate is N/A, and Scope is asked once whether it should be tagged |
| A scheduled job or a desktop tool | The lite set: last-success time, outcome with items processed, duration, one failure notice the owner sees, and a bounded log |
| A prototype at T0 | None. The plan says N/A |

Requiring all four signal types for every Critical journey breaks the proportion rule. Add a signal only when a question about the journey has no answer without it.
