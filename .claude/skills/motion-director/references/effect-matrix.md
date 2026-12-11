# Effect matrix

Every effect the motion-director may choose, by the job it does and the reader moment it serves. Each block gives
the mechanism (with `science.md` IDs), a build recipe on the stack of `stack.md`, timing and easing, cost, the way it looks cheap,
its cliché risk in December 2026, and its reduced-motion and phone fallbacks.

**Labels.** Mechanism entries marked *convention* or *inference* have no experiment behind them. Timing values are
convention (NN/g, Material 1, GSAP docs, practitioner write-ups) unless a science ID is cited. Cliché verdicts come from
the trending lens: the facts behind them were checked (GSAP free, Webflow integration), but the
"commoditization signal" (an effect sold as a ready-made Framer, Webflow or 21st.dev component) is the researcher's
inference, and several items behind it were never opened by a fact-checker; such verdicts say **(verdict unverified)**.
Any time-based value over 300 ms in a recipe is MKT only and is listed in the storyboard with its job, because
`hig-design-principles.md` section 10 asks for 150 to 300 ms for most transitions (SKILL.md step e). Where a
number has no reason beyond judgement it says "arbitrary starting value, tuned by test".

**Jobs:** orient (where am I), connect (this is the same thing), focus (look here), reveal (here is the next part),
explain (how it works), reward (you finished, it resolved), delight (it feels alive), brand (only this brand could say
this).

**Moments** (the ten of SKILL.md step b, plus one for product screens): arrival, the question, the mechanism, the
proof, the peak, hands-on, the money moment, the ending, idle, between pages; **state change** on APP, DLG, ADM, CAP.

**Profiles.** MKT effects follow this skill inside the Rule rows of SKILL.md "Precedence". On APP, DLG, ADM and CAP
an effect is allowed only where this column lists the profile, and then only at the values of SKILL.md
"Product-screen mode" (press about 100 to 150 ms; enter and exit 150 to 300 ms for most, a shorter exit allowed; under
400 ms for chrome, under 600 ms for a state reveal; no parallax), the same lines MO10 checks, built with that app's
own engine and motion tokens (`stack.md` section 7). The GSAP builds below are marketing-site only; each effect open to
a product profile has a **Product build** line instead.

**Verdict:** *use* (a baseline or a good fit), *use once* (at most once per page, and only with a job), *avoid*
(cliché, cost or risk outweighs the job; use only with a declared reason in spec section 10).

**DOM added.** Each block that adds elements says what, why (layout, semantics or accessibility) and where the code
lives: the screen's own file unless three screens use it, or unless the screen file would pass 300 lines without it
(SKILL.md "Composition").

**Cost tiers:** low, medium, high (`safety-performance.md` section 6 allows one high-cost effect per page).

**Theme.** Recipes are theme-neutral. Where a project keeps a light default with dark accent sections
(`[CUSTOMIZE: your theme policy]`), build the light version first and the dark version as the accent-section variant,
and check contrast in both.

## Summary

| ID | Effect | Profiles | Main job | Moment | Cost | Reduced fallback | Cliché 2026 | Verdict |
|---|---|---|---|---|---|---|---|---|
| E1 | Complete first frame, secondary entrance | all | orient | arrival | negative | identical final frame | n/a | use |
| E2 | Masked line reveal | MKT | focus | arrival, the question | low | whole block, static or 200 ms opacity | overused baseline | use once |
| E3 | Single onset spotlight | all | focus | the question, the proof | low | final state, emphasis by weight or color | low | use |
| E4 | Composited reveal, once | MKT | reveal | the question, the mechanism, the proof | very low | visible by default | common look, fine | use |
| E5 | Staged scene handover | MKT | explain, orient | the question, the mechanism | low | one opacity fade or instant | low | use |
| E6 | Tracked morph (Flip) | all | connect | the mechanism, state change | low to medium | 150 to 200 ms crossfade in place | fresh | use |
| E7 | Route morph (View Transitions) | all, after React 19.3 | connect, orient | between pages | low | no animation, or 150 ms crossfade | fresh | use (React 19.3 or later) |
| E8 | Pinned scrub runway | MKT | explain | the mechanism | high | 2 or 3 captioned stills | mature | use once |
| E9 | Sticky graphic with text steps | MKT | explain | the mechanism | medium | static figure after each step | low | use |
| E10 | Frame takeover | MKT | orient, brand | arrival | low to medium | full-bleed end state | rising | use once |
| E11 | Portal mask or clip wipe | MKT | connect | the question | medium | 300 ms opacity crossfade | common | use once |
| E12 | Theme flip on chapter entry | MKT | orient | the question | low | instant switch | low | use |
| E13 | Persistent motif or carry-over landmark | MKT | orient, connect | the question, the mechanism, the proof | low to medium | static, or fades between positions | low | use once |
| E14 | Progress rail | MKT | orient, reward | the mechanism, the proof, the ending | very low | kept; may step | low | use |
| E15 | Live figure and change pulse | MKT, APP | explain, focus | the proof, state change | low | instant value swap | fresh for real data | use |
| E16 | Path draw and cause chain | MKT, APP | explain | the mechanism | low to medium | complete diagram, steps by color | low | use |
| E17 | Shape morph | MKT | connect | the peak | low to medium | 200 to 300 ms crossfade | generic if looping | use once |
| E18 | Particle morph | MKT | brand, delight | the peak | high | static poster and caption | high-end, risky | avoid |
| E19 | Ambient field | MKT | brand, delight | arrival, idle | medium | one static frame | Stripe look is generic | use once |
| E20 | Bounded depth parallax | MKT | delight | arrival, the question | low | removed | dated if heavy | use once |
| E21 | Kinetic typography on scroll | MKT | brand, focus | the question, the peak | medium to high | static large type | fresh if meaningful | use once |
| E22 | Moving type behind a framed subject | MKT | brand | the question | low | rows stop | rising | avoid |
| E23 | Velocity marquee and skew | MKT | delight | the proof | low | static wrapped grid | cliché | avoid |
| E24 | Scroll velocity as data | MKT | brand, explain | the proof | low | static gauge at rest | fresh | use once |
| E25 | Horizontal pinned gallery | MKT | reveal | the mechanism | medium | vertical stack | common | avoid |
| E26 | Sticky stacking cards | MKT | explain | the mechanism | low to medium | sticky kept, no scaling | saturated | use once |
| E27 | Hover-revealed media and distortion | MKT | delight | the proof | medium to high | opacity hover, no follow | dated | avoid |
| E28 | Press feedback, springs, magnetic action | all (magnetic MKT only) | reward, delight | hands-on, the money moment, state change | low | color and outline only | magnetic is cliché | use (magnetic: avoid) |
| E29 | Cursor follower and cursor-reveal hero | MKT | delight | arrival | medium | native cursor, static image | cliché | avoid |
| E30 | Text scramble | MKT | brand | the proof | low | final text at once | cliché in crypto | avoid |
| E31 | Preloader overture | MKT | brand | arrival | low (high opportunity cost) | static logo and progress text | common | avoid |
| E32 | Grain overlay | MKT | brand | arrival, idle | low | static grain kept | neutral default | use |
| E33 | Dither or ASCII shader texture | MKT | brand | arrival, idle | low to medium | one static frame | saturating | avoid |
| E34 | Liquid glass | MKT | delight | hands-on | medium to high | solid surface | Apple clone | avoid |
| E35 | Bento that assembles | MKT | reveal | the proof | low | static | saturated | avoid |
| E36 | Interactive illustration (Rive) | MKT | explain, delight | hands-on, the mechanism | high payload | static end states or poster | low | use once |
| E37 | Hands-on tool and martini glass | MKT | reward, explain | hands-on | low to medium | instant value changes | low | use |
| E38 | Designed stillness and the ending | all | reward, focus | the money moment, the ending | negative | identical resolved state | n/a | use |

