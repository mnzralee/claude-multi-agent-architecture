# Information presentation and persuasion lens (ethically)

How to present an argument, a number, a comparison or a piece of proof so a reader understands it and can trust it,
without manipulation. Each option gives job, when, when not, mechanism with study key (full entries in
`science-and-psychology.md`), Next.js and Tailwind v4 build notes, accessibility, cliche risk and examples. Option ids
P1 to P18 keep the dossier's numbering (presentation O1 to O18).

This lens feeds the design-director's layers 3 (content model), 4 (sequence) and 5 (skim). Words follow the
project's terminology rules where it has them (`[CUSTOMIZE: path to your voice or terminology rules]`); currency is
written code first ("USD 1,000.00").

## What the evidence says, in eight lines

1. Working memory holds about 4 chunks [COWAN-2001]; Miller's "seven" is no menu rule [MILLER-1956]; grouping and
   labels matter more than item count [LARSON-1998].
2. Choice overload is real only under four moderators (complex sets, hard tasks, uncertain preferences, an
   effort-minimizing goal) [CHERNEV-2015]; the unmoderated mean effect is about zero [SCHEIBEHENNE-2010].
3. Cut decoration that is not the message; signal the essential sparingly; put words next to the graphic; let the
   reader pace segments [MAYER-2023]. Guidance that helps novices can burden experts [KALYUGA-2003].
4. Natural frequencies and icon arrays make rates graspable [GIGERENZER-1995], [GARCIA-RETAMERO-2009]; one
   denominator, never mixed [DENES-RAJ-1994]; show effects on a group people can picture [FETHERSTONHAUGH-1997].
5. One identifiable person moves intention; a statistic on the same card dilutes it [SMALL-2007]. Statistics move
   belief more, narratives intention more [ZEBREGS-2015] (contested).
6. Position beats length beats angle beats area for accurate comparison [CLEVELAND-1984], [HEER-2010].
7. Social proof depends on context and can fail [BOHNER-2014]; describing bad behavior as common backfires
   [CIALDINI-2003]; frames change choices [TVERSKY-1981].
8. Mild dark patterns more than double acceptance and go unpunished [LUGURI-2021]; they are common at scale
   [MATHUR-2019], [GRAY-2018]. The limit must be a policy.

## Disclosure rules every option inherits

- WAI-ARIA Authoring Practices accordion: the header is a button that is the only element inside a heading; ids link
  button and panel; collapsing others is optional; the pattern suits long content, with "more than approximately 6"
  items as the example threshold for adding expand-all.
- GOV.UK details guidance: never hide something most readers need. For a money product that means fees, risks, the
  pricing schedule and product-defined constraints are never behind a disclosure.
- The FTC's dark-patterns report catalogs drip pricing, disguised ads and hard cancellation. The status of its
  click-to-cancel rule needs legal review before any claim is made about it.

---

## P1. Layered progressive disclosure (summary, expand, deep page)
- **Looks like**: a one-sentence claim with 2 to 4 supporting points, a quiet "How it works" expander, and a link to
  the full specification.
- **Job**: novices get the gist, experts dig deeper, neither is punished.
- **When**: mixed general and technical readers and a mechanism with real depth (pricing mechanics, tier rules).
- **When not**: content most readers need (fees, risks, constraints); anything a regulator expects up front.
- **Mechanism**: remove extraneous load [SWELLER-1988]; layer so experts skip scaffolding [KALYUGA-2003]; coherence
  and signaling [MAYER-2023].
- **Build**: native `<details><summary>` for single items (no JavaScript, works before hydration); for groups a client
  Disclosure component using `useId()`; animate height with a `grid-template-rows` transition from `0fr` to `1fr`; the
  deep layer as an MDX route at `/learn/[slug]`.
- **Accessibility**: APG pattern; the summary says what is inside ("Show the band schedule", not "More"); keep hidden
  content in the DOM so find-in-page works (`hidden="until-found"` where supported).
- **Cliche risk**: low; the risk is a sprawl of "Learn more" links.
- **Examples**: https://design-system.service.gov.uk/components/details/; https://stripe.com/pricing (headline rate
  with itemized fees beneath).

## P2. Meaningful chunk groups (3 to 4 per group)
- **Looks like**: items grouped in sets of about three or four under labeled headings instead of a 12-tile grid.
- **Job**: lots of content made scannable and memorable.
- **When**: readers must remember or compare items as they scroll (benefits, steps, tiers).
- **When not**: reference lists scanned by recognition (navigation, glossary, docs index); never force threes to look
  tidy; group by meaning.
