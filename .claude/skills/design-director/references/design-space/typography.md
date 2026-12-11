# Typography lens

The menu of type treatments. Each option gives job, when, when not, mechanism with study key (full entries in
`science-and-psychology.md`), Next.js and Tailwind v4 build notes, accessibility, cliche risk and examples. Option
ids T1 to T17 keep the dossier's numbering (type O1 to O17).

**Precedence.** Families, sizes and color tokens are set by the design canon
(`[CUSTOMIZE: path to your design-system canon]`) and, on marketing pages, the marketing-site rules
(`[CUSTOMIZE: path to your marketing-site rules]`); this file explains how to use them and what each choice does to a
reader. Where the project has a fixed class scale (for example every text takes one of a set of named type classes,
never a raw size utility, with a fixed set of weights), each option's **Scale role** line says which step of that
scale it uses; anything outside the scale is an owner decision. Rubric numbers govern where they apply: about 8 words
or fewer in a hero headline (C3), sentence case (C4), at least 65% of words at 16 to 24px (C6), nothing below 12px.

**Example faces.** Where an option needs a concrete pairing, this file uses Assistant (a warm humanist display face)
over Inter (a neutral text sans) as its example. Swap in the project's own families.

**Labels.** Cliche ratings are design judgment for 2026, not evidence. "Verified" on an example means a researcher
confirmed from page source that the site loads the named face; size and layout were not inspected.

## Evidence, convention and folklore at a glance

| Claim | Status | Key |
|---|---|---|
| Characters per line (cpl) is the variable to control, not physical width | Evidence | [DYSON-2004] |
| About 55 cpl helps comprehension against 100 cpl; long lines read faster | Evidence, split | [DYSON-2004] |
| 50 to 75 cpl | Convention backed by comprehension and preference; GOV.UK caps at 75 | [DYSON-2004] |
| What readers prefer is what works best | Folklore | [DYSON-2004], [WALLACE-2022], [KUSTER-2018] |
| Body line height of 1.5 is required by WCAG | Misreading: 1.4.12 requires layouts to survive a reader's override to 1.5 | WCAG 1.4.12 |
| Serif against sans matters for screen legibility | Weak or null | [ARDITI-2005] |
| One best font for everyone | Refuted | [WALLACE-2022] |
| Typeface personality shifts trust and choice | Evidence, modest and lab-based | [HAZLETT-2013], [DOYLE-2004], [HENDERSON-2004] |
| Hard-to-read fonts improve thinking | Folklore, failed replication | [MEYER-2015] |
| Hard-to-read fonts make tasks feel harder | Evidence, one classic study plus replication | [SONG-2008] |
| Dyslexia fonts help | Folklore, null meta-analysis | [AZZARELLO-2026] |
| Letter spacing and size help readers with dyslexia | Evidence, partial replication | [ZORZI-2012], [RELLO-2017] |
| A golden-ratio type scale is optimal | Folklore | [GREEN-1995] |
| Fluid `clamp()` type is accessible by default | False; it must be engineered and tested | WCAG F94, Barvian |

## Standards and build facts every option inherits

- **WCAG 1.4.4 (resize text, AA)**: text resizes to 200% without loss. Viewport-unit type can block this (failure
  technique F94); a Roselli test grew only 6.25% at 200% zoom.
- **Barvian's rule of thumb**: a `clamp()` passes 1.4.4 if max is no more than 2.5 times min. It assumes the browser
  can zoom to 500% and that the type's breakpoint span is 5x or less. Barvian advises testing in Chrome or Firefox,
  because Safari zoom can behave differently.
  Say "passes under these assumptions; test it", never "passes by construction". Roselli's simplest advice is no
  maximum at all; "max at least 2x min" comes from a 2022 comment, not his article.
- **WCAG 1.4.8 (AAA)**: line length 80 characters or fewer, no justification, foreground and background colors the
  reader can select, and text resizable to 200% on a full-screen window without horizontal scrolling.
- **WCAG 1.4.12 (AA)**: content survives reader overrides of line height 1.5, paragraph spacing 2x, letter spacing
  0.12em and word spacing 0.16em.
- **WCAG 2.2.2 and 2.3.3**: 2.2.2 covers auto-starting motion that lasts more than 5 seconds and is shown alongside
  other content (pause, stop or hide). 2.3.3 (AAA) requires a way to disable motion triggered by interaction;
  honoring `prefers-reduced-motion` is technique C39, one way to meet it.
