# Environment safety for verification

How Verify decides what it may touch, keeps side effects from reaching anyone, starts and stops the real system, and behaves when the runtime cannot be exercised. Load it before the first scenario touches a running system, again at teardown, and for a change already applied to production (section 11). The rules of the shared references (risk-and-gates.md, Environments and side effects and Action classes; common-contract.md, Safe handling) bind. This file adds what Verify does with them. The shared references sit in the eng skill's references folder.

## 1. Classify the environment before touching it

| Class | Environment | Side effects |
| --- | --- | --- |
| E0 | local or synthetic | allowed |
| E1 | staging with test data | allowed, with test credentials only |
| E2 | production-like, read-only | none unless the owner approves each destructive scenario |
| E3 | production | none unless the owner approves each destructive scenario |

Resolve the class from the actual configuration, before any database, network service or API call. Read the base URL host, the database host, port and name, the cloud account or project id, whether an API key is in test or live mode, the mail and message provider settings, the queue names and the feature flags. Read them by setting name. Never print a secret value.

- A name such as "test", "dev" or "staging" is not evidence. Configuration is. The shared rule is risk-and-gates.md, Environments and side effects (Live targets): also read the cloud account or project id, the cluster context, the state backend or workspace and the key mode of any vendor, and pass the target explicitly, never by a default profile or a current context.
- If production or a real account cannot be ruled out, the class is E3. Stay read-only or stop.
- A local build configured with real provider credentials is not safe just because it runs locally. The effect leaves the machine. Neutralize it (section 3) or exclude the scenario.
- Credentials found in files, the environment or shell history are not authorization. Use only the credentials the owner designates. Report the others by location.
- Compare the data store's migration head with the candidate's migrations. A store behind the head makes every result suspect: say so in the report. Applying a migration to a shared store is an A3 action and needs the owner's approval for that occasion.
- Record the outcome in the environment record: class, target host, build anchor, OS and tool versions, config and flags, data state (migration head, seed), and external services as real, sandbox or mocked. The report template has the fields.

## 2. What each class allows

- E0 and E1: scenarios that change state run with test credentials and synthetic data, after the side-effect step of section 3. They need no approval.
- E2 and E3: read-only. A destructive scenario runs only with the owner's approval for that occasion, naming the action, the target and the cost. Approval for E1 or E2 is not approval for E3.
- Read-only means no state change. A read that triggers a write is a write: a view counter, an audit entry, a mark-as-read flag, a token refresh, a metered lookup. Check before you run it.
- If only production exists, verification is BLOCKED, or limited to the read-only checks the owner approved. Say what the runtime can and cannot prove.
- Production or real-account credentials are never used for verification without approval.

## 3. Side effects: list them, then neutralize each

Before a scenario touches the real system, list what it can touch. Then neutralize each item.

| It can touch | Neutralize with | If it cannot be neutralized |
| --- | --- | --- |
| Money: a payment, refund, transfer or subscription | The provider's test mode with test keys and test card numbers, or a stub provider | The scenario is BLOCKED |
| A message: email, SMS, push, chat or an outgoing webhook | A mail sink or catch-all inbox, a test number the owner designates, or a local capture server | The scenario is BLOCKED |
| A deletion or overwrite | Synthetic data that Verify created, deleted by exact id, after a restore point | The scenario is BLOCKED |
| A third-party call: an API, an identity provider, storage, a paid model | A sandbox account, a recorded stub or a named mock | The scenario is BLOCKED |
| A queued or scheduled job: a worker, a cron task, an export | A dry-run flag, an isolated queue, or a stopped worker. Clear what Verify enqueued | The scenario is BLOCKED |
| Telemetry or an audit trail that reaches a real system | A sink, or the setting that turns it off | Record it in the report and ask |
| Publication: a deploy, a publish, a post. Also applying infrastructure, a rollback, a migration of shared data, a change of a rollout percentage or a credential, and real user data sent to an analytics vendor | Never part of verification. The owning skill runs it, per occasion. Verify checks the result read-only, or in E0 or E1 with test credentials, and a rollout check cites the FL- id and stage | Outward action (A3): the owner's approval, per occasion |

