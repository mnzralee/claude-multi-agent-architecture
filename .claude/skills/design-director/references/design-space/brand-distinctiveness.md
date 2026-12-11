# Brand distinctiveness and taste lens

How to make a page recognizably the brand's own without paying for novelty in lost trust. Each option gives job, when, when
not, mechanism with study key (full entries in `science-and-psychology.md`), Next.js and Tailwind v4 build notes,
accessibility, cliche risk and examples. Option ids B1 to B16 keep the dossier's numbering (brand O1 to O16). In the
combination engine, B options act as treatments applied across dimensions, not as a separate dimension.

## The central tension, resolved

**The generated-site tell.** Anthropic's post "Improving frontend design through Skills" names "distributional
convergence" and gives as the tell "Inter fonts, purple gradients on white backgrounds"; a DEV article names indigo-500
on a white or light-gray ground; one studio gives a dark example; Built In names gradient blobs with no ground color.
So the tell is **a purple or indigo gradient, default Inter and a hero with three cards, on any ground**. It is not
"purple on dark". A light page with a purple gradient is exactly the named cliche, so light mode alone does not escape
it.

**What escapes it, according to the evidence**: keep the page skeleton recognizable and put the novelty into owned
assets and execution.
- Low prototypicality was judged unattractive at every complexity level [TUCH-2012].
- Typicality and novelty suppress each other; people want novelty up to the point it breaks recognizability
  [HEKKERT-2003].
- Prototypical yet complex designs sold better [LANDWEHR-2011].
- Fluency (repetition, contrast, prototypicality) is pleasant [REBER-2004].
- Complexity predicts appeal more than colorfulness [REINECKE-2013]. (A broader claim that structure outweighs color,
  attributed to Seckler, Opwis and Tuch 2015, could not be verified and is not used.)

Applied to a brand: one specific owned hue (`[CUSTOMIZE: brand field color]`) used flat, never as a violet or indigo
gradient; one accent rationed to its meanings; owned marks and shapes; a display voice distinct from the text face;
real data as imagery; a calm, specific voice. Contrast forces the same answer for any dark brand hue: compute it on
the night ground before use (`color.md`, "Building the contrast table"); a deep purple on a near-black night measures
about 1.4:1, so there it can only be a surface, never text, an icon or a focus ring.

**Light or dark.** Light-primary is the research default for reading (B12, [PIEPENBROCK-2013]); night is an accent
band. A project that has decided otherwise records it in its canon.

**Owner decisions this lens raises** (do not resolve them in a design; list them): a marketing-site rule that mandates
gradient text on display headings, gradient orbs or glass cards sits close to the named tell. Where such a rule exists
it is the default on marketing pages (RULE-BOUND, `combination-engine.md` section 0) and this lens's evidence is the
case for change, recorded in the owner-decision list (`[CUSTOMIZE: path to the owner-decision list]`).

## Build basis for every option

- Tokens come from the design canon (`[CUSTOMIZE: path to your design-system canon]`) and any marketing-site rules,
  set in Tailwind v4 `@theme`; the names below are illustrative.
- Load the display and text faces with `next/font/google` (or `next/font/local`) as CSS variables, variable fonts and
  a latin subset where available. The examples below use the pairing Assistant over Inter; any pairing that gives a
  distinct display voice works.

---

## B1. Prototypical skeleton, proprietary skin
- **Looks like**: a structure a visitor recognizes at once (clear navigation, value statement, proof, product,
  invitation), executed with the brand's own assets: an owned color field, a distinct display face, owned marks.
- **Job**: wins the first-glance judgment and stays memorable.
- **When**: homepages, product pages, any first-visit page.
- **When not**: campaign pieces where surprise is the product.
- **Mechanism**: [TUCH-2012], [HEKKERT-2003], [LANDWEHR-2011], [REBER-2004]; first-glance appeal [LINDGAARD-2006].
- **Build**: standard App Router layouts; distinctiveness lives in owned assets (B3) and copy, never in layout
  hacks. An asset used by one screen lives in that screen's own file; it moves to a shared brand component only once
  a third screen uses it.
- **Accessibility**: conventional landmarks (`header`, `nav`, `main`) come free.
- **Cliche risk**: low if the assets are owned; high if the skin is default indigo.
- **Examples**: https://www.gov.uk (prototypical by design); wise.com (conventional structure with an owned green;
  details of its type and hex values are unverified).

