# Section archetypes lens

The menu of section types a page is built from: what each section is for, when it earns its place, and how it
combines with its neighbors. Each option gives job, when, when not, mechanism with study key (full entries in
`science-and-psychology.md`), Next.js and Tailwind v4 build notes, accessibility, cliche risk and examples. Option ids
A1 to A20 keep the dossier's numbering (archetype O1 to O20).

The combination procedure that picks among these (morphological field, cross-consistency matrix, selection) lives in
`combination-engine.md`. The page-level sequence rules are below, because they are about how sections sit together.

**Rubric numbers govern.** Hero headline about 8 words or fewer (C3; the dossier's "12 words" is replaced); one
primary action (C8); a real product artifact in viewport 1 or 2 (C10); median 50 words or fewer per viewport (C5).
A hero, three cards and a call to action on every page is a template, not a design (design-director SKILL.md): a page assembled only from A1, A6 and A17 fails
layer 6. Each rubric check keeps the standing its Source column gives it (Rule, Ref or Judgement).

**Marketing-site rules bind.** Where the project has marketing-site rules
(`[CUSTOMIZE: path to your marketing-site rules]`, listed in `combination-engine.md` section 2.9), they may fix the
hero pattern, gradient headings, orbs, type classes, spacing tiers, card patterns and sub-page rules. Where an
archetype below argues against one, the rule stays the default (RULE-BOUND) and the conflict goes to the owner-decision
list (`[CUSTOMIZE: path to the owner-decision list]`). **Hero height, for the whole set**: research suggests about
`80svh` with the next section peeking; a rule that fixes a taller hero is RULE-BOUND.

**Example status.** (V) fetched on 11 December 2026 and the structure confirmed. (C) convention, not verified.

## Award context (for orientation, not as a recipe)

Awwwards Site of the Year: 2021 Prometheus Fuels; 2023 Lusion v3; 2024 Igloo Inc (by abeto); 2025 Lando Norris (by
OFF+BRAND), with Messenger (by abeto) as Developer Site of the Year. Whether the 2025 result was the jury award or the
"Users' Choice" award (the Awwwards name) could not be told apart. These are craft showcases; their structures are not evidence that a pattern
communicates.

---

## A1. Statement hero (type-led)
- **Looks like**: a large display headline making one claim and a text-face subhead; the next section peeks into
  view. Where a written hero pattern exists, A1 is built exactly as that pattern says, and anything it leaves out (for
  example an action) is a departure (U-rule).
- **Job**: orient the visitor in seconds.
- **When**: the value fits in about 8 words (C3).
- **When not**: the thing must be seen to be believed (A2); a generic claim.
- **Mechanism**: first-glance appeal from low complexity and a recognizable skeleton [LINDGAARD-2006], [TUCH-2012],
  [REINECKE-2013]; attention budget [FESSENDEN-2018]; false floors [FLAHERTY-2016].
- **Build**: Server Component; the h1 in the scale's largest display class (a gradient span only where a written rule
  mandates one; nothing above the largest step); any background image via `next/image` with `preload` and
  `fetchPriority="high"` only if it is the LCP element; height about `80svh` with a peek, or the rule's height where a
  written hero pattern fixes it, with the remaining viewport showing the next section's heading.
- **Accessibility**: one h1; every text pair checked against the contrast table (`color.md`): a deep brand hue and
  white are about 14:1 either way in the worked palette; a mid-saturation accent on white about 3.4:1 (large text and UI only).
- **Cliche risk**: high with an abstract headline and a gradient blob. Where a written rule mandates a gradient
  headline and orbs they are RULE-BOUND: distinctiveness then comes from a specific claim and an owned asset (B3),
  placed in the peek or the next section while the rule stands (inside the hero it is a departure).
- **Examples**: stripe.com (V), linear.app (V).

## A2. Product-shot hero
- **Looks like**: a headline with a large, real product UI.
- **Job**: prove the product is real and well made (C10).
- **When**: the UI is the differentiator.
- **When not**: generic or unfinished UI.
- **Mechanism**: informative images are looked at [NIELSEN-2010]; low complexity [TUCH-2012]; large media can create a
  false floor [FLAHERTY-2016].
- **Build**: `next/image` serving AVIF or WebP, `preload` plus `fetchPriority="high"`; an optional loop with a poster.
- **Accessibility**: descriptive alt; any loop over 5 seconds shown alongside other content needs a pause control (WCAG
  2.2.2); respect reduced motion.
