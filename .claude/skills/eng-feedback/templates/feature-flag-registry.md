schema: 1
version: 1
status: proposed

# Feature flag registry

FEATURE_FLAG_REGISTRY, a LIVING decision artifact. The default file is `flags.md` in the state root. Where the project already keeps flags in a file or a service (a `flags.json`, a `docs/FEATURE_FLAGS.md`, the flag service), adopt it: this registry then holds only what the source cannot say, and points to the source as `path@anchor`. The code and the service are the source of truth for fact.

Load this template at WORKFLOW step 3, and again when an FL- record changes. The status line becomes `status: approved D-NNN DATE` only by the owner. Develop builds from the frozen version, cited as FEATURE_FLAG_REGISTRY@N.

Rules for the record:

- Every field is filled or written as UNKNOWN with a U- id. A record with no owner, no safe fallback, no threshold or no date is not approved.
- The owner supplies owner, purpose, default, safe fallback, population, thresholds and dates. You never fill them in.
- The percentage and the stage live here and nowhere else. They are not feature states.
- Never write a credential, a key value or personal data. Name where a key is held.
- A record is never deleted. A retired one collapses to a tombstone line in the Retired section. Tombstones count for id allocation.
- In a team run only the lead instance writes this file, and each instance uses its own FL- id block (team-mode.md sections 5 and 7, which apply only when TEAM is on).

## The FL- record

```
FL-NNN   key: <the project's own flag key>   kind: release | experiment | kill-switch | operational
status:          proposed | approved | active | paused | reverted | retired
purpose:         one sentence: the release risk it controls, or the question it answers
owner:           a person or a role (supplied by the owner)
refs:            F-, AC-, D- ids
default:         the state when no rule matches
safe fallback:   the behavior when evaluation fails, and why it is safe
service:         flag service or file | project id | key mode | environment class (E0 to E3)
states tested:   ON | OFF | evaluation-failure | consent-denied | consent-unknown
                 each: V- id, command, result, environment, candidate anchor
interacts with:  other FL- keys on the same code path, or none. Nesting depth
population:      who receives it, and the source of the size figure
stages:          ordered; per stage: population, entry criteria, exit criteria, minimum sample, soak time
success:         per stage: metric, threshold, window   (rollout plan D-)
abort:           metric, threshold, window; action; environment; actor   (rollout plan D-)
monitoring:      TS- ids, or the named dashboard or log
window:          start, end, population, recorded before first exposure
intended state:  percentage and stage, and the D- that set it
observed state:  value, source, time of the read-back (never older than the limit in risk-and-gates.md)
retire-by:       DATE      (release and experiment)
review-by:       DATE      (kill-switch and operational, at most 12 months ahead)
debt:            U-NNN, the open debt item that names this FL- and its date
revisit:         DATE, the nearest date to act on
history:         rollout-approval D- ids, each with stage, percentage, executor and the result entry
```

## Small projects, one line

Below about five flags, the record is one line in the decision log or the context file. It keeps four fields, and the safe-fallback and date fields must still be owner-supplied.

```
FL-NNN | key | owner | default | safe fallback | retire-by DATE | status
```

## Findings

RF- findings raised against a flag or an event sit here, each with severity, location, evidence and the route. They block and close like any finding ([risk-and-gates.md](../../eng/references/risk-and-gates.md), section 7).

## Retired

```
FL-004 | retired 2026-09-30 | D-031 | key new_checkout_v2
```

One line per retired flag: id, date, the D- that retired it, the key.