---

## E1. Complete first frame, secondary entrance
- **Job:** orient. **Moment:** arrival. A secondary entrance needs an explaining job of its own (hig section 10,
  MO1); a brand-only layer explains no change and fails MO1 (SKILL.md step a).
- **Mechanism:** static appeal and complexity were judged at 17 to 50 ms on static screenshots (S26, S27); that a
  loading or animating hero is judged the same way is *inference*.
  Do not make people wait for animation (Apple HIG Motion). LCP ignores opacity-0 paints (`safety-performance.md`).
- **Build:** server-render the hero in its final state: headline, mark, one action, simple background. Motion only on
  at most one secondary layer, and only one with an explaining job: an accent line drawing towards the primary action
  (orient), after first paint via `requestIdleCallback` or the load event. Otherwise no secondary motion. A glow or
  the ambient field fading up is brand only and fails MO1. If the headline must move, animate from a visible state
  (`clip-path` or `translate` from a visible start), never from opacity 0. **DOM added:** none.
- **Product build:** the screen paints complete in server HTML. With framer-motion, keep primary content out of
  `initial` (it is server-rendered inline) or use `initial={false}`; a secondary entrance uses CSS `@starting-style`
  (`08-interaction-and-states.md` section 9) at 150 to 300 ms. An app on CSS only: no entrance on primary content.
- **Timing:** first secondary motion 150 to 300 ms after first paint; whole intro at most 600 to 800 ms; aborted on the
  first wheel, touch or key.
- **Cost:** saves cost (protects LCP).
- **Looks cheap when:** the page is blank or half-built for a beat; everything assembles at once.
- **Cliché risk:** none; this is the baseline.
- **Reduced motion and phone:** identical final frame, no entrance.
- **Examples:** none verified as a clean case. A common hero pattern wraps the heading in a reveal component that
  starts at opacity 0, which conflicts with this effect. Where a written project rule prescribes that pattern, the
  storyboard records "conflict: <owner-decision entry>" and MO2 defers to the rule, while MO1 and MO10 still report
  it (SKILL.md step b, "When a project rule prescribes the motion"). A GSAP `from()` with `autoAlpha: 0` on hero
  elements that the server painted visible breaks this effect another way: it hides them at hydration (MO2 FAIL;
  `review-checks.md` section 5, the worked scoring).

## E2. Masked line reveal
- **Job:** focus (set reading order). **Moment:** arrival, the question (a manifesto line).
- **Mechanism:** a new element appearing draws the eye (*inference*: S1's onset capture was a lab letter search and
  did not hold for smooth motion, S2); slow in and out (section 9 of `science.md`).
- **Build:** after `document.fonts.ready`: `SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true,
  aria: 'auto', onSplit: (s) => gsap.from(s.lines, { yPercent: 100, duration: 0.8, stagger: 0.1, ease: 'expo.out' })
  })`; `revert()` on complete.
- **DOM added:** SplitText line wrappers and masks (layout: the mask clips each line); reverted on complete so the
  extra DOM does not stay; the timeline lives in the section's own file.
- **Timing:** 0.6 to 0.9 s per line, stagger 0.08 to 0.12 s, whole reveal under about 1.2 s; expo.out or power3.out.
- **Cost:** low (transforms only, 3.6 KB).
- **Looks cheap when:** split before fonts load; opacity fade on top of the mask; a long paragraph line-staggered;
  descenders clipped; every heading does it.
- **Cliché risk:** high. GSAP 3.13 made SplitText free and Webflow built GSAP in (verified), so the effect costs
  nothing to add; saturation itself is an inference. Use once per page, timed with the page's easing family
  (`arrive`, SKILL.md "Motion character"). Over 300 ms, so listed in the storyboard (SKILL.md step e).
- **Reduced motion:** no split; whole block, 200 ms opacity or static. **Phone:** same as desktop but never on the LCP
  headline.
- **Examples:** GSAP SplitText docs demo.

## E3. Single onset spotlight
- **Job:** focus. **Moment:** the question, the proof (one thing that matters: a figure, the primary action).
- **Mechanism:** onset captured attention in a letter-search lab task (S1), but not when the motion that followed was
  smooth (S2); at web frame rates, rely on a new object or event appearing (*inference*). Visual signalling, used
  sparingly, median d = 0.71 (S18).
- **Build:** ScrollTrigger `once: true`, one tween (`y: 24` to 0, `scale: 0.96` to 1, `autoAlpha`) or an underline
  `scaleX` 0 to 1 on a pseudo-element of the perceived word. Never replays. On APP, DLG, ADM and CAP it is a state
  change at 150 to 300 ms, not a scroll trigger. **DOM added:** none (a pseudo-element).
- **Product build:** a CSS `transition` on `transform` and `opacity` of the perceived word or figure (or of its
  `::after`), or `@starting-style` when it enters; duration and curve from the app's motion tokens (a state-change
  curve). With framer-motion and a JS mirror of the tokens, a curve the mirror lacks is added there first, with its
  test (`stack.md` section 7, "Tokens, not literals").
- **Timing:** 200 to 300 ms, `arrive` (inside the 100 to 400 ms range S33 recommends testing and hig's 150 to
  300 ms; the same range as E4).
- **Cost:** trivial.
- **Looks cheap when:** two spotlights compete; it loops; it sits in the periphery of a reading column (S3).
- **Cliché risk:** low.
- **Reduced motion:** final state, emphasis by weight or color (the accent color, after a contrast check in every
  theme the app ships). **Phone:** same.
- **Examples:** none verified.

## E4. Composited reveal, once
- **Job:** reveal (pace attention, signal grouping). **Moment:** the question, the mechanism, the proof (each section entering).
- **Mechanism:** animate once; NN/g recommends testing 100 to 400 ms; slow fades are scrolled past; content not yet
  faded in makes the page look finished (S33). Stagger is style, not comprehension (S11).
- **Build:** layer 1 CSS `view()` timeline (`stack.md`), or `ScrollTrigger.batch` with `once: true`. Translate and
  opacity only, travel 24 to 40 px [convention].
- **Timing:** 200 to 300 ms, `arrive` (inside the 100 to 400 ms range S33 recommends testing, and hig's 150 to
  300 ms; S33 cites prior research that fades over 500 ms feel too slow); group stagger at most 250 ms total
  [convention].
- **Cost:** very low (zero JS with CSS).
- **Looks cheap when:** everything reveals; blur-in; long lists stagger; it replays on scroll-up.
- **Cliché risk:** common look, acceptable as quiet infrastructure.
- **Reduced motion:** visible by default; at most a 200 ms opacity fade. **Phone:** shorter travel or none (NN/g
  advises avoiding scroll fades on mobile, S33).
- **Examples:** linear.app, stripe.com (motion inside `no-preference` queries, observed).

## E5. Staged scene handover
- **Job:** explain, orient. **Moment:** the question, the mechanism (entering a new scene).
- **Mechanism:** staging one kind of change at a time was preferred in most cases, but heavy multi-stage staging
  raised errors and made viewers laugh (S13); keep it to two stages. Common fate for the group that moves (S9).
- **Build:** one GSAP timeline per section with labels: stage 1 the outgoing scene dims or exits (or the container
  changes), stage 2 the new headline lands, then its media. Overlaps of about `'-=0.2'`. Trigger on enter, play once.
