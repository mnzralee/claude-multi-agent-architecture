# Design directions: <surface or feature>

Template for exploration. Use it when the exploration triggers hold: no design language exists, the surface is new and user-facing, evidence conflicts, or the owner asks. Where an approved design language governs, write one direction inside it, with its rationale. Delete these instruction lines when you write the file.

```
schema: 1
version: 1
status: draft
```

## Framing

- The problem, in two sentences, and the users and tasks it serves, each with a status.
- The product answers that drive the choice (from [ux-analysis.md](../references/ux-analysis.md) section 1). Mark each DECIDED, OBSERVED, INFERRED, ASSUMED or UNKNOWN.
- Fixed constraints: the owner's brand and component rules, the stack, the accessibility target, the locales, the budget.
- The dimensions on which the directions differ: at least two of typography, color, layout, interaction and motion. A recolor is not a direction.

## Direction A: <short name>

| Field | Content |
| --- | --- |
| Visual concept | |
| Typography | |
| Color strategy | |
| Layout philosophy | |
| Interaction philosophy | |
| Motion language | |
| Real-world inspiration | One to three references, each as source, principle borrowed, what is adapted |
| Why it fits the project | Cite the product answers above |
| Risks and trade-offs | |

## Direction B: <short name>

Same nine fields.

## Direction C: <short name>

Same nine fields. Omit this direction when two are enough.

## Comparison

| Criterion | A | B | C |
| --- | --- | --- | --- |
| Fit to the primary task | | | |
| Accessibility floor met without exception | | | |
| Cost to build in the current stack | | | |
| Performance cost | | | |
| Distance from the existing product | | | |
| Main risk | | | |

## The signature test

For each direction, name the top-level choices that are a common default (a fashionable typeface, a card-and-pill layout, a gradient, a purple-blue palette, decorative motion). Each such choice needs a stated reason from the product answers. A common default with no reason is replaced or flagged.

## Recommendation

My recommendation and its reasons, first. Then each alternative, stated fairly enough that the owner could pick it. Then what changes with each choice, one sentence each. Put this to the owner in the question shape (common-contract.md section 7).

## Decision record

Filled in after the owner chooses. Appended to the decision log as a D- record.

- Chosen direction:
- Rejected directions and why:
- The owner's words:
- Date:
- Revisit trigger:
