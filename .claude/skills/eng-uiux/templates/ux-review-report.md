# UX review report: <change or screen>

Template for a review written by a run in review mode. It is a snapshot: written once with its anchor and date, never edited. When eng-review consults this skill, return the same content in the Result block and write no file: eng-review files the RF- records and issues the one verdict. Run this review in a fresh context, so a designer never approves its own specification. Delete these instruction lines when you write the file.

```
schema: 1
status: proposed anchor <commit or content hash> <date>
mode: review
candidate: <candidate id, paths or build>
contract: <path>, version N, or "none"
tier: T? because ...
independence: L1 (fresh context) or L0 (same context, does not satisfy the REVIEW gate)
```

## 1. What was reviewed

- The candidate, the contract revision and the AC- ids in scope.
- The capture matrix: viewports, themes, locales and states covered, and what was not covered, as counts.
- The rung of the verification ladder each claim rests on: read, capture, drive or device. Tools that were missing.

## 2. The fifteen categories

| # | Category | Result (reviewed, or N/A with reason) | Findings |
| --- | --- | --- | --- |
| 1 | Product fit | | |
| 2 | Information hierarchy | | |
| 3 | Navigation and flow | | |
| 4 | Typography | | |
| 5 | Color and contrast | | |
| 6 | Layout and spacing | | |
| 7 | Component consistency | | |
| 8 | Interaction states | | |
| 9 | Motion | | |
| 10 | Responsiveness | | |
| 11 | Accessibility | | |
| 12 | Content clarity | | |
| 13 | Performance implications | | |
| 14 | Trust and error handling | | |
| 15 | Real-world usability | "not assessable" unless human-session or analytics evidence exists (a FEEDBACK_REPORT with sample size and period counts) | |

Contract conformance and distinctiveness are checked under 1 and 7. Right-to-left and internationalization under 10 and 12. Consent, dark patterns, destructive actions and sensitive-data handling under 14. Flag states and experiment variants are checked under 8 (and their dark patterns under 14).

## 3. Findings

One row per finding. A finding with two causes becomes two rows.

| Id | Type (DEFECT or PREFERENCE) | Severity | Category | Location (route or component, viewport, theme, locale, state) | Evidence | Affected users or workflows | Recommended correction | Blocks release | Route |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

A DEFECT needs evidence. A PREFERENCE is labeled and never above LOW. Severity is the single scale from [risk-and-gates.md](../../eng/references/risk-and-gates.md). A breach of the declared accessibility target on a main path, and a deceptive pattern, are HIGH. The author of a finding never lowers its severity.

## 4. Departures from the contract

Each departure, and whether a D- record names its approver. An unrecorded departure is a finding.

## 5. Verdict input

The categories with blocking findings, the findings that block at this tier, and the routes. This skill gives an input. eng-review aggregates and issues the one verdict.

## 6. Unresolved

Open U-, D- and C- items, blocking ones first.
