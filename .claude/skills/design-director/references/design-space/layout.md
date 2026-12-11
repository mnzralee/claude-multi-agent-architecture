# Layout and composition lens

The menu of layout options for a page, section or component. Each option carries its job, when to use it, when not
to, the mechanism with its study key (full entry in `science-and-psychology.md`), build notes for Next.js and
Tailwind v4, accessibility, cliche risk and examples.

Option ids L1 to L20 keep the dossier's numbering (layout O1 to O20) so a reader can trace each back to the research.

**Precedence.** Token values (colors, spacing, radii) come from the design canon
(`[CUSTOMIZE: path to your design-system canon]`), not from this file. Behavior, states
and accessibility on product screens follow the UX contract (uiux-designer). This file decides composition. Where it
quotes a rubric number, the rubric governs: one h1 of about 8 words or fewer (C3), a median of 50 words or fewer per
viewport (C5), one primary action (C8), a real product artifact in viewport 1 or 2 (C10), 44px targets (C12).
Each rubric check keeps the standing its Source column gives it (Rule, Ref or Judgement; `combination-engine.md`
section 0).

**Marketing-site rules.** Where the project has marketing-site rules
(`[CUSTOMIZE: path to your marketing-site rules]`), they bind composition on marketing pages too: often a hero
pattern, type classes, section spacing tiers, section grounds, card patterns, container widths and sub-page rules
(listed in `combination-engine.md` section 2.9). Where research below argues against one of them, the rule stands as
the default, the option is marked RULE-BOUND, and the conflict goes to the owner-decision list
(`[CUSTOMIZE: path to the owner-decision list]`). **Hero height, for the whole set**: research suggests about `80svh`
with the next section peeking; a rule that fixes a taller hero (for example `h-[90vh]`) is RULE-BOUND, and the
remaining space then shows the next section's heading, not blank padding.

**Example status.** [checked] means a researcher fetched the page on 11 December 2026 and confirmed the structure.
[UNVERIFIED] means prior knowledge only: check the live site before citing it.

## What the evidence says about layout, in six lines

1. Attention is top-weighted and decays fast: 57% of viewing time above the fold, 74% in the first two screens
   [FESSENDEN-2018]. Front-load every section.
2. Attention leans left: 80% of fixations on the left half for left-to-right readers [FESSENDEN-2017].
3. Readers scan by headings, digits and the left edge; weak formatting produces the F-pattern failure mode
   [PERNICE-2017], [PERNICE-2019].
4. First-glance appeal rests on low visual complexity and a recognizable skeleton [TUCH-2012], [REINECKE-2013],
   formed within about 50 ms [LINDGAARD-2006]. This is appeal, not a decision to leave.
5. Grouping is done by proximity, common region and similarity; cues compete [WAGEMANS-2012] (review, V2; common
   region was first shown in [PALMER-1992], V3, kept as the original source).
6. False floors (a full-screen hero with no scroll cue, full-width bands, big gaps) end the visit early
   [FLAHERTY-2016]; anything that looks like an ad is skipped [PERNICE-2018].

## Hierarchy rules every option inherits

- At most three sizes, three contrast levels for complex designs, and no more than two elements at the largest size
  (Kelley Gordon, "Visual Hierarchy", NN/g 2021, as confirmed by the layout fact-check).
- Check with a squint or blur test at a few blur levels. The often-quoted 5, 10 and 20px come from one NN/g example,
  not a standard (rubric C19 is the project's squint check). A machine importance map [BYLINSKII-2017] is a usable
  second opinion.
- Reading order follows DOM order; never reorder visually in a way that breaks focus order.
- Every layout reflows at 320 CSS px (WCAG 1.4.10); only the part that truly needs two dimensions (a data table) may
  scroll sideways.

---

## L1. 12-column fluid grid in a max-width container (default chassis)
- **Looks like**: a centered container of about 1200 to 1280px, 12 columns, fixed gutters; content spans 12, 8, 6, 4
  or 3 columns and collapses to 4 columns on mobile.
- **Job**: consistent alignment and rhythm across every section.
- **When**: almost always, as the chassis underneath.
- **When not**: never as the only idea. Every section on 12 columns with equal cards reads as a template.
- **Mechanism**: alignment and proximity carry grouping [WAGEMANS-2012]; order lowers perceived complexity
  [TUCH-2012], [REINECKE-2013]; a consistent grid feeds the VisAWI simplicity and craftsmanship facets
  [MOSHAGEN-2010].
- **Build**: container widths from the project's rules (`[CUSTOMIZE: container widths]`; for example
  `mx-auto max-w-6xl px-4 sm:px-6 lg:px-8` for card grids, `max-w-7xl` for full-bleed panels, `max-w-3xl` or
  `max-w-xl` for prose); inside it `<div
  className="grid grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-x-6">` with `col-span-*` and `lg:col-start-*`.
