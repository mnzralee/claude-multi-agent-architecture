# Inspiration library: award-winning and trending motion work

Sites studied for the research dossier (observed 11 December 2026, or taken from published case studies and award
pages, as marked). Each entry gives the four fields `design-director/references/benchmarks.md` requires (category,
principle borrowed, applies to, do not copy), plus signature moments, stack and a cliché marker.

**Policy.** No entry here has a stored measurement (`design-director/references/benchmarks.md` holds the measured
references), so **no entry may back a threshold** in a spec or in the critique. They are sources of principles. To
promote one to a benchmark, run `measure-page.mjs` on it and record the result first (benchmarks.md reference policy).
Entries keep technique and links only: no copied code and no copied page text.

**Award facts, corrected.** Awwwards Site of the Year 2025: Lando Norris (also the public-vote winner). Developer
Site of the Year 2025: Messenger by abeto (rests on one check; a later search found no Awwwards listing for it, so
re-open before quoting). Site of the Year 2024: Igloo Inc (confirmed via the Awwwards 2024 hall of
fame; its Developer Site of the Year 2024 title rests on one check only, so attribute it to Awwwards or leave it out).
Developer Award sub-scores show motion scored above accessibility on both SOTY winners: Igloo Inc Animations 9.60 against
Accessibility 6.60; Lando Norris Animations 8.60 against Accessibility 7.00. A small set of studios took 14 of 29
Sites of the Month in the sample: about half, not "most". Juror quotes and inferred monthly slots are not used.

**Cliché markers.** *Cliché now*, *rising*, *fresh*, or *n/a* (restraint patterns). Verdicts that rest on trending
items no fact-checker opened say **(verdict unverified)**.

**Bundle context.** Studio award sites shipped 1.1 to 2.96 MB of uncompressed JS before video and textures
(observed). This skill does not target that weight (`safety-performance.md` section 6).

---

## Awards: cinematic studio work

### Lando Norris (landonorris.com), Awwwards SOTY 2025
- **Category:** personal brand, cinematic marketing (MKT).
- **Signature moments:** a hover-to-reveal hero (a second portrait under the cursor); topographic contour lines that
  persist behind light and dark sections; theme flips between chapters; oversized moving type behind a framed subject
  (a short message section); a branded preloader.
- **Stack (observed):** Webflow, GSAP with Lenis, three.js, a Rive transitions script.
- **Principle borrowed:** one persistent motif carried across every chapter makes a long page read as one film
  (effect E13).
- **Applies to:** a single brand motif (the logo mark or a horizon line) carried through a long product story,
  static on phones.
- **Do not copy:** the cursor-reveal hero (E29) and the moving type row (E22). The OFF+BRAND. write-up (Codrops, 2026)
  describes the hero as something people turned into a meme and recreated (paraphrase; the site was held for about
  six months before release). Accessibility scored 7.00 against Animations 8.60.
- **Cliché marker:** the hero is *cliché now* (clones unverified, so verdict unverified); the motif is *fresh*.

### Messenger (abeto), Awwwards Developer SOTY 2025 (award unconfirmed: rests on one check)
- **Category:** experimental, game-like WebGL world.
- **Signature moments:** a fully virtual world driven by wheel and touch on one canvas.
- **Stack (observed):** three.js on one canvas, document scroll replaced by virtual scroll, about 1.9 MB of JS.
- **Principle borrowed:** craft can be the entire message when the site is the product.
- **Applies to:** not a model for a product or service site, which is not selling an experience.
- **Do not copy:** virtual scroll (loses sticky, anchors, find-in-page, assistive technology; `stack.md` section 3)
  and the missing reduced-motion check (observed: none found).
- **Cliché marker:** *fresh* for its genre, wrong genre for most product sites.

### Igloo Inc (igloo.inc), Awwwards SOTY 2024
- **Category:** studio and venture brand, cinematic marketing.
- **Signature moments (case study):** frost and chromatic-aberration shader transitions between scenes; a camera
  journey that closes into footer particles as the ending beat.
- **Stack (observed):** three.js.
- **Principle borrowed:** design the ending: the final beat comes to rest instead of stopping (S37; effect E38).
- **Applies to:** a product story that ends in a resolved still frame with the one action, ambient motion off.
- **Do not copy:** shader transitions as the default page transition (one high-cost effect per page) and the
  accessibility trade (Animations 9.60 against Accessibility 6.60).
- **Cliché marker:** *rising* for footer endings; heavy shader wipes are common on studio sites.

### Zentry (zentry.com), Resn
- **Category:** gaming and technology brand.
- **Signature moments (case study):** a portal mask that opens one scene into the next, built as DOM
  `clip-path: path(...)` rather than WebGL; motion curves defined as brand principles before the site was built.
- **Stack (observed):** Nuxt, GSAP with Lenis.
- **Principle borrowed:** write the motion curves into the brand before building scenes, so every scene shares one
  timing signature.