- **Cliche risk**: medium (floating dashboard with a glow).
- **Examples**: cursor.com (V), raycast.com (V).

## A3. Tool hero (the tool is the hero)
- **Looks like**: a working widget in the hero showing a live result.
- **Job**: value by demonstration.
- **When**: the core value can be computed from 1 or 2 inputs from real, trustworthy data.
- **When not**: data that is not real or not confirmed. See I1: a lookup from a published table is usually
  supportable; an amount owed is not until the product stands behind the calculation.
- **Mechanism**: gives a reason to engage and scroll [SCHADE-2015]; otherwise convention (no study found).
- **Build**: client island in a server-rendered hero; `inputMode="decimal"`; result in `aria-live="polite"`; the
  default result server-rendered.
- **Accessibility**: labeled inputs, keyboard operable, result announced.
- **Cliche risk**: low.
- **Examples**: wise.com/us (V; the only verified example).

## A4. Proof strip (logos or a count)
- **Looks like**: a thin band under the hero.
- **Job**: borrow credibility fast.
- **When**: recognizable names or a large, honest, current number.
- **When not**: unknown logos. "Small numbers backfire" is Judgement, not evidence (it rests on one usability
  anecdote): show proof only when it is substantial and current.
- **Mechanism**: [SPIEGEL-2017] (observational); social proof depends on context [BOHNER-2014]; anything ad-like is
  skipped [PERNICE-2018]; fake activity is a dark pattern [MATHUR-2019].
- **Build**: a static `<ul aria-label="...">` of SVG logos; for a marquee, a duplicated track with a CSS keyframe, a
  pause button and `motion-reduce:animate-none`.
- **Accessibility**: a marquee must have a pause control (2.2.2, Level A).
- **Cliche risk**: high for the gray infinite marquee.
- **Examples**: stripe.com (V, logo marquee), linear.app (V, a count claim instead of logos).

## A5. Problem framing (reframe)
- **Looks like**: a large-type statement of the problem or a reframe, at most three lines.
- **Job**: create the gap the product fills; a reason to scroll.
- **When**: the audience does not yet feel the problem (common for infrastructure and new categories).
- **When not**: high-intent visitors.
- **Mechanism**: reason to scroll [SCHADE-2015]; claim headings [PERNICE-2019]; the Turn beat of P3.
- **Build**: a simple Server Component.
- **Accessibility**: no scroll reveal that hides words until scrolling.
- **Cliche risk**: medium ("Finance is broken").
- **Examples**: raycast.com (V), linear.app (V).

## A6. Feature bento
- **Looks like**: asymmetric tiles with a 2x2 hero tile.
- **Job**: show breadth while ranking features by tile size.
- **When**: 4 to 7 features of unequal weight.
- **When not**: features that need explaining; fewer than 4; all tiles equal.
- **Mechanism**: suits spotted and layer-cake scanning [PERNICE-2019]; complexity must stay low [TUCH-2012],
  [REINECKE-2013]; no NN/g bento study exists.
- **Build**: `grid md:grid-cols-6 auto-rows-[minmax(180px,auto)] gap-4`; hero tile `md:col-span-4 md:row-span-2`; stack
  by priority on mobile.
- **Accessibility**: DOM order matches visual priority; nothing hover-only.
- **Cliche risk**: very high in 2026; use real product fragments, not icons (B13).
- **Examples**: raycast.com (V), stripe.com (V, 6-card grid).

## A7. Alternating feature rows (zigzag)
- **Looks like**: two-column rows, copy beside a visual, alternating sides.
- **Job**: explain 3 to 5 features in depth.
- **When**: each feature needs a paragraph and has an informative image.
- **When not**: more than 2 to 3 rows of decorative images [FLAHERTY-2017]; more than 5 rows. Where a marketing-site
  rule mandates alternating full-bleed panels they are RULE-BOUND: keep them, with informative images, 2 to 3 rows.
- **Mechanism**: alternation makes scanning less predictable when images are decorative [FLAHERTY-2017]; attention
  decays with depth [FESSENDEN-2018].
- **Build**: `grid md:grid-cols-2 items-center gap-12`; swap even rows with `md:order-2` on the visual, keeping DOM
  order copy then visual.
- **Accessibility**: DOM order is copy, then visual.
- **Cliche risk**: medium; safe but forgettable.
- **Examples**: cursor.com (V), linear.app (V).

