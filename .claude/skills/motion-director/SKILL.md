---
name: motion-director
description: The motion, scroll and cinematic layer for design work. Decides what moves, why, when and how; on a marketing page it explores motion concepts and specifies the chosen one as a storyboard the builder implements and the critic measures; on a product screen it gives a short per-state motion table. Use to choose, choreograph, specify or review motion; to plan scroll storytelling or a pinned scene; to set micro-interactions (press, hover, focus, springs) and state durations; to judge a cinematic effect (WebGL, particles, shader fields, View Transitions); when the design-director needs the motion slot of a spec; or when the design-critic reviews motion in a build. Not for tokens and colors (the design-system canon), static composition (design-director), behavior, states and accessibility contracts (uiux-designer), or writing the code (frontend-impl).
argument-hint: "[design | product | review] <page or screen> [profile MKT|APP|DLG|ADM|CAP]"
---

# Motion director

Motion is a cost the reader pays in attention, time and sometimes comfort. It earns its place only by doing a job the
static frame cannot. This file is the method; detail lives in the references.

## Status: a reference skill, advisory until adopted

This is a reference skill that the existing design seats consult, with no seat of its own: the design-director for
the MKT motion slot of its spec, the uiux-designer for the Motion rows of a UX contract, and the design-critic for the
MO checks. Until a project adopts the MO checks into its critique rubric, they count toward no critique verdict:
where this skill or its references say a row FAILS or a page gets REVISE, that is the verdict the rows give after
adoption (or in a trial critique), and a critic that runs them reports them as **advisory findings** beside the
rubric. A seat that takes a value from this skill labels it proposal.

To adopt: add the MO rows of `references/review-checks.md` to
`.claude/skills/design-director/references/critique-rubric.md` as a section of their own (for example "4b"), add one
line to `.claude/agents/design-critic.md` that loads them when motion is in scope, and record the decision in the
owner-decision list (`[CUSTOMIZE: path to your owner-decision list]`).