- **Accessibility**: DOM order is reading order; avoid `order-*` that breaks focus order; reflow at 320px.
- **Cliche risk**: low as a chassis, high as a visible style.
- **Examples**: https://stripe.com [checked: hero, logo wall, product section, stats band], https://linear.app
  [checked].

## L2. Swiss modular grid (columns plus rows)
- **Looks like**: visible order; type and images snap to modules on a baseline; generous margins; flush-left,
  ragged-right text; strong asymmetric balance; often near-monochrome.
- **Job**: signals rigor and precision; suits infrastructure, finance and protocols.
- **When**: institutional and technical credibility; documentation-like marketing; an infrastructure voice.
- **When not**: playful consumer brands, or content too irregular to fit the modules.
- **Mechanism**: order and a recognizable "serious technical" skeleton [TUCH-2012]; simplicity facet
  [MOSHAGEN-2010]. The prototypicality evidence is from company homepages, so applying it to another category is an
  extrapolation.
- **Build**: `grid grid-cols-12 auto-rows-[minmax(6rem,auto)]`; make the 4px or 8px spacing scale a multiple of the
  body line height; `text-box-trim` where supported; hairline rules with `border-t border-zinc-200` on light,
  `border-white/10` on night.
- **Accessibility**: thin rules are decorative, never the only grouping cue.
- **Cliche risk**: medium; "Swiss revival" has been popular since about 2023. Stays fresh with the brand's own type
  and real data.
- **Examples**: no verified live example gathered; search the Awwwards grid collections before citing.

## L3. Two-thirds reading column (editorial measure)
- **Looks like**: main text in about 8 of 12 columns with an optional 4-column aside (contents, metadata, sticky
  action); measure capped at about 65 to 75 characters.
- **Job**: long-form reading: a specification, documentation, legal pages.
- **When**: any page where people read for commitment [PERNICE-2019].
- **When not**: landing heroes; dashboards where comparison needs width.
- **Mechanism**: comprehension favored a medium line (about 55 cpl) over a long one (100 cpl) in Dyson and
  Haselgrove 2001, as reported in [DYSON-2004], while long lines read faster (Dyson and Kipping 1998, same source); layer-cake scanning needs informative headings
  [PERNICE-2019]. GOV.UK caps lines at 75 characters (confirmed).
- **Build**: `<article className="lg:col-span-8 max-w-[70ch]">` plus `<aside className="lg:col-span-4 lg:sticky
  lg:top-24 self-start">`; `prose` from @tailwindcss/typography with brand overrides.
- **Accessibility**: supports WCAG 1.4.8 (AAA, 80 characters or fewer); a sticky aside must not cover content at
  400% zoom.
- **Cliche risk**: very low.
- **Examples**: https://www.gov.uk [rule documented: 1020px default width, two-thirds column, 75 characters].

## L4. Asymmetric split grid (5/7, 4/8, 62/38)
- **Looks like**: an off-center composition; the narrow column holds label, heading and short copy; the wide column
  holds media, a diagram or data.
- **Job**: tension and one clear dominant element without centering everything.
- **When**: feature explanations, "how it works", text paired with a diagram.
- **When not**: when both sides matter equally (use L10); on mobile it must stack.
- **Mechanism**: hierarchy by scale (Gordon 2021); the left column is seen first for left-to-right readers
  [FESSENDEN-2017], so the heading goes there. A 62/38 split is a taste choice, never an efficacy claim
  [GREEN-1995], [MARKOWSKY-1992].
- **Build**: `lg:grid-cols-12` with `lg:col-span-5` and `lg:col-span-7`; flip with `lg:col-start-6` and keep DOM
  order.
