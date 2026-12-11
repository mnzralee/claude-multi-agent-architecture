# UX audit, validation and review

Load sections 1, 2 and 5 in audit mode. Load sections 5, 6 and 7 in review mode. Load sections 3 and 4 when a design-mode run writes a validation plan. The single severity scale, the blocking rules and the environment classes are in [risk-and-gates.md](../../eng/references/risk-and-gates.md). The routes for findings are in [interaction-matrix.md](../../eng/references/interaction-matrix.md) section 6.

## 1. Existing-project UI/UX audit

For an existing application, inspect what exists before redesigning it. Never redesign a functioning interface simply for novelty.

In the audit, identify these 15 things:

- existing design language
- typography
- colors
- spacing
- component patterns
- navigation patterns
- interaction conventions
- inconsistent patterns
- accessibility issues
- responsive weaknesses
- visual debt
- duplicated components
- obsolete patterns
- technically expensive visual effects
- places where existing UI already works well

Distinguish these six things, and keep each in its own section of the report:

| Label | What goes in it |
| --- | --- |
| AS-BUILT UI | What the interface is. OBSERVED from the running build, or INFERRED from source and marked static |
| INTENDED UI | What the approved contract, the design file or the scope says it should be. UNKNOWN when none exists |
| UX PROBLEMS | Findings about task success, comprehension, recovery, trust. Each has evidence |
| VISUAL INCONSISTENCIES | Findings about tokens, patterns, duplicates. Each has a count and a denominator (section 2) |
| TECHNICAL CONSTRAINTS | Facts about the stack, the library, the browser target, the budget. Each has a source |
| PROPOSED IMPROVEMENTS | Recommendations. Each traces to a problem, an inconsistency or a constraint |

Rules:

- AS-BUILT UI and INTENDED UI are layers on the domain states. A difference between them is a GP- item that cites both sides. Do not pick a side. The owner decides which prevails, by a D- record. Do not assign a realization class: eng-scope does.
- An existing design language governs. Findings against it are observations, not defects, until the owner or an acceptance criterion says otherwise.
- A design the owner approved is DECIDED and preserved, whatever produced it. A design imported from another tool or an AI design system is INFERRED, with its origin noted, until the owner approves it by a D- record.
- Note the places where the existing interface already works well, so the redesign does not remove them.
- Where the project has no tokens or no design system, say so as an OBSERVED fact, with the search made. Inventory the values as found. Never invent a design system or a token set.
- Called by eng-audit as a consult, return the inventory in the Result block. eng-audit folds it into the audit report and this skill writes nothing. Called alone, write the report from [ux-audit-report.md](../templates/ux-audit-report.md).
- Where a FEEDBACK_REPORT covers the area, cite it under UX PROBLEMS as evidence of how users met the interface, with its sample size and period ([flags-and-feedback.md](./flags-and-feedback.md) section 3). A design change it suggests is a proposal to eng-scope.
- Report drift between the recorded design (contract, charter, design file) and the built interface as GP- items. Token records reconciled against code are eng-sync's job, so route staleness there.

## 2. Census and baseline

1. Enumerate first: the routes, screens, templates and components that exist. The count is the denominator.
2. A finding of inconsistency, duplication or visual debt carries a count, its denominator (routes or files captured, out of those enumerated) and the command or tool used. Without these it is labeled INFERRED.
3. Where a scan is possible, measure: distinct color, type and spacing values against the token set; the hard-coded share (values written directly, not through tokens); near-duplicate components; scanner counts.
4. This skill has no census tooling of its own. Use commands already on the machine, the project's own scripts or a small script, and record the command.
5. A large audit may fan out read-only by area through the researcher agent. State the number of agents and the rough cost first. Batch about 50 items, key the result schema by item id, and count coverage in code ([orchestration-mechanics.md](../../eng/references/orchestration-mechanics.md) section 14).
6. The census taken in audit mode before any redesign change is the baseline. "Improved" then means better than a recorded figure.
7. An audit that could not cover an area says so with counts: 12 of 340 routes, never a bare 12.

## 3. Evidence and validation

Validate UI/UX decisions at the appropriate level. Visual polish alone does not prove usability. Label unsupported claims as hypotheses, never as facts.

Possible evidence, all ten:

- direct user research
- usability testing
- analytics
- support issues
- observed behavior
- accessibility testing
- browser/device testing
- performance measurements
- comparison against established interaction conventions
- stakeholder requirements

A stakeholder requirement is a requirement. A stakeholder preference is recorded as DECIDED when the owner states it, and it is never evidence of user behavior.

