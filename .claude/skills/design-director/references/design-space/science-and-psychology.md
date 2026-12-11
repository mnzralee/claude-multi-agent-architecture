# Science and psychology register

Every study the design-space set relies on, with its full citation, what it found, how, its limits, and the design
rule it supports. Lens files cite studies by the key in square brackets, for example [TUCH-2012]. Standards,
platform documentation and practitioner guidance with no stated method live in `sources.md` only.

Research pass: 11 December 2026, eight lenses, each fact-checked against primary sources where they could be reached.
This file applies every correction the fact-checks made; where a claim failed its check it is either dropped or kept
with its status stated.

## How to read an entry

**Verification level**
- **V1**: a fact-checker read the primary text (full paper, PDF or official page) and the figures matched.
- **V2**: confirmed at abstract level, or through a reliable secondary source that quotes the primary.
- **V3**: not checked, or the check could not reach the source (403, cookie wall, search budget gone). Treat a V3
  claim as a lead, never as a mechanism on its own.

**Evidence type**: STUDY (empirical), META (meta-analysis or multi-site replication), REVIEW (synthesis), INDUSTRY
(vendor or practitioner measurement with a method but no peer review).

**Design rule**: the rule the study licenses, stated no stronger than the evidence. "Used in" names the option ids
in the lens files (L layout, T type, K color, G graphics, P presentation, I interaction, A archetypes, B brand, M
motion; see `combination-engine.md` for the id scheme).

**Spelling**: this set's prose uses American spelling. Published titles, journal names and direct quotations are kept
as published, so some use British spelling.

---

## A. Attention, scanning and scrolling

### [PERNICE-2017] F-shaped pattern of reading on the web
- **Citation**: Kara Pernice, "F-Shaped Pattern of Reading on the Web: Misunderstood, But Still Relevant (Even on
  Mobile)", Nielsen Norman Group, 12 November 2017, last reviewed August 2026.
- **Found**: the F-pattern (first lines, a shorter line, then down the left edge) is the default when there are no
  strong cues: text with little formatting, a reader who wants efficiency, and a reader not committed enough to read
  every word. First reported 2006, still seen on desktop and mobile in 2017. Mirrored for Arabic (right-to-left)
  readers. Also names marking (eyes fixed while the page scrolls) and bypassing (skipping repeated first words of
  list items). NN/g calls the F-pattern bad for readers and for business: a failure mode to design against.
- **Method**: eyetracking heatmaps and gaze plots; examples aggregate 47 and "more than 45" people.
- **Limits**: proprietary lab studies, full method in a paid report. "Marking is more common on mobile" not checked.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: give every section strong cues (informative headings, chips, numbers) so readers scan by headings
  instead of falling into the F.
- **Used in**: L12, T14, P17, A5, B5.

### [PERNICE-2019] Text scanning patterns
- **Citation**: Kara Pernice, "Text Scanning Patterns: Eyetracking Evidence", Nielsen Norman Group, 25 August 2019.
- **Found**: four patterns: F, spotted (fixating on standout words, links, digits), layer-cake (headings and
  subheadings first, then reading under the relevant one) and commitment (reading nearly everything when motivated).
  Formatting moves readers from F toward layer-cake or spotted.
- **Method**: heatmaps of n=47 and n=6 plus single-reader gaze plots drawn from larger NN/g studies.
- **Limits**: qualitative examples.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: write headings that carry the claim (layer-cake) and set the facts as digits (spotted).
- **Used in**: L6, L12, L13, A6, P17.

### [FESSENDEN-2018] Scrolling and attention
- **Citation**: Therese Fessenden, "Scrolling and Attention", Nielsen Norman Group, 15 April 2018.
- **Found**: 57% of viewing time above the fold (80% in 2010); 74% within the first two screenfuls (up to 2,160px);
  81% within three; the second screenful about 17%; more than 42% within the top 20% of a page (47% on search results
  pages); over 65% of above-fold time in the top half of the viewport.
- **Method**: 120 participants, more than 130,000 fixations, 1920x1080 screens, tasks on news, ecommerce, blog, FAQ,
  encyclopedia and search-results pages.
- **Limits**: the 2010 baseline used 1024x768 screens, so the 80% to 57% drop is partly a screen-size artifact, not a
  pure change in behavior; page length not controlled.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: people scroll, but attention decays fast. Put the claim, one proof point and the primary action
  in the first two screens; front-load every section.
- **Used in**: L7, L16, L19, P18, A1, A4, I1, B4.

### [FESSENDEN-2017] Horizontal attention leans left
- **Citation**: Therese Fessenden, "Horizontal Attention Leans Left", Nielsen Norman Group, 22 October 2017.
- **Found**: 80% of fixations on the left half of the screen (69% in 2010); 94% on search results pages; the leftmost
  10% (0 to 192px) got only 6%, partly because of empty gutters.