- **Applies to:** one easing family, the project's motion character (SKILL.md), in every storyboard; a portal at most
  once.
- **Do not copy:** a portal on every chapter; the gaming energy level.
- **Cliché marker:** portal masks are *common*.

### Terminal Industries (terminal-industries.com), REJOUICE and PROPAGANDE
- **Category:** industrial technology, cinematic marketing.
- **Signature moments (observed):** a wireframe trailer image sequence scrubbed over about 3 viewports of pinned
  scroll.
- **Stack (observed):** Nuxt or Astro, Lenis.
- **Principle borrowed:** a scrubbed sequence works when it shows a mechanism, not a mood.
- **Applies to:** one pinned mechanism scene at most, under 2 viewports (this skill's cap is lower than the 3
  observed here, by choice).
- **Do not copy:** the runway length; image-sequence weight on phones.
- **Cliché marker:** pinned product sequences are *mature* (verdict unverified).

### Santioni, Active Theory and plan8
- **Category:** brand, WebGL with sound design (plan8 is a sound studio).
- **Signature moments:** not studied in detail in the dossier.
- **Principle borrowed:** sound and motion designed by the same team as one score.
- **Applies to:** only a site that ships audio; otherwise none.
- **Do not copy:** autoplayed audio.
- **Cliché marker:** n/a.

### Unseen (unseen.co) and Immersive Garden (immersive-g.com)
- **Category:** studio portfolios.
- **Signature moments (observed):** preloaders that ask for sound consent (an enter button beside an equal
  enter-without-audio button; a percentage counter with a sound prompt).
- **Stack (observed):** three.js; Immersive Garden on Nuxt or Astro.
- **Principle borrowed:** ask once, give an equal no.
- **Applies to:** the honesty of the choice, wherever a site asks for consent of any kind.
- **Do not copy:** the preloader overture (E31).
- **Cliché marker:** preloaders are *common* on studio sites.

### Locomotive (locomotive.ca), Lusion, Oryzo
- **Category:** studio portfolios.
- **Signature moments (observed):** Locomotive's condensed serif index with card-sized canvases; Lusion and Oryzo
  three.js scenes.
- **Stack (observed):** Locomotive on GSAP with Lenis and three.js; Lusion and Oryzo on three.js with Nuxt or Astro.
- **Principle borrowed:** an index page can be dense and crafted if the list itself stays real text.
- **Applies to:** a research, case-study or partner index with real links first, media second.
- **Do not copy:** per-tile WebGL contexts; hover distortion (E27).
- **Cliché marker:** hover distortion is *dated* (verdict unverified).

### ERA Residence
- **Category:** real estate, Webflow build.
- **Stack (observed):** Webflow.
- **Principle borrowed:** award-level motion is reachable without a custom framework.
- **Applies to:** no stack change; a reminder that tooling is not the differentiator.
- **Do not copy:** n/a (not studied further).

### Cartier, CSSDA (2026 edition)
- **Category:** luxury brand.
- **Note:** the CSSDA entry studied is the 2026 edition; its motion was not detailed in the dossier. Listed so later
  agents do not credit an earlier edition.

---

## Product companies: restraint at scale

### Linear (linear.app)
- **Category:** product marketing (close to the MKT profile of a product company).
- **Signature moments (observed):** a frame takeover built from two CSS keyframes (one settles the frame, one
  un-scales the content) on a root scroll timeline (E10); a composer parallax that drifts about 40 px.
- **Reduced motion (checked in its stylesheet):** the composer parallax sits inside a `no-preference` query and is
  hidden below 768 px; the frame takeover is **not** gated by any reduced-motion query. The stylesheet holds about 57
  reduced-motion rules by one counting method (the count varies with method).
- **Principle borrowed:** CSS scroll timelines can carry a signature moment with zero JS.
- **Applies to:** a takeover from hero into the first chapter, gated, full bleed on phones.
- **Do not copy:** the ungated takeover; large-surface scaling under reduced motion is a vestibular trigger.
- **Cliché marker:** takeover is *rising*.

### Stripe (stripe.com)
- **Category:** product marketing.
- **Signature moments (observed):** a WebGL2 ribbon gradient canvas; a live share-of-global-GDP figure to eight
  decimals; motion inside `no-preference` queries.
- **Principle borrowed:** a live figure from a real source says "this is running" better than any illustration (E15).
- **Applies to:** a live product figure only from its source of truth (`.claude/rules/faithful-presentation.md`),
  with a pause control.
- **Do not copy:** the gradient look, which is now generic (E19).
- **Cliché marker:** gradient *cliché now*; live figure *fresh*.

### Apple AirPods Pro (apple.com/airpods-pro)
- **Category:** product marketing, cinematic.
- **Signature moments (observed):** a pinned scrubbed product clip that finishes about 60% through its pin, then holds
  for reading; keyframes that start loading about 1.5 viewports before the pin; section theme flips driven by a data
  attribute; staggered fade-in reveals. The awards lens observed runways of about 2.5 viewports.
