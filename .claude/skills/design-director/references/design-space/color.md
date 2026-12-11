# Color lens

The menu of color modes and treatments. Each option gives job, when, when not, mechanism with study key (full
entries in `science-and-psychology.md`), Next.js and Tailwind v4 build notes, accessibility, cliche risk and examples.
Option ids K1 to K16 keep the dossier's numbering (color O1 to O16). The prefix is K, not C, because C1 to C29 are the
critique rubric's checks.

## Precedence: who owns which color decision

| Surface | Owner of color values and roles | What it typically says |
|---|---|---|
| Product (APP, DLG, ADM, CAP) | The design canon (`[CUSTOMIZE: path to your design-system canon]`; with none yet, `.claude/skills/frontend-design-system/references/06-design-tokens.md` and `templates/design-system.md`) | Semantic roles: an accent for primary action, active tab, selected item and link rest; a positive color for incoming value and approved states; a negative red. Often also "no gradient fills" and "no glass". |
| Marketing site (MKT) | The marketing-site rules (`[CUSTOMIZE: path to your marketing-site rules]`) | Action and highlight colors, section grounds (white, muted, a night accent band), whether sections cut hard or fade, and any mandated treatments such as gradient headings or hero orbs. |
| Both | `.claude/rules/hig-design-principles.md` and rubric C11 (Rule) | Contrast floors, never color alone for state. |

This file explains what each option does to a reader. It never overrides a written value. Where research points
against a written rule (for example a mandated gradient on every display heading, against rubric C9, a Judgement
check, and the brand evidence), the option is marked RULE-BOUND: the rule is the default on that surface, the research
is the case for change, and the conflict is listed in the owner-decision list
(`[CUSTOMIZE: path to the owner-decision list]`). The same treatment can be RULE-BOUND on the marketing site and
CLASH on product (where the canon forbids it).

**OKLCH values.** Recompute every brand color in OKLCH once and keep the canon's values as the source of truth; the
numbers below are illustrations of method, not values to copy.

## Building the contrast table

Compute every text and mark pair the brand will use, on every ground it will sit on, with the WCAG 2 formula, and keep
the table in the canon. The design-director's measuring script reports the pairs a render actually uses
(`.claude/skills/design-director/scripts/measure-page.mjs`). One worked palette, measured on a deep purple, a mid green
and a near-black night ground, gives the ratios below; they show the shape of the table, not values to reuse:

| Pair | Ratio in the worked palette | Use |
|---|---|---|
| Mid-saturation accent (for example a mid green) on white | about 3.4:1 | Large text and UI only; never body text |
| White on that accent | about 3.4:1 | Large labels only; small labels need dark text or a darker accent |
| Night text on that accent | about 5.9:1 | Any size |
| That accent on night | about 5.9:1 | Any size |
| Deep brand hue (the deep purple) on white | about 14:1 | Headings and body |
| Deep brand hue on night | about 1.4:1 | Never as text; too low to define a region alone |
| Accent on the deep brand hue | about 4.2:1 | Large text only |

## What the evidence licenses

- **Polarity**: dark text on light outperforms the reverse for acuity and proofreading, more so as text gets smaller,
  with no fatigue difference [PIEPENBROCK-2013]; small text is harder on dark at night [DOBRES-2017]; dark raised
  measured load in some conditions [SETHI-2023]; polarity changed chart-reading time about as much as chart type
  [WHILE-2024]; some low-vision readers prefer light on dark [LEGGE-1985]. About a third of one surveyed group use each
  mode [KOHLER-2023].
- **Pop-out and isolation**: one unique color among neutrals is found pre-attentively [TREISMAN-1980]; isolation
  works only while emphasis is rationed [HUNT-1995].
- **Meaning is learned and contextual**: [ELLIOT-2015], [PALMER-SCHLOSS-2010]; emotion-word patterns are broadly
  shared across 30 nations [JONAUSKAITE-2020]; preferences for purple vary [MADDEN-2000] (V3).
- **Hue effects on behavior are small and fragile**: [STEELE-2014], [LEHMANN-2018], [SINGH-2006].
- **Complexity matters more than colorfulness for first-glance appeal** [REINECKE-2013].
- **Color vision deficiency**: about 8% of men and 0.4% of women of European descent [BIRCH-2012]; any green or red
  accent sits on the affected channel.
