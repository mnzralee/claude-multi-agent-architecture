# Graphics, imagery and illustration lens

The menu of visual evidence: what goes in the picture slot of a section. Each option gives job, when, when not,
mechanism with study key (full entries in `science-and-psychology.md`), Next.js and Tailwind v4 build notes,
accessibility, cliche risk and examples. Option ids G1 to G15 keep the dossier's numbering (graphics O1 to O15).

This lens serves the design-director's layer 11 (visual evidence) and rubric C10 (a real product artifact in viewport
1 or 2). The benchmark lesson is the same (`benchmarks.md`): Able uses the real product as the visual, Goldsand sets
the numbers large.

## What the evidence says, in seven lines

1. Informative images are studied; decorative filler and generic stock are ignored [NIELSEN-2010].
2. A face helps trust indirectly, through appeal and social presence [CYR-2009]; above the fold faces can hurt task
   performance, and they do not pull attention into ignored zones [DJAMASBI-2012].
3. A face looking at the message lends it attention and memory [SAJJACHOLAPUNT-2014]; gaze steers first looks, and a
   banner with an animated face held far longer dwell than one with a static face (995.94 against 253.87 ms on the
   whole banner; high variance) [PALCU-2017]; gaze cues are reflexive
   [FRIESEN-1998]. All three are banner or lab studies: transfer to a hero is inference.
4. Decoration that is not the message costs understanding [MAYER-2023], [HARP-1998]; pictographs that encode the data
   carry no cost and some benefits [HAROZ-2015]; embellishment that is the message can aid recall [BATEMAN-2010] (tiny
   sample).
5. Recognizable objects make charts more memorable; memorability is not quality [BORKIN-2013].
6. Generated imagery showed no trust penalty against stock in one 2026 test, but suspected fakery lowered ratings
   [BANAWA-2026]; well-made genuine photos edge stock only slightly [MA-2019].
7. Only a few icons are universal (home, print, search) [HARLEY-2014].

Folklore to never repeat: "people process visuals 60,000 times faster than text" (traced to a 1982 advertising piece;
see the register).

## Shared build baseline for every raster option

- At most one Largest Contentful Paint (LCP) image per route. The LCP element is an image on 85.3% of desktop and
  76.0% of mobile pages, and about 17% of mobile pages lazy-load it [WEBALMANAC-2025].
- Next.js 16: mark it `preload` (the `priority` prop is deprecated). `preload` does not set `fetchPriority` by itself,
  so add `fetchPriority="high"`, or use `loading="eager"` with `fetchPriority="high"`. Older Next.js: `priority`.
  Never lazy-load it.
- Always write an honest `sizes` that matches the CSS layout, for example `sizes="(min-width: 1280px) 640px,
  (min-width: 768px) 50vw, 100vw"`; the median `sizes` is 16% too large on mobile and 43% on desktop
  [WEBALMANAC-2024].
- `next.config`: `images: { formats: ['image/avif', 'image/webp'], qualities: [60, 75, 90] }`. The default
  `qualities` is `[75]`; an unlisted quality is coerced to the nearest allowed value and a direct request for it responds with
  400. AVIF encodes more slowly the first time and doubles cache storage.
- Import in-repo art statically to get `placeholder="blur"` (animated images get no blur placeholder).
- Reserve space: width and height, or `fill` inside `relative aspect-[16/10]`.
- SVG for diagrams, icons, charts and pictographs.
- **Color rule for meaningful marks on a night ground**: strokes, icon fills, chart lines and connectors in a color
  that measures at least 3:1 on night (the mid green of the worked palette in `color.md` is about 5.9:1) or a light tint of the brand hue
  of at least 3:1. A deep brand hue on near-black (about 1.4:1 for a deep purple) is for ambient fields only. On white,
  deep-hue strokes are strong (about 14:1); a mid-saturation accent passes 3:1 for graphics but not small text (about
  3.4:1). Compute the real pairs (`color.md`, "Building the contrast table").
- **Standards**: WCAG 1.1.1 (text alternatives), 1.4.5 (no images of text where text would do), 1.4.11 (3:1 for
  meaningful graphics), 2.2.2 (pause for auto-moving content over 5 seconds), 2.3.1 (no flashing).
- **Canon**: in product, no gradient fills and no glass-morphism.

---

## G1. Product UI as hero
- **Looks like**: the real interface, or an HTML and CSS rebuild from real components, in a frame or floating cards,
  cropped to one job.
- **Job**: proves the product exists and answers "what is it" at first glance (rubric C10).
- **When**: the product has a UI worth seeing (an app, a dashboard, a transfer flow) and the reader is evaluating.
- **When not**: unfinished or generic UI; when trust in an institution matters more than features; a tiny unreadable
  full-screen screenshot.
