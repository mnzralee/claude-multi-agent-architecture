# Stack: what to build motion with, per app

Two stacks, one per kind of surface. Sections 1 to 6 are the marketing site (MKT): a recommended layered stack for a
React and Next.js site, when to add each optional layer, integration gotchas, licenses, bundle costs and what never to
combine. The discipline is stack-agnostic; the examples use the most common stack. Section 7 is the product apps (APP,
DLG, ADM, CAP), which keep their own engine. Facts are from official docs, changelogs and registries fetched for the
research dossier (11 December 2026) and confirmed by the fact-checker unless marked otherwise.

**Dates in 2026 rest on one check.** The Firefox 159 date, the Next.js guide of 16 November 2026, the Baseline dates and
the Safari 26.4 date were confirmed by one fact-check pass; a second review could not re-open them. Re-open each
before quoting it to the project owner.

**Sizes, two methods.** GSAP figures are gzip -9 of the jsDelivr minified UMD files, re-measured by the fact-checker.
Every other figure marked "Bundlephobia" is that site's whole-package gzip figure, read on 11 December 2026 by the
stacks lens: it ignores tree shaking, leaves out WASM fetched separately and was not re-measured. Neither is what the
Next.js build ships; check with the bundle analyzer.

## 1. Record what the app has today

Before a storyboard names a layer, fill this table from the lockfile and the source, not from a design document
(a design document and the lockfile disagreeing is common; the lockfile is the truth):

| Item | Value | Why it matters |
|---|---|---|
| Framework | `[CUSTOMIZE: next version from the lockfile]` | Route transitions and server rendering differ by version |
| `react` | `[CUSTOMIZE: installed version]` | `<ViewTransition>` needs React 19.3 or later (section 2, layer 3) |
| `gsap` | `[CUSTOMIZE: installed version and the package.json floor]` | `easeReverse` needs 3.15; a floor of `^3.13.0` can resolve 3.13 on a fresh install even when 3.15 is installed today, so raise the floor to `^3.15.0` before relying on it |
| `@gsap/react` | `[CUSTOMIZE]` | `useGSAP` |
| GSAP registration module | `[CUSTOMIZE: path, for example src/lib/gsap.ts]` | Register every plugin once there, never in a component |
| Reduced motion today | `[CUSTOMIZE: where timelines branch on prefers-reduced-motion]` | The base to build on (`gsap.matchMedia()` with a `no-preference` branch is the right one) |
| Not installed | `[CUSTOMIZE: for example Lenis, Motion, three.js, Rive, Lottie]` | Each is an addition the spec must justify |

**A common document error.** A design document that says CSS scroll timelines reached full browser support early in
2026, or recommends a second animation engine for components, is wrong on both counts: MDN marks scroll-driven
animations Baseline 2026, newly available since October 2026 (Firefox 159), and adding Motion beside GSAP is a "do
not combine" (section 6). Correct the document; this file wins for motion.

## 2. The layers

| Layer | What | When | Owns |
|---|---|---|---|
| 0 | The static first frame | Always | The server-rendered paint looks finished with no JS. Above the fold, animate only from a visible state or secondary elements; hidden start states only below the fold (`safety-performance.md` section 6) |
| 1 | Native CSS: scroll-driven animations, transitions, `@keyframes` | Default for simple reveals, the progress rail, light parallax, the frame takeover | Gated by `@supports` and `prefers-reduced-motion: no-preference` |
| 2 | GSAP: the one choreography engine | Pins, scrubs with labels, staged timelines, SplitText, Flip, MorphSVG, quickTo | Everything sequenced |
| 3 | React `<ViewTransition>` | Route morphs between pages | Only after React 19.3 is in the lockfile |
| 4 | Smooth scroll (Lenis) | Only when a WebGL layer needs scroll sync, or a heavy scrub scene needs wheel smoothing | Desktop fine pointer only; never under reduced motion; default is **none** |
| 5 | One vector runtime | Rive if the piece is interactive; dotLottie if it only plays back | One per page |
| 6 | At most one GPU layer, lazy, behind a poster | OGL for a single-shader field; three.js (or React Three Fiber) only for a real 3D scene | Full tier only |

### Layer 1: CSS scroll-driven animations

- `animation-timeline: scroll()` follows a scroller's progress; `view()` follows an element crossing the viewport;
  `animation-range` bounds the phase.
