# Safety and performance: the gates every motion passes

This file holds the standards, the vestibular triggers, the reduced-motion contract, capability gating, the numeric
budget and the test procedure. Limits tagged **[standard]** come from WCAG or Core Web Vitals and take no exception.
Limits tagged **[convention]** are this skill's engineering thresholds: tune them by testing, and declare an exception
in the spec when one is exceeded (`.claude/skills/design-director/references/critique-rubric.md` section 6). Science
IDs (S1 to S47) point to `science.md`.

On every surface, marketing pages included, `.claude/rules/hig-design-principles.md` sections 3 and 10 and its WCAG
2.2 AA floor are **Rule** and stand over anything here: 150 to 300 ms for most transitions, ease-out on enter and on
exit (the easing hig section 10 hands to `.claude/skills/frontend-design-system/references/08-interaction-and-states.md`
section 9), motion only to explain a change, nothing essential waiting on an animation, reduced motion as a hard switch.
On product screens this skill proposes three ceilings for the project's design canon to adopt
(`[CUSTOMIZE: path to your design-system canon]`): under 400 ms for chrome, under 600 ms for a state reveal, and no
parallax. Whether longer MKT story durations are the "not most" case of hig section 10 is a reading this skill takes
(list each one in the storyboard, SKILL.md step e) and the project owner confirms in the owner-decision list
(`[CUSTOMIZE: path to your owner-decision list]`).

## 1. WCAG 2.2 criteria that govern motion

| Criterion | Level | What it requires | Applies to |
|---|---|---|---|
| 2.2.2 Pause, Stop, Hide | A | Moving, blinking or scrolling content that starts automatically, lasts more than 5 s and is shown alongside other content needs a pause, stop or hide control, unless essential. **Auto-updating** content that starts automatically and sits beside other content needs a pause, stop, hide or update-frequency control with **no 5 s threshold**. Understanding 2.2.2, note 4: a preload or similar animation is essential only "if interaction cannot occur during that phase for all users" (W3C wording), and if showing no progress could make the content look frozen or broken; its worked example is a loader that is the only content. A busy indicator that ends within 5 s passes in any case; this skill reads a busy indicator inside a working control as essential past 5 s while the flow waits on the action, although in a dialog Cancel and close usually stay operable, which weighs against that reading (the project owner confirms it). Idle drift, such as a decorative texture that animates at rest on buttons or cards, is never essential | Ambient hero video, marquees, logo strips, looping shader fields, looping decorative hero shapes, auto-advancing presentations, live figures and tickers |
| 2.3.1 Three Flashes or Below Threshold | A | Nothing flashes more than three times in any one second unless below the general and red flash thresholds. General flash: opposing changes in relative luminance of 10% or more of maximum, darker state below 0.80. Red flash: saturated red, R/(R+G+B) of 0.8 or more with a chromaticity difference above 0.2. Small-area allowance: a combined area of no more than 0.006 steradians (about 341 by 256 px at a 1024 by 768 viewport) | Section transitions, theme flips, glitch effects, strobing particles |
| 2.3.3 Animation from Interactions | AAA | "Motion animation triggered by interaction can be disabled, unless the animation is essential to the functionality or the information being conveyed." Color and opacity changes are not motion unless they change perceived size, shape or position. **The editorial erratum of 27 June 2025 removed the exclusion for blur: blur now counts as motion.** Parallax and movement added to scrolling are named examples of non-essential motion; reactions include dizziness, nausea and headaches, sometimes needing bed rest | Every scroll-linked or interaction-triggered effect |
| Conformance requirement 5, non-interference | All levels | 2.2.2 and 2.3.1 (with 1.4.2 and 2.1.2) apply to **all** content on the page, including content not relied on for conformance. A decorative WebGL hero or marquee cannot be excluded from a conformance claim | Everything decorative |

Where a written project rule prescribes a loop with no control (for example decorative hero shapes that pulse
forever), the storyboard records "conflict: <owner-decision entry>" on its Pause controls line (SKILL.md step b and
gate 4). That is a recorded conflict, not an exception: a [standard] limit takes none, so MO8 still FAILS the loop at
HIGH and names the owner-decision entry as its fix path.