- **The failure is muted text**: low-contrast text on 83.9% of home pages [WEBAIM-2026].
- **Gradients**: Oklab and OKLCH avoid muddy middles [OTTOSSON-2020], but hex, `rgb()`, `hsl()` and named colors still
  interpolate in gamma sRGB by default (CSS Color 4 section 13.3). Use `oklch()` tokens or write `in oklab`. Tailwind v4
  gradient utilities already interpolate in oklab.

---

## K1. Night canvas, light reading islands
- **Looks like**: sections on a near-black night ground; long text sits on light panels.
- **Job**: a dark mood without the dark reading penalty.
- **When**: a product showcase or proof band, as an accent within a light-primary page; a hero only where no written
  hero rule asks for a light ground.
- **When not**: as the page default of a light-primary brand; long reading, dense tables or regulatory copy on dark.
- **Mechanism**: light text on dark costs reading performance, more for small text [PIEPENBROCK-2013],
  [DOBRES-2017], [SETHI-2023]; looks and preference effects are real [KOHLER-2023].
- **Build**: a `data-tone="night"` section that remaps `--surface` and `--ink`; `<article className="bg-white
  text-ink">` islands inside.
- **Accessibility**: body at least 16 to 18px, weight 400 or more; no thin text weights on dark.
- **Cliche risk**: medium; dark is the default look in crypto and developer tools.
- **Examples**: [UNVERIFIED] linear.app, raycast.com.

## K2. Light-primary with dark color-blocked bands
- **Looks like**: white or muted base; one or two full-bleed night bands (hero, proof or invitation).
- **Job**: reading performance plus dramatic rhythm. The research default.
- **When**: trust pages, institutional audiences, older readers.
- **When not**: only if research shows the audience expects a dark-native look.
- **Mechanism**: [PIEPENBROCK-2013], [DOBRES-2017], [SETHI-2023]; lightness is a psychological lever [GORN-2004] (V3).
- **Build**: section grounds from the marketing-site rules where they exist (for example white, a flat muted ground
  and a night band with a light noise overlay, hard cuts, no gradient fades); a `data-tone` attribute that remaps
  `--surface` and `--ink` keeps tokens correct per band. A shared section component with a `tone` prop only once a
  third screen uses it; a single-use treatment lives in the screen's own file.
- **Accessibility**: re-check every token on every tone; a mid-saturation accent on white fails body text.
- **Cliche risk**: low.
- **Examples**: [UNVERIFIED] stripe.com, apple.com.

## K3. Section color-blocking rhythm
- **Looks like**: a deliberate tone sequence (light, muted, light, night invitation), each a full-bleed band.
- **Job**: chunks a long page, marks chapter changes, sets pace.
- **When**: long landing pages.
- **When not**: fewer than three sections; a new tone in every section (noise).
- **Mechanism**: isolation [HUNT-1995] and lightness steps [GORN-2004]. No direct study of section blocking exists:
  this is convention. Full-width bands can be false floors [FLAHERTY-2016].
- **Build**: alternate `data-tone`; keep an OKLCH lightness difference of about 0.08 or more between adjacent bands;
  a deep brand hue against night can be as low as 1.4:1, so add a hairline or a lightness lift there; let the next
  section peek across
  each band edge.
- **Accessibility**: never rely on the tone change alone for structure; keep headings.
- **Cliche risk**: low-medium.
- **Examples**: [UNVERIFIED] apple.com.

## K4. One-accent discipline
- **Looks like**: everything is neutral or brand-toned; one accent color appears only on the primary action, and the
  positive color only on positive states.
- **Job**: instant findability of the next action, plus semantic clarity.
- **When**: always.
- **When not**: the accent as decorative fill, accent headlines, two competing accents.
- **Roles**: the canon names them (`[CUSTOMIZE: path to your design-system canon]`). If the product and the marketing
  site give "primary action" different colors, record it as an owner decision. Never let one color mean "primary",
  "selected" and "success" on the same screen.
- **Mechanism**: a single unique color pops out [TREISMAN-1980]; isolation fails when overused [HUNT-1995].
- **Build**: tokens `--color-action` and `--color-positive` with a lint rule banning raw hex outside tokens. A
  mid-saturation accent button takes dark text (about 5.9:1 in the worked palette), never a white small label (about
  3.4:1).
- **Accessibility**: state is never color alone (WCAG 1.4.1) [BIRCH-2012]; pair success with an icon or text.
- **Cliche risk**: low; this is discipline, not style.
- **Examples**: [UNVERIFIED] vercel.com, linear.app.

