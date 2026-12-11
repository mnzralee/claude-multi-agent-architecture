# Benchmarks: the marketing reference set

**Scope.** These sites are the reference set for **marketing pages**. A product screen (an app screen, an admin
view) is judged against the design canon, the component showcase and its UX contract, never against a marketing
site: a product screen that reads like a landing page has failed. The thresholds themselves live in
`critique-rubric.md`, each with its source; this file holds the facts they come from and the reading of those facts.

The file has three parts, kept apart on purpose: the **reference policy** (why a site is on the list), the
**measurements** (facts, reproducible), and the **guidance** (interpretation, open to argument). Only technique,
links and measured numbers are recorded here: no copied page text, imagery or code from any reference.

## 1. Reference policy

A reference earns its place by one principle the project can borrow, never by its look. Each entry names its
category, the principle, where the principle applies, and what must not be copied. A new reference needs all four
fields and a measurement run with the command in section 2 (its `metrics.json` kept in
`[CUSTOMIZE: path for benchmark measurements]`) before any threshold may cite it.

| Reference | Category | Principle borrowed | Applies to | Do not copy |
|---|---|---|---|---|
| Able ([www.able.finance](https://www.able.finance/)) | Values-led money app, marketing site | One idea per screen; the real product as the visual; chips as proof | Homepage sections, product feature pages | Its palette, type, phone mock-ups, product claims |
| Goldsand ([goldsand.fi](https://goldsand.fi/)) | Savings app, marketing site | A hard mechanism told as a pinned scroll story, one sentence and one drawing per step; numbers set large | Pages that explain a mechanism readers find hard | Its illustrations, its yield language, any financial claim |
| HAQQ ([haqq.network](https://haqq.network/)) | Blockchain ecosystem site | Restraint (one weight, calm ground); bento with one entry point; the two-tone sentence | Builder and ecosystem pages, audience-type cards | Its dark palette, its token and grant framing |

A category with no reference here (for example a data-dense admin dashboard) has no benchmark. The critic scores
it on the canon and the rubric profile alone, and says so. Replace or extend this set with references for your own
category (`[CUSTOMIZE: your reference sites]`), each with all four fields and a measurement.

## 2. Measurements

Measured 2026-12-07 at 1280 by 900, page mode, reduced motion, with `scripts/measure-page.mjs` v2.1. The script
scrolls first so reveal-on-scroll content renders, and refuses the run if the page never stops growing. It then
captures one screenshot per real scroll position: the browser cannot scroll past the end, so the last window starts at
page height minus one viewport and overlaps the one before (`windows[].overlapPx`). Each word is placed by its own
glyph box, and only words that are rendered, inside the viewport and not clipped by a scrolling container count.
Screenshots and page text are not stored. Able and Goldsand were measured with
`--wait-until domcontentloaded --settle 4000` because on the day a third-party request kept their load event from
firing. Re-measure before relying on a number older than a quarter: sites change.

```bash
# from a folder whose node_modules holds playwright, or with NODE_PATH set to one
node <repo>/.claude/skills/design-director/scripts/measure-page.mjs https://haqq.network/ --out <dir>; echo "EXIT=$?"
node <repo>/.claude/skills/design-director/scripts/measure-page.mjs https://www.able.finance/ --wait-until domcontentloaded --settle 4000 --out <dir>; echo "EXIT=$?"
node <repo>/.claude/skills/design-director/scripts/measure-page.mjs https://goldsand.fi/ --wait-until domcontentloaded --settle 4000 --out <dir>; echo "EXIT=$?"
```

| Metric (field in metrics.json) | Able | Goldsand | HAQQ |
|---|---|---|---|
| Screenshot windows (`viewports`); overlap of the last | 11; 40px | 11; 306px | 9; 857px |
| Median words per viewport (`medianWordsPerViewport`) | 42 | 29 | 43 |
| Average words per viewport (`averageWordsPerViewport`) | 59 | 38 | 43 |
| Busiest viewport (`maxWordsPerViewport`) | 159 | 98 | 102 |
| Share of words at 16 to 24px (`readingShare16to24`) | 0.87 | 0.65 | 0.69 |
| Share of words under 16px, headings excluded (`smallTextShare`) | 0.03 | 0.28 | 0.13 |
| Hero headline words (`heroHeadline`) | 6 | 6 | 3 |
| Hero headline size and weight | 75px, not a heading | 60px, 580 | 60px, 400 |
| Headings flagged Title Case (`headings[].titleCase`, a candidate) | 3 of 9 | 0 of 18 | 1 of 18 |
| Gradient-text elements (`gradientTextPerViewport`) | 0 | 0 | 0 |
| Most filled text actions in one viewport (`filledTextActionsPerViewport`) | 0 | 4 | 6 |
| Display to body size ratio (`displayToBody`) | 7.1 | 3.3 | 3.8 |
| Established contrast failures (`contrast.failures`) | 0 | 17 | 2 |
| Contrast fail-candidates from pixels (`contrast.sampled`, status `fail-candidate`) | 0 | 1 | 9 |

Notes on reading the table:
- Every reference has one or two viewports near or above 100 words (an FAQ, testimonials, a footer). The busiest
  viewport therefore does not separate a dense page from the references; the median does. The rubric's C5 line of 50
  is the highest reference median (43) plus a deliberate buffer of 7 words, so one dense section does not fail a
  page that otherwise reads like the references.
- Able marks no semantic headings, so its skim is empty in `skim` and its headline lines sit in
  `largeTextNotHeading`. That is an accessibility defect of the reference, not a pattern.
- Filled actions per viewport range from 0 to 6 among the references, so a raw button count is not a quality
  signal; whether one action is visibly primary is (`critique-rubric.md` C8).
- Title Case is flagged when every word of four letters or more after the first starts with a capital. Proper nouns
  trip it (a heading built from a product name and a place name, for example), so a flag is a candidate the critic
  reads, not a count to score blindly.
- Contrast: an established failure means the text color and every layer behind it are plain colors the script could
  compose. In an earlier run Able showed a 1.0:1 failure on its call to action; the pixel re-check now shows the
  rendered background is a layer that is not an ancestor of the text, at 21:1, so it moved to `unknown` with the
  reason "rendered background differs from the computed one". Goldsand's 17 are the faded steps of its scroll story,
  which are real low-contrast text, not inactive controls. Fail-candidates come from pixels under text over images
  and gradients and are confirmed on a screenshot.
- Distinct font-size counts (Able 9, Goldsand 8, HAQQ 8) and the display to body ratio (3.3 to 7.1) vary widely among
  sites that all read well, so neither is a target.

## 3. Guidance: why each reference works

**Able.** One idea per screen. Each screen is a small label, a headline of four to seven words at weight 500, one
line under it, then a large product visual: the app, the card, a balance in two currencies. Chips under a headline
give proof a reader takes in without reading a sentence. The team section shows the team's faces, which earns trust
that a values statement cannot. Almost no reading text below 16px.

**Goldsand.** The hero is a six-word promise, two store buttons and a one-line footnote, then a phone in a hand.
Its explanation of how the product works is a pinned scroll story nearly six screens tall: one short sentence and
one hand-drawn illustration per step, so a mechanism is understood without effort. Numbers are set large and carry
the argument. Testimonials name real people with roles.

**HAQQ.** Calm, weight 400 throughout: confidence through restraint, not boldness. Products sit in a bento of
uneven cards, one large and several small, so the eye has an entry point. Feature cards use the two-tone sentence:
the key phrase in full ink, the rest muted, so a skimmer reads only the bright words and still gets it.

## 4. Guidance: reading your own baseline against the set

Measure your page with the same command and options as section 2, then compare field by field. The signals that
most often separate a page that reads well from one that does not:

- **An abstract skim.** Read `skim` alone. Headlines built from slogans (an invented example: "the future of
  work, reimagined") teach the reader no fact; headlines that name a thing, a number or an outcome do (C1).
- **Density.** A median above the reference range (29 to 43 words per viewport) and a busiest viewport far above 110
  usually trace to cards holding long paragraphs (C5).
- **Small text carrying the explanation.** A `smallTextShare` well above the references (0.03 to 0.28), or any
  `smallText` entry with role `explanatory`, means the argument sits in text sized for metadata (C6).
- **No product artifact early.** If viewports 1 and 2 show stock photography, icons or abstract backgrounds, the
  reader has not yet seen what the product is (C10).
- **A long, loud hero.** A headline well over the references' 3 to 6 words, set heavy, in gradient text, over a busy
  image, usually fails C3, C9 and C11 at once.
- **Contrast on images.** Established failures and fail-candidates over imagery each need a look on their
  screenshot before they are confirmed or dismissed (C11).

Some of what the baseline shows may be written project rule, not drift (for example a rule that asks for a gradient
on display headings). Such conflicts go to the owner-decision list, never quietly broken.

## 5. Guidance: fits by content type

- **Pinned scroll story** (Goldsand) for the mechanisms readers find hard: anything with a sequence of steps or a
  cause and effect the reader must follow.
- **Two-tone sentences** (HAQQ) for parallel cards that describe audience types or builder paths.
- **Product proof** (Able): the real app screen, a real balance or number shown in the project's own display format,
  a real step of the flow.
- **Chips as proof**: product facts in two or three words each, verified against the source of truth the project
  names (`[CUSTOMIZE: where marketing facts are verified]`) before they ship.
