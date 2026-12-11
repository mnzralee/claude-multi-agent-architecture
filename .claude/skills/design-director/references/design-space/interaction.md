# Interaction patterns and micro-interactions lens

The menu of things a reader can do on a page: estimate, predict, compare, switch, expand, wait, undo, configure. Each
option gives job, when, when not, mechanism with study key (full entries in `science-and-psychology.md`), Next.js and
Tailwind v4 build notes, accessibility, cliche risk and examples. Option ids I1 to I18 keep the dossier's numbering
(interaction O1 to O18).

**Precedence.** On product screens (apps, data explorers, admin), behavior, states, focus and accessibility follow the UX
contract owned by uiux-designer and the canon; this lens explains mechanisms and offers options, it does not set
product behavior. Rubric numbers govern: one primary action (C8), 44px targets (C12), reduced motion honored (C17),
no interruption of reading (C20).

**Example status.** "Seen" means a researcher checked the page on 11 December 2026; "not re-checked" means general
knowledge only.

## What the evidence says, in seven lines

1. About 0.1 s feels instant, about 1 s keeps flow, about 10 s is the limit of attention [NIELSEN-1993].
2. Weak (flat or ghost) signifiers cost 22% more time and 25% more fixations [MORAN-2017]: the resting state must say
   what is pressable.
3. Showing real work during a real wait can raise perceived value [BUELL-2011]; progress design changes how long a wait
   feels (backwards ribbing, 11% shorter) [HARRISON-2010].
4. Big, near targets are faster; never move a target as the pointer approaches [SOUKOREFF-2004]. Option count matters
   through search and decision difficulty, not a fixed cap [LIU-2020], [COCKBURN-2007].
5. Predict-then-reveal improves recall for readers with little prior knowledge [KIM-2017]; only a fraction of readers
   interact, so the static default must tell the story [HOHMAN-2020].
6. Deck-of-cards tutorials did not help (task time not significantly different; tasks rated harder, 4.92 against 5.49)
   [NNG-TUTORIALS].
7. Gamification effects in learning are positive on average but behavioral effects are small and unstable (g = 0.25)
   [SAILER-2020]; finishing matters for ownership [NORTON-2012]; real progress, not fake head starts [NUNES-2006].

## Standards every option inherits

- WCAG 1.4.13 (content on hover or focus: dismissible, hoverable, persistent); 2.5.7 (dragging has a single-pointer
  alternative); 2.5.8 (24px minimum, a legal floor; the rubric's rule is 44px, C12); 2.2.2 (pause for auto-motion
  over 5 seconds alongside other content); 2.3.3 (AAA; disable interaction-triggered motion, met by honoring reduced
  motion); 1.4.1 (not color alone); 1.4.11 (3:1 for controls and focus indicators).
- Platform target guidance (as confirmed by the fact-check): Apple 44pt on iOS (tvOS 66 and 56, watchOS 44 and 28);
  Android 48dp, about 7 to 10mm physical. [PARHI-2006] (9.2 to 9.6mm thumb targets) is unverified but consistent.
- Focus on brand colors: a deep brand hue on near-black night (about 1.4:1 for a deep purple) fails 1.4.11 as a focus
  or selected indicator; on night use white or a light accent ring that measures 3:1 or more. A dark accent focus
  ring passes on light surfaces; check the canon's focus token on every ground (`color.md`).

---

## I1. Proof calculator (live estimator)
- **Looks like**: one or two inputs and a large output that updates on every keystroke.
- **Job**: turns a claim into a number the visitor produced.
- **When**: the advantage can be quantified honestly and the inputs are few.
- **When not**: speculative numbers (yield or price forecasts carry regulatory risk); figures that need sign-up or
  identity checks. **Lookup before estimate**: a published table usually supports a lookup ("300 GB sits in the
  100 GB to 1 TB tier, USD 0.018 per GB-month"). Where the source is ambiguous about how an amount is computed (for
  example marginal per tier or flat), do not compute an amount owed until the product confirms it.
- **Mechanism**: recompute under 0.1 s feels like direct manipulation [NIELSEN-1993]; a self-entered number builds some
  ownership (weak transfer) [FRANKE-2010]; keep it within the first two screens [FESSENDEN-2018].
