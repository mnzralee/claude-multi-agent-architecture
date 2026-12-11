---
paths:
  # [CUSTOMIZE: your frontend source globs, for example "apps/*/src/**"]
  - "**/src/**/*.tsx"
  - "**/src/**/*.jsx"
  - "**/src/**/*.vue"
  - "**/src/**/*.svelte"
  - "**/src/**/*.css"
---

# The UI Design Loop

> Building, designing or redesigning UI means thinking about many things at once: how to
> compact and present neatly; how to componentize, section and divide the content; a
> typography order of main content, then sub text, then muted text; icons that fit
> perfectly; everything coming together without clipping, and anything that would clip
> becoming a control that collapses and expands. Brainstorm a few ways to present the
> requirement, then analyze what is best for this product and this screen. Never build
> without a plan, a design and a brainstorm.

This is a PROCESS rule. `faithful-presentation.md` governs whether a rendered claim
is TRUE; this one governs whether it is LEGIBLE. `hig-design-principles.md` governs how
the screen BEHAVES. All three apply to every screen.

The values this rule refers to (type steps, spacing steps, color roles) come from the
project's design system: `[CUSTOMIZE: path to your design-system document]`, built with the
`frontend-design-system` skill (`templates/design-system.md`, `references/05-visual-system.md`,
`references/06-design-tokens.md`).

---

## The loop, and why each step exists

A measured incident: skipping straight to code produced, in one project, a 512px document
viewer, a detail page with twenty distinct type styles where the design system defined nine,
and a toolbar control clipped 41% off its own dialog. None of those were coding mistakes.
They were the absence of a design step.

### 1. STUDY the parent and every component on the screen

Before proposing anything, read the page that will hold it and the components
already on it. Not the design system in the abstract, the actual screen.

- What sections already exist, and what is the established rhythm between them?
- What type sizes and weights are ALREADY in use here? Measure them with
  `getComputedStyle`, do not read the class names and assume.
- What is the widest thing on the page, and what happens to it at the narrowest
  desktop width you support (for example 1280px)?
- Which shared primitives does this screen use, and would extending one serve
  better than adding a sibling?

A new component that does not match the rhythm of its neighbors looks wrong even
when every individual value is correct.

### 2. BRAINSTORM presentations, in proportion to the task

One idea is not a design, it is the first thing that occurred to you. For a new
screen, a major redesign or a significant component redesign, produce at least two
genuinely different shapes for the same requirement (three when the space is wide);
for a small refinement, one line on why one is enough. The design-director skill's
layer 6 table (`.claude/skills/design-director/SKILL.md`) is the source of these
numbers. Shapes might be, for example:

- inline in the existing card, versus a new section, versus a disclosure
- a table row action, versus a kebab item, versus a detail-page control
- always visible, versus progressive disclosure, versus a separate screen

For each: what it costs in vertical space, what it costs in clicks, what it makes
obvious, and what it hides. For a non-trivial screen, the brainstorm can run as
several agents in parallel (`multi-agent-orchestration`), each owning one shape.

### 3. ANALYZE against this screen and this product

The winner is not the prettiest. It is the one that fits the decision the reader
is making on this screen, the data actually available at that point, and the
patterns already established. State why the other two lost. A design with no
rejected alternatives has not been chosen, it has been defaulted into.

### 4. BUILD to the chosen design

### 5. VERIFY on the rendered screen

Measured pixels and a read screenshot. Never "it should look right".

---

## Typography order

Every block of content has a hierarchy, and it must be visible without reading
the words. Three levels minimum:

| Level | Role | Design-system step |
|---|---|---|
| Primary | The value the reader came for | the body step at medium weight, or the card-title step |
| Secondary | Supporting text, labels | the small-body step |
| Muted | Provenance, timestamps, hints | the caption step, muted color role |

Rules that follow from having a hierarchy at all:

- **Never more than three levels in one block.** A fourth is a section boundary
  wearing a disguise.
- **Size and weight and color do not each get a vote.** Pick the level, take all
  three from the design system's row. Mixing the size of one row with the weight of
  another is how a screen accumulates twenty type styles.
- **A label is not a heading.** Labels are caption-level. A page with bold 16px
  labels reads as a page of headings with no content.
- **Numbers that are compared must share a level and a tabular alignment.**

Bind the scale to the names your styling layer uses (for example Tailwind's numeric names
in the theme), so a utility class IS a design-system step. Do not invent `text-[13px]`: if
no step fits, the design is wrong, not the scale.

---

## Density and spacing

Compact is not cramped. Compact means nothing is present that does not earn its
row.

- **One base unit, and only the design system's steps.** `[CUSTOMIZE: your spacing scale]`;
  a common one is a 4px base with steps 4 8 12 16 20 24 32 40 48 64. A `gap-[7px]` is a
  decision nobody made.
