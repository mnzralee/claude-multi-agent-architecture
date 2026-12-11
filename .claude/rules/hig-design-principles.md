---
paths:
  # [CUSTOMIZE: your frontend source globs and where your UX specs live]
  - "**/src/**/*.tsx"
  - "**/src/**/*.jsx"
  - "**/src/**/*.vue"
  - "**/src/**/*.svelte"
  - "**/src/**/*.css"
  - "**/UX-SPEC*.md"
---

# Human Interface Principles, as coding instructions

This file turns Apple's Human Interface Guidelines into actionable instructions for every
UI and UX decision, screen and component, for a web stack (the examples use React and
Tailwind; the behavior applies to any framework).

It sits beside two rules and does not replace them. `ui-design-loop.md` is the PROCESS
(study, brainstorm in proportion to the task, analyze, build, verify). `faithful-presentation.md` is whether a
rendered claim is TRUE. This file is how a screen should BEHAVE and FEEL. Where a number
here and the project's design system (`[CUSTOMIZE: path to your design-system document]`,
built from `frontend-design-system` `templates/design-system.md`) disagree, the design
system wins on tokens and this file wins on behavior. Where either is stricter than WCAG 2.2
AA, the stricter one applies.

Every instruction below was written against a real defect. Where a measured incident
supplied the example, it is cited in italics, anonymized.

---

## 1. Hierarchy: one screen, one job, one primary action

- **One primary button per view.** Everything else is secondary (outline or text style)
  or lives behind a disclosure. Two filled buttons force the user to decide which
  one the product wants.
- **The primary action sits where the eye ends**: at the bottom of the content on mobile,
  directly under the last field on desktop. Never above the thing it acts on.
- **The title says what this screen is for, in the user's words.** A subtitle adds
  one fact the title cannot hold. A third paragraph of explanation is a sign the screen is
  doing two jobs; split it or move the detail into a disclosure.
- **Content the user needs to act comes first**; reassurance, policy and support
  text come last and at muted level (`ui-design-loop.md`, typography order).

## 2. Clarity and legibility

- **Text contrast at least 4.5 to 1** for body and caption text, 3 to 1 for text 24px and up or
  bold 18.66px and up, 3 to 1 for icons and the boundaries of inputs and controls. Measure the
  rendered pixels against the actual background, including gradients: take the lightest
  point of a dark gradient for light text and the darkest point for dark text.
  *Measured incident: a delivery step drew a masked identifier in `rgb(10,10,10)` on a dark
  shader gradient (about 1.1 to 1). The card's default text color was white, and the child
  overrode it with the foreground ink. Rule: never set a text color on a child of a colored
  surface without checking the surface's own content color first.*
- **Never convey meaning by color alone.** An error is color plus an icon plus words.
  A selected card is color plus a check or a changed border weight plus `aria-checked`.
- **An error state must be distinct from the resting state in hue, not shade.** An invalid
  field changes its border to the danger color and adds an icon and a message; focus on an
  invalid field behaves exactly as on a valid one. A slightly darker orange is not a state
  change.
- **Minimum text size is the design system's caption step** (`[CUSTOMIZE: for example 12px]`).
  Body text on mobile is at least 16px so iOS Safari does not zoom the page when an input
  is focused.
- **Line length 45 to 75 characters** for prose. Constrain with `max-w-prose` or the design
  system's measure, not by shrinking the font.

## 3. Respect the user's settings

- **Text scales with the browser.** Use a rem-based scale; never set `font-size` in px on
  text, never `maximum-scale=1` or `user-scalable=no` in the viewport. Test at 200% browser
  zoom: nothing clips, nothing overlaps, no horizontal page scroll.
- **Reduced motion is a hard switch.** Wrap every non-essential animation:
  ```css
  @media (prefers-reduced-motion: reduce) { .anim { animation: none; transition: none; } }
  ```
  In React use `useReducedMotion()` (framer-motion) or `matchMedia('(prefers-reduced-motion: reduce)')`.
  Shader, canvas and video effects freeze to a static frame. Where the motion carried
  meaning, keep the state change (`frontend-design-system` `references/08-interaction-and-states.md`
  section 9).
- **Dark mode and increased contrast use semantic tokens**, never literal colors, and a
  value passes only when it passes in every theme the app ships
  (`frontend-design-system` `references/06-design-tokens.md` section 5).
- **Honor safe areas in an installed PWA**: `padding-bottom: env(safe-area-inset-bottom)`
  on any bar or button pinned to the bottom edge.

## 4. Touch and pointer targets

