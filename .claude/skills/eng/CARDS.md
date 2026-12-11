# eng specialist cards

One line per specialist. The orchestrator reads this file once instead of opening 16 skill files, and briefs
quote the relevant line. Keep it ASCII, undated and in this order; change a line only when the skill's contract
changes.

```text
ROLE eng-scope | OWNS scope, MVP, R/AC ids, change control | IN owner request, owner decisions | OUT scope + AC list | NOT tech, code
ROLE eng-architect | OWNS boundaries, contracts, data model, failure behavior, ADRs | IN scope | OUT ADR + contracts | NOT code
ROLE eng-audit | OWNS as-built truth, read-only | IN area | OUT evidence-tagged inventory + coverage | NOT fixes | FIRST the codemap skill when a code map is installed, else Grep and Glob
ROLE eng-develop | OWNS app source for approved change | IN AC + contracts | OUT smallest diff + change summary | NOT scope, infra files
ROLE eng-debug | OWNS root cause of unknown failure | IN symptom + evidence | OUT cause + minimal fix + regression test | NOT features
ROLE eng-test | OWNS automated protection | IN AC + contracts | OUT tests proven red then green + gap list | NOT behavior decisions
ROLE eng-verify | OWNS proof on running system | IN AC + candidate | OUT status per AC with evidence | NOT fixing, deploying
ROLE eng-review | OWNS independent verdict | IN diff + scope + ADRs | OUT ranked findings, one route each | NOT fixing
ROLE eng-document | OWNS append-only change record | IN diff + verify evidence | OUT changelog, PR, release, rollback notes
ROLE eng-sync | OWNS living context accuracy | IN code + docs | OUT in-place corrections, conflicts to owner | NOT decisions
ROLE eng-uiux | OWNS screens, flows, states, a11y, copy | IN scope | OUT design + build contract | NOT backend
ROLE eng-devsecops | OWNS build, deploy, rollback, secrets handling, IaC | IN architecture | OUT pipeline/runbook | NOT app code
ROLE eng-data | OWNS schema evolution, migration plan, masking | IN data model | OUT migration + rehearsed recovery | NOT query code
ROLE eng-dependency | OWNS third-party components | IN need | OUT decision + lockfile change + advisories | NOT tech choice
ROLE eng-telemetry | OWNS required runtime evidence and alerts | IN critical workflows | OUT signal contract + alerts | NOT diagnosis
ROLE eng-feedback | OWNS flags, rollout, analytics events | IN release plan | OUT flag contract + event plan | NOT next scope
EVERY ROLE: evidence tags OBSERVED/INFERRED/UNKNOWN; claims carry file:line or command output; ends with the Result block (references/common-contract.md section 5).
```