- **Reduced motion (observed):** keyframes are disabled under reduced motion and when inline media is unavailable.
- **Principle borrowed:** end the motion early in the runway and hold the final frame; preload ahead of the pin.
- **Applies to:** the mechanism scene (E8) leaves a still rest frame for reading. Apple is an example of the
  principle, not the source of a number: the "about 60%" starting value in SKILL.md step d is this skill's convention,
  tuned by test.
- **Do not copy:** product spin with nothing to explain; runway length beyond 2 viewports.
- **Cliché marker:** *mature*.

### Vercel (vercel.com)
- **Category:** product marketing.
- **Signature moment (observed):** zero running animations after load.
- **Principle borrowed:** stillness is a design choice; the money moment is calm (E38).
- **Applies to:** every page with a call to action.
- **Do not copy:** n/a.
- **Cliché marker:** n/a.

### Raycast (raycast.com)
- **Category:** product marketing.
- **Signature moment (observed):** grainy light beams on a canvas.
- **Principle borrowed:** grain hides banding in gradients (E32).
- **Applies to:** any gradient or soft-light hero, and dark accent sections, as a static texture.
- **Do not copy:** the beam composition.
- **Cliché marker:** grain is a *neutral default*.

### Wise (wise.com)
- **Category:** fintech product marketing.
- **Signature moment (observed):** a home-page calculator showing rate, fees and arrival.
- **Principle borrowed:** the hands-on tool is the proof (E37).
- **Applies to:** a calculator or small tool after the story's peak (`[CUSTOMIZE: your tool, if any]`), every figure
  from its source.
- **Do not copy:** any fee or timing figure; a project's figures come only from its own source of truth.
- **Cliché marker:** *fresh* when honest.

---

## Explainers and journalism

### Bartosz Ciechanowski (ciechanow.ski/mechanical-watch)
- **Category:** interactive explainer.
- **Signature moments:** reader-driven models beside the text, with a global pause.
- **Principle borrowed:** the reader holds the control; models sit beside the words that describe them (S18 spatial
  contiguity).
- **Applies to:** an explainer of how the product works, with reader-paced steps.
- **Do not copy:** the length; marketing pages are shorter.
- **Cliché marker:** *fresh*.

### The New York Times, "Snow Fall" (2013 Pulitzer for feature writing) and The Pudding
- **Category:** scrollytelling journalism.
- **Signature moments:** sticky graphics with text steps (E9); The Pudding's guide compares six libraries and calls
  scrolljacking bad practice (S36).
- **Principle borrowed:** observe scroll, never alter it.
- **Applies to:** the default scroll story pattern.
- **Do not copy:** Snow Fall's 2013 autoplay video habits.
- **Cliché marker:** *n/a*, a durable pattern.

### Horeca (Codrops case study, 10 June 2026)
- **Category:** Webflow production build.
- **Lessons (`stack.md`):** CSS sticky instead of GSAP pins where only scale, rotate and fade run; `gsap.set` inside
  scroll loops; scrub 0.3 looked like 0.1 at less CPU. The write-up opens its performance reflection with the line
  that performance is mostly about not animating things. "One trigger per section" is not stated as a rule.
- **Principle borrowed:** cut animation before optimizing it.
- **Do not copy:** it does not cover reduced motion; add it.

---

## Trending in 2026, judged

| Trend | Verdict | Note |
|---|---|---|
| Free SplitText line reveals everywhere | *Cliché now* | GSAP free since 3.13 and built into Webflow (verified); saturation is an inference |
| Cursor-reveal heroes after Lando Norris | *Cliché now* (verdict unverified) | Clones not opened by a checker |
| Dither and ASCII shader textures | *Saturating* (verdict unverified) | Wave confirmed in Codrops' 2025 review |
| Velocity marquee with skew | *Cliché now* (dates unverified) | E23 |
| Hover distortion galleries | *Dated* (dates unverified) | E27 |
| Bento grids that assemble | *Saturated* (low-confidence source) | E35 |
| Liquid glass | *Apple imitation* | Introduced by Apple 9 June 2025 (verified); "Chromium-only refraction" unverified |
| Sticky stacking cards | *Saturated* (verdict unverified) | E26 |
| OPTIKKA-style kinetic type | *Rising* (verdict unverified) | Not opened by a checker |
| CSS scroll timelines and View Transitions | *Fresh*, native browser capability | Baseline dates in `stack.md` |
| Live figures from real data | *Fresh* | E15 |
| Scroll velocity as data | *Fresh* | E24; dash.dropbox.com/mclarenf1 cited by Webflow's 2026 trends piece |

The "commoditization signal" behind these verdicts (an effect sold as a ready-made component on Framer, Webflow or
21st.dev) is the researcher's inference, not a measurement.