- **Every interactive element is at least 44 by 44 CSS pixels**, including icon buttons,
  checkboxes and the eye toggle on a password field. A smaller visual glyph is fine if the
  hit area is padded out to 44. A split code input can meet this as ONE target when the
  whole row is a single tap target that focuses the next empty box; an individual box may
  then be narrower than 44 on a phone.
  *Measured incident: one-time code boxes 43px wide, each its own target.*
- **At least 8px between adjacent targets**, so a thumb does not hit two.
- **Hover is never the only way in.** Every hover reveal also opens on focus and on tap
  (`faithful-presentation.md`, progressive disclosure).

## 5. Feedback: every action answers immediately

- **Pressed state within 100ms** of the tap (`active:` styles), before any network call
  returns.
- **Work over about one second shows progress in place**: the button keeps its label and
  width, shows the design system's busy treatment inside its own box
  (`[CUSTOMIZE: your busy treatment]`), and is guarded for the duration. Never replace the
  whole screen with a loader when the layout can stay.
- **A loading state changes nothing except the control that started the work.** No block
  appears, disappears or moves: cumulative layout shift is 0 across the transition, every
  column keeps its position and width, and the button keeps its visible label.
  *Measured incident: on a claim form, a "Before you start" side rail unmounted 632ms after
  Continue because the page rendered it only on the form step, and the column re-centered;
  the busy button showed three dots and no label.*
- **A timeout is an unknown outcome, and the copy must say so.** When the client or a proxy
  gives up waiting (a 504 or a deadline the frontend mints), the backend may already have
  acted. Never say "nothing was sent" or "nothing has changed" unless the backend said so;
  say what is known ("We did not hear back in time") and what to do. Retrying must be safe.
  *Measured incident: after a 504 on a recovery request, the panel said "Nothing was sent,
  so nothing has changed" while the backend had created the request.*
- **Double submit is impossible**, not merely unlikely: disable on submit AND guard in the
  handler (`if (submitting) return`).