- Support: Chrome and Edge 115, Safari 26, Firefox 159 (shipped 27 October 2026, on by default; MDN Firefox 159
  release notes). MDN: Baseline 2026, newly available. Newly available means only the latest versions, so it is
  progressive enhancement and the content must be complete without it.
- Safari 26.4 (24 March 2026) added threaded scroll-driven animations. Chromium runs transform and opacity on the
  compositor. Whether Firefox threads them is not documented in the research.
- Chrome's guidance: animate only transform and opacity; feature-detect
  `@supports ((animation-timeline: scroll()) and (animation-range: 0% 100%))`; fall back to IntersectionObserver, not
  the scroll-timeline polyfill ("not feature complete"); declare `animation-timeline` **after** the `animation`
  shorthand, which resets it; Firefox needs a non-zero duration.
- Evidence of benefit is thin: a Chrome case study showed a scroll-event progress bar going "janky and sluggish" under
  a synthetic busy loop while the CSS version stayed smooth (no frame rates or devices reported); NRK measured 0.16 ms
  against 1 ms per task at 6x CPU slowdown (one DevTools trace, one site; Chrome for Developers, 26 February 2025).
- Scroll-triggered (time-based, fired at an offset) animations, `animation-trigger`, were announced for Chrome 145;
  shipping and other engines are unverified. Treat as Chromium-only.

```css
@supports ((animation-timeline: view()) and (animation-range: 0% 100%)) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: rise linear both;
      animation-timeline: view();          /* after the shorthand */
      animation-range: entry 0% cover 30%;
    }
    @keyframes rise { from { opacity: 0; translate: 0 24px; } }
  }
}
```

### Layer 2: GSAP

- **License.** Free for everyone, including commercial use and every former Club plugin (SplitText, MorphSVG,
  ScrollSmoother, Flip, DrawSVG, ScrambleText), since GSAP 3.13 (29 April 2025) under the "Standard No Charge" license.
  Prohibited: no-code visual animation builders that compete with Webflow's, reverse engineering to build a competing
  product, removing notices. AI-generated GSAP code is allowed (license FAQ). It is not open source and Webflow controls
  it. A marketing site is clearly allowed.
- **Releases.** 3.13: SplitText rewrite (`mask`, `autoSplit` with `onSplit`, `aria: "auto"`, `smartWrap`, about half
  the size); tween to a named CSS variable. 3.14 (8 December 2025): MorphSVG `smooth`. 3.15 (13 April 2026):
  `easeReverse` (a separate ease when the playhead runs backwards, so scroll-back does not play a mirrored ease-in);
  `yoyoEase` deprecated.
- **Sizes**, gzip -9 of the jsDelivr minified UMD files, re-measured by the fact-checker: core 28.4 KB, ScrollTrigger
  18.0, Flip 9.7, MorphSVG 9.5, ScrollSmoother 5.5, Observer 4.3, SplitText 3.6. The core does not tree-shake. These
  are UMD numbers, not your Next.js output; check with the bundle analyzer.
- **Threading.** GSAP runs on the main thread through requestAnimationFrame; a long task (hydration, analytics, a big
  React commit) can stall a GSAP scroll scene. CSS scroll-driven and WAAPI transform or opacity animations are not
  stalled. (Motion's own comparison page says this too; it is a competitor's page, dated 4 November 2026, comparing
  Motion 14.9.)

React rules (`@gsap/react`):
- `useGSAP()` replaces effects and wraps code in `gsap.context()`; tweens, ScrollTriggers and SplitText instances
  revert on unmount, which stops Strict Mode doubling `from()` tweens. `scope` limits selectors to one ref. Code that
  runs later (handlers, timeouts) goes through `contextSafe()` or it leaks. Any file that calls it needs
  `"use client"`.

```tsx
'use client';
// In an app, import these from the one registration module (section 1), which registers ScrollTrigger and
// useGSAP once; the package imports keep this snippet self-contained.
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

useGSAP(() => {
  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    if (ctx.conditions?.reduce) { gsap.from('.beat', { autoAlpha: 0, duration: 0.2 }); return; }
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.stage', pin: true, scrub: 0.5,
      start: 'top top', end: '+=150%', anticipatePin: 1, snap: 'labelsDirectional' } });
    tl.addLabel('beat1').to('.stage .part', { yPercent: -20, ease: 'none' }).addLabel('beat2');
  });
}, { scope: root });
```