- **Mechanism**: about 4 chunks when holding things in mind [COWAN-2001]; chunking, not "seven" [MILLER-1956]; labels
  and grouping [LARSON-1998]; signaling [MAYER-2023]; layer-cake scanning [PERNICE-2019].
- **Build**: 2 or 3 column grid sections, each group with an `h3`, driven from a typed array so grouping is explicit in
  the data.
- **Accessibility**: real heading hierarchy; lists as `<ul>`.
- **Cliche risk**: high for the generic row of three icon cards; counter with a specific number and claim per card.
- **Examples**: https://www.gov.uk (topic grouping; not fetched).

## P3. Narrative page spine: Problem, Turn, Mechanism, Proof, Invitation
- **Looks like**: five beats. A felt problem; the turn (why the status quo fails); how it works; the evidence; one
  clear action. The hero compresses the arc into one sentence.
- **Job**: turns a feature list into an argument with a reason to keep scrolling.
- **When**: homepage, mechanism explainer, partner page.
- **When not**: task pages (docs, account) where readers arrive with intent: answer first.
- **Mechanism**: stories move intention, statistics belief [ZEBREGS-2015] (medium confidence; contested), so Proof
  follows the Turn; transportation [GREEN-BROCK-2000] (V3); problem and promise land in the first two screens
  [FESSENDEN-2018]. The five-beat form itself is convention.
- **Build**: one route of server components, `<Problem/> <Turn/> <Mechanism/> <Proof/> <Invite/>`, anchor ids, content
  in a typed file so beats can be reordered.
- **Accessibility**: each beat an `h2`; meaning never depends on a scroll animation.
- **Cliche risk**: medium; the stock photo of a frustrated person is tired; state a concrete problem.
- **Examples**: https://pudding.cool/.

## P4. One face, then the number
- **Looks like**: one real, named person with a consented story and photo; the aggregate figure in a separate block
  further down.
- **Job**: moves intention while data anchors belief elsewhere.
- **When**: human-impact claims with a real person who consents.
- **When not**: invented people, stock models or untypical outcomes (deceptive); the big statistic on the same card
  (it dilutes sympathy).
- **Mechanism**: identifiable victim effect and dilution by statistics [SMALL-2007]; numbing [FETHERSTONHAUGH-1997];
  [ZEBREGS-2015].
- **Build**: a `<StoryCard>` with real name, location and story date linking to the full case; the aggregate in a
  separate `<StatBand>`.
- **Accessibility**: alt describes the person's context; transcripts for video.
- **Cliche risk**: high when it looks like charity advertising; keep it documentary, specific and dated.
- **Examples**: https://www.givewell.org/ (evidence-led approach; layout unverified).

## P5. Natural frequency plus icon array
- **Looks like**: a frequency sentence beside a 10 by 10 grid of dots with the relevant dots filled. Example shape
  (illustrative figures): "Of every 100 dollars you pay, 60 cover storage, 20 cover network and 20 cover
  operations."
- **Job**: makes a rate or share graspable for low-numeracy readers.
- **When**: rates, fees, shares, probabilities that matter to a decision.
- **When not**: a tiny slice of a huge base (reframe per 1,000 or per person); two figures with different
  denominators.
- **Mechanism**: frequency formats raised the share of answers using Bayesian reasoning from 16% to 46% (standard
  menu) and 28% to 50% (short menu) [GIGERENZER-1995]; icon arrays cut inaccurate estimates by low-numeracy readers from 74% to 42%
  [GARCIA-RETAMERO-2009]; denominator neglect [DENES-RAJ-1994]; numbing [FETHERSTONHAUGH-1997].
- **Build**: SVG generated server-side from `{count, total}`, `role="img"`, `aria-label` holding the sentence. Marks
  need 3:1 against their ground (`color.md`, "Building the contrast table"): in its worked palette a mid-saturation
  accent passes on night and on white for graphics, and a deep brand hue on near-black (about 1.4:1) is unusable.
- **Accessibility**: the sentence carries the meaning; never mark the subset by color alone (add outline or pattern).
- **Cliche risk**: low; rare outside health communication.
- **Examples**: https://ourworldindata.org/ ("1 in 10" phrasing in Data Insights).

## P6. Perception-ranked chart (position first)
- **Looks like**: dot plots, aligned bars, slope charts, labels at line ends; no pies for precise comparison, no
  bubbles for magnitudes.