- **Space groups, not items.** Related fields sit at one step; the gap BETWEEN
  groups is the next step up. Equal spacing everywhere destroys grouping, which is
  the cheapest structure available.
- **Vertical rhythm beats horizontal cleverness.** A reader scans down.
- **Cut before you compress.** If a section does not fit, the first question is
  which row does not serve a decision, not how to shrink the font.

---

## Icons

An icon that does not fit perfectly is worse than no icon.

- **Optically aligned with its text baseline**, not merely vertically centered.
- **Sized to the text it accompanies**, typically 16px beside body, 14px beside
  caption. An icon larger than its label competes with it.
- **`shrink-0` (or `flex-shrink: 0`) beside any text that can wrap**, or the icon squashes.
- **`aria-hidden` when decorative.** An icon repeating the adjacent label is noise
  to a screen reader, and a locator hunting for it will never match.
- **Never icon-only for a destructive action.** A trash glyph with no label is a
  guess, and the guess is irreversible.

---

## Clipping is a design failure, and the fix is disclosure

Nothing may be silently cut off. Not a table cell, not a toolbar control, not a
card. If content exceeds its container there are exactly three honest answers:

1. **Wrap**, when the content is prose.
2. **Scroll the container**, when the content is a table or an image, and the
   container makes the scroll obvious.
3. **Collapse behind a control**, when there is more than the screen should
   carry at rest. This is the default for detail.

A truncated string gets a title AND a disclosure, never a title alone: hover is
not reachable by keyboard or touch.

### The disclosure contract

- The trigger is a `button`, labeled with what opens, not "More".
- It states how much is hidden when the count is knowable: "3 more documents".
- Expanded state is visible in the trigger, and wired with `aria-expanded`.
- Nothing decision-critical lives only behind the collapse. A reader who never
  expands must not thereby approve something they have not seen.

**The test:** at every width of the render matrix, does any element's `scrollWidth` exceed
its `clientWidth` without a scrollbar, and does the page itself scroll horizontally? Both are
failures. Measure, do not eyeball.

---

## Componentize by meaning

A section boundary is a semantic claim: everything inside answers one question.

- **Name sections after the question they answer**, not after the table they read.
  "Payment status" beats "Ledger rows".
- **One card, one decision.** A card a reader opens for two unrelated reasons is
  two cards.
- **Extract when a shape repeats a third time**, not the first. Two similar blocks
  are a coincidence; three are a component.
- **A component that takes more than four props is usually two components**, or it
  wants a typed input object (`complexity-limits.md`, Introduce Parameter Object).

---

## Color

- **Color is semantic, never decorative.** Green means a measured positive, not
  "this looks nice here".
- **Never color alone.** Every state carries a glyph or a word too. Color-blind
  readers and grayscale prints both exist.
- **Unknown is not a color-free negative.** A missing value rendered as a muted
  dash next to a green "No" teaches the eye that both are fine.
- **WCAG AA contrast, verified in the browser**, in every theme the app ships
  (`frontend-design-system` `references/06-design-tokens.md` section 5, theming; its
  `.claude/skills/frontend-design-system/scripts/contrast-matrix.mjs` checks token pairs).

---

## The checklist before any UI is called done

- [ ] The parent screen and its existing components were READ before designing.
- [ ] Presentations were explored in proportion to the task (design-director layer 6),
      and each rejected one is named with the reason.
- [ ] Every type style maps to a design-system row; the screen's total distinct styles
      were counted and are near the design system's count, not double it.
- [ ] Every gap is a design-system spacing step; groups are spaced apart from their contents.
- [ ] Every icon is sized, aligned, `shrink-0` where it can be squashed, and
      `aria-hidden` when decorative.
- [ ] Nothing clips at any width of the render matrix
      (`.claude/skills/deliver/references/test-patterns.md`, Render matrix); `scrollWidth`
      was measured, not judged.
- [ ] Overflow is handled by wrap, scroll or disclosure, and the disclosure names
      what it hides.
- [ ] Contrast verified in the browser, in every theme the app ships.
- [ ] The screen was RENDERED and the screenshot READ. Not "should look right".

---

## Related

- `.claude/skills/frontend-design-system/SKILL.md` (the design system: scale, tokens, palette, components)
- `.claude/rules/hig-design-principles.md` (how a screen should behave: Apple's Human
  Interface Guidelines as coding instructions, including one template per journey)
- `.claude/rules/faithful-presentation.md` (whether the claim is true; this rule is
  whether it is legible, and a screen must be both)
- `.claude/rules/complexity-limits.md` (parameter count; past the limit, Introduce Parameter Object)
- `.claude/skills/interactive-live-testing/SKILL.md` (rendering and reading the screen; where installed, pack:frontend)