- **Build**: a pure `estimate(input)` shared by a Server Component (default render without JavaScript) and a `"use
  client"` island; `useDeferredValue` for heavy maths; `Intl.NumberFormat`; Inter with `tabular-nums`;
  `inputMode="decimal"`; output in `<output aria-live="polite">`; formula and source behind a "How this is worked out"
  disclosure.
- **Accessibility**: labeled inputs; a live region debounced (about 500ms) so it does not announce every keystroke;
  errors not by color alone.
- **Cliche risk**: low in fintech, rising in Web3 heroes; fake precision kills trust.
- **Examples**: https://wise.com (seen; the calculator sits further down the page, under "Send securely to 140+
  countries", not directly below the hero); stripe.com/pricing (not re-checked).

## I2. Reactive document (inline adjustable numbers)
- **Looks like**: prose with a few dashed-underline numbers the reader can drag or step; the conclusions in the same
  sentence recompute.
- **Job**: shows the model behind an argument.
- **When**: a quantitative argument for a skeptical audience (developers, institutions).
- **When not**: casual copy; an indefensible model.
- **Mechanism**: exposed models invite scrutiny (Bret Victor, Explorable Explanations; practitioner essay);
  [NIELSEN-1993]; readers want interactivity when it is central [HOHMAN-2020].
- **Build**: a `<Tweakable value min max step>` client component rendering buttons plus an `<input type="number">`
  popover; the model in one hook.
- **Accessibility**: each tweakable is a real control with `aria-valuetext`; dragging has a non-drag alternative
  (2.5.7).
- **Cliche risk**: low.
- **Examples**: worrydream.com/ExplorableExplanations (seen), distill.pub (seen).

## I3. Predict, then reveal
- **Looks like**: a question with a guess control; the real figure appears with the gap highlighted and one line of
  explanation. Example shape: "How many copies of your file do we keep?" then "Three, each in a different
  region".
- **Job**: corrects a misconception memorably.
- **When**: the audience holds a wrong prior the story corrects.
- **When not**: an unflattering or uncertain true number; a section that must be skimmable.
- **Mechanism**: drawing a prediction, seeing the gap and self-explaining improved recall and comprehension for readers
  with little or moderate prior knowledge [KIM-2017]; few readers interact [HOHMAN-2020].
- **Build**: a two-state client component (guess, then reveal) with a "Just show me" skip button.
- **Accessibility**: always a skip path; the result announced in a live region; content never blocked behind the game.
- **Cliche risk**: low.
- **Examples**: NYT Upshot "You Draw It" (not re-checked), ncase.me (seen).

## I4. Scrubbable simulation (explorable example)
- **Looks like**: a small system diagram with play and pause, a time scrubber and one or two parameters.
- **Job**: builds intuition for how a mechanism behaves.
- **When**: "how it works" is the hard part and a static diagram underexplains.
- **When not**: a mobile-first hero; decoration; no budget to maintain it (interactive articles decay).
- **Mechanism**: [HOHMAN-2020] (interactivity helps when central; few use it; McKenna et al. found layout preference
  without engagement difference and Zhi et al. found slideshows beat vertical scroll, both on desktop); learner pacing
  [MAYER-2023]. The static default frame must tell the story alone.
- **Build**: Canvas or SVG in a client island via `next/dynamic` with `ssr: false` below the fold, a static SVG poster
  fallback, paused off-screen with IntersectionObserver.
- **Accessibility**: play and pause (2.2.2); a text description of state; stepping instead of continuous play under
  reduced motion.
- **Cliche risk**: low if real; high if a looping "network particles" background.
- **Examples**: ciechanow.ski (seen), ncase.me/polygons (seen).

## I5. Interactive comparison (before and after slider, or A/B toggle)
- **Looks like**: a split view with a draggable divider, or a segmented control that swaps one diagram or table.
- **Job**: makes a difference visible at a glance.
- **When**: two states of the same thing that differ visibly.
- **When not**: numeric differences (use I1 or a table); more than two states.
- **Mechanism**: a direct-manipulation signifier [MORAN-2017]; dragging needs an alternative (2.5.7).
- **Build**: a native `<input type="range">` over a `clip-path: inset()` container (keyboard support and
  `aria-valuetext` for free; tapping the track jumps), or a Radix `ToggleGroup`.
