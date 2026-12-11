# Motion lens

The motion dimension of the combination engine (M0 to M9) and how each option maps to the effect matrix of the
motion-director (E1 to E38). This lens is a bridge, not a second motion skill: it gives the engine one id per motion
budget so a candidate string can name it, and it leaves every timing, easing, choreography and storyboard decision to
the seat that writes the spec, with the motion-director as its reference (`.claude/skills/motion-director/SKILL.md`
and its `references/effect-matrix.md`, where installed: pack:motion). The motion-director is a reference skill that design-director, uiux-designer
and design-critic consult; its MO checks stay advisory until a project adopts them into its rubric. No step here
dispatches it: on MKT the design-director writes the motion slot of its spec; on APP, DLG, ADM and CAP the
uiux-designer writes the motion rows of the UX contract. Effect ids, verdicts and profiles below follow that matrix;
where the two files disagree, the effect matrix wins and this file is corrected.

## Precedence

| Question | Source that wins |
|---|---|
| Motion on every surface | `.claude/rules/hig-design-principles.md` sections 3 and 10 (Rule): motion explains a change and is never decoration; 150 to 300 ms for most transitions, easing and per-component durations from the design system's motion tokens; nothing essential waits on an animation; reduced motion is a hard switch |
| Motion on APP, DLG, ADM and CAP | The design canon's motion rules (`[CUSTOMIZE: path to your design-system canon]`; for example: honor reduced motion, under 400 ms for chrome, under 600 ms for a state reveal, no parallax). On a product screen the motion rows come from the uiux-designer's UX contract (design-director SKILL.md, "Precedence"), bounded by hig sections 3 and 10 and the canon; the uiux-designer may use the motion-director's product-mode table as a reference |
| Motion a marketing-site rule mandates (for example animated hero orbs or a headline entrance) | `[CUSTOMIZE: path to your marketing-site rules]`: RULE-BOUND where research disagrees (`combination-engine.md` section 0); how it meets WCAG 2.2.2 is recorded in the owner-decision list |
| Pins, scrubs, storyboards, cinematic effects (MKT only) | The design-director's spec, using the motion-director as its reference, inside the rows above |
| Story motion longer than 300 ms on MKT | Allowed only when listed in the storyboard with its job; whether the project allows it at all is an owner decision |

## Labels

- A study key in square brackets is an entry in `science-and-psychology.md`. An S number is an entry in the
  motion-director's `.claude/skills/motion-director/references/science.md`, cited only where its SKILL.md cites it.
- **Convention** means common practice with no experiment behind it; most durations and easings are convention.
- **Proposal** means a value the motion-director proposes and the project has not adopted.

## Motion tokens (proposal)

The motion-director proposes one curve family for every page, "settled, weighted, honest": nothing overshoots on an
element that carries a value. Token names are examples; use the project's own prefix
(`[CUSTOMIZE: token prefix]`).