- **Timing:** about 1 s for a move the eye must follow (S14, S20); whole handover about 1.2 s [convention];
  `move` (`power1.inOut`, tested, S12; `power2.inOut` is steeper, *inference*) for moves, `arrive` for arrivals.
  Over 300 ms, so listed in the storyboard (SKILL.md step e).
- **Cost:** low.
- **Looks cheap when:** three or more stages; everything at once; slow staging on small UI feedback.
- **Cliché risk:** low.
- **Reduced motion:** a single opacity fade or an instant change. **Phone:** same timeline, shorter travel.
- **Examples:** zentry.com (motion curves defined as brand principles before the site, Resn case study);
  apple.com/airpods-pro (`StaggeredFadeIn`, observed).

## E6. Tracked morph (in-page Flip)
- **Job:** connect (same object, new state). **Moment:** the mechanism, state change (expand a card, filter, change a step).
- **Mechanism:** object constancy and slow-in slow-out tracking (S12, S13); congruence (S16); avoids change blindness
  (S7).
- **Build:** `const s = Flip.getState('.card'); /* change DOM */ Flip.from(s, { duration: 0.7, ease: 'power1.inOut',
  absolute: true, scale: true })`; give items `data-flip-id` because React re-renders create new nodes. Flip
  positions are viewport-relative, so do not run a live `Flip.from` while scrolling; use `Flip.fit` inside a scrubbed
  timeline instead. **DOM added:** none (`data-flip-id` attributes only).
- **Product build:** with framer-motion, `layout` on the element whose box changes, or `layoutId` on the same item
  across two renders (Motion API), with a `transition` of 0.15 to 0.3 s on the app's enter curve. Under one root
  `MotionConfig reducedMotion="user"`, Motion turns layout and transform animation off (Motion's `MotionConfig` docs,
  not re-opened for this skill; check before relying on it), so write the reduced crossfade explicitly. An app on CSS
  only: no layout animation; a `tw-animate-css` fade or nothing. Never GSAP Flip on a product screen.
- **Timing:** MKT 500 to 800 ms, `move` (`power1.inOut` tested, S12; `power2.inOut` steeper, *inference*)
  [convention; listed]. APP, DLG, ADM, CAP: 150 to 300 ms (hig section 10).
- **Cost:** low to medium (9.7 KB; one layout read per change).
- **Looks cheap when:** width and height animate and content reflows; the two states are not really the same thing
  (misleading, S13); rotation.
- **Cliché risk:** fresh.
- **Reduced motion:** 150 to 200 ms crossfade in place; move focus to the new state. **Phone:** same.
- **Examples:** Codrops "Building an infinite GSAP scroll gallery with parallax and Flip transitions" (30 July 2026).

## E7. Route morph (View Transitions)
- **Job:** connect, orient. **Moment:** between pages.
- **Mechanism:** object constancy across views (S13); short durations keep perceived speed (S22).
- **Build:** React 19.3 `<ViewTransition name="card-x" share="morph">` on both pages, wrappers in `page.tsx`,
  `::view-transition { pointer-events: none }`. **Needs React 19.3 or later** (`stack.md` section 2, layer 3).