## A8. Pinned story (scroll-linked)
- **Looks like**: the section stays pinned while scrolling steps a diagram through 3 to 5 stages.
- **Job**: explain an ordered mechanism.
- **When**: a true sequence, a visual that carries the meaning, an exploring audience.
- **When not**: above the fold; pricing or docs; critical text only inside the sequence; mobile without a redesign; a
  second pinned section on the page.
- **Reconciling the evidence**: benchmarks.md endorses a pinned story for hard mechanisms (Goldsand), and NN/g finds
  that scrolljacking "leads to more user pain than benefits" (quoted) [PAUL-2023]. Both hold when these conditions are all met: below
  the fold and never first; one per page; 3 to 5 steps; normal scroll speed and direction (never altered); all step
  text in the DOM and also readable as a plain list; mixed with normal scrolling before and after; a stacked static
  list on mobile and under reduced motion; tested, including the scroll rate.
- **Mechanism**: [PAUL-2023]; learner-paced segments help [MAYER-2023]; one designated peak [KAHNEMAN-1993]
  (Judgement for web pages).
- **Build**: a tall wrapper (`h-[300vh]`) holding a `sticky top-0 h-svh` stage; steps driven by IntersectionObserver or
  CSS `animation-timeline: view()` with a fallback.
- **Accessibility**: all step text in the DOM; no motion-only state.
- **Cliche risk**: high.
- **Examples**: Apple product pages (C); Igloo Inc, Site of the Year 2024 (award verified, structure C).

## A9. Side-by-side comparison
- **Looks like**: a table comparing the product with the status quo or alternatives.
- **Job**: support a decision between known options.
- **When**: visitors already know the alternatives.
- **When not**: unverifiable competitor claims; more than 5 columns; any decoy column.
- **Mechanism**: comparison on screen relieves memory [COWAN-2001]; decoys are weak with realistic stimuli and
  manipulative [FREDERICK-2014]; overload moderators [CHERNEV-2015]. See P8.
- **Build**: semantic `<table>` with `<th scope>` and sticky headers; on mobile two visible columns with horizontal
  scroll; a "differences only" toggle.
- **Accessibility**: ticks carry text; color never the only signal.
- **Cliche risk**: low to medium; "all green ticks for us" reads as propaganda.
- **Examples**: apple.com/iphone/compare (V).

## A10. Timeline or ladder
- **Looks like**: ordered milestones with status tags.
- **Job**: momentum and honesty about what is next.
- **When**: three or more real milestones or thresholds: a shipped-and-next roadmap, or a schedule that advances by
  a cumulative count rather than by date (for example plan limits that rise with usage). Take the values from the
  project's source of truth (`[CUSTOMIZE: path to the source of product figures]`), and say in the column heading
  whether each row is a cumulative threshold or an increment.
- **When not**: aspirational dates; vague entries ("Q3: Expansion"); any countdown (urgency dark pattern); a ladder
  that does not say whether it shows cumulative thresholds or incremental counts (U-truth: label the column).
- **Mechanism**: horizontal tracks share carousel problems [NIELSEN-2013], [FLAHERTY-2016], so prefer vertical; a
  horizontal track is CAREFUL and allowed only under sequence rule 7 (5 items or fewer, overflow visible, never
  auto-advancing); a ladder of 6 or more steps is therefore vertical. Otherwise convention.
- **Build**: `<ol>` with status chips (and `<time dateTime>` only where real dates exist); vertical on mobile.
- **Accessibility**: status in text, not color alone.
- **Cliche risk**: low when real.
- **Examples**: ethereum.org/en/roadmap (V), cursor.com changelog (V).

## A11. Stat band
- **Looks like**: 3 or 4 large numerals, on white, muted or a night band; an accent-colored label passes on white
  only at large-text size (C11).
- **Job**: scale and reliability in seconds.
- **When**: numbers that are large, current and sourced: published figures from the project's source of truth or
  live figures with an "as of" date.
- **When not**: vanity or unsourced numbers; test-network figures presented as live-network figures.
- **Mechanism**: digits attract the spotted pattern [PERNICE-2019]; first two screens [FESSENDEN-2018].
- **Build**: `<dl>` with `tabular-nums`; values server-rendered with an "as of" date and a source footnote.
- **Accessibility**: a static figure never counts up and renders at its final value; only a figure the product
  updates may change in place (motion-director E15), with the real value in the text.
- **Cliche risk**: medium; count-ups are tired, and on static numbers they are avoided.
- **Examples**: stripe.com (V), wise.com/us (V).