- **Accessibility**: a visible handle with a 3:1 ring (not a deep brand hue on night); a 44px target; a text summary of the
  difference.
- **Cliche risk**: medium; fresher for system diagrams than for images.
- **Examples**: not re-checked.

## I6. Audience tabs (segmented control for parallel content)
- **Looks like**: "For individuals / For developers / For institutions" above one panel whose layout stays the same
  while content changes.
- **Job**: each audience self-selects without three pages.
- **When**: 2 to 5 parallel groups that rarely need cross-comparison.
- **When not**: content readers must compare (use a table); content critical for everyone; sequential steps.
- **Mechanism**: NN/g tabs guidance (two selection indicators, short labels, one row; practitioner); large adjacent
  targets are fast [SOUKOREFF-2004].
- **Build**: Radix `Tabs` (roving tabindex, tablist roles); sync with `?audience=` via `useSearchParams`; server-render
  the default tab.
- **Accessibility**: arrow keys move between tabs; selection shown by more than color (weight plus underline).
- **Cliche risk**: low.
- **Examples**: not re-checked.

## I7. Disclosure accordion (FAQ and technical depth)
- **Looks like**: headed rows with a plus or caret; the whole row toggles; several can be open; "Expand all" when long.
- **Job**: keeps a page short while answering long-tail questions.
- **When**: FAQs, specifications, legal notes, mobile.
- **When not**: content most visitors need; a thin page; continuous reading.
- **Mechanism**: NN/g accordion guidance (practitioner); APG pattern (see P1).
- **Build**: native `<details>` and `<summary>` (per-browser `hidden="until-found"` support unverified) or Radix
  `Accordion type="multiple"`.
- **Accessibility**: `aria-expanded`; heading level around the trigger; no height animation under reduced motion.
- **Cliche risk**: none.
- **Examples**: GOV.UK accordion (not re-checked).

## I8. Instant toggle (binary mode switch)
- **Looks like**: a switch that changes something immediately: "Simple / Technical view", theme.
- **Job**: changes a mode with no commit step.
- **When**: immediate, reversible effects.
- **When not**: changes that need Save (use a checkbox); options that are not opposites (use a segmented control with
  both labels visible).
- **Mechanism**: NN/g toggle guidance (practitioner); a mode must be visible at all times (Dan Saffer,
  Microinteractions); layering for experts [KALYUGA-2003].
- **Build**: Radix `Switch` or `<button role="switch" aria-checked>`; color from the action token, not raw hex.
- **Accessibility**: the label states what on means; state by more than color (thumb position plus icon); 44px target.
- **Cliche risk**: low; a Simple/Technical switch is a distinctive move for a technical product.
- **Examples**: generic.

## I9. Hover reveal with a touch equivalent
- **Looks like**: on desktop a card lifts or reveals a detail line; on touch the same detail is always visible or
  appears on tap.
- **Job**: depth without clutter for people using a pointer.
- **When**: optional garnish.
- **When not**: essential content (touch readers never hover); tooltips hiding key facts.
- **Mechanism**: the resting state must signal pressability [MORAN-2017]; hover-only labels fail on touch
  [HARLEY-2014]; WCAG 1.4.13.
- **Build**: the hover state sits on the element the user perceives as the thing (the card or row itself, not an
  inner child); `group-hover:` and `group-focus-within:` only to reveal child content; pointer-only effects inside
  `@media (hover:hover)`
  (Tailwind v4 scopes `hover:` to hover-capable devices, per its release notes, not re-fetched).
- **Accessibility**: focus shows the same content as hover; Esc dismisses popovers.
- **Cliche risk**: medium-high for tilt and glow-follow cards.
- **Examples**: not re-checked.

## I10. Cursor-driven effects (spotlight, magnetic button, custom cursor)
- **Looks like**: a radial light following the pointer over a dark section; buttons that pull toward the cursor; a
  custom cursor.
- **Job**: a tactile feel on desktop.
- **When**: one restrained decorative moment on a night band.
- **When not**: when it carries meaning; touch devices; a magnetic shift that moves the target as the pointer approaches
  [SOUKOREFF-2004]; hiding the system cursor.
- **Mechanism**: no evidence that these improve comprehension or conversion; taste only (folklore register).
- **Build**: one `pointermove` listener writing `--x` and `--y` in `requestAnimationFrame`; gradient in CSS; gate with
  `(hover:hover) and (pointer:fine)` and `motion-safe:`.