ScrollTrigger behaviors that decide quality:
- `scrub: true` locks progress to the scrollbar; a number is seconds of catch-up smoothing.
- Create triggers in DOM order or call `ScrollTrigger.sort()`; positions are cached, so call `refresh()` after fonts,
  images and layout changes; resize recalculates after a 200 ms pause.
- Never animate the pinned element; animate its children. Transform or will-change on a pin's ancestor breaks
  `position: fixed`. `content-visibility` on an ancestor breaks the math.
- `containerAnimation` (horizontal sections) needs `ease: "none"` and allows no pin or snap inside.
- `anticipatePin: 1` avoids a flash of unpinned content on fast scroll; `fastScrollEnd` completes animations when
  the reader leaves faster than 2,500 px per second.
- Snap animates native scroll after scrolling stops. Calling it "not scrolljacking" is an inference; test it.
- `normalizeScroll` moves scrolling onto the JS thread; avoid it unless a phone address-bar problem demands it.
- `ScrollTrigger.matchMedia` is deprecated; use `gsap.matchMedia()`.
- Production lessons from a Webflow build (Horeca, Codrops, 10 June 2026): CSS `position: sticky` instead of GSAP
  pins where GSAP only scales, rotates and fades; `gsap.set` instead of `gsap.to` inside scroll loops; scrub 0.3
  looked like 0.1 at less CPU. Its performance reflection, paraphrased: most of the gain came from animating less. It
  does not cover reduced motion.

### House values that override generic API examples

API docs and example code use generic values. Where they differ, this skill's values win (SKILL.md "Precedence"):

