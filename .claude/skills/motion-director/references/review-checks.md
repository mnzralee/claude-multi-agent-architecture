# Review checks: the MO rows the design-critic runs on motion

These rows extend `.claude/skills/design-director/references/critique-rubric.md` for any build with motion. They use
the rubric's columns, evidence codes, sources and verdicts exactly; nothing here changes the rubric. Until the project
adopts them into the rubric as a section of their own (SKILL.md, "Status"), the critic loads this file beside the
rubric when the brief or the spec says motion is in scope, and these rows count toward no critique verdict: the critic
reports them as advisory findings beside the rubric, and "Counting" below says how they count in a trial critique or
after adoption.

## 1. How these rows fit the rubric

- **Evidence**, as rubric section 3: **M** a field of `metrics.json`, **S** a screenshot the critic has read, named by
  file, **F** a file and line in source. A finding without its evidence is inadmissible
  (`.claude/rules/deterministic-review.md`).
- **Source**, as rubric section 3, and nothing else:
  - **Rule** only where a written project rule says it: `.claude/rules/hig-design-principles.md`, the design canon
    (`[CUSTOMIZE: path]`), an adopted project rule, a UX contract. WCAG 2.2 Level A and AA criteria count as Rule
    through the WCAG 2.2 AA floor of `hig-design-principles.md` (the way the rubric's contrast check uses it). WCAG
    2.3.3 is AAA and is not Rule. A step of this skill is never Rule.
  - **Ref** is not used. Ref means the measured range in `benchmarks.md` section 2, and no motion site has a stored
    measurement (`inspiration-library.md`, policy).
  - **Judgement** for everything else. Where a science entry supports the reasoning it is written **Sci Sn**
    (`science.md`); it gives the critic its reasoning and does not raise the row above Judgement.
  - **Limit of emulation, rubric section 7** for what only a real device can show.
- **Advisory** rows (section 4) are listed for the verifier and never count toward the verdict.
- **Counting** (after adoption, or in a trial critique). Every MO row counts toward the rubric section 7 thresholds
  exactly like a C row: any HIGH, or three or more MEDIUM, gives
  REVISE. Overlaps are counted once:
  - When a storyboard exists, MO3 replaces C17; C17 is reported as "scored as MO3".
  - MO7 is not scored on CAP, where C25 already holds the same line.
  - A FAIL on MO11 is also the evidence for the content integrity dimension (rubric section 5); count it once, as HIGH.
- **COULD-NOT-RUN by construction is avoided.** Every Rule or HIGH row below is decidable from M, S or F with the
  existing `measure-page.mjs` options. What needs a real device or a key press is MO14, MO15 or an advisory row.
- **Deferral runs one way.** Only a **Judgement** row defers to a written project rule, as the rubric's Judgement rows
  do: where a Judgement row meets a written project rule that the research disputes, the critic scores against the
  project rule and writes "conflict: <owner-decision entry>" in the finding. Today that is MO2, for a hero entrance
  the project's own rule prescribes. A Judgement row defers only to a written rule that prescribes the motion in
  question: a note that asks to keep the existing animation patterns prescribes none, so motion it covers is scored in
  full (section 5).
  A **Rule** row (MO1, MO3, MO8, MO9, MO10, MO11, and MO13 where the project has a written composition rule) takes no
  deferral and no exception (rubric section 6): it is scored in full, PASS or FAIL. Where an owner decision is the way
  to fix a FAIL, the finding names it as "fix path: <owner-decision entry>". A Rule row is never left UNMEASURED by
  choice, which would make the run COULD-NOT-RUN.
- **Easing direction test** (MO10(a), every profile), decidable from F. A curve eases out when it is
  front-loaded: at a quarter of the duration it has covered at least a quarter of the distance, and at half the
  duration more than half. Enters and exits both must ease out (`.claude/skills/frontend-design-system/references/08-interaction-and-states.md`
  section 9, "ease-out to enter and to exit", the easing hig section 10 hands to); an exit is only shorter. A
  symmetric curve covers exactly half at half time. Values, solved from each cubic-bezier by bisection on the curve parameter
  (100 steps), rounded to three places:

  | Curve | At 1/4 | At 1/2 | Reads as |
  |---|---|---|---|
  | Strong ease-out `(0.22, 1, 0.36, 1)` | 0.765 | 0.961 | ease-out |
  | Strong ease-out `(0.23, 1, 0.32, 1)` (`08-interaction-and-states.md` section 9; the proposed `leave`) | 0.775 | 0.966 | ease-out |
  | `arrive` `(0.2, 0, 0, 1)` | 0.607 | 0.878 | ease-out |
  | Material 1 deceleration `(0, 0, 0.2, 1)` | 0.578 | 0.839 | ease-out |
  | Drawer or sheet `(0.32, 0.72, 0, 1)` | 0.779 | 0.955 | ease-out |
  | CSS `ease-out` `(0, 0, 0.58, 1)` | 0.378 | 0.685 | ease-out |
  | CSS `ease` `(0.25, 0.1, 0.25, 1)`, the `tw-animate-css` default | 0.409 | 0.802 | ease-out: passes as an enter and as an exit |
  | A slow-start reveal curve `(0.55, 0.1, 0.25, 1)` | 0.151 | 0.712 | slow start: not an entrance or exit curve |
  | Tailwind 4 default `(0.4, 0, 0.2, 1)`, a `transition-*` utility with no ease class | 0.237 | 0.776 | fails as an enter and as an exit: under 0.25 at 1/4 |
  | `move` `(0.45, 0, 0.55, 1)`; CSS `ease-in-out` `(0.42, 0, 0.58, 1)` | 0.120; 0.129 | 0.500 | symmetric |
  | `(0.77, 0, 0.175, 1)` (`08` section 9, "ease-in-out") | 0.053 | 0.596 | asymmetric in-out: fine for a tracked move, fails (a) as an enter and as an exit (under 0.25 at 1/4) |
  | CSS `ease-in` `(0.42, 0, 1, 1)` | 0.093 | 0.315 | ease-in: fails as an enter and as an exit |
  | Material 1 acceleration `(0.4, 0, 1, 1)` (S23) | 0.099 | 0.325 | ease-in: fails as an enter and as an exit |
  | Strong ease-in `(0.32, 0, 0.67, 0)` | 0.017 | 0.128 | ease-in: fails as an enter and as an exit |

  GSAP `*.out` eases pass as entrances and as exits; `*.in` eases fail both; `*.inOut` are symmetric. For a curve not listed, solve its
  cubic-bezier at those two points and write both values in the finding.
- **No storyboard, no contract motion row.** A page built before this skill has no storyboard, and a UX contract has
  a Motion section only if it was written from a template that carries one
  (`.claude/skills/deliver/templates/round-contract.md`). A check that needs one of these documents applies only when
  it exists; otherwise it falls back as follows, and the finding says "no storyboard" or "no contract motion row":
  - **Scope.** The animated files are the files the brief names or, on an audit, every file on the route that
    animates (the search list in MO1). Never "the changed files": an audit given only a commit SHA cannot work them out.
  - **MO1** is judged on the build: each animation must explain a change (where something came from or went, a new
    state, a result), with F evidence for each. Motion that explains nothing is FAIL.
  - **MO3** is not used; C17 is scored as written.
  - **MO4** is N/A, reason: no beat offsets exist.
  - **MO9** reads hard cuts and theme flips from code instead of the storyboard's flash list.
  - **MO10:** the MKT clause that compares code with the storyboard is N/A, reason: no storyboard. The direction clause
    (a) is scored on code exactly as with a storyboard, and the finding lists each time-based transition over 300 ms.
    The product clause needs no document and is scored as written.
  - **MO13:** each added element's reason is judged from its layout, semantic or accessibility role in source; no
    document column is required.

## 2. Captures

Run from a folder whose `node_modules` holds Playwright (usually the app under test); every output folder outside the
repository. `R` is the path from that folder to the repository root (`[CUSTOMIZE: for example ../..]`).

```bash
S=$R/.claude/skills/design-director/scripts/measure-page.mjs
node $R/.claude/skills/design-director/scripts/selftest.mjs; echo "EXIT=$?"
node $S <url> --motion reduce --out <dir>/reduce; echo "EXIT=$?"                    # page mode, 1280 by 900
node $S <url> --motion no-preference --out <dir>/motion; echo "EXIT=$?"
node $S <url> --mode screen --scroll-to <px> --motion no-preference --out <dir>/beat-<id>; echo "EXIT=$?"
node $S <url> --device "iPhone 13" --motion reduce --out <dir>/phone13-reduce; echo "EXIT=$?"
```

- **Viewport.** 1280 by 900, the script's default and the rubric's MKT run. Every pixel offset in a storyboard is at
  that size.
- **Beat offsets.** `--scroll-to` takes an absolute window `scrollY`. Pin spacers exist only in the Full run, so one
  offset lands on different content in the reduce and phone runs. The storyboard's capture table therefore carries
  one absolute `scrollY` per run type it needs (Full at 1280 by 900; Reduced at 1280 by 900; each phone device),
  written as an expression: the scene's top plus the beat offset. **The critic turns them into numbers at review**
  with `scripts/scene-offsets.mjs` in this skill, run once per run type with the same `--motion` and `--device` (or
  `--width` and `--height`) as the capture, and records the numbers in its report. frontend-impl only adds
  `data-scene` to each scene root, which the storyboard it builds to already requires. The critic confirms each
  capture by the beat's own text on the screenshot.

```bash
O=$R/.claude/skills/motion-director/scripts/scene-offsets.mjs
node $O <url> --motion no-preference; echo "EXIT=$?"                  # Full, 1280 by 900
node $O <url> --motion reduce; echo "EXIT=$?"                         # Reduced, 1280 by 900
node $O <url> --device "iPhone 13" --motion reduce; echo "EXIT=$?"    # and "Pixel 7", "iPhone SE"
```

  It prints each scene's absolute top (`getBoundingClientRect().top + scrollY` after the load event, fonts and a
  1,000 ms settle, as `measure-page.mjs`), and exits 3 when the page has no `data-scene` element: MO4 is then
  UNMEASURED, named. It takes none of `measure-page.mjs`'s `--browser`, `--touch`, `--storage-state`, `--wait-for` or
  `--hide` options, so pair it with captures that leave them at their defaults; an iPhone device runs on WebKit, which
  must be installed (`npx playwright install webkit`).