- **Product build:** the same React requirement. Before it, a short framer-motion slide on a route template (150 to
  300 ms on the app's sheet curve) keeps the first load's content visible (SKILL.md product mode, "Entry
  transitions"). An app on CSS only: no route animation.
- **Timing:** the Next.js guide uses exit 150 ms, enter 210 ms, morph 400 ms; a decelerating ease (`arrive`) on the
  enter and the morph, and a decelerating one on the exit too (`leave`, or the app's exit token), shorter (MO10(a)).
- **Cost:** low (bitmap snapshots); keep to 1 or 2 named elements.
- **Looks cheap when:** duplicate names abort it; snapshots stretch (set `object-fit` on the group); long wipes on
  every click; Back expected to animate (it does not).
- **Cliché risk:** fresh, a native browser capability.
- **Reduced motion:** `animation: none` on the view-transition pseudo-elements, or a 150 ms crossfade without
  translation. **Phone:** same.
- **Examples:** https://react-view-transitions-demo.labs.vercel.dev

## E8. Pinned scrub runway
- **Job:** explain one structure the reader controls. **Moment:** the mechanism.
- **Mechanism:** the reader holds the playhead; one object changes in one dimension at a time (S13); congruence
  (S16); interactivity counters animation's fleetingness (S16). It is scrolljacking-adjacent if long (S32).
- **Build:** a sticky or pinned stage; scrub one of: a paused `<video>` with `currentTime = progress * duration`
  (keyframe-dense encoding, unverified convention), a canvas image sequence (WebP frames, first frames loaded
  immediately, the rest queued, a smaller set for phones; GSAP `imageSequenceScrub` helper), or a three.js camera on a
  timeline. `ScrollTrigger.create({ trigger, start: 'top top', end: '+=150%', pin: true, scrub: 0.5 })`; end the
  motion early enough to leave a still rest frame for reading the beat's text (S32, S34); about 60% of the runway is a
  starting value [convention], tuned by test (Apple's clip ends about that early, observed: an example, not the
  source). Lazy-load from about 1.5 viewports away (Apple's keyframes start at "t - 150vh", observed).
- **DOM added:** a pin stage wrapper (layout: GSAP pins the stage, never the animated element) and GSAP's pin spacer
  (layout); a `canvas` for an image sequence. In the section's own file.
- **Timing:** timeline `ease: 'none'`; scrub 0.3 to 0.6 (observation: Horeca found 0.3 looked like 0.1 at less CPU;
  0.6 keeps the catch-up inside the critic's capture timing); runway at most 2 viewport heights
  [convention, `safety-performance.md`].
- **Cost:** high (image sequences cost many MB; video seeks; decode jank).
- **Looks cheap when:** frames pop in unloaded; upscaled frames; too few frames; a runway so long the page feels stuck;
  a product spin with nothing to explain.
- **Cliché risk:** mature; sold as ready-made components (verdict unverified). Fresh only with a real story.
- **Reduced motion:** 2 or 3 key stills with captions, no pin, frames never downloaded (Apple disables its keyframes
  under reduced motion and when inline media is unavailable, observed). **Phone:** the same stills, or a short
  autoplay-free clip with controls.
- **Examples:** apple.com/airpods-pro; terminal-industries.com (wireframe trailer sequence over 3 viewports).

## E9. Sticky graphic with text steps
- **Job:** explain a multi-step mechanism at the reader's pace. **Moment:** the mechanism.
- **Mechanism:** segmenting, d = 0.67, and spatial contiguity, d = 0.82 (S18); people think in steps (S16);
  engagement comes from visuals and animated transitions, not from scroll versus step (S30).
- **Build:** CSS `position: sticky` graphic column plus one `ScrollTrigger.create({ onToggle })` per text step, each
  step tweening the graphic to a labeled state (time-based, interruptible). Native scroll speed untouched (S36). A
  visible progress cue.
- **DOM added:** the sticky graphic column (layout); no wrapper per step beyond the step's own text block.
- **Timing:** state change about 1 s, at most two stages (S13, S14); text crossfade 0.4 to 0.6 s.
- **Cost:** medium (refresh after fonts and images).
- **Looks cheap when:** dead zones between steps; text only readable mid-transition; more than about 5 or 6 steps.
- **Cliché risk:** low.
- **Reduced motion:** no sticky behavior change needed, but each step's state renders as a static figure inline after
  its text. **Phone:** stacked figure then text per step.
- **Examples:** The Pudding scrollytelling guide demos; nytimes.com Snow Fall (2013 Pulitzer for feature writing).

## E10. Frame takeover (the page grows into the screen)
- **Job:** orient ("you are entering the product"), brand. **Moment:** arrival (from the hero into the first scene).
- **Mechanism:** a small, continuous scale and inset change keeps context while entering (congruence, S16; translation
  and scale are easiest to follow, S13).
- **Build:** Linear's pattern, observed: `@keyframes frameSettle` from `scale: var(--takeover-scale)` and
  `clip-path: inset(var(--takeover-height) 0 0 round var(--corner))` to full bleed, on `animation-timeline:
  scroll(root)` with `animation-range: 0 var(--takeover-height)`; `contentSettle` un-scales the content. GSAP
  fallback scrubs `scale` and `clipPath`. Counter-scale inner media.
- **DOM added:** one inner wrapper that counter-scales the media (layout: it keeps the media from stretching); it
  carries no state. In the section's own file.
- **Timing:** scroll-linked over a short range; ease none.
- **Cost:** low for scale, medium for clip-path (paint).
- **Looks cheap when:** the inset hides the primary action; corner radius squashes; text stretches.
- **Cliché risk:** rising.
- **Reduced motion:** the full-bleed end state immediately. **Linear's own takeover is not inside any
  reduced-motion query** (checked in its stylesheet); do not copy that. Large-surface scaling is a vestibular trigger
  (MDN). **Phone:** start at full bleed.
- **Examples:** linear.app.

## E11. Portal mask or clip wipe
- **Job:** connect two scenes without a hard cut. **Moment:** the question (entering a new scene, or hero to first scene).
- **Mechanism:** the outgoing image stays as the door (object constancy, S13); the opening doorway is a new event that
  may draw the eye (*inference*; S1 did not hold for smooth motion, S2).
- **Build:** tween `clipPath` between two `inset()` or `polygon()` values with the same point count, or animate a
  custom property used inside `path()`; slight `perspective` tilt optional. Cheaper curtain: a solid panel on `scaleX`
  with `transform-origin` (composited). Zentry builds its signature portal as DOM `clip-path: path(...)` masks, not
  WebGL (case study).
- **DOM added:** none for `clip-path`; the curtain adds one panel element (layout).
- **Timing:** 0.8 to 1.2 s, expo.inOut, or scrubbed [convention: an arbitrary starting value, tuned by test; listed,
  listed].
- **Cost:** medium (clip-path repaints); low for the transform curtain.
- **Looks cheap when:** linear ease; random wipe directions; mismatched point counts snap; wipe, fade and scale at once;
  more than one mask per viewport.
- **Cliché risk:** common.
- **Reduced motion:** 300 ms opacity crossfade. **Phone:** crossfade.
- **Examples:** zentry.com; igloo.inc (frost and chromatic-aberration shader transitions, case study).

## E12. Theme flip on chapter entry
- **Job:** orient (a new room, a new mood). **Moment:** the question (entering a new scene).
- **Mechanism:** a large, simple change marks a boundary (*convention*); one change at a time (S13).
- **Build:** `ScrollTrigger.create({ trigger: section, start: 'top 50%', onToggle })` sets a data attribute; CSS
  transitions `background-color` 400 to 600 ms. Apple marks its theme sections with a data attribute (observed). Keep
  the project's default theme as the default; a dark section is an accent (`[CUSTOMIZE: your theme policy]`).
- **Timing:** color transition 400 to 600 ms, ease-in-out, fired once per boundary crossing [convention].
- **Cost:** low (one repaint).
- **Looks cheap when:** it flips on every section (flicker); fast full-screen brightness changes (2.3.1).
- **Cliché risk:** low.
- **Reduced motion:** instant switch; AA contrast in both themes. Color change is outside WCAG's motion definition.
  **Phone:** same.
- **Examples:** apple.com/airpods-pro; landonorris.com.

## E13. Persistent motif or carry-over landmark
- **Job:** orient, connect (one film, not a stack of slides). **Moment:** the question, the mechanism, the proof (across the page).
- **Mechanism:** visual momentum, helping viewers connect successive views (D. D. Woods 1984, summary only, unchecked);
  a stable reference frame (Apple HIG visionOS guidance, applied to the web by inference). The Heer and Robertson
  citation the awards lens used for this is a stretch (chart transitions) and is not relied on.
- **Build:** one fixed SVG or canvas layer under the content, color from the current theme variable; or one element
  (the logo mark, a horizon line) moved between section anchors by scrubbed ScrollTriggers, `power1.inOut` per segment.
- **Timing:** scrubbed with the scroll, `power1.inOut` per segment between anchors (S12); any idle drift on cycles of
  12 to 40 s [convention].
- **Cost:** low for static SVG; medium for an animated canvas.
- **Looks cheap when:** it adds noise behind body text; it moves fast; it crosses copy.
- **Cliché risk:** low.
- **Reduced motion:** static, or fades between positions. **Phone:** static.
- **Examples:** landonorris.com (topographic contour lines behind light and dark sections, observed).

## E14. Progress rail
- **Job:** orient; reward near the end. **Moment:** the mechanism, the proof, the ending (pages of 5 viewports or more).
- **Mechanism:** goal gradient: effort rose as the remaining share shrank (S41; applied to reading, *inference*); progress bars change perceived
  duration (S25, a waiting study, so an analogy for reading); a progress bar is a narrative tactic (S29).
- **Build:** `animation-timeline: scroll(root)` on `transform: scaleX()` with `transform-origin: left`; fallback
  ScrollTrigger `onUpdate` with `gsap.quickSetter`. Chapter dots via `toggleClass`. A resolution color only on the
  final segment, if the design system reserves one.
- **DOM added:** one rail element (`aria-hidden`; the page's headings carry the structure). In the page's file until
  three pages use it, then a shared component (or earlier if the page file would pass 300 lines, SKILL.md
  "Composition").
- **Timing:** scroll-linked, linear (`ease: 'none'`); chapter dots switch with a 150 to 200 ms color change
  [convention].
- **Cost:** negligible.
- **Looks cheap when:** it misstates the remaining length (deception); two progress metaphors compete.
- **Cliché risk:** low.
- **Reduced motion:** keep it (it carries information); it may step. **Phone:** keep, thin.
- **Examples:** scroll-driven-animations.style (reading-progress demo).

## E15. Live figure and change pulse
- **Job:** explain (this is live), focus. **Moment:** the proof; state change on APP.
- **Mechanism:** a change without a local motion signal is missed (S7); the motion is congruent with the meaning
  (S16); motion then rest supports comparison (S15).
- **Build:** a real metric from its source of truth (`.claude/rules/faithful-presentation.md`); tween a proxy object
  with snap and `Intl.NumberFormat`, or NumberFlow (MIT, `respectMotionPreference` true by default, no RTL or
  non-Latin digits). `font-variant-numeric: tabular-nums`. Count up once on first view, then update in place with a
  300 ms underline sweep. Format the figure by the project's number and currency rule (`[CUSTOMIZE: format rule]`).
- **Product build:** no count-up on APP. Swap the value at once (`tabular-nums`) and run the design system's
  value-change pattern (for example a 600 ms flash, inside the state-reveal ceiling; reduced: a static 150 ms fade;
  `[CUSTOMIZE: your value-change pattern]`). An admin count-up is checked against MO11 like any animated figure.
- **Timing:** count-up 1.0 to 1.8 s `arrive`; update pulse 600 to 900 ms [convention: arbitrary starting values,
  tuned by test; listed]. On APP the design system's value-change pattern applies (Product build).
- **Cost:** low.
- **Looks cheap when:** the number is fake, stale or interpolated beyond the data; proportional digits jitter; it
  recounts from 0 on every entry; vanity counters on static numbers.
- **Cliché risk:** fresh for live data; vanity count-ups are cliché.
- **Standards:** auto-updating content needs a pause, stop, hide or update-frequency control with no 5 s grace (WCAG
  2.2.2). `aria-live="off"` on the ticking node with a periodically updated accessible label, or `polite` rate-limited.
- **Reduced motion:** swap the value instantly. **Phone:** same.
- **Examples:** stripe.com (share of global GDP to eight decimals, observed); number-flow.barvian.me.

## E16. Path draw and cause chain
- **Job:** explain connection, flow and order. **Moment:** the mechanism.
- **Mechanism:** staging and causal order (S13): drawing the edge after the nodes says "A connects to B". Heer and
  Robertson warn that animation can imply causality that is not there, so the order must match the real system. The
  Michotte timing figures (reaction within 50 ms) are unverified; do not cite them.
- **Build:** DrawSVG `gsap.from(path, { drawSVG: '0%', duration: 1.2, ease: 'power1.inOut' })` or scrubbed with ease
  none; dependency-free `pathLength="1"` and `stroke-dashoffset` 1 to 0. Split multi-subpath paths; overshoot to about
  102% for Firefox. A token moving along a route: MotionPathPlugin.
- **Product build:** the dependency-free form only: `pathLength="1"` on the path and a CSS transition of
  `stroke-dashoffset` from 1 to 0 over 150 to 300 ms per stroke, on the app's tokens; DrawSVG and MotionPathPlugin
  are marketing-site only. Reduced motion: the complete diagram at once.
- **Timing:** 0.8 to 1.5 s per stroke, `move`; at most 4 or 5 links before switching to E9 [convention; listed,
  listed]. APP: 150 to 300 ms per stroke.
- **Cost:** low to medium. Stroke-dash animation repaints on the main thread; Chromium's SVG acceleration does not
  make it free.
- **Looks cheap when:** a dot shows at 0%; line weight scales with a responsive SVG (use
  `vector-effect: non-scaling-stroke`); ornamental squiggles.
- **Cliché risk:** low.
- **Reduced motion:** the complete diagram, steps highlighted by color or opacity, plus a text description.
  **Phone:** same, vertical.
- **Examples:** GSAP DrawSVG docs.

## E17. Shape morph
- **Job:** connect ("same thing, new state"). **Moment:** the peak.
- **Mechanism:** object constancy and congruence (S13, S16).
- **Build:** `gsap.to('#a', { morphSVG: { shape: '#b', type: 'rotational', shapeIndex: n } })`; find `shapeIndex`
  with `"log"` and hard-code it; `precompile` heavy art; 3.14 `smooth`. For unrelated shapes, flubber (MIT)
  `interpolate(a, b, { maxSegmentLength: 4 })` driven by a tweened value.
- **Timing:** 0.6 to 1.2 s `move` (`power1.inOut` tested, S12; `power2.inOut` steeper, *inference*), or scrubbed
  [convention; listed].
- **Cost:** low to medium (path rebuilt each frame).
- **Looks cheap when:** the shape inverts mid-tween; generic blob morphs loop; the shapes have no conceptual link.
- **Cliché risk:** generic when looping; fine when it carries meaning.
- **Reduced motion:** 200 to 300 ms crossfade. **Phone:** same.
- **Examples:** GSAP MorphSVG docs.

## E18. Particle morph
- **Job:** brand, delight: many parts forming one structure. **Moment:** the peak, once.
- **Mechanism:** common fate grouping (S9, *convention* as applied); surprise at a transformation (S6).
- **Build:** up to about 20k points in three.js `Points` with two position attributes sampled by
  MeshSurfaceSampler; the vertex shader mixes them with a per-particle delay driven by a `uProgress` uniform from a
  scrubbed ScrollTrigger. Larger counts: GPGPU (GPUComputationRenderer). Additive blending, DPR capped at 1.5, paused
  offscreen.
- **Timing:** 1.2 to 2 s power3.inOut with per-particle stagger; idle drift subtle.
- **Cost:** high (GPU, battery).
- **Looks cheap when:** particles move in lockstep; noise with no structure; additive bloom blows two accent colors
  to white on a dark ground; no poster while WebGL boots.
- **Cliché risk:** high-end, risky; a generic network of dots reads as crypto stock imagery.
- **DOM added:** one `canvas` (layout), loaded lazily behind a poster.
- **Reduced motion:** a static poster of the final shape and one caption naming the transformation; loops over 5 s
  need a pause (2.2.2). **Phone:** poster or a short video in the Lite tier.
- **Examples:** Codrops "Crafting a dreamy particle effect with Three.js and GPGPU" (19 December 2024).

## E19. Ambient field
- **Job:** brand, delight (the page is alive). **Moment:** arrival, idle.
- **Mechanism:** slow simple motion kept away from reading supports rather than carries (Apple HIG); slow linear
  motion distracts least (S3; large-layer drift itself untested); the periphery notices low-contrast motion (S5).
- **Build:** one WebGL2 fragment shader on one canvas (OGL), or pre-blurred transformed bitmaps in CSS; pause with
  IntersectionObserver and `visibilitychange`; DPR 1.5 to 2. On a light ground: a pale wash of the accent color (about
  4 to 8%), with two accent hues kept in separate zones (complementary hues such as purple and green turn brown where
  they mix). Dark variant, for accent sections: filaments on the dark ground. **DOM added:** one `canvas` (layout) and
  its pause `button` (accessibility, WCAG 2.2.2).
- **Timing:** cycles of 12 to 40 s, amplitude 2 to 4% of the layer [convention].
- **Cost:** medium for WebGL (R3F's docs say constant rendering drains batteries most, a source the fact-check
  did not open; `safety-performance.md` section 6).
- **Looks cheap when:** banding; cycles faster than about 10 s; it runs offscreen; it competes with the headline.
- **Cliché risk:** the Stripe gradient look is generic.
- **Reduced motion:** one static frame. Loops over 5 s need a pause control for everyone (2.2.2). **Phone:** static
  frame or a cheap CSS version.
- **Examples:** stripe.com (WebGL2 ribbon canvas, observed); raycast.com (grainy light beams on a canvas). Decorative
  hero shapes that pulse in a loop with no pause control are this effect without its control: MO8 FAILS them at HIGH
  and MO1 FAILS them (no change explained). Where a written project rule prescribes them, the storyboard records the
  conflict (SKILL.md step b, "When a project rule prescribes the motion"), and spec section 10 proposes the fix: static
  shapes, or a pulse that stops within 5 s.

## E20. Bounded depth parallax
- **Job:** delight (depth, "cool"). **Moment:** arrival, the question.
- **Mechanism:** differential motion is a depth cue (S47); parallax raises coolness and fun, not usability (S35); most
  people are indifferent and text on moving layers causes problems (S34); multi-speed motion is a vestibular trigger
  (`safety-performance.md`).
- **Build:** CSS `view()` timeline on `translate` (threaded where supported), or `gsap.to(layer, { yPercent: -10,
  ease: 'none', scrollTrigger: { scrub: true } })`. Background or peripheral imagery only.
- **Timing:** scroll-linked, linear; at most 2 layers, travel at most 10% of viewport height [convention].
- **Cost:** low if transform only.
- **Looks cheap when:** huge amplitudes; layer edges show; reading text moves; jitter from smooth scroll and triggers
  out of sync.
- **Cliché risk:** heavy parallax reads dated.
- **Reduced motion:** removed entirely (WCAG names parallax). **Phone:** removed (Locomotive Scroll turns parallax off
  on mobile automatically, per its README).
- **Examples:** linear.app composer, a 40 px drift inside `no-preference` and hidden below 768 px (observed).

## E21. Kinetic typography on scroll
- **Job:** brand, focus: make one claim unforgettable. **Moment:** the question, the peak.
- **Mechanism:** a new event appearing draws the eye (*inference*; S1 is a lab result that did not hold for smooth
  motion, S2); a fast-in, slow readable middle, fast-out pace. Moving text the reader must read
  while scroll pace changes is the worst scrolljacking case (S32).
- **Build:** `200lvh` step wrappers with a fixed inner stage; ScrollTrigger drives the progress of a paused timeline;
  SplitText characters; GSAP's SlowMo ease with a slow middle (technique from A. Wodniack, Codrops, 10 November 2026). DOM count
  grows with letters times layers; use canvas for long text.
- **DOM added:** `200lvh` step wrappers and one fixed stage (layout: they create the scroll distance and the frame);
  SplitText characters, reverted after the effect. In the section's own file.
- **Timing:** scroll-linked over about 2 viewport heights per step; the SlowMo ease gives a fast entry, a slow
  readable middle and a fast exit [convention: tune by test].
- **Cost:** medium to high.
- **Looks cheap when:** the word does not matter; it is information people scan; long sentences.
- **Cliché risk:** fresh at the high end when it carries meaning.
- **Reduced motion:** static large type, no pin, real HTML text. **Phone:** static large type.
- **Examples:** the Codrops demo above.

## E22. Oversized moving type behind a framed subject
- **Job:** brand: a short manifesto line with energy. **Moment:** the question.
- **Mechanism:** a still framed subject gives a focal point; moving type reads as texture (*convention*); moving text
  is hard to read (S34).
- **Build:** two rows scrubbed on `xPercent` in opposite directions, or a CSS `view()` translate; the same sentence as
  static readable DOM text; marquee copies `aria-hidden`. **DOM added:** the duplicated rows (layout, `aria-hidden`
  for accessibility).
- **Timing:** scroll-linked, `ease: 'none'`; travel about 10 to 20% of row width per viewport of scroll [convention].
- **Cost:** low.
- **Looks cheap when:** it carries text needed to decide; long sentences.
- **Cliché risk:** rising, strongly tied to the Lando Norris site.
- **Reduced motion:** rows stop. **Phone:** one static row.
- **Examples:** landonorris.com (a short message section, observed).

## E23. Velocity marquee and skew
- **Job:** delight (the page responds physically). **Moment:** the proof (a partner or logo strip).
- **Mechanism:** coupling to input gives agency (*convention*). The claim that a marquee "stays ambient" because
  continuous motion does not capture is a stretch (`science.md` folklore); traveling motion is the most distracting
  kind (S3).
- **Build:** repeating `xPercent` timeline; ScrollTrigger `getVelocity()` sets `timeScale`; skew through
  `gsap.quickTo(el, 'skewX', { duration: 0.4, ease: 'power3' })`, clamped to about 10 degrees; duplicate content and
  wrap to hide the seam. **DOM added:** one duplicate of the strip (layout, `aria-hidden`) and a pause `button`
  (accessibility, WCAG 2.2.2).
- **Timing:** base loop linear (`ease: 'none'`), 20 to 40 s per cycle; skew `quickTo` 0.4 s `power3`, settling
  to 0 when scrolling stops [convention].
- **Cost:** low.
- **Looks cheap when:** unclamped skew; unsmoothed velocity; a seam; no pause.
- **Cliché risk:** cliché; the technique dates from about 2020 (dates verdict unverified).
- **Standards:** auto-moving over 5 s needs a pause (2.2.2).
- **Reduced motion:** a static wrapped grid. **Phone:** a static grid or native swipe row.
- **Examples:** demos.gsap.com velocity-skew demo.

## E24. Scroll velocity as data
- **Job:** brand, explain, when speed is the message. **Moment:** the proof.
- **Mechanism:** direct manipulation feedback (*convention*).
- **Build:** `ScrollTrigger.create({ onUpdate: (s) => setGauge(clamp(s.getVelocity())) })` with `quickTo` smoothing.
  Only if the gauge maps to a true product property; never an invented throughput figure.
- **Timing:** `quickTo` smoothing 0.3 to 0.5 s, `power3` out; the gauge settles to rest within about 1 s of scroll
  stopping [convention].
- **Cost:** low.
- **Looks cheap when:** it skews every image (that is E23).
- **Cliché risk:** fresh.
- **Reduced motion:** a static gauge at a resting value. **Phone:** static.
- **Examples:** dash.dropbox.com/mclarenf1 (a speedometer tracking scroll velocity, cited by Webflow's 2026 trends
  piece).

## E25. Horizontal pinned gallery
- **Job:** reveal a short, genuinely sequential set. **Moment:** the mechanism (a roadmap, a timeline).
- **Mechanism:** horizontal scrolljacks were tolerated when short and low on text (S32); direction changes risk
  disorientation.
- **Build:** pin with `x: () => -(track.scrollWidth - innerWidth)`, `ease: 'none'`, `invalidateOnRefresh: true`;
  inner effects via `containerAnimation` (no pin or snap inside); visible previous and next buttons; linear DOM order
  for keyboard and screen readers. **DOM added:** the track wrapper (layout) and the previous and next buttons
  (accessibility).
- **Timing:** scroll distance about the strip width; 3 to 5 panels [convention].
- **Cost:** medium.
- **Looks cheap when:** too long; panels unreachable by keyboard; positions not recomputed on resize.
- **Cliché risk:** common.
- **Reduced motion:** a vertical stack or native `overflow-x` with scroll-snap (Lenis breaks scroll-snap).
  **Phone:** native swipe row.
- **Examples:** none verified on a studied site.

## E26. Sticky stacking cards
- **Job:** explain accumulation ("built on top of"). **Moment:** the mechanism (a real ordered build-up).
- **Mechanism:** progressive disclosure (S32, the tolerated case); spatial continuity (*convention*).
- **Build:** CSS `position: sticky; top: calc(10vh + i * 2rem)` per card; one scrubbed tween per card scaling the
  previous to about 0.94 and dimming it with an overlay (cheaper than filter). No GSAP pins (Horeca lesson).
  **DOM added:** none beyond the cards; the dimming overlay is a pseudo-element.
- **Timing:** scroll-linked, `ease: 'none'`, each card's scale-down over the scroll distance of the next card
  [convention].
- **Cost:** low to medium.
- **Looks cheap when:** unordered features; more than about 6 cards; ancestor `overflow: hidden` breaks sticky; heavy
  shadows repaint.
- **Cliché risk:** saturated (verdict unverified). Use only when the stack is the message.
- **Reduced motion:** keep sticky (native scroll), drop the scaling. **Phone:** a plain vertical list.
- **Examples:** Codrops Horeca case study (10 June 2026).

## E27. Hover-revealed media and distortion
- **Job:** delight; dense navigation that feels crafted. **Moment:** the proof (an index of partners or case studies).
- **Mechanism:** progressive disclosure on intent (*convention*; the awards lens's HIG citation for cursor-following
  media was a stretch).
- **Build:** real text links in a DOM list; `pointermove` sets CSS variables; one shared media element or one shared
  WebGL plane synced to DOM rectangles (never a context per tile); `gsap.quickTo` for x and y. Distortion: a
  displacement-map fragment shader with a `uProgress` uniform.
- **DOM added:** one shared media element or one shared WebGL plane for the whole list (layout), never one per row.
- **Timing:** 0.6 to 1.0 s in, 0.4 to 0.6 s out [convention: arbitrary starting values, tuned by test; listed].
- **Cost:** low to medium for media; medium to high for shaders.
- **Looks cheap when:** several WebGL contexts; glitch-strength displacement; blank while textures load; more than
  about 8 rows.
- **Cliché risk:** plain WebGL hover distortion dates from 2018 to 2020 (verdict unverified).
- **Reduced motion:** media appears without following the cursor; opacity hover. **Phone:** no hover; tap or
  in-view reveal.
- **Examples:** locomotive.ca (condensed serif index with card-sized canvases, observed; hover not tested).

## E28. Press feedback, springs and the magnetic action
- **Job:** reward (it heard me), delight. **Moment:** hands-on, the money moment, state change (any control).
- **Mechanism:** feedback within 0.1 s feels instantaneous (S21, S22); springs carry release velocity and retarget
  without a jerk (S24); keep motion off frequent interactions (Apple HIG). A magnetic button speeds pointing only if
  its hit area really grows (bubble cursor, T. Grossman and R. Balakrishnan, CHI 2005, abstract); otherwise it is
  feedback only.
- **Build:** press `scale: 0.97` over about 100 to 150 ms ease-out, released on the same transition; pointer-driven motion with a
  critically damped spring (bounce 0 by default, S24; 0.1 to 0.3 only where a bounce is wanted,
  `08-interaction-and-states.md` section 9; never on a value). Magnetic (MKT only): `gsap.quickTo(btn, 'x', {
  duration: 0.4, ease: 'power3' })` at 0.3 of the pointer offset on the button itself, only under `(hover: hover) and
  (pointer: fine)`; ease back with `easeReverse` or a spring. No separate offset on an inner label: SKILL.md
  "Composition" puts every hover and press state on the element the user perceives. **DOM added:** none.
- **Product build:** on the control itself, a Tailwind form such as `transition-transform
  duration-[var(--press-dur)] ease-[var(--ease-enter)] active:scale-[var(--press-scale)] motion-reduce:transition-none`
  with the app's tokens (`[CUSTOMIZE: token names]`). Name the duration: a `transition-transform` with no duration
  class falls back to Tailwind's 150 ms default, and with no ease class to Tailwind's default curve. framer
  `whileTap={{ scale: 0.97 }}` with a spring of `bounce: 0` is the alternative (Motion API). An app on CSS only:
  `transition-transform active:scale-[0.97]` with the duration and curve named. No magnetic action on any product
  screen; `gsap.quickTo` is marketing-site only. A locked primitive with its own declared press keeps it (`stack.md`
  section 7, "A locked primitive keeps its own timing"); never add a press utility on top of it, which can override a
  layered transition.
- **Timing:** press about 100 to 150 ms (S22: about 100 ms for toggles; hig's band starts at 150 ms); release on the
  same transition, or up to about 250 ms where a separate release is built [convention, by analogy to S22's exit
  timing for a popup]; springs bounce 0 (S24); magnetic `quickTo` 0.4 s `power3`.
- **Cost:** low.
- **Looks cheap when:** everything wobbles elastically; the button runs away; it is active on touch; held actions
  wait for a spring to settle. Product screens: a spinner beside the control instead of the project's busy indicator
  inside it, or one that flashes (show it after 150 to 300 ms, keep it 300 to 500 ms; `08-interaction-and-states.md`
  section 9).
- **Cliché risk:** magnetic buttons are cliché on agency sites; acceptable only barely noticeable, on one primary
  action.
- **Reduced motion:** color and outline feedback only. **Phone:** press color and a subtle scale only.
- **Examples:** WWDC23 "Animate with springs".

## E29. Cursor follower and cursor-reveal hero
- **Job:** delight. **Moment:** arrival.
- **Mechanism:** none tested. Custom cursors carry "a huge amount of usability risk" (E. W. Bailey, "Don't use custom
  CSS mouse cursors", expert opinion, unchecked).
- **Build:** a fixed `pointer-events: none` element moved by `quickTo`; never `cursor: none` outside bespoke zones.
  **DOM added:** the follower element (decorative, `aria-hidden`).
  Cursor-reveal: pointer trails into a mask texture.
- **Timing:** follower `quickTo` 0.2 to 0.4 s, `power3` out; any lag above that hurts precise clicks [convention].
- **Cost:** medium.
- **Looks cheap when:** lag hurts precise clicks; the native cursor is hidden; the ring means nothing.
- **Cliché risk:** cliché. The Lando Norris hover-to-reveal hero became a meme people recreated (OFF+BRAND., Codrops,
  2026, paraphrased) and has community clones (unverified).
- **Reduced motion:** native cursor; static composite image. **Phone:** does nothing on touch, so content must never
  depend on it.
- **Examples:** landonorris.com hero.

## E30. Text scramble
- **Job:** brand (computed, cryptographic). **Moment:** the proof (an address, a hash).
- **Mechanism:** a decryption metaphor (*convention*).
- **Build:** `scrambleText: { text, chars: '0123456789abcdef', revealDelay: 0.2, speed: 0.4, tweenLength: false }`;
  monospace or tabular font; final text in `aria-label`, animating node `aria-hidden`. **DOM added:** none beyond the
  text node's own element.
- **Timing:** 0.6 to 1.2 s, once [convention: arbitrary starting value].
- **Cost:** low.
- **Looks cheap when:** default uppercase glyphs over hex; proportional font jitter; every heading scrambles; loops.
- **Cliché risk:** cliché, especially in crypto and tech (verdict unverified); a hype signal to avoid outside real
  hashes and identifiers.
- **Reduced motion:** final text immediately. **Phone:** same.
- **Examples:** GSAP ScrambleText docs.

## E31. Preloader overture
- **Job:** brand; ask for sound consent once. **Moment:** arrival (before it, only when heavy assets must load).
- **Mechanism:** anticipation (Lasseter); a real progress value (S25). It delays the first frame judged at 17 to 50 ms
  (S26, S27, static screenshots; *inference* for a preloader) and LCP; Apple HIG: never make people wait for animation.
- **Build:** a styled static shell in the HTML (logo on the page ground); real progress from loaders, displayed value never
  moving backwards; the last frame hands into the hero; a session flag skips it on a repeat visit; `aria-live` progress, a
  skip link, never autoplayed audio.
- **Timing:** under about 1.5 s beyond the real load, or none [convention: an arbitrary ceiling, tuned by test].
- **Cost:** low itself; high opportunity cost, and a symptom of a heavy page.
- **Looks cheap when:** the counter is fake; it runs on every navigation; it sticks at 99%; a white flash before it.
- **Cliché risk:** common on studio sites.
- **Reduced motion:** static logo and progress text. **Phone:** none; render content.
- **Examples:** unseen.co (a sound-consent choice with an equal no); immersive-g.com (percentage and a sound
  prompt); landonorris.com (a branded preloader).

## E32. Grain overlay
- **Job:** brand (material), and breaks banding in gradients. **Moment:** arrival, idle.
- **Mechanism:** dithering breaks color bands (*convention*).
- **Build:** a pre-rendered noise PNG or WebP (from SVG `feTurbulence`, `stitchTiles="stitch"`) tiled on a pseudo-
  element with `overlay` or `soft-light`; never a live full-viewport filter. Blend modes differ between Blink and
  WebKit; test both. On a light hero, a noise layer with `mix-blend-overlay` over the ground; on dark accent sections,
  noise at about 3% opacity [convention]. **DOM added:** none (a pseudo-element).
- **Timing:** static; if animated at all, step the grain at no more than a few frames a second and stop it under
  reduced motion [convention].
- **Cost:** low when static.
- **Looks cheap when:** heavy grain; swimming noise; filter re-rasterised every frame.
- **Cliché risk:** neutral default.
- **Reduced motion:** static grain kept; any grain animation stops. **Phone:** static.
- **Examples:** CSS-Tricks "Grainy gradients" (13 September 2021).

## E33. Dither or ASCII shader texture
- **Job:** brand, if digital material fits. **Moment:** arrival, idle.
- **Mechanism:** complexity was judged at 17 ms on static screenshots (S27; *inference* for a shader field); keep the
  field low contrast so the first frame stays simple.
- **Build:** fragment shader with a 4 by 4 Bayer threshold; pointer and time uniforms; paused offscreen. Fresh only
  if the dots encode real data.
- **Timing:** idle animation on cycles of 12 s or longer; pointer response through 0.3 to 0.5 s smoothing
  [convention].
- **Cost:** low to medium (described as one of the lightest interactive backgrounds, Codrops, July 2025).
- **Looks cheap when:** a filter over photos for vibe; competitors already use it.
- **Cliché risk:** peaked 2025 to 2026, saturating (the wave was confirmed in Codrops' 2025 review; saturation verdict
  unverified).
- **Reduced motion:** one static frame; check text contrast against the brightest state. **Phone:** static.
- **Examples:** Codrops "Building a real-time dithering shader" (4 June 2025).

## E34. Liquid glass
- **Job:** delight. **Moment:** hands-on (at most one floating control).
- **Mechanism:** material metaphor (*convention*). Apple introduced Liquid Glass on 9 June 2025 (verified).
- **Build:** SVG `feDisplacementMap` with `backdrop-filter`, frosted fallback. Refraction reportedly works fully only in
  Chromium (community posts, unverified).
- **Timing:** hover or state change 200 to 300 ms ease-out; refraction otherwise static [convention].
- **Cost:** medium to high (backdrop filters).
- **Looks cheap when:** used as a brand system; text over moving refraction. A static frosted card
  (`backdrop-filter: blur()` on a translucent ground) is a separate pattern; how far glass goes is a brand decision
  for the project owner.
- **Cliché risk:** reads as an Apple imitation.
- **Reduced motion:** a solid surface. **Phone:** solid surface.
- **Examples:** Frontend Masters blog post on the technique.

## E35. Bento that assembles
- **Job:** reveal a feature summary. **Moment:** the proof (a feature summary).
- **Mechanism:** a low-complexity, typical layout was liked at first glance (S27, static screenshots); that the
  assembly delays that judgement is *inference*.
- **Build:** a static bento. If it must move, one 300 ms opacity and `y` pass on first view.
- **Timing:** if moved at all, one pass of 300 ms `power3.out`, stagger at most 150 ms total, once [convention].
- **Cost:** low.
- **Looks cheap when:** tiles fly in as the hero.
- **Cliché risk:** saturated (low-confidence source).
- **Reduced motion and phone:** static.
- **Examples:** none verified.

## E36. Interactive illustration (Rive)
- **Job:** explain by poking; delight. **Moment:** hands-on, the mechanism.
- **Mechanism:** a change that follows the reader's own input makes cause and effect visible (*convention*); representational animation
  helps (S17).
- **Build:** `@rive-app/webgl2` via `next/dynamic`; state machine inputs fed by ScrollTrigger progress or pointer;
  `cleanup()` on unmount; self-hosted WASM; a static poster in the HTML; a `reducedMotion` input that jumps to end
  states.
- **Timing:** set by the Rive state machine; transitions inside it follow the page's easing family, 200 to 400 ms
  for state changes [convention].
- **Cost:** high payload (about 89.7 KB gzip of JS: Bundlephobia whole-package figure for v2.59.0, 89,668 bytes, read
  by the evidence critic on 11 December 2026; plus WASM),
  efficient once loaded. **DOM added:** one `canvas` (layout) and a static poster.
- **Looks cheap when:** used in the hero without a poster; when SVG and CSS would do; beside dotLottie on one page.
- **Cliché risk:** low.
- **Reduced motion:** static end states or the poster. **Phone:** the same file at lower resolution, or poster.
- **Examples:** landonorris.com ships a Rive transitions script (observed).

## E37. Hands-on tool and martini glass
- **Job:** reward, explain: belief becomes personal. **Moment:** hands-on (after the peak).
- **Mechanism:** a guided story that opens to exploration (S29); people value what they finish (IKEA effect,
  M. I. Norton, D. Mochon and D. Ariely, Journal of Consumer Psychology 22(3), 2012, unchecked); interactivity
  counters fleetingness (S16).
- **Build:** at the end of a pinned sequence, disable that one trigger instance (`st.disable()`, never the static
  `ScrollTrigger.disable()`); the visual becomes a small finishable tool; numbers tween to new values; Flip for layout
  changes. An existing calculator or tool is the candidate (`[CUSTOMIZE: your tool, if any]`); every figure from its
  source of truth, nothing gated behind an email or an account sign-up (forced action, S44).
- **Timing:** value tweens 300 to 600 ms; debounce recalculation about 150 ms [convention].
- **Cost:** low to medium.
- **Looks cheap when:** hard or multi-step; estimates the product will not honor.
- **Cliché risk:** low.
- **Reduced motion:** instant value changes. **Phone:** same tool, stacked.
- **Examples:** wise.com (home-page calculator with rate, fees and arrival, observed); ciechanow.ski/mechanical-watch
  (reader-driven models with a global pause).

## E38. Designed stillness and the ending
- **Job:** reward, focus. **Moment:** the money moment (any commitment), the ending.
- **Mechanism:** remembered experience leans on the peak and the end (S37; equivocal in interfaces, S38); fluency and
  predictability (S28); friction lowers judgement of the whole (S43); Vercel shipped zero running animations after load
  (observed), the restraint pattern.
- **Build:** near every call to action, short predictable transitions only (color states 150 to 250 ms, press as E28),
  no surprise, no playful physics, the secondary path equally honest. At the end, the page's motifs come to rest
  (ease out to a still state) and ambient loops switch off; a resolution color appears on the final action if the
  spec reserves one. No exit-intent modal, nag or celebratory burst for something not done.
- **Product build:** CSS transitions on color states (the app's short duration token and its curve) and the press
  of E28; no closing rest, and no new idle loop on a product screen. A locked primitive whose hover runs longer than
  the chrome ceiling is recorded with its owner-decision entry as the fix path, never copied and never shortened
  outside a change to that primitive. A decorative texture that drifts at rest fails MO8 and MO1: name it in the
  motion table rather than adding to it, or still it per surface (`stack.md` section 7, "Still per surface").
- **Timing:** color states 150 to 250 ms ease-out, press as E28; the closing rest eases out over about 1 s with `arrive` (listed)
  [convention].
- **Cost:** saves cost.
- **Looks cheap when:** the CTA pulses repeatedly (nagging, S44); the "accept" option is animated while the
  alternative is muted (interface interference, S44).
- **Cliché risk:** none.
- **Reduced motion and phone:** identical resolved state.
- **Examples:** vercel.com (stillness, observed); igloo.inc (camera journey into footer particles as the closing beat,
  case study).