- **Accessibility**: mobile stack is heading, media, copy or heading, copy, media; proximity must survive the stack.
- **Cliche risk**: low.
- **Examples**: [UNVERIFIED] Vercel feature sections.

## L5. Broken grid and overlap
- **Looks like**: elements cross column edges or overlap bands: an image breaking out of its card, a headline over a
  photo, offset tiles.
- **Job**: energy, editorial voice, memorability, signaling craft.
- **When**: one signature moment per page (a hero or a manifesto band).
- **When not**: task flows, dense information, forms; never on every section.
- **Mechanism**: raises complexity and lowers prototypicality, which costs first-glance appeal if overused
  [TUCH-2012], [REINECKE-2013]; overlap can break common region and figure-ground [WAGEMANS-2012] (common region after [PALMER-1992], V3).
- **Build**: explicit overlapping placement (`col-start-2 col-end-9 row-start-1` against `col-start-7 col-end-13
  row-start-1`) plus `z-10`; negative margins inside a container query (`@lg:-mt-24`).
- **Accessibility**: text over images needs a contrast scrim; overlap must not hide focusable controls; check 320px
  reflow.
- **Cliche risk**: medium-high on agency and portfolio sites.
- **Examples**: none verified.

## L6. Bento grid
- **Looks like**: a mosaic of rounded tiles of mixed spans (2x2, 1x2, 1x1); each tile holds one feature, metric or
  micro-visual.
- **Job**: many capabilities at a glance; a buffet for the spotted scanning pattern [PERNICE-2019].
- **When**: overviews of 5 to 9 truly parallel features with one hero tile as the entry point (a benchmark
  "bento with one entry point"). The 5 to 9 range is Judgement; the engine's 2.5 row uses the same range.
- **When not**: sequential stories or steps; features that are not parallel. It loses hierarchy when it stacks into
  one column on mobile (a common practitioner critique, not research).
- **Mechanism**: each tile is a common region [WAGEMANS-2012] (originally [PALMER-1992], V3); size carries importance, so no more than two tiles at the
  largest size (Gordon 2021); too many tiles raises complexity [REINECKE-2013]. Tiles must not look like ads
  [PERNICE-2018].
- **Build**: `grid grid-cols-6 auto-rows-[12rem] gap-4`, hero tile `col-span-4 row-span-2`; wrap each tile in
  `@container` (`@md:flex-row`); on mobile a 2-column or single-column stack sorted by importance.
- **Accessibility**: a heading per tile; logical DOM order; a tile is clickable only if the whole tile is one link
  with an accessible name.
- **Cliche risk**: HIGH in 2026; saturated across SaaS and AI sites. De-cliche with real product data, uneven rhythm
  and brand-specific micro-graphics (see B13).
- **Examples**: [UNVERIFIED] Apple product highlights pages.

## L7. Statement hero (type-led)
- **Looks like**: a large headline, one line of subhead, minimal or no graphic, generous ground. Where a written hero
  pattern exists (for example a white ground, a centered narrow column, a gradient headline, a one-line subtitle, a
  faint background image and animated orbs), every marketing hero follows it, and anything else is a departure
  (U-rule).
- **Job**: positioning in one sentence; brand voice.
- **When**: a clear, differentiated proposition.
- **When not**: when the thing is unfamiliar and visitors must see it to get it (L8 or L9, departures wherever a
  written hero pattern fixes L7); a hero that hides every sign of the next section [FLAHERTY-2016].
- **Mechanism**: first-glance appeal rests on low complexity [TUCH-2012], [LINDGAARD-2006]; the top earns the most
  attention [FESSENDEN-2018]; at most two elements at the largest size (Gordon 2021).
- **Build**: `<section className="relative min-h-[80svh] flex items-center justify-center overflow-hidden px-6
  pt-20 pb-10">`, an optional background layer, then the h1 in the scale's largest display class and one subtitle
  paragraph; the next section's heading shows in the remaining viewport. Where a written hero pattern exists, build
  exactly that pattern instead. No raw size utilities or ad hoc `clamp()`: anything above the scale's largest display
  step is an owner decision.