- **Accessibility**: off under reduced motion; never replace the native cursor over text or links.
- **Cliche risk**: HIGH; template defaults; at most once.
- **Examples**: none verified.

## I11. Stateful button micro-interaction (full cycle)
- **Looks like**: rest, hover, pressed, loading ("Connecting..."), success or error with a retry path, back to rest.
- **Job**: confirms every action and prevents double submits.
- **When**: always, for primary actions and forms.
- **When not**: never skipped; no celebratory bursts on routine actions.
- **Mechanism**: trigger, rules, feedback, loops and modes (Saffer, Microinteractions); feedback within 0.1 s and a busy
  state past 1 s [NIELSEN-1993]; strong resting signifier [MORAN-2017].
- **Build**: `useFormStatus` or `useActionState` with a Server Action; `disabled` and `aria-busy` while pending;
  `active:scale-[.98] transition-transform motion-reduce:transition-none`.
- **Accessibility**: status changes announced; meaningful label; visible focus ring.
- **Cliche risk**: low; sloppy state handling is what reads as generated.
- **Examples**: not re-checked.

## I12. Operational-transparency progress
- **Looks like**: for waits over about 1 s, a step list that ticks through what is actually happening ("Validating
  address, Signing, Broadcasting, Confirmed in block N"), not a spinner.
- **Job**: waits feel shorter; trust in a complex backend.
- **When**: payment or signing actions, demo flows, anything with 1 to 30 s latency.
- **When not**: work under 1 s (adding fake delay is manipulative); invented steps.
- **Mechanism**: the labor illusion [BUELL-2011]; percent-done suits waits past about 10 s [NIELSEN-1993]; progress
  design changes perceived duration [HARRISON-2010].
- **Build**: server-sent or polled status rendered as an ordered list with `aria-live="polite"`; each step's state as
  icon plus text.
- **Accessibility**: a way to cancel past 10 s where the operation allows; the current step announced.
- **Cliche risk**: low; highly credible for a ledger.
- **Examples**: none verified.

## I13. Optimistic UI with undo
- **Looks like**: an action applies instantly and a toast offers "Undo" for a few seconds.
- **Job**: removes perceived latency; makes mistakes cheap.
- **When**: reversible, low-stakes actions.
- **When not**: irreversible or value-moving actions such as a transfer: those need explicit confirmation plus I12.
- **Mechanism**: [NIELSEN-1993]; Apple HIG advises against time-boxed UI, so undo is also reachable elsewhere.
- **Build**: React `useOptimistic`, a server action, rollback on error.
- **Accessibility**: toast announced, reachable by keyboard, not gone before it can be reached.
- **Cliche risk**: low.
- **Examples**: generic.

## I14. Contextual onboarding and empty states
- **Looks like**: no tutorial carousel; inline hints at the moment of need; empty panels explain the status ("No
  transfers yet"), teach in one line and offer the next action.
- **Job**: first-time users reach value quickly.
- **When**: app, dashboard, docs, a test console.
- **When not**: the marketing site, which gates nothing.
- **Mechanism**: deck tutorials did not help [NNG-TUTORIALS]; NN/g empty-state guidance (practitioner).
- **Build**: an `<EmptyState title body action>` component; hints as dismissible flags; skeletons, not "No data",
  while loading.
- **Accessibility**: hints are not modal traps, dismiss with Esc, are not time-boxed.
- **Cliche risk**: low; a cute illustration in every empty state is the cliche.
- **Examples**: NN/g examples.

## I15. Configurator ("build your setup")
- **Looks like**: 3 to 5 quick choices, a live preview of the resulting path, a shareable result.
- **Job**: ownership of a recommended path.
- **When**: offerings that really vary by need and a visitor who can finish in under a minute.
- **When not**: complex choices with uncertain preferences [CHERNEV-2015]; a configuration that cannot be finished
  (an unfinished build loses the ownership effect [NORTON-2012]).
- **Mechanism**: [NORTON-2012] (the effect appeared even in people relatively uninterested in DIY); [FRANKE-2010];
  real progress [NUNES-2006]; simple steps and sensible defaults [CHERNEV-2015], [SCHEIBEHENNE-2010].
- **Build**: a URL-state wizard (`?step=&role=`); a Server Component result page with `next/og` images; Radix
  `RadioGroup` cards.
- **Accessibility**: step headings; progress in text ("Step 2 of 4"); Back always available; visible focus.
- **Cliche risk**: low to medium.
- **Examples**: car configurators (not re-checked).

## I16. Progress meter with real completed steps
- **Looks like**: a setup checklist that opens at "1 of 5 done: account created" because that step really is done.
- **Job**: raises completion of multi-step setup.
- **When**: app onboarding, docs quick-starts, verification flows.
- **When not**: a fake head start; the marketing site.
- **Mechanism**: endowed progress raised persistence [NUNES-2006]; the goal-gradient effect is often cited but was not
  verified.
- **Build**: a derived-state component with `<progress>` or `role="progressbar"` and `aria-valuenow`.
- **Accessibility**: state in text as well as the bar.
- **Cliche risk**: low.
- **Examples**: generic.

## I17. Light gamification (streaks, badges, leaderboards)
- **Looks like**: badges for completing a learning path, an optional leaderboard.
- **Job**: motivation in learning or community contexts.
- **When**: a developer education track or community program, with collaboration plus competition and a fictional
  frame [SAILER-2020].
- **When not**: a marketing homepage; anything near value movement; results that must last beyond the novelty window
  [HAMARI-2014], [KOIVISTO-2019].
- **Mechanism**: [SAILER-2020] (cognitive g = 0.49, motivational 0.36, behavioral 0.25 and less stable).
- **Build**: server-held progress; points never imply monetary value without legal review.
- **Accessibility**: no timed pressure; celebrations respect reduced motion.
- **Cliche risk**: high in Web3 ("quests, XP").
- **Examples**: generic.

## I18. Command palette and keyboard layer (docs and app)
- **Looks like**: Cmd+K or Ctrl+K opens search and actions; shortcut hints in tooltips.
- **Job**: expert speed; signals developer-grade craft.
- **When**: docs, dashboards, explorers.
- **When not**: as the only way in on the marketing site.
- **Mechanism**: novices search visually, experts recall [COCKBURN-2007]; option count matters through search
  [LIU-2020].
- **Build**: `cmdk` (not verified) or a Radix Dialog with the combobox pattern.
- **Accessibility**: WAI-ARIA combobox and listbox; an on-screen trigger for touch and mouse.
- **Cliche risk**: medium; now expected on developer tools.
- **Examples**: not re-checked.

---

## Compatibility with other lenses

- **Layout**: I1 or I3 inside a split hero or directly below it, inside the first two screens; I6 with a stable panel
  grid; I7 at the page foot; I4 in a full-bleed band with a static poster. Clashes: I9 inside dense bento grids on
  touch; accordions on a sparse desktop page; more than one heavy tool per viewport.
- **Type**: tabular numerals for I1, I2 and I12; the display face for large outputs; short sentence-case labels. Clashes:
  all-caps tab labels; marketing language on controls.
- **Color**: one color per state; white or light-accent rings on night. Clashes: a deep brand hue as state or focus
  on night; mid-saturation accent body text on white; state by color alone.
- **Graphics**: I4 and I5 replace decorative 3D with diagrams that work; I12 step icons. Clashes: I10 over a busy
  illustrated hero; looping particle networks next to a real simulation.
- **Presentation**: I3 as a chapter opener; I2 in long-form explainers; I8 as a reader-level switch. Clashes: pinned
  narratives with embedded drag controls (gestures compete); tutorial carousels.
- **Internal**: I11 under every control; I12 after anything over 1 s; I15 feeds I16. Clashes: a toggle where Save is
  needed; I13 on value movement; I17 next to money.
- **Motion**: transitions that track the pointer; 100 to 300ms is a common convention with no primary source; every
  option needs a reduced-motion fade instead of movement. Clashes: I10 plus parallax plus scroll reveals at once.

**Gaps**: the Doherty "400 ms" threshold is unsupported (use the 0.1, 1 and 10 s limits); Parhi is unverified; the
widely quoted Archie Tse tooltip line is not quoted anywhere here; per-browser `hidden="until-found"`, Tailwind v4
hover scoping and `cmdk` were not checked.