- **Contrast of brand colors as text**: compute every pair (`color.md`, "Building the contrast table"). In its worked
  palette: a mid-saturation accent on white is about 3.4:1 (large text only) and about 5.9:1 on a near-black night (any
  size); a deep brand hue is about 14:1 on white and about 1.4:1 on night (never as text). Tailwind gray-500 is about
  4.83:1 on white and about 4.11:1 on a near-black night, so it fails as small text on night.
- **Repo checks worth running** (in a browser): a variable font loaded as static weights through a `weight` array
  (dropping the array uses the variable file); a global stylesheet that names fonts directly with `!important` and a
  serif fallback, which bypasses next/font's size-adjusted fallbacks; small uppercase labels set in a muted gray that
  fails on dark grounds.

---

## T1. Static modular scale (fixed steps in rem)
- **Looks like**: 6 to 8 sizes from one ratio (1.2 or 1.25), seeded at a 16 to 18px body, changing at one or two
  breakpoints.
- **Job**: predictable hierarchy for product UI, docs, dashboards and forms.
- **When**: dense interfaces where the team needs tokens it can reason about.
- **When not**: a hero that must fill a wide screen; static steps look timid at 1920px.
- **Mechanism**: few, distinct size steps make hierarchy legible (Gordon 2021, three sizes); no ratio is proven better
  than another (golden-ratio scales are folklore, [GREEN-1995]).
- **Build**: `@theme { --text-step-0: 1.125rem; --text-step-1: 1.35rem; }` then `text-step-3`; sizes in rem; never pin
  the root in px.
- **Scale role**: where the project already has a fixed class scale (often with fluid headings), that scale is T1; in product the canon type table (C7). A new scale is an owner decision.
- **Accessibility**: rem sizes respect the reader's font settings and make 1.4.4 straightforward; still test 200%
  zoom.
- **Cliche risk**: low.
- **Example**: https://design-system.service.gov.uk/styles/type-scale/ (verified).

## T2. Two-ratio fluid scale (Utopia-style clamp)
- **Looks like**: sizes grow smoothly with the viewport; ratio about 1.2 on phones and 1.333 on desktop; body barely
  moves, headings move a lot.
- **Job**: one token set that looks designed at every width.
- **When**: marketing and editorial pages; a good marketing default.
- **When not**: dense app UI.
- **Mechanism**: consistent proportion across widths; constrained by 1.4.4 and Barvian's assumptions (above).
- **Build**: generate steps at utopia.fyi (for example 360 to 1440px, body 17 to 19px) and paste into `@theme`; check
  each step against max of 2.5 times min or less; the hero takes T3's own token.
- **Scale role**: if the project's heading classes are already fluid through `clamp()` and body is fixed by rule, a Utopia scale would replace that scale, so it is an owner decision.
- **Accessibility**: zoom every step to 200% at 1280px and 1920px windows in Chrome, Safari and Firefox.
- **Cliche risk**: low.
- **Example**: https://utopia.fyi (verified).

## T3. Oversized editorial display headline (type as the hero image)
- **Looks like**: 2 to 6 words at 8 to 15vw, leading 0.9 to 1.0, tight tracking, no illustration.
- **Job**: a confident first impression with a single message.
- **When**: one strong claim, a launch announcement, a section opener; within the scale's largest display step.
- **When not**: long headlines, when proof must come first, copy that will be translated.
- **Mechanism**: readers take the first words, so the key word goes first [PERNICE-2017]; 57% of attention is above
  the fold [FESSENDEN-2018]; typeface tone registers almost instantly [HAZLETT-2013]; even hero sizes sit inside the
  fluent reading range [LEGGE-2011].
- **Build**: `<h1 className="[display-1 class] text-balance">`, plus a gradient span only where a written hero rule
  mandates one; `text-balance` is a wrapping utility, not a size. The research proposal of a separate hero token up to
  7.5rem (120px, ratio 2.5 at Barvian's limit) is above most scales and stays an owner decision. Real text, never an
  image of text.
- **Scale role**: the largest display step at most (for example 42 to 64px at weight 800); never add a weight utility that overrides the class's own weight. Anything larger is U-rule.
- **Accessibility**: this is where 1.4.4 failures happen; test 200% zoom in wide windows; one h1 with spans inside so
  assistive technology reads the whole string.
- **Cliche risk**: HIGH in 2026: a giant tight grotesk saying "We build..." is the default award-site look. Make it
  distinct with a specific claim, one accent word (large text only), or a warm humanist display face.
- **Examples**: https://www.awwwards.com/websites/typography/ (category page verified); https://klim.co.nz (verified:
  Söhne, Martina Plantijn).