## B2. Owned color architecture: one owned field, one rationed accent
- **Looks like**: large flat surfaces in the owned hue (and a night accent band) with white text; the accent only for a
  few meanings; no purple-to-blue gradient.
- **Job**: makes the color an asset rather than a trend.
- **When**: brand surfaces, hero bands, footer.
- **When not**: a dark owned hue as text or icon on night (compute it; a deep purple on near-black is about 1.4:1);
  the owned hue in gradients with blue or pink.
- **Mechanism**: color meaning is learned through consistent pairing [PALMER-SCHLOSS-2010]; color is hard to own
  because competitors share hues (distinctive-asset research [ROMANIUK-2018], V3); complexity outweighs colorfulness
  [REINECKE-2013], so color alone will not rescue a generic structure.
- **Roles**: one color per role on a surface; if the product and the marketing site give "primary action" different
  colors, record it as an owner decision. See `color.md` K4.
- **Build**: semantic tokens (`--surface-brand`, `--color-positive`) mapped to raw hues; a lint ban on default
  indigo or violet gradient utilities.
- **Accessibility**: a mid-saturation accent (the mid green of the worked palette in `color.md` measures about 3.4:1 on white) fails body text;
  use a darker accent token for text on light and compute its contrast before shipping.
- **Cliche risk**: medium unless the exact owned hue and the accent rationing are held consistently.
- **Examples**: wise.com left blue for green in 2023 ("Goodbye blue, hello green", Wise blog, 1 March 2023), framed as
  escaping "a sea of sameness". The reported 34% year-on-year growth has an unspecified metric and no causal design.

## B3. Distinctive asset kit (mark, shape, pattern, glyph)
- **Looks like**: a small set of proprietary elements reused everywhere: a shape derived from the logo, a ledger or
  grid pattern, a custom numeral style, a recurring corner or cut.
- **Job**: builds fame and uniqueness over time.
- **When**: every touchpoint, consistently, for years.
- **When not**: new motifs per campaign; more assets than the team can keep consistent.
- **Mechanism**: repetition builds fluency [REBER-2004]; distinctive-asset framework (fame and uniqueness)
  [ROMANIUK-2018] (V3; the "50% fame and 50% uniqueness" thresholds are from a secondary summary and are not used).
  A "unity in variety" finding (Berghman and Hekkert 2017) could not be reached and is not used.
- **Build**: inline SVG in the screen's own file while one screen uses an asset; a shared SVG component (and a
  primitive with size variants) only once a third screen uses it; measure fame and uniqueness later with a simple
  survey.
- **Building the kit** (`[CUSTOMIZE: owned asset list]`): derive each asset from product truth, not from a trend, so
  it cannot be borrowed by a competitor. New imagery is an owner decision (design-spec section 10). Every MKT candidate
  in the engine names at least one asset; where a written rule fixes the hero it sits in the peek or the neighboring
  section, not in the hero layer, unless the candidate departs from that rule; product screens skip this gate
  (`combination-engine.md` step 8 and 5.2). Four kinds of asset work well, each with a worked shape:
  - **A data texture**: a hairline grid or ledger pattern whose figures echo a real property of the product (for
    example the smallest unit it records). Use: behind fact strips and proof bands, as the grid of data images. Build:
    an SVG `<pattern>` with tabular figures, `aria-hidden`, at low contrast so no text sits on a busy field; no CSS
    gradient where the canon forbids gradient fills.
  - **A mechanism axis**: the product's own schedule or tiers drawn as one axis of equal, labeled segments, not to
    scale. Use: the mechanism diagram, a section divider, a lookup output. Build: a server-rendered SVG generated from
    the source table at build time; a table alternative.
  - **A promise glyph**: a mark that draws the product's one promise. It must never suggest a capability or right the
    product does not offer (U-truth). Use: fact strips, the closing band, favicons and footers. Build: one SVG with a
    `title` when meaningful, `aria-hidden` when decorative; meets 3:1 as a graphic.
  - **A progression mark**: steps whose rise follows a real threshold table (for example plan limits or milestones).
    Use: tier or roadmap pages, the A10 ladder. Build: SVG from the source table; never animated as a countdown, never
    a "spots left" device [MATHUR-2019].
- **Accessibility**: decorative assets `aria-hidden`; meaningful ones meet 3:1.
- **Cliche risk**: low.
- **Examples**: none verified.