- **Method**: more than 120 participants, more than 130,000 fixations, 1920x1080.
- **Limits**: the measure is a share of fixations, not of time (NN/g's own summary says "time" loosely); left-to-right
  readers.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: for left-to-right readers place the heading in the left column of a split; mirror for
  right-to-left locales.
- **Used in**: L4, L10, L20.

### [CHARTBEAT-ND] Scroll behavior across the web
- **Citation**: Chartbeat, "Scroll behavior across the web", publication date not shown.
- **Found**: viewership peaks at just over 80% near 550px, while the very top is seen by just under 70%; the top of the
  page averages about 4 s in view, and time in view peaks around 1,200px at nearly three times that; 600 to 1,000px balances reach and dwell; 50% of readers
  reach about 1,500px on content pages but only about 1,000px on home pages and section fronts. Chartbeat puts the
  fold at about 700px.
- **Method**: random sample of 25 million sessions, skewed to media sites.
- **Limits**: industry analytics, no peer review, media-heavy: do not transfer directly to a product's marketing pages.
- **Level**: V1 (figures match the page). **Type**: INDUSTRY.
- **Design rule**: the zone just below the hero earns high dwell; a strong place for the key proof or product moment.
- **Used in**: L16, L19.

### [HAILE-2014] What you think you know about the web is wrong
- **Citation**: Tony Haile (Chartbeat), "What You Think You Know About the Web Is Wrong", Time.com, 9 March 2014.
- **Found**: 66% of attention on "a normal media page" is spent below the fold. The same article reports that only 24%
  of visitors to native-ad content scrolled at all, against 71% for normal content.
- **Method**: none given; vendor data.
- **Limits**: measures time spent, not scrolling; unreviewed.
- **Level**: V1 for the quote; V3 for the method. **Type**: INDUSTRY.
- **Design rule**: neither "nobody scrolls" nor "everybody scrolls": content that looks like advertising is not
  scrolled; real content is.
- **Used in**: L16, folklore register.

### [SCHADE-2015] The fold manifesto
- **Citation**: Amy Schade, "The Fold Manifesto: Why the Page Fold Still Matters", Nielsen Norman Group, 1 February
  2015.
- **Found**: in 57,453 fixations the 100px just above the fold were viewed 102% more than the 100px just below.
  Google viewability data: 73% just above the fold against 44% just below (reported as a 66% drop-off); NN/g takes
  84% as a midpoint estimate. "Users scroll when there is reason to."
- **Level**: V1. **Type**: STUDY plus synthesis.
- **Design rule**: give the reader a reason to scroll (an open question, a visible next section).
- **Used in**: A3, A5, P18.

### [FLAHERTY-2016] The illusion of completeness
- **Citation**: Kim Flaherty, "The Illusion of Completeness", Nielsen Norman Group, 17 January 2016. The term traces
  to Tognazzini, 1998.
- **Found**: false floors (a full-screen hero with no scroll cue, full-width horizontal lines, large gaps of
  whitespace, interruptions, horizontal carousels with weak cues) signal a false end of page. On Maple.com 6 of 8
  testers did not realize the page scrolled; they clicked "Get Started", went through modals, and only then learned
  the service was unavailable in their area.
- **Method**: qualitative usability testing, n=8.
- **Limits**: the tested hero autoplayed video. Inference (untested): a still full-screen hero with no scroll cue
  carries a similar risk; the fact-checker read autoplay as incidental, but the article did not test a still hero.
- **Level**: V1. **Type**: STUDY (qualitative).
- **Design rule**: never fill the full viewport without a peek of the next section; avoid full-width bands and gaps
  at points where the page could seem to end; keep crucial content out of horizontal containers.
- **Used in**: L7, L11, L16, A1, A2, A10, K3, P18.

### [FLAHERTY-2017] Zigzag image-text layouts
- **Citation**: Kim Flaherty, "Zigzag Image-Text Layouts Make Scanning Less Efficient", Nielsen Norman Group, 2017.
- **Found**: decorative images in alternating rows caused residual fixations and made pages less predictable to scan;
  informational images worked in either layout; zigzag acceptable for 2 to 3 rows.
- **Method**: eyetracking on 4 live sites against aligned mock-ups of each, about 30 to 35 participants per version.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: four or more parallel features align on one side; reserve alternation for short runs with
  informative images.
- **Used in**: L13, A7.

### [PERNICE-2018] Banner blindness revisited
- **Citation**: Kara Pernice, "Banner Blindness Revisited: Users Dodge Ads on Mobile and Desktop", Nielsen Norman Group,
  22 April 2018.
- **Found**: people skip anything that looks like an ad, whether or not it is one. Three trigger groups: placement
  (top banner, right rail), ad-like treatment (animation, colored boxes, small rectangles inside text, text set in
  images) and proximity to real ads. On one page the right rail got 1 of 132 fixations in the content area (excluding
  the hero; 148 fixations in total on the page). On mobile, large standout graphics are sometimes skipped as ads.
- **Method**: eyetracking; some tasks had 26 participants.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: never put must-see content in ad positions or ad treatments; animation is an ad cue.
- **Used in**: L6, L11, L16, L19, A4.

### [NIELSEN-2013] Auto-forwarding carousels
- **Citation**: Jakob Nielsen, "Auto-Forwarding Carousels and Accordions Annoy Users and Reduce Visibility", Nielsen
  Norman Group, 19 January 2013.
- **Found**: a Siemens UK offer ("GBP 100 off selected Siemens appliances") was the largest element on the page but sat
  in a 5-second rotation and was visible only 20% of the time; the test participant missed it. Movement reads as an
  ad.
- **Method**: usability testing; the key observation is one participant.
- **Limits**: dated; the claims about motor-impaired and low-literacy readers were not separately checked.
- **Level**: V1 for the figures. **Type**: STUDY (qualitative).
- **Design rule**: panels change only when the reader asks.
- **Used in**: L9, L19, A4, A10, A12, A20, M6.

### [PAUL-2023] Scrolljacking 101
- **Citation**: Sara Paul, "Scrolljacking 101", Nielsen Norman Group, 6 August 2023.
- **Found**: long scrolljacked sequences read as bugs; readers with a task were more annoyed than explorers; changing
  direction while asking people to read text was the worst case; mobile was worse. Guidance: use it only for
  progressive disclosure, mix it with normal scrolling, keep important text out of it, never change direction, avoid
  or redesign it on mobile, place it below the fold, tune the scroll rate through testing. Conclusion: it "leads to
  more user pain than benefits".
- **Method**: usability testing; N not reported.
- **Level**: V1. **Type**: STUDY (qualitative).
- **Design rule**: a pinned story is allowed only under the conditions in `section-archetypes.md` A8; never alter
  scroll speed or direction.
- **Used in**: L17, A8, M4, I4.

### [NIELSEN-2010] Photos as web content
- **Citation**: Jakob Nielsen, "Photos as Web Content", Nielsen Norman Group, 31 October 2010, last reviewed 13 August
  2026.
- **Found**: a stock photo added to "jazz up" a Yale School of Management page was ignored; on Amazon category pages
  photos got 18% of viewing time and text 82% (0.9 fixations per thumbnail against 4.4 per description); product
  photos that tell similar items apart were studied closely; photos of real staff were looked at.
- **Method**: eyetracking gaze plots of individual readers; no total sample stated.
- **Limits**: the FreshBooks staff-page figures (portraits got about 10% more viewing time than bios that took 316%
  more space) come from one test participant: an anecdote, not an effect size.
- **Level**: V1. **Type**: STUDY (practitioner).
- **Design rule**: decorative filler and generic stock are wasted pixels; real people and informative product images
  earn attention.
- **Used in**: L8, L11, G1, G2, G5, G13, B7.

---

## B. First impressions, aesthetics and trust

### [LINDGAARD-2006] Fifty milliseconds to make a first impression
- **Citation**: Gitte Lindgaard, Gary Fernandes, Cathy Dudek, J. Brown, "Attention web designers: You have 50
  milliseconds to make a good first impression!", Behaviour and Information Technology 25(2), 115 to 126, 2006. DOI
  10.1080/01449290500330448.
- **Found** (as reported in full by [TUCH-2012]): Study 1 test-retest at 500 ms, r = .97; Study 2, 500 ms against
  unlimited viewing, r = .98; Study 3, 50 ms against 500 ms, r = .97. Visual-appeal ratings formed within 50 ms agree
  with ratings at 500 ms.
- **Limits**: the correlations are on mean ratings per site, with stimuli pre-selected as clearly appealing or
  clearly jarring, which inflates agreement; static screenshots; it measured appeal only, not trust, comprehension or
  whether people stay. The longest direct comparison with 50 ms is 500 ms. The publisher page returned 403 to every
  checker, so the primary was not opened.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: the first glance judges overall appeal; low complexity in the first viewport protects it. Never
  turn this into "visitors leave in 50 ms".
- **Used in**: L7, A1, B1, B16.

### [LINDGAARD-2011] Appeal, trustworthiness and perceived usability
- **Citation**: Gitte Lindgaard, Cathy Dudek, Devjani Sen, Livia Sumegi, Patrick Noonan, "An exploration of relations
  between visual appeal, trustworthiness and perceived usability of homepages", ACM TOCHI 18(1), 2011. DOI
  10.1145/1959022.1959023.
- **Found**: at 50 ms, judgments of appeal, trust and usability were all largely driven by visual appeal; the more
  demanding judgments drew on somewhat different attributes.
- **Limits**: the attribute list (high balance, high contrast, moderate graphics-to-text ratio) comes from a secondary
  summary; ACM returned 403.
- **Level**: V2 (abstract), V3 for the attributes. **Type**: STUDY.
- **Design rule**: appeal colors early trust; it does not replace verifiable proof.
- **Used in**: B4.

### [TUCH-2012] Visual complexity and prototypicality in first impressions
- **Citation**: Alexandre N. Tuch, Eva E. Presslaber, Markus Stöcklin, Klaus Opwis, Javier A. Bargas-Avila, "The role
  of visual complexity and prototypicality regarding first impression of websites: Working toward understanding
  aesthetic judgments", International Journal of Human-Computer Studies 70(11), 794 to 811, 2012. DOI
  10.1016/j.ijhcs.2012.06.003.
- **Found**: sites low in visual complexity (VC) and high in prototypicality (PT) were rated most appealing. Low-PT
  sites were judged unattractive at both high and low complexity. At 17 ms the VC effect is larger than the PT effect
  (partial eta squared .38 against .19); from 33 ms the two are about equal (VC .65 and .57, PT .66 and .66 at 33 and
  50 ms).
- **Method**: Study 1, n=59 (45 female), 119 screenshots of unfamiliar company homepages at 50, 500 or 1000 ms,
  between subjects. Study 2, n=82 (57 female) at 17, 33 and 50 ms.
- **Limits**: passive viewing, young Swiss students, company homepages only, so "prototypical" means "looks like a
  typical company website"; applying it to another product category is an extrapolation. The line "if complexity is high,
  familiarity does not rescue the rating" comes from the author blog and is V3. The paper does not say anything about
  where hero media should sit.
- **Level**: V1 (full preprint). **Type**: STUDY.
- **Design rule**: keep the page skeleton recognizable for its category and complexity low; spend novelty in one
  place, on owned assets and content, not on structure.
- **Used in**: L1, L2, L5, L7, L8, L10, L20, A1, A6, B1, B8, B13, G12.

### [REINECKE-2013] Predicting first impressions from complexity and colorfulness
- **Citation**: Katharina Reinecke, Tom Yeh, Luke Miratrix, Rahmatri Mardiko, Yuechen Zhao, Jenny Liu, Krzysztof Z.
  Gajos, "Predicting users' first impressions of website aesthetics with a quantification of perceived visual
  complexity and colorfulness", CHI 2013, 2049 to 2058.
- **Found**: computed models of perceived complexity and colorfulness, in combination with demographic variables
  such as education and age, explain about half the variance in appeal ratings after a 500 ms view; complexity
  accounts for significantly more than colorfulness ("plays a role, but is not nearly as important as"). Age,
  gender and education change the effects.
- **Method**: 450 websites rated by 548 volunteers across three online experiments.
- **Limits**: the two perceptual measures alone do not explain half; effects are not universal.
- **Level**: V1 (full paper). **Type**: STUDY.
- **Design rule**: complexity is the bigger lever than color; recoloring a busy layout does not fix it.
- **Used in**: L1, L6, L15, A6.

### [REINECKE-2014] Visual preferences around the world
- **Citation**: Katharina Reinecke, Krzysztof Z. Gajos, "Quantifying Visual Preferences Around the World", CHI 2014,
  11 to 20.
- **Found**: peak appeal for colorfulness and complexity differs by group. Women liked more colorful sites than men;
  higher education lowered the preference for colorfulness and complexity; Finland and Russia are among the
  countries most negatively affected by high complexity; Macedonians liked the most colorful sites. Peak complexity
  rose with age, contradicting [REINECKE-2013]; the authors speculate a generational effect.
- **Method**: 39,975 LabintheWild volunteers from 179 countries, aged 12 to 91 (54% female), about 2.4 million ratings
  of 430 sites at 500 ms, June 2012 to August 2013; analyses on a filtered subset.
- **Limits**: self-selected unpaid volunteers; interactions between demographics not reported.
- **Level**: V1 (full text). **Type**: STUDY.
- **Design rule**: for a cross-border audience, moderate colorfulness and low complexity is the safer default
  (inference; test per market).
- **Used in**: `graphics.md` cross-lens notes, B8, B15.

### [MOSHAGEN-2010] Facets of visual aesthetics (VisAWI)
- **Citation**: Morten Moshagen, Meinald T. Thielsch, "Facets of visual aesthetics", International Journal of
  Human-Computer Studies 68(10), 689 to 709, 2010. DOI 10.1016/j.ijhcs.2010.05.006.
- **Found**: four related facets of perceived website aesthetics: simplicity, diversity, colorfulness (named
  "Colors" in the abstract) and craftsmanship (skilful, coherent integration of design dimensions). Validated across
  seven studies; the 18-item VisAWI measures them.
- **Level**: V1 (abstract from full PDF). **Type**: STUDY (psychometric).
- **Design rule**: a ready rubric for comparing candidates; layout mainly drives simplicity, execution drives
  craftsmanship.
- **Used in**: L1, L2, B10, B16.

### [MOSHAGEN-2013] VisAWI-S
- **Citation**: Morten Moshagen, Meinald T. Thielsch, "A short version of the visual aesthetics of websites inventory",
  Behaviour and Information Technology 32(12), 1305 to 1311, 2013.
- **Found**: a 4-item short form of VisAWI.
- **Level**: V2 (citation confirmed by the layout fact-check). **Type**: STUDY.
- **Design rule**: cite this paper, not the 2010 one, when scoring candidates with the short form.
- **Used in**: B16, combination-engine scoring.

### [TRACTINSKY-2000] What is beautiful is usable
- **Citation**: Noam Tractinsky, A. S. Katz, D. Ikar, "What is beautiful is usable", Interacting with Computers 13(2),
  127 to 145, 2000. DOI 10.1016/S0953-5438(00)00031-X.
- **Found**: for a simulated ATM, perceived aesthetics and perceived usability correlated before and after use;
  aesthetics affected post-use usability ratings, actual usability did not.
- **Limits**: Israeli students, one device. Counter-evidence named by the brand fact-check and not read this pass:
  Tuch, Roth, Hornbaek, Opwis, Bargas-Avila 2012 ("Is beautiful really usable?", Computers in Human Behavior) found
  usability also drives post-use aesthetics. The direction is not settled.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: craft raises perceived ease; it does not excuse real usability problems.
- **Used in**: B1, B10.

### [KUROSU-1995] The original aesthetic-usability study
- **Citation**: Masaaki Kurosu, Kaori Kashimura, Hitachi Design Center, CHI 1995; as described in Kate Moran, "The
  Aesthetic-Usability Effect", Nielsen Norman Group, 3 February 2024, last reviewed 1 September 2026.
- **Found**: 252 participants rated 26 ATM layout variants; aesthetic ratings correlated more with perceived than with
  actual ease of use. NN/g adds: beauty buys forgiveness for minor problems, not major ones, and can mask problems in
  testing.
- **Level**: V2 (via NN/g). **Type**: STUDY.
- **Design rule**: test with ugly prototypes too; do not read praise of a polished render as proof of usability.
- **Used in**: B1, B16.

### [HEKKERT-2003] Most advanced, yet acceptable (MAYA)
- **Citation**: Paul Hekkert, Dirk Snelders, Piet C. W. van Wieringen, "'Most advanced, yet acceptable': Typicality and
  novelty as joint predictors of aesthetic preference in industrial design", British Journal of Psychology 94, 111 to
  124, 2003.
- **Found**: typicality and novelty jointly predict aesthetic preference but suppress each other: people prefer
  novelty as long as it does not destroy typicality. On average the two weigh about equally, but by product: novelty
  was stronger for sanders and telephones, typicality for kettles; in Study 3 (14 telephones, 56% of variance
  explained) typicality was the better predictor. In the car study (Study 2, n=22 design students, 20 cars) novelty
  was the stronger predictor in both expert and non-expert groups, but for experts typicality did not correlate
  significantly with preference.
- **Limits**: Dutch students, products not websites; an apparel replication found typicality dominant (not read).
  The car sub-study is tiny and its summary internally inconsistent.
- **Level**: V2 (abstract and a secondary summary). **Type**: STUDY.
- **Design rule**: novelty is welcome up to the point it breaks recognizability.
- **Used in**: B1, B9.

### [LANDWEHR-2011] Gut liking for the ordinary
- **Citation**: Jan R. Landwehr, Aparna A. Labroo, Andreas Herrmann, "Gut Liking for the Ordinary: Incorporating
  Design Fluency Improves Automobile Sales Forecasts", Marketing Science 30(3), 416 to 429, 2011. DOI
  10.1287/mksc.1110.0633.
- **Found**: car fronts that were prototypical (close to a morph of 28 models) yet complex (compressed file size) sold
  better; adding these fluency measures improved sales forecasts by up to 19%, for economy and premium cars.
- **Limits**: one category; sales, not screens.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: familiar structure plus rich, rewarding detail in one place.
- **Used in**: B1, B9, `graphics.md` cross-lens notes.

### [REBER-2004] Processing fluency and aesthetic pleasure
- **Citation**: Rolf Reber, Norbert Schwarz, Piotr Winkielman, "Processing Fluency and Aesthetic Pleasure: Is Beauty in
  the Perceiver's Processing Experience?", Personality and Social Psychology Review 8(4), 364 to 382, 2004.
- **Found**: figural goodness, figure-ground contrast, symmetry, repetition, prototypicality and priming all raise
  aesthetic judgments through one mechanism: easier processing feels positive. The body text separates beauty from
  artistic merit.
- **Limits**: theory and review; the later "interest" route (Graf and Landwehr 2015) was not checked.
- **Level**: V1 (abstract from full PDF). **Type**: REVIEW.
- **Design rule**: repetition and contrast are not dull; they are how a brand becomes fluent.
- **Used in**: B1, B3, B11.

### [FOGG-2002] Stanford web credibility research
- **Citation**: B. J. Fogg et al., Stanford Persuasive Technology Lab with Consumer WebWatch, "How Do People Evaluate a
  Web Site's Credibility?", 2002; and "How do users evaluate the credibility of Web sites? A study with over 2,500
  participants", DUX 2003.
- **Found**: when people commented on credibility, the site's overall design or look was mentioned most often.
- **Limits**: the widely quoted 46.1% and the 2,684 sample were not found in any source a checker could open; the
  2002 Stanford-Makovsky report one checker opened is a different survey (about 1,400 participants). It measures what
  people say, not what drives behavior.
- **Also**: the Stanford Web Credibility guidelines (10 guidelines, confirmed verbatim) say people "quickly evaluate a
  site by visual design alone" and advise making accuracy easy to verify, showing the real organization and people,
  and avoiding errors.
- **Level**: V3 for every figure; V2 for the direction; V1 for the guidelines text. **Type**: STUDY.
- **Design rule**: look matters to stated credibility; quote no percentage.
- **Used in**: P12, B4.

### [MARKOWSKY-1992] and [GREEN-1995] The golden ratio
- **Citations**: George Markowsky, "Misconceptions about the Golden Ratio", College Mathematics Journal 23(1), 2 to 19,
  1992. Christopher D. Green, "All that glitters: a review of psychological research on the aesthetics of the golden
  section", Perception 24(8), 937 to 968, 1995.
- **Found**: Markowsky shows widely repeated claims of phi in art, architecture and aesthetics are false or misleading.
  Green concludes the golden section "does seem to produce real psychological effects" in simple rectangles, but the
  findings are sensitive to careless methodology. Other experiments (secondary): McManus 1980 modest evidence;
  Boselie 1992 no difference between 1.5 and 1.618; Davis and Jahnke 1991 a preference for 1:1; large individual
  differences.
- **Level**: V2 (citations and Green's abstract). **Type**: REVIEW.
- **Design rule**: phi is one taste ratio among many; never cite it as a reason a layout works or converts.
- **Used in**: L4, T1, folklore register.

### [ROMANIUK-2018] Building distinctive brand assets
- **Citation**: Jenni Romaniuk, Building Distinctive Brand Assets, Ehrenberg-Bass Institute, Oxford University Press,
  2018; read through secondary summaries (Umbrex framework page; ANA summary, 2025).
- **Found**: a distinctive asset (color, shape, logo, character, font, sound) is measured by fame (how many people
  link it to the brand) and uniqueness (how few link it to competitors); assets are sorted into use or lose, build up,
  and retire. Color is hard to own because competitors in a category share colors. An asset need not carry meaning to
  be distinctive (headline only; the Marketing Week piece was blocked).
- **Limits**: secondary sources only; the "at least 50% fame and 50% uniqueness" thresholds come from one summary and
  are not used.
- **Level**: V3 (framework confidence high, figures low). **Type**: REVIEW (framework on empirical brand research).
- **Design rule**: build a small asset kit and repeat it for years; do not rely on a hue alone for ownership.
- **Used in**: B2, B3, B11.

### [BYLINSKII-2017] Learning visual importance
- **Citation**: Zoya Bylinskii et al., "Learning Visual Importance for Graphic Designs and Data Visualizations", UIST
  2017. DOI 10.1145/3126594.3126653.
- **Found**: neural networks trained on crowdsourced importance annotations of about 1,000 designs predict which
  elements read as important.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: a machine importance map is a usable stand-in for the squint test when critiquing.
- **Used in**: L-hierarchy note, B16.

---

## C. Perception and grouping

### [PALMER-1992] Common region
- **Citation**: Stephen E. Palmer, "Common region: A new principle of perceptual grouping", Cognitive Psychology 24(3),
  436 to 447, 1992. DOI 10.1016/0010-0285(92)90014-S.
- **Found**: elements inside a shared bounded region group together; not reducible to proximity or closure; depends on
  perceived depth.
- **Limits**: abstract only (PubMed cookie wall blocked the check).
- **Level**: V3 this pass (canonical citation). **Type**: STUDY.
- **Design rule**: a card is a grouping claim; use one only when items are separate objects.
- **Used in**: L6, L14, L5.

### [WAGEMANS-2012] A century of Gestalt psychology
- **Citation**: Johan Wagemans, James H. Elder, Michael Kubovy, Stephen E. Palmer, Mary A. Peterson, Manish Singh,
  Rüdiger von der Heydt, "A century of Gestalt psychology in visual perception: I. Perceptual grouping and
  figure-ground organization", Psychological Bulletin 138(6), 1172 to 1217, 2012. DOI 10.1037/a0029333.
- **Found**: reviews classic principles (proximity, similarity, good continuation, closure), newer ones (common
  region, synchrony), how they combine or compete, figure-ground and border ownership.
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: grouping cues compete; decide which one carries each group and do not stack all of them.
- **Used in**: L1, L5.

### [TREISMAN-1980] Feature integration and color pop-out
- **Citation**: Anne M. Treisman, Garry Gelade, "A feature-integration theory of attention", Cognitive Psychology 12,
  97 to 136, 1980.
- **Found**: a single unique color among neutrals is found pre-attentively, whatever the number of distractors;
  combinations of features need focused attention. Treisman later called the theory too simple and Wolfe's Guided
  Search succeeded it, but color pop-out is robust.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: one accent color against neutrals is found pre-attentively; adding more accents dilutes the
  isolation effect [HUNT-1995].
- **Used in**: K4, K7, K12, P5.

### [HUNT-1995] The isolation (von Restorff) effect
- **Citation**: R. Reed Hunt, "The subtlety of distinctiveness: what von Restorff really did", Psychonomic Bulletin and
  Review 2(1), 105 to 112, 1995.
- **Found**: an item that differs from the rest of a list is remembered better; von Restorff showed perceptual
  salience is not strictly necessary for the effect.
- **Limits**: isolation stops working once several items are made distinctive.
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: ration emphasis; one highlighted item per group.
- **Used in**: K3, K4, K14, K16.

---

## D. Memory, load and learning

### [MILLER-1956] The magical number seven
- **Citation**: George A. Miller, "The Magical Number Seven, Plus or Minus Two: Some Limits on Our Capacity for
  Processing Information", Psychological Review 63(2), 81 to 97, 1956.
- **Found**: "seven" covered two separate limits (one-dimensional absolute judgment and immediate memory span) that
  share the number, possibly "only a pernicious, Pythagorean coincidence". Chunking recodes input into fewer, richer
  units. The paper contains no rule about menus or navigation.
- **Level**: V1 (fetched by the presentation lens). **Type**: REVIEW.
- **Design rule**: none for menu length; the real lesson is chunking.
- **Used in**: P2, folklore register.

### [COWAN-2001] The magical number four
- **Citation**: Nelson Cowan, "The magical number 4 in short-term memory: A reconsideration of mental storage
  capacity", Behavioral and Brain Sciences 24(1), 87 to 114, 2001.
- **Found**: working-memory capacity is about 4 chunks (3 to 5 in adults) once rehearsal and chunking are controlled;
  whether a fixed limit exists is still debated.
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: when readers must hold things in mind across a page (comparing tiers, remembering steps), design
  for 3 to 4 meaningful chunks or put the memory on screen (sticky headers, side-by-side tables). Visible menus are
  recognition, not recall, so this does not cap menu length (reasoned, not tested on menus).
- **Used in**: L15, P2, P8, folklore register.

### [LARSON-1998] Memory, structure and scent
- **Citation**: Kevin Larson, Mary Czerwinski, "Web page design: implications of memory, structure and scent for
  information retrieval", CHI 1998. DOI 10.1145/274644.274649.
- **Found**: deeper hierarchies hurt search; a medium breadth and depth structure beat the broadest one; clear labels
  ("scent") mattered.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: grouping and labels matter more than item count.
- **Used in**: A18, P2.

### [SWELLER-1988] Cognitive load during problem solving
- **Citation**: John Sweller, "Cognitive load during problem solving: Effects on learning", Cognitive Science 12(2),
  257 to 285, 1988. DOI 10.1207/s15516709cog1202_4.
- **Found**: means-ends problem solving loads novices heavily and crowds out schema acquisition; extraneous load should
  be removed.
- **Limits**: secondary summaries only; instruction, not marketing (analogy).
- **Level**: V2. **Type**: STUDY.
- **Design rule**: remove what does not serve the reader's one purpose.
- **Used in**: P1.

### [KALYUGA-2003] The expertise reversal effect
- **Citation**: Slava Kalyuga, Paul Ayres, Paul Chandler, John Sweller, "The expertise reversal effect", Educational
  Psychologist 38(1), 23 to 31, 2003.
- **Found**: guidance that helps novices (worked examples, integrated explanations) can stop helping or hurt experts,
  for whom it becomes extraneous load.
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: layer content so experts can skip the scaffolding.
- **Used in**: P1, P15, I8.

### [MAYER-2023] Research-based principles for multimedia
- **Citation**: Richard E. Mayer, "Research-Based Principles for Designing Multimedia Instruction", in Overson et al.
  (eds), APA Division 2, 2023.
- **Found** (verbatim figures):
  - Coherence: 18 of 19 tests, median d = 0.86; seductive details and decorative video clips lowered transfer;
    strongest for low working memory, system-paced lessons and highly interesting extraneous material.
  - Signaling: 26 of 28 tests, d = 0.70 (verbal 15 of 16, d = 0.69; visual 11 of 12, d = 0.71); strongest for
    low-knowledge learners, complex material and sparing use.
  - Segmenting: 7 of 7, d = 0.67. Spatial contiguity: 9 of 9, d = 0.82. Temporal contiguity: 8 of 8, d = 1.31
    (strongest for system-paced lessons). Multimedia: d = 1.35 over 13 comparisons.
  - Redundancy: 8 of 12 tests, d = 0.10, favoring no on-screen text; vanishes or reverses when learner-paced or the
    text is short.
- **Limits**: mostly students on transfer tests, not conversion or trust; an older edition reports different counts.
  "Scroll reveals should be reader-paced" is an inference from segmenting, not a web test.
- **Level**: V1. **Type**: META (author's own summary).
- **Design rule**: cut decoration that is not the message; signal the essential sparingly; put words next to the
  graphic they describe; let the reader pace segments. Redundancy is too weak to ground a web rule.
- **Used in**: P1, P7, P15, G7, G8, M3.

### [HARP-1998] Seductive details
- **Citation**: Shannon F. Harp, Richard E. Mayer, "How seductive details do their damage", Journal of Educational
  Psychology, 1998; as described in later work (PMC10176302, PMC8442593).
- **Found**: across six experiments, interesting but irrelevant details hurt recall and problem solving; proposed
  mechanisms: distraction, disrupted links between ideas, activation of the wrong prior knowledge. Early placement
  hurts more; low working memory is most vulnerable. Later meta-analyses report inconsistent effects and some
  motivational benefit (Rey 2012; Sundararajan and Adesope 2020, named by the checker, not read).
- **Level**: V2 (secondary). **Type**: STUDY.
- **Design rule**: an illustration or anecdote that is not the message is a cost, worst at the top.
- **Used in**: G7, G10, G15.

---

## E. Typography and reading

### [DYSON-2004] How physical text layout affects reading from screen
- **Citation**: Mary C. Dyson, "How physical text layout affects reading from screen", Behaviour and Information
  Technology 23(6), 377 to 393, 2004. Author copy read in full.
- **Found** (studies it reports, all V1 against the author copy):
  - Dyson and Kipping 1998a: 48 participants, mostly 25 to 34; passages of about 800 words; 10pt Arial; fixed 12pt
    interlinear spacing; six line lengths from 25 to 100 characters per line (cpl). Only 100 against 25 cpl was
    significant (100 faster). Less scrolling explained part but not all of the gain; a gray-background follow-up
    again found 100 faster than 25, but there the difference could be put down to scrolling.
  - Dyson and Haselgrove 2001 (International Journal of Human-Computer Studies 54(4), 585 to 612): a medium line
    (about 55 cpl) gave better comprehension than a long line (100 cpl), measured with a demanding multiple-choice
    test, with no speed-accuracy trade-off.
  - Preference does not match performance: 55 cpl was rated easiest but was not fastest (Dyson and Kipping);
    Youngman and Scharff 1998 found the longest line disliked despite good performance.
  - Bernard, Fernandez and Hull 2002/2003: 45, 76 and 132 cpl, 20 adults (mean age 29), children 9 to 12, about
    1,000-word Encarta passages, 12pt Arial, centered text, unreported line spacing: no difference in reading time or
    efficiency. Preference: Dyson reports participants judged the longest line best for scrolling; secondary sources
    say adults preferred the medium (76 cpl) line.
  - Line spacing evidence is old and thin (Kolers 1981, Kruk and Muter 1984); "do not seem to have been recent
    empirical studies".
- **Limits**: CRT-era screens, small type, scrolling confound.
- **Level**: V1. **Type**: REVIEW of studies.
- **Design rule**: control characters per line, not physical width. Speed favors long lines, comprehension favors
  medium ones; for reading that must be understood cap the measure near 60 to 75 cpl. "55 is optimal" overstates it.
- **Used in**: T4, L3, L20.

### [LEGGE-2011] Does print size matter for reading?
- **Citation**: Gordon E. Legge, Charles A. Bigelow, "Does print size matter for reading? A review of findings from
  vision science and typography", Journal of Vision 11(5):8, 2011.
- **Found**: fluent reading spans about a tenfold range of angular x-height, roughly 0.2 to 2 degrees (1.4mm, 4pt, to
  14mm, 40pt, at 40cm); x-height, not nominal point size, is the measure that matters.
- **Level**: V1. **Type**: REVIEW.
- **Design rule**: compare faces at equal x-height; display sizes up to hero scale stay readable.
- **Used in**: T3, T15.

### [WALLACE-2022] Different fonts for different readers
- **Citation**: Shaun Wallace, Zoya Bylinskii, Jonathan Dobres, Bernard Kerr, Sam Berlow, Rick Treitman, Nirmal
  Kumawat, Kathleen Arpin, Dave B. Miller, Jeff Huang, Ben D. Sawyer, "Towards Individuated Reading Experiences:
  Different Fonts Increase Reading Speed for Different Individuals", ACM TOCHI 29(4), article 38, 2022. DOI
  10.1145/3502222.
- **Found**: no single best font. All 16 fonts appeared only in a preference tournament; the speed test used five
  fonts per participant (the winner plus four others). Fastest against slowest of those five: 314 against 232 words
  per minute (about 35%), with no comprehension loss; preference did not predict speed. Readers aged 35 and over
  (N=118) showed consistent font effects; EB Garamond was fastest on average (312 wpm) but individuals were faster in
  it only 48% of the time.
- **Method**: 352 crowdsourced adults aged 18 to 71, size matched by perception; about 30% filtered out before
  analysis.
- **Limits**: max-minus-min of five noisy measurements inflates the 35%; the authors call their effect-size check
  rough; remote, viewing distance uncontrolled.
- **Level**: V1 (method and results sections). **Type**: STUDY.
- **Design rule**: never claim a face is "most readable"; never quote 35% as a gain from choosing a font.
- **Used in**: T8, T15.

### [ARDITI-2005] Serifs and font legibility
- **Citation**: Aries Arditi, Jianna Cho, "Serifs and font legibility", Vision Research 45(23), 2926 to 2933, 2005.
  Author manuscript PMC4612630.
- **Found**: fonts differing only in serifs did not differ in legibility; a small advantage for short serifs was put
  down to the extra letter spacing serifs bring.
- **Limits**: very small sample (4 normal-vision participants confirmed; 2 low-vision participants V3).
- **Level**: V2. **Type**: STUDY.
- **Design rule**: choose serif or sans for voice, not for legibility.
- **Used in**: T8.

### [SHAIKH-2006] Perception of fonts
- **Citation**: A. Dawn Shaikh, Barbara S. Chaparro, Doug Fox, "Perception of Fonts: Perceived Personality Traits and
  Uses", Usability News 8(1), February 2006.
- **Found**: 561 participants rated 20 fonts on 15 adjective pairs; factor analysis gave five groups: serif, sans,
  modern, monospace, script/funny.
- **Limits**: a "related ClearType study" said to find serif traditional, sans casual and mono plain and dull could
  not be traced and is dropped.
- **Level**: V2 (via [HAZLETT-2013]'s review). **Type**: STUDY (survey).
- **Design rule**: type families carry personality clusters; choose the cluster for the voice.
- **Used in**: T7, T8, T11.

### [BRUMBERGER-2003] The rhetoric of typography
- **Citation**: Eva R. Brumberger, "The Rhetoric of Typography: The Awareness and Impact of Typeface Appropriateness",
  Technical Communication 50(2), 224 to 231, 2003.
- **Found**: readers attribute personality to typefaces and to texts; the study tested whether a clash changes
  perception of the text.
- **Limits**: abstract only; effect size unknown.
- **Level**: V3. **Type**: STUDY.
- **Design rule**: lead only; do not cite alone.
- **Used in**: T7.

### [HAZLETT-2013] Typeface congruent with content
- **Citation**: Richard L. Hazlett, Kevin Larson, A. Dawn Shaikh, Barbara S. Chaparro, "Two studies on how a typeface
  congruent with content can enhance onscreen communication", Information Design Journal 20(3), 207 to 219, 2013.
  DOI 10.1075/idj.20.3.02haz.
- **Found**: Study 1 (25 participants, mostly medical professionals and students): personality words were classified
  faster in a congruent typeface. Study 2: on brief views readers took a page's emotional tone from its typeface. It
  reports Shaikh 2007 (secondary): a well-fitting typeface made an e-commerce company seem more professional, its
  content more believable, and raised intent to use the site.
- **Level**: V1 (full text). **Type**: STUDY.
- **Design rule**: type tone registers almost instantly; match it to the claim.
- **Used in**: T3, T7, T13, T16.

### [DOYLE-2004] Font appropriateness and brand choice
- **Citation**: John R. Doyle, Paul A. Bottomley, "Font appropriateness and brand choice", Journal of Business Research
  57(8), 873 to 880, 2004. DOI 10.1016/S0148-2963(02)00487-3 (abstract held in Cardiff University's ORCA repository).
- **Found**: across 10 product categories brands in an appropriate font were chosen about twice as often; in a small
  field test, chocolates in the appropriately set box were chosen 75% of the time. Follow-up "Dressed for the
  occasion" (Journal of Consumer Psychology 16(2), 2006) links fit to matching potency and activity connotations.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: a fitting face is a measurable choice factor, not decoration.
- **Used in**: T7, T16.

### [HENDERSON-2004] Impression management using typeface design
- **Citation**: Pamela W. Henderson, Joan L. Giese, Joseph A. Cote, "Impression Management Using Typeface Design",
  Journal of Marketing 68(4), 60 to 72, 2004. DOI 10.1509/jmkg.68.4.60.42736.
- **Found**: six design dimensions of typeface impression: elaborate, harmony, natural, flourish, weight, compressed.
- **Limits**: which dimension drives which impression was not read.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: a vocabulary for describing a face's character in a spec.
- **Used in**: T7, T16.

### [SONG-2008] If it's hard to read, it's hard to do
- **Citation**: Hyunjin Song, Norbert Schwarz, "If it's hard to read, it's hard to do", Psychological Science 19(10),
  986 to 988, 2008. DOI 10.1111/j.1467-9280.2008.02189.x.
- **Found**: instructions in a hard-to-read font (Brush against Arial) made an exercise routine seem harder and longer
  and lowered willingness to do it; recall did not differ; a recipe study replicated the pattern.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: set instructions and steps in plain, fluent type.
- **Used in**: T13, I-onboarding.

### [MEYER-2015] Disfluent fonts do not help
- **Citation**: Andrew Meyer, Shane Frederick, Terence C. Burnham, Juan D. Guevara Pinto, Ty W. Boyer, Linden J. Ball,
  Gordon Pennycook, Rakefet Ackerman, Valerie A. Thompson, Jonathon P. Schuldt, "Disfluent fonts don't help people
  solve math problems", Journal of Experimental Psychology: General 144(2), e16 to e30, 2015. DOI 10.1037/xge0000049.
- **Found**: pooling the original with 16 replications showed no effect on solution rates; disfluent fonts slightly
  increased response times.
- **Level**: V2. **Type**: META.
- **Design rule**: never make type harder to read on purpose.
- **Used in**: folklore register, T13.

### [LARSON-PICARD-2005] The aesthetics of reading
- **Citations**: Kevin Larson, Rosalind Picard, "The aesthetics of reading", MIT Media Lab, 2005; Kevin Larson, Richard
  Hazlett, Barbara Chaparro, Rosalind Picard, "Measuring the Aesthetics of Reading", 2007.
- **Found**: good typography may lift mood (in one study 4 participants given the well-set version solved the candle
  problem, none given the badly set one; a second study was inconclusive); many beautifying changes show little or no
  difference on traditional performance tasks.
- **Level**: V3. **Type**: STUDY.
- **Design rule**: lead only.
- **Used in**: T-notes.

### [RAYNER-2016] So much to read, so little time
- **Citation**: Keith Rayner, Elizabeth R. Schotter, Michael E. J. Masson, Mary C. Potter, Rebecca Treiman, "So Much to
  Read, So Little Time: How Do We Read, and Can Speed Reading Help?", Psychological Science in the Public Interest
  17(1), 4 to 34, 2016.
- **Found**: speed-reading claims are not supported; removing the ability to re-read hurts comprehension. Typical
  silent reading about 200 to 400 words per minute, and eye movements no more than about 10% of reading time
  (approximate, from APS press coverage).
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: never pace body copy word by word; kinetic type is for display only, final state readable at once.
- **Used in**: T13, T17, M2.

### [RELLO-2013A] Good fonts for dyslexia
- **Citation**: Luz Rello, Ricardo Baeza-Yates, "Good Fonts for Dyslexia", ASSETS 2013. DOI 10.1145/2513383.2513447.
- **Found**: 48 readers with dyslexia, 12 fonts, eye tracking: sans serif, monospaced and roman beat serif,
  proportional and italic; italics consistently harder; OpenDyslexic no better than standard fonts; participants
  preferred Verdana and Helvetica over OpenDyslexic.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: no long italic passages; emphasize with weight.
- **Used in**: T8, T15.

### [RELLO-2013B] Size matters, spacing not
- **Citation**: "Size matters (spacing not): 18 points for a dyslexic-friendly Wikipedia", Rello and colleagues, W4A
  2013. Co-authors and URL V3.
- **Found**: font size affected readability for readers with dyslexia; line spacing did not; recommends 18pt web text.
- **Level**: V3 (title via search snippet). **Type**: STUDY.
- **Design rule**: lead; supports generous body size.
- **Used in**: T15.

### [RELLO-2017] More readable text for dyslexia
- **Citation**: Luz Rello, Ricardo Baeza-Yates, "How to present more readable text for people with dyslexia", Universal
  Access in the Information Society, 2017. DOI 10.1007/s10209-015-0438-8.
- **Found**: larger text and wider character spacing made readers faster, with and without dyslexia; 92 participants,
  half with dyslexia.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: size and spacing help everyone; no special font needed.
- **Used in**: T15.

### [ZORZI-2012] Extra-large letter spacing
- **Citation**: Marco Zorzi et al., "Extra-large letter spacing improves reading in dyslexia", PNAS 109(28), 11455 to
  11459, 2012.
- **Found**: 74 children with dyslexia aged 8 to 14 (mean 10.4), Italian and French; 2.5pt added letter spacing in
  14pt Times roughly halved errors and added about a third of a syllable per second (about 20%). The spaced
  condition also doubled word and line spacing; Experiment 2 isolates letter spacing. Typical readers matched for
  reading level showed no reliable benefit. A later study found fewer errors but no clear speed gain.
- **Level**: V2 (PMC was behind a bot check for the checker). **Type**: STUDY.
- **Design rule**: offer a spacing comfort mode; expect fewer errors more reliably than more speed.
- **Used in**: T15.

### [KUSTER-2018] Dyslexie font does not help
- **Citation**: Sanne M. Kuster, Marjolijn van Weerdenburg, Marjolein Gompel, Anna M. T. Bosman, "Dyslexie font does not
  benefit reading in children with or without dyslexia", Annals of Dyslexia 68(1), 25 to 42, 2018.
- **Found**: Experiment 1, 170 children with dyslexia: Dyslexie against Arial only, no gain. Experiment 2, 102 with and
  45 without dyslexia, word lists, Times New Roman added: no gain. Preferences: Arial (Exp 1), Arial and Times
  (Exp 2); preference did not predict performance. The finding that Dyslexie's apparent benefit came from its wider
  spacing belongs to Marinus et al. 2016, "A special font for people with dyslexia: does it work and, if so, why?"
  (named by the checker, not read).
- **Level**: V1. **Type**: STUDY.
- **Design rule**: never ship a dyslexia font as the accessibility fix.
- **Used in**: T15, folklore register.

### [AZZARELLO-2026] Meta-analysis of dyslexia-friendly fonts
- **Citation**: Azzarello, Paek, Hodge, Jameson, Lewis, "Does font improve reading in dyslexic children? Meta-analysis
  of dyslexia-friendly fonts and dyslexic children's reading performance", Annals of Dyslexia 76(3), 635 to 657,
  online 31 July 2026. DOI 10.1007/s11881-026-00389-8.
- **Found**: 15 studies, 91 effect sizes, N=688, random effects: g = -0.04, 95% CI [-0.15, 0.07], z = -0.67, p = 0.5.
- **Level**: V1. **Type**: META.
- **Design rule**: spacing and size help; "dyslexia fonts" do not.
- **Used in**: T15, folklore register.

### [CHAPARRO-2004] White space layouts
- **Citation**: Barbara S. Chaparro, A. Dawn Shaikh and colleagues, "Reading online text: a comparison of four white
  space layouts", Usability News (Wichita State SURL), 2004.
- **Found**: adding margins improved reading speed and comprehension compared with no margins.
- **Limits**: snippet level; the page returned 403 to the checker.
- **Level**: V3. **Type**: STUDY.
- **Design rule**: margins help reading (direction only); the "20% comprehension boost" figure is folklore.
- **Used in**: L15, folklore register.

---

## F. Color

### [ELLIOT-2014] Color psychology review
- **Citation**: Andrew J. Elliot, Markus A. Maier, "Color psychology: effects of perceiving color on psychological
  functioning in humans", Annual Review of Psychology 65, 95 to 120, 2014. DOI 10.1146/annurev-psych-010213-115035.
- **Found**: color can change feeling, thought and action, but the field is young and effects depend on context; the
  review asks for boundary conditions and real-world tests.
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: treat any hue-to-behavior claim as uncertain in size.
- **Used in**: K-foundations.

### [ELLIOT-2015] Color-in-context theory
- **Citation**: Andrew J. Elliot, "Color and psychological functioning: a review of theoretical and empirical work",
  Frontiers in Psychology, 2015 (PMC4383146).
- **Found**: a color's meaning comes from learned pairings plus predispositions, and context changes it (blue on a
  ribbon means first place, on meat means spoiled). Red may raise attractiveness to a potential mate but gives no
  benefit when someone evaluates competence (it does not say red measurably lowers perceived competence). Field
  weaknesses: underpowered research, color rarely controlled at spectral level, chroma "almost entirely overlooked",
  hue over-emphasized against lightness and chroma.
- **Level**: V1. **Type**: REVIEW.
- **Design rule**: lightness and chroma are levers as much as hue; context sets meaning.
- **Used in**: K5, K9.

### [MEHTA-2009] and [STEELE-2014] Red for detail, blue for creativity (failed replication)
- **Citations**: Ravi Mehta, Rui (Juliet) Zhu, "Blue or red? Exploring the effect of color on cognitive task
  performances", Science, 2009 (Study 1 n=69). Kenneth M. Steele (single author), "Failure to replicate the Mehta and
  Zhu (2009) color-priming effect on anagram solution times", Psychonomic Bulletin and Review 21, 771 to 776, 2014
  (online November 2013).
- **Found**: a direct replication with more than three times the original sample (263 participants per the APS 2013
  poster) and adequate power found no color effect. The 232-student length-matched experiment and the word-length
  confound were not verified.
- **Level**: V2. **Type**: STUDY plus failed replication.
- **Design rule**: "red sharpens, blue inspires" is folklore for interfaces.
- **Used in**: folklore register.

### [LEHMANN-2018] Red and attractiveness meta-analysis
- **Citation**: Gabrielle K. Lehmann, Andrew J. Elliot, Robert J. Calin-Jageman, "Meta-analysis of the effect of red on
  perceived attractiveness", Evolutionary Psychology 16(4), 2018. DOI 10.1177/1474704918802412.
- **Found**: male raters d = 0.26 [0.12, 0.40], N = 2,961; female raters d = 0.13 [0.01, 0.25], N = 2,739, with clear
  upward bias for female raters and equivocal evidence for male raters. Preregistration may moderate the effect for
  women; effects may have declined over time. A 2019 Collabra replication meta-analysis was not found in the cited
  source (V3).
- **Level**: V2 (dataset documentation). **Type**: META.
- **Design rule**: hue effects shrink under rigorous testing; "small", not "none", is fair.
- **Used in**: folklore register.

### [LABRECQUE-2012] Exciting red and competent blue
- **Citation**: Lauren I. Labrecque, George R. Milne, "Exciting red and competent blue: the importance of color in
  marketing", Journal of the Academy of Marketing Science 40(5), 711 to 727, 2012. DOI 10.1007/s11747-010-0245-y.
- **Found**: hue lines up with brand personality; saturation and value also shift traits. Specific mappings beyond
  the title were not verified.
- **Level**: V3 (not checked). **Type**: STUDY.
- **Design rule**: lead only.
- **Used in**: K5.

### [BOTTOMLEY-2006] Color and product fit
- **Citation**: Paul A. Bottomley, John R. Doyle, "The interactive effects of colors and products on perceptions of
  brand logo appropriateness", Marketing Theory 6(1), 63 to 83, 2006. DOI 10.1177/1470593106061263.
- **Found**: functional products were judged more appropriate in functional colors, sensory-social products in
  sensory-social colors; knowing the brand's intended position raised the appropriateness of matching colors.
- **Level**: V3 (not checked this pass). **Type**: STUDY.
- **Design rule**: fit beats any "best" color (lead).
- **Used in**: K9, K11, K15.

### [JONAUSKAITE-2020] Color-emotion associations across 30 nations
- **Citation**: Domicele Jonauskaite et al., "Universal Patterns in Color-Emotion Associations Are Further Shaped by
  Linguistic and Geographic Proximity", Psychological Science 31(10), 1245 to 1260, 2020. DOI
  10.1177/0956797620948810.
- **Found**: 4,598 participants, 30 nations, 22 native languages, 20 emotion concepts against 12 color terms; mean
  cross-nation similarity r = .88; nation adds prediction; closer languages and geography mean more similar patterns.
- **Limits**: color words, not on-screen swatches; nothing about brand meanings.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: emotional color patterns are largely shared; "purple means luxury" is not established.
- **Used in**: K-foundations, B2, folklore register.

### [MADDEN-2000] Color meanings across cultures
- **Citation**: Thomas J. Madden, Kelly Hewett, Martin S. Roth, "Managing images in different cultures: a cross-national
  study of color meanings and preferences", Journal of International Marketing 8(4), 90 to 107, 2000.
- **Found** (as summarized in later work): liking for black, green, red and white was consistent across eight
  countries; blue, brown, gold, orange, purple and yellow varied.
- **Level**: V3 (results secondhand, not checked). **Type**: STUDY.
- **Design rule**: purple has no universal meaning; a brand must build its own through consistent context.
- **Used in**: K-foundations, B2.

### [PALMER-SCHLOSS-2010] Ecological valence theory
- **Citation**: Stephen E. Palmer, Karen B. Schloss, "An ecological valence theory of human color preference", PNAS,
  2010.
- **Found**: the average liking of objects associated with a color (WAVE) predicted 80% of the variance in average
  preference across 32 chromatic colors. The "students prefer their own university's colors, more with school
  spirit" result is a separate follow-up (Schloss, Poggesi, Palmer, Berkeley against Stanford, 2011).
- **Level**: V2 (80% stated in the authors' 2010 SPIE paper). **Type**: STUDY.
- **Design rule**: a brand color earns liking by being paired with good experiences over time.
- **Used in**: K9, K15, B2, B3.

### [SINGH-2006] Impact of color on marketing
- **Citation**: Satyendra Singh, "Impact of color on marketing", Management Decision 44(6), 783 to 789, 2006. DOI
  10.1108/00251740610673332.
- **Found**: the abstract says 62 to 90% of a snap judgment (within 90 seconds) rests on color; the full text admits
  the underlying experiments "are not scientific"; secondary sources trace the figure to the Institute for Color
  Research (CCICOLOR).
- **Level**: V1. **Type**: REVIEW.
- **Design rule**: quote no "90% of decisions are color" figure.
- **Used in**: folklore register.

### [ALBERTS-2011] Color as a trust cue
- **Citation**: Wouter A. Alberts, Thea M. van der Geest, "Color Matters: Color as Trustworthiness Cue in Web Sites",
  Technical Communication 58(2), 2011.
- **Found** (claimed): color scheme alone changed the trustworthiness of identical finance, legal and medical sites,
  "statistically significant, but very small"; blue most and black least trusted (secondhand).
- **Limits**: the publisher returned 403; nothing was verified.
- **Level**: V3 (UNSUPPORTED this pass). **Type**: STUDY.
- **Design rule**: none until read; never cite "blue is the trust color".
- **Used in**: folklore register.

### [CYR-2010] Color appeal across cultures
- **Citation**: Dianne Cyr, Milena Head, Hector Larios, "Colour appeal in website design within and across cultures: a
  multi-method evaluation", International Journal of Human-Computer Studies 68(1-2), 1 to 21, 2010. DOI
  10.1016/j.ijhcs.2009.08.005.
- **Found**: color appeal predicts trust and satisfaction, with cultural differences (Canada, Germany, Japan; eye
  tracking, surveys, interviews).
- **Level**: V3 (not checked). **Type**: STUDY.
- **Design rule**: aim for color appeal and fit, not a magic hue (lead).
- **Used in**: K11.

### [GORN-2004] Screen color and waiting
- **Citation**: Gerald J. Gorn, Amitava Chattopadhyay, Jaideep Sengupta, Shashank Tripathi, "Waiting for the web: how
  screen color affects time perception", Journal of Marketing Research 41(2), 2004.
- **Found**: of hue, value and chroma, value (lightness) had the biggest effect on relaxation and perceived quickness;
  effects carried to site evaluation and willingness to recommend.
- **Level**: V3 (not checked). **Type**: STUDY.
- **Design rule**: lightness is a psychological lever (lead).
- **Used in**: K2, K3.

### [PIEPENBROCK-2013] Positive polarity advantage
- **Citations**: Cosima Piepenbrock, Susanne Mayr, Iris Mund, Axel Buchner, "Positive display polarity is advantageous
  for both younger and older adults", Ergonomics 56(7), 2013 (DOI 10.1080/00140139.2013.790485); Piepenbrock, Mayr,
  Buchner, Human Factors, 2013. Read via Raluca Budiu, "Dark Mode vs. Light Mode: Which Is Better?", Nielsen Norman
  Group, 2 February 2020.
- **Found**: dark text on light outperformed the reverse for adults 18 to 33 and 60 to 85 on acuity and proofreading
  (between subjects; older adults gained less on acuity); no fatigue difference. The advantage grows as text gets
  smaller, and people did not notice it in their own ratings.
- **Level**: V2 (via NN/g, confirmed). **Type**: STUDY.
- **Design rule**: long reading and small text go on light surfaces.
- **Used in**: K1, K2, K11, B12.

### [DOBRES-2017] Polarity in glance reading
- **Citation**: Jonathan Dobres, Nadine Chahine, Bryan Reimer, Applied Ergonomics, 2017; via [PIEPENBROCK-2013]'s NN/g
  summary.
- **Found**: no polarity effect for glance reading in daytime; at night light mode did better and small text was much
  harder to read in dark mode.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: avoid small text on dark surfaces.
- **Used in**: K1, `color.md` compatibility notes (type).

### [SETHI-2023] Dark mode and cognitive load
- **Citation**: Tanya Sethi, Mounia Ziat, "Dark mode vogue: do light-on-dark displays have measurable benefits to
  users?", Ergonomics 66(12), 1814 to 1828, 2023. DOI 10.1080/00140139.2022.2160879.
- **Found**: dark mode raised measured cognitive load (pupil size, search time) for older adults in bright rooms and
  younger adults in dim rooms; older adults felt more positive in light mode; younger adults liked dark mode's looks.
- **Level**: V2 (abstract). **Type**: STUDY.
- **Design rule**: dark is an aesthetic choice with a cost; offer it, do not default reading to it.
- **Used in**: K1, K10.

### [WHILE-2024] Polarity and chart reading
- **Citation**: Zack While, Ali Sarvghad, "Dark Mode or Light Mode? Exploring the Impact of Contrast Polarity on
  Visualization Performance Between Age Groups", IEEE VIS 2024 short paper (arXiv 2409.10841).
- **Found**: polarity changed chart-reading completion time by about 36% on average, about as much as chart type; the
  authors recommend offering both polarities.
- **Limits**: the abstract states 134 participants but gives sub-counts of 69 and 66 (135): the source contradicts
  itself. Claims that each polarity helped a similar share and that stated preference did not match performance are V2:
  both appear in the arXiv abstract (2409.10841).
  Crowdsourced, uncontrolled screens.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: dashboards and data explorers offer both themes.
- **Used in**: K10, K12.

### [KOHLER-2023] Dark mode: how people think about it
- **Citation**: Tanner Kohler, Amy Zhang, "Dark Mode: How Users Think About It and Issues to Avoid", Nielsen Norman
  Group, 27 August 2023.
- **Found**: 115 mobile respondents split roughly a third dark, a third light, a third both; reasons: eye strain,
  battery (mainly OLED, depends on brightness), looks, accessibility. In testing, people rarely noticed a missing dark
  mode. Common defects: graphics on opaque white, vanishing scrims and shadows, oversaturated colors, dividers and
  cards that blend into the background. Advice: follow the OS setting; show depth with lighter higher surfaces.
- **Level**: V1. **Type**: STUDY (survey plus testing; small sample).
- **Design rule**: in dark themes, lighter surfaces mean higher; desaturate accents; test images.
- **Used in**: K1, K7, K10.

### [LEGGE-1985] Low vision and polarity
- **Citation**: Gordon E. Legge et al., Vision Research, 1985; via [PIEPENBROCK-2013]'s NN/g summary. Also Aleman et
  al., Scientific Reports 2018 (n=7, choroid thinning, very preliminary).
- **Found**: all 7 participants with cloudy ocular media read faster with light text on dark (old CRT displays).
- **Level**: V2. **Type**: STUDY.
- **Design rule**: offer dark mode as an option for some low-vision readers.
- **Used in**: K10.

### [BIRCH-2012] Prevalence of red-green color deficiency
- **Citation**: Jennifer Birch, "Worldwide prevalence of red-green color deficiency", Journal of the Optical Society
  of America A, 2012.
- **Found**: about 8% of men and 0.4% of women of European descent; about 4 to 6.5% of Chinese and Japanese men;
  prevalence appears to be rising in men of African ethnicity and migrant-settled areas. Female figures vary by
  source (MedlinePlus gives 1 in 200 for Northern European ancestry).
- **Level**: V1. **Type**: REVIEW.
- **Design rule**: a green or red brand accent sits on the affected channel: never color alone for state.
- **Used in**: K4, K11, K12, K13.

### [LIN-2013] Semantically resonant colors
- **Citation**: Sharon Lin, Julie Fortuna, Chinmay Kulkarni, Maureen Stone, Jeffrey Heer, "Selecting
  Semantically-Resonant Colors for Data Visualization", Computer Graphics Forum (EuroVis), 2013.
- **Found**: chart colors that match category meaning speed chart reading; expert-chosen meaningful colors beat a
  standard palette and the authors' algorithm matched the experts.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: color categories by meaning where meaning exists.
- **Used in**: K12.

### [BORLAND-2007] and [CRAMERI-2020] Rainbow color maps
- **Citations**: David Borland, Russell M. Taylor II, "Rainbow Color Map (Still) Considered Harmful", IEEE CG&A 27(2),
  14 to 17, 2007. Fabio Crameri, Grace E. Shephard, Philip J. Heron, "The misuse of colour in science communication",
  Nature Communications 11, 5444, 2020. Counterpoint: Ware, Stone, Szafir, IEEE CG&A 43(3), 2023.
- **Found**: rainbow maps lack perceptual ordering and are unreadable for many color-deficient viewers.
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: ordered data uses perceptually ordered maps.
- **Used in**: K12.

### [OTTOSSON-2020] Oklab
- **Citation**: Björn Ottosson, "A perceptual color space for image processing", December 2020.
- **Found**: Oklab and OKLCH are built to be perceptually uniform and avoid CIELAB's blue hue shift; in the CSS Color 4
  and 5 drafts since December 2021 and supported in all major browsers.
- **Level**: V2. **Type**: engineering note (not peer reviewed).
- **Design rule**: build tonal ramps in OKLCH; check WCAG 2 contrast separately, because equal L is not equal contrast.
- **Used in**: K5, K6.

### [WEBAIM-2026] The WebAIM Million 2026
- **Citation**: WebAIM, "The WebAIM Million 2026", February 2026 scan, report updated 30 March 2026.
- **Found**: low-contrast text on 83.9% of home pages (79.1% in 2025), about 34 instances per page, instances up about
  15% year on year.
- **Level**: V1 (primary page). **Type**: INDUSTRY (automated audit).
- **Design rule**: muted text is where contrast fails; check every muted token.
- **Used in**: K9, T14.

---

## G. Imagery, faces and graphics

### [SAJJACHOLAPUNT-2014] Averted gaze in banner ads
- **Citation**: Pitch Sajjacholapunt, Linden J. Ball, "The influence of banner advertisements on attention and memory:
  human faces with averted gaze can enhance advertising effectiveness", Frontiers in Psychology, 2014.
- **Found**: banners with a face got more dwell than without; mutual gaze held dwell on the face; averted gaze (toward
  the text and product) raised dwell on them. Explicit brand recognition: averted 1.50 items, mutual 1.06, none 0.54.
  Implicit word-fragment completion: averted 64.48%, mutual 47.79%, none 41.54% (mutual did not differ from none).
- **Method**: eye tracking on fabricated health pages; banner type within subjects, face condition between subjects;
  72 Lancaster University students (36 male), 18 to 32, mean 22.9.
- **Limits**: fictitious brands, banner size confounded with orientation, saliency uncontrolled, no fixation counts,
  sex differences not examined. Transfer to a hero is an inference.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: a face looking at the message lends attention to the message.
- **Used in**: G3, G2.

### [PALCU-2017] Gaze cueing in banner advertisements
- **Citation**: Johanna Palcu, Jennifer Sudkamp, Arnd Florack, "Judgments at Gaze Value: Gaze Cuing in Banner
  Advertisements, Its Effect on Attention Allocation and Product Judgments", Frontiers in Psychology, 2017.
- **Found**: among people who looked at the banner, gaze toward the product raised the odds of looking at the product
  area (OR 4.117, p = .009) but not dwell on it. A banner with an animated face held far longer dwell than one with a
  static face (995.94 against 253.87 ms, measured on the whole banner area, not on the face; no-face 262.37 ms; high
  variance, SD about 1496 ms for the animated banner). Gaze toward the product raised purchase intention (2.79 against 2.09, p = .045,
  post hoc); animation went with lower attractiveness (marginal); willingness to pay unaffected.
- **Method**: 2x2 between subjects plus control on a fictional shopping site, eye tracking; 137 participants (94
  women, mean about 23.7), product-looking analyses on the 78 who looked at the banner.
- **Limits**: one model, product and expression; small peripheral banner; 15 s exposure; no direct-gaze condition.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: gaze steers first looks; motion pulls attention to the element that moves.
- **Used in**: G3, M5.

### [FRIESEN-1998] Reflexive orienting to gaze
- **Citation**: Chris Kelland Friesen, Alan Kingstone, "The eyes have it! Reflexive orienting is triggered by
  nonpredictive gaze", Psychonomic Bulletin and Review 5(3), 490 to 495, 1998. DOI 10.3758/BF03208827.
- **Found**: a schematic face looking left or right produced reflexive orienting to that side even though gaze did not
  predict the target; later work (Tipples 2002, mention only) found arrows can also cue reflexively.
- **Limits**: lab cueing task; sample and effect sizes unread.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: gaze direction and arrows both point attention.
- **Used in**: G3.

### [CYR-2009] Human images in website design
- **Citation**: Dianne Cyr, Milena Head, Hector Larios, Bing Pan, "Exploring Human Images in Website Design: A
  Multi-Method Approach", MIS Quarterly 33(3), 539 to 566, 2009. DOI 10.2307/20650308.
- **Found**: images with faces did not raise trust directly; they raised image appeal and perceived social presence,
  which predicted trust (Canada, Germany, Japan; eye tracking, survey, interviews). The claim that partial human
  imagery felt odd or distracting is V3.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: faces help trust indirectly, through appeal and presence.
- **Used in**: G2, B7.

### [DJAMASBI-2012] Faces and viewing behavior
- **Citation**: Soussan Djamasbi, Marisa Siegel, Tom Tullis, "Faces and Viewing Behavior" (subtitle omitted),
  AIS Transactions on Human-Computer Interaction 4(3), 190 to 211, 2012.
- **Found**: faces placed in low-attention areas did NOT increase the number of people who looked at those areas;
  they changed fixation patterns there. Faces above the fold hurt task performance.
- **Level**: V2 (abstract). **Type**: STUDY (exploratory).
- **Design rule**: keep faces away from task areas in the first viewport; a face is not a magnet for an ignored zone.
- **Used in**: G2, G3, G13.

### [BANAWA-2026] AI-generated images against stock
- **Citation**: Rachel Banawa, "AI-Generated Images Can Perform as Well as Stock Photography", Nielsen Norman Group, 21
  August 2026.
- **Found**: 77 US adults saw six versions of a fictional consulting homepage differing only in the hero (three made
  with ChatGPT Images 2.0, three from Unsplash+ and iStock), 10 s each, rated 1 to 7. AI images scored slightly
  higher on all three measures; only authenticity was significant (about 0.4 points); trust and professionalism
  differences (about 0.2) were not. Suspecting an image was AI lowered ratings. AI use was not disclosed; the article
  cites Schilke and Reimann (13 experiments) for disclosure reducing trust.
- **Limits**: six images, fictional site, workplace imagery, US only, disclosure untested.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: generated imagery carries no automatic trust penalty, but suspected fakery does; prefer genuine.
- **Used in**: G2, G5.

### [MA-2019] Image quality and trust in peer-to-peer marketplaces
- **Citation**: Xiao Ma, Mor Naaman, Serge Belongie and colleagues, "Understanding Image Quality and Trust in
  Peer-to-Peer Marketplaces", WACV 2019; via a Cornell Chronicle release.
- **Found**: agreement with a trust statement ("products will meet my expectations") was about 3.8 for sellers' own
  high-quality photos, 3.7 for stock and 3.4 for low quality (300 raters, hypothetical marketplaces); in real Letgo
  and eBay data better photos went with items 1.17 times (shoes) and 1.25 times (handbags) as likely to sell.
  Brighter images and high product contrast signaled quality; a high foreground-to-background ratio made a
  high-quality rating less likely.
- **Level**: V2 (press release). **Type**: STUDY.
- **Design rule**: genuine, well-made photos edge stock only slightly; quality matters more than source.
- **Used in**: G2.

### [STANDING-1973] Learning 10,000 pictures
- **Citation**: Lionel Standing, "Learning 10000 pictures", Quarterly Journal of Experimental Psychology 25(2), 207 to
  222, 1973. DOI 10.1080/14640747308400340.
- **Found**: pictures are learned in a single viewing; about 83% recognition after 10,000 magazine pictures (secondary);
  very high retention for vivid pictures is reported for a 1,000-picture set. The "almost limitless" quote was not
  seen.
- **Limits**: forced-choice recognition is not message or brand memory.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: pictures are remembered well; that is not a speed multiplier.
- **Used in**: G-folklore.

### [HAROZ-2015] Isotype pictographs
- **Citation**: Steve Haroz, Robert Kosara, Steven L. Franconeri, "ISOTYPE Visualization: Working Memory, Performance,
  and Engagement with Pictographs", CHI 2015, 1191 to 1200.
- **Found**: five experiments, some on Mechanical Turk (Exp 2 n=30, Exp 4 n=50). Superfluous images hurt memorability
  and speed (Exp 1 and 4); pictographs that represent the data showed no cost and some benefits; ISOTYPE charts were
  best at initial engagement (Exp 5). The abstract calls the benefits "intriguing", so do not overstate them.
- **Level**: V1 (full PDF). **Type**: STUDY.
- **Design rule**: decorate with the data or not at all.
- **Used in**: G9, G10, P5.

### [BORKIN-2013] What makes a visualization memorable
- **Citation**: Michelle A. Borkin et al., "What Makes a Visualization Memorable?", IEEE TVCG 19(12), 2306 to 2315,
  2013.
- **Found**: 2,070 visualizations collected and categorized; memorability scored on a subset on Mechanical Turk.
  Observers agree on what they remember; unusual chart types and recognizable objects (photo, person, cartoon, logo)
  raise memorability. Memorability is not quality. "Beyond Memorability" (Borkin 2016) on titles and redundancy was
  named by the checker, not read.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: a recognizable object helps a chart be remembered; keep the title stating the finding.
- **Used in**: G4, G9, G10.

### [BATEMAN-2010] Useful junk
- **Citation**: Scott Bateman, Regan L. Mandryk, Carl Gutwin, Aaron Genest, David McDine, Christopher Brooks, "Useful
  Junk? The Effects of Visual Embellishment on Comprehension and Memorability of Charts", CHI 2010, 2573 to 2582. DOI
  10.1145/1753326.1753716.
- **Found**: Nigel Holmes-style embellished charts were read as accurately as plain versions and recalled better after
  two to three weeks; participants preferred them. The authors do not recommend embellishment as a general
  principle.
- **Method**: 20 participants (9 male), 10 per recall condition, matched chart pairs.
- **Limits**: very small; method criticized (Few; later replications such as Skau, Harrison and Kosara 2015 named by
  the checker, not read).
- **Level**: V2 (partial full text). **Type**: STUDY.
- **Design rule**: embellishment that is the message can aid memory; decoration that is not, hurts ([MAYER-2023]).
- **Used in**: G10, P7.

### [HARLEY-2014] Icon usability
- **Citation**: Aurora Harley, "Icon Usability", Nielsen Norman Group, 27 July 2014.
- **Found**: very few icons are universal (home, print, magnifying glass for search; the hamburger is "striving");
  hearts and stars are ambiguous; no participant clicked a clock icon for history; hover-only labels fail on touch.
- **Level**: V1. **Type**: STUDY (qualitative) plus convention.
- **Design rule**: icons carry visible text labels.
- **Used in**: G11, I9.

### [MCDOUGALL-1999] Icon characteristics norms
- **Citation**: Siné J. P. McDougall, Martin B. Curry, Oscar de Bruijn, "Measuring symbol and icon characteristics:
  Norms for concreteness, complexity, meaningfulness, familiarity, and semantic distance for 239 symbols", Behavior
  Research Methods, Instruments, and Computers 31(3), 487 to 519, 1999.
- **Found**: rating norms on five dimensions.
- **Level**: V2 (abstract). **Type**: STUDY (norms).
- **Design rule**: review icons by concreteness, complexity, meaningfulness, familiarity and semantic distance.
- **Used in**: G11.

### [WEBALMANAC-2025] and [WEBALMANAC-2024] Images and performance at scale
- **Citations**: HTTP Archive, Web Almanac 2025, Performance chapter (July 2025 crawl); Web Almanac 2024, Media
  chapter.
- **Found**: the Largest Contentful Paint (LCP) element is an image on 85.3% of desktop and 76.0% of mobile pages;
  about 17% of mobile pages lazy-load their LCP image; `fetchpriority="high"` on 16.3% desktop and 17.3% mobile; LCP
  formats JPG 57%, PNG 26%, WebP 11%, AVIF 0.7%; good LCP on 74% desktop and 62% mobile. 2024 (mobile, share of
  images): JPEG 32.4%, PNG 28.4%, GIF 16.8%, WebP 12%, SVG 6.4%, AVIF 1.0%; median bits per pixel GIF 6.7, PNG 3.8,
  JPEG 2.0, AVIF 1.4, WebP 1.3; srcset on 42% of mobile pages; median `sizes` 16% too large on mobile, 43% on desktop,
  about 14% and 20% wrong enough to change the chosen file; 55% of images have non-blank alt.
- **Level**: V1. **Type**: INDUSTRY (large-scale measurement).
- **Design rule**: one LCP image per route, never lazy-loaded, with an honest `sizes`; AVIF savings come from tuning.
- **Used in**: G-baseline, L8, L11.

---

## H. Persuasion, numbers and ethics

### [SMALL-2007] Identifiable and statistical victims
- **Citation**: Deborah A. Small, George Loewenstein, Paul Slovic, "Sympathy and callousness: The impact of
  deliberative thought on donations to identifiable and statistical victims", Organizational Behavior and Human
  Decision Processes 102(2), 143 to 153, 2007.
- **Found**: people gave more to an identifiable victim (Study 1 mean USD 2.12 against USD 1.21); prompting analytical
  thinking lowered giving to the identifiable victim without raising giving to statistical ones; statistics beside the
  identified victim diluted the effect.
- **Method**: people approached in a university student center and public places near a university in Pennsylvania
  (Study 1 N=121), paid USD 5.00, giving from a fresh USD 5.00 endowment.
- **Limits**: not "ordinary citizens"; tiny stakes.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: one real person moves intention; keep the aggregate figure in a separate block.
- **Used in**: P4.

### [FETHERSTONHAUGH-1997] Psychophysical numbing
- **Citation**: David Fetherstonhaugh, Paul Slovic, Stephen M. Johnson, James Friedrich, "Insensitivity to the Value of
  Human Life: A Study of Psychophysical Numbing", Journal of Risk and Uncertainty 14(3), 283 to 300, 1997. DOI
  10.1023/A:1007744326393.
- **Found**: a fixed number of lives saved seemed less beneficial when more were at risk overall (3 studies).
- **Level**: V2. **Type**: STUDY.
- **Design rule**: show the absolute effect on a group people can picture, not a sliver of a huge total.
- **Used in**: P5.

### [DENES-RAJ-1994] Ratio bias
- **Citation**: Veronika Denes-Raj, Seymour Epstein, "Conflict between intuitive and rational processing: When people
  behave against their better judgment", Journal of Personality and Social Psychology 66(5), 819 to 829, 1994.
- **Found**: many people pick 9 in 100 over 1 in 10 because the bigger numerator feels better.
- **Level**: V2 (secondary). **Type**: STUDY.
- **Design rule**: compare figures on one denominator; mixing denominators exploits the bias.
- **Used in**: P5, P14.

### [GIGERENZER-1995] Natural frequencies
- **Citation**: Gerd Gigerenzer, Ulrich Hoffrage, "How to improve Bayesian reasoning without instruction: Frequency
  formats", Psychological Review 102(4), 684 to 704, 1995.
- **Found**: Study 1 (60 students): the share of answers using Bayesian reasoning was 16% (standard menu) and 28%
  (short menu) with probability formats, and 46% and 50% with frequency formats; "up to 50%". Study 2 had 15 students. The formats are a
  family, not specifically "10 out of 1,000".
- **Limits**: small student samples; gains vary with numeracy (Chapman and Liu 2009, not read).
- **Level**: V1. **Type**: STUDY.
- **Design rule**: state rates as frequencies of a concrete group.
- **Used in**: P5.

### [GARCIA-RETAMERO-2009] Icon arrays and denominator neglect
- **Citation**: Rocio Garcia-Retamero, Mirta Galesic, American Journal of Public Health 99(12), 2196 to 2202, 2009. DOI
  10.2105/AJPH.2009.160234.
- **Found** (unequal-denominator conditions): inaccurate estimates by low-numeracy participants fell from 74% (numbers
  only) to 42% (numbers plus icon arrays); high numeracy from 26% to 15%. "Problems understanding numerical
  information often reside not in the mind but in the problem's representation."
- **Method**: online probabilistic national samples, 513 US and 534 German adults, 2008, one cholesterol-drug scenario.
- **Limits**: icon arrays always added to numbers, never alone; the equal-denominator figures look internally
  inconsistent, so do not cite them.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: pair a frequency sentence with an icon array.
- **Used in**: P5, G9.

### [ZEBREGS-2015] Statistical against narrative evidence
- **Citation**: Simone Zebregs, Bas van den Putte, Peter Neijens, Anneke de Graaf, "The differential impact of
  statistical and narrative evidence on beliefs, attitude, and intention: a meta-analysis", Health Communication
  30(3), 282 to 289, 2015. DOI 10.1080/10410236.2013.842528.
- **Found**: statistics moved beliefs and attitudes more; narratives moved intention more.
- **Limits**: contested by Braddock and Dillard 2016 (little evidence that outcome type moderates narrative impact)
  and Xu 2023 (Health Communication; a narrative advantage for prevention behaviors).
- **Level**: V2. **Type**: META.
- **Design rule**: "story before statistics" is a medium-confidence ordering, not a law.
- **Used in**: P3, P4, P10.

### [GREEN-BROCK-2000] Narrative transportation
- **Citation**: Melanie C. Green, Timothy C. Brock, "The role of transportation in the persuasiveness of public
  narratives", Journal of Personality and Social Psychology 79(5), 701 to 721, 2000.
- **Found**: absorption in a story (imagery, emotion, attention) is one route by which stories change beliefs; some
  manipulations of transportation did not work as intended.
- **Level**: V3 (not checked). **Type**: STUDY.
- **Design rule**: a concrete, specific story beats an abstract claim (lead).
- **Used in**: P3, P4.

### [CLEVELAND-1984] Graphical perception
- **Citation**: William S. Cleveland, Robert McGill, "Graphical Perception: Theory, Experimentation, and Application to
  the Development of Graphical Methods", Journal of the American Statistical Association 79(387), 1984 (pages 531 to
  554 from a checker's memory, V3).
- **Found**: accuracy for judging quantities ranks roughly: position on a common scale, position on non-aligned
  scales, length, angle or slope, area, volume, color saturation.
- **Level**: V2 (secondary). **Type**: STUDY.
- **Design rule**: position first for any comparison.
- **Used in**: P6.

### [HEER-2010] Crowdsourcing graphical perception
- **Citation**: Jeffrey Heer, Michael Bostock, "Crowdsourcing Graphical Perception: Using Mechanical Turk to Assess
  Visualization Design", CHI 2010, 203 to 212. DOI 10.1145/1753326.1753357.
- **Found**: the Cleveland and McGill ranking held (Exp 1A, N=50 per chart at USD 0.05 per judgment): position beat
  length; circular area did worse than angle and both worse than position; angle not worse than length. Exp 1B (N=24
  assignments at USD 0.02): rectangular area as accurate as circular; squares (aspect ratio 1) judged worst.
- **Limits**: uncontrolled displays; proportional judgment, not message uptake.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: no pies or bubbles for precise comparison.
- **Used in**: P6.

### [GOLDSTEIN-2008] and [BOHNER-2014] Social norms (hotel towels)
- **Citations**: Noah J. Goldstein, Robert B. Cialdini, Vladas Griskevicius, "A Room with a Viewpoint", Journal of
  Consumer Research 35(3), 2008. Gerd Bohner, Lena E. Schlüter, "A Room with a Viewpoint Revisited", PLOS ONE, 2014.
- **Found**: Goldstein: a descriptive norm ("most guests reuse") 44.1% reuse against 35.1% for an environmental appeal
  (as quoted by Bohner and Schlüter). Bohner and Schlüter, two German hotels: Study 1 (N=723) 81.9% against 83.7%,
  p = .62; Study 2 (comparison N=162) 76.5% against 93.3%, p = .039, standard message better (standard-message cell
  n=30); the same-room norm did worse than the hotel-guests norm.
- **Level**: V1 (Bohner), V2 (Goldstein, secondary). **Type**: STUDY plus failed replication.
- **Design rule**: social proof depends on context; it is not a law.
- **Used in**: P11.

### [CIALDINI-2003] Normative messages that backfire
- **Citation**: Robert B. Cialdini, "Crafting normative messages to protect the environment", Current Directions in
  Psychological Science 12(4), 2003.
- **Found**: a sign saying many visitors steal petrified wood was most likely to increase theft; an injunctive sign
  suppressed it. Pair an injunctive norm with a descriptive norm that stresses how few break it.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: never write "most people fail to..."; describe the good behavior.
- **Used in**: P11.

### [SPIEGEL-2017] How online reviews influence sales
- **Citation**: Spiegel Research Center, Northwestern Medill, "How Online Reviews Influence Sales", 2017.
- **Found**: five reviews went with 270% higher purchase likelihood than zero; likelihood peaks at 4.0 to 4.7 stars; a
  verified-buyer badge went with 15% higher odds. A second range (4.2 to 4.5) is V3. "Perfect scores look fake" is an
  inference, not a measured mechanism.
- **Limits**: observational industry data; no data partner or sample size stated.
- **Level**: V1 for the quotes. **Type**: INDUSTRY.
- **Design rule**: an honest, imperfect rating with a count; medium-low confidence.
- **Used in**: P11.

### [TVERSKY-1981] Framing
- **Citation**: Amos Tversky, Daniel Kahneman, "The Framing of Decisions and the Psychology of Choice", Science
  211(4481), 453 to 458, 1981.
- **Found**: framed as "200 people will be saved", 72% chose the sure option (N=152); framed as deaths, 78% chose the
  gamble (N=155).
- **Level**: V1. **Type**: STUDY.
- **Design rule**: state risk and performance in both frames.
- **Used in**: P14.

### [TVERSKY-1974] Anchoring
- **Citation**: Amos Tversky, Daniel Kahneman, "Judgment under Uncertainty: Heuristics and Biases", Science 185(4157),
  1124 to 1131, 1974.
- **Found**: estimates are pulled toward an arbitrary starting value (wheel-of-fortune demonstration).
- **Limits**: not retrieved this pass; medians not quoted.
- **Level**: V3 (canonical). **Type**: STUDY.
- **Design rule**: never show a fictitious reference price.
- **Used in**: P14.

### [HUBER-1982] and [FREDERICK-2014] The decoy effect and its limits
- **Citations**: Joel Huber, John W. Payne, Christopher Puto, "Adding Asymmetrically Dominated Alternatives: Violations
  of Regularity and the Similarity Hypothesis", Journal of Consumer Research 9(1), 90 to 98, 1982. Shane Frederick,
  Leonard Lee, Ernest Baskin, "The Limits of Attraction", Journal of Marketing Research 51, 2014; reply by Huber,
  Payne, Puto, "Let's Be Honest About the Attraction Effect", JMR 51(4), 520 to 525, 2014.
- **Found**: adding an option clearly beaten by the target raises the target's share; with realistic or perceptual
  stimuli the effect is weak, absent or reverses.
- **Level**: V2 (citations; abstracts not read). **Type**: STUDY.
- **Design rule**: a decoy tier is both unreliable and manipulative; never build one.
- **Used in**: P8, A9, A15.

### [SCHEIBEHENNE-2010] and [CHERNEV-2015] Choice overload
- **Citations**: Benjamin Scheibehenne, Rainer Greifeneder, Peter M. Todd, "Can There Ever Be Too Many Options? A
  Meta-Analytic Review of Choice Overload", Journal of Consumer Research 37(3), 409 to 425, 2010 (DOI 10.1086/651235).
  Alexander Chernev, Ulf Böckenholt, Joseph Goodman, "Choice Overload: A Conceptual Review and Meta-Analysis", Journal
  of Consumer Psychology 25(2), 333 to 358, 2015.
- **Found**: Scheibehenne: 63 conditions, 50 experiments, N=5,036, mean effect "virtually zero" with high variance;
  preconditions but no sufficient conditions. Chernev: 99 observations, N=7,202; overload is reliable under four
  moderators: choice-set complexity, decision-task difficulty, preference uncertainty and an effort-minimizing goal;
  once these are accounted for the assortment-size effect is significant. McShane and Böckenholt 2018 found no
  discernible effect (or reversal) at low moderator levels for some measures.
- **Level**: V2. **Type**: META.
- **Design rule**: cut options when choices are complex and the reader is unsure; three tiers is a convention, not a
  research result; "choice overload is a myth" is as wrong as "more choice always paralyzes".
- **Used in**: P8, I15, A15, folklore register.

### [MATHUR-2019] Dark patterns at scale
- **Citation**: Arunesh Mathur, Gunes Acar, Michael J. Friedman, Elena Lucherini, Jonathan Mayer, Marshini Chetty, Arvind
  Narayanan, "Dark Patterns at Scale: Findings from a Crawl of 11K Shopping Websites", Proc. ACM HCI 3 (CSCW), Article
  81, 2019. DOI 10.1145/3359183.
- **Found**: about 53,000 product pages on about 11,000 sites; 1,818 instances in 15 types and 7 categories (sneaking,
  urgency, misdirection, social proof, scarcity, obstruction, forced action); 183 sites with outright deception; 22
  third parties selling dark patterns as services. The 1,254 sites (11.1%) figure is not in the abstract (V3).
- **Level**: V1 (abstract). **Type**: STUDY.
- **Design rule**: fake activity notices, resetting timers and fake low-stock messages are deception.
- **Used in**: P11, P16, A4.

### [GRAY-2018] The dark side of UX design
- **Citation**: Colin M. Gray, Yubo Kou, Bryan Battles, Joseph Hoggatt, Austin L. Toombs, "The Dark (Patterns) Side of
  UX Design", CHI 2018. DOI 10.1145/3173574.3174108.
- **Found**: 118 artifacts (45 social media, 40 practitioner blogs, 19 news, 10 own encounters, 4 darkpatterns.org);
  five strategies: nagging, obstruction, sneaking, interface interference, forced action.
- **Level**: V1. **Type**: STUDY (qualitative).
- **Design rule**: a vocabulary for the ethics gate.
- **Used in**: P16.

### [LUGURI-2021] Shining a light on dark patterns
- **Citation**: Jamie Luguri, Lior Jacob Strahilevitz, "Shining a Light on Dark Patterns", Journal of Legal Analysis
  13(1), 2021.
- **Found**: acceptance of a dubious service: control 11.3%, mild dark patterns 25.8%, aggressive 41.9% (analysis
  N=1,762 of 1,963). Aggressive patterns caused backlash; mild ones caused no mood backlash but reduced interest in a
  follow-up study. Less-educated participants were more susceptible; for the aggressive condition that effect vanished
  after controlling for income, and stayed robust only for mild patterns.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: subtle manipulation works and goes unpunished, so the limit must be a policy, not a judgment call.
- **Used in**: P16, P14.

### [KAHNEMAN-1993] Peak-end rule
- **Citation**: Daniel Kahneman, Barbara L. Fredrickson, Charles A. Schreiber, Donald A. Redelmeier, "When more pain is
  preferred to less: Adding a better end", Psychological Science 4(6), 401 to 405, 1993.
- **Found**: retrospective ratings track the average of the most intense moment and the end, with duration neglect.
- **Limits**: cold-pressor lab studies; applying it to web pages is extrapolation.
- **Level**: V2 (citation confirmed). **Type**: STUDY.
- **Design rule** (Judgement): one designated peak section and a strong end.
- **Used in**: A17, A18, combination-engine page rules.

---

## I. Interaction, feedback and motivation

### [NIELSEN-1993] Response-time limits
- **Citation**: Jakob Nielsen, "Response Times: The 3 Important Limits", Nielsen Norman Group; Chapter 5 of Usability
  Engineering (1993), updated 2014; builds on Miller 1968 and Card et al. 1991.
- **Found**: about 0.1 s feels instant; about 1 s keeps flow of thought; about 10 s is the limit for attention. For 2 to
  10 s a busy indicator or fast-changing number; a percent-done indicator "may be overkill" there and suits waits
  past about 10 s. The "way to cancel" and "spinner as last resort" wordings are paraphrase.
- **Level**: V1. **Type**: convention on old human-factors research.
- **Design rule**: feedback within 0.1 s; a busy state past 1 s; progress past 10 s.
- **Used in**: I1, I11, I12, I13.

### [BUELL-2011] The labor illusion
- **Citation**: Ryan W. Buell, Michael I. Norton, "The Labor Illusion: How Operational Transparency Increases Perceived
  Value", Management Science 57(9), 1564 to 1579, 2011. DOI 10.1287/mnsc.1110.1376.
- **Found**: across five experiments simulating travel and dating services, people sometimes preferred a site that
  showed its work during a wait over one returning identical results instantly. The published abstract states that
  perceived effort produces reciprocity, which mediates the link between operational transparency and value (V2, from
  the abstract); it also says the paper explores boundary conditions. Any specific wait length at which the effect turns is V3 until read in the full text.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: show the real steps during real waits; never add fake delay.
- **Used in**: I12, M7.

### [HARRISON-2010] Faster progress bars
- **Citations**: Chris Harrison, Zhiquan Yeo, Scott E. Hudson, "Faster Progress Bars: Manipulating Perceived Duration
  with Visual Augmentations", CHI 2010, 1545 to 1548. Chris Harrison, Brian Amento, Stacey Kuznetsov, Robert Bell,
  "Rethinking the Progress Bar", UIST 2007, 115 to 118.
- **Found**: backwards-moving ribbing was significantly preferred (p < 0.001) and cut perceived duration by 11% (2010).
  The 2007 paper shows pacing behavior changes perceived duration.
- **Level**: V1 (2010 full PDF). **Type**: STUDY (single lab).
- **Design rule**: progress design changes how long a wait feels.
- **Used in**: I12, M7.

### [MORAN-2017] Flat UI and signifiers
- **Citation**: Kate Moran, "Flat UI Elements Attract Less Attention and Cause Uncertainty", Nielsen Norman Group, 2017.
- **Found**: weak (flat or ghost) signifiers led to 22% longer task time and 25% more fixations (p < 0.05); gaze more
  scattered in 6 of 9 page pairs; on Brilliant Earth 86% (25/29) went straight to the target on the strong version
  against 50% (12/24) on the weak one (p < 0.005), and 9 of 24 never looked at the link.
- **Method**: desktop eyetracking, 71 participants, between subjects per page pair, paired t-test with sites as the
  random factor, locate-only task.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: the resting state must signal what is pressable; hover cannot be the only cue.
- **Used in**: I9, I11.

### [SOUKOREFF-2004] Fitts's law in HCI
- **Citation**: R. William Soukoreff, I. Scott MacKenzie, "Towards a Standard for Pointing Device Evaluation:
  Perspectives on 27 Years of Fitts' Law Research in HCI", International Journal of Human-Computer Studies 61, 751 to
  789, 2004. DOI 10.1016/j.ijhcs.2004.09.001.
- **Found**: reviews 24 Fitts models and 9 ISO 9241-9 studies; seven recommendations, including circular target
  layouts.
- **Limits**: aimed pointing only, not search or decision.
- **Level**: V2. **Type**: REVIEW.
- **Design rule**: large, near targets are faster; never move a target as the pointer approaches.
- **Used in**: I6, I10.

### [PARHI-2006] Thumb target size
- **Citation**: Pekka Parhi, Amy K. Karlson, Benjamin B. Bederson, "Target Size Study for One-Handed Thumb Use on Small
  Touchscreen Devices", MobileHCI 2006, 203 to 210. DOI 10.1145/1152215.1152260.
- **Found** (claimed): 9.2mm (discrete) and 9.6mm (serial) targets were large enough.
- **Level**: V3 (ACM 403; matches widely cited abstract wording). **Type**: STUDY.
- **Design rule**: consistent with the project's 44px target rule.
- **Used in**: I-targets.

### [LIU-2020] How relevant is Hick's law?
- **Citation**: Wanyu Liu, Julien Gori, Olivier Rioul, Michel Beaudouin-Lafon, Yves Guiard, "How Relevant is Hick's Law
  for HCI?", CHI 2020. DOI 10.1145/3313831.3376878.
- **Found**: Hick's law argues against, not for, "less is better"; choice reaction time in HCI can often be treated as
  constant; visual search and decision making explain more.
- **Level**: V2. **Type**: STUDY plus critique.
- **Design rule**: option count matters through search and complexity, not a fixed cap.
- **Used in**: I18, folklore register.

### [COCKBURN-2007] A predictive model of menu performance
- **Citation**: Andy Cockburn, Carl Gutwin, Saul Greenberg, "A Predictive Model of Menu Performance", CHI 2007, 627 to
  636. DOI 10.1145/1240624.1240723.
- **Found**: pointing (Fitts), novice visual search, expert Hick-Hyman decision and a learning term together predicted
  measured performance on traditional, split and morphing menus.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: novices search, experts recall; give experts a keyboard layer.
- **Used in**: I18.

### [HAMARI-2014], [KOIVISTO-2019], [SAILER-2020] Gamification
- **Citations**: Juho Hamari, Jonna Koivisto, Harri Sarsa, "Does Gamification Work? A Literature Review of Empirical
  Studies on Gamification", HICSS 2014, 3025 to 3034. Jonna Koivisto, Juho Hamari, "The rise of motivational
  information systems: A review of gamification research", International Journal of Information Management 45, 191 to
  210, 2019. Michael Sailer, Lisa Homner, "The Gamification of Learning: a Meta-analysis", Educational Psychology Review
  32, 77 to 112, 2020.
- **Found**: 2014, 24 papers: mostly positive, strongly context and audience dependent, novelty effects, weak methods.
  2019, 819 papers screened: results "lean towards positive" but mixed results are "remarkable"; points, badges,
  leaderboards most common. 2020: cognitive g = 0.49 (k=19, N=1,686, holds in rigorous studies); motivational g = 0.36
  (k=16, N=2,246, less stable); behavioral g = 0.25 (k=9, N=951, less stable); game fiction and social interaction,
  and competition combined with collaboration, helped behavioral outcomes.
- **Level**: V2. **Type**: REVIEW and META (learning settings).
- **Design rule**: gamification belongs to learning and community tracks, never to money movement.
- **Used in**: I17, folklore register.

### [NORTON-2012] The IKEA effect
- **Citation**: Michael I. Norton, Daniel Mochon, Dan Ariely, "The IKEA Effect: When Labor Leads to Love", Journal of
  Consumer Psychology 22(3), 453 to 460, 2012. DOI 10.1016/j.jcps.2011.08.002.
- **Found**: experiments 1A, 1B, 2 and 3 (IKEA boxes, origami, Lego): people value what they assembled more; the effect
  dissipates when they fail to finish or must destroy it; it appeared in DIY enthusiasts and in people relatively
  uninterested in DIY; builders rated amateur builds near expert ones.
- **Level**: V1 (HBS working paper). **Type**: STUDY.
- **Design rule**: a configurator must be finishable.
- **Used in**: I15.

### [FRANKE-2010] The "I designed it myself" effect
- **Citation**: Nikolaus Franke, Martin Schreier, Ulrike Kaiser, "The 'I Designed It Myself' Effect in Mass
  Customization", Management Science 56(1), 125 to 140, 2010.
- **Found**: across five studies, self-designed products earned higher willingness to pay, mediated by feelings of
  accomplishment; the effect grew with outcome and perceived contribution.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: a self-entered number builds some ownership (weak transfer to calculators).
- **Used in**: I1, I15.

### [NUNES-2006] Endowed progress
- **Citation**: Joseph C. Nunes, Xavier Drèze, "The Endowed Progress Effect: How Artificial Advancement Increases
  Effort", Journal of Consumer Research 32(4), 504 to 512, 2006.
- **Found**: artificial progress toward a goal increased persistence; the effect depends on feeling the task is
  partly done, moderated by the reason for the head start. The car-wash card details (8 stamps against 10 with 2
  pre-filled) are secondary, V3.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: count real completed steps as progress; never fake a head start.
- **Used in**: I16.

### [KIM-2017] Explaining the gap
- **Citation**: Yea-Seul Kim, Katharina Reinecke, Jessica Hullman, "Explaining the Gap: Visualizing One's Predictions
  Improves Recall and Comprehension of Data", CHI 2017 (Best Paper). DOI 10.1145/3025453.3025592.
- **Found**: drawing a prediction, seeing the gap and self-explaining improved recall and comprehension for people with
  little or moderate prior knowledge; weaker as text. Mechanical Turk, the 3-minute distractor and page numbers are V3.
- **Level**: V1 (venue, award, main effect). **Type**: STUDY.
- **Design rule**: predict-then-reveal corrects a misconception memorably.
- **Used in**: I3.

### [HOHMAN-2020] Communicating with interactive articles
- **Citation**: Fred Hohman, Matthew Conlen, Jeffrey Heer, Duen Horng (Polo) Chau, "Communicating with Interactive
  Articles", Distill, 2020.
- **Found**: review of more than 60 interactive articles: only a fraction of readers interact (the NYT is cited;
  Archie Tse's 2016 talk "Why we are doing fewer interactives" is in the references, and the widely quoted tooltip
  line must not be quoted); readers want interactivity when it is central; McKenna et al. found layout preference
  without engagement difference and Zhi et al. found slideshows beat vertical scroll for comprehension, both on
  desktop; interactivity can distract or go unused.
- **Level**: V1. **Type**: REVIEW.
- **Design rule**: the static default state must tell the story alone.
- **Used in**: I2, I3, I4, A14.

### [NNG-TUTORIALS] Mobile tutorials
- **Citation**: Nielsen Norman Group, "Mobile Tutorials" and "Mobile-App Onboarding".
- **Found**: between subjects, remote unmoderated, 35 per group on 4 iPhone apps: readers of deck-of-cards tutorials
  rated tasks harder (4.92 against 5.49 on 7 points, p = 0.047); task time (geometric means 93.49 against 85.17 s) did
  NOT differ significantly (p > 0.1); success 91% against 94% (p = 0.443).
- **Level**: V1. **Type**: STUDY.
- **Design rule**: tutorials did not help; prefer contextual hints at the moment of need.
- **Used in**: I14.

---

## J. Design method

### [RITCHEY-2015] Cross-consistency assessment
- **Citation**: Tom Ritchey, "Principles of Cross-Consistency Assessment in General Morphological Modelling", Acta
  Morphologica Generalis 4(2), 2015. Background: Fritz Zwicky, Discovery, Invention, Research Through the Morphological
  Approach, 1969 (bibliography only); Ritchey, "Problem Structuring using Computer-Aided Morphological Analysis",
  Journal of the Operational Research Society 57, 792 to 801, 2006.
- **Found**: configurations multiply (4x4x4x3x4 = 768) but pairwise checks grow quadratically (½N(N-1) blocks: 10
  blocks, 144 cells), so a space can be reduced "without having to examine every configuration". Constraint types:
  formal, empirical, normative (practical, ethical), plus user flags ("too risky for our personnel", "wild card",
  "possible but unrealistically expensive"). Degrees: good fit, "possible but not optimal; on the boundary",
  impossible. The common novice failure is over-constraining; test each block with "Is there really a DIRECT
  relationship between these two parameters?"; fuse values always assessed the same, split values too broad; the
  assessment is a "garbage detector". For most fields the solution space quotient lies between 1 and 10%.
- **Level**: V1 (full text). **Type**: method.
- **Design rule**: assess pairs once, store the matrix, filter by inference; if far fewer than 1% of configurations
  survive, the matrix is over-constrained.
- **Used in**: combination-engine.

### [MACLEAN-1991] Questions, Options and Criteria
- **Citation**: Allan MacLean, Richard M. Young, Victoria M. E. Bellotti, Thomas P. Moran, "Questions, Options, and
  Criteria: Elements of Design Space Analysis", Human-Computer Interaction 6(3-4), 201 to 250, 1991.
- **Found**: questions structure the alternatives, options answer them, criteria are grounds for choosing; the
  analysis is produced alongside the design.
- **Level**: V2 (abstract and summary). **Type**: method.
- **Design rule**: record each candidate's assessment against named criteria as it is made.
- **Used in**: combination-engine.

### [CARD-1991] Morphological analysis of input devices
- **Citation**: Stuart K. Card, Jock D. Mackinlay, George G. Robertson, "A Morphological Analysis of the Design Space of
  Input Devices", ACM TOIS 9(2), 99 to 122, 1991.
- **Found**: a design space as parameterized points generated from primitives and tested against figures of merit.
- **Level**: V2. **Type**: method.
- **Used in**: combination-engine.

### [DOW-2010] Parallel prototyping
- **Citation**: Steven P. Dow, Alana Glassco, Jonathan Kass, Melissa Schwarz, Daniel L. Schwartz, Scott R. Klemmer,
  "Parallel Prototyping Leads to Better Design Results, More Divergence, and Increased Self-Efficacy", ACM TOCHI 17(4),
  Art. 18, 2010.
- **Found**: 33 participants (36 recruited), 160x600 banner ads, 5 prototypes then a final. Parallel (3 prototypes
  before the first critique) outperformed serial on every measure: real click-through, time on the client site, and
  ratings by clients and ad professionals; parallel sets were more diverse; parallel participants gained
  self-efficacy.
- **Limits**: about three-quarters students (mean age 22), about half with prior design experience; one task.
- **Level**: V1. **Type**: STUDY.
- **Design rule**: generate several materially different candidates before critique.
- **Used in**: combination-engine, README.

### [TOHIDI-2006] Testing many is better than one
- **Citation**: Maryam Tohidi, William Buxton, Ronald Baecker, Abigail Sellen, "Getting the Right Design and the Design
  Right: Testing many is better than one", CHI 2006, 1243 to 1252. DOI 10.1145/1124772.1124960.
- **Found**: a single design shown alone got significantly higher ratings and less criticism than when shown among 3
  stylistically distinct, functionally equivalent designs; testing "is a means to identify problems, not provide
  solutions". N not seen.
- **Level**: V2. **Type**: STUDY.
- **Design rule**: present candidates side by side, never one.
- **Used in**: combination-engine, README.

---

# Part 2. Folklore register

Each line: the claim, why it is folklore, and what to say instead.

| Claim | Why it is folklore | Say instead |
|---|---|---|
| "Users don't scroll." | 57% above the fold and 74% in two screens [FESSENDEN-2018]; 66% of media-page attention below the fold [HAILE-2014] | People scroll when there is a reason; attention decays fast, so front-load each section |
| "Everyone scrolls; the fold is dead." | The 100px above the fold get 102% more viewing than below [SCHADE-2015]; only 24% of native-ad visitors scrolled at all [HAILE-2014] | The first two screens carry about three-quarters of attention |
| "You have 50 ms before visitors leave." | [LINDGAARD-2006] measured appeal ratings on pre-selected extreme stimuli, aggregated, not abandonment, trust or comprehension; longest comparison 500 ms | First-glance appeal forms fast and tracks complexity and prototypicality [TUCH-2012] |
| "7 plus or minus 2 menu items." | Miller's paper has no menu rule [MILLER-1956]; capacity is about 4 chunks [COWAN-2001]; menus are recognition | Group and label well [LARSON-1998]; reduce options when choices are complex and readers unsure [CHERNEV-2015] |
| "Hick's law says fewer options is always better." | The law argues against that reading [LIU-2020] | Option count matters through search and decision difficulty |
| "More choice always paralyzes." | Mean effect about zero across 50 experiments [SCHEIBEHENNE-2010] | Overload appears under four moderators [CHERNEV-2015] |
| "Choice overload is a myth." | Overcorrection: moderated effect is real [CHERNEV-2015] | As above |
| "Golden-ratio layouts please or convert better." | No evidence for conversion or communication; preference effects in simple rectangles are real but method-sensitive [GREEN-1995]; popular phi claims are false [MARKOWSKY-1992] | Phi is one taste ratio among many |
| "Research shows no golden-ratio preference at all." | Overstates [GREEN-1995] | Weak, method-sensitive preference in simple rectangles only |
| Gutenberg diagram, Z-pattern as reading laws | No primary eyetracking support found; NN/g web data show left-weighted, heading-led, top-weighted patterns [PERNICE-2017], [FESSENDEN-2017]. The claim that Lidwell's book limits the diagram to homogeneous displays was not verified | Readers scan by headings, digits and the left edge |
| "Whitespace boosts comprehension by 20% (Lin 2004)." | No primary source traced; only the direction of a margins effect has support [CHAPARRO-2004] | Margins help reading; quote no figure |
| "55 characters per line is optimal." | 55 cpl beat 100 cpl for comprehension; speed favored long lines [DYSON-2004] | Cap reading measure near 60 to 75 cpl; GOV.UK uses 75 as its ceiling |
| "Body line height must be 1.5 (WCAG)." | WCAG 1.4.12 requires layouts to survive a reader's override to 1.5, not a 1.5 default | Choose leading by size; let containers grow |
| "Serif is less legible on screen." | Serifs alone made no legibility difference [ARDITI-2005]; serifs are fine on high-resolution screens (NN/g) | Choose serif or sans for voice |
| "There is one most readable font." | Fastest font differs by person [WALLACE-2022] | Generous size, spacing and a comfort mode |
| "Pick the font readers prefer." | Preference does not predict performance [DYSON-2004], [WALLACE-2022], [KUSTER-2018] | Test performance, not taste |
| "Hard-to-read fonts make people think harder." | 16 replications, no effect [MEYER-2015] | Hard-to-read type makes tasks seem harder [SONG-2008] |
| "Use a dyslexia font." | Meta-analysis g = -0.04 [AZZARELLO-2026]; Dyslexie no gain [KUSTER-2018] | Size and letter spacing help [ZORZI-2012], [RELLO-2017] |
| "Mono reads as plain and dull." | Rests on an untraceable "ClearType study" summary (dropped from [SHAIKH-2006]) | Mono separates machine data from prose (convention) |
| "Fluid clamp() type is accessible by default." | Viewport units can stop 200% zoom (WCAG F94; Roselli test grew 6.25% at 200%) | Engineer and test zoom; Barvian's 2.5x rule holds only under its assumptions |
| "Blue means trust everywhere." | The direct test is unverified and called the effect very small [ALBERTS-2011] | Aim for color appeal and category fit |
| "Red buttons convert better." | No peer-reviewed support found; only vendor anecdotes | Contrast and isolation find the action [TREISMAN-1980], [HUNT-1995] |
| "Red sharpens detail work, blue boosts creativity." | Failed direct replication [STEELE-2014] | No hue-to-task claim |
| "Red makes you more attractive (d about 0.26)." | That is the male-rater estimate; female d = 0.13 and biased upward [LEHMANN-2018] | Small, shrinking effects |
| "62 to 90% of judgments, or 90% of purchases, are color." | From a non-empirical review traced to a color institute [SINGH-2006] | Quote no figure |
| "Color meanings are universal." | Emotion-word patterns are largely shared [JONAUSKAITE-2020]; preferences and purple vary [MADDEN-2000] | Build meaning by consistent context [PALMER-SCHLOSS-2010] |
| "Purple means luxury; green means money." | Nothing tested brand semantics | Meaning is learned through repeated pairing |
| "Women prefer pink or purple." | The sex-difference evidence is partly replicated and its biology contested (Hurlbert and Ling 2007; Al-Rasheed 2015, not checked) | Do not target by sex |
| "Dark mode reduces eye strain." | No fatigue difference [PIEPENBROCK-2013]; dark raises load in some conditions [SETHI-2023] | Offer both themes; read long text on light |
| "90% of people use dark mode." | Self-selected enthusiast polls | About a third each way in one 115-person survey [KOHLER-2023] |
| "The 60-30-10 color rule." | No documented origin (lifestyle sources) | A starting ratio, not a law |
| "Pure black causes halation." | Unverified as a measured effect; OLED smearing is hardware | Near-black is convention |
| "CSS interpolates in Oklab by default." | True only for non-legacy colors; hex, rgb(), hsl() and named colors still interpolate in gamma sRGB (CSS Color 4 section 13.3) | Use oklch() tokens or write `in oklab` |
| "Material 3 uses surface tint for elevation." | Superseded in March 2023 by tone-based surface containers | Lighter surfaces for higher elevation |
| "People process visuals 60,000 times faster than text." | Traced to a 1982 Business Week advertising piece by Philip Cooper, later a 3M brochure (dated 1997 or 2001); Doug Vogel, lead author of the 1986 Minnesota/3M study, said his work had nothing to do with processing speed (PolicyViz 2015; CogDogBlog) | Pictures are remembered well [STANDING-1973]; gist forms fast [TUCH-2012]; no multiplier exists |
| "Faces always increase conversions." | Faces help only when gaze points at the message [SAJJACHOLAPUNT-2014], [PALCU-2017]; above the fold they can hurt tasks [DJAMASBI-2012]; trust effect is indirect [CYR-2009] | A genuine face looking at the message, away from task areas |
| "Faces attract attention to empty zones." | Faces did not raise the number of people looking at low-attention areas [DJAMASBI-2012] | Place content where attention already is |
| "Stock photos destroy trust." | Generic stock is ignored [NIELSEN-2010]; marketplace stock trails own photos only slightly [MA-2019]; no trust penalty in a 2026 test [BANAWA-2026] | Decorative images waste pixels; genuine, informative ones earn attention |
| "Icons are a universal language." | Only home, print and search are near-universal [HARLEY-2014] | Label icons |
| "Chartjunk always hurts." | Data-encoding pictographs carry no cost [HAROZ-2015]; embellishment can aid recall [BATEMAN-2010] (small samples) | Decorate with the data, not around it |
| "Social proof always works." | Failed replication [BOHNER-2014]; descriptive norms of bad behavior backfire [CIALDINI-2003] | Real, dated, attributed proof; test it |
| "Low numbers backfire; stale dates hurt more than none." | Rests on one usability anecdote (NN/g, Cardello 2014) | Judgement: show proof only when it is substantial and current |
| "Perfect 5.0 ratings look fake." | An inference from observational data [SPIEGEL-2017] | Show the honest rating and count |
| "Stories before statistics always persuade best." | One meta-analysis [ZEBREGS-2015], contested by Braddock and Dillard 2016 and Xu 2023 | Medium-confidence ordering |
| "The decoy effect is a reliable pricing lever." | Weak or absent with realistic stimuli [FREDERICK-2014] | Never build a decoy; it is also manipulative |
| "Gamification boosts engagement." | Mixed, context-dependent, behavioral g = 0.25 and unstable in learning settings [SAILER-2020] | Only in learning and community tracks |
| "Users decide in 400 ms (Doherty threshold)." | The primary 1982 IBM text was never verified; only "sub-second response raised productivity" is reported | Use the 0.1 s, 1 s and 10 s limits [NIELSEN-1993] |
| "Micro-interactions should last 100 to 300 ms." | Common convention, no primary source found | A convention; decide by testing |
| "Magnetic buttons and spotlight cursors lift engagement." | No evidence found | Taste only |
| "No one will ever see a tooltip" (attributed to Archie Tse) | Wording not found in any primary text | Few readers interact [HOHMAN-2020] |
| "Bento is the default AI look; count-ups are tired; purple and green vibrate." | Unsourced practitioner judgment | Mark as Judgement in a spec |
| "Purple on dark is the AI-slop signature." | The primary source names purple gradients on white plus Inter (see `brand-distinctiveness.md`) | The tell is the gradient, the indigo default and Inter on any ground |
| "Wise's green rebrand caused its 34% growth." | Unspecified metric, no causal design | A documented example of leaving a category color, nothing more |
| "Typography and layout matter more than color" stated as a finding | Seckler, Opwis, Tuch 2015 could not be read; only [REINECKE-2013]'s complexity-over-colorfulness result supports a version of it | Complexity predicts appeal more than colorfulness |