## T4. Measure-capped reading column
- **Looks like**: body at about 60 to 70 cpl on any screen; spare width holds margins, side notes or a sticky outline.
- **Job**: comfortable long reading.
- **When**: any paragraph over three lines.
- **When not**: labels, tables, captions.
- **Mechanism**: comprehension was better at about 55 cpl than at 100 cpl (Dyson and Haselgrove 2001, as reported in
  [DYSON-2004]); long lines read faster (Dyson and Kipping 1998), so skim-oriented reference pages can run to about 80
  to 90 cpl. Preference does not match performance.
- **Build**: `max-w-[65ch]` or `max-w-prose`, `text-pretty`, left-aligned, never justified; measure real cpl on a
  sample paragraph (the ch unit is the width of the 0 glyph).
- **Scale role**: the body step for body, a lead step (16 to 18px) for intro paragraphs; prose width from the project's container rules.
- **Accessibility**: no justification (1.4.8); reflow at 400% zoom (1.4.10).
- **Cliche risk**: none.
- **Example**: https://press.stripe.com (verified: Suisse, Suisse Mono).

## T5. Generous body leading, tight display leading
- **Looks like**: body 1.5 to 1.7; h1 and h2 0.95 to 1.15; small UI text 1.3 to 1.4. Leading tightens as size grows.
- **Job**: an even texture for paragraphs and compact blocks for headlines.
- **When**: always.
- **When not**: 1.5 everywhere; loose headlines fall apart into separate lines.
- **Mechanism**: line-spacing evidence is old and thin [DYSON-2004]; this is convention. WCAG 1.4.12 is about
  surviving overrides, not a default.
- **Build**: unitless tokens (`--leading-body: 1.6; --leading-display: 1`); never put a fixed height on a text
  container.
- **Scale role**: where leading is built into each scale class, change it only in the global stylesheet by owner decision, never per component.
- **Accessibility**: test with a text-spacing bookmarklet; cards and buttons grow, never clip.
- **Cliche risk**: none.
- **Example**: https://www.gov.uk (verified: GDS Transport).

## T6. One variable superfamily (Inter for text and display)
- **Looks like**: one family does everything; optical size gives display and text cuts; hierarchy from size and
  weight.
- **Job**: a calm, engineered voice with the smallest font payload.
- **When**: product UI and developer tools, or when personality lives in color and graphics.
- **When not**: when type must carry a distinct voice; Inter alone reads as default SaaS in 2026, and Inter is one of
  the three named parts of the generated-site tell (see B12 and the brand lens).
- **Mechanism**: variable fonts reduce files; optical sizing keeps small text open (next/font documentation).
- **Build**: `Inter({ subsets: ['latin'], variable: '--font-inter', axes: ['opsz'] })` with `font-optical-sizing:
  auto`; optionally `[font-feature-settings:'cv11','ss02']`.
- **Scale role**: none where a written rule names separate heading and body families (T6 is then CLASH [R]); otherwise the whole scale in one family.
- **Accessibility**: good; ss02 helps tell Il1 and O0 apart in identifiers.
- **Cliche risk**: HIGH as the only voice; medium when paired.
- **Examples**: https://linear.app (verified: InterVariable).

## T7. Contrast pairing: warm humanist display with a neutral text sans
- **Looks like**: a humanist display face at 600 to 800 for headings (example: Assistant); a neutral sans for body, UI
  and figures on marketing pages (example: Inter); product figures follow T9.
- **Job**: personality in headings, efficiency in reading.
- **When**: a more human tone than grotesk-only fintech; fits a product whose message is trust.
- **When not**: when the faces look alike at body size; the example pair (Assistant and Inter) is structurally close,
  so contrast must come from weight and scale.
- **Mechanism**: type families carry personality clusters [SHAIKH-2006]; congruent type speeds reading of tone
  [HAZLETT-2013]; fitting fonts are chosen about twice as often [DOYLE-2004]; impression dimensions [HENDERSON-2004].
  [BRUMBERGER-2003] is a lead only.
- **Build**: load the display face as the variable font (drop any `weight` array); never set a face in italic if it
  has none (Assistant has none; the browser fakes one), use the text face's italic or bold; route every family through
  next/font CSS variables with sans fallbacks.
- **Scale role**: heading steps in the display face, body, small and lead steps in the text face; in product the canon's body family applies.
- **Accessibility**: no 200 or 300 weights for text.
- **Cliche risk**: low to medium; humanist headings are rarer in finance and infrastructure than grotesks.
- **Examples**: no verified external example of the Assistant and Inter pair.

