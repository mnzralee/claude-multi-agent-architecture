# Review report template

Copy the block in section 1 into the report file: `reports/review-DATE.md` in the state root, or where the project already keeps its review notes. Fill every field and write "none" for an empty one. The report is a snapshot. Write it once and never edit it. A later review is a new file that supersedes it and links back.

This file fixes the fields only. The verdict rules are in SKILL.md (DECISION FRAMEWORK, Verdict). The severity tests and the blocking rules are in [risk-and-gates.md](../../eng/references/risk-and-gates.md). The provenance line is in [epistemic-model.md](../../eng/references/epistemic-model.md), section 6. In a review by parts there is still one report, written by the lead ([references/team-and-delivery-review.md](../references/team-and-delivery-review.md), section 3).

## 1. The report

```
schema: 1
version: 1
status: proposed anchor <candidate anchor> <date>
based-on: <scope path>@<version>, <architecture path>@<version>, <test report path>, <each delivery artifact read>@<version>
supersedes: <earlier report path> | none

# Review report: <feature id and name, or change title>

VERDICT: APPROVED | APPROVED WITH CONDITIONS | CHANGES REQUIRED | REJECTED
         or: no verdict, STATUS BLOCKED, because <cause in words>
REVIEW GATE: passed | not passed | open (<why>) | WAIVED (D-NNN)
TIER: T<n> because <reason>
INDEPENDENCE: L<n>, <how it was obtained: agent, model, fresh context>. The tier needs L<n>. Shortfall: none | <in words>
PARTS: single review | <n> parts by lens or module. One line each: <key>, <lens or module>, <level obtained>, <part verdict>. The verdict above is the worst of the parts.
CONSISTENCY REVIEW: not run (TEAM off) | run by <fresh instance key> on <integration anchor>, RF- ids | waived (D-NNN)
SIGN-OFF: L3 on critical paths: not required | OPEN | recorded (D-NNN)
REASON: one sentence.

Scope reviewed
  candidate: <anchor>; footprint list: <path>; footprint diff hash: <hash>
  acceptance criteria in scope: AC-...
  critical-tagged items touched: ...
  architecture in force: D-...; approved deviations: ...
  delivery artifacts read: <artifact>@<version> per triggered gate | none (gates not triggered, N/A line quoted)
  rules and conventions read: <paths>
  changed outside the footprint (reported, not reviewed): ...
  skipped: <path>, <reason: generated from <source> | binary, compared by <method> | D-NNN>
  previous review: <report path and candidate> | none

Coverage
  files read: x of y. hunks read: x of y. surrounding files read: n. In a review by parts: the totals summed over the module parts, and each part's own count.
  hunk map: each hunk group traced to an AC-, a D- or a supporting edit. Unmapped: none | list

Findings, most severe first
  <one finding record each, section 2>

Category coverage
  | Category | Result | The read or search behind it |
  (nineteen rows. Result is FINDING with RF- ids, CHECKED, or N/A with the reason)

Delivery lenses
  | Lens | Gate | Artifacts read | Result: FINDING with RF- ids, CHECKED, or N/A with the plan's N/A line |

Claims checked
  | Claim | Where it was made | What the code shows |

Text addressed to the reviewer
  none | the text verbatim, its location, "not acted on"

Not checked
  what could not be answered from the files given, and why

Conditions
  each open RF- id or D- id that the verdict depends on

Routes
  | RF- | Route | Status |
```

## 2. The finding record

One record per finding, most severe first. Each is a DEFECT or a PREFERENCE. Number your own findings n1, n2 and so on when you cannot write to the ledger. The recorder replaces them with RF- ids.

```
RF-NNN | <category> | DEFECT or PREFERENCE | <severity> | blocks release: <yes | no | yes unless a D- accepts it>
<STATUS> <the finding in one sentence> | source: <path>:<line>@<anchor> | certainty: <high | medium | low> | may be changed by: eng-review | <date>
issue: what is wrong, in one or two sentences
location: <path>::<symbol> (lines <a> to <b>, advisory)
evidence: the criterion, decision or convention violated (AC-, R-, D-, rule path), or the failing behavior with steps, input, expected and observed; and the read or search behind it
impact: what goes wrong, for whom, and how likely
recommended action: the change proposed, not applied
route: eng-<skill> | the owner, and why
status: open
refs: AC-..., F-...
```

| Field | Rule |
| --- | --- |
| id | RF-NNN, at least three digits. The highest existing id plus one, retired ids counted. Never reused |
| category | One of the nineteen in [review-checklists.md](../references/review-checklists.md), section 1. A delivery lens is not a category |
| type | DEFECT needs evidence and a location. PREFERENCE is labeled and never above LOW |
| severity | CRITICAL, HIGH, MEDIUM, LOW or INFO, by the tests in risk-and-gates.md, with one line of reasoning |
| blocks release | yes for CRITICAL. Yes unless a D- accepts it for HIGH at T2 and T3. No otherwise. A PREFERENCE never blocks |
| statement line | The provenance line. The status is OBSERVED when you read or ran it, and INFERRED when it rests on reasoning, with the premises listed. A finding with neither is dropped |
| issue | One or two sentences naming the problem |
| location | Path and symbol. Line numbers are advisory because they move |
| evidence | Quote the offending lines exactly. For a secret give the kind and the location, never the value. State a search with its denominator |
| impact | What goes wrong, for whom, how likely. A UX finding adds the affected users or workflows |
| recommended action | Text only. The reviewer applies nothing |
| route | Exactly one. A finding with two causes becomes two records. The routes are in [interaction-matrix.md](../../eng/references/interaction-matrix.md), section 6 |
| status | See section 3 |
| refs | Related ids on one line |
| parts | In a review by parts, the part key that raised it. One defect found by two parts is one record naming both. A consistency finding names the instance keys involved |

