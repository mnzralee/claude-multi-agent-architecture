# UX audit report: <product or area>

Template for an interface audit written by a run in audit mode. It is a snapshot: written once with its anchor and date, never edited, and replaced by a newer report that links back. When eng-audit consults this skill, return the same content in the Result block and write no file. Every count carries its denominator and the command or tool used, or it is labeled INFERRED. Delete these instruction lines when you write the file.

```
schema: 1
status: proposed anchor <commit or content hash> <date>
mode: audit
surface: <web, command line, document, slide, email, social image>
tier: T? because ...
```

## 1. Scope and coverage

- The area audited, and how it was enumerated (routes, screens, templates, components), with the denominator.
- What was captured and what was only read. Coverage as counts: 12 of 340 routes, never a bare 12.
- Tools that ran, and tools that were missing. A rendered check that could not run is NOT RUN.
- The environment class used for any running build.
- Any FEEDBACK_REPORT read for the area, with its sample size, period and denominator. Without them its claims stay hypotheses.

## 2. AS-BUILT UI

The interface as it is. Each statement carries its status (OBSERVED from a build, INFERRED from source and marked static) and its provenance line.

- Design language found: typography, colors, spacing, component patterns, navigation patterns, interaction conventions.
- The token set found, and where it lives.
- Places where the existing interface already works well.

## 3. INTENDED UI

What the approved contract, the design file or the scope says. UNKNOWN when none exists. Cite the source, its version and the date viewed.

## 4. Gaps between intended and as-built

Each difference is a GP- item that cites both sides. The owner decides which prevails. Do not pick a side.

## 5. UX PROBLEMS

| Finding | Evidence | Affected users or workflows | Severity | Status |
| --- | --- | --- | --- | --- |

## 6. VISUAL INCONSISTENCIES

| Finding | Count | Denominator | Command or tool | Status |
| --- | --- | --- | --- | --- |

The measures where a scan was possible: distinct color, type and spacing values against the token set, the hard-coded share, near-duplicate components, scanner counts. This census is the baseline for any redesign.

## 7. Accessibility, responsiveness and performance observations

Each criterion is reported as automated, manual or not tested, with the known gaps. Pre-existing violations are listed as a baseline. Expensive visual effects are listed with what they cost, or UNKNOWN.

## 8. TECHNICAL CONSTRAINTS

Facts about the stack, the component library, the browser target, the budget and the fonts, each with its source.

## 9. PROPOSED IMPROVEMENTS

| Proposal | Traces to (problem, inconsistency or constraint) | Presentation-only, or a scope change | Cost or risk |
| --- | --- | --- | --- |

A proposal that adds a screen, a state, a capability, a data need, a permission or a notification is a scope change and goes to eng-scope. Do not redesign a functioning interface simply for novelty.

## 10. Unresolved

Open U-, D- and C- items, blocking ones first.