- **Accessibility**: one h1; contrast checked per token pair (`color.md`, "Building the contrast table"; in its worked
  palette a mid-saturation accent is about 5.9:1 on night, fine for text, and white on it is about 3.4:1, large text only).
- **Cliche risk**: medium ("giant gradient headline"). Where a written rule sets the headline in a gradient, it is
  RULE-BOUND; rubric C9 is Judgement and names that rule as standing, and the research is the case for change.
- **Examples**: https://stripe.com [checked: headline and subhead, CTAs, logo wall].

## L8. Product-in-hero
- **Looks like**: headline and action above or beside a large, real product UI shot or a live, read-only component.
- **Job**: show, do not tell; grounds an abstract promise (rubric C10).
- **When**: the product has a UI people use (an app, a dashboard, a data explorer).
- **When not**: the UI is not finished or not attractive; infrastructure with no UI (use L10 with a diagram).
- **Mechanism**: informative images are looked at, filler is not [NIELSEN-2010]; crop to the one flow that matters to
  keep complexity low [TUCH-2012].
- **Build**: Next.js `<Image preload sizes="(min-width:1024px) 1100px, 100vw">` with an AVIF screenshot (Next 16
  deprecates `priority`; `preload` does not set `fetchPriority` by itself, so add `fetchPriority="high"` on the LCP
  image), or a real React component rendered read-only; overflow the container with `-mx-[5vw]` for scale.
- **Accessibility**: descriptive alt text; a rendered component is `inert` or genuinely operable.
- **Cliche risk**: low-medium.
- **Examples**: https://linear.app [checked: headline, CTAs, product screenshot].

