# Design spec template

Fill every section; the depth matches the task (a section tweak needs a paragraph each, a new page or screen needs
all of it). Status stays DRAFT until the owner's go is quoted in section 10 (the `go:` line,
`.claude/skills/deliver/references/round.md` section 1). On a product screen the spec composes the UX contract
visually and never changes it: behavior, states, data, copy rules and accessibility come from the contract, and a
conflict goes back to uiux-designer as a revision request (SKILL.md, "UX contract revision request"), never resolved
here.

```markdown
# <Page, section or screen>: design spec v<N>

Status: DRAFT | Author seat: design-director | Date: <YYYY-MM-DD>
Surface: <route or URL> | App: <[CUSTOMIZE: marketing site | product app | admin app]> | Category: <marketing | product UI | data-dense>
Rubric profile: <MKT | APP | DLG | ADM | CAP>, chosen by screen archetype (`critique-rubric.md` section 1)
Task size: <new page | major redesign | new flow | component redesign | small refinement> (decides section 6)
UX contract: <path and version; required for product UI and data-dense; "none: marketing" otherwise>
Baseline: <metrics.json path of the current render, or "new: nothing to measure">

## 1. Truth and constraints
What the product actually does here and the data it really has (with its source of truth); the canon classes and
tokens in force; owner decisions that bind; what the contract fixes. Nothing below may claim more than this.

## 2. Reader and job
Who arrives, what they already believe, what they worry about, the one dominant purpose of this surface, and the one
action that serves it.

## 3. Content and interaction model
The content in priority order; the actions (primary, secondary, quiet) and where each leads; for a product screen,
the states from the contract that the composition must hold without breaking (long names, empty, error, loading).

## 4. Sequence
Marketing: the questions the reader asks, in order, one per viewport. Product: the steps of the task, one dominant
purpose per screen.

## 5. The skim, or the app-screen test
Marketing: every headline in order, before any body copy; read alone, it tells the whole story. Product: what a
user can say after five seconds on the first screen (where am I, what matters, what next).

## 6. Alternatives explored
In proportion to the task size (SKILL.md layer 6): for a new page, a major redesign, a new flow's key screens or a
significant component, at least two materially different structures (not a different color), each as an ASCII
wireframe with its idea in one line, and the reason the chosen one wins for this content. For a small refinement,
alternatives only where they change the outcome, or one line on why one is enough.

## 7. The chosen design, screen by screen
For each screen:
- Composition and why it suits this content.
- Wireframe (ASCII) at each width of the profile.
- Hierarchy: first, second, third, quiet.
- Component anatomy: each component by its existing name and path (inventory first:
  [CUSTOMIZE: component inventory]), its parts, and which prop or variant is used; a new primitive is named with
  why none fits.
- Type: role and project class for each text, with the reason for its size.
- Spacing: gaps inside groups, between groups and around the section, as project classes or tokens, with the reason.
- Surfaces: card, panel, divider or plain background, and what boundary each draws.
- Visual evidence: the artifact, diagram, illustration, number or interface chosen, and what it helps the user
  understand; or "none" with why the content carries itself. Never decorative only.
- Words: headline, supporting line, chips; the word count.
- Motion, when in scope: on a marketing page, the storyboard header, scene table and beat tables; on a product screen,
  the per-state motion rows from the UX contract's Motion section. `.claude/skills/motion-director/SKILL.md` and its
  `references/storyboard-template.md` are an optional reference; label any value taken from them proposal.

## 8. Responsive acceptance
For each width of the profile: what reflows, what stacks, what hides (never content the contract requires), and
what must stay visible without scrolling.

## 9. Targets and exceptions
The rubric checks of the profile this spec is built to pass, with the target value for each M check, the runs
(devices and engines) and the state manifest the critic will use. With motion: the budget and gates the storyboard
sets (motion-director `references/storyboard-template.md`, "Budget and gates", an optional reference); MO rows are
advisory and not scored until the project adopts them into its rubric (motion-director `SKILL.md`, Status). Any
justified exception (`critique-rubric.md` section 6): what is exceeded, why, and what the reader gains. Revision
requests sent to uiux-designer, with the answer each received.

## 10. Rejected options and decisions
For each major choice, the option not taken and why it lost. Owner decisions with a recommendation first:
conflicts with written project rules, new imagery, brand-token changes, any user-facing claim. The owner's quoted go
is written here; until then the spec is DRAFT and nothing is built from it.
```