## T8. Serif editorial voice
- **Looks like**: a refined serif for headlines or long reads, sans for UI.
- **Job**: signals tradition and permanence; a "publication" register for research pages.
- **When**: a research hub, a specification, a manifesto.
- **When not**: core UI; never as a third family beside a display and a text face (on that route the serif replaces
  the display face).
- **Mechanism**: serif reads as traditional [SHAIKH-2006]; serifs alone carry no legibility cost [ARDITI-2005]; some
  readers aged 35 and over read faster in some serifs, but individuals vary [WALLACE-2022].
- **Build**: a variable serif with opsz from `next/font/google` (check availability first; Newsreader and Source Serif
  4 are unchecked candidates), scoped to the editorial route's layout.
- **Scale role**: none in most scales; a serif is a new family and an owner decision.
- **Accessibility**: avoid long italic passages [RELLO-2013A]; keep the serif to headings or offer T15.
- **Cliche risk**: medium; "serif plus crypto" is a known move to look trustworthy.
- **Examples**: https://www.ft.com (verified: Financier Display VF); https://klim.co.nz (verified).

## T9. Tabular lining figures for every financial number
- **Looks like**: balances and tables that align digit by digit and do not jitter when values update; optional slashed
  zero.
- **Job**: numbers that are easy to compare and stable; essential for a money product.
- **When**: tables, live counters, transaction lists, numbers that update.
- **When not**: numbers in running prose (T10) or static display stats (proportional figures kern tighter).
- **Mechanism**: convention; no study compares figure styles for comprehension.
- **Family by profile**: the family is set by the profile's type rules, never by this option.
  - MKT: figures in tables and tools go through the marketing body face with `tabular-nums`.
  - APP, DLG, ADM, CAP: figures stay in the canon's product family with `tabular-nums`. Adding `lining-nums` is this
    set's recommendation (Judgement), not a canon rule unless the canon says so. Whether a face's `tnum` feature
    changes digit widths must be checked per face, and the critic confirms digit alignment on the render. A monospace
    face is for the contexts the canon names (typically identifiers, hashes, one-time codes and ledger-view tables),
    not for every amount.
  - Divergence to record, not resolve here: if the codebase already uses monospace for amounts outside the canon's
    named contexts, new product work follows the canon and the divergence goes to the canon owner.
- **Build**: a `.num` class with `font-variant-numeric: tabular-nums lining-nums slashed-zero`, or `tabular-nums
  slashed-zero text-right`; fix fraction digits with `Intl.NumberFormat`; display currency code first ("USD 1,000.00",
  "EUR 120.00").
- **Scale role**: MKT: the body or small step with `tabular-nums` (a feature utility, not a size class). Product: the
  canon type table role (for example an h1 or body step; the display step only where the canon allows it) with
  `tabular-nums`, plus `lining-nums` as this set's recommendation; the mono role only in the contexts the canon names.
- **Accessibility**: currency and units as text; never digits in images.
- **Cliche risk**: none; leaving it out is the tell of amateur fintech.
- **Example**: https://mercury.com (verified: Arcadia; figure style not verified).

## T10. Proportional figures in prose
- **Looks like**: numbers that sit evenly in running text.
- **Job**: a prose texture where numbers do not shout.
- **When**: long-form editorial with many dates and quantities.
- **When not**: tables or UI. Where the text face's oldstyle support is unverified (it is for Inter), use
  proportional lining figures in prose.
- **Mechanism**: convention only.
- **Build**: `proportional-nums` (default) on `.prose`; `oldstyle-nums` only if the face supports onum.
- **Scale role**: the body step in prose; `proportional-nums` is the default.
- **Accessibility**: neutral.
- **Cliche risk**: low.
- **Examples**: none verified.

## T11. Monospace accent for technical truth
- **Looks like**: addresses, hashes, block numbers and code set in mono.
- **Job**: signals machine-exact data and separates it from prose.
- **When**: identifiers, developer docs, receipts.
- **When not**: body copy or headlines. (The claim that mono "reads as plain and dull" rests on an untraceable study
  and is dropped; the reason to keep mono out of prose is convention and voice.)
- **Mechanism**: mono sits in its own personality cluster [SHAIKH-2006]; mono helped readers with dyslexia on short
  text [RELLO-2013A].
- **Build**: a `--font-mono` family through next/font (JetBrains Mono, IBM Plex Mono or Geist Mono; check
  availability); truncate addresses in the middle and expose the full value on copy.