## A12. Testimonial wall
- **Looks like**: a masonry of quotes with faces, names and roles (masonry suits quotes because nothing needs aligning
  across columns; it never carries a comparison, engine 2.2).
- **Job**: peer reassurance.
- **When**: 6 or more real, attributable quotes.
- **When not**: anonymous quotes; fewer than 4 (use featured quotes).
- **Mechanism**: [SPIEGEL-2017]; [BOHNER-2014]; real faces [CYR-2009].
- **Build**: `columns-1 md:columns-2 lg:columns-3` with `break-inside-avoid`; each quote a `<figure>` with
  `<blockquote>`.
- **Accessibility**: no auto-scrolling; any marquee pausable.
- **Cliche risk**: medium; the double-row marquee is overused.
- **Examples**: cursor.com (V), raycast.com (V).

## A13. Case-study cards
- **Looks like**: a logo, one quantified outcome and a link per card.
- **Job**: specific, quantified proof.
- **When**: named partners have approved measurable outcomes.
- **When not**: vague or unapproved outcomes.
- **Mechanism**: third-party evidence [FOGG-2002] (direction); P10.
- **Build**: server-rendered grid; whole card clickable via a stretched link (`after:absolute after:inset-0`).
- **Accessibility**: descriptive link names, never repeated "Learn more".
- **Cliche risk**: low.
- **Examples**: stripe.com (V), vercel.com (V).

## A14. Interactive demo (sandbox)
- **Looks like**: a constrained simulation of the product.
- **Job**: feel the product without signing up.
- **When**: interaction is the value and a safe simulated mode exists.
- **When not**: anything needing an account, a wallet connection or real funds; heavy bundles in the first viewport.
- **Mechanism**: few readers interact, so the static frame must tell the story [HOHMAN-2020]; no direct study of
  marketing sandboxes.
- **Build**: `dynamic(() => import('./Demo'), { ssr: false })` behind a static poster, loaded near the viewport; mocked,
  deterministic data.
- **Accessibility**: keyboard operable, a skip link, a text description.
- **Cliche risk**: low.
- **Examples**: raycast.com (V), vercel.com (V; its terminal block is static).

## A15. Pricing or plan tiers
- **Looks like**: 2 to 4 tier cards, one marked recommended, a period toggle.
- **Job**: a ready visitor self-selects.
- **When**: a real tiered model. Tiers of a different kind (for example account levels with different limits) can
  use this layout as an explainer, not a sale.
- **When not**: custom-only arrangements (use A17 plus A16); decoy tiers.
- **Mechanism**: the tier count is convention, not research; decoys are unreliable and manipulative
  [FREDERICK-2014]; overload only under moderators [CHERNEV-2015].
- **Build**: a recommended card marked in text and with `ring-2 ring-(--color-action)`; the toggle a real radio group.
- **Accessibility**: "Recommended" in text, not only color or size.
- **Cliche risk**: low; visitors expect it.
- **Examples**: vercel.com (V; date-stamp any pricing observation, for example its Pro plan's USD 20.00 platform fee
  including USD 20.00 of usage credit).

## A16. FAQ
- **Looks like**: 5 to 10 questions as an accordion or an open list.
- **Job**: remove last objections and carry honest caveats.
- **When**: repeated pre-decision questions; required caveats.
- **When not**: a dumping ground for content that belongs on the page.
- **Mechanism**: serves late scrollers and objections [FESSENDEN-2018]; P13.
- **Build**: native `<details>` styled with `group-open:`; FAQPage structured data server-side.
- **Accessibility**: native `<details>` works with keyboard and screen readers.
- **Cliche risk**: low.
- **Examples**: vercel.com (V), ethereum.org/en/roadmap (V).

## A17. Closing invitation
- **Looks like**: a full-width band with a restated promise and one primary action. Where a rule asks for two
  buttons, one visibly primary and one visibly secondary meets the rule and C8 together.
- **Job**: convert those who reached the end; end strong.
- **When**: always.
- **When not**: directly under the same action.
- **Mechanism**: end strong [KAHNEMAN-1993] (applied to pages by Judgement); a full-width band can be a false floor, so
  the footer must follow visibly [FLAHERTY-2016].
- **Build**: on light a flat muted band; on night a near-black band with light noise and an accent button with a dark
  label (check it passes 4.5:1) or a white button; a gradient heading, where a rule mandates one, sits on a light
  lead-in above a night band if a dark stop falls under 3:1. Which color a call to action takes comes from the canon or
  the marketing-site rules. Product uses canon tokens.
