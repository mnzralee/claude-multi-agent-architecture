# Scope-change record and impact analysis

Use this form when a new request or change arrives. The scope-change record is a D- entry in DECISION_LOG (default `decisions.md` in the state root). It has no id series of its own. The owner's decision is a second D- entry that names the first. Entries are never edited. A later entry supersedes an earlier one.

Do not build the change. Do not let it into Develop. The owner decides first.

## Steps

1. Capture the request in the owner's own words, verbatim, with the date and where it arrived (this session, a ticket, another skill's handoff). Record it before you discuss it. A proposal drawn from Feedback evidence cites FEEDBACK_REPORT@anchor. The report is evidence, never the request itself, and the owner's words still decide.
2. Search DECISION_LOG for a Rejected or Deferred D- on the same subject. If one exists, this request reopens it. Cite it. A rejected item is reopened only by this record.
3. Classify the request with the seven classes below. A request that holds two classes is split into two records, one per class.
4. Do what the class says (table below). Only additive scope and scope replacement need the full analysis.
5. Run the impact analysis. Answer the eleven questions. An answer you cannot find is UNKNOWN, with the skill or artifact that could establish it.
6. Recommend an action and list the invalidated ids.
7. Put the decision to the owner in the question shape (common-contract.md section 7): your recommendation first with reasons, then the alternatives and what changes with each.
8. Record the owner's decision as a second D- entry, in the owner's words.
9. On approval, update the artifacts (bump versions), move the affected features, and name the next skill. No Develop work happens before the owner's decision.

When the run is orchestrated, the orchestrator pauses new dispatches while the record is open. When you run alone, tell the owner to pause any in-flight Develop work at a consistent point.

## The seven classes

| Class | Test | Action |
| --- | --- | --- |
| Clarification | It settles an open question or ambiguity in an existing item, and no D- or AC- changes | Resolve the U-. Record only. No analysis |
| Correction | It says a recorded item is wrong and the intent stands | The owner confirms. A D- supersedes the old item. Notify eng-develop and eng-test |
| Additive scope | It adds a capability, state, rule, data need, user or permission that approved scope does not hold | Full impact analysis, then the owner's approval, then the change workflow |
| Scope replacement | It reverses or replaces what an approved D- or AC- says | Full impact analysis, then the owner's approval, then the change workflow |
| Technical implementation detail | It changes how something is built and changes no user-visible behavior, AC- or D- | Route to eng-architect or eng-develop. No scope change |
| Architectural consequence | It changes what the product does, costs or promises because of a structural choice: data model, boundary, contract, tenancy or technology | Route to eng-architect. A material choice goes to the owner |
| Future idea | It is for a later version and not for now | A Deferred item with its deferral type and revisit trigger. No build |

When two classes fit, take the one that needs more analysis, and say why. Any doubt escalates.

A proposal from a FEEDBACK_REPORT takes one of clarification, correction, additive scope or future idea. Its measurements stay OBSERVED with source, period, sample size and denominator, and its interpretations stay INFERRED. Nothing in REQUIREMENTS, the MVP or the ROADMAP changes until the owner decides, and no run starts from the report.

## The record

```
D-041 | scope-change record | status: open | date: 2026-09-21
request (owner's words): "VERBATIM"
arrived: this session | ticket NAME | handoff from eng-verify (V-003) | FEEDBACK_REPORT@ANCHOR (evidence)
class: additive scope, because (test result)
split from: none | D-040 (second class in the same request)
prior decisions checked: searched DECISION_LOG, N entries, none on this subject | reopens D-019 (Rejected)

impact analysis
1 already in scope? ANSWER, with ids
2 a clarification? ANSWER
3 a change? ANSWER
4 a new feature? ANSWER
5 invalidates an existing decision? ANSWER: D- or ADR ids, or UNKNOWN
6 existing features affected? F- ids, found by tracing refs lines; affected code from AUDIT_REPORT (anchor), or UNKNOWN
7 dependencies change? edges added or removed in DEPENDENCY_GRAPH, layers moved
  domains touched: data: EVIDENCE | delivery: UNKNOWN (eng-devsecops) | dependency: none, searched N | observability: ... | rollout: ...
8 architecture changes? answer from the eng-architect consult (its Result block), or UNKNOWN
  domains touched: add any domain the architecture answer brings in, with its evidence
9 tests change? tests and AC- ids from TEST_STRATEGY, or UNKNOWN
10 MVP scope changes? yes or no, and which F- moves in or out
11 roadmap changes? yes or no, and which items move

also, where the change touches the interface: screens and states affected (eng-uiux consult)
also: documents made stale (from eng-sync's stale list or INDEX), or UNKNOWN

affected ids: F-, R-, AC-, D-, A-, U-
invalidated ids: the AC- ids and flags that no longer count (Tested, Verified, Reviewed earned on the old wording), the D- ids superseded
recommended action: BUILD NOW | DEFER | REJECT | ROUTE TO eng-architect | NEEDS OWNER DECISION, because REASONS
options and what changes with each: (one line each)
refs: F-, R-, AC- ids the change invalidates or affects, on this one line and ids only, so the orchestrator can match them by search against the claims of running instances
```

