# Example run and no-impact record

Load this file when you want the shape of a first run. All content is synthetic. SKILL.md holds the short form.

## A design run

Invocation: `/eng-architect design F-004 customer data export. Scope is approved (D-012, requirements@3).`

Other calls: `/eng-architect assess the billing area, the audit is done` and `/eng-architect consult does a second tenant type change the data model`.

The blocks below appear in the run, in this order.

```
START: exportapp (web application, git, Windows, PowerShell) | tier T2 because real users and personal data (OBSERVED, README) | attended | artifacts bound: engineering/architecture.md (new), engineering/decisions.md | inputs: sufficient

Outcome: the export design is approved and ready for Develop. One assumption stays open.

Value sources (architecture.md section 8, excerpt)
| Value                            | Used in     | Source type            | Governed by |
| Days a download link stays valid | link expiry | approved business rule | D-033       |
| Rows per export file             | export job  | configuration          | R-019       |

D-031 status: proposed
INTENDED, INFERRED Run exports as a background job and show a download link when ready. | source: eng-architect, premises R-014, R-019 | certainty: medium | may be changed by: the owner | 2026-09-21
refs: R-014, R-019, F-004, A-006
Options: 1 synchronous download (simple, fails past the request time limit for the largest accounts); 2 background job (more parts, survives large exports)
Reversibility: reversible. Revisit when: the largest account passes the R-019 figure.
D-031 status: DECIDED | chosen option: 2 | owner's words: "go with the background job" | 2026-09-21 | architecture.md@1

RESULT: eng-architect, called by: the owner
STATUS: DONE WITH CONDITIONS
TIER: T2 because real users and personal data.  GATES: ARCHITECTURE PASS (proving artifact architecture.md, approved D-034).
PRODUCED: engineering/architecture.md version 1; D-031, D-032, D-033 DECIDED; U-044 closed by D-033; A-006 open; F-004 Architected. Contracts frozen for the plan: api.md@1 (owner eng-architect, generator command named in api.md).
EVIDENCE: scope read at requirements@3 (OBSERVED); coverage table 27 of 27 concerns answered or N/A (OBSERVED, section 15); traceability 0 elements without an R- id and 0 R- ids without an element (OBSERVED).
UNRESOLVED: A-006 ASSUMED, the export job may run up to 10 minutes (reversible, non-material, revisit when a larger account exists).
SUFFICIENT FOR NEXT: yes. Every decision F-004 depends on is DECIDED.
NEXT: eng-develop on F-004, with the D- ids and the constraints in architecture.md section 14.
ROUTED TO: eng-data (DATA gate triggered: the export table and its retention, with the migration strategy in architecture.md section 13).
```

## A no-impact record

Use it for a change that needs no design.

```
No architectural impact (F-009, rename a label on the export button). Checked: boundary no, data model no, public contract no, integration no, security rule no, NFR no, deployment no, technology no, D- contradicted no, unsourced value no. Gates triggered: none of DATA, DELIVERY, DEPENDENCY, OBSERVABILITY, ROLLOUT. Evidence: the diff named in the brief, architecture.md@1. ARCHITECTURE gate PASS on this record (T2).
```

## A contract change mid-flight

Use it when a contract you own changes after instances have split.

```
Contract stop: api.md@1 to api.md@2 (D-035 proposed, supersedes D-031 in part). Reason: the export endpoint gains a required field (R-022). Instances holding a claim that reads or writes api.md: develop-2, develop-3, test-1. The orchestrator stops them. Owner decision needed before api.md@2 is frozen. Each instance re-baselines to api.md@2 before it writes again.
```