| Token | Curve | Use |
|---|---|---|
| `--ease-arrive` | `cubic-bezier(0.2, 0, 0, 1)` | Entrances, reveals, the closing rest |
| `--ease-move` | `cubic-bezier(0.45, 0, 0.55, 1)` | Anything the eye must track (close to the tested symmetric curve, S12) |
| `--ease-leave` | `cubic-bezier(0.23, 1, 0.32, 1)` | Exits, shorter than the entrance (ease-out, `.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9) |
| spring, bounce 0 | platform spring | Pointer and gesture motion (S24); never a bounce on a value |

Durations (convention unless an S number is given): press about 100 ms (S22); enter and exit of a sheet, dialog or
step 150 to 300 ms (hig section 10), the exit slightly shorter (convention, S23); reveal on scroll 200 to 400 ms with
24 to 40 px of travel (S33 tested 100 to 400 ms); a move the eye must track about 1 s, MKT only and listed in the
storyboard; an ambient loop cycle of 12 to 40 s, with a pause control. Build: CSS custom properties in the global
stylesheet, the same values through the animation library's custom-ease registration, registered once in one shared
module (`[CUSTOMIZE: path]`). Until the project adopts them, specs may use them labeled proposal.

## The options

Each option is a motion budget. The candidate string names one M id per section. The one exception is a section where
written rules mandate two budgets (for example a hero pattern that requires a headline entrance, M2, and animated
orbs, M5), so its slot reads `M2+M5`, joined with a plus sign as treatments in the K slot are. A pair is never a way to
add motion a rule does not require. The seat writing the spec then picks the effect inside each budget and writes the
storyboard, with the motion-director as its reference. The E list is every effect of the matrix that belongs to that
budget.

| Id | Motion budget | Effects (verdict in the effect matrix) | Profiles | Evidence and limits |
|---|---|---|---|---|
| M0 | Stillness: nothing moves beyond native behavior | E1 complete first frame (use), E38 designed stillness and the ending (use) | all | Always safe; the default for R4 to R6, money moments and endings (S37, S38: peak and end, equivocal in interfaces) |
| M1 | State feedback and live values | E28 press feedback and springs (use; the magnetic variant avoid), E15 live figure and change pulse (use) | all; E15 MKT and APP | Feedback within 0.1 s [NIELSEN-1993], S21; press scale about 0.97 (S22); E15 only for a figure the product actually updates |
| M2 | One short entrance, content present without it | E1 as the floor, then one of E2 masked line reveal (use once), E3 single onset spotlight (use), E4 composited reveal once (use) | E3 all; E2, E4 MKT | Removing re-reading hurts comprehension [RAYNER-2016]; reveals animate once (S33); the LCP element is never animated from opacity 0 |
| M3 | Reader-paced steps | E5 staged scene handover (use), E9 sticky graphic with text steps (use), E14 progress rail (use), E16 path draw and cause chain (use), E26 sticky stacking cards (use once), E37 hands-on tool (use) | MKT; E16 also APP | Segmenting helped in 7 of 7 tests [MAYER-2023]; signaling used sparingly (S18) |
| M4 | Scroll-linked pinned scene | E8 pinned scrub runway (use once; high cost) | MKT | Only under the A8 conditions [PAUL-2023]; one per page; never above the fold; no pins on phones |
| M5 | Ambient field | E19 ambient field (use once, pause control MO8), E32 grain overlay (use; static); decorative gradient orbs | MKT | Traveling motion beside copy distracts most (S3); movement is an ad cue [PERNICE-2018]; WCAG 2.2.2 past 5 s |
| M6 | Marquee or auto-advance | E23 velocity marquee and skew (avoid), E25 horizontal pinned gallery (avoid) | MKT | A rotating offer was visible 20% of the time and missed [NIELSEN-2013]; default is not to use M6 |
| M7 | Operational progress during real waits | No marketing effect; the busy row the uiux-designer writes into the contract (the motion-director's product mode is the reference) (shown after 150 to 300 ms, kept 300 to 500 ms, inside the control) with I12 | APP, DLG, ADM, CAP | Labor illusion [BUELL-2011] (per the abstract, perceived effort produces reciprocity, which mediates the link to value; the wait-length boundary is unread); perceived duration [HARRISON-2010] |
| M8 | Continuity: the same thing in a new state | E6 tracked morph (use), E7 route morph (use, where the framework supports view transitions), E11 portal mask or clip wipe (use once), E13 persistent motif (use once), E17 shape morph (use once). Also, with no E id, **chrome enter and exit**: a dialog, sheet or popover arriving and leaving, 150 to 300 ms (hig section 10, Rule) with ease-out in and out (`08` section 9, the easing hig section 10 hands to); the exit slightly shorter (convention, S23); dialogs stay centered and start at about 0.95 scale plus opacity, never from `scale(0)`, and popovers grow from their trigger (`.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9); a sheet enters from the edge it is pinned to and leaves the same way (Judgement, unless the UX contract sets it) | chrome enter and exit all; E6, E7 all; others MKT | Motion explains where something came from or went (hig section 10, Rule); chrome under 400 ms (a common canon limit); object constancy and staging (S13); change blindness (S7) |
| M9 | The page's one signature beat | E10 frame takeover (use once), E12 theme flip on chapter entry (use), E20 bounded depth parallax (use once), E21 kinetic typography on scroll (use once), E24 scroll velocity as data (use once), E36 interactive illustration (use once) | MKT | Novelty spent once inside a typical frame (S28); at most one signature beat per page, or "restraint: no signature beat" with the reason |

**Avoid by default** (no M slot; usable only with a reason declared in design-spec section 10, as the effect matrix
says): E18 particle morph, E22 moving type behind a framed subject, E27 hover-revealed media, E29 cursor follower,
E30 text scramble, E31 preloader overture, E33 dither or ASCII shader, E34 liquid glass, E35 bento that assembles.

Every effect E1 to E38 appears exactly once above.

## Profile filter

- **MKT**: the engine chooses one M per section (a rule-mandated pair such as `M2+M5` only where written rules
  require both). The page carries at most one M4 and at most one M9.
