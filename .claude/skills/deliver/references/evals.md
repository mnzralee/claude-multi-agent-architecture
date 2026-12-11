# Routing evals: deliver against plan-feature

The description is the only text the orchestrator uses to pick a skill. These six intake prompts check that it discriminates. Run each in a fresh session with both skills installed and record which skill the session invokes first; three must pick deliver and three must pick plan-feature (or the one specialist skill the change needs). Status: NOT RUN in the template; record the first run here with the date and the session ids.

| # | Intake prompt | Expected skill | Why |
|---|---|---|---|
| 1 | "Take the notifications scope to GA: plan the lanes, estimate it, run SERB, then drive the rounds until closure." | deliver | several WPs, lanes, releases and a closure gate |
| 2 | "Set up the backend, frontend and infra lanes for the account recovery work, with contract tests between them and a deadline report for me each morning." | deliver | lanes with contract handoff and deadline monitoring |
| 3 | "We have twelve work packages across three services and the infrastructure repo; give me P50 and P80 dates and keep them current as rounds land." | deliver | a programme timeline with re-forecast |
| 4 | "Fix the off-by-one in the pagination of the order history endpoint." | plan-feature | one change |
| 5 | "Review this diff for correctness before I push it." | review | one review |
| 6 | "Add a field to the user profile API and its Zod schema." | plan-feature | one coherent change, even if it touches two files |

Record: date (UTC), session id, skill invoked, pass or fail, per row.