- **Timing of a capture** (`.claude/skills/design-director/scripts/lib/capture.mjs`). `--settle` (default 1000 ms)
  runs after the load event and `document.fonts.ready`, before any scroll. In screen mode the script scrolls, waits
  600 ms, collects the metrics, then scrolls to the same place again and waits 600 ms twice more before the
  screenshot. So **metrics are read about 600 ms after the scroll, the screenshot at least about 1.8 s after**. A
  time-based beat tween longer than about 600 ms is mid-motion in `metrics.json` text counts; read its screenshot
  only. Nothing the script does can capture the first 17 to 50 ms of a load, so first-frame checks use F. Re-read
  `capture.mjs` before relying on these numbers: they describe the script as written when this file was.
- **Pairing reduce and motion runs** is by scene content (the scene's heading in `regions[]` and on the screenshot),
  never by one pixel offset across runs.

## 3. Checks

| # | Check | Profiles | Pass line | Evidence | Source | Severity on fail |
|---|---|---|---|---|---|---|
| MO1 | Every motion has a job | all with motion | Every animation in the animated files (section 1, Scope: `gsap.`, `@keyframes`, `transition`, `animation-timeline`, a canvas loop, a `<video` element with `loop` or `autoPlay` (either case) or started by a `.play(` call, and with framer-motion the props `initial=`, `animate=`, `exit=`, `whileTap`, `whileHover`, `layout`, `layoutId`) maps to one storyboard beat row (MKT) or one row of the UX contract's Motion section (APP, DLG, ADM, CAP) that names one job, and that job explains a change. With no such document, section 1's fallback applies. A beat whose only job is delight or brand explains no change, so it is FAIL; the same holds for motion a written project rule prescribes (where two written rules disagree), with the owner-decision entry as the fix path. A hero entrance that fades the first frame in on load explains no change (nothing came from anywhere): FAIL. An idle texture drift explains no change: FAIL; controls inside a surface whose still attribute stops the drift render none and have nothing to fail. A scrubbed fade that carries a job (orient: the hero recedes as the next section covers it) passes when its row names that job | F (each animation and its row) | Rule: `hig-design-principles.md` section 10 (motion explains a change, never decoration) | MEDIUM |
| MO2 | Complete first frame | MKT, with an animated element above the fold. Not scored on APP, DLG, ADM or CAP: an entrance there follows a user action or a state change and is scored under MO10 | The initial style of the hero heading, the primary action and the hero visual is visible: no `opacity: 0`, `visibility: hidden`, or off-screen transform as their server-rendered start, nor set by script at hydration before they animate (a GSAP `from()`, `fromTo()` or `set()` to `autoAlpha: 0` or `opacity: 0`, which hides an element the server painted visible). Corroborated by the `--motion no-preference` page-mode `screen-01` showing all three. **Deferral:** hero content in a reveal component that a written project rule prescribes scores PASS with "conflict: <owner-decision entry>" in the finding; any other element starting hidden above the fold is FAIL, and a script entrance no written rule prescribes is never deferred (section 5) | F (component initial classes; GSAP `from()` and `set()` calls on hero elements), S `screen-01` | Judgement: Chrome 86 changelog (LCP ignores paints at opacity 0); Sci S26, S27 (static appeal, *inference* to load states) | HIGH |
| MO3 | Reduced motion per scene | all with motion | Replaces C17 when a storyboard exists. The `--motion reduce` page-mode run shows every scene's final content and every word of copy, with no pin spacer, parallax offset, loop or mid-transition state. The `--motion no-preference` captures show the same content at each beat's rest offset (MO4 captures), or in the page-mode windows where no offsets are given (as C17) | S of both runs per scene, M `regions[]` to locate scenes | Rule: `hig-design-principles.md` sections 3 and 10 | MEDIUM |
| MO4 | Rest frames readable | MKT, with a storyboard | At each beat's rest offset (screen mode, `--scroll-to` the absolute px the critic computed for that run, section 2), all text the beat carries is legible and not mid-transition. UNMEASURED, named, when the storyboard gives no offset for a beat or `scene-offsets.mjs` finds no `data-scene`; N/A with no storyboard (section 1) | S per beat | Judgement: Sci S32, S34 | MEDIUM |
| MO5 | Pacing budget | MKT | At most 1 pin per page (two, with at least one plain-scrolling screen between them, if the owner has adopted that option), at most 2 VH (200vh at 1280 by 900: 1800 px), none above the fold; at most one high-cost effect. A pin from `start: 'top top'` on the hero is a pin above the fold: FAIL | F (ScrollTrigger `pin` and `end`, canvases, image sequences), S | Judgement (convention, `safety-performance.md` section 6) | MEDIUM, or a declared exception |
| MO6 | Phone version | MKT, APP, DLG, CAP | The `--device "iPhone 13"`, `"Pixel 7"` and `"iPhone SE"` runs, both motion settings, show no pin, no horizontal section, no content that needs hover, and complete content; `horizontalOverflow` false. A `gsap.matchMedia` gate that checks reduced motion only lets a pin run on phones | S, M `horizontalOverflow` | Judgement: Sci S32, S33 (NN/g: avoid on mobile) | MEDIUM |
| MO7 | Stable during motion | MKT, APP, DLG, ADM (CAP uses C25) | `layoutShift` under 0.1 in every Chromium `--motion no-preference` run (page mode and each beat) | M `layoutShift` | Judgement; 0.1 is the common "good" line for layout shift (as C25) | MEDIUM |
| MO8 | Pause controls | all with a loop over 5 s beside content, or an auto-updating figure | Each such element has a pause, stop or hide control (or an update-frequency control for a live figure): visible on the screenshot, and in source a native `button` (or `role="switch"`) in DOM order that stops it; or the motion stops by itself within 5 s. **Finding loops:** grep the animated files for `infinite`, `repeat: -1`, `requestAnimationFrame`, `animate-pulse` and `animate-spin`, and for `<video`, then `loop`, `autoPlay` (either case) and `.play(` in the same file (the attributes may sit on lines after `<video`, so a one-line pattern misses them), and score only what an element renders; a keyframe or class no element uses is unused CSS with nothing to score. **Existing loops are scored in full like new ones**, including loops a written project rule prescribes (decorative hero shapes, a background video), with the owner-decision entry as the fix path; a reduced-motion rule that hides a looping video does not give the no-preference run a control. **Idle texture drift** (an animated gradient or water layer at rest on buttons or cards) FAILS unless an ancestor's still attribute stops it (F: the attribute in source and the rule that honors it). Toasts pass when each carries a dismiss button (a hide control) or leaves within 5 s. **Busy and loading indicators:** one that ends within 5 s passes. Past 5 s, WCAG Understanding 2.2.2 (note 4) counts a preload or similar animation as essential only "if interaction cannot occur during that phase for all users" (W3C wording), and if showing no progress could make the content look frozen or broken; this skill reads a busy indicator inside a working control as that case while the flow waits on the action, and the owner confirms the reading (in a dialog, Cancel and close usually stay operable, which weighs against it). Idle drift is never essential | S, F | Rule: WCAG 2.2.2 (Level A) through the `hig-design-principles.md` AA floor | HIGH |
| MO9 | Flash | all | No area above the WCAG small-area allowance reverses luminance more than 3 times in any one second: every yoyo or repeat on such an area has a full period of at least about 333 ms per pair, and each hard cut and theme flip (from the storyboard's flash list, or from code with no storyboard) is a single change, not a strobe | F (durations and repeats in code; arithmetic), S | Rule: WCAG 2.3.1 (Level A) through the `hig-design-principles.md` AA floor | HIGH |
| MO10 | Durations and easing | all with motion | (a) **Direction, every profile, with or without a storyboard:** every time-based enter (an element appearing: a fade, reveal, sheet, dialog, popover or step) and every time-based exit eases out, by the test in section 1. Outside this clause: scrubbed motion (`ease: 'none'`), loops, color changes, and moves the eye tracks (Flip, morphs, path draws, wipes), which may use a symmetric curve such as `move`; a symmetric curve on an entrance or an exit fails. A `tw-animate-css` enter or exit with no ease class runs on `ease` and passes (a); a `transition-*` utility with no ease class, on the Tailwind 4 default curve, fails it. **APP, DLG, ADM, CAP**, the same lines as SKILL.md product mode: (b) press and toggle feedback starts on pointer down (within 100 ms) and runs about 100 to 150 ms; the app's named press token passes, and so does a locked primitive's declared press that lands within 100 ms (name it in the finding); (c) nothing on chrome above 400 ms and no state reveal above 600 ms (a value-change flash at 600 ms is the named case). A locked primitive's hover bloom over 400 ms is a hover color state, outside (a), and explains a change, so MO1 passes it, but (c) FAILS it with the owner-decision entry as the fix path. The enter and exit of a sheet, dialog, popover or step normally sits at 150 to 300 ms; hig says "most", so a shorter exit (a 100 ms popover exit) or a content entrance up to the state-reveal ceiling is named in the finding and passes. User-triggered entrances are scored here, not under MO2. **MKT**, besides (a): durations and easings in code match the storyboard header and beat rows, and every time-based transition over 300 ms is listed in the storyboard with its job, which is how this row reads hig's "most" (the owner confirms that reading); an unlisted one is FAIL. Listing a transition does not clear (a): a slow-start reveal curve fails (a) as an entrance whether listed or not. With no storyboard, section 1 applies | F | Rule: `hig-design-principles.md` section 5 for (b)'s pressed state within 100 ms, section 10 for the 150 to 300 ms band, and for (a) and the press duration through the easing and durations section 10 hands to `08-interaction-and-states.md` section 9; (c) Rule where the design canon (`[CUSTOMIZE: path]`) sets the ceilings, otherwise Judgement | MEDIUM on APP, DLG, ADM, CAP; LOW on MKT |
| MO11 | Honest motion | all | No motion fakes scarcity, urgency or activity; no call to action pulses repeatedly; no animated favored option beside a muted alternative; every animated figure traced to its source of truth | F (each figure to its source file and line), S | Rule: `.claude/rules/faithful-presentation.md` and the project's data source of truth (`[CUSTOMIZE: path]`); content integrity dimension | HIGH, no exception |
| MO12 | Library hygiene | all with motion | Each app uses only its own engine (`stack.md` section 7, the per-app table): no second JS animation engine in one app without a spec line; an app recorded as CSS only imports no JS animation library. On the marketing site: plugins registered only in the one registration module (`stack.md` section 1); no Lenis with ScrollSmoother; heavy modules (three.js, Rive, Lenis) imported dynamically inside the Full or Lite branch. With framer-motion: no component wraps its own `MotionConfig` where one at the root covers every route | F (imports) | Judgement (`stack.md` sections 6 and 7) | MEDIUM |
| MO13 | Screen-owned motion DOM | all with motion | Every element added for motion has a layout, semantic or accessibility reason (a pin stage, a mask, a sticky column), written in the storyboard's DOM column when a storyboard exists, otherwise evident from the element's role in source; split text is reverted after its effect; hover, press, focus and magnetic states sit on the element the user perceives as the control, never an inner child; a timeline or motion part used by one screen lives in that screen's file, extracted only on a third use, unless the screen file would pass 300 lines without it: then a single-use file is allowed and the finding names the screen that uses it | F | Rule where the project has a written composition rule (`[CUSTOMIZE: path]`); otherwise Judgement (SKILL.md "Composition") | MEDIUM |
| MO14 | Frame rate, battery and heat on a real phone | all with motion | 60 s of scrolling on a mid-range Android holds the frame rate with no long task over 50 ms during interaction; the main thread is idle after scrolling stops and in a background tab | The verifier's DevTools trace | Limit of emulation, rubric section 7 | UNMEASURED by the critic; reported for the verifier |
| MO15 | GPU tier and switch behavior | pages with WebGL | Tier 0, tier 1 and an unknown tier get the Lite version; toggling the OS setting or the on-page switch rebuilds without a reload | The verifier's recording, F | Limit of emulation, rubric section 7 | UNMEASURED by the critic; reported for the verifier |

Verdicts follow rubric section 7: PASS, FAIL, N/A (with the reason) or UNMEASURED (with the reason). A Judgement row
marked convention may be exceeded with a declared exception (rubric section 6); a Rule row takes none.

## 4. Advisory rows for the verifier (never counted)

| # | What | How |
|---|---|---|
| A1 | No entry under Lighthouse "Avoid non-composited animations"; lab LCP and CLS within `safety-performance.md` section 6 | Lighthouse on the built page |
| A2 | Every pause control and the on-page motion switch reachable and operable by keyboard; focus order intact through pins and horizontal sections | Keyboard pass (WCAG 2.1.1, 2.2.2) |
| A3 | Each hard cut and theme flip passes a flash analyzer | PEAT, which web.dev recommends |

## 5. Worked scoring: a shipped hero with three motions

An anonymized hero, as found in one audit, shows how the rows combine when no written rule prescribes the motion.
The project's own instructions named the page as the model for its other pages and asked to keep its animation
patterns; neither names a specific motion, so nothing defers.

| Motion as built | Rows and verdicts |
|---|---|
| A muted background `<video>` with `loop`, started by `video.play()` once in view, crossfading from a poster (1,200 ms out, 700 ms in, a `transition-opacity` with no ease class, so the Tailwind 4 default curve); not loaded under reduced motion and hidden by `motion-reduce:hidden` | **MO8 FAIL (HIGH):** it loops past 5 s beside the heading with no control; hiding it under reduced motion gives the no-preference run no control. **MO1 FAIL (MEDIUM):** it explains no change. MO3 clean: reduced motion shows the poster. **MO10 FAIL (LOW):** the crossfade fails (a) both ways (0.237 at 1/4, under 0.25, as the enter and as the exit) and is over 300 ms; listing it in a storyboard would not clear (a) |
| A GSAP timeline on `power3.out` with a 0.15 s delay runs `from()` with `autoAlpha: 0` on the heading (0.9 s), the action row (0.7 s) and the subtitle (0.6 s), each with a 24 to 38 px rise | **MO2 FAIL (HIGH):** the server paints all three visible, then `from()` sets them to `opacity: 0` and `visibility: hidden` at hydration, so the first frame the reader holds is a flash or an empty hero; it is a script entrance no written rule prescribes, so it does not defer. **MO1 FAIL (MEDIUM):** nothing came from anywhere on load. `power3.out` passes MO10(a); the three durations go on the "Longer than 300 ms" line. Reduced motion is clean: the timeline runs inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` |
| A ScrollTrigger with `pin: true`, `pinSpacing: false` from `start: 'top top'`, `scrub: 1`, `ease: 'none'`, scaling the content to 0.96 and fading it to `autoAlpha: 0.25` over the hero's height | **MO5 FAIL (MEDIUM):** a pin above the fold. **MO6 FAIL (MEDIUM)** when the phone runs show the pin: the `matchMedia` gate checks reduced motion only. `scrub: 1` is over this skill's cap of 0.6 (SKILL.md step e), and the fade starts at the first pixel of scroll, so the heading dims while the reader is still reading it (step d); with a storyboard, MO10's MKT clause and MO4 score those two. **MO1 passes** the fade when its row names its job (orient: the hero recedes as the next section covers it) |

Result: two HIGH fails (MO2, MO8), so the page gets REVISE after adoption (rubric section 7), and advisory FAIL
findings before it. A
storyboard for that page records the three motions as built, each with its expected outcomes labeled advisory and
expected, proposes the fix in spec section 10, and adds no motion to the hero. No other page copies these motions from the
model page.

## 6. Before returning PASS

As rubric section 8: for each HIGH MO row, name the change that would have failed it (for MO2, a hero heading
server-rendered at opacity 0, or hidden by a GSAP `from()` at hydration; for MO8, a new marquee, a looping `<video>`
or an idle texture drift with no control; for MO9, a full-screen yoyo of 200 ms; for MO11, a count-up to a figure with
no source line) and confirm the render does not contain it.