## K5. OKLCH tonal ramps and semantic tokens
- **Looks like**: 11-step ramps per brand hue (50 to 950) at fixed hue with chroma tapered at the ends; semantic
  aliases (surface, ink, muted, border, action, positive, negative) on top.
- **Job**: predictable contrast, consistent tints, painless theming.
- **When**: the foundation for everything.
- **When not**: never skipped.
- **Mechanism**: perceptual uniformity [OTTOSSON-2020]; lightness and chroma are levers as much as hue [ELLIOT-2015];
  [LABRECQUE-2012] is a lead.
- **Build**: Tailwind v4 `@theme { --color-brand-500: oklch(...); }` with values from the canon; vary L at constant H
  and clamp C to sRGB (P3 behind `@media (color-gamut: p3)`). Tools: https://oklch.com,
  https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl.
- **Accessibility**: equal L does not mean equal WCAG contrast; run the WCAG 2 formula on every pair. APCA is advisory
  only.
- **Cliche risk**: none.
- **Examples**: https://tailwindcss.com/docs/colors, https://www.radix-ui.com/colors.

## K6. Atmosphere gradient (radial, mesh, aurora)
- **Looks like**: soft radial or mesh fields behind a hero or product visual.
- **Job**: depth, ownership of a hue, mood.
- **When**: selectively on marketing pages. RULE-BOUND where a marketing-site rule places orbs (for example in
  top-level heroes): the rule is the default and the brand evidence below is the case for change. CLASH [R] in product
  wherever the canon forbids gradient fills.
- **When not**: behind body text; as the page skin; multi-hue rainbow meshes. The named generated-site tell is a
  purple gradient on white plus Inter (`brand-distinctiveness.md`); mandated orbs sit close to it, which is the
  research case for the owner-decision list, not a reason to remove orbs a rule mandates.
- **Mechanism**: Oklab interpolation avoids muddy middles [OTTOSSON-2020]; banding needs grain (K8); text over a
  gradient fails contrast at its lightest point (WCAG failure F83).
- **Build**: blurred radial fields with oklch tokens or `in oklch` so the midpoint is not muddy; animated orbs are
  motion M5 and settle within 5 s, frozen under reduced motion (WCAG 2.2.2).
- **Accessibility**: text passes against the lightest point behind it.
- **Cliche risk**: HIGH for generic purple-blue meshes. If used, one brand hue, restrained chroma, one direction of
  light.
- **Examples**: [UNVERIFIED] stripe.com mesh hero.

## K7. Glow accents on dark
- **Looks like**: soft halos behind screenshots, top-lit borders, an outer glow on a CTA.
- **Job**: leads the eye to the hero object.
- **When**: night sections, one glow per viewport.
- **When not**: light sections (glow reads as dirt); several glows.
- **Mechanism**: one bright element against a dark field is found pre-attentively [TREISMAN-1980]; on dark, lighter
  reads as closer [KOHLER-2023].
- **Build**: the effect sits on the element itself, with no extra element: `shadow-[0_0_80px_-20px_var(--color-accent-400)]`
  on the card or button; a lit border on the same element through a two-layer background (`border: 1px solid transparent;
  background: linear-gradient(var(--surface), var(--surface)) padding-box, linear-gradient(...) border-box`) or
  `border-image` where no radius is needed; any blur on its own pseudo-element. No wrapper element without a
  layout, semantic or accessibility reason. A dark-hue glow reads as dirt on night (about 1.4:1 for a deep purple), so
  the glow hue is a light accent or white.
- **Accessibility**: a glow does not count toward text contrast; focus rings still need 3:1 (WCAG 1.4.11).
- **Cliche risk**: HIGH ("Linear glow").
- **Examples**: [UNVERIFIED] linear.app, raycast.com.

## K8. Grain and noise texture
- **Looks like**: 2 to 6% monochrome noise over gradients and flat color.
- **Job**: removes banding and adds tactile warmth.
- **When**: on any large gradient; on night bands at about 3% opacity.
- **When not**: high opacity over text; data surfaces.
- **Mechanism**: dithering breaks visible steps in a gradient (dossier build source; no perception study cited).
- **Build**: inline SVG `feTurbulence` as a data-URI background on a `pointer-events-none` overlay with
  `mix-blend-mode: overlay` and `opacity-[.03]`; a static PNG tile for performance.
- **Accessibility**: subtle enough not to reduce text contrast.
- **Cliche risk**: medium-high (the 2023 to 2025 grain trend).
- **Examples**: [UNVERIFIED].