| Reference | Holds |
|---|---|
| `references/science.md` | The evidence (S1 to S47): citation, finding, limits, rule; the folklore list |
| `references/effect-matrix.md` | Every effect (E1 to E38) with profiles, moment, job, recipe, DOM added, cost, cliché risk, fallbacks |
| `references/stack.md` | The layered marketing stack (CSS first, GSAP for sequencing), the product apps' one-engine rule, gotchas, sizes, licenses, what never to combine |
| `references/safety-performance.md` | WCAG, vestibular triggers, the reduced-motion contract, tiers, the numeric budget, the test procedure |
| `references/review-checks.md` | The MO checks the critic runs, fitted to the critique rubric, the easing test, the capture procedure and a worked scoring |
| `references/inspiration-library.md` | Sites studied: principle to borrow, do-not-copy, cliché markers; technique and links only, no thresholds |
| `references/storyboard-template.md` | The scene and beat tables with a worked example |
| `scripts/scene-offsets.mjs` | Prints JSON with the absolute top (`scrollY`) of every `data-scene` element, so the critic can turn beat expressions into MO4 `--scroll-to` numbers (`review-checks.md` section 2). Run it from any folder whose `node_modules` holds Playwright, one run type per call (`--motion`, then `--device` or `--width` and `--height`; default reduce at 1280 by 900). Exit 0 with scenes, 3 with none (MO4 UNMEASURED), 1 on an error; with no URL it prints usage and exits 1; `--help` exits 0; `--self-test` checks its own argument parsing and, when Playwright resolves, measures a fixture page. It mirrors the `measure-page.mjs` defaults (viewport, the device's own engine, load event, fonts, 1,000 ms settle) but takes none of its `--browser`, `--touch`, `--storage-state`, `--wait-for` or `--hide` options; an iPhone device runs on WebKit, which must be installed (`npx playwright install webkit`) |

## Who consults this skill

| Seat | When | Gets |
|---|---|---|
| design-director | A marketing spec needs motion (`.claude/skills/design-director/references/design-spec.md` sections 7 and 9) | Design mode output for the spec's motion slot |
| uiux-designer | A UX contract needs state durations | Product-screen mode: the per-state motion table, written into the contract's Motion section |
| design-critic | Visual QA of a build with motion | `references/review-checks.md`, run with `measure-page.mjs` captures; advisory findings until adopted (Status) |

The critic never designs: it runs the MO checks and reports. A failed check goes back to the seat that wrote the spec.

## Precedence

| Question | Source that wins |
|---|---|
| Tokens, colors, type | The project's design-system canon (`[CUSTOMIZE: path to your design-system canon]`; template: `.claude/skills/frontend-design-system/templates/design-system.md` and `references/06-design-tokens.md`) |
| Behavior and motion on every surface, marketing pages included | `.claude/rules/hig-design-principles.md` sections 3 and 10 and its WCAG 2.2 AA floor, as **Rule**: motion explains a change and is never decoration; 150 to 300 ms for most transitions; nothing essential waits on an animation; no animation blocks input; reduced motion is a hard switch (shader and texture effects freeze to a static frame). hig section 10 sets no easing of its own: it hands easing to `.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9, which says ease-out to enter and to exit, so that is the Rule, and MO10(a) tests it |
| Product-screen ceilings (APP, DLG, ADM, CAP) | The canon, where it sets them. This skill proposes: under 400 ms for chrome, under 600 ms for a state reveal, no parallax. Until the canon adopts them they are Judgement |
| Springs, press scale, busy indicators, animation by frequency on product screens | `.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9, which is also the easing source the row above follows |
| Where motion code and motion DOM live | "Composition" below, or the project's own written composition rule where it has one (`[CUSTOMIZE: path]`) |
| Pins, scrubs, storyboards, cinematic effects | This skill, **MKT only**, inside the Rule rows above |
| Which engine builds motion in which app | `references/stack.md` section 7: one JS animation engine per app, recorded per app |
| Facts and figures shown in motion | `.claude/rules/faithful-presentation.md` and the project's source of truth (`[CUSTOMIZE: path]`) |
| Words | The project's writing rules (`[CUSTOMIZE: path to your writing or terminology rule]`) |

**Research against a written rule.** When research here conflicts with a written project rule, the rule stands, the
research is the case for change, and the conflict goes to the owner-decision list. Only a Judgement MO check defers
to the project rule until the owner rules. A Rule MO check (WCAG Level A and AA, hig, the canon, an adopted project
rule) is never deferred: it is scored in full, and the owner-decision entry is named as the fix path
(`review-checks.md` section 1). This skill's own steps never outrank a Rule row.

## Motion character (proposal)

Name the character in three words and keep one curve family for every page (`[CUSTOMIZE: your character and your
design system's motion tokens]`). The default this skill proposes is **settled, weighted, honest**: things arrive and
come to rest; nothing overshoots on an element that carries a value (a figure, a balance, an amount); the hero object
moves least.

| Name | Curve | Use | Why |
|---|---|---|---|
| `arrive` | `cubic-bezier(0.2, 0, 0, 1)` | Entrances, reveals, the closing rest (longer duration) | A house choice for a strongly decelerating entrance. The direction (entrances decelerate, no overshoot) is S23 convention; the numbers are not from S23, whose deceleration curve is `cubic-bezier(0, 0, 0.2, 1)` |
| `move` | `cubic-bezier(0.45, 0, 0.55, 1)` | Anything the eye must track | Close to the tested symmetric quadratic, GSAP `power1.inOut` (S12) |
| `leave` | `cubic-bezier(0.23, 1, 0.32, 1)` | Exits, at a shorter duration than the matching entrance | Exits ease out too: the strong ease-out curve of `08-interaction-and-states.md` section 9, which says ease-out to enter and to exit and avoids plain ease-in for UI. Material 1's accelerating exit (S23) is a convention this canon does not adopt |
| spring | bounce 0 | Pointer and gesture motion | Apple's default (S24); a bounce of 0.1 to 0.3 only where `08-interaction-and-states.md` section 9 allows, never on a value |

Build: CSS custom properties (`--ease-arrive`, `--ease-move`, `--ease-leave`) in the global stylesheet, and the same
values through GSAP `CustomEase` registered once in the registration module (`stack.md` section 1). Where an app
already has a tested curve family of its own, its tokens win (product mode, "Stack per app"), and joining the two
families is an owner decision.

## Product-screen mode (APP, DLG, ADM, CAP)

`/motion-director product <screen>`. No storyboard, no concepts, no peak. Return one table. The uiux-designer writes it
into the **Motion** section of the UX contract, beside its states matrix: the round contract
(`.claude/skills/deliver/templates/round-contract.md`, which carries that section) for a build round, or for a single
component a Motion subsection added under the interaction and accessibility block of
`.claude/skills/frontend-design-system/templates/component-spec.md`. MO1 and MO10 read it there.

**Expected outcomes, never verdicts.** The design-critic is the only seat that gives a check verdict. Where a value
below names how an MO check treats a row, the uiux-designer records it in the contract as the expected outcome,
labeled advisory and expected, in the form "expected MO10(c): FAIL (advisory), fix path <owner-decision entry>"; the
critic then scores the build and its verdict stands, whatever the row expected.

| State or change | Job | What moves | Property | Duration | Easing (token) | Reduced motion |
|---|---|---|---|---|---|---|

**Stack per app** (`stack.md` section 7). Build with the app's own engine and tokens. The GSAP recipes in
`effect-matrix.md` are marketing-site only; every effect open to a product profile carries a **Product build** line.

Values (Rule or house reference unless marked):
- **Press:** scale about 0.97 (`08` section 9), starting on pointer down, within 100 ms (S21), and running about 100
  to 150 ms (S22 puts a toggle at about 100 ms; hig's band starts at 150 ms). Use the app's press token, never a
  literal. The release runs on the same transition (one `transition-transform` serves both ways). Toggle: about 100
  to 150 ms.
- **A locked primitive's press** (a component the project reviewed and locked, which declares its own press and hover
  timing on purpose) is recorded as built and named in the row; it passes MO10(b) when its press lands within 100 ms
  of pointer down. Its timing is never copied to other controls and never edited outside a change to that primitive.
  A hover bloom on it that runs past the chrome ceiling is a hover color state, outside MO10(a), and it explains a
  change (focus: this control is live), so MO1 passes it; but MO10(c) fails it, and the row writes "expected
  MO10(c): FAIL (advisory), fix path <owner-decision entry>". Add no new motion to it.
- **Enter and exit** of a sheet, dialog, popover or step: 150 to 300 ms for most (hig section 10), ease-out in
  and out (`08` section 9; the app's enter and exit tokens, on the marketing site `arrive` and `leave`), the exit
  slightly shorter (S23 convention). A shorter exit, such as a 100 ms popover exit, is allowed. Popovers grow from
  their trigger; dialogs stay centered; never from `scale(0)`, start at about 0.95 plus opacity (`08` section 9).
- **Radix entrances on `tw-animate-css`:** its `animate-in` and `animate-out` run on `ease` when no ease class is set
  (`var(--tw-ease,ease)` in 1.4.0). `ease` is front-loaded, so it passes MO10(a) in both directions, but it is not
  the project's token, so set the curve on purpose. Build: on `data-[state=open]`, `ease-[var(--ease-enter)]`; on `data-[state=closed]`, `ease-[var(--ease-exit)]` (Tailwind 4
  `ease-*` sets `--tw-ease`, which tw-animate reads); durations from the tokens (for example
  `data-[state=closed]:duration-[var(--exit-dur)]`). An app with no tokens uses the same classes with the curves as
  literals.
- **Entry transitions:** CSS `@starting-style` first (`08` section 9). framer-motion writes `initial` values into
  the server HTML as inline styles, so `initial={{ opacity: 0 }}` on a route's first load hides the screen until
  hydration (a measured case in a route template); keep primary content visible (`initial={false}`) or use CSS.
- **Ceilings (proposal until the canon adopts them):** chrome under 400 ms; a state reveal under 600 ms (a value-change
  flash of 600 ms is the named case); no parallax. MO10 checks these lines with the press and easing lines above.
- **Springs:** bounce 0 by default (S24); 0.1 to 0.3 only if a bounce is wanted (`08` section 9); never on a value.
- **Busy:** the project's busy indicator inside the control, shown after 150 to 300 ms, kept 300 to 500 ms (`08`
  section 9). Write the busy row as: job "reward" (it heard me, working); "indicator inside the control until the
  result; ends within 5 s, or past 5 s essential while the flow waits on the action (WCAG Understanding 2.2.2 note 4,
  which counts it essential only "if interaction cannot occur during that phase for all users" (W3C wording); in a
  dialog, Cancel and close usually stay operable, so the reading is the owner's to confirm)"; reduced motion "still
  indicator, label unchanged". Record "expected MO8: PASS (advisory)" on that row: an indicator that ends within 5 s
  is expected to pass in any case.
- **Idle texture at rest:** a decorative texture that drifts with no control on buttons or cards (an animated
  gradient, a water or shimmer layer) fails MO8 (HIGH) and MO1. A table that inherits one writes "idle drift;
  expected MO8 and MO1: FAIL (advisory), fix path <owner-decision entry>" in its rest row, and adds no new idle loop.
- **Still per surface:** an ancestor attribute that stops the drift (for example `data-still`, honored by one CSS
  rule; `stack.md` section 7) is the per-surface way to pass MO8 and MO1 on a dialog's buttons with no edit to the
  primitive. Write that rest row as "still at rest (`data-still` on the dialog content); expected MO8 and MO1: PASS
  (advisory)"; the critic gives the verdict, reading it from F (the attribute in source and the rule). It stills only
  what the rule selects; hover, press and busy still move. Using it unconditionally is a brand trade-off the owner
  decides.
- **Frequency:** actions repeated many times a day get little or no animation (`08` section 9).
- **Hover** effects only under `(hover: hover) and (pointer: fine)`. Animate `transform` and `opacity` only.
- **Reduced motion:** a hard switch; each row says what the user sees instead (hig section 3).
- **Every row names its job** (step a) in the Job column, and the element that moves, which is the element the user
  perceives (Composition, below). The job must explain a change (hig section 10), so a rare success moment (the
  "authored delight" of `08` section 9) is written as reward, the result it confirms; delight and brand are not jobs
  of their own on a product screen.

## Design mode (MKT): the method

Run the steps in order; each writes into the storyboard (`references/storyboard-template.md`).

### Step a: name the motion job first

If no job fits, it does not move.

| Job | Question it answers | Typical effects | Evidence |
|---|---|---|---|
| Orient | Where am I, how far along? | E1, E5, E7, E10, E12, E13, E14 | Progress bar and establishing shot as narrative tactics (S29); goal gradient (S41, *inference*) |
| Connect | Is this the same thing in a new state? | E6, E7, E11, E13, E17 | Object constancy and staging (S13); change blindness (S7) |
| Focus | Where do I look? | E2, E3, E15, E21, E38 | Onset captured attention in a letter-search lab task (S1), but not when the motion that followed was smooth (S2). At web frame rates, rely on a new object or event appearing (*inference*); signaling used sparingly (S18) |
| Reveal | What is next? | E4 | Animate once; NN/g recommends testing 100 to 400 ms (S33) |
| Explain | How does it work? | E5, E8, E9, E15, E16, E24, E26, E36, E37 | Congruence and apprehension (S16); representational animation helps (S17); segmenting (S18) |
| Reward | Did it work, am I done? | E14, E28, E37, E38 | Feedback within 0.1 s (S21); peak and end (S37, S38) |
| Delight | Does it feel alive? | E19, E20, E28, E36 | Coolness and fun, not usability (S35); convention otherwise |
| Brand | Could only this brand say this? | E10, E19, E21, E24, E32 | Convention; novelty spent once inside a typical frame (S28) |

Each row lists every effect whose Main job in the `effect-matrix.md` summary includes that job and whose verdict is
not avoid, so filtering the matrix by job gives the same answer.

- **One job per motion.** A motion doing two jobs usually does neither.
- **Delight and brand are spent, not sprinkled.** At most one signature beat per page (S28; convention).
- **Delight and brand alone fail MO1.** hig section 10 (Rule) says motion explains a change and is never decoration,
  and no MO check defers a Rule row. So give the signature beat a job that explains a change (connect, explain,
  orient, reward), as the worked example's morph does, or leave it out of the build. A project owner may adopt a
  written exception for brand motion; until then the storyboard marks such a beat "blocked: no explaining job".
- **Never fake a job.** No motion that suggests scarcity, urgency, activity or a cause the system does not have (S13,
  S44).

### Step b: choose effects by job and reader moment

Filter `effect-matrix.md` by profile (MKT), then job, then moment. The ten moments: arrival, the question, the
mechanism, the proof, the peak, hands-on, the money moment, the ending, idle, between pages.

| Moment | Safe baseline | Avoid |
|---|---|---|
| Arrival | E1 complete first frame; at most one secondary entrance, and only one with an explaining job (an accent line that leads the eye to the primary action: orient), or none. A glow or the ambient field fading up is brand only and fails MO1 | Preloaders (E31), assembling bentos (E35), blank frames (S26, S27 rate static frames; applying them to load states is *inference*) |
| The question | E3 single spotlight | Two cues competing (S9, S18) |
| The mechanism | E9 sticky graphic with steps; E8 only if one structure needs a scrub | Long pins, moving text the reader must read (S32) |
| The proof | E15 live figure, then rest | Count-ups on static numbers; comparison by animation (S15) |
| The peak | One transformation (E17 or E21; E18 only with a declared reason, as the matrix marks it avoid) | A second peak |
| Hands-on | E37, E36 | Gating the tool |
| The money moment | E38 stillness, color states 150 to 250 ms, press as E28 | Pulses, playful physics, a muted alternative (S44) |
| The ending | E38: motifs come to rest, loops off | Exit modals, celebration for nothing done |
| Idle | Nothing moves; an ambient field (E19) only with a pause control (MO8), away from reading text | Loops beside copy (S3: traveling motion distracts most) |
| Between pages | Crossfade; E7 with React 19.3 or later (`stack.md` section 2, layer 3) | Long wipes on every click |

#### When a project rule prescribes the motion

A written project rule sometimes prescribes motion the research disputes: a hero heading wrapped in a reveal component
that starts at opacity 0 and runs 700 ms, or decorative hero shapes that pulse in a loop. The written rule stands
until the owner rules, so the storyboard records the motion **as built**, and never invents a job for it:
- One beat per prescribed motion, with "conflict: <owner-decision entry>" in its row and Job "none, conflict:
  <entry>" where it explains no change.
- A hero entrance from opacity 0 writes "LCP element: <element>, conflict: <entry>" in the budget block (gate 5) and,
  over 300 ms, goes on the header's "Longer than 300 ms" line with "fix path: <entry>".
- A loop with no control writes "Pause controls: <element> loops with no control, conflict: <entry>" (gate 4). The
  loop goes on that line, not on the "Longer than 300 ms" line, which lists transitions.
- The header lists the entry under "Owner decisions open", and spec section 10 proposes the fix (for example: the
  hero heading visible in server HTML with the reveal kept below the fold; the shapes static, or a pulse that stops
  within 5 s).

Recording the conflict lets the storyboard leave DRAFT; it never claims the motion passes. The critic still scores the
build in full: MO2 (Judgement) defers only to a rule that prescribes that exact motion, while MO1, MO8 and MO10 (Rule)
are never deferred, so a prescribed loop with no control FAILS MO8 at HIGH and the page gets REVISE, with the
owner-decision entry as the fix path. Motion that no written rule prescribes (a note to keep the existing animation
patterns names no motion) is scored in full with no deferral (`review-checks.md` section 5 scores such a hero).

The safe baseline is a floor, not a design. Each page names **its one signature beat** that is not a baseline, or
writes "restraint: no signature beat" with the reason (Vercel, `inspiration-library.md`). Check every pick against its
cliché risk and the `inspiration-library.md` do-not-copy notes.

### Step c: explore motion concepts

In proportion to the task, as design-director does for composition:

| Task | Exploration |
|---|---|
| New marketing page or major redesign | At least two materially different motion concepts |
| A new section | At least two signature-beat options |
| A refinement (a duration, one effect) | One line on why one option is enough |

Each concept names its hero object, signature beat, peak, ending, high-cost effect (if any) and phone version in
three to five lines. Two concepts with the same signature effect are one. Choose for the content; record why the
other lost in spec section 10.

### Step d: choreograph

- **One hero object** carries the story across scenes (the logo mark, a horizon line); everything else supports it
  (S9, S10).
- **Scene hand-overs.** Each scene answers one reader question. The outgoing object stays or transforms (E5, E6, E11),
  never a hard cut where the change matters (S7). At most two stages per hand-over (S13).
- **One peak, one ending.** The single surprising transformation sits where the story turns (S6, S37). The ending is a
  resolved still frame with the one action (E38). Peak-end is equivocal in interfaces (S38): promise no metric.
- **Pacing budget** [convention, `safety-performance.md` section 6]: at most 1 pin per page, at most 2 VH long (two
  pins with a plain-scrolling screen between them is an option the owner may adopt, not the default); at most one
  high-cost effect; nothing pinned above the fold; mixed with normal scrolling (S32); reveals once.
- **Reading and motion never overlap.** Text the reader must read is still while they read it (S32, S34). In a scrub,
  end the motion early enough to leave a still rest frame for reading the beat's text; about 60% of the range is a
  starting value [convention], tuned by test (Apple ends a clip about that early, an observation, not the source).

### Step e: specify

Fill the storyboard: one scene table, one beat table (`storyboard-template.md`). House values for MKT:

| Kind | Duration | Easing | Source |
|---|---|---|---|
| Press, toggle, hover | as product-screen mode | `arrive` | S22; `08` section 9 |
| Reveal on scroll (E3, E4) | 200 to 300 ms, travel 24 to 40 px | `arrive` | Inside the 100 to 400 ms range S33 recommends testing (it cites prior research that fades over 500 ms feel too slow) and hig's 150 to 300 ms; travel is convention |
| A move the eye must track | about 1 s | `move` (`power1.inOut`, tested); `power2.inOut` is a steeper symmetric curve, *inference* | S12, S14, S20; over 300 ms, so listed |
| Staged scene hand-over | about 1.2 s total, two stages | `move` moves, `arrive` arrivals | S13; total is convention; listed |
| Scrubbed timeline | scroll-linked, scrub 0.3 to 0.6 | `ease: 'none'` on the timeline | GSAP docs; Horeca, one build, an observation (`stack.md`); 0.6 keeps the catch-up inside the critic's capture timing |
| Route morph | crossfade 150 to 200 ms before React 19.3; exit 150, enter 210, morph 400 ms with it | `arrive` on the enter and the morph, `leave` on the exit | Next.js guide (`stack.md`) |
| Ambient loop | cycles of 12 to 40 s, with a pause control | sine or linear | Convention; S3 slow linear motion distracted least |

- **Every time-based transition over 300 ms** is listed in the storyboard header with its job. hig section 10 says
  150 to 300 ms for most transitions; this skill reads MKT story motion over 300 ms as the "not most" case only when
  it is listed with a job, and the owner confirms that reading in the owner-decision list. MO10 fails an unlisted one.
- **Ranges as scroll positions.** Each scene root carries `data-scene="<id>"`. Beats are written in VH from the scene
  top and as pixels at **1280 by 900** (the `measure-page.mjs` default). frontend-impl builds the `data-scene` anchors;
  the critic turns each beat into an absolute `scrollY` per run type at review with `scripts/scene-offsets.mjs`
  (`review-checks.md` section 2). Time-based beat tweens finish within about 600 ms of their trigger where the critic
  reads `metrics.json` text for that beat; otherwise it reads the screenshot only.
- **Scroll-back.** GSAP `easeReverse` (3.15 or later; raise the `package.json` floor to match, `stack.md` section 1).
- **Interruptible.** Every time-based animation yields to the next input; nothing blocks input (hig section 10).
- **Stack.** Name the layer per effect (`stack.md` section 2): CSS first, GSAP for sequencing, nothing added without a
  spec line.
- **DOM added** (column in the beat table): see Composition.

### Step f: gate

Every storyboard row passes six gates before it leaves DRAFT:
1. **Tiers** Full, Lite, Reduced, Static each defined (`safety-performance.md` section 4).
2. **Reduced motion**: what the reader sees instead and the fact it still carries; no blur substitute (section 3).
3. **Phone**: no pins, horizontal sections, parallax or hover-only content (section 6, S32 to S34). A prescribed
   motion that breaks this is recorded as a conflict (step b); MO6 still scores it.
4. **Standards** [standard]: WCAG 2.2.2, 2.3.1, 2.3.3 target, non-interference (section 1). A prescribed loop with no
   control passes this gate only as a recorded conflict (step b), never as a WCAG pass, and never as a rubric section 6
   exception, which a [standard] limit does not take: the critic's MO8 still FAILS it at HIGH.
5. **Performance budget** (section 6), the LCP element never animated from opacity 0, except a prescribed hero
   entrance recorded as a conflict (step b); MO2 then defers, and the fix is proposed in spec section 10.
6. **Vestibular limits** [convention] (section 6).

### Step g: review

The critic runs `references/review-checks.md`, as advisory findings beside the rubric until the project adopts them
(Status). Inspiration sites have no stored measurements and back no pass line.

## Composition

These three points govern every recipe that adds DOM. Where the project has its own written composition rule
(`[CUSTOMIZE: path]`), it is the source and MO13 cites it as Rule; otherwise MO13 is Judgement.
- **No wrapper without a reason.** Each element added for motion names its reason (layout: a pin stage, a sticky
  column, a mask; semantics; or accessibility): in the beat table's DOM column on MKT, and evident in source on a
  product screen. Split text (`SplitText`) is reverted after the effect.
- **States on the perceived element.** Press, hover, focus and magnetic movement sit on the control the user
  perceives, never on an inner child.
- **Screen-owned timelines.** A timeline or motion part used by one screen lives in that screen's own file. It moves
  to a shared module or component only on a real third use, or earlier when the screen file would pass 300 lines
  without it (`.claude/rules/complexity-limits.md`): then a single-use file is allowed and names the screen that uses
  it. Plugin registration stays in the one registration module (a shared job).
- The critic checks all three as MO13 (F evidence).

## Modes

- **design** (`/motion-director design <page>`): MKT. Read design spec sections 1 to 7, run steps a to f, deliver the
  storyboard for spec section 7 and the budget lines for section 9. DRAFT until the owner's go.
- **product** (`/motion-director product <screen>`): APP, DLG, ADM, CAP. The per-state table above, for the UX contract.
- **review** (`/motion-director review <page>`): read the storyboard or the contract's Motion section; where neither
  exists, apply the fallbacks of `review-checks.md` section 1 (never reconstruct a storyboard: the reviewer does not
  design). Run the captures, report the MO checks in rubric form, marked advisory until adopted (Status). Report,
  never redesign.

## Safeguards against the template

- **No effect without a job**, except motion a written project rule prescribes, which is recorded as a conflict and
  still fails its rows (step b). "It looks premium" is not a job; "smooth scroll feels premium" has no study behind it.
- **No borrowed signature.** If a reader could name the site an effect came from, it is a copy.
- **No copied example.** The worked example in `storyboard-template.md` shows the format; its signature beat belongs to
  that section and may not be reused as a default.
- **No evidence inflation.** Quote what was found, with its limits; never repeat the folklore list in `science.md`.
- **Restraint is a valid answer.** A page that needs no motion beyond feedback gets a storyboard that says so.

## Explaining a decision

Three lines: the job (step a), the evidence or convention with its ID (`science.md` S-number, or "convention"), and
what the reduced-motion reader sees instead. If the honest answer is "convention" or "brand choice", say so.

## Before handing over

- Every "Fact carried" cell names its source file and line; no invented figure (`.claude/rules/faithful-presentation.md`).
- Every owner-decision entry the storyboard cites exists in the owner-decision list (`[CUSTOMIZE: path]`).
- The storyboard follows the project's writing rules (`[CUSTOMIZE: path to your writing or terminology rule]`).

## Related

- `.claude/skills/design-director/SKILL.md`: static composition; its spec (`references/design-spec.md`) holds the
  storyboard in sections 7, 9 and 10, and its `.claude/skills/design-director/scripts/measure-page.mjs` makes every capture.
- `.claude/skills/design-director/references/critique-rubric.md`: the rubric the MO rows extend.
- `.claude/agents/design-director.md`, `.claude/agents/uiux-designer.md`, `.claude/agents/design-critic.md`: the seats
  that consult this skill.
- `.claude/skills/frontend-design-system/SKILL.md` and `references/08-interaction-and-states.md` section 9: motion
  behavior on product screens.
- `.claude/rules/hig-design-principles.md` sections 3 and 10: the Rule rows for motion.
- `.claude/rules/faithful-presentation.md`: figures shown in motion.
- `.claude/skills/deliver/templates/round-contract.md`: the Motion section a build round fills.
- `.claude/skills/interactive-live-testing/SKILL.md`: driving the built page by hand when a capture is not enough.