## B4. Evidence-led hero (specific claim, number, source, date)
- **Looks like**: a headline stating a concrete, checkable fact; one supporting figure with its source; a plain primary
  action; no abstract 3D blob. Example shape (fictional): "Every file, kept in three places", footnoted with the
  regions, the date checked and a link to the durability page.
- **Job**: earns trust through specificity.
- **When**: infrastructure, finance and public-good homepages, partner pages.
- **When not**: before real numbers exist; five stats stacked up.
- **Mechanism**: look and accuracy drive stated credibility; the Stanford guidelines say people "quickly evaluate a
  site by visual design alone" and advise making accuracy easy to verify [FOGG-2002] (guidelines confirmed verbatim;
  percentages unverified); appeal colors early trust [LINDGAARD-2011]; the top of the viewport holds most attention
  [FESSENDEN-2018].
- **Build**: a server component reading figures from a typed data file with `source` and `asOf` fields so stale
  numbers fail the build.
- **Accessibility**: numbers as text; `<time datetime>` for dates.
- **Cliche risk**: low to medium; the citation and specificity make it distinct.
- **Examples**: https://www.gov.uk (plain factual register).

## B5. Editorial art direction
- **Looks like**: magazine logic: large display headlines with tight leading, a narrow measure, pull quotes,
  captioned images, an asymmetric rule-based grid, chapters.
- **Job**: signals authorship and seriousness; carries long explanations (a specification, research).
- **When**: about, manifesto, research and explainer pages.
- **When not**: transactional flows or dashboards.
- **Mechanism**: layer-cake headings [PERNICE-2019]; craftsmanship facet [MOSHAGEN-2010]; measure [DYSON-2004].
- **Build**: MDX or a CMS with typed blocks; CSS grid with named lines; `text-wrap: balance` on headings.
- **Accessibility**: real heading order; measure about 60 to 75 characters.
- **Cliche risk**: low to medium; a humanist sans display face avoids the serif-editorial revival.
- **Examples**: press.stripe.com, pudding.cool (prior knowledge, verify).

## B6. Proof ledger (verifiability layer)
- **Looks like**: inline source links, footnote markers, "last reviewed" stamps, audit and contract links, a
  methodology drawer.
- **Job**: lets skeptics check claims.
- **When**: pricing mechanics, reserves, security and impact pages.
- **When not**: pages with nothing to verify.
- **Mechanism**: [FOGG-2002] (verifiability guidelines); P10.
- **Build**: `<Cite>` and `<Reviewed date>` components; footnotes via an MDX remark plugin.
- **Accessibility**: footnotes reachable by keyboard, with back links.
- **Cliche risk**: very low in this category, where it is rare.
- **Examples**: https://credibility.stanford.edu/guidelines (the rule set).

## B7. Real organization and real people strip
- **Looks like**: named team members with roles, photos taken for the brand, the registered entity,
  address and contact details instead of stock handshakes.
- **Job**: answers "who is behind this".
- **When**: near the footer of the homepage; about and trust pages.
- **When not**: a wall of logos with no context.
- **Mechanism**: [FOGG-2002] (organization and people guidelines); real people are looked at [NIELSEN-2010]; faces help
  trust through presence [CYR-2009].
- **Build**: a typed `people.ts`; `next/image` with art-directed crops.
- **Accessibility**: alt naming person and role.
- **Cliche risk**: low.
- **Examples**: https://www.gov.uk (organization clarity).

## B8. Calm restraint mode
- **Looks like**: low complexity, generous space, one accent, plain language, no motion beyond feedback.
- **Job**: lowers perceived risk for money and identity tasks.
- **When**: onboarding, payments, verification, settings, legal.
- **When not**: brand storytelling moments, where it reads as empty.
- **Mechanism**: low complexity preferred [TUCH-2012]; more educated audiences and some national audiences prefer
  lower complexity [REINECKE-2014]; GOV.UK "consistent, not uniform".
- **Build**: a `density="calm"` layout variant with larger spacing tokens (N1 in the engine).
- **Accessibility**: the easiest mode to make AA; respects reduced motion by default.
- **Cliche risk**: medium (minimal fintech is common); pair with B2 and B3.
- **Examples**: https://www.gov.uk.

## B9. Controlled richness ("prototypical but complex")
- **Looks like**: a familiar layout carrying one dense, detailed element: an annotated mechanism diagram, a live ledger
  visual, a detailed illustration.