- **Accessibility**: button labels name the action.
- **Cliche risk**: low; the craft is in the copy.
- **Examples**: stripe.com, raycast.com, linear.app, cursor.com (all V).

## A18. Footer as a destination
- **Looks like**: doormat navigation, newsletter sign-up, region, compliance information.
- **Job**: last-chance navigation and trust.
- **When**: several audiences.
- **When not**: a full site map; keep two levels.
- **Mechanism**: medium breadth and depth with clear labels [LARSON-1998]; end strong [KAHNEMAN-1993] (Judgement).
- **Build**: `<footer>` with `<nav aria-label="Footer">`; newsletter via a server action.
- **Accessibility**: never collapsed; legible contrast.
- **Cliche risk**: medium for the giant-wordmark footer.
- **Examples**: stripe.com (V), raycast.com (V), wise.com/us (V).

## A19. Agent dock
- **Looks like**: copyable install commands, API or MCP links, `llms.txt`.
- **Job**: serve developers and the agents working for them.
- **When**: a real API, SDK or MCP server exists.
- **When not**: general-public audiences only; commands not production-ready.
- **Mechanism**: a real artifact as evidence (C10); first two screens for developer pages [FESSENDEN-2018].
- **Build**: `<pre><code>` with a copy button announcing success through `aria-live`; a static `/llms.txt` route.
- **Accessibility**: code blocks focusable (`tabIndex={0}`); labeled copy button.
- **Cliche risk**: low but rising.
- **Examples**: vercel.com (V), stripe.com developer section (V).

## A20. Living-proof ribbon (changelog or news)
- **Looks like**: 3 or 4 dated update cards.
- **Job**: prove the project is alive.
- **When**: updates at least monthly.
- **When not**: dates that would go stale (Judgement: stale dates look worse than none).
- **Mechanism**: recency as social proof, by analogy only.
- **Build**: Server Component with ISR (`revalidate`).
- **Accessibility**: `<time>` elements; no auto-rotation [NIELSEN-2013].
- **Cliche risk**: low.
- **Examples**: cursor.com (V), stripe.com (V).

---

## Page-level sequence rules

1. **One scroll-linked section at most**; never first; never on pricing or docs [PAUL-2023].
2. **Neighbors differ**: no two adjacent sections share both tone and density; no uniform giant gaps; each next
   section peeks [FLAHERTY-2016].
3. **Front-load**: orientation plus one proof section within the first two screens [FESSENDEN-2018]; a real product
   artifact in viewport 1 or 2 (C10).
4. **Vary proof**: do not stack proof sections of the same family back to back.
5. **End strong**: A17 then A18, optionally preceded by A16 [KAHNEMAN-1993] (Judgement).
6. **One peak**: exactly one designated peak section (usually A3, A8 or A14); the rest stay calm [TUCH-2012],
   [REINECKE-2013].
7. **No carousels by default**: any horizontal track holds 5 items or fewer, shows overflow and never auto-advances
   [NIELSEN-2013]; A10 follows this rule too (CAREFUL in `combination-engine.md` 2.2).
8. **Not the template**: if the page reads as hero, three cards, invitation, at least one section must be rethought
   (design-director layer 6).
9. **A sub-page has its own layout identity**: its section skeleton differs from its parent's and its siblings',
   inside the same tokens, type classes and card patterns; start from a sub-page pattern the project has already
   proven (`[CUSTOMIZE: path to your sub-page patterns]`).

## Compatibility with other lenses (summary)

- A1 pairs with L7, T3 and G12 (G12's "no image" is a departure wherever a written hero pattern mandates an image
  layer); A2 with L8
  and G1; A3 with L9 and I1; A8 with L17, G8 and M4; A9 with P8; A10 with vertical lists (a horizontal track only
  under rule 7); A11 with T17, T9 and L19; A16 with I7 and P13; A17 with K2 or K3 bands.
- Clashes: A1 with scroll-linked motion; A4 or A12 with an unpausable marquee; A6 with a table or with sparse density;
  A8 above the fold or twice per page; any decoy in A9 or A15.
- Owner flags (U): 3D and sandboxes need budget approval (U-cost); naming competitors, financial figures and future
  dates need compliance sign-off (U-legal); tools, stat bands and ribbons need a live, trustworthy data source
  (U-data); a capability shown must exist (U-truth); a written rule kept or departed from (U-rule, with its
  owner-decision entry).