A filled example:

```
RF-031 | security | DEFECT | CRITICAL | blocks release: yes
AS-BUILT, OBSERVED The export handler returns orders for any customer id in the request. | source: src/export/handler.ts:41@a1b2c3d | certainty: high | may be changed by: eng-review | 2026-09-21
issue: the export handler does not check that the signed-in user owns the customer id it is given.
location: src/export/handler.ts::getExport (lines 38 to 52, advisory)
evidence: AC-009 says a user exports only their own orders. Line 41 reads customerId from the query string and line 44 passes it to findOrders with no comparison to the session user. Searched the 6 files that call findOrders: none checks ownership.
impact: any signed-in user can read every customer's orders, which include names and addresses. The route is public.
recommended action: compare customerId with the session user before the query and return 403 on a mismatch, with a test that names AC-009 and fails first.
route: eng-develop, because the cause is known and the fix is local
status: open
refs: AC-009, F-012
```

## 3. Status of a finding

| Status | Set by | Meaning |
| --- | --- | --- |
| open | eng-review | Raised and not resolved |
| fixed-claimed | The fixing skill, in its own artifact | The receiver says it is fixed. Not yet checked |
| verified-fixed | eng-review, on re-review | Checked against the original evidence on the new candidate |
| accepted | The owner, by a D-. One D- may name several ids | Closed by acceptance. A CRITICAL or HIGH one is listed as an accepted risk. A deferral is an acceptance |
| rejected-with-reason | eng-review | Withdrawn because new evidence shows the finding was wrong. The reason is written. This is never a lowering of severity |

- An INFO item is a note. It carries an id, needs no closure and is never a condition.
- Only the owner, by a D-, lowers a severity or accepts a finding. The author of a finding never lowers it.
- Statuses roll forward. The newest report lists every finding still open, with its current status and a link to the report before it.

## 4. The feature status line

When the run ends, append one line to IMPLEMENTATION_STATUS ([state-model.md](../../eng/references/state-model.md), Feature states). Copy the flags already set and change only the review part.

```
F-012 | stage Implemented | Tested a1b2c3d (test-run.txt) | Reviewed a1b2c3d (reports/review-2026-09-21.md, conditions RF-034) | hold none | skill:eng-review | 2026-09-21T10:00Z
F-012 | stage Implemented | no flags | hold Needs Rework from Implemented (REVIEW failed, RF-031 and RF-032, fix: eng-develop) | skill:eng-review | 2026-09-21T10:00Z
F-012 | stage Implemented | no flags | hold Needs Decision from Implemented (U-022: the approach conflicts with D-009) | skill:eng-review | 2026-09-21T10:00Z
```

Set the Reviewed flag only for a verdict of APPROVED or APPROVED WITH CONDITIONS on this candidate, with no unaccepted blocking finding, at the tier's independence level or with a D- for the shortfall. CHANGES REQUIRED sets Needs Rework. REJECTED sets Needs Decision. An unfinished review sets nothing. At T0 there is no REVIEW gate, so set no flag. In team mode the candidate is the integration candidate: a slice candidate earns no flag, and one writer appends the line.

## 5. A filled Result block, for a review after an integration

```
Outcome: APPROVED WITH CONDITIONS. Three parts and the consistency review found no blocking defect. Two duplicated helpers remain open.

RESULT: eng-review, called by: eng (WF-007)
STATUS: DONE WITH CONDITIONS
TIER: T2 because personal data (OBSERVED, schema).  GATES: REVIEW passed with conditions, parts review-1 to review-3 at L1, consistency review at L1
PRODUCED: <state-root>/reports/review-2026-09-21.md; RF-040 to RF-044; IMPLEMENTATION_STATUS line (F-012, integration candidate e5f6a7b)
EVIDENCE: coverage 24 of 24 files and 61 of 61 hunks, summed over the module parts and matched to the footprint by command; consistency review over the union of 3 footprints; categories: 3 FINDING, 14 CHECKED, 2 N/A; delivery lenses: data CHECKED (MIGRATION_PLAN@2), the other four N/A
UNRESOLVED: RF-041 MEDIUM and RF-042 MEDIUM, duplicated helper in develop-1 and develop-3 (open until reused)
SUFFICIENT FOR NEXT: yes, for eng-verify
NEXT: eng-develop for RF-041 and RF-042, then eng-verify on the integration candidate
ROUTED TO: eng-develop (RF-041, RF-042)
```