- **Job**: accurate comparison.
- **When**: any real comparison (allocation shares, tier limits by plan).
- **When not**: one number; show a large numeral with context instead (T17).
- **Mechanism**: accuracy ranking position, length, angle, area [CLEVELAND-1984]; replicated with crowds: circular
  area worse than angle, squares judged worst [HEER-2010].
- **Build**: SVG server components or visx or Observable Plot; common baseline; `tabular-nums`; Inter labels.
- **Accessibility**: a data-table fallback in `<details>`, a text summary, marks at 3:1.
- **Cliche risk**: low; the 2026 cliche is glowing 3D charts and animated counters.
- **Examples**: https://ourworldindata.org/.

## P7. Chart with a claim (one signaled takeaway)
- **Looks like**: the title states the finding; one series highlighted, the rest gray; an annotation at the key point;
  source and date underneath.
- **Job**: tells the reader what to see and prevents misreading.
- **When**: the chart supports an argument (the Proof beat).
- **When not**: exploratory tools needing neutral views; a claim stronger than the data (misdirection).
- **Mechanism**: signaling (26 of 28 tests, d = 0.70), coherence, spatial contiguity [MAYER-2023]; embellishment that
  is the message can aid recall [BATEMAN-2010].
- **Build**: annotations positioned from the data; `<figure>` with `<figcaption>` holding source and date.
- **Accessibility**: the claim is real text, never baked into an image.
- **Cliche risk**: low.
- **Examples**: https://ourworldindata.org/.

## P8. Honest comparison table
- **Looks like**: 3 to 5 columns, attribute rows grouped by theme, sticky header, a "show only differences" toggle;
  includes rows where the alternatives win.
- **Job**: supports a decision across several attributes.
- **When**: options that differ on several weighed attributes.
- **When not**: options that are not mutually exclusive; cherry-picked rows; any decoy column.
- **Mechanism**: overload under complexity and uncertainty [CHERNEV-2015]; working memory, so put the comparison on
  screen [COWAN-2001]; decoys are unreliable and manipulative [FREDERICK-2014]; stated credibility [FOGG-2002].
- **Build**: semantic `<table>` with `<th scope>`; sticky header in a horizontally scrolling wrapper; on mobile a
  two-column compare with a selector.
- **Accessibility**: caption; text equivalents for ticks and crosses ("Included", "Not included").
- **Cliche risk**: medium; "all ticks for us" reads as untrustworthy.
- **Examples**: https://www.apple.com/iphone/compare/ (readers pick models; rows grouped by category).

## P9. Fee and cost ledger
- **Looks like**: a headline rate, an itemized ledger of every fee, and an optional calculator.
- **Job**: trust through disclosure, the credibility factor fully in your control.
- **When**: any value movement with fees. Build the ledger only from the canonical fee source
  (`[CUSTOMIZE: path to the source of product figures]`), once it is approved.
- **When not**: when it cannot be kept current (stale fees are worse than none); never drip-price or bury fees.
- **Mechanism**: [FOGG-2002] (direction only); frames [TVERSKY-1981]; FTC report.
- **Build**: one typed fee source rendered server-side with `revalidate`; calculator as a small client island; a "last
  updated" date.
- **Accessibility**: calculator output in `aria-live="polite"`; units spelled out where ambiguous.
- **Cliche risk**: low; transparency is still distinctive in this category.
- **Examples**: https://wise.com/gb/pricing/ (itemized fees, mid-market rate stated); https://stripe.com/pricing.

## P10. Proof layer: verify, do not trust
- **Looks like**: a band of verifiable evidence: audits linked on the auditor's own site, public records or status
  pages, attestations with their stated limits, open repositories, a named team, exact regulatory wording.
- **Job**: replaces persuasion with verification, the native trust model of infrastructure and open systems.
- **When**: any technical or financial claim; the Proof beat of P3.
- **When not**: logos only; a non-independent "audit"; overclaimed regulatory status ("regulated" and "registered"
  differ; legal review required).
- **Mechanism**: third-party evidence beats self-claims [FOGG-2002] (direction); [ZEBREGS-2015]; [SPIEGEL-2017]
  (verified-buyer badge, 15% higher odds, observational).
- **Build**: an `<EvidenceItem>` with type, issuer, date and external link from typed config.
- **Accessibility**: link text says where it goes ("Audit by [firm], PDF, 2 MB").
- **Cliche risk**: medium; logo walls are the cliche; specific, dated, linkable evidence is not.
- **Examples**: https://www.kraken.com/proof-of-reserves (explains method, lets account holders verify their own
  balance through a Merkle leaf, lists shortcomings; does not name the accounting firm, a gap to avoid).