The owner's decision:

```
D-042 | owner decision on D-041 | date: 2026-09-21
decision (owner's words): "VERBATIM"
approved | rejected | deferred | changed as follows
scope version: 4 | ids covered: F-, AC-
risk accepted and revisit: WHAT, WHEN
```

## The eleven questions, and where the answer comes from

Answers 1 to 3 decide whether 4 to 11 apply. If the answer to 1 is yes, or the answer to 2 is yes and the answer to 3 is no, record it and stop. Otherwise answer 4 to 11.

| # | Question | Where the answer comes from |
| --- | --- | --- |
| 1 | Is it already in scope? | FEATURE_INVENTORY, REQUIREMENTS |
| 2 | Is it a clarification? | You, against the existing D- and AC- ids |
| 3 | Is it a change? | You |
| 4 | Is it a new feature? | You |
| 5 | Does it invalidate an existing decision? | DECISION_LOG, ARCHITECTURE decisions |
| 6 | What existing features does it affect? | The links between ids. AUDIT_REPORT for the affected code (the blast radius) |
| 7 | What dependencies change? | DEPENDENCY_GRAPH, plus the domains-touched line |
| 8 | What architecture changes? | eng-architect, consulted, plus the domains-touched line |
| 9 | What tests change? | TEST_STRATEGY |
| 10 | Does MVP scope change? | MVP |
| 11 | Does the roadmap change? | ROADMAP |

Method:

- Trace affected ids through the `refs:` lines. An AC- names its R-, an R- names its F-, and a V-, RF- or DB- names its AC- or F-. Follow the edges of DEPENDENCY_GRAPH in both directions.
- Start from the blast radius: the changed files and symbols, their direct callers and callees, the consumers of any changed contract, schema, configuration or event, and the tests and documents that reference them. Add one more hop at T3. Read it from the AUDIT_REPORT. If no current report covers the area, do not audit it yourself. Mark the answer UNKNOWN and return ROUTED BACK to eng-audit if the answer blocks the decision. You may take small delta reads, tagged OBSERVED, for the files of one change.
- Consult eng-architect when a structural consequence is possible. Consult eng-uiux in design mode, read-only, when the change is user-facing. Each consult is one level deep and returns a Result block that you cite in your own evidence.
- The domains-touched line lists data, delivery, dependency, observability and rollout. Each is touched (with the id or audit path and the denominator), none (with the search and its denominator) or UNKNOWN naming the owning skill (eng-data, eng-devsecops, eng-dependency, eng-telemetry, eng-feedback) until it answers. UNKNOWN is never read as none. The orchestrator reads the line to trigger the conditional gates and confirms each from the footprint. No consult is added: the four consults of the matrix stand. A project that does not hold the thing gets one N/A line. The form and rules are in [../references/delivery-and-feedback.md](../references/delivery-and-feedback.md).
- Tests to change come from eng-test's TEST_STRATEGY. Stale documents come from eng-sync. If either is missing, the answer is UNKNOWN and names the skill.

## The recommended action

- BUILD NOW: the change is approved for this slice and nothing blocks it.
- DEFER: it is a real need for a later slice. State the deferral type and the revisit trigger.
- REJECT: it does not serve the primary journey or a critical constraint, or it conflicts with a DECIDED item. Say which.
- ROUTE TO eng-architect: the request is a structural consequence and a design decision comes first.
- NEEDS OWNER DECISION: a material choice between materially different options. Give your recommendation and the alternatives.

## After the owner decides

- Approved: revise the artifacts and bump their versions. Each feature in the impact record moves to Needs Rework or Needs Decision (workflow E in workflows.md), and features listed as unaffected, with the evidence, keep their state. List the invalidated ids on the one `refs:` line so the orchestrator can clear the stale flags, mark the claims that serve them STALE, and pause those instances until the owner decides. A revised artifact voids any earlier approval until the owner re-confirms it.
- Rejected: the D- carries the owner's words, date and reason. The feature state is Rejected.
- Deferred: state Deferred, with type and revisit trigger.
- Reopened item: the earlier D- stays. The new entries supersede it by citing it.
- NEXT: eng-architect when a structural consequence exists or the tier requires it, otherwise eng-develop. Name the earliest changed stage.