A successful UX validation establishes, where applicable, all eight of these:

1. users can find the intended action
2. users understand the system state
3. users can recover from mistakes
4. important information is visible at the right time
5. the interaction behaves consistently
6. accessibility requirements are satisfied
7. motion does not interfere with use
8. performance remains acceptable

## 4. Validation methods and who runs them

Name the method, not an environment class. The classes E0 to E3 are environments.

| Method | What it produces | What it cannot show |
| --- | --- | --- |
| Heuristic walk-through | Hypotheses about usability | User behavior |
| Automated scan or measurement | Facts for the rules or metrics it covers | A conformance claim |
| Agent task walk | How the interface behaves when a task is attempted | How a user behaves |
| Owner-arranged sessions | Observed behavior. Default five participants per user group | Behavior at scale |
| Production analytics, including a FEEDBACK_REPORT | Observed behavior at scale | Why users did it. It is also a tracking decision for the owner |

Each criterion in a validation plan gets a method, a pass criterion and a collector. The owner sets the pass criterion. Otherwise it is ASSUMED. Without sessions or analytics, usability claims stay hypotheses.

Minimum by tier. These are ASSUMED defaults, and the owner may change them.

| Tier | Minimum validation |
| --- | --- |
| T0, T1 | An expert heuristic pass and an owner walk-through |
| T2 | Adds an automated accessibility scan, a manual keyboard pass and a screen-reader pass (or "not tested"), and sessions with at least five participants per user type (or "not tested") |
| T3 | Adds measured performance against the budget and error-recovery tasks |

Who runs what:

- This skill writes the validation plan: criteria with their AC- ids, scenarios, viewports and devices, assistive-technology checks, and which checks need real users.
- eng-test automates the mechanical checks: accessibility rules, visual and responsive regressions, component state tests.
- eng-verify runs the real-system scenarios and the manual assistive-technology and device checks, and records the evidence.
- A check that needs real users or analytics is UNKNOWN or handed to the owner. It is never asserted.
- A visual or accessibility baseline changes only with recorded approval from this skill or the owner. Updating one counts as weakening an assertion.

## 5. How visual output is verified

Probe first. List what can run in this session: the project's end-to-end runner, a browser automation tool, a design-tool screenshot, accessibility scanners. These are examples, so use what exists. Record what you found.

The verification ladder. Each rung says what it can prove.

| Rung | What it is | What it can prove |
| --- | --- | --- |
| 1. Read | Reading source, tokens, stylesheets and templates | What the code intends. Not what renders. It is labeled static and is never PASS for a rendered claim |
| 2. Capture | Build and serve, then capture screens across the matrix | What renders at the captured viewports, themes, locales and states |
| 3. Drive | Drive the running interface with a browser tool: keyboard walk, focus, forced states, reduced-motion emulation, scanner run | Behavior and states, and the automated accessibility coverage |
| 4. Device | A real device, real assistive technology, a real network, or a manual script the owner runs | What only people and hardware can show |

- If no tool can run, every visual claim is NOT RUN and the owner gets a manual script: the steps, the viewport and the expected result. If the application will not start, the review is static and is labeled so.
- The verifier agent has a shell and no browser. A check that needs a browser runs in a fresh subagent that has one ([orchestration-mechanics.md](../../eng/references/orchestration-mechanics.md) section 2).
- The capture matrix is the charter's declared viewports, themes and locales crossed with the contract's states. It is not a fixed grid. For right-to-left, add the flipped-direction pass. Where the project uses the template's render matrix ([deliver/references/test-patterns.md](../../deliver/references/test-patterns.md), `## Render matrix`), the matrix's engines and viewports are the floor of the capture matrix: a Chromium pass never stands in for WebKit, and a WebKit run that cannot start is COULD-NOT-RUN, never a pass.
- Record the fields any evidence record carries (the check, the environment class, the status, the output; see [epistemic-model.md](../../eng/references/epistemic-model.md) section 9) plus the viewport, theme, locale and state.
- Motion: for each row of the motion table, capture the start and the end, run it with reduced motion on, and interrupt it. Record timings when a trace exists, and otherwise UNKNOWN.
- Reachability: a promised screen with no entry path is FAIL. A state with no safe way to force it is UNTESTABLE, with the reason.
- Side effects follow the environment rules. First list the side-effect surface: messages, payments, paid model calls, writes. Use test accounts. Stop and ask before spending or sending, and capture a mocked state instead. Never start a server that the project assigns to another role. Redact personal data and secrets in captures. Keep a captured image in the project only as a golden baseline, and never commit it unasked.
- A reproduced manual finding outranks a scanner pass.
- Comparing a build with a design uses the fidelity rules in [exploration-and-handoff.md](./exploration-and-handoff.md) section 9.
- Statuses are PASS, FAIL, BLOCKED, UNTESTABLE and NOT RUN. BLOCKED and NOT RUN never pass.

