# UX contract: <feature>

Template for the implementation contract that hands an approved design to eng-develop. One file per feature. Every cell is specified, "N/A: reason" or "UNKNOWN: U-id". Cite existing AC- and R- ids, and mint no new prefix. Delete these instruction lines when you write the file. Write in proportion to the tier (the table in the OUTPUTS section of SKILL.md), and never leave behavior to a screenshot.

```
schema: 1
version: 1
status: draft
feature: F-NNN
requirements: R-NNN
acceptance criteria: AC-NNN
tier: T? because ...
charter: <path>, version N
direction: D-NNN
stack and design system: <names and paths>
```

The version is the revision id. Develop, Test and Verify cite it. The status line reads `draft`, `proposed`, `approved D-NNN DATE` or `superseded by <path>`. Develop builds only from an approved contract.

## 1. Problem statement and users

The UX problem in two sentences. The users and tasks it serves, each with a status label and a source. Personas only when evidence warrants them.

## 2. Journeys and information architecture

The journeys, each citing the AC- ids it serves. The structure of the content and the navigation. Content priority: what stays visible, what is disclosed later.

## 3. Screens

| Screen | Purpose | Entry path (menu, route or trigger) | AC- and R- ids served |
| --- | --- | --- | --- |

## 4. Flows

For each flow: the steps, the branch on each error or edge, the keyboard path, and the exit. Draw it as an ordered list or a table. State where focus goes at each step.

## 5. Components

| Component | REUSE, EXTEND or NEW | Path or anchor | Behavior notes |
| --- | --- | --- | --- |

## 6. States matrix

Rows are screens and components. Columns are the canonical states ([exploration-and-handoff.md](../references/exploration-and-handoff.md) section 7).

- Component states: default, hover, focus-visible, active, disabled, read-only, selected, loading, error, success, invalid, empty.
- Screen states: first-run, empty, no-results, skeleton, partial, stale, error with retry, offline, permission-denied, rate-limited, long-running with progress, optimistic, conflict, session-expired.
- Content stress: zero, one, many and maximum items; the longest and shortest strings; missing values; expanded translation.
- Flag states, when a flag, experiment or staged rollout applies ([flags-and-feedback.md](../references/flags-and-feedback.md) section 1): ON, OFF, unavailable by flag, flag evaluation failed, and each experiment variant. Evaluation failed behaves as the fallback the FL- record declares, never an assumed OFF. Every variant keeps the same task outcome.

| Row | State | Specified behavior, or "N/A: reason", or "UNKNOWN: U-id" | AC- id |
| --- | --- | --- | --- |

## 7. State routes

For each non-happy state, the safe way to force it in E0 or E1 with test credentials: seed data, a flag, a throttled network or a role account. For a flag: how to force ON, OFF, unavailable and evaluation failed, for example a test flag state or a stubbed failing flag service.

| Screen or state | How to reach it safely | Environment |
| --- | --- | --- |

## 8. Tokens

Foundation, semantic and component tokens the feature uses. Point to the source of truth in code by path and anchor. Give a value only for a token that is new or changed. Typography, color, spacing, radius and motion tokens are all here.

| Token | Layer | Value or reference | REUSE, EXTEND or NEW | Consumer |
| --- | --- | --- | --- | --- |

## 9. Responsive and platform behavior

The breakpoints or breakpoint strategy, fluid sizing, layout transitions, content priority, component rearrangement, navigation changes, touch target behavior, text wrapping, image behavior, density changes, keyboard behavior and orientation changes, where each applies. The deferred viewport and its minimum-safe behavior. The right-to-left behavior where the charter names such a locale.

## 10. Motion

One row per animation.

| Trigger | Property | Duration | Easing | Interruption | Purpose | Reduced-motion replacement |
| --- | --- | --- | --- | --- | --- | --- |

## 11. Accessibility

The target from the charter. For each of the sixteen items in [accessibility-and-i18n.md](../references/accessibility-and-i18n.md) section 2 that applies: the component or flow, and what the contract requires. Include the keyboard map, the focus behavior after each transition, the accessible names, the live regions and the non-color cues.

## 12. Content and copy

Each label, button verb, heading, helper text, validation message, error message, empty state, confirmation and onboarding line. Each error says what happened, why if known, and what to do next.

The value-and-copy source table. Every displayed value, computed status, threshold, color rule and message has a source and a status.

| Item | Source (database field, calculation, configuration, approved rule, user input) | Status | Placeholder shown when unavailable |
| --- | --- | --- | --- |

An unsourced entry is UNKNOWN and is listed in section 18.

## 13. Assets

| Asset | Source | License and permitted use (commercial, embedding, self-hosting) | Attribution | Owner approval | Alt text or "decorative" | Format and size |
| --- | --- | --- | --- | --- | --- | --- |

An unknown license is UNKNOWN and blocks the asset. A third-party host is flagged as an external data flow.

## 14. Needs handed to other skills

- UX needs for eng-architect: data per screen, freshness, latency, real-time, offline, and states that need distinct API errors. Each with its user reason.
- UX invariants for eng-test, each as a testable statement with an AC- id and a test level.
- For eng-feedback, only when a flag or experiment changes what the user sees: the journeys and states affected, the ON, OFF and evaluation-failure behavior as testable statements with AC- ids, the measurable UX outcomes as hypotheses, and any event proposed, each with its purpose and its consent need. Consent stays the owner's. The stage, percentage and segment rule stay in the FL- record.

| Invariant | AC- id | Test level |
| --- | --- | --- |

## 15. Validation plan

| Criterion | AC- id | Method | Pass criterion (owner-set, else ASSUMED) | Collector | Viewport, theme, locale, state |
| --- | --- | --- | --- | --- | --- |

Criteria that need real users or analytics stay hypotheses until the owner supplies the evidence (a FEEDBACK_REPORT counts as evidence only with a sample size and a period). They are never PASS.

## 16. Implementation notes, edge cases and constraints

Constraints from the stack, the library and the browser target. Edge cases not in the states matrix. Performance costs stated for costly effects.

## 17. Acceptance criteria

- Cited: the AC- ids this contract serves.
- Proposed to eng-scope: any interaction or accessibility criterion the design needs and the scope lacks. Each with the reason. Held until the owner approves. Kept out of the build set.

## 18. Unresolved decisions and open questions

| Item | U-, A- or C- id | What would settle it, and who decides | What it blocks |
| --- | --- | --- | --- |

At T2 and above, a fresh-context agent lists the open questions it finds when it reads this contract cold. Record its list here.

## 19. Revision history and deviations

| Version | Date | Change and reason | D- id, if a departure from the approved contract |
| --- | --- | --- | --- |