- **Job**: rewards a second look without breaking familiarity.
- **When**: the hero visual or the mechanism explainer.
- **When not**: everywhere; decoration that carries no information.
- **Mechanism**: [LANDWEHR-2011] ("surprising fluency"); [HEKKERT-2003]. The interest route (Graf and Landwehr 2015)
  and Berlyne's inverted U were not read.
- **Build**: an SVG or canvas component with a server-rendered fallback image; real data where possible.
- **Accessibility**: a text alternative summarizing the visual; no information only in the graphic.
- **Cliche risk**: medium; globes and node meshes are crypto cliches; real data and labels reduce it.
- **Examples**: stripe.com (prior knowledge, verify).

## B10. Authored design system (consistent, not uniform)
- **Looks like**: strict tokens and components for most of the surface, plus a small named budget of signature moments
  per page.
- **Job**: scale without blandness.
- **When**: the whole site and the apps.
- **When not**: a system so rigid every page looks like a template, or so loose nothing repeats.
- **Mechanism**: GOV.UK design principles (11 principles, "Be consistent, not uniform"; "Minimize environmental impact"
  added 2 April 2025); craftsmanship as coherent integration [MOSHAGEN-2010]; consistency builds fluency [REBER-2004];
  perceived aesthetics and usability move together [TRACTINSKY-2000] (direction contested).
- **Build**: tokens in `@theme`, components in a package, a `Signature` slot API, a showcase route.
- **Accessibility**: built into the primitives.
- **Cliche risk**: low if signatures are owned.
- **Examples**: https://www.gov.uk (system).

## B11. Voice as a distinctive asset
- **Looks like**: one recognizable register: specific numerals, short declaratives, plain words for product concepts,
  no hype adjectives.
- **Job**: distinctiveness that survives without visuals (emails, notifications).
- **When**: everywhere.
- **When not**: a jokey voice on risk or loss screens.
- **Mechanism**: plain language is fluent [REBER-2004]; non-visual assets count [ROMANIUK-2018] (V3); avoid errors and
  hype [FOGG-2002].