## 6. UI/UX review: the fifteen categories

Review both visual and behavioral quality. Each category is reviewed or N/A with a reason.

| # | Category | What to check |
| --- | --- | --- |
| 1 | Product fit | The design serves the users and tasks in scope. Each top-level choice has a reason in the rationale table. Built behavior conforms to the contract |
| 2 | Information hierarchy | What is first, what stays visible, what is disclosed later |
| 3 | Navigation and flow | Users can find the intended action. Flows match the contract |
| 4 | Typography | Scale, measure, line height, numerals, script coverage |
| 5 | Color and contrast | The contrast matrix, non-color cues, both themes |
| 6 | Layout and spacing | Grid, spacing scale, alignment, density |
| 7 | Component consistency | One pattern per job. REUSE marks honored. No new duplicates. No unreasoned default |
| 8 | Interaction states | The canonical states are specified and built. No empty cell. Flag-gated features: ON, OFF, unavailable and evaluation-failed states built as the FL- record's fallback says, and each variant keeping the same task outcome |
| 9 | Motion | Purpose, timing, interruption, the reduced-motion path, the cost |
| 10 | Responsiveness | Behavior at the declared viewports. The deferred viewport is minimum-safe. The right-to-left pass |
| 11 | Accessibility | The declared target. Each criterion reported as automated, manual or not tested |
| 12 | Content clarity | Copy describes what happens. Error structure. Terminology. Translatability |
| 13 | Performance implications | The budget on the reference device. Costly effects stated |
| 14 | Trust and error handling | Recovery, confirmations, destructive actions, sensitive data, stale values, consent and dark patterns |
| 15 | Real-world usability | Judged only from human-session or analytics evidence. A FEEDBACK_REPORT counts, OBSERVED only when it names sample size and period. Otherwise "not assessable", with the heuristics listed as hypotheses |

The extra checks that the requirements create map onto these fifteen. Contract conformance and distinctiveness sit under 1 and 7. Right-to-left and internationalization sit under 10 and 12. Consent, dark patterns and destructive-action and sensitive-data handling sit under 14. Flag states and experiment variants sit under 8, and their dark patterns under 14.

Distinctiveness test. Each top-level decision cites a product answer, a reference, a project rule or an accessibility need. A common default with no reason is a flag that needs a recorded reason. It is not a ban. Automated default-scanning is optional: count gradients, radius values, font families and default hues, and compare the counts with the rationale table.

Contract conformance test. Token values match exactly. Layout differs by at most 1 px at fixed comparison viewports, unless a token rounds it. Structure, hierarchy, states, copy and behavior match. Any other departure needs a D- record. An unrecorded departure is a finding.

Independence. In a chain, eng-review calls this skill in review mode as a consult, in a fresh context, so a designer never approves its own specification. A review run in the same context that wrote the contract is L0 and does not satisfy the REVIEW gate.

## 7. Findings, severity and routing

Each finding uses Review's fields:

- id: an RF- id when a run alone writes it. A consult returns numbered lines and eng-review mints the RF- ids.
- type: DEFECT, which needs evidence, or PREFERENCE, which is labeled and never above LOW.
- severity: the single scale, CRITICAL, HIGH, MEDIUM, LOW or INFO. There is no separate UI scale.
- category: one of the fifteen.
- location: the route or component, with the viewport, theme, locale and state.
- evidence: the capture, the command output or the file and line.
- affected users or workflows.
- impact.
- recommended correction: the exact change proposed.
- blocks release: yes or no, by the blocking rules.
- route: one route per finding.

Severity on a UI:

- A breach of the declared accessibility target on a main path is HIGH.
- A deceptive pattern is HIGH.
- A wrong money or legal outcome shown to a user, data lost through the interface, or a broken primary journey is CRITICAL by the harm test.
- CRITICAL always blocks. HIGH blocks at T2 and T3 unless the owner accepts it by a D- record.
- The author of a finding never lowers its severity. Only the owner does, by a D- record.
- Do not manufacture criticism where the work is sound.

A finding with two causes becomes two records, each with one route. A design or usability decision goes to the owner in the question shape (common-contract.md section 7). The fix of an implementation mistake goes to eng-develop, a product-behavior question to eng-scope, a structural question to eng-architect, and a defect of unknown cause to eng-debug. Never edit the work under review.