## K9. Tinted neutrals
- **Looks like**: grays pulled toward the brand hue at very low chroma (C 0.005 to 0.02) on both light and dark sides.
- **Job**: cohesion; the UI feels like the brand without brand-color fills.
- **When**: always, for borders, muted text and surfaces.
- **When not**: never avoided.
- **Mechanism**: color and context fit [BOTTOMLEY-2006] (V3); meaning learned through consistent pairing
  [PALMER-SCHLOSS-2010].
- **Build**: `--color-ink-500: oklch(0.55 0.015 <brand hue>)`.
- **Accessibility**: muted text is where most contrast failures live [WEBAIM-2026]; keep 4.5:1.
- **Cliche risk**: none.
- **Examples**: https://www.radix-ui.com/colors (Mauve scale).

## K10. Dual theme with OS sync (product and docs)
- **Looks like**: light and dark themes from the same ramps, following `prefers-color-scheme`, with a manual toggle.
- **Job**: serves individual polarity differences [WHILE-2024], low-vision readers [LEGGE-1985] and preference
  [KOHLER-2023].
- **When**: apps, data explorers, docs, dashboards.
- **When not**: a one-off marketing page where one art-directed polarity is fine.
- **Mechanism**: [WHILE-2024], [KOHLER-2023], [SETHI-2023], [LEGGE-1985].
- **Build**: `:root { color-scheme: light dark; --surface: light-dark(<light>, <night>); }`; in Next.js set the theme
  class server-side from a cookie or use `next-themes` to avoid a flash; on dark desaturate accents and show elevation
  with lighter surfaces, not shadows (Material 3 moved to tone-based surface containers in March 2023).
- **Accessibility**: test contrast in both themes; watch white-background images and transparent logos.
- **Cliche risk**: none.
- **Examples**: [UNVERIFIED] github.com, developer.apple.com.

## K11. Finance trust palette (restraint mode)
- **Looks like**: mostly light surfaces, high text contrast, brand color in measured doses, semantic colors reserved
  for state, no neon.
- **Job**: credibility where money moves (balances, send, verification, statements).
- **When**: every screen where money moves.
- **When not**: brand hero zones.
- **Mechanism**: color appeal predicts trust [CYR-2010] (V3); hue alone has a small effect at most (the blue-trust
  study is unverified, [ALBERTS-2011]); fit with a functional position [BOTTOMLEY-2006] (V3); light polarity for small
  figures [PIEPENBROCK-2013].
- **Build**: tabular figures (T9); signed numbers use color plus sign plus icon. Unverified convention: in mainland
  China and some East Asian markets red means gains, so make up and down colors a locale setting.
- **Accessibility**: never color-only gains or losses [BIRCH-2012].
- **Cliche risk**: low.
- **Examples**: [UNVERIFIED] mercury.com, revolut.com.

## K12. Data color system
- **Looks like**: a categorical palette of 6 to 8 hues with equalized OKLCH lightness and chroma; a sequential
  single-hue ramp; a diverging ramp with a neutral midpoint.
- **Job**: honest, readable charts (allocations, usage figures).
- **When**: any chart.
- **When not**: rainbow maps for ordered data [BORLAND-2007], [CRAMERI-2020]; red-green as the only diverging pair
  [BIRCH-2012].
- **Mechanism**: semantically resonant colors speed reading [LIN-2013]; highlight one series and gray the rest
  [TREISMAN-1980].
- **Build**: chart tokens in `@theme`; Recharts or visx reading CSS variables; check with a color-vision simulator.
- **Accessibility**: marks need 3:1 against adjacent colors (WCAG 1.4.11); direct labels or a table alternative.
- **Cliche risk**: none.
- **Examples**: https://ourworldindata.org, https://colorbrewer2.org.

## K13. Semantic state layer
- **Looks like**: positive in the green family, negative a red at a distinct lightness, warning amber, info; each with
  tint background, border and text step.
- **Job**: instant state reading.
- **When**: forms, transactions, toasts.
- **When not**: a positive badge in the same color as an adjacent call to action; shift lightness or add an icon.
- **Mechanism**: [TREISMAN-1980], [BIRCH-2012]; WCAG 1.4.1 and 1.4.11.
- **Build**: `--positive-bg`, `--positive-fg`, `--positive-border` triplets per state; in product use the canon's
  semantic tokens.
- **Accessibility**: icon plus text always; text step 4.5:1 on its tint.
- **Cliche risk**: none.
- **Examples**: https://design-system.service.gov.uk/styles/colour/, https://primer.style.