- **APP, DLG, ADM, CAP**: M is not chosen by the director. It is read from the UX contract, whose motion rows the
  uiux-designer writes (design-director SKILL.md, "Precedence"); it may take the motion-director's product-mode table
  as a reference, cited as a proposal until the project adopts its values. Each effect follows its Profiles column
  above: M0, M1 (E15 on APP only), M7 and M8 (E6; E7 where supported; the chrome enter and exit of a dialog, sheet or
  popover) on every product profile; from M2 only E3, the single onset spotlight; from M3 only E16, on APP. Every
  other M2 to M6 and M9 effect is MKT only, which is a CLASH [Np] (the motion-director profile, a proposal). Where the
  canon has its own motion rules (for example honor reduced motion, under 400 ms for chrome and under 600 ms for a
  state reveal, no parallax), they are Rule, so E20 is then CLASH [R] in product.

## Reconciled with the motion-director

- **Count-ups.** The motion-director avoids count-ups on static numbers (E15 is for live figures). This set follows
  it: T17, A11 and the engine let a number count only when the product updates it; a static figure renders at its
  final value.
- **Night heroes.** A light hero is the default (`color.md` K2); a night band is for accent sections.
- **Ambient motion.** E19 needs a pause control; decorative orbs a rule mandates meet WCAG 2.2.2 by settling within
  5 s or by a pause control, as the owner-decision list records.
- **Pins per page.** One pin per page in both skills; two pins with a plain-scrolling screen between them is an owner
  option, never a default.

## Matrix rows for motion

These are the general motion rows. `combination-engine.md` section 2.3 applies them and adds archetype, job and
reader-moment rows; where both files state a degree for the same pair, it is the same degree.

| Pair | Degree | Reason |
|---|---|---|
| M4 with any archetype other than A8 | CLASH [E] | pinning without a sequence is scrolljacking [PAUL-2023] |
| M4 in the first viewport | CLASH [E] | nothing pinned above the fold (motion-director pacing budget); the first frame is complete (E1) |
| M9 in the first viewport | CAREFUL [E] | E10 and E20 list arrival as their moment; allowed only if the first frame is complete without the motion (E1) and the beat is the page's only M9 |
| A second M4 or a second M9 on a page | CLASH [Np] | one pin and one signature beat per page |
| M5 beside reading text | CAREFUL [E] | traveling motion beside copy distracts most (S3); keep the field behind and away from body copy |
| M5 orbs behind a hero headline | CAREFUL [E] | movement is an ad cue [PERNICE-2018]; RULE-BOUND where a written hero pattern mandates them, with the research as the case for change; they settle within 5 s |
| M5 or M6 over 5 s with no pause control | CLASH [Ne] | WCAG 2.2.2 |
| M2 on the LCP element from opacity 0, in new work | CLASH [Np] | delays the largest paint (motion-director performance gate); RULE-BOUND where a written hero pattern mandates an entrance on the headline, with the paint cost as the case for change |
| M1 count-up on a static figure | CLASH [Ne] | the number is not changing; motion would suggest activity the system does not have (S44) |
| M1 count-up on a live figure (E15) | CAREFUL [Ne] | only for a figure the product updates; the final value is in the DOM [RAYNER-2016] |
| Any M on a value-movement screen beyond M0, M1, M7 and the M8 chrome enter and exit of the dialog or sheet itself | CLASH [Ne] | the money moment is still: no pulses or playful physics on the content (E38). The container's own arrival and departure follow hig section 10 and are not part of that stillness; a morph of the amount or the recipient (E6) stays barred |
| Any M other than M0 without a reduced-motion fallback | CLASH [R] | hig section 3; rubric C17 (Rule) |

## Build notes (example stack: Next.js 16, Tailwind v4)

- CSS first: `transition-[transform,opacity]` with `motion-safe:` variants and a `motion-reduce:` state that shows
  the final content; animate `transform` and `opacity` only.
- Scroll-linked reveals: CSS `animation-timeline: view()` inside `@supports`, with the static state as the default;
  a scroll-trigger library only where a sequence needs it, per `.claude/skills/motion-director/references/stack.md`.
- Route morphs (E7) only where the framework supports view transitions; otherwise a crossfade of 150 to 200 ms or
  none.
- A timeline used by one screen lives in that screen's own file; it moves to a shared module only on a real third
  use. A state such as press or hover sits on the element the user perceives, never on an inner child. Every element
  added for motion names its reason (motion-director MO13).

## Gaps

- No study backs a specific easing curve for comprehension beyond the symmetric curve the motion-director cites
  (S12).
- Whether MKT story motion may run past 300 ms, and whether the motion-director's values become the project's motion
  canon, are owner decisions for each project.
