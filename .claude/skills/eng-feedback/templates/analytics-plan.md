schema: 1
version: 1
status: proposed

# Analytics plan

ANALYTICS_PLAN, a LIVING decision artifact. The default file is `analytics.md` in the state root. Create it only when analytics events are actually collected. Where the project already has an event catalog or an analytics schema, adopt it and add only the purpose, the decision, the data class and the consent basis that it cannot say.

Load this template at WORKFLOW steps 5 and 7. The status becomes `status: approved D-NNN DATE` only by the owner.

Rules:

- The event name is the external id. There is no new prefix. An experiment is an FL- record of kind experiment, and it is listed here by its FL- id only.
- An event with no purpose is not instrumented. Data collected because it is possible is not a purpose.
- One name used for two meanings is a C-.
- A field table holds classes and never raw samples. Samples are synthetic or redacted.
- No secret in any event. A sensitive field only by the owner's D-.
- Send no event with real user data to a vendor while designing. Sending real user data, and connecting a new vendor, are A3.
- Owner supplies the regime, the consent basis, the retention and the owner of each event. You never fill them in.

## Event catalog

One row per event. Every cell is filled or UNKNOWN with a U- id.

| Name | Refs (F-, AC-) | Purpose | Decision or U- the data settles | Data class | Consent basis | Retention | Owner | Emitted where (path, by Develop) | Validated (V- id, environment) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | | | |

## Payload fields

One block per event.

```
event:     name
field      | type | class (none, personal, sensitive, secret) | why the purpose needs it
```

## Measures

Each measure names its numerator, its denominator and its source.

```
measure:      adoption | conversion | funnel step | completion | other named by the owner
definition:   numerator over denominator, both named
source:       events, and the exposure log of the flag service for the exposed population
supports:     the decision or U- it informs
```

## Consent test log

Only where the owner's regime requires consent. Each row is a request-log check in E0 or E1 with a synthetic identity.

| Consent state | Event set exercised | Identifying events observed | Result | Evidence (command, log path) |
| --- | --- | --- | --- | --- |
| granted | | | | |
| denied | | | zero required | |
| unknown | | | zero required | |

## Vendor data-flow record

One block per vendor. A vendor with no record receives nothing.

```
vendor:                 name, and the project id (a test project until the owner designates the live one)
key mode:               test or live, and the environment class
region and retention:
data classes sent:
access roles:
key names:              by name and location only, never the value
auto-collection:        autocapture off | session replay off | IP enrichment off  (each stays off until named here)
excluded screens:       credential, payment and health screens carry no collection
owner acts done:        account created, terms or DPA accepted, production key issued  (each by the owner, with the date)
status:                 designed | BLOCKED for real traffic | approved D-NNN
```

## Experiments

Listed by FL- id. The arms, guardrails and duration are in the rollout plan D-, and the record is in the registry.

## Findings

RF- findings against an event or a vendor record, with severity, location, evidence and route.
