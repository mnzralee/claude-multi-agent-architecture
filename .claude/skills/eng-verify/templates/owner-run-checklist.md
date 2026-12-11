# Owner-run verification checklist: <feature or candidate>

Use this when Verify cannot exercise a scenario itself: a device it does not have, a service or account it may not reach, a step that needs the owner's own access. Verify writes the checklist, the owner runs it, and the report names who ran what. Verify does not use the owner's own logged-in session for this. The owner does.

The owner may accept less than exercised behavior instead. That is a D- record, and it never turns a row into PASS.

## Before you start

| Item | Value |
| --- | --- |
| Candidate | build or commit id under test, and how to tell you are running it (a version screen, a build number) |
| Environment | the class (E0 to E3) and the target |
| How to start or reach it | the exact commands or the route. Secrets are named and not printed here |
| Accounts to use | test accounts by role name only |
| Do not | anything that spends money, sends a message or changes real data. Stop and ask if a step seems to need it |
| Return by | the date, and the way to send the results back |

## Steps

Do the steps in order. Do exactly what each says, and stop at the first step you cannot do.

| Step | Scenario | Criterion | Do exactly this | Expected | Evidence to send back |
| --- | --- | --- | --- | --- | --- |
| 1 | V-<id> | AC-<id> | one action per step | what you should see | a screenshot with personal data hidden, or a copy of the output. Never a password, key or token |

## What to send back

For each step: the observed result in your own words, and the evidence named. Tick one box per step.

| Step | Result | Observed result | Evidence attached | Date and your initials |
| --- | --- | --- | --- | --- |
| 1 | PASS / FAIL / could not run | | | |

## How Verify records it

Each returned step becomes a run row marked "run by: the owner". A row is PASS only when the owner returns the observed result and the evidence asked for. A step returned as could not run stays NOT RUN or becomes BLOCKED with the cause. A step not returned stays NOT RUN. A FAIL is routed like any other.