- **Success is explicit.** A completed action says what happened ("Your password is
  changed") and what happens next. Silence after an action reads as failure.
- **Errors say what happened and what to do, without blame.** "That code did not match.
  Check the email and try again." not "Invalid input".

## 6. Forms and text fields

- **Visible labels always.** A placeholder is an example, never the label (it disappears on
  input and fails contrast). Floating labels are acceptable when the label stays visible.
- **Set the keyboard and autofill for every field:**

  | Field | Attributes |
  |---|---|
  | Email | `type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false}` |
  | Phone | `type="tel" inputMode="tel" autoComplete="tel"` |
  | One-time code | ONE input: `inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*"` |
  | New password | `type="password" autoComplete="new-password"` plus a show and hide toggle |
  | Current password | `type="password" autoComplete="current-password"` |
  | Name | `autoComplete="name"` (or `given-name`, `family-name`) |

- **A split-box one-time code component is allowed only when it meets every one of these**:
  pasting a full code into ANY box fills all of them, backspace moves back, the whole group
  has one label, autofill of `one-time-code` works, and a wrong code is cleared with focus
  returned to the first box. Long codes (six digits or more) read better as two groups
  (3+3, 4+4).
  *Measured incident: after a wrong code, all eight digits stayed in the boxes.*
- **Validate when the user is done with a field** (on blur or on submit), never on
  every keystroke while they are still typing. Clear a field's error as soon as it is edited.
- **Errors appear next to the field they belong to**, with `aria-invalid="true"` and
  `aria-describedby` pointing at the message. A form with more than one error also gets a
  summary ABOVE the form that links to each field, and focus moves to that summary on a
  failed submit. The summary's focus ring shows only for keyboard focus: use
  `focus-visible:`, never `focus:`.
- **Never discard what the user typed** on an error, a back navigation inside a
  flow, or a retry.
- **Ask only for what the step needs**, and say why when the reason is not obvious.

## 7. Flows, navigation and modality

- **One flow, one template, one continuous progress model.** Every screen of a journey the
  user experiences as one task uses the same shell: the same header, the same
  content column, the same step indicator in the same place, the same button position. An
  internal boundary (a different route, a different component, a different backend call)
  is never allowed to show through as a change of layout. The step indicator starts at the
  FIRST step the user takes and counts every step to the end; it does not appear
  halfway through.
  *Measured incident: in an account recovery flow, the "Check your email" code screen used
  the entry template with no step row, and the phone code screen that followed used the
  wizard template with an Email, Phone, Face row, so one journey looked like two
  products. The row had been suppressed on the entry screens by design; the design was wrong.*
- **Show where the user is in a multi-step flow** (a step indicator with the count),
  and let them go back without losing earlier answers.
- **There is always a way out**: a visible cancel or back, and a support route on every
  terminal or failure screen. No dead ends.
- **A modal is for a short, focused task or a decision that must be made now.** Everything
  else is a page. Alerts are for rare, important interruptions; if a message appears on
  every visit it is content, not an alert.
- **Destructive actions are labeled with the verb** ("Lock my account", "Delete"), styled
  distinctly, never the default focus, and confirmed when irreversible.
- **Preserve state across a reload** where the flow allows it; where it deliberately does
  not (security), say so before the user starts ("You cannot save and come back").

## 8. Permissions and privacy

- **Ask for a device permission only at the moment it is needed**, after an in-page
  explanation of why ("We use your camera to compare your face with your photo. Nothing is
  recorded until you press Capture."). Never on page load.
- **Handle denial gracefully**: a denied camera shows how to re-enable it for this browser
  and offers the support route. It is not an error screen with a retry that cannot succeed.
- **Show masked identifiers when echoing sensitive input** (email, phone), and never echo
  government ID numbers at all.

## 9. Loading, empty and error states

- **Every data view designs four states**: loading (skeleton that matches the final layout),
  empty (explains and offers the next action), error (what failed, what to do, retry), and
  populated. An unknown state is shown as unknown (`faithful-presentation.md`).
- **Skeletons over spinners** for content; a busy control shows its own in-place busy
  treatment.

## 10. Motion

- **Motion explains a change** (where something came from or went), it is never decoration.
  150 to 300ms for most transitions; easing and per-component durations come from the
  design system's motion tokens (`frontend-design-system` `references/08-interaction-and-states.md`
  section 9).
- **Nothing essential depends on an animation finishing**, and no animation blocks input.

## 11. Writing

- **Plain, short, active.** Sentence case for titles and buttons. Buttons are verbs that
  say what happens ("Send my code", "Change password"), never "OK" or "Submit".
- **Speak to the user as "you"**; the product is "we". Use the project's glossary for
  domain terms (`[CUSTOMIZE: path to your glossary or voice guide]`).
- **Numbers and times are specific**: "This code works for 10 minutes", not "soon".

## 12. Accessibility is part of the design, not a pass at the end

- Semantic HTML first (`button`, `a`, `label`, `fieldset` with `legend`, headings in order);
  ARIA only where HTML has no element for the job.
- Logical focus order that follows the visual order; focus moves to new content that the
  user must read (a step change, an error summary), and is never lost to `body`.
- Every icon-only control has an accessible name; decorative icons are `aria-hidden`.
- Live regions (`role="status"` or `aria-live="polite"`) for asynchronous results that do
  not move focus.
- Verify with the keyboard alone and at every cell of the render matrix
  (`.claude/skills/deliver/references/test-patterns.md`, Render matrix), in every theme the
  app ships.

---

## Checklist before a screen or component is called done

- [ ] One primary action; the title states the job; nothing essential is below muted text.
- [ ] Contrast measured on the rendered background: 4.5 to 1 text, 3 to 1 large text and control boundaries.
- [ ] No meaning by color alone; error state distinct in hue, weight and words.
- [ ] Text in rem; no clipping or page scroll at any width or zoom of the render matrix.
- [ ] `prefers-reduced-motion` honored; every theme checked; safe areas on pinned bars.
- [ ] Every target at least 44 by 44 px with 8px spacing.
- [ ] Pressed state, in-place progress, double submit impossible, explicit success.
- [ ] Every field has a visible label and the right `type`, `inputMode` and `autoComplete`.
- [ ] Errors inline with `aria-invalid` and `aria-describedby`; summary above the form; `focus-visible:` rings.
- [ ] Input is never discarded; wrong one-time codes are cleared with focus returned.
- [ ] Every screen of one journey uses the same shell, header and button position; the step indicator runs from the first step to the last.
- [ ] Step indicator, a way back, a way out, a support route on every terminal screen.
- [ ] Permissions asked in context with an explanation; denial handled.
- [ ] Loading, empty, error and populated states all designed.
- [ ] Keyboard-only pass done; screen reader names checked.

## Related

- `.claude/rules/ui-design-loop.md` (the process every screen goes through)
- `.claude/rules/faithful-presentation.md` (truth of what is rendered)
- `.claude/rules/frontend-engineering.md` (where the code lives and how it is shaped; where installed, pack:frontend)
- `.claude/skills/frontend-design-system/references/04-human-interface-laws.md` (the laws behind these instructions)
- `.claude/skills/frontend-design-system/references/09-accessibility-i18n.md` (accessibility in depth)
- Apple Human Interface Guidelines, https://developer.apple.com/design/human-interface-guidelines/
- WCAG 2.2, https://www.w3.org/TR/WCAG22/