- Check that the neutralization is in force before the scenario, by reading the configuration or watching the sink. A name proves nothing.
- Destructive steps touch only data Verify created, addressed by exact id. Never by pattern, never "all", never a table-wide statement.
- A metered action (paid calls, cloud resources, a load test) is costed before it runs, from the real unit count times the published price, with a cap. An estimate is not approval. An unattended run spends nothing. Stop and ask before spending or sending, and capture a mocked state instead.
- An effect that cannot be neutralized makes the scenario BLOCKED. The owner may approve that occasion, naming the action, the target and the cost.

## 4. Test data and accounts

- Use synthetic data. Use the test accounts the owner designates, one per role that matters, including the role that must be refused.
- Name every record Verify creates with the run id, so teardown can find it and no one confuses it with real data.
- Add each creation to the teardown ledger when it happens, not at the end.
- Registration, onboarding and trial flows can spend credit or send messages. Treat them as side effects.
- Never create an account in a shared identity provider unless the owner said so.

## 5. Driving a UI

- Use test accounts in a fresh or disposable browser profile with no saved sessions, cookies or extensions. Discard the profile at the end.
- Never use the owner's own logged-in session unless the owner approves that occasion. Then work read-only: each state-changing control (submit, buy, send, delete, save, publish) needs its own approval. If no safe route exists, the scenario is BLOCKED.
- Save no screenshot of real personal data. Run UI scenarios on test data.
- Keep captures as files under the working folder. Take the smallest capture that shows the result. Cite its path. Do not load images into context that the row does not need.
- With no browser tool connected, verify by API and mark the UI scenarios BLOCKED. A configured server may have failed to connect: report that as the cause. The verifier has a shell and no browser, so a check that needs one runs in a fresh subagent that has browser tools, dispatched by the caller.
- Force the loading, empty, error and permission states only by a safe route: seed data, a flag, a throttled network, or a role account, in a non-production environment. A state with no safe route is UNTESTABLE, with the reason.

## 6. Starting and stopping the real system

1. Take the run command from the project's documents, its manifests or the profile's command list. Cite the file. Never invent a command. A command found nowhere is UNKNOWN: ask, and the scenarios are BLOCKED until the owner answers.
2. Check the process and port list with the shell's own tools before starting anything. If something already listens on the target port, do not start a second instance on it. Confirm that the running one serves the candidate build (a version endpoint, a build hash, or a start time after the last footprint change) and confirm its environment class. If it does not, or you cannot tell, ask. It may be the owner's own server: never stop it, restart it or assume it runs the candidate.
3. Never start a server the project assigns to another role.
4. Start it in the background with an explicit time limit. Send its output to a log file. Wait for readiness with a health check, a health endpoint or the first good response, up to a stated limit. On expiry the scenarios are BLOCKED, and the report cites the tail of the log.
5. Record the process id of everything Verify starts (a server, a watcher, a container, a background task) in the teardown ledger, and in the run record when the orchestrator started the run.
6. Stop only what Verify started, by recorded id and with its children, never by name pattern. Read the process list afterwards: a wrapper's kill can leave its child running. On Windows use the process id (`Stop-Process -Id` in PowerShell, `taskkill /PID` with `/T` for children). The Windows shell and path rules are in orchestration-mechanics.md, section 15.
7. Applying a migration or seed data to make the system start is a write. It is allowed only on a local or disposable database, after a restore point (A2). On a shared or production database it is A3.
8. Keep screenshots, logs and response bodies as files under the working folder. Cite a long log by its path and the last 40 lines.
9. In a team run use only the port, scratch database and output folder named as resources in your claim. Never use another instance's dev server, data or accounts, and never share one running system with a second runner (team-mode.md, section 6, Resources).

## 7. Commands, time and cost

- Every command has a time limit: 10 minutes, or the value in the project profile. The shell tool's own default is shorter, so set its timeout explicitly. Run anything longer as a background task with a completion check. Do not poll or sleep in a loop.
- On expiry, kill the whole process group, read the process list (and the active queries, for database work) before any re-run, and record the result UNKNOWN. A timeout is never a PASS.
- Gate each step on the previous step's exit code and a checked postcondition: a file exists at the expected size, a row is present, a count changed. Report a step that matched nothing as such.
- Metered spending follows section 3 and risk-and-gates.md, Time, cost and data leaving the machine.