- **Mechanism**: informative images get attention, decoration is skipped [NIELSEN-2010]; a clear subject and low
  complexity help the first-glance judgment [TUCH-2012].
- **Build**: prefer HTML fragments built from the real design-system components (crisp, translatable, real text, no
  image cost). For screenshots: `next/image` with `preload`, `fetchPriority="high"` and an accurate `sizes`, exported at
  2x and cropped to one panel. Frame: `rounded-2xl ring-1 ring-black/5 shadow-xl` on light.
- **Accessibility**: decorative HTML fragments `aria-hidden="true"` and not focusable, or properly labeled if
  interactive; screenshots get alt text saying what is shown and why; essential copy never only inside a screenshot.
- **Cliche risk**: high for the tilted laptop or skewed dashboard with fake numbers; low for a cropped, real, legible
  panel.
- **Examples** (markup checked 11 December 2026): https://www.notion.com, https://raycast.com (UI built in HTML),
  https://stripe.com (UI as HTML cards). Linear's hero is client-rendered and unverified.

## G2. Genuine people photography
- **Looks like**: commissioned or documentary photos of real, named people in natural light, captioned with names and
  roles.
- **Job**: social presence and accountability: real people run this.
- **When**: about, team, partner, community and compliance pages; trust-heavy offers, especially where money moves.
- **When not**: generic models; next to a task area in the first viewport [DJAMASBI-2012]; no consent.
- **Mechanism**: real staff photos are looked at, stock models ignored [NIELSEN-2010]; faces raise appeal and social
  presence, which predict trust [CYR-2009]; suspected fakery lowers ratings [BANAWA-2026]; photo quality matters more
  than source [MA-2019].
- **Build**: art-directed crops via `<picture>` or two `Image` components switched with `hidden md:block`; `grid
  grid-cols-2 md:grid-cols-4 gap-6`; captions as real text.
- **Accessibility**: alt names person and role unless the caption does; then alt describes the scene; GOV.UK consent
  practice.
- **Cliche risk**: medium (handshakes, smiling at laptops); low for real, specific moments.
- **Examples**: https://www.apple.com/airpods-pro/ (lifestyle photography with descriptive alt, markup checked).

## G3. Gaze-directed face
- **Looks like**: a person in profile or three-quarter view whose eyes point at the content beside them.
- **Job**: steer first looks onto the message and raise memory of it.
- **When**: a campaign or onboarding section with one message that must be seen, and a genuine face (G2 rules apply).
- **When not**: a face looking at the viewer when the goal is attention on the message (mutual gaze holds attention on
  the face); an animated face; a task form nearby.
- **Mechanism**: gaze cues are reflexive [FRIESEN-1998]; averted gaze raised dwell on text and product and raised brand
  recognition [SAJJACHOLAPUNT-2014]; gaze toward the product raised the odds of looking at it (OR 4.117) but not dwell
  [PALCU-2017]. Banner studies; transfer to heroes is inference.
- **Build**: compose so the gaze crosses into the text column (`grid md:grid-cols-2 items-center`); mirror the layout
  for right-to-left locales; flip the photo (`rtl:-scale-x-100`) only if it holds no text or asymmetric marks.
- **Accessibility**: alt describes the person, not the technique; no autoplay video of faces.
- **Cliche risk**: low; it can feel manipulative if exaggerated (pointing plus staring).
- **Examples**: none verified.

## G4. Photoreal product render or object hero
- **Looks like**: a lit, studio-quality render of a physical or symbolic object, often with close-up image sequences.
- **Job**: makes a thing tangible; signals premium.
- **When**: a real physical object (a payment card, a device) or a symbolic object the brand owns.
- **When not**: pure software with no object (a fake 3D coin reads as a crypto cliche); no budget for consistent
  renders.
- **Mechanism**: recognizable objects raise memorability [BORKIN-2013]; a clear single subject helps the first glance
  [TUCH-2012].
- **Build**: pre-rendered AVIF or WebP stills via `next/image`; rotation as a short sequence or video loaded after LCP;
  an optional USDZ or GLB link instead of an always-on WebGL canvas.
- **Accessibility**: alt names object and feature; sequences respect reduced motion.
- **Cliche risk**: high for floating 3D coins and glossy tokens; low for a real object.
- **Examples**: https://www.apple.com/airpods-pro/ (render, image sequences, USDZ model; markup checked).