## L9. Tool-in-hero (live widget)
- **Looks like**: the first screen is a working tool.
- **Job**: zero-step value; the visitor does the core job at once.
- **When**: one dominant task that the product genuinely supports.
- **When not**: when the audience first needs trust or context; when the tool needs an account connection before it
  is useful. A lookup built from a published table is usually possible; any calculation of an amount owed waits until
  the product stands behind the rule (see I1 and the engine's worked example 4.2 C).
- **Mechanism**: task-driven readers use the spotted pattern and ignore decoration [PERNICE-2019], [NIELSEN-2010];
  never auto-cycle demo states [NIELSEN-2013].
- **Build**: a client island in a server page (`"use client"` on the widget only); debounced inputs; results region
  with `aria-live="polite"`.
- **Accessibility**: labels, error text, keyboard operation; live regions not chatty.
- **Cliche risk**: low (rare and high-signal).
- **Examples**: [UNVERIFIED] https://app.uniswap.org (swap widget first).

## L10. Split hero (text plus visual, 50/50 or 5/7)
- **Looks like**: text on the left, visual on the right (diagram, product, data).
- **Job**: a balanced proposition plus proof; the safe, high-clarity default.
- **When**: most product and feature landing pages.
- **When not**: when maximum drama is needed (L11) or the visual is weak.
- **Mechanism**: left-weighted attention reads the text first [FESSENDEN-2017]; a prototypical skeleton is judged fast
  [TUCH-2012].
- **Build**: `lg:grid-cols-12` with two `col-span-6`; on mobile the visual goes below the text, or above only if it
  is informative.
- **Accessibility**: as L4; the visual must not push the action out of view at 320px reflow.
- **Cliche risk**: medium (the template default).
- **Examples**: widespread; no specific site checked.

## L11. Full-bleed media hero
- **Looks like**: edge-to-edge photo or video with an overlaid headline.
- **Job**: emotion, place, physical scale.
- **When**: real-world stories with real people in real places.
- **When not**: abstract technology with stock imagery (ignored, [NIELSEN-2010]); slow connections. A full-screen
  hero with no scroll cue made 6 of 8 testers miss that the page scrolled [FLAHERTY-2016]. Where a written hero
  pattern sets the image layer faint, a full-strength photo is a departure (U-rule).
- **Mechanism**: [FLAHERTY-2016], [NIELSEN-2010]; moving media is an ad cue [PERNICE-2018].
- **Build**: `<section className="relative min-h-[80svh]">` (research suggests about `80svh` with a peek) with Next
  `<Image fill preload fetchPriority="high" className="object-cover">` and a scrim (`bg-linear-to-t from-black/70`;
  check the canon where it forbids gradient fills). Video: `muted playsInline`, a poster and a visible pause
  control.
- **Accessibility**: WCAG 2.2.2 requires pause, stop or hide for auto-starting motion that lasts more than 5 seconds
  and is shown alongside other content; text contrast over the scrim; honor reduced motion.
- **Cliche risk**: medium; high with stock footage.
- **Examples**: [UNVERIFIED] Apple campaign pages.

## L12. Layer-cake section stack (informative headings)
- **Looks like**: each section opens with a short heading that states a claim (not a label) and a one to two line
  summary, then detail; consistent heading styles.
- **Job**: makes the page scannable by headings, the most efficient non-committed pattern; this is the skim test
  (rubric C1).
- **When**: every long page. It is a rule more than an option.
- **When not**: never skipped; in the hero the heading is the h1.
- **Mechanism**: the F-pattern is the failure mode [PERNICE-2017]; layer-cake scanning [PERNICE-2019]; attention
  decay [FESSENDEN-2018].
- **Build**: the project's section-heading component if it has one (`[CUSTOMIZE: component path]`), the scale's
  second display or h2 class (plus a gradient span only where a written rule mandates one) and `scroll-mt-*` anchors;
  a correct h2/h3 outline.
- **Accessibility**: the heading outline lets people using screen readers navigate the same way.
- **Cliche risk**: none.
- **Examples**: https://linear.app [checked: Intake, Plan, Build, Review sequence].

## L13. Aligned feature list (instead of zigzag)
- **Looks like**: feature rows with the image always on one side, or a 3-column feature grid with icons aligned to
  text.
- **Job**: efficient comparison of parallel features.
- **When**: four or more parallel features.
- **When not**: a short narrative with varied pacing may alternate, for 2 to 3 rows with informative images only.
  Where a marketing-site rule mandates alternating full-bleed panels it is RULE-BOUND: keep it, with informative
  images.
- **Mechanism**: decorative images in alternating rows made scanning less predictable [FLAHERTY-2017].
- **Build**: `grid md:grid-cols-3 gap-8`, or the row markup in the screen's own file with the visual's order
  swapped; a shared row component with a `reverse` prop only once a third screen uses it.
- **Accessibility**: decorative images `alt=""`.
- **Cliche risk**: low.
- **Examples**: [UNVERIFIED].

## L14. Card grid with common region
- **Looks like**: uniform cards (tint or border) in 2 to 4 columns, each with a title, a short description and one
  action.
- **Job**: browsable sets: use cases, partners, articles, docs.
- **When**: separate objects that need clear boundaries where whitespace alone fails.
- **When not**: items that are not separate objects (proximity alone does it); boxes inside boxes add clutter.
- **Mechanism**: a shared region groups its contents [WAGEMANS-2012] (originally [PALMER-1992], V3); proximity can
  do the job when space allows [WAGEMANS-2012].
- **Build**: the project's card patterns where they exist (for example solid default, colored top border,
  left-border accent, dark card on night; not every card the same) inside the card-grid container; `grid gap-6
  [grid-template-columns:repeat(auto-fill,minmax(18rem,1fr))]`; each card an `@container`;
  whole-card link with `relative` on the card and `after:absolute after:inset-0` on the title link.
- **Accessibility**: one link per card, no nested interactives, visible focus ring. A card border needs 3:1 only if it
  is required to identify the component (WCAG 1.4.11). A deep brand hue on a near-black night can be about 1.4:1,
  so a border in that hue alone cannot define a card on night.
- **Cliche risk**: low-medium.
- **Examples**: [UNVERIFIED].

## L15. Density modes: spacious editorial against dense data
- **Looks like**: marketing sections on the project's section spacing tiers with one idea per screen; data explorer
  and dashboard areas at an 8 to 16px rhythm with tables and small multiples.
- **Job**: match density to task: persuasion is sparse, monitoring is dense. Maps to the engine's density dimension
  (N1 to N3) and rubric C5.
- **When**: pick one mode per surface. A marketing site is usually spacious; data explorers and money apps are
  dense.
- **When not**: both modes in one section; airy data screens that force comparison through memory [COWAN-2001].
- **Mechanism**: complexity lowers first-glance appeal [TUCH-2012], [REINECKE-2013]; recognition beats recall for
  comparison [COWAN-2001]; margins help reading in direction only [CHAPARRO-2004] (the "20% comprehension" figure is
  folklore).