- **Scale role**: often no mono class on marketing pages (adding one is an owner decision); in product the canon's mono family in the contexts it names.
- **Accessibility**: the full value has an accessible name; 0 and O distinct.
- **Cliche risk**: HIGH as decoration (mono eyebrows everywhere is a developer-tool cliche); low for data.
- **Examples**: https://vercel.com (verified: Geist plus mono); https://press.stripe.com (verified: Suisse Mono).

## T12. Weight and optical size as the hierarchy system
- **Looks like**: fewer sizes, more weight steps (for example 400, 600, 700 and 800; in product the canon's weights),
  optical size automatic.
- **Job**: clear hierarchy on mobile where there is no room for big size jumps.
- **When**: compact UI, cards, navigation.
- **When not**: when weight alone must carry meaning (links, errors).
- **Mechanism**: contrast levels as a hierarchy cue (Gordon 2021); variable axes (next/font documentation).
- **Build**: the weight each scale class carries; never animate weight on hover for inline text (wider glyphs reflow
  the line; most faces, Inter and Assistant included, have no grade axis).
- **Scale role**: where the rules allow a fixed set of weights, other weights are off the scale. Use the weight each class carries; do not add a weight utility on top of it.
- **Accessibility**: body at 400 or heavier; pair weight with another cue for state.
- **Cliche risk**: low.
- **Example**: https://linear.app (verified face; weight use not inspected).

## T13. Expressive or kinetic display type
- **Looks like**: axis or position animation on headlines, split-text reveals, marquee bands.
- **Job**: energy and memorability at section openers.
- **When**: one moment per page, display sizes only, final state readable at once.
- **When not**: body text, numbers, risk or legal text; reveals that pace the reader hurt comprehension.
- **Mechanism**: removing the ability to re-read hurts comprehension [RAYNER-2016]; hard-to-read presentation makes
  content feel harder [SONG-2008]; tone registers fast [HAZLETT-2013]. No empirical web study of kinetic type was found.
- **Build**: animate axes on display text only; gate with `motion-safe:`; render the final state first.
- **Scale role**: applies only to the two largest display steps; motion budget M9 (E21 kinetic typography, use once) or M2 (E2 masked line reveal), `motion.md`.
- **Accessibility**: 2.2.2 pause for motion over 5 seconds; 2.3.3 and reduced motion; `aria-label` with the full
  string on the parent and `aria-hidden` on letter spans.
- **Cliche risk**: HIGH.
- **Examples**: none verified.

## T14. Uppercase tracked micro-labels
- **Looks like**: 12 to 13px uppercase with +0.04 to +0.1em tracking, as eyebrows and table headers (the dossier's 11px
  lower bound is under the project's 12px floor).
- **Job**: strong scanning cues [PERNICE-2019].
- **When**: section kickers, table headers, tags.
- **When not**: labels over about four words (convention).
- **Mechanism**: formatting moves readers from the F-pattern toward layer-cake and spotted scanning [PERNICE-2017].
- **Build**: one caption class (12px, uppercase, 600), source text in sentence case; any extra tracking or
  `[font-feature-settings:'case']` goes into that class in the global stylesheet by owner decision, not per use.
- **Scale role**: the caption step, the class for exactly this role.
- **Accessibility**: write the source in sentence case (rubric C4) and uppercase with CSS; keep 4.5:1 (gray-500 fails
  on night; low-contrast muted text is the most common failure on the web [WEBAIM-2026]).
- **Cliche risk**: medium.
- **Examples**: none verified.

## T15. Accessible reading settings
- **Looks like**: 18 to 19px body, left-aligned, no italic in long text, room for spacing overrides; optionally a
  comfort toggle that raises size and letter spacing.
- **Job**: serves readers with dyslexia, low vision and older readers without a "special font".
- **When**: defaults always; the toggle on long-form and docs.
- **When not**: never ship a dyslexia font as the fix [AZZARELLO-2026], [KUSTER-2018].
- **Mechanism**: extra letter spacing reduced errors for children with dyslexia [ZORZI-2012] (the spaced condition
  also doubled word and line spacing); larger text and wider spacing sped readers with and without dyslexia
  [RELLO-2017]; italics are harder [RELLO-2013A]; x-height is the size that matters [LEGGE-2011]; individuals differ
  [WALLACE-2022]. [RELLO-2013B] (18pt) is a lead.
- **Build**: `<html data-reading="comfort">` raises `--text-step-0` and adds `letter-spacing: 0.05em; word-spacing:
  0.1em`; store the choice; use strong, not italic, for emphasis.
- **Scale role**: where the rules fix body at 16px, 18 to 19px body is an owner decision. A comfort toggle may raise sizes on long-form routes once ruled.
- **Accessibility**: this option is the accessibility work; test with the 1.4.12 overrides.
- **Cliche risk**: none.
- **Example**: https://www.gov.uk (19px body).

## T16. Type as brand
- **Looks like**: a proprietary or customized family recognizable without the logo.
- **Job**: ownership and a consistent voice.
- **When**: a mature brand with budget. Before that: customize through the text face's character variants, the
  display face's weight range, casing rules and color rather than commissioning a face.
- **When not**: early, when content needs the budget more.
- **Mechanism**: fit raises choice [DOYLE-2004]; impression dimensions [HENDERSON-2004]; tone registers fast
  [HAZLETT-2013]. Distinctive assets in general: see B3.
- **Build**: `next/font/local` with a variable woff2; lock features in one `.brand-type` class.
- **Scale role**: none; type as brand is an owner and budget decision.
- **Accessibility**: custom faces must stay legible at small sizes.
- **Cliche risk**: low when truly owned.
- **Examples**: https://mercury.com (verified: Arcadia); https://www.gov.uk (verified: Transport);
  https://www.ft.com (verified: Financier Display VF).

## T17. Display stat numerals
- **Looks like**: a figure such as "99.9%" at 48 to 96px with a small label ("uptime, last 12 months") underneath; 3
  or 4 stats at most.
- **Job**: turns claims into evidence at a glance.
- **When**: proof strips within the first two screens [FESSENDEN-2018].
- **When not**: numbers that cannot be sourced. Figures come only from the project's source of truth
  (`[CUSTOMIZE: path to the source of product figures]`) or from live data the product actually serves.
- **Mechanism**: digits attract the spotted pattern [PERNICE-2019]; attention budget [FESSENDEN-2018].
- **Build**: the number in a display class (Scale role below); `tabular-nums` only for a figure the product updates
  (motion-director E15); a static figure never counts up and renders at its final value; unit in a smaller span; a
  currency code stays in front ("USD 24").
- **Scale role**: the number at the second display step or the h1 step with the label in the caption or small step; an accent label at that size on white often fails C11 (a mid-saturation accent is about 3.4:1), so accent labels go large or on night.
- **Accessibility**: the final value is in the DOM as text; any live update respects reduced motion [RAYNER-2016];
  accent labels on white only at large-text size (C11).
- **Cliche risk**: medium-high; make stats specific and sourced.
- **Examples**: none verified.

---

## Compatibility with other lenses

**Color (hard constraints from the contrast table; the worked palette of `color.md` shown)**
- A mid-saturation accent on white (about 3.4:1): large text only (T3 accent words, T17 numerals, labels at 24px or
  18.66px bold); never body, T14 labels, small stat labels or inline links.
- That accent on night (about 5.9:1): any size; it can carry links and labels in night sections.
- A deep brand hue on night (about 1.4:1): never as text.
- A deep brand hue on white (about 14:1): ideal for headings and body.
- T3 sits on solid light or night panels; over photos or gradients it is CAREFUL (test the worst pixel, WCAG F83);
  RULE-BOUND where a written hero pattern sets display type over an image layer.

**Layout**: T4 pairs with L3 and asymmetric grids; clashes with full-bleed text past 100 cpl. T3 needs generous space
and no competing hero elements. T2 pairs with L18 (Utopia can output container-relative sizes). T14 and clear headings
pair with L12.

**Graphics**: T3 can replace the hero image (G12); never stack giant type on a busy 3D render (G5). T11 pairs with
ledger and network diagrams (G8); clashes with soft illustration (G7).

**Presentation**: T17 needs sourced numbers (P10, P12). T3 needs short copy. T3 and T14 break first under translation.

**Interaction and motion**: no weight animation on hover (T12); live numbers tabular (T9); focus never by weight alone;
T13 and live-figure updates need reduced-motion fallbacks and final-state-first rendering; static figures never
count up; never animate font-size on scroll (use
transform and opacity).

**Clashes within typography**: T6 and T7 are exclusive. T8 replaces the display face on its route. T3 against T2: the hero
has its own token with a raised minimum. T13 against T15: comfort mode disables kinetic effects.

**Gaps**: no primary study on non-native readers, on kinetic web typography, or on oldstyle against lining figures for
number comprehension.