## G5. Abstract 3D still (brand-metaphor sculpture)
- **Looks like**: pre-rendered geometric forms, glass and light, one glowing focal element.
- **Job**: signals mood and category without a factual claim.
- **When**: a calm hero for an abstract offer that will not date as the UI changes.
- **When not**: when visitors need to understand what it does (it carries no information); when every competitor uses
  it.
- **Mechanism**: mood, not information, so it risks being treated as filler [NIELSEN-2010]; supports appeal only while
  complexity stays low [TUCH-2012].
- **Build**: one AVIF or WebP still, `preload` plus `fetchPriority="high"`; no text on the render.
- **Accessibility**: usually decorative, `alt=""`; the headline must carry the meaning.
- **Cliche risk**: high in fintech and crypto (glass blobs, arches, glowing spheres).
- **Examples**: https://www.circle.com (AVIF abstract render: arches, stairs, a cylinder, a glowing sphere; markup
  checked).

## G6. Real-time generative or shader graphics
- **Looks like**: a living gradient, wave, particle network or flow field in WebGL or Canvas, with a static fallback.
- **Job**: identity and a signal that the system is alive.
- **When**: parameters driven by something true (block cadence, transfer flow) and a wanted signature motion asset.
- **When not**: when it delays LCP or drains mobile battery; behind body text; when the team cannot maintain shader
  code.
- **Mechanism**: no study on identity effects was found; the performance risk is measured: if the canvas is the visual
  hero, the static fallback must be the LCP image [WEBALMANAC-2025].
- **Build**: a static AVIF fallback as LCP; lazy-mount the canvas with `next/dynamic` and `ssr: false` when idle; pause
  on `visibilitychange` and off-screen (IntersectionObserver); keep the still under reduced motion.
- **Accessibility**: `aria-hidden="true"` on the canvas; no flashing (WCAG 2.3.1); text over it keeps 4.5:1 in every
  frame; WCAG 2.2.2 pause if it runs past 5 seconds alongside other content.
- **Cliche risk**: high for the generic mesh; low when data-driven and specific.
- **Examples**: https://stripe.com (hero file named `wave-fallback-desktop-1x...webp`, a static fallback; the live
  canvas is unverified).

## G7. Brand illustration system
- **Looks like**: a consistent illustrated world (fixed line weight, palette, perspective, figure style) for heroes,
  section headers and empty states.
- **Job**: explain the invisible, carry voice and warmth, unify many pages.
- **When**: concepts with no photographable subject (a ledger, settlement, a pricing schedule) and an approachable
  tone.
- **When not**: when proof of reality matters more (pair with G1 or G2); generic flat people; no single illustrator
  voice.
- **Mechanism**: illustration that carries information earns attention [NIELSEN-2010]; irrelevant scenes carry the
  cost of seductive details [HARP-1998], [MAYER-2023].
- **Build**: inline SVG themed with `currentColor` and CSS variables mapped to tokens; raster AVIF for painterly
  styles; a written spec (stroke 1.5 or 2px at 1x, corner radius, 3 to 5 token colors, a texture rule).
- **Accessibility**: informative illustrations get alt; spot decorations `alt=""`; meaningful strokes on night meet
  3:1.
- **Cliche risk**: high for "Corporate Memphis" figures and isometric cities; low for a distinctive system with firm
  rules.
- **Examples** (markup checked): https://ethereum.org/en/ (illustrated section heroes in landscape and portrait
  versions); https://pudding.cool (hand-made sticker illustrations as navigation).

## G8. Explanatory diagram (system or flow)
- **Looks like**: boxes, arrows, nodes and labels showing how value moves, often revealed step by step.
- **Job**: understanding: "how does it work" faster than prose.
- **When**: a mechanism that must be trusted, for example how pricing tiers apply or how a bill is split between
  costs.
- **When not**: when it only restates a sentence; more than about one idea; labels unreadable on mobile.
- **Mechanism**: GOV.UK permits diagrams only if they clarify or summarize; words next to the graphic they describe
  (spatial contiguity, 9 of 9 tests, d = 0.82) and signaling help understanding [MAYER-2023].
- **Build**: hand-authored SVG React components; labels as real `<text>` or HTML overlays so they translate; on small
  screens stack the diagram vertically rather than shrinking it.
- **Accessibility**: the same steps as an ordered list beside or under the diagram; connectors and nodes 3:1; on night
  light tints or an accent that passes 3:1, never deep-hue strokes.
- **Cliche risk**: low; the risk is clutter.
- **Examples**: none verified.