| Topic | Common example value | This skill |
|---|---|---|
| Scrub | `scrub: 1` | 0.3 to 0.6: 0.6 keeps the catch-up inside the critic's capture timing (`review-checks.md` section 2) |
| Eases and duration | `back.out` and `elastic.out` shown beside `power1.out` as everyday eases; the 0.5 s default duration left implicit | The project's easing family (SKILL.md "Motion character"), or `power1.inOut` for a move the eye tracks; nothing overshoots on an element that carries a value; springs bounce 0; every duration is written, never left to the default |
| Registration | `gsap.registerPlugin()` in the component that uses it | Every registration lives in the one registration module (section 1); a plugin one route needs may load dynamically through an async loader exported from that module, never registered in a component (MO12) |
| `will-change` | Set in CSS on every element that will animate | Only during an active animation (`.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9) |
| Flip | `duration: 0.5`, `power2.inOut` | E6: MKT 500 to 800 ms on the `move` curve, listed (SKILL.md step e); never GSAP Flip on a product screen |
| Reduced motion | `gsap.matchMedia()` with a `prefers-reduced-motion` condition | Agreed; this skill adds the four tiers of `safety-performance.md` section 4 |

SplitText: wait for `document.fonts.ready`; split lines or words, not characters, for long text; hand back the tween
from `onSplit` so `autoSplit` can re-split on resize and font load; `revert()` afterwards to drop the extra DOM;
`aria: "auto"` puts the text on the parent and hides the pieces.

### Layer 3: View Transitions and React `<ViewTransition>`

- Same-document view transitions: Baseline newly available 14 October 2025 with Firefox 144 (web.dev). Firefox
  shipped without transition types. `match-element` is in Chrome and Edge 137, Firefox 144 and Safari 18.4; nested
  groups from Chrome 140.
- Cross-document (`@view-transition { navigation: auto }`): the web-features explorer lists Baseline newly available
  on 8 December 2026 with Firefox 162 (Chrome 126, Safari 18.2); caniuse showed Firefox partial. Treat as progressive
  enhancement and re-check.
- Next.js guide (updated 16 November 2026): view transitions "work in the App Router with no configuration" using
  React 19.3's `<ViewTransition>` and `addTransitionType`. The `experimental.viewTransition` flag is not mentioned and
  its old page gives a 404; do not cite it.
  - Only Transitions, Suspense reveals and `useDeferredValue` animate. `<Link>`, `router.push()` and
    `router.replace()` count; browser Back and Forward and `router.back()` do **not** animate.
  - A shared-element morph only forms when the destination renders in the same commit (prefetched or cached); if it
    suspends, the destination plays an enter animation instead. Critical for dynamic routes.
  - Put wrappers in `page.tsx`; layouts persist and never enter or exit.
  - Add `::view-transition { pointer-events: none }` or clicks during a transition are lost; hit-testing still skips
    named elements for the duration.
  - Transition types and `view-transition-class` need Chromium 125 or later.
  - The guide's timings: exit 150 ms; enter 210 ms after the exit; move and morph 400 ms; 60 px directional slide
    (10 px for Suspense reveals); a 3 px blur mid-morph (blur is motion under WCAG 2.3.3, so drop it under reduced
    motion).
  - React does not turn transitions off for reduced motion; the CSS is your job. Names must be unique among mounted
    instances; enter and exit fire only if the boundary comes before any DOM node; `flushSync` skips the transition.
- **Before React 19.3:** layer 3 needs a React upgrade first (an engineering change with its own review), not only a
  lockfile check. Until then, use GSAP Flip for in-page morphs and a plain crossfade between routes.

```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none !important; }
}
```

### Layer 4: Lenis (only when needed)

- darkroom.engineering, MIT, 1.3.30. Wraps native scroll, so `position: sticky`, anchors and accessibility keep
  working. Defaults: `lerp` 0.1 (overrides duration and easing), `smoothWheel` true, `syncTouch` false (unstable on iOS
  below 16), `autoRaf` false, `anchors` false (set it for anchor links), `respectReducedMotion` true.
- Limits: no CSS scroll-snap (use `lenis/snap`); smoothing stops over iframes; capped at 60 fps on Safari and 30 in
  Low Power Mode; fixed elements may lag on pre-M1 Macs in Safari; nested scrollers and modals need
  `data-lenis-prevent`.
- Size: the README says "a few KB"; measured 6.24 KB gzip.
- GSAP wiring (README): `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);`.
- Why not by default: it adds a constant rAF loop on the main thread, so a long task can stall scrolling itself, and
  the off-main-thread benefit of layer 1 is lost while it runs (*inference*). "Smooth scroll feels premium" has no
  study behind it. Lando Norris, Zentry, Locomotive and Terminal Industries use it (observed); that is a style choice
  of studio sites, not evidence.
- Use `lerp` 0.08 to 0.12; lower values give long, drunk glides [convention].

### Layer 5: vector runtimes

| Runtime | Use | Size | Notes |
|---|---|---|---|
| Rive (`@rive-app/webgl2`; `canvas-lite` drops text, layouts, scripting, audio) | Interactive state-machine illustrations fed by scroll progress or pointer | JS about 89.7 KB gzip (Bundlephobia, v2.59.0, 89,668 bytes, read by the evidence critic on 11 December 2026) plus WASM | Always set the state machine or only the first animation plays; `autoBind` for view-model data; call `cleanup()` on unmount; self-host the WASM; load with `next/dynamic`. MIT runtimes |
| dotLottie (`@lottiefiles/dotlottie-web`) | Designer-authored playback | 31.4 KB gzip JS (Bundlephobia) plus WASM | `DotLottieWorker` renders on OffscreenCanvas in a worker; WebGPU backend experimental. MIT |
| lottie-web | Legacy JSON only | 76.8 KB gzip (Bundlephobia) | Main thread; "too many nodes will also affect performance". MIT |

### Layer 6: one GPU layer

| Library | Use | Size | Notes |
|---|---|---|---|
| OGL | A single fragment-shader field | Core about 8 KB, total about 29 KB minzipped (the OGL README) | Unlicense; tree-shakes; manual GL cleanup |
| three.js r187 | A real 3D scene | Up to 185.7 KB gzip whole package (Bundlephobia) | MIT. WebGPURenderer is "still in an experimental state" and lacks ShaderMaterial, onBeforeCompile and EffectComposer; WebGLRenderer is the recommended choice for WebGL 2 |
| React Three Fiber 9 | Declarative three on React 19 | Plus 57.7 KB gzip (Bundlephobia) | MIT; v10 (WebGPU) in alpha; `frameloop="demand"`, PerformanceMonitor |
| PixiJS 8 | 2D sprites and particles | Up to 282 KB gzip (Bundlephobia) | MIT; not verified further |
| Spline runtime | No-code 3D | 272.8 KB gzip (Bundlephobia) | License field missing on npm (unverified terms); never in the hero's critical path |

WebGPU (web.dev, 25 November 2025): Chrome and Edge 113, Android Chrome 121 on Android 12+ with Qualcomm or ARM GPUs,
Firefox 141 on Windows and 145 on macOS ARM64 (Tahoe 26), Safari 26; Chrome on Linux and Firefox on Intel Macs in
progress. Do not build on it yet.

## 3. Awards stacks, for context only

Observed on studio sites (11 December 2026), hand-picked, not a census:
- GSAP 3.13 to 3.14 with Lenis: Lando Norris, Zentry, Locomotive, Terminal Industries.
- three.js r143 to r180: Igloo Inc, Messenger, Lusion, Oryzo, Lando Norris, Locomotive, Immersive Garden, Unseen.
- Nuxt or Astro: Zentry, Terminal, Immersive Garden, Lusion, Oryzo. Webflow: Lando Norris, ERA Residence.
- Two studio camps: native scroll smoothed by Lenis, and fully virtual scroll on one WebGL canvas (document
  `overflow: hidden`, wheel and touch drive a camera). Product companies (Linear, Stripe, Raycast, Vercel, Apple) keep
  native scroll and use CSS, WAAPI or in-house systems.
- This skill takes the native-scroll side: virtual scroll loses sticky positioning, anchors, find-in-page and
  assistive technology, and Messenger's 1.9 MB bundle has no reduced-motion check.

## 4. Decision table: which tool for which effect (the marketing site; the product apps use section 7)

| Effect (see `effect-matrix.md`) | First choice | Fallback |
|---|---|---|
| Reveal on enter, progress rail, light parallax, frame takeover | CSS scroll-driven (layer 1) | IntersectionObserver class toggle, or ScrollTrigger `batch` with `once: true` |
| Pinned scrub, staged scene, sticky story with steps | GSAP ScrollTrigger timeline with labels | CSS sticky plus per-step `onToggle` |
| Line reveal, scramble | SplitText, ScrambleText | Whole-block opacity |
| In-page morph | GSAP Flip | Crossfade |
| Route morph | `<ViewTransition>` after React 19.3 | Crossfade |
| SVG draw, shape morph | DrawSVG, MorphSVG | Static final diagram |
| Live figure | GSAP tween on a proxy with snap, or NumberFlow (MIT; respects motion preference by default) | Instant value swap |
| Interactive illustration | Rive | Poster |
| Ambient field | OGL fragment shader, paused offscreen | Static CSS gradient with grain |
| Particle morph, 3D object | three.js or R3F, lazy | Poster image, or a short video for the Lite tier |

## 5. Integration gotchas checklist

- Register plugins once in the registration module (section 1), lazily loaded ones included (section 2, "House
  values").
- `"use client"` only on the motion island; keep sections server components where possible.
- Never render the hero `h1` at opacity 0 in server HTML waiting for hydration (LCP).
- `ScrollTrigger.refresh()` after fonts load, after images with unknown size load, and on route change.
- Pins and `position: fixed` break under any transformed ancestor, including a Lenis or ScrollSmoother wrapper's
  content element for fixed UI (keep fixed UI outside it).
- ScrollSmoother needs wrapper and content markup and must be created before other ScrollTriggers; do not nest
  `data-speed` effects.
- Dispose WebGL contexts, Rive instances and SplitText on unmount.
- Image sequences: decode frames before drawing (`img.decode()`), load the first frames immediately and queue the
  rest, separate smaller sets for phones; a scrubbed video needs keyframe-dense encoding (practitioner convention,
  unverified).

## 6. Never combine

| Combination | Why |
|---|---|
| GSAP with Motion (Framer Motion) in one app | Each app keeps one JS engine (section 7), for example GSAP on the marketing site and framer-motion on a product app (`tw-animate-css` is CSS, not an engine). Two engines, two scroll systems, two cleanup models, about 33 KB more (Motion's own docs: the full `motion` component at first load, a Rollup figure), for what Flip and View Transitions cover |
| Lenis with ScrollSmoother, or either with `normalizeScroll` | Competing scroll ownership |
| ScrollSmoother with fixed UI inside the content wrapper | Fixed becomes fixed to the content |
| Lenis with CSS scroll-snap, iframes (video, maps) or nested scrollers without `data-lenis-prevent` | Documented limits |
| A CSS scroll-driven animation and a GSAP tween on the same property of the same element | They fight; running CSS animations outrank inline styles in the cascade (cascade rule not separately sourced in the research). Split by element or property |
| `content-visibility: auto` on sections containing or before ScrollTriggers | Breaks position math |
| View transition names inside an active ScrollTrigger pin | Untested inference: snapshot and pin spacer will disagree |
| Two vector runtimes, or two 3D stacks, on one page | Doubled payload |
| Theatre.js | npm latest 0.7.2, registry unchanged since 19 May 2024; development moved private |
| Spline runtime in the hero's critical path | About 273 KB |
| lottie-web SVG renderer for complex files | Node count limit |
| Virtual scroll (`overflow: hidden` document) | Loses native scroll affordances; see section 3 |

## 7. The product apps (APP, DLG, ADM, CAP)

The product apps never take the marketing stack: no GSAP, no pins, no scrubs, no parallax. Record each app once:

| App (profiles) | Motion engine | Motion tokens | Reduced motion |
|---|---|---|---|
| `[CUSTOMIZE: app]` (APP, DLG, CAP) | `[CUSTOMIZE: for example framer-motion and CSS, plus tw-animate-css on Radix primitives]` | `[CUSTOMIZE: tokens file, and the JS mirror if one exists]` | `[CUSTOMIZE: for example one MotionConfig reducedMotion="user" at the root, plus CSS inside prefers-reduced-motion]` |
| `[CUSTOMIZE: admin app]` (ADM, DLG) | `[CUSTOMIZE: for example CSS transitions and tw-animate-css classes on Radix data-state, no JS library]` | `[CUSTOMIZE: none, or the file]` | `[CUSTOMIZE: motion-reduce: variants]` |

Rules for building on the product apps:
- **One engine per app.** Adding GSAP to an app that runs framer-motion, or framer-motion to an app that runs CSS
  only, needs a spec line and an engineering review (MO12).
- **Tokens, not literals.** Read timing from the app's motion tokens. Where a JS mirror of the tokens exists (for
  framer-motion), a new duration or curve is added to both files, with a test that asserts they agree, before it is
  used. A mirror that holds only some curves is a trap: a framer use of a curve it lacks first adds the key and its
  assertion.
- **A locked primitive keeps its own timing.** A component the project has reviewed and locked may declare its press
  or hover timing as literals on purpose (for example because a utility class would override a layered transition).
  Record its values in the motion table, never copy them to other controls, and never edit them outside a change to
  that primitive. Where they fail a check (for example a hover bloom over the chrome ceiling, MO10(c)), the finding
  names the owner-decision entry as the fix path.
- **Still per surface.** Where a decorative texture drifts at rest, an ancestor attribute that stops the drift (for
  example `data-still`, honored by one CSS rule) is the per-surface way to pass MO8 and MO1 with no edit to the
  primitive. It is a brand trade-off (no living texture at rest on that surface), so its unconditional use is an
  owner decision.
- **Radix entrances on `tw-animate-css`.** Its `animate-in` and `animate-out` run on `var(--tw-ease,ease)` (read in a
  local copy of 1.4.0), so with no ease class an enter or exit runs on `ease`, which is front-loaded and passes MO10(a), but is not the
  project's token. Build:
  `data-[state=open]:ease-[var(--ease-enter)]` and `data-[state=closed]:ease-[var(--ease-exit)]` (Tailwind 4's
  `ease-*` sets `--tw-ease`), with durations from the tokens; with no tokens, the same classes with the curves as
  literals.
- **First load.** framer-motion server-renders `initial` values inline, so a route that starts at opacity 0 paints
  empty until hydration (a measured case: a route template with `initial={{ opacity: 0 }}` hid the whole screen until
  hydration); keep primary content visible with `initial={false}` or prefer CSS `@starting-style` (`08` section 9).
- **Tailwind defaults.** A `transition-*` utility with no ease class runs on Tailwind 4's default
  `cubic-bezier(0.4, 0, 0.2, 1)`, which fails MO10(a) both as an enter and as an exit (`review-checks.md` section 1).
  Name the curve.
- **Effects.** Use the **Product build** line of each effect in `effect-matrix.md`; the marketing recipes are not
  portable.