- **Build**: named section spacing tiers, never an arbitrary `py-*` (`[CUSTOMIZE: your section spacing tokens]`; for
  example: compact, about py-12 lg:py-16, for N3 sub-sections and FAQ items; standard, about py-16 lg:py-24, for
  N2; major, about py-20 lg:py-32, for N1 key propositions; hero, about py-24 lg:py-40, for heroes only). In product
  the canon spacing scale, with a `data-density="compact"` variant on ADM surfaces.
- **Accessibility**: dense mode keeps the 44px target rule (rubric C12; WCAG 2.5.8's 24px is the legal floor, not
  the rubric's rule) and still reflows, tables excepted.
- **Cliche risk**: n/a.
- **Examples**: https://stripe.com [checked: a dense stats band inside a spacious page].

## L16. Section rhythm and pacing (cadence of bands)
- **Looks like**: a deliberate sequence that alternates density, tone and media (statement, proof strip, deep
  feature, breather, comparison, invitation); varied heights; each section edge peeks the next.
- **Job**: sustains attention through the decay curve and gives the eye rests.
- **When**: every page longer than three screens.
- **When not**: full-width color bands or heavy rules where the reader might think the page ends [FLAHERTY-2016].
- **Mechanism**: put the most persuasive proof in the first two screens [FESSENDEN-2018]; the zone around 600 to
  1,200px earns high dwell in media analytics [CHARTBEAT-ND] (media-skewed, apply with care); nothing that must be seen
  goes in an ad-like position or treatment [PERNICE-2018]. People scroll when there is a reason [SCHADE-2015].
- **Build**: a page schema (CMS or MDX array) of section types, each with a tone (white, a flat muted ground, or a
  night band with light noise; hard cuts) and a spacing tier (compact, standard, major, hero) that follows its
  density (N3, N2, N1); lint rule: no two identical section types adjacent. On a sub-page the sequence also gives the
  page a layout identity distinct from its parent and siblings.
- **Accessibility**: landmarks (`<main>`, `<section aria-labelledby>`) and a skip link.
- **Cliche risk**: low.
- **Examples**: https://stripe.com and https://linear.app [checked section orders].

## L17. Sticky split (pinned column scroller)
- **Looks like**: one column (heading or step index) stays pinned while the other scrolls through steps; or a pinned
  visual that updates.
- **Job**: explain a multi-step process without losing context.
- **When**: 3 to 6 sequential steps sharing one visual.
- **When not**: mobile (collapse to a normal stack); fewer than 3 steps; never with altered scroll speed or direction
  [PAUL-2023].
- **Mechanism**: persistent context and proximity [WAGEMANS-2012]; layer-cake headings per step [PERNICE-2019];
  learner-paced segments help understanding [MAYER-2023].
- **Build**: `lg:grid-cols-12`, `lg:sticky lg:top-24 self-start` on the pinned column; step activation via
  IntersectionObserver in a small client component.
- **Accessibility**: sticky content must not cover content at zoom; state is never conveyed by motion alone.
- **Cliche risk**: medium.
- **Examples**: [UNVERIFIED]. Benchmarks.md names Goldsand's pinned story as the reference for hard mechanisms.

## L18. Intrinsic and container-query components
- **Looks like**: components that lay out by their own width; the same card is horizontal in a wide slot and vertical
  in a sidebar.
- **Job**: a reusable design system that survives CMS-driven placement.
- **When**: default for every component.
- **When not**: page-level macro layout (keep viewport breakpoints); very old browser targets.
- **Mechanism**: container size queries reached Baseline widely available on 14 August 2025; style queries reached
  newly available on 19 May 2026 with Firefox 151 (layout fact-check). Proximity holds inside components when the page
  restacks [WAGEMANS-2012].
- **Build**: `<div className="@container"><div className="grid gap-4 @md:grid-cols-[8rem_1fr]">`; Tailwind v4.3
  container steps run from `@3xs` (16rem) to `@7xl` (80rem); `clamp()` with `cqi` for fluid type inside components.
- **Accessibility**: test at 320px, 400% zoom and with WCAG 1.4.12 text-spacing overrides.
- **Cliche risk**: none (infrastructure).
- **Examples**: technique.

## L19. Proof strip and stats band
- **Looks like**: a slim row of logos or 3 to 4 large numbers right after the hero.
- **Job**: credibility inside the first two screens.
- **When**: real, verifiable logos or figures: published figures from the project's source of truth or live counts
  the product can actually show.
- **When not**: fake or vanity numbers; auto-scrolling marquees without a pause [NIELSEN-2013]; ad-like styling
  [PERNICE-2018].
- **Mechanism**: placement in the high-attention zone [FESSENDEN-2018], [CHARTBEAT-ND]; digits attract the spotted
  pattern [PERNICE-2019].
- **Build**: a server component with ISR (`revalidate`) for live figures; `tabular-nums`; any marquee honors reduced
  motion and has a pause control.
- **Accessibility**: list semantics (`<ul>`); logo alt text names the organization.
- **Cliche risk**: medium (logo walls are expected).
- **Examples**: https://stripe.com [checked: logo strip then stats], https://linear.app [checked: a count claim in place of a logo wall].

## L20. Centered single-column narrative
- **Looks like**: centered headings, one column, large media between short text blocks.
- **Job**: a linear, cinematic story; an announcement or manifesto.
- **When**: short announcement pages.
- **When not**: long text (centered multi-line paragraphs fight left-edge scanning, [PERNICE-2017],
  [FESSENDEN-2017]); comparison content.
- **Mechanism**: low complexity [TUCH-2012], but paragraphs over two lines conflict with left-weighted scanning.
- **Build**: `mx-auto max-w-3xl text-center` for headings only; body copy left-aligned.
- **Accessibility**: fine if body copy stays left-aligned.
- **Cliche risk**: medium.
- **Examples**: [UNVERIFIED].

---

## Compatibility with other lenses

**Pairs well**
- L2 Swiss grid with a strict type scale tied to the baseline (T1, T12), color restraint with one accent (K4, K11)
  and diagrams drawn on the same module (G8, G10).
- L7 statement hero, then L19 proof strip, inside L16 rhythm: the classic high-trust opening. Content must be present
  without waiting for an entrance animation (motion M2).
- L8 product-in-hero with presentation P10 (verify, do not trust) and L18 so the UI shot scales.
- L9 tool-in-hero with interaction I1 and I11: immediate feedback, inline validation, `aria-live`.
- L12 layer-cake with every option: it is a base requirement.
- L14 cards with L18 container queries.
- L17 sticky split with step-change motion M3, reduced-motion safe.
- L6 bento with custom micro-graphics or live mini-charts per tile (G10, B15): the only reliable way to keep bento
  from looking generic.

**Clashes**
- L5 broken grid with L2 Swiss grid: pick one per page; broken grid at most once.
- L6, L13 and L14 on one page: three tiled systems in a row raise complexity; one tiled section per page.
- L11 full-bleed autoplay with motion-heavy choices: false floor and ad-cue risk; requires a pause control.
- L20 centered narrative with long body copy.
- Full-width color bands (K2, K3) inside L16: possible false floors; let the next section peek across the band edge.
- Auto-rotating carousels or marquees (M6) with L19 proof: visibility drops and they read as ads.
- Deep brand-hue fills on a near-black night (about 1.4:1 in the worked palette of `color.md`): too little contrast to carry
  common region alone; add a border at white/10 or more, use space, or lift the fill.
- White text on a mid-saturation accent (about 3.4:1): large text only; small labels need dark text or a darker
  accent.

**Guardrails.** Never justify a layout with the golden ratio, the Gutenberg diagram, the Z-pattern, "7 plus or minus
2", "users don't scroll" or "whitespace improves comprehension by 20%" (folklore register in
`science-and-psychology.md`). Justify with attention decay, left weighting, scanning patterns, first-glance complexity
and prototypicality, Gestalt grouping, and reflow tooling.

**Unverified gaps** (follow up before relying on them): visual clutter metrics (Rosenholtz, Li and Nakano 2007);
Material 3 window size classes and Apple HIG layout canon; mobile-specific scroll data (most figures above are desktop
at 1920x1080); right-to-left layout guidance beyond the mirrored F; sticky-header cost at zoom.