## G9. Isotype pictograph statistics
- **Looks like**: rows of identical simple symbols, each a fixed quantity.
- **Job**: makes quantities countable and memorable for non-experts.
- **When**: one or two comparisons for a general audience.
- **When not**: when precise values matter more than gist; quantities that differ by orders of magnitude; never scale
  one icon up (Isotype convention: repeat, do not enlarge).
- **Mechanism**: data-encoding pictographs carry no cost and some benefits; decorative images hurt [HAROZ-2015];
  recognizable objects raise memorability [BORKIN-2013]; icon arrays cut denominator neglect [GARCIA-RETAMERO-2009].
- **Build**: repeat one symbol with SVG `<use>` in `grid grid-cols-10 gap-1`; compute counts on the server; totals in
  text.
- **Accessibility**: `role="img"` with an `aria-label` stating the numbers, or a visible data line; symbols 3:1.
- **Cliche risk**: low; rare and considered.
- **Examples**: historical (Otto and Marie Neurath Isotype Collection, University of Reading); no live web example
  verified.

## G10. Data illustration as the visual
- **Looks like**: a real chart used where another site would put a photo.
- **Job**: credibility through evidence.
- **When**: real figures exist: a published breakdown or schedule from the project's source of truth.
- **When not**: thin, vanity or invented data; a chart with no headline takeaway.
- **Mechanism**: embellishment and recognizable objects can aid memory without hurting accuracy [BATEMAN-2010],
  [BORKIN-2013]; irrelevant decoration hurts [HAROZ-2015]; GOV.UK asks for a description under the chart.
- **Build**: SVG charts (visx, D3 or hand-built) rendered on the server; a headline that states the finding; a toggle
  to show the data table; animate on view only, with a reduced-motion fallback.
- **Accessibility**: empty alt on the chart plus a text description and data table; series 3:1.
- **Cliche risk**: medium for fake "up and to the right" dashboards; low for real, sourced data.
- **Examples** (markup checked): https://ourworldindata.org (homepage visuals are real charts, no photos).

## G11. Functional icon system with labels
- **Looks like**: one consistent family (grid, stroke, corner, optical size) for navigation, features and states, always
  with visible text.
- **Job**: speeds recognition and reinforces labels.
- **When**: feature lists, navigation, status, settings.
- **When not**: replacing a word for an uncommon concept; decoration on every bullet.
- **Mechanism**: only a few icons are universal, so labels are required [HARLEY-2014]; concreteness, complexity,
  meaningfulness, familiarity and semantic distance drive usability [MCDOUGALL-1999].
- **Build**: one SVG set as React components (Lucide, Phosphor, or custom on a 24px grid at 1.5 or 2px stroke);
  `currentColor`; `size-5` or `size-6`; `aria-hidden="true"` beside a label. Practitioner heuristic (untested): match
  stroke weight to the optical weight of the adjacent text.
- **Accessibility**: icon-only buttons need an accessible name; standalone meaningful icons 3:1; deep-hue icons on
  night fail.
- **Cliche risk**: medium for generic outline icons in three-column rows; low when rare and purposeful.
- **Examples** (markup checked): https://ourworldindata.org (topic icons beside labels), https://ethereum.org/en/.

## G12. Type-led hero with no image (deliberate absence)
- **Looks like**: a strong headline, subhead and one action on a quiet field; any visual comes later.
- **Job**: fastest LCP, maximum clarity, confidence.
- **When**: a sharp message, a strict performance budget, a product visual better shown in context lower down (and
  still inside viewport 2 for rubric C10).
- **When not**: when the reader needs proof or an emotional anchor in the first viewport; a weak headline. Where a
  written hero pattern mandates a background image layer, a hero with no image is a departure (U-rule); G12 applies
  freely to other sections.
- **Mechanism**: low complexity raises first-glance appeal [TUCH-2012]; a text LCP avoids image pitfalls
  [WEBALMANAC-2025].
- **Build**: server-rendered heading with `next/font` preloaded; no image request; any background is flat (grain on
  night where the rules allow it; no gradient fills where the canon forbids them). G0 in the engine means no visual
  at all in a non-hero section.
- **Accessibility**: real heading hierarchy; 4.5:1, or 3:1 for large text.
- **Cliche risk**: medium; the oversized centered headline with two buttons is the default SaaS pattern.
- **Examples** (markup checked): https://raycast.com (hero has no image; the keyboard graphic is HTML keys).

## G13. Photo plus UI overlay (hybrid proof)
- **Looks like**: a real-world photo with floating UI cards ("Transfer received") composited on top.
- **Job**: ties the product to a human outcome; UI and context in one frame.
- **When**: use-case sections, with genuine photography.
- **When not**: overlays covering faces or unreadable on mobile; generic stock [NIELSEN-2010].
- **Mechanism**: the attention real people earn [NIELSEN-2010], [CYR-2009] plus UI that carries information.
- **Build**: photo via `next/image` with `fill` in an `aspect-[4/3]` box; overlays as real HTML components positioned
  absolutely (`absolute bottom-6 left-6`) so text stays crisp, translatable and readable by screen readers.