## K14. Gradient text and gradient borders
- **Looks like**: headline words or card outlines filled with a gradient.
- **Job**: emphasis on one phrase.
- **When**: one phrase per viewport, large display text only (rubric C9, Judgement). Where a marketing-site rule
  mandates it on every display heading, so a viewport can hold more than one, it is RULE-BOUND there, and C9 and the
  evidence below are the case for rationing it to one per viewport.
- **When not**: body text; headings no rule mandates it on; purple-to-green gradients without checking the midpoint;
  anywhere in product where the canon forbids gradient fills.
- **Mechanism**: isolation works only when rationed [HUNT-1995]; interpolation [OTTOSSON-2020]. The gradient-plus-Inter
  look is a named generated-site tell (brand lens).
- **Owner decision**: where a rule mandates it, do not break the rule; list the conflict in every spec it touches. On
  a night band a dark stop can fall to about 1.4:1, so a gradient heading sits on a light lead-in above the band.
- **Build**: one gradient-text class on a `<span>` (`[CUSTOMIZE: class name]`); its color stops change only in the
  global stylesheet;
  oklch tokens or `in oklch` keep the midpoint clean; a solid fallback for forced-colors mode.
- **Accessibility**: the lowest-contrast stop passes 3:1 (large) or 4.5:1; forced-colors mode needs a fallback.
- **Cliche risk**: VERY HIGH.
- **Examples**: [UNVERIFIED].

## K15. Brand-tinted duotone imagery
- **Looks like**: photos mapped to a night-to-brand-hue duotone or a brand-hue overlay.
- **Job**: unifies mixed imagery under the brand.
- **When**: story, about and community sections.
- **When not**: product screenshots (they must look true); faces where duotone reads as eerie.
- **Mechanism**: congruity [BOTTOMLEY-2006] (V3); learned association [PALMER-SCHLOSS-2010].
- **Build**: `mix-blend-mode: luminosity` over a brand-hue layer, or SVG `feColorMatrix`.
- **Accessibility**: text on top passes against the image (WCAG F83).
- **Cliche risk**: medium.
- **Examples**: [UNVERIFIED].

## K16. Monochrome plus one photographic color (editorial restraint)
- **Looks like**: a strict ink-and-white type system; color enters through one image per section.
- **Job**: gravitas; lets content and data lead.
- **When**: research, specification and long-form pages.
- **When not**: funnels that need a strong action color (combine with K4).
- **Mechanism**: [TREISMAN-1980], [HUNT-1995].
- **Build**: neutral tokens plus one `next/image` art piece.
- **Accessibility**: easy to pass.
- **Cliche risk**: low.
- **Examples**: [UNVERIFIED] anthropic.com, stripe.press.

---

## Compatibility with other lenses

- **Layout**: K3 bands work with stacked sections (L16), where chapters begin; tone changes inside a card grid
  fragment it. K4 suits layouts where the action must pop. Floating cards on night need lighter elevation surfaces.
- **Type**: heavier display weights (600 to 800) on night; no text weight of 300 or lighter on dark; type on night
  needs slightly looser tracking and size; K14 only on large display headlines.
- **Graphics**: K8 grain, K6 gradient and K15 duotone form one analog kit; K6 plus K7 plus K14 in one viewport stacks
  three cliches and dilutes the single focal point [HUNT-1995]. Research guidance: at most one light effect per
  viewport. Where a written hero pattern pairs K6 orbs with K14 gradient text, that pair is RULE-BOUND; never add K7
  to it.
- **Presentation**: K3 tone shifts can mark narrative acts (P3); K12 with one highlighted series supports one-number
  storytelling (P7). Keep restraint screens (K11) and brand screens separate.
- **Interaction**: one color per role; focus rings at 3:1 on every tone; give "selected" its own treatment.
- **Motion**: gradients and glows are what motion usually animates; interpolate in oklab or oklch; no large-area color
  flashes (WCAG 2.3.1).

**A research-led foundation** (subject to the precedence table): K5, K9, K4 and K13 everywhere; K2 as the marketing
mode; K11 for money flows; K10 for product and docs; K12 for charts; K1 only as an accent band.

**Unverified or dropped**: blue as the trust color [ALBERTS-2011]; the Hurlbert and Ling sex-difference claim;
Labrecque, Gorn, Cyr, Bottomley and Madden mappings beyond their titles (V3).