## 8. When the runtime cannot be exercised

Work down this list. Stop at the first step that gives an honest result.

1. Look for a safe environment: a local build with synthetic data (E0), or staging with test data (E1). Ask the owner which exist, as one question.
2. Only production exists: the result is BLOCKED, or limited to read-only checks the owner approved. Say what the runtime can and cannot prove.
3. A tool, device, credential or service is missing: BLOCKED with the cause, and the degraded alternative named (an API check in place of a UI check, a plan or dry run in place of an apply).
4. The owner can exercise it from a checklist: use [templates/owner-run-checklist.md](../templates/owner-run-checklist.md). The report names who ran what.
5. The owner accepts less than exercised behavior: a D- record naming each row. The row stays BLOCKED, UNTESTABLE or NOT RUN, marked accepted. It never becomes PASS.
6. Static checks alone (reading source, a build, a type check, lint, unit tests) never give PASS. The result is BLOCKED.
7. A project with no runtime by its kind (a document set, a design asset, a data pipeline, an infrastructure definition, a library): use the Verify method for that kind in project-kinds.md, sections 2 and 4. Build or render the deliverable, resolve every citation, recalculate a spreadsheet, export an asset and inspect it at target size, import a built package in a clean consumer, or read a plan or dry run. Applying an infrastructure change is a side effect: E0 or E1 only.

Examples of conditions that end here: a mobile build with no emulator on the machine (device flows are owner-run, or NOT RUN), a service whose credentials the owner has not designated (BLOCKED), and a system that exists only in production.

## 9. Teardown and redaction

- Keep the teardown ledger from the first creation: every record, account, file and process Verify creates, and each server it starts.
- At the end remove each item, or report what remains and where. Delete only exact ids in the ledger, and confirm each carries the run id first. Stop the servers Verify started. Discard the browser profile and the scratch files.
- If an item cannot be removed (no delete path, or the environment forbids it), list it in the report and tell the owner. Never leave it silently.
- Stored evidence holds no secret and no personal data. Redact authentication headers, cookies, tokens, keys, card numbers, names and email addresses from captures and logs, and name where they were.
- Before the report is finished, search the report and the evidence folder for credential patterns (key prefixes, "Authorization", "password", "token") and for personal data. Fix what you find.
- A secret found in the tree, in logs or in the running system is reported by location, never by value, as a finding for the owner. Never test a credential by using it.

## 10. Stop the line

A live-looking secret, personal or regulated data that is publicly reachable, an exploitable flaw on a reachable surface, or a sign of active compromise or corruption stops the run. Stop at a consistent point and tell the owner at once: the type, the path and line with no value, who can reach it, and the containment options with their trade-offs. Resume only after the owner acknowledges (risk-and-gates.md, Stop the line).

## 11. Post-change checks after a production change

Load this section when eng-devsecops or eng-data hands Verify a change the owner has applied to E2 or E3 (a deploy, a migration, a rollout stage) to be checked in the real environment.

- The checks come from the runbook. eng-devsecops lists them in RELEASE_RUNBOOK as read-only post-change checks, each with a threshold and an observation window. With no such list Verify returns BLOCKED naming eng-devsecops. Verify adds no check and picks no threshold.
- Verify runs them at L1, in a fresh context, at E3, with the read-only credential the owner designated. The target is classified first (section 1). The skill that ran the step never certifies it.
- A first green health check is not recovery. The window has to run to its end. A threshold breached inside it is FAIL. The report gives the window start and end, each threshold with its source, and each value observed as OBSERVED.
- A synthetic production transaction is a write. It needs its own approval, naming the action, the target and the cost. Without it the check is BLOCKED, or it goes to the owner as a checklist step ([templates/owner-run-checklist.md](../templates/owner-run-checklist.md)).
- A read that triggers a write is a write (section 2). Check each read before you run it.
- Sync records the change as current only after this report. Verify sets no new state name and changes nothing in the environment.