- **Accessibility**: overlay text in the DOM; photo alt describes the scene.
- **Cliche risk**: medium; very common in fintech.
- **Examples**: https://www.circle.com (use-case photos with "Deposit" and "Payment" overlays; the overlays there are
  rasterized into the image, which is the version to avoid).

## G14. Texture, grain and noise layer
- **Looks like**: fine noise or paper texture over gradients and dark fields.
- **Job**: tactility; removes gradient banding.
- **When**: large dark fields; about 3% noise on night sections.
- **When not**: under small text, on data graphics, at strengths that look like compression artifacts.
- **Mechanism**: convention only; keep complexity low [TUCH-2012].
- **Build**: a tiny tiled PNG or inline SVG `feTurbulence` as a `::before` overlay with `pointer-events-none
  opacity-[0.03] mix-blend-overlay`; never animate it.
- **Accessibility**: decorative; measure overlaid text contrast with the texture present.
- **Cliche risk**: medium; grain everywhere was a 2023 to 2025 trend.
- **Examples**: none verified.

## G15. Spot illustration for states (empty, error, success, onboarding)
- **Looks like**: small illustrations from the G7 system in empty states, 404s and success screens.
- **Job**: reduces dead ends and says what to do next.
- **When**: app surfaces and edge states (product states follow the UX contract).
- **When not**: when it pushes the action below the fold or delays the fix.
- **Mechanism**: decoration must not distract from the message [HARP-1998]; the action text carries the meaning.
- **Build**: inline SVG components themed with CSS variables, 120 to 200px, lazy-loaded below the fold.
- **Accessibility**: `alt=""` or `aria-hidden`; message and action in text.
- **Cliche risk**: medium (the generic astronaut 404).
- **Examples**: none verified.

---

## Compatibility with other lenses

**Pairs well**
- G1 with a bento layout (L6): each cell holds a real UI fragment; strong with claim headings above (L12).
- G1 with interaction: HTML fragments can become light demos; keep them keyboard-safe or inert.
- G2 with G3 in a two-column layout: the face gazes into the text column; pairs with large Assistant headings.
- G5 or G6 with a type-led hero (G12): the visual is a quiet field and the headline carries the message.
- G8 with a stepper or pinned story (P15, A8): one step per stop, the same steps in a list; connectors revealed in
  sequence with a reduced-motion fallback.
- G9 and G10 with a stat strip (L19) and the data color system (K12).
- G14 with large dark fields.
- G7 with G15: one illustration voice across marketing and app.

**Clashes**
- Deep brand-hue marks on night (about 1.4:1 for a deep purple) with every graphic option on dark sections.
- G6 with motion-heavy scroll storytelling (M4, M9) in the same viewport: one living element per viewport.
- G3 with animated or autoplay portraits: a banner with an animated face drew far longer dwell on the banner as a
  whole (not measured on the face itself) [PALCU-2017]; that the movement, not the message, holds the eye is
  inference.
- G2 or G3 with task-heavy first viewports (forms, calculators) [DJAMASBI-2012].
- G4 photoreal objects with G7 flat illustration on one page: two incompatible realities.
- G5 with heavy grain and glass cards: stacked complexity [TUCH-2012]; reads as a 2024 crypto template.
- G1 raster screenshots with localization and reflow: prefer HTML fragments.
- G10 with decoration unrelated to the data: a seductive detail.
- Any raster hero with lazy-loading or a missing `sizes`: a direct LCP penalty.
- G11 icons replacing navigation labels: recognition fails except home, search and print.

**Cross-lens notes**
- For a cross-border audience, moderate colorfulness and low complexity is the safer default [REINECKE-2014]
  (inference; test per market).
- Spend novelty on what the imagery shows, not on breaking layout conventions [TUCH-2012]. (The paper says nothing
  about where hero media should sit; an earlier claim that it favors media right of the headline is dropped.)
- Image sequences, shader fields and animated portraits all need a still for reduced motion, and that still is what
  must be optimized as the LCP image.
- GOV.UK image guidance sets 960x640 at 72 DPI for content images.

**Gaps**: no study read on illustration against photography and trust, on texture, on the cost of 3D renders, or on
the identity effects of generative art (these rest on convention); live examples for G3, G8, web G9, G14 and G15 not
verified.