## P11. Ethical social proof
- **Looks like**: real counts with an "as of" date, links to independent reviews, testimonials with full names and
  roles, an honest rating that is not perfect.
- **Job**: reduces uncertainty by showing peers act this way.
- **When**: genuine numbers and reviews.
- **When not**: vanity or invented figures; fake live-activity popups; "most people fail to..." messages.
- **Mechanism**: descriptive norms can lift behavior [GOLDSTEIN-2008] but failed replication in two German hotels
  [BOHNER-2014]; bad-behavior norms backfire [CIALDINI-2003]; review counts and ratings [SPIEGEL-2017]
  (observational); fake activity notices are dark patterns [MATHUR-2019]. "Low numbers backfire" and "stale dates hurt"
  are Judgement, not mechanism (one usability anecdote).
- **Build**: `<blockquote>` with `<cite>`; stats from a dated config or API.
- **Accessibility**: ratings in text ("4.4 out of 5 from 312 reviews").
- **Cliche risk**: high for logo carousels and auto-scrolling testimonial marquees.
- **Examples**: none verified; use P10's third-party links as the anchor.

## P12. Authority with receipts
- **Looks like**: named experts or institutions with role, a dated quote and a source link; advisers listed with what
  they actually do.
- **Job**: borrows credibility from established parties.
- **When**: the authority is relevant and has agreed to be cited.
- **When not**: a logo implying an endorsement that does not exist ("as seen in" for a paid placement); irrelevant
  authority. Disguised ads are an FTC focus.
- **Mechanism**: [FOGG-2002] (direction); FTC report.
- **Build**: an `<Endorsement>` component whose zod schema refuses to render without a source URL and a date.
- **Accessibility**: logo alt names organization and relationship.
- **Cliche risk**: medium.
- **Examples**: https://www.kraken.com/proof-of-reserves (describes the independent accountant's role).

## P13. FAQ as objection handler
- **Looks like**: questions from support and community channels in readers' words, grouped by topic; frank 1 to 3
  sentence answers linking to depth; hard questions included (risks, constraints, what the product does not do or
  promise).
- **Job**: catches the last objections before action.
- **When**: near the Invitation beat.
- **When not**: a dumping ground for content that belongs in the main flow (if everyone asks it, fix the page);
  invented softball questions.
- **Mechanism**: layered disclosure [KALYUGA-2003]; never hide what most readers need (GOV.UK); stated credibility
  [FOGG-2002].
- **Build**: APG accordion or a group of native `<details>`; FAQPage JSON-LD from a server component.
- **Accessibility**: APG; do not force other answers closed if readers need to compare.
- **Cliche risk**: low for the pattern; high if answers read as marketing.
- **Examples**: https://stripe.com/pricing.

## P14. Dual-frame numbers and honest anchors
- **Looks like**: a figure stated both ways, and references shown with source and date. Example shape (illustrative
  figures): "The first 5 GB are never billed. Above 5 GB, usage is billed at tier rates from USD 0.012 to 0.020 per
  GB-month."
- **Job**: helps readers decide well instead of steering them through the frame.
- **When**: any risk, cost or comparison.
- **When not**: only the flattering frame; a fictitious "was" price; tiers that exist only to anchor.
- **Mechanism**: framing flips choices (72% against 78%) [TVERSKY-1981]; anchoring [TVERSKY-1974] (V3); denominator
  neglect [DENES-RAJ-1994]; decoys [FREDERICK-2014]; mild manipulation works unnoticed [LUGURI-2021].
- **Build**: a `<Figure>` content component that requires both frames for flagged metrics and `source` plus `asOf` on
  any reference value.
- **Accessibility**: numbers in text with explicit units.
- **Cliche risk**: low.
- **Examples**: https://wise.com/gb/pricing/ (contrasts itself with providers that hide fees in the rate).

## P15. Staged disclosure (stepper)
- **Looks like**: a short multi-step flow with one decision per step, a progress indicator and back navigation.
- **Job**: breaks a complex task into segments the reader paces.
- **When**: onboarding, account setup, a first transfer (product flows follow the UX contract).
- **When not**: when everything must be seen at once to decide (P8); when steps would delay fee disclosure to the end
  (drip pricing).