Sufficient techniques for 2.3.3: C39 (CSS `prefers-reduced-motion`), SCR40 (the same query in JS, which is what
`gsap.matchMedia()` does), and a site-level setting that prevents animation. The C39 test is binary: with the OS
setting on, every interaction-triggered motion is either essential or suppressed. 2.3.3 is AAA, so most legal
baselines (AA) do not require it; award-level scroll work is exactly what it describes, so this skill treats it as
the target. 2.3.2 (AAA, no small-area allowance) was not verified in the research and is not cited here.

Apply it to the project's own colors (arithmetic): compute R/(R+G+B) for each saturated brand color. Below 0.8 it
cannot trigger the red flash rule (pure red, #FF0000, gives 1.0; a mid purple such as #7A3FD0 gives 122/393 = 0.31).
A full-screen cut from a near-black accent section to white and back is one general flash; more than three such pairs
in any one second fail 2.3.1.

Sources: W3C Understanding documents for SC 2.2.2, 2.3.1 and 2.3.3, technique C39, and the WCAG 2.2 errata, all
confirmed by the fact-checkers.

## 2. What triggers vestibular symptoms

| Trigger | Example on a marketing page | Source |
|---|---|---|
| Scaling or zooming large areas (suggests moving through space) | Full-screen zoom-through, camera dolly into a scene, large frame takeover | J. Craig, "Responsive design for motion", WebKit blog, 15 May 2017; MDN `prefers-reduced-motion` |
| Spinning or vortex motion | A rotating galaxy of particles, a spinning token | Craig 2017 |
| Multi-speed or multi-directional movement | Parallax layers, sideways motion during vertical scroll | Craig 2017; V. Head, "Designing safer web animation for motion sensitivity", A List Apart (updated 2020); WCAG 2.3.3 |
| Plane shifting and 2.5D tilts | Large tilt cards, perspective flips of big panels | Craig 2017 |
| Peripheral constant motion | Drifting particles beside body copy | Craig 2017 |
| Motion across a large share of the viewport | Full-screen wipes; Head calls large-space motion "most apt" to trigger | Head |
| Scroll that does not match input | Scrolljacking, altered rate or direction | Head; S32 |
| Animating into and out of blur; depth changes on the z-axis | Blur-in reveals | Apple HIG Accessibility (unchecked by the fact-checkers); WCAG erratum on blur |

Craig's balance point: remove the triggers, not all motion; over-reducing makes a site "unnecessarily boring", and
essential motion gets a simpler alternative, not deletion. Pinch zoom by the reader is fine. MDN defines the preference
as a request to remove, reduce or replace motion; its own example swaps a scaling pulse for an opacity dissolve.

## 3. The reduced-motion contract

Active when `(prefers-reduced-motion: reduce)` matches or the on-page switch (section 4) is on.

**Removed:** scroll-linked transforms, parallax, pins (show the beats as stacked static frames with captions),
smooth scroll, WebGL and shader loops (a poster frame), autoplay video (a poster plus a play button), scale and blur
transitions, camera moves, velocity effects, cursor followers, character staggers and scrambles.

**Kept:** opacity and color transitions of 200 ms or less (convention: inside hig's 150 to 300 ms, and short enough
that a fade never hides content for long), focus and hover color changes, state feedback, the
progress rail (it carries information; it may step instead of glide), video the reader started, the final state of every
scene and every word of copy.

**Authoring rules:**
1. **No motion first.** Put keyframes and transitions inside `@media (prefers-reduced-motion: no-preference)` so a
   forgotten rule fails safe (C39; M. Barker, "Respecting users' motion preferences", Smashing Magazine, 21 October
   2021, title verbatim). Stripe ships this pattern; Linear gates its composer parallax this way but not its frame
   takeover (observed 11 December 2026, `inspiration-library.md`).
2. **One gate in JS.** Every GSAP effect is created inside `gsap.matchMedia()` with a `reduce` condition; anything
   made inside reverts automatically when the condition changes, and `gsap.matchMediaRefresh()` re-runs after the
   on-page switch toggles.
3. **Do not download what will not run.** Motion libraries (ScrollTrigger plugins, Lenis, three.js, Rive) are
   imported dynamically only inside the full or lite branch.
4. **Replace, do not delete.** Each storyboard scene names its reduced version: what the reader sees instead and
   which fact it still carries.
5. **No blur substitutes.** Blur counts as motion since the 2025 erratum; use opacity.
6. **Lenis** disables smoothing itself under reduced motion (`respectReducedMotion` defaults to true; programmatic
   scrolls jump); still do not create it in the reduce branch.

## 4. Capability gating: four motion tiers

| Tier | Who gets it | What they see |
|---|---|---|
| Full | No reduced-motion preference, fine pointer, at least 1024 px wide, GPU tier 2 or 3, no Save-Data | Everything in the storyboard, at most one GPU layer |
| Lite | No reduced-motion preference, coarse pointer or narrower screens, GPU tier 0 or 1 or an unknown tier, or Save-Data | CSS and transform reveals, discrete beats instead of pins, posters instead of canvases |
| Reduced | Reduced-motion preference or the on-page switch | Section 3 |
| Static | No JS, or a run that failed | The server-rendered final frames; must read completely (checked from source, F: `measure-page.mjs` cannot turn JS off) |

```ts
const mm = gsap.matchMedia();
mm.add({
  full: '(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 1024px)',
  lite: '(prefers-reduced-motion: no-preference) and (pointer: coarse), (prefers-reduced-motion: no-preference) and (max-width: 1023px)',
  reduce: '(prefers-reduced-motion: reduce)',
}, (ctx) => { /* branch on ctx.conditions; dynamic-import heavy modules only in full */ });
```

Inside the `full` branch, await the GPU tier before creating any canvas; a tier of 0 or 1, an unknown result or
Save-Data builds the Lite version instead.

GPU tier: `detect-gpu` (pmndrs) tiers by benchmark data: 0 means no WebGL, a blocklisted GPU or under 15 fps;
1 means 15 fps or more; 2 means 30 or more; 3 means 60 or more. It reports a FALLBACK guess and a failed benchmark
fetch. Its README advises a non-WebGL experience **for tier 0**; dropping tier 1 and unknown results to Lite is this
skill's policy [convention], not the library's advice. Also check `navigator.connection?.saveData`.

**On-page switch:** a `<button role="switch" aria-checked>` in the header or footer writes the choice to storage and
sets `<html data-motion="reduce">`, which CSS honors beside the media query; it then calls
`gsap.matchMediaRefresh()`. It adds to the OS setting and never overrides a reduce preference (Barker; Head; WCAG
2.3.3 third technique).

## 5. Rendering rules

- Animate `transform` and `opacity`. In web.dev's DevTools demo, animating top and left dropped about 50% of frames
  against about 1% for transform (one demo, not a study; K. Basques and R. Andrew, "How to create high-performance CSS
  animations", web.dev).
- Chromium accelerates transform, opacity and filter; SVG animations are accelerated from Chromium 89.
  `clip-path` and `background-color` were "slated" for acceleration; that it shipped is unverified, and a WebKit
  engineer stated clip-path does not run on the compositor. **Budget clip-path, filter, gradients and stroke-dash
  (DrawSVG) as paint cost on the main thread.**
- `will-change`: sparingly and only after measuring a problem; for elements that change occasionally, set it just
  before and remove it after (web.dev; MDN calls it a last resort). An ancestor with transform or will-change breaks
  `position: fixed` and so breaks pinning (GSAP docs).
- Layers cost GPU memory and upload bandwidth; aim for about 4 to 5 ms of compositing per frame during scroll (web.dev,
  "Stick to compositor-only properties and manage layer count").
- Lighthouse "Avoid non-composited animations" flags animations that jank on low-end phones; composited animations do
  not count toward layout shift.
- `content-visibility: auto` skips offscreen work but breaks ScrollTrigger's position math: use it only below the
  last pin.
- Pause offscreen and hidden work: IntersectionObserver around every loop, canvas and video; a `visibilitychange`
  handler that pauses everything. Browsers stop requestAnimationFrame in background tabs, but loops on timers, video
  and some players do not always stop (MDN Page Visibility API). WebKit engineers: "Drive CPU usage to zero in idle";
  declarative CSS animation is more efficient than script (B. Poulain and S. Fraser, "How web content can affect
  power usage", WebKit blog, 27 August 2019).
- Device pixel ratio: fill cost scales with its square (DPR 3 is 9 times the pixels of DPR 1). Cap it.
- Downloading and parsing JS and CSS is a large share of phone browser energy (N. Thiagarajan et al., "Who killed my
  battery", WWW 2012; abstract only, 2012 hardware).

## 6. The numeric budget for a cinematic marketing page

### Core Web Vitals (mobile, 75th percentile, field data)
- LCP 2.5 s or less [standard]; target 2.0 s [convention: 20% headroom under the standard for field variance]. Chromium ignores paints at opacity 0 (Chrome 86 changelog),
  so a hero headline or image that fades up from 0, or waits behind a preloader, records LCP only when visible
  (*inference* from the rule). **The LCP element is never animated from opacity 0.** The one recorded case: where a
  written project rule prescribes a hero entrance from opacity 0, the storyboard writes "LCP element: <element>,
  conflict: <owner-decision entry>" and passes gate 5 as a recorded conflict; MO2 then defers to that rule (SKILL.md
  step b, "When a project rule prescribes the motion").
- INP 200 ms or less [standard]; target 150 ms [convention: 25% headroom, because scrubs and WebGL compete with input]. Scrubbed timelines, large split-text DOMs and WebGL frames
  on the main thread compete with input. No long task over 50 ms during interaction.
- CLS 0.1 or less [standard]; target 0.05 [convention: half the line, because shifts during scroll count]. Shifts during scroll count (scroll is not input); shifts
  within 500 ms of a tap or keypress do not. Animate transform, reserve space for canvases, video and late fonts.
- Lab: zero entries under "Avoid non-composited animations".

### Frame and payload
- 16.7 ms per frame at 60 Hz, 8.3 ms at 120 Hz (arithmetic); compositing about 4 to 5 ms during scroll.
- At most 6 to 8 promoted layers at once [convention: an arbitrary starting value, tuned by test; layers cost GPU
  memory and upload].
- Motion JS loaded after LCP, never in the Reduced or Static tiers.
- At most **one high-cost effect per page** (WebGL scene, image sequence, shader field) [convention]; it carries a
  static poster for the first frame.
- Reference only, not a target: award-winning studio sites shipped 1.1 to 2.96 MB of uncompressed JS before video
  and textures (observed 11 December 2026; `inspiration-library.md`). This skill does not copy that weight.

### WebGL (Full tier only)
- One canvas per page; DPR capped at 1.5 on phone-class devices and 2 on desktop [convention: fill cost scales with the
  square of DPR, so 1.5 fills 2.25 times the pixels of DPR 1 against 9 times at DPR 3; 2 matches most desktop
  screens]; step down when fps falls below 50 for 2 s [convention: an arbitrary starting value; below 50 is visibly
  short of 60, and 2 s ignores a single hitch], for example with React Three Fiber's PerformanceMonitor.
- Draw calls: R3F docs advise under about 1,000, ideally a few hundred; this skill caps at 200, instanced
  [convention: the low end of R3F's few-hundred guidance, leaving room for phones].
- Render only while in view; render on demand when idle (R3F: constant rendering drains batteries most).
- Stay on WebGLRenderer; three.js calls WebGPURenderer experimental.

### Vestibular [convention, built on section 2 and S46; no measured threshold exists]
- No single scroll-linked or ambient motion covers more than about 40% of the viewport; no full-viewport parallax.
- Parallax: at most 2 speed layers, travel at most 10% of viewport height per pass, never behind body text, never on
  phones.
- Scale: no full-viewport zoom-through or camera dolly; an element wider than half the viewport scales within 0.9 to
  1.1 [arbitrary starting value: plus or minus 10%, the same bound as the parallax travel cap] (a frame takeover that
  settles from a small inset is the one named exception, and it is removed under reduced motion).
- Rotation: no continuous spinning of large elements; hover tilt of 6 degrees or less [arbitrary starting value: small
  enough to read as a tilt, not the plane shift Craig names as a trigger].
- Direction: scroll-linked motion follows the scroll axis by default; at most one short horizontal section on desktop,
  none on phones.
- Pins: at most 1 pinned beat per page, at most 2 viewport heights of scroll, none above the fold, navigation
  visible throughout (two pins, with a plain-scrolling screen between them, is an option a project owner may adopt
  and record). No study fixes a count: the research lenses' "at most 2" is a convention or a
  budget drawn from S32, which gives no count; S32 tolerates a scrolljack only when it is short and mixed with normal
  scrolling; and E8 is "use once" and high cost (one high-cost effect per page, "Frame and payload" above). (The
  awards lens observed runways of 2.5 and 3 viewports on Apple and Terminal Industries; two examples are not a rule.
  This skill's lower cap is a choice.)
- Text: nothing the reader must read moves while they scroll (S32, S34).
- Reveal once; nothing replays on scroll-up (S33, S34).

### Flash and autoplay [standard]
- No large-area luminance reversal faster than 3 per second; a CSS or GSAP yoyo on a large area never has a period
  shorter than about 333 ms.
- Every autoplaying or looping element longer than 5 s beside content has a visible, keyboard-operable pause; every
  auto-updating figure has a pause or update-frequency control regardless of duration.

## 7. Test procedure

Run from a folder whose `node_modules` holds Playwright (the app under test, usually). Write each run into its own
folder outside the repository. `D` below is the path from that folder to the repository's
`.claude/skills/design-director/scripts`, for example `D=../../.claude/skills/design-director/scripts`
(`[CUSTOMIZE: your app folder]`).

| Step | Command or action | What it proves |
|---|---|---|
| 1 | `node $D/selftest.mjs; echo "EXIT=$?"` | The measuring script works |
| 2 | `node $D/measure-page.mjs <url> --motion reduce --out <dir>-reduce` and the same with `--motion no-preference` (1280 by 900, the default) | MO3 (replaces C17 when a storyboard exists) |
| 3 | For each storyboard beat: `node $D/measure-page.mjs <url> --mode screen --scroll-to <absolute px from the capture table> --motion no-preference --out <dir>-beat-N` | MO4: the rest frame of each beat (`review-checks.md` section 2 on offsets and capture timing) |
| 4 | `--device "iPhone 13"`, `--device "Pixel 7"`, `--device "iPhone SE"` runs, both motion settings | The phone versions: no pin, no horizontal section, no hover-only content |
| 5 | Lighthouse on the built page (verifier, advisory A1) | No non-composited animations; LCP and CLS within budget in the lab |
| 6 | DevTools performance trace on a mid-range Android, 60 s of scrolling | Frame rate, long tasks over 50 ms, main thread idle after scrolling stops and in a background tab |
| 7 | Toggle the OS setting and the on-page switch mid-session | `matchMedia` branches revert and rebuild without a reload |
| 8 | Flash check of every hard cut and theme flip (PEAT, which web.dev recommends) | 2.3.1 |
| 9 | Keyboard pass: pause controls reachable, focus order intact through pins and horizontal sections | 2.2.2, 2.1.1 |

Steps 5 to 9 are not critic captures. Steps 5, 8 and 9 are advisory rows for the verifier (`review-checks.md`
section 4). Steps 6 and 7, and anything about real frame rate, battery, heat or a real phone's GPU, are
**UNMEASURED** by the critic (emulation cannot see them, rubric section 7) and go to the verifier as MO14 and MO15.

### Measure in the field
No public figure says how many visitors have reduced motion on. Log as analytics dimensions: the
`prefers-reduced-motion` share, the GPU tier, the share of sessions in each motion tier; segment field Core Web Vitals
by tier. For scale only: the Web Almanac 2024 found a `prefers-reduced-motion` query on 49% of desktop and 50% of
mobile home pages (34% of mobile in 2022), which measures presence, not quality.

## 8. Open items
- Whether the European Accessibility Act and EN 301 549 apply to a given project's audience is a legal question for
  counsel and may change scope (`[CUSTOMIZE: your accessibility obligations]`).
- Whether Firefox runs scroll-driven animations off the main thread is not documented in the research.