- **Build**: a copy lint in CI built from the project's prohibited-word list (`[CUSTOMIZE: path to your voice or
  terminology rules]`) plus a house list of hype words (for example "seamless"); content in typed files.
- **Accessibility**: plain language aids cognitive accessibility.
- **Cliche risk**: low.
- **Examples**: https://www.gov.uk.

## B12. Light-primary paper mode
- **Looks like**: off-white or muted surfaces, the owned dark hue as deep ink and accent blocks, night reserved for
  immersive bands.
- **Job**: reading performance and separation from the dark crypto default, while keeping the hue.
- **When**: the research default for reading-heavy sites (see Mechanism).
- **When not**: as a supposed escape from the generated-site tell on its own; a light page with a purple gradient and
  Inter is the tell.
- **Mechanism**: positive polarity reads better, especially small text [PIEPENBROCK-2013]; a deep owned hue (the deep
  purple of the worked palette in `color.md` measures about 14:1 against white) works as both ink and block color.
- **Build**: `data-tone` on sections with tokens swapped per tone.
- **Accessibility**: deep-hue text is easy; a mid-saturation accent as text needs a darker tone.
- **Cliche risk**: low in crypto, medium in general SaaS.
- **Examples**: wise.com (light-primary fintech; prior knowledge, verify).

## B13. Functional bento (de-cliched)
- **Looks like**: tiles with deliberately unequal sizes driven by content priority, each showing real product or data,
  not an icon and three words.
- **Job**: product breadth at a glance.
- **When**: genuinely parallel capabilities.
- **When not**: the default features section; equal tiles with gradient borders.
- **Mechanism**: complexity budget [TUCH-2012], [REINECKE-2013]; the three-card hero layout is part of the named tell.
- **Build**: CSS grid with `grid-template-areas`; container queries per tile.
- **Accessibility**: reading order follows priority, not visual position.
- **Cliche risk**: high for default bento.
- **Examples**: linear.app (prior knowledge, verify).

## B14. Glass, only over controlled backgrounds
- **Looks like**: a frosted layer used for one purpose: a sticky navigation bar over a known flat field, or a modal over
  dimmed content.
- **Job**: depth and context.
- **When**: only over a controlled backdrop. Where a marketing-site rule mandates glass for featured cards it is
  RULE-BOUND there, with the evidence below as the case for retiring it; where the canon retires glass-morphism it is
  CLASH [R] in product, except the surfaces the canon names.
- **When not**: over video, photography or busy gradients; behind body text.
- **Mechanism**: NN/g glassmorphism guidance (Megan Brown, 7 June 2024: more blur, simple controlled backgrounds, reader
  control, contrast against sampled background colors, restraint); legibility complaints about Apple's Liquid Glass and
  reliance on Reduce Transparency (MacRumors, 17 September 2025). The often-repeated "Apple reduced it in beta 3" is not
  in that source and is dropped.
- **Build**: `backdrop-blur-xl` with a semi-opaque fill; an `@supports` fallback to solid; a
  `prefers-reduced-transparency` query switching to opaque.
- **Accessibility**: test contrast against the worst background the layer can sit over.
- **Cliche risk**: high.
- **Examples**: none recommended.

## B15. Data as the brand image
- **Looks like**: real charts, maps and ledgers used as hero and section imagery, styled in brand tokens, labeled and
  sourced. Example shape: a published cost or revenue breakdown, every line labeled with its share, drawn as a ledger
  image (`combination-engine.md` 4.1 C).
- **Job**: proves rather than decorates.
- **When**: transparency pages.
- **When not**: thin or unflattering data that invites doubt.
- **Mechanism**: [HAROZ-2015], [BORKIN-2013]; informative images are looked at [NIELSEN-2010]; calibrate density to
  the audience [REINECKE-2014].
- **Build**: server-rendered SVG charts; figures at build time or via ISR.
- **Accessibility**: a table alternative per chart; color plus pattern.
- **Cliche risk**: low.
- **Examples**: ourworldindata.org (homepage visuals are real charts; markup checked in the graphics pass).

## B16. Taste audit gate (process option)
- **Looks like**: a pre-ship checklist: a squint test of screenshots (rubric C19); a VisAWI-S four-item score
  [MOSHAGEN-2013]; a tell scan (purple or indigo gradient, Inter-only hierarchy, hero plus three cards, blobs), in
  which an element a written rule mandates (for example mandated gradient headings or hero orbs) is reported as
  RULE-BOUND with its owner-decision entry, never as a failure; on MKT, at least one owned asset (B3) named (not on
  product screens); a
  prototypicality check against three category leaders; a contrast table; audience calibration.
- **Job**: makes taste repeatable for an agent.
- **When**: every page plan and build review (it complements the design-critic, not replaces it).
- **When not**: as a substitute for testing trust-critical flows with real users; polished renders hide
  problems in testing [KUROSU-1995].
- **Mechanism**: [LINDGAARD-2006], [TUCH-2012], [REINECKE-2014], [MOSHAGEN-2010], [BYLINSKII-2017].
- **Build**: Playwright screenshots at 1440 and 390 widths, blurred thumbnails, a script computing contrast pairs from
  tokens (the design-director's `measure-page.mjs` covers the rubric metrics).
- **Accessibility**: includes the WCAG gate.
- **Cliche risk**: none.

---

## Compatibility with other lenses

**Pairs well**
- B1 with conventional grids (L1, L2) and a distinct display face over the text face (T7): Inter alone reads as the
  tell; the display voice is the distinguishing layer.
- B2 with semantic tokens (K5) and lighter elevation surfaces on night; with flat shapes and duotone (K15).
- B4, B6 and B15 form the calm, specific, evidence-led trust stack; pair with P7, P8 and P10.
- B5 with the editorial scale and measure (T4); scroll-linked chapter reveals only if subtle and reduced-motion safe.
- B8 with clear feedback states (I11) and progressive disclosure (P1); motion limited to feedback (M1).
- B9 with a custom illustration or live data visual and one hero animation that has a static fallback.
- B10 with every lens: it is the container that keeps the others consistent.

**Clashes**
- B2 with purple-to-blue gradient heroes, neon glow and violet defaults; dark-hue text or focus rings on night.
- B8 with heavy scroll choreography, parallax and autoplay video.
- B14 with video or photographic backgrounds and dense data overlays.
- Default bento (B13 done badly) with B5: two competing grid logics; also with B8.
- Any low-prototypicality layout with B4 and B7 on trust pages: novelty in structure costs appeal [TUCH-2012].
- B12 with assets designed only for night: plan assets for both tones.

**Not verified** (follow up before treating as fact): Sillence and Briggs 2004 on trust in health sites; Kim and Moon
1998 on emotional trust in banking interfaces; Romaniuk, Sharp and Ehrenberg 2007 on brand differentiation; the "only
15% of brand assets are truly distinctive" headline; Berghman and Hekkert 2017; Seckler, Opwis and Tuch 2015.