- **Mechanism**: segmenting (7 of 7, d = 0.67) [MAYER-2023]; [KALYUGA-2003].
- **Build**: route segments at `/start/[step]` so back and refresh work; progress as `<ol>` with `aria-current="step"`.
- **Accessibility**: move focus to the step heading on change; announce errors.
- **Cliche risk**: low.
- **Examples**: https://design-system.service.gov.uk/ (question-page patterns; only the details component fetched).

## P16. Consent and exit symmetry (hard-limit gate)
- **Looks like**: accept and decline with equal weight; neutral decline copy; leaving as easy as joining; no
  pre-ticked boxes, fake urgency or resetting timers.
- **Job**: keeps the work inside legal and ethical lines.
- **When**: always. This is a gate, not a style.
- **When not**: never optional.
- **Mechanism**: [MATHUR-2019], [GRAY-2018], [LUGURI-2021] (11.3% control, 25.8% mild, 41.9% aggressive); FTC report.
- **Build**: a shared `<ChoicePair>` rendering both options with the same variant; a review rule: no countdown without
  a real server-side deadline; an end-to-end test of the leaving path.
- **Accessibility**: equal target sizes and focus order.
- **Cliche risk**: none; it stands out by what it leaves out.
- **Examples**: the FTC report catalogs what to avoid.

## P17. Layer-cake scannable copy
- **Looks like**: headings that carry the message alone, key words first, short paragraphs, a few bolded phrases,
  figures as numerals.
- **Job**: turns F-pattern skimming into layer-cake scanning (rubric C1).
- **When**: every content page.
- **When not**: long-form reading for committed readers.
- **Mechanism**: [PERNICE-2017], [PERNICE-2019], [FESSENDEN-2018]; signaling [MAYER-2023].
- **Build**: Assistant headings, Inter body at 16 to 18px, `max-w-prose`, tabular numerals.
- **Accessibility**: headings in order; emphasis with `<strong>`.
- **Cliche risk**: low.
- **Examples**: https://www.nngroup.com/articles/f-shaped-pattern-reading-web-content/.

## P18. Attention-budget layout (the first two screens carry the argument)
- **Looks like**: the first two viewports hold the promise, the turn, one proof point and the primary action; the next
  section is visibly cut off at the bottom.
- **Job**: content priority matched to where attention falls.
- **When**: long pages.
- **When not**: cramming everything above the fold; people do scroll.
- **Mechanism**: 74% of viewing time in two screens [FESSENDEN-2018]; false floors [FLAHERTY-2016]; reason to scroll
  [SCHADE-2015].
- **Build**: hero height about `80svh` with the next section's heading peeking; where a written rule fixes a taller
  hero (for example `h-[90vh]`), keep it (RULE-BOUND) and make the remaining viewport show the next section's heading,
  not blank padding.
- **Accessibility**: no altered scrolling; reading order matches visual order.
- **Cliche risk**: medium; a full-bleed hero with "scroll to explore" and nothing visible below is a known cliche.
- **Examples**: the guidance in [FESSENDEN-2018].

---

## Compatibility with other lenses

**Pairs well**
- The core sequence: P3 spine; P4 in the Problem beat; P7 and P10 in the Proof beat; P13 just before the Invitation.
- P5 with one accent on neutral marks (K4, K12) and tabular numerals (T9).
- P6 and P7 with a wide figure breaking out of the prose grid, caption directly under it.
- P1 and P13 with native details (I7) and short reduced-motion-safe height transitions.
- P8 full width with a sticky header and right-aligned numerals.
- The financial honesty stack: P9, P14 and P16 together.
- P17 with strong heading size contrast (T7).
- P15 with transitions the reader triggers (M3).

**Clashes**
- P4 next to P6: a dense chart beside the story makes people deliberate and dilutes sympathy; separate sections.
- P7 against heavy illustration or 3D data art, unless the decoration is the message.
- P1 and P13 against required disclosure: never hide fees, risks or constraints.
- P18 against pinned storytelling that delays the first proof past the second screen (A8 must sit below it).
- P11 against marquees, live-activity toasts and countdowns.
- P2 against bento grids of 9 to 12 equal tiles.
- P5 and P6 against low-contrast or gradient-heavy dark palettes: marks need 3:1.
- P8 against decoy-tier layouts.

**Gaps**: financial-promotion rules for any regulated market were not researched; any wording about yield or regulated status
needs legal review. Cleveland and McGill's page range and the Tversky and Kahneman 1974 medians were not re-fetched.
