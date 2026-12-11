# Science: the evidence behind motion decisions

Every entry carries an ID (S1 to S47) that the other files cite. Each gives the full citation, what was actually
found, the limits, and the design rule it supports. The research dossier this file is built from was compiled on
11 December 2026 by seven research lenses, each checked by a fact-checker. Corrections from the fact-checkers are
applied here; where a checker could not open a source, the entry says so.

**How to read an entry.**
- **Type**: study (peer-reviewed experiment), meta (meta-analysis), review, convention (expert or vendor guidance,
  or a design paper with no controlled test), docs (standards, official library or browser docs).
- **Read**: full text, abstract only, or secondary (someone else's account of the paper).
- **Checked**: confirmed, partly (with the correction applied), or unchecked (no fact-checker opened it).
- **Rule**: the design rule the entry supports. A rule marked *inference* goes beyond what was tested; a rule marked
  *convention* has no experiment behind it. Neither may be presented to the project owner as evidence.

The folklore section at the end lists claims that circulate widely and that the agents must not repeat.

---

## 1. Attention: what pulls the eye

**S1. Motion onset captures attention; ongoing motion does not.**
- Citation: R. A. Abrams and S. E. Christ, "Motion onset captures attention", Psychological Science 14(5):427 to
  432, 2003. DOI 10.1111/1467-9280.01458.
- Found: in three visual-search experiments, an item that had just started moving was found with no cost from extra
  distractors (the signature of capture) and showed inhibition of return. Letters already in motion among static
  letters gave no advantage.
- Limits: simple lab displays. Contested: see S2. A 2017 rebuttal by Smith and Abrams was not checked.
- Type: study. Read: abstract. Checked: confirmed.
- Rule: in lab displays, one onset is a cue; on the web, spend one arrival (a new object appearing) per screen, not
  the start of motion (*inference*, see S2). A loop that keeps running stops guiding the eye but still costs attention
  and battery.

**S2. Smooth motion onset may not capture at all.**
- Citation: M. M. Sunny and A. von Mühlenen, "Motion onset does not capture attention when subsequent motion is
  smooth", Psychonomic Bulletin and Review 18(6):1050 to 1056, 2011. https://wrap.warwick.ac.uk/39951
- Found: onset captured attention when the moving item was redrawn 8 or 17 times a second, not at 33 or 100. The
  authors favor a general "unique event" account over a special role for motion onset.
- Type: study. Read: abstract (re-opened 11 December 2026). Checked: confirmed.
- Rule: do not cite S1 as support for onset capture on the web: web motion at 60 fps is the smooth case, where onset
  did not capture. If anything pulls the eye, it is a new object or event appearing (an arrival), not the start of
  motion (*inference*).

**S3. Moving icons are noticed better than color or shape changes, especially at the edge of vision; traveling
motion distracts most.**
- Citation: L. Bartram, C. Ware and T. Calvert, "Moticons: detection, distraction and task", International Journal of
  Human-Computer Studies 58(5):515 to 545, 2003. DOI 10.1016/S1071-5819(03)00021-1.
- Found: color targets were missed 6% of the time near the center and 25% in the far periphery; motion targets under
  2% in both. Distraction depended more on the type of motion than its speed: blink least, then linear, then zoom,
  then travel across the screen. The least distracting cues were slow blink and slow linear motion; the authors call
  slow linear motion "a good compromise".
- Limits: 12 paid students in Experiment 1, 16 by 16 px icons, early-2000s displays, notification icons during text
  editing and games. The far-field detection time (1.78 s against 0.92 s) holds only for the low-amplitude condition
  of Experiment 1B, which the authors call puzzling. Their account of zoom (it "probably" reads as a sudden onset) is
  hedged. Slow drift of a large background layer was never tested.
- Type: study. Read: full text. Checked: confirmed with nuances.
- Rule: near reading text, motion should be slow and simple; anything that travels across copy (a marquee, particles
  flying past) is the most distracting kind. Peripheral motion is noticed whether you want it or not.

**S4. Looming (approaching) objects capture attention, most strongly from the periphery and on a collision path.**
- Citations: S. L. Franconeri and D. J. Simons, "Moving and looming stimuli capture attention", Perception and
  Psychophysics 65(7):999 to 1010, 2003. J. Y. Lin, S. L. Franconeri and J. T. Enns, "Objects on a collision path with
  the observer demand attention", Psychological Science 19(7):686 to 692, 2008.
- Found: looming and some lateral motion captured attention; receding motion did not in the 2003 study (a later
  study with stereo cues found it could).
- Type: study. Read: abstract. Checked: unchecked.
- Rule: a scale-up "arrival" is a strong cue; spend it once and never on trust or safety messages, where approach can
  read as threat (*inference*). Large scaling is also a vestibular trigger (S46; `safety-performance.md` section 2).

**S5. The periphery detects motion it cannot resolve.**
- Citation: S. P. McKee and K. Nakayama, "The detection of motion in the peripheral visual field", Vision Research
  24(1):25 to 32, 1984.
- Found: the smallest detectable motion was smaller than the smallest resolvable detail at every location tested.
- Type: study. Read: abstract. Checked: unchecked.
- Rule: you cannot hide motion in the margins; keep ambient amplitude and contrast low.

**S6. Surprise attracts gaze.**
- Citations: L. Itti and P. Baldi, "Bayesian surprise attracts human attention", Vision Research 49(10):1295 to 1306,
  2009. P. Baldi and L. Itti, "Of bits and wows", Neural Networks 23(5):649 to 666, 2010.
- Found: Itti and Baldi 2009 abstract: 72% of gaze shifts went to locations more surprising than average, 84% for
  regions selected by all observers (video clips; eight naive observers, each watching about half of 50 clips, per
  its methods). The 2010 follow-up: a surprise metric predicted gaze better than chance and intensity contrast (area
  under the curve about 0.7, against about 0.8 between observers, 0.6 for intensity, 0.5 chance; two datasets of 8
  naive observers each).
- Limits: video clips watched freely in a lab; small observer groups; gaze, not memory or understanding.
- Type: study. Read: abstract and methods (2009, opened at PMC2782645, 11 December 2026) and the 2010 follow-up.
  Checked: confirmed (an earlier check had read only the 2010 paper and missed the 2009 figures).
- Rule: one surprising transformation at the story's peak earns attention; repeated surprise stops being surprising
  by definition (a logical point, not a measured one).

## 2. Perception failures: what people miss

**S7. Change blindness.**
- Citation: R. A. Rensink, J. K. O'Regan and J. J. Clark, "To see or not to see: the need for attention to perceive
  changes in scenes", Psychological Science 8(5):368 to 373, 1997.
- Found: with a brief blank between two versions of a scene, observers often looked at the changing object without
  seeing the change.
- Type: study. Read: abstract. Checked: unchecked.
- Rule: a change made across a cut, a flash, a reload or a fast scroll jump is likely to be missed. If a change
  matters, animate it where it happens.

**S8. Inattentional blindness.**
- Citation: D. J. Simons and C. F. Chabris, "Gorillas in our midst", Perception 28:1059 to 1074, 1999.
- Found: people busy with a demanding task often missed a salient unexpected event. No miss rate is quoted here
  because none was verified.
- Type: study. Read: abstract. Checked: unchecked.
- Rule: a reader following a scrubbed scene is likely to miss a second thing happening elsewhere (*inference*).

## 3. Grouping, tracking and pacing

**S9. Only one common-fate group at a time.**
- Citation: B. R. Levinthal and S. L. Franconeri, "Common-fate grouping as feature selection", Psychological Science
  22(9):1132 to 1137, 2011. DOI 10.1177/0956797611418346.
- Found: searching for one group moving together among other such groups was inefficient; the authors suggest seeing
  several groups at once may be an illusion.
- Limits: the evidence is about search efficiency; "run one moving group at a time" is an extrapolation.
- Type: study. Read: abstract. Checked: confirmed.
- Rule: items that move together read as one; run one such group at a time (*inference*).

**S10. People track about four independent objects.**
- Citation: Z. W. Pylyshyn and R. W. Storm, "Tracking multiple independent targets", Spatial Vision 3(3):179 to 197,
  1988. The "about four" figure comes from later research summarizing this paper.
- Type: study. Read: secondary. Checked: unchecked.
- Rule: never ask the eye to follow more than a few independently moving things.

**S11. Staggering tracked objects does not help and can hurt.**
- Citation: F. Chevalier, P. Dragicevic and S. Franconeri, "The not-so-staggering effect of staggered animated
  transitions on visual tracking", IEEE TVCG 20(12):2241 to 2250, 2014. DOI 10.1109/TVCG.2014.2346424.
- Found: simulations suggested staggering reduces crowding, but its measured effect on tracking was negligible or
  negative; the authors point to lost common-motion grouping and lost predictability of start times.
- Type: study. Read: abstract and secondary. Checked: unchecked (source blocked during checking).
- Rule: stagger is a style choice, never a comprehension aid; do not stagger things the reader must track.

**S12. Slow-in slow-out pacing gives the most accurate tracking.**
- Citation: P. Dragicevic, A. Bezerianos, W. Javed, N. Elmqvist and J.-D. Fekete, "Temporal distortion for animated
  transitions", CHI 2011, pp. 2009 to 2018. DOI 10.1145/1978942.1979233.
- Found: 12 paid students tracked one dot among distractors in 1 s transitions (60 Hz, 16 px dots, 800 by 800 area).
  Mean error: slow-in slow-out 0.28, constant speed 0.49, adaptive 0.63, fast-in fast-out 0.65. Only slow-in slow-out
  and constant speed differed significantly from each other and from the rest. The authors explain the gain by
  predictability: the eye's pursuit needs about 100 ms to lock on, about 100 ms to notice a stop and about 100 ms to
  brake. A third principle (minimize speed changes) is offered conditionally, as a possibility for further work.
- Limits: one target at a time, point clouds, one duration, viewers started each transition themselves.
- Type: study. Read: full text. Checked: partly.
- **Which curve was tested.** A symmetric quadratic ease-in-out, equivalent to GSAP `power1.inOut`. Material's
  asymmetric standard curve `cubic-bezier(0.4, 0, 0.2, 1)` was not tested and is not supported by this study.
- Rule: anything the eye must follow uses a symmetric ease-in-out: `power1.inOut` (tested); `power2.inOut` is a
  steeper symmetric curve, *inference*.

**S13. Animated transitions between charts can improve tracking; simple staging helps, heavy staging hurts.**
- Citation: J. Heer and G. G. Robertson, "Animated transitions in statistical data graphics", IEEE TVCG 13(6):1240 to
  1247, 2007. DOI 10.1109/TVCG.2007.70539.
- Found: 24 professionals who use charts (10 female, 14 male, aged 26 to 62, mean 49.6), within subjects; 1.25 s
  transitions in Experiment 1 (tracking) and 2 s in Experiment 2 (estimating change).
  - Experiment 1: animation beat static cuts in every condition. Staged animation beat direct animation at p < .05
    only for zoom and filter; sort bars and bar-to-donut reached only the .10 level; for the scatter-plot timestep,
    staging was significantly worse.
  - Experiment 2: animation did not beat static everywhere (stacked bars showed no significant difference); for the
    donut, direct animation was significantly more accurate than staged.
  - Staged animation was preferred in most cases; both animations were preferred to static.
  - Most subjects laughed at the multi-stage stacked-bar transition. The authors: it is better to minimize
    unnecessary motion than to stage one thing at a time.
- Design principles proposed: keep intermediate frames valid, never reuse a mark for a different datum, group
  similar changes, minimize occlusion, use slow-in slow-out, prefer translation to rotation, stage complex changes,
  make transitions "as long as needed, but no longer". The paper warns that animation can imply causality that is not
  there. It reports Zongker and Salesin's advice to drop squash-and-stretch and exaggeration when motion is meant to
  inform, while keeping anticipation and staging.
- On "about 1 s": the paper quotes this from Robertson et al. 2002 (S14). Its own "a full second per stage" advice is
  stated for scatter plots.
- Limits: statistical graphics, lab, an older professional sample.
- Type: study. Read: full text. Checked: partly (significance corrected).
- Rule: animate a change between two states of the same thing; stage at most two steps; translation and scale, not
  rotation; never animate an implied cause the system does not have.

**S14. Simple transitions of about 1 second performed best in hierarchy views.**
- Citation: G. Robertson, K. Cameron, M. Czerwinski and D. Robbins, "Animated visualization of multiple intersecting
  hierarchies", Information Visualization 1(1):50 to 65, 2002, as reported in S13.
- Found: animated transitions improved time and satisfaction; simple transitions (translation not rotation) of about
  1 s gave the best performance, though preferences varied.
- Type: study. Read: secondary (via S13). Checked: confirmed as quoted.
- Rule: about 1 s for an explanatory transition the eye must follow; this is the origin of the figure.

**S15. Trend animation is enjoyable for presenting and the worst option for analysis.**
- Citation: G. Robertson, R. Fernandez, D. Fisher, B. Lee and J. Stasko, "Effectiveness of animation in trend
  visualization", IEEE TVCG 14(6):1325 to 1332, 2008. DOI 10.1109/TVCG.2008.125. IEEE VIS Test of Time award, 2018.
- Found: two groups of 18, 10 s animations. For analysis both static forms were much faster than animation; small
  multiples were more accurate (a main effect across both uses). For presentation animation was fastest but led to
  many errors. Participants enjoyed it but only slightly preferred it.
- Type: study. Read: full text. Checked: confirmed.
- Rule: introduce numbers with motion, then let them rest in a static state people can compare. For comparison, show
  static small multiples.

**S16. Animation is not automatically better.**
- Citation: B. Tversky, J. B. Morrison and M. Bétrancourt, "Animation: can it facilitate?", International Journal of
  Human-Computer Studies 57(4):247 to 262, 2002. DOI 10.1006/ijhc.2002.1017.
- Found: the evidence that animation beats static graphics was "not encouraging"; apparent wins came from unequal
  comparisons (more information or added interactivity). Two principles: **Congruence** (the form of the graphic
  matches the structure of the idea) and **Apprehension** (it must be easy to perceive and understand). People think
  of events as discrete steps; animations are fleeting while diagrams can be re-inspected. Possible exception:
  real-time reorientation in time and space; interactivity may help.
- Type: review. Read: abstract. Checked: confirmed.
- Rule: every motion must be congruent with what it explains; long continuous processes are better cut into steps
  the reader paces.

**S17. Instructional animation has a medium overall advantage over static pictures, larger when representational.**
- Citation: T. N. Höffler and D. Leutner, "Instructional animation versus static pictures: a meta-analysis",
  Learning and Instruction 17(6):722 to 738, 2007. DOI 10.1016/j.learninstruc.2007.09.013.
- Found: 26 studies, 76 comparisons, d = 0.37 (95% CI 0.25 to 0.49), which the authors call medium. Representational
  animation d = 0.40; highly realiztic or video-based d = 0.76.
- Limits: instructional settings. Later meta-analyses are said to report smaller effects, but their values were not
  verified, so none is quoted.
- Type: meta. Read: abstract. Checked: partly.
- Rule: motion helps when it represents the thing being learned, not when it decorates it.

**S18. Multimedia learning principles that bear on motion.**
- Citation: R. E. Mayer, "Research-based principles for designing multimedia instruction", in C. E. Overson et al.
  (eds.), *In Their Own Words*, Division 2, American Psychological Association, 2023 (medians from Mayer's 2021
  meta-analysis).
- Found (median d): coherence, cut extraneous material, 0.86 (18 of 19 tests); signalling, cue what matters, 0.70
  (visual signalling 0.71), strongest when used sparingly with complex material; spatial contiguity, words next to the
  graphic they describe, 0.82; segmenting, learner-paced segments rather than a continuous unit, 0.67; redundancy,
  adding on-screen text to narrated graphics, 0.10.
- Limits: lab learning with transfer tests, not marketing pages.
- Type: meta (author summary). Read: full text. Checked: confirmed by the research fact-checker; a second check could
  not open the source PDF (404), so re-open it before quoting these effect sizes to the project owner.
- Rule: cut decorative motion (coherence); one cue per screen (signalling); captions beside the part of the visual
  they describe; let the reader pace each step (segmenting).

**S19. Animated viewpoint changes help people build a mental map.**
- Citation: B. B. Bederson and A. Boltman, "Does animation help users build mental maps of spatial information?",
  InfoVis 1999 (UMD tech report CS-TR-3964, 1998). Title quoted verbatim.
- Found: animation improved reconstruction of a zoomable information space without slowing tasks.
- Type: study. Read: abstract. Checked: unchecked.
- Rule: a camera move from overview to detail (scale and translate, no rotation) keeps the reader oriented.

## 4. Time budgets

**S20. Three time constants for interactive graphics.**
- Citation: S. K. Card, G. G. Robertson and J. D. Mackinlay, "The information visualizer, an information workspace",
  CHI 1991.
- Found: the screen must be repainted at least every 0.1 s to keep the illusion of animation; animations take about
  a second (much shorter loses object constancy, much longer bores); a unit task takes about 10 s (5 to 30).
- Limits: the 0.1 s figure is a **repaint rate**, not a feedback deadline. The 1 s figure is design judgement.
- Type: convention. Read: full text (time-constants section). Checked: confirmed.
- Rule: about 1 s for a transition the eye must follow.

**S21. Response-time limits.**
- Citation: J. Nielsen, "Response times: the 3 important limits", Nielsen Norman Group, 1993, updated 2014.
- Found: 0.1 s feels instantaneous; 1 s keeps the flow of thought; 10 s holds attention, beyond which show progress.
  It synthesises Miller 1968 and Card et al. 1991.
- Type: convention. Checked: confirmed by use across lenses.
- Rule: feedback to a press starts within 0.1 s. This, not S20, is the source of the feedback figure.

**S22. UI animation durations.**
- Citations: P. Laubheimer, "Executing UX animations: duration and motion characteristics", Nielsen Norman Group,
  9 February 2020. A. Harley, "Animation for attention and comprehension", Nielsen Norman Group, 21 September 2014.
- Found: most UI animation runs 100 to 500 ms; animations are "far more common" too long than too short; about
  100 ms for toggles, 200 to 300 ms for large changes such as modals, 400 ms only for big moves on large screens;
  entrances slightly longer than exits; the more often seen, the shorter. Harley: for cause and effect, motion starts
  within 0.1 s of the action; repeated animations are roadblocks; in the periphery, slow fades without travel are
  less distracting.
- Type: convention. Checked: confirmed.
- Rule: UI motion 100 to 500 ms, tuned by distance and frequency.

**S23. Material Design 1 durations and curves (archived).**
- Citation: Google, Material Design (version 1), "Duration and easing", https://m1.material.io/motion/duration-easing.html
- Found: mobile transitions about 300 ms; large full-screen up to about 375 ms; over 400 ms may feel slow; entering
  225 ms, leaving 195 ms; desktop 150 to 200 ms. Standard `cubic-bezier(0.4, 0.0, 0.2, 1)`, deceleration
  `cubic-bezier(0.0, 0.0, 0.2, 1)` for entering, acceleration `cubic-bezier(0.4, 0.0, 1, 1)` for leaving.
- Limits: the page says it is no longer maintained. Material 3 token values were never retrieved; quote none.
- Type: convention. Checked: confirmed.
- Rule: entrances decelerate and exits are slightly shorter (convention). Material 1's accelerating exit is a
  convention the template canon does not adopt: `.claude/skills/frontend-design-system/references/08-interaction-and-states.md`
  section 9 eases out on exit too, and MO10(a) follows the canon.

**S24. Springs set by perceptual duration and bounce.**
- Citation: Apple, "Animate with springs", WWDC23 session 10158. https://developer.apple.com/videos/play/wwdc2023/10158/
- Found: mass 1, stiffness (2π / duration)²; bounce 0 is critically damped and the recommended default; about 0.15
  brisk, about 0.3 noticeably bouncy, above about 0.4 may feel exaggerated; bounce ranges from -1 to 1 (negative is a
  flattened spring); springs carry the gesture's release velocity, which an ease curve cannot; do not hold the next
  change until the spring settles.
- Limits: the conversion equations, damping included, appear on the session's on-screen code listing ("Spring
  Parameter Conversion"); they are not narrated. Copy them from the session, not from this file.
- Type: convention (vendor docs). Checked: confirmed (re-opened 11 December 2026).
- Rule: pointer- and gesture-driven motion uses springs, bounce 0 by default. Where a bounce is wanted, 0.1 to 0.3
  (the range in `.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9, inside
  Apple's "above about 0.4 may feel exaggerated"); never on an element that carries a value.

**S25. Progress indicators change how long a wait feels.**
- Citations: C. Harrison, B. Amento, S. Kuznetsov and R. Bell, "Rethinking the progress bar", UIST 2007, pp. 115 to
  118. C. Harrison, Z. Yeo and S. Hudson, "Faster progress bars", CHI 2010.
- Found: behavior of the bar changed perceived duration at equal real duration; backward-moving ribbing felt faster.
- Type: study. Read: abstract and secondary. Checked: unchecked. Direction only; no magnitudes are quoted.
- Rule: a real progress value, never a fake one; a preloader is a wait to shorten, not a stage to fill.

## 5. First impressions

**S26. Visual appeal of static screenshots is judged in 50 ms.**
- Citation: G. Lindgaard, G. Fernandes, C. Dudek and J. Brown, "Attention web designers: you have 50 milliseconds to
  make a good first impression!", Behavior and Information Technology 25(2):115 to 126, 2006.
  DOI 10.1080/01449290500330448.
- Found: three studies rated the visual appeal of static homepage images; Studies 1 and 2 at 500 ms (Study 2 added
  seven design dimensions), Study 3 compared 50 ms with 500 ms. Ratings correlated highly (Tuch et al. report r = .97,
  .98 and .97).
- Limits: the primary paper was paywalled; the design and r values come through Tuch et al. 2012, and the sample
  sizes and the exact design of Study 3 (groups or repeated trials) are not settled. It measured appeal ratings only:
  not trust, usability, leaving, conversion or motion.
- Type: study. Read: abstract and secondary. Checked: partly.
- Rule: the first static frame must already look finished before any motion plays (*inference*: the study rated
  static screenshots, not animated or loading heroes).

**S27. Visual complexity is judged within 17 ms; low complexity and high typicality are liked most.**
- Citation: A. N. Tuch, E. E. Presslaber, M. Stöcklin, K. Opwis and J. A. Bargas-Avila, "The role of visual
  complexity and prototypicality regarding first impression of websites", International Journal of Human-Computer
  Studies 70(11):794 to 811, 2012. DOI 10.1016/j.ijhcs.2012.06.003.
- Found: Study 1, n = 59 (mostly psychology undergraduates), 119 real-site screenshots at 50, 500 or 1000 ms between
  subjects. Study 2, n = 82, 17, 33 and 50 ms. Complexity affected appeal at 17 ms; prototypicality was already
  significant at 17 ms but weaker, and caught up by 33 to 50 ms. Low complexity with high prototypicality was rated
  most appealing. A noise mask followed each stimulus.
- Limits: static screenshots, student sample, aesthetic ratings only.
- Type: study. Read: full preprint. Checked: confirmed.
- Rule: a busy hero frame (particles, assembling bento, a loader) is likely to be penalized before any motion can help;
  the first frame is simple and recognizably "a site of this kind" (*inference*: static screenshots were rated, not
  animated or loading states).

**S28. Typicality and novelty: most advanced, yet acceptable.**
- Citation: P. Hekkert, D. Snelders and P. C. W. van Wieringen, "Most advanced, yet acceptable", British Journal of
  Psychology 94:111 to 124, 2003. Also R. Reber, N. Schwarz and P. Winkielman, "Processing fluency and aesthetic
  pleasure", Personality and Social Psychology Review 8(4):364 to 382, 2004.
- Found: typicality and novelty jointly predicted preference while suppressing each other (replications mixed). The
  fluency review argues the easier something is to process, the more it is liked.
- Type: study and review. Read: abstract. Checked: unchecked.
- Rule: spend novelty in one signature moment inside a typical, readable frame.

## 6. Scroll, narrative and parallax

**S29. Narrative visualization design space.**
- Citation: E. Segel and J. Heer, "Narrative visualization: telling stories with data", IEEE TVCG (InfoVis 2010).
- Found: from 58 examples, seven genres and a set of tactics: establishing shot, "consistent visual platform",
  progress bar, highlighting by color, motion, framing, size and audio, and transition guidance (animated
  transitions, object continuity, camera motion) to move between scenes without disorienting. The martini-glass
  structure starts author-driven and opens to exploration.
- Type: study (qualitative). Read: full text. Checked: unchecked.
- Rule: a story page needs an establishing frame, a progress cue and transitions that keep one object continuous.

**S30. What shapes engagement in scrolling stories.**
- Citation: S. McKenna, N. Henry Riche, B. Lee, J. Boy and M. Meyer, "Visual narrative flow", Computer Graphics Forum
  36(3) (EuroVis 2017):377 to 387. DOI 10.1111/cgf.13195.
- Found: 80 published stories gave seven flow factors. Crowdsourced study, N = 240, 14-item engagement scale:
  versions with visuals beat text only; animated transitions beat static (p < .001, effects small); steppers scored
  slightly higher than scrollers, not significantly. Two small exploratory studies with mixed scroller preference.
- Limits: self-reported engagement, one story, possible novelty effect.
- Type: study. Read: full text. Checked: confirmed.
- Rule: spend effort on transition quality and visual feedback, not on the choice of scroll versus step.

**S31. Scrollytelling and recall, comprehension and engagement.**
- Citations: P. Schneiders, "What remains in mind? Effectiveness and efficiency of explainers at conveying
  information", Media and Communication 8(1):218 to 231, 2020. G. G. Méndez and J. Such, "Scrollytelling as an
  alternative format for privacy policies", CHI 2026, arXiv 2603.04367. D. Zdanovic, T. J. Lembcke and T. Bogers,
  "The influence of data storytelling on the ability to recall information", CHIIR 2022, pp. 67 to 77.
- Found: Schneiders (N = 381, German sample, one topic): scrollytelling and video gave more recall than audio and in
  part text; per minute, text was most efficient. Méndez and Such (N = 454): scrollytelling matched other formats on
  comprehension, raised engagement and clarity, lowered cognitive load against plain text; trust inconclusive.
  Zdanovic (94 analysed): storytelling charts against plain charts, no recall difference; it has no motion or scroll
  condition and is not a scrollytelling study.
- Type: study. Checked: confirmed.
- Rule: claim engagement and parity, never "scrollytelling improves understanding". Recall evidence is mixed.

**S32. Scrolljacking disorients.**
- Citation: S. Paul, "Scrolljacking 101", Nielsen Norman Group, 6 August 2023.
  https://www.nngroup.com/articles/scrolljacking-101/
- Found (qualitative testing, participant count not reported; tested: BBC News, Therabody, Crypto.com, Reachdesk, UT
  Austin; Apple shown as an example only, re-opened 11 December 2026): most participants were at least mildly disoriented; some refreshed or left; long scrolljacks read as bugs;
  task-focused people were least tolerant; the worst case altered scroll rate or direction while text had to be read;
  mobile was worse; sticky navigation helped recovery; on Crypto.com every participant who visited was disoriented.
- Tolerated when: short; progressively disclosing relevant information; low on text (Therabody's horizontal
  scrolljack had no text to read and caused minimal frustration; BBC's tolerated case was a horizontal overlay); a
  visible change after one or two scroll interactions; mixed with normal scrolling; used below the fold to highlight a
  key call to action; with exploring rather than task-driven readers.
- Recommendations: only for clear value; test the scroll rate; never change direction unexpectedly; keep important
  text out; avoid it on mobile (a mobile-specific build is usually not worth the cost).
- Corrections applied: "tolerated scrolljacks stayed vertical" is wrong; horizontal low-text cases were tolerated,
  though horizontal motion risks disorientation. The sentence "scrolljacking leads to more user pain than benefits"
  opens the article's best-practice section, not its conclusion.
- Type: study (qualitative). Checked: partly.
- Rule: link animation to scroll, never take over scroll speed or direction; any pinned beat is short, low on text,
  below the fold, with the navigation reachable, and absent on phones.

**S33. Scroll fading.**
- Citation: S. Paul, "Scroll fading 101", Nielsen Norman Group, 8 December 2023.
- Found (qualitative; Apple, Crypto.com, Reachdesk, MagicLinks, Cigna, UT Austin): re-animating content each time it
  is passed annoyed people; people scrolled past slow fades before they finished; content not yet faded in gave an
  illusion that the page had ended; text and images fading together competed. The article cites prior research that
  a scroll fade over 500 ms is perceived as too slow; that figure is not this study's finding.
- Recommendations: animate once; test fade-in rates of 100 to 400 ms (a range to test, not a tested result); one
  element type at a time; avoid on mobile.
- Type: study (qualitative). Checked: confirmed.
- Rule: reveals play once, are short, and never leave the next section looking empty.

**S34. Parallax: indifference and concrete problems.**
- Citation: K. Sherwin, "What parallax lacks", Nielsen Norman Group, 20 January 2019.
- Found: most people were indifferent; fast scrollers skipped animated text; slow effects left blank screens; text
  that moves with scroll is harder to read and can cause nausea; movement reads as advertising. Apple added Reduce
  Motion in a 2013 iOS 7 update after the parallax animations for task switching made many people dizzy or sick
  (re-opened 11 December 2026).
- Recommendations: restraint; background or peripheral imagery only; visible in-page navigation; leave elements in
  their final state rather than replaying on scroll-up.
- Type: study (qualitative) and convention. Checked: confirmed.
- Rule: parallax is atmosphere on background imagery, never on reading text.

**S35. Parallax adds affect, not usability.**
- Citations: D. Frederick, J. Mohler, M. Vorvoreanu and R. Glotzbach,
  "The effects of parallax scrolling on user experience in web design", Journal of Usability Studies 10(2), 2015 (Purdue thesis by D. Frederick). R. Wang and
  S. S. Sundar, "How does parallax scrolling influence user experience? A test of TIME", International Journal of
  Human-Computer Interaction 34(6):533 to 543, 2018. DOI 10.1080/10447318.2017.1373457.
- Found: Frederick (N = 86, two otherwise identical sites): no significant difference in usability, satisfaction,
  enjoyment or visual appeal; the parallax site was rated more fun. Whether "more professional-looking" was also
  significant is disputed: two fact-checks found it in the thesis abstract, a third did not. The journal volume and
  pages were not verified. Wang and Sundar (N = 295, 2 by 2 online experiment): parallax raised engagement through
  perceived coolness and vividness and through natural mapping and ease of use; engagement improved attitudes.
- Type: study. Read: abstracts. Checked: partly.
- Rule: spend parallax on brand moments where "cool" is the job; it buys no task performance.

**S36. Practitioner scroll rules.**
- Citations: M. Bostock, "How to scroll", 3 November 2014, https://bost.ocks.org/mike/scroll/ . R. Samora, "How to
  implement scrollytelling with six different libraries", The Pudding, January 2017.
- Found: prefer scrolling to clicking; keep scroll fast, incremental and reversible; time-based transitions fired at
  a threshold are fine if interruptible; some content always scrolls normally; avoid autoplay on enter; keep keyboard
  and history working. The Pudding: a sticky graphic with text steps as triggers, observing scroll without altering
  it; calls scrolljacking bad practice.
- Type: convention (expert articles). Checked: unchecked.
- Rule: the sticky-graphic-with-steps model is the default scroll story.

## 7. Engagement psychology

**S37. Peak-end and duration neglect.**
- Citations: D. Kahneman, B. L. Fredrickson, C. A. Schreiber and D. A. Redelmeier, "When more pain is preferred to
  less: adding a better end", Psychological Science 4(6):401 to 405, 1993. B. L. Fredrickson and D. Kahneman,
  "Duration neglect in retrospective evaluations of affective episodes", Journal of Personality and Social Psychology
  65(1):45 to 55, 1993.
- Found: 32 male university students; a 60 s cold-water trial at about 14 °C against the same trial plus 30 s while
  the water rose to about 15 °C; 22 of 32 (69%) chose to repeat the longer trial. Earlier work cited: peak and end
  discomfort explained 94% of variance in global ratings, duration added about 3% (this earlier-work figure was not
  re-checked against its own source; do not quote it to the project owner until it is). Duration of film clips had small
  effects on remembered evaluation.
- Limits: lab pain, small all-male sample.
- Type: study. Read: full text. Checked: confirmed.
- Rule: design one peak and an ending; the remembered page may lean on both (*inference*: lab pain, applied to a web
  page; see S38).

**S38. Peak-end in interfaces is equivocal.**
- Citations: A. Cockburn, P. Quinn and C. Gutwin, "Examining the peak-end effects of subjective experience", CHI 2015.
  C. Gutwin et al., "Peak-end effects on player experience in casual games", CHI 2016.
- Found: in form-filling interfaces the predicted preference appeared in only one of three conditions (secondary).
- Type: study. Read: secondary. Checked: unchecked.
- Rule: design for a peak and an end, but promise no measurable gain from it.

**S39. Curiosity from an information gap.**
- Citations: G. Loewenstein, "The psychology of curiosity", Psychological Bulletin 116(1):75 to 98, 1994. M. J. Kang
  et al., "The wick in the candle of learning", Psychological Science 20(8):963 to 973, 2009.
- Found: curiosity arises from a noticed gap in knowledge (Loewenstein, abstract only). Kang et al. (n = 19 fMRI,
  40 trivia questions): curiosity was an inverted U of confidence, peaking near P = 0.5; it correlated with caudate
  activity; anticipatory pupil dilation was higher for high against middle curiosity (d = 0.23; middle against low
  was not significant); curiosity predicted later recall of answers first guessed wrong; people spent tokens or
  waiting time to see answers.
- Limits: small Caltech samples, trivia, authors call it exploratory.
- Type: study. Read: full text (Kang). Checked: confirmed.
- Rule: pose one question the reader half knows, then close it on scroll; never withhold what they need to decide.

**S40. Zeigarnik does not replicate; resumption does.**
- Citation: R. Ghibellini and B. Meier, "Interruption, recall and resumption: a meta-analysis of the Zeigarnik and
  Ovsiankina effects", Humanities and Social Sciences Communications 12, 2025. DOI 10.1057/s41599-025-05000-w.
- Found: no memory advantage for interrupted tasks; a general tendency to resume them.
- Type: meta. Read: abstract. Checked: confirmed.
- Rule: an edge peek of the next scene may invite resuming (*inference*: the meta-analysis concerns interrupted tasks,
  not page previews); do not claim open loops are remembered better.

**S41. Goal gradient.**
- Citation: R. Kivetz, O. Urminsky and Y. Zheng, "The goal-gradient hypothesis resurrected", Journal of Marketing
  Research 43:39 to 58, 2006.
- Found: effort rose as a reward neared; a 12-stamp card with 2 pre-filled stamps was finished faster than a plain
  10-stamp card; effort depended on the proportion of distance remaining.
- Type: study. Read: full text abstract. Checked: confirmed.
- Rule: a progress rail may pull a reader toward the end (*inference*: stamp cards and purchases, applied to reading);
  it must never misstate the remaining length.

**S42. Narrative transportation.**
- Citations: M. C. Green and T. C. Brock, "The role of transportation in the persuasiveness of public narratives",
  Journal of Personality and Social Psychology 79(5):701 to 721, 2000. T. van Laer et al., "The extended
  transportation-imagery model", Journal of Consumer Research 40(5):797 to 817, 2014 (132 effect sizes from 76
  articles).
- Found: absorption in a story raised story-consistent beliefs and reduced counter-arguing, even when labeled
  fiction.
- Type: study and meta. Checked: van Laer confirmed; Green and Brock sample sizes unchecked.
- Rule: because story lowers scrutiny, every motion story must be literally true; illustrative people are labeled.

**S43. Beauty, usability and trust.**
- Citations: M. Kurosu and K. Kashimura, "Apparent usability vs. inherent usability", CHI 95 Companion, pp. 292 to
  293. N. Tractinsky, "Aesthetics and apparent usability", CHI 1997. A. N. Tuch, R. Roth, K. Hornbæk, K. Opwis and
  J. A. Bargas-Avila, "Is beautiful really usable?", Computers in Human Behavior 28(5):1596 to 1607, 2012.
  M. Seckler et al., "Trust and distrust on the web", Computers in Human Behavior 45:39 to 50, 2015.
- Found: apparent usability correlated with beauty (.589, 252 raters; .921 in Israel, n = 104). In actual use (Tuch
  2012), aesthetics did not change perceived usability, while poor usability lowered post-use beauty ratings through
  frustration. Seckler: distrust came mostly from design and structural problems such as layout and pop-ups.
- Type: study. Checked: Kurosu and Tractinsky confirmed; Tuch 2012 (CHB) abstract only.
- Rule: motion polish cannot cover friction; a janky peak costs the beauty it was meant to add.

**S44. Dark patterns.**
- Citations: A. Mathur et al., "Dark patterns at scale: findings from a crawl of 11K shopping websites", Proc. ACM HCI
  (CSCW) 2019, arXiv 1907.07032. C. M. Gray et al., "The dark (patterns) side of UX design", CHI 2018. A. Mathur,
  M. Kshirsagar and J. Mayer, "What makes a dark pattern... dark?", CHI 2021.
- Found: 1,818 instances on 1,254 of about 11K sites (about 11.1%); 183 sites with outright deceptive messages; 22
  third parties sell them. Most common types: low-stock messages 632, countdown timers 393, activity messages 313;
  157 deceptive countdown timers on 140 sites. Gray: five strategies (nagging, obstruction, sneaking, interface
  interference, forced action) from 118 artifacts. Mathur 2021: 20 papers, 19 definitions, no single one.
- Type: study. Checked: confirmed with the most-common correction applied.
- Rule: motion never fakes scarcity, urgency or activity, never pulses a call to action to nag, never animates the
  option that suits the business while muting the alternative.

## 8. Vestibular and depth

**S45. Vestibular dysfunction prevalence.**
- Citation: Y. Agrawal, J. P. Carey, C. C. Della Santina, M. C. Schubert and L. B. Minor, "Disorders of balance and
  vestibular function in US adults", Archives of Internal Medicine 169(10):938 to 944, 2009.
- Found: NHANES 2001 to 2004, n = 5,086 adults aged 40 and over; 35.4% (about 69 million) had vestibular dysfunction
  on a modified Romberg test of standing balance on firm and compliant surfaces.
- Limits: a clinical balance test at one time point in people over 40. Age breakdowns were not in the abstract. It is
  a vestibular prevalence measure, **not a measure of sensitivity to on-screen motion**; the abstract does not mention
  visual or screen motion.
- Type: study. Read: abstract (re-opened through PubMed E-utilities, 11 December 2026). Checked: confirmed.
- Rule: balance dysfunction on a clinical test is common in US adults over 40 (35.4%). No figure exists for
  sensitivity to on-screen motion. Design the reduced-motion path as a real second storyboard because getting it wrong
  is costly for those affected (convention).

**S46. Visually induced motion sickness.**
- Citation: B. Keshavarz, B. E. Riecke, L. J. Hettinger and J. L. Campos, "Vection and visually induced motion
  sickness: how are they related?", Frontiers in Psychology, 2015. DOI 10.3389/fpsyg.2015.00472.
- Found: visually induced motion sickness resembles motion sickness with little or no physical movement; whether
  felt self-motion is required is open.
- Type: review. Read: summary. Checked: unchecked. No field-of-view dose figures were verified.
- Rule: large moving visual fields with a still body are the risk; the 40% of viewport limit in
  `safety-performance.md` is convention built on this mechanism, not a measured threshold.

**S47. Motion parallax is a depth cue.**
- Citation: B. Rogers and M. Graham, "Motion parallax as an independent cue for depth perception", Perception 8,
  1979. DOI 10.1068/p080125.
- Found: relative image motion alone produced reliable depth, scaled to displacement.
- Type: study. Read: abstract. Checked: unchecked.
- Rule: small differential motion is enough for depth; large displacement adds risk, not depth.

## 9. Cartoon principles

- **B.-W. Chang and D. Ungar, "Animation: from cartoons to the user interface", UIST 1993, pp. 45 to 55**
  (convention, design paper with no evaluation with people). Solidity (no teleporting, motion blur, animated arrival and
  departure), exaggeration (anticipation), reinforcement (slow in and out, arcs, follow-through). An object that
  jumps more than about half its size per frame stops reading as one moving object; add a smear or slow it.
- **J. Lasseter, "Principles of traditional animation applied to 3D computer animation", SIGGRAPH 1987** lists 11
  principles, not 12 (solid drawing is absent).
- Rule: borrow solidity, timing, anticipation, staging and slow in and out; keep squash-and-stretch and exaggeration
  off anything that carries information (S13).

---

## Folklore and unverified claims: never repeat these

| Claim | Status | What is actually supported |
|---|---|---|
| "Visitors decide to stay or leave in 50 ms"; "trust forms in 50 ms" | Folklore | Static visual appeal is rated consistently at 50 ms (S26) |
| "A third of web visitors get sick from animation"; "by 40, over 35% have had vestibular dysfunction" | Folklore (web.dev rewords Agrawal) | 35.4% of US adults over 40 showed balance dysfunction on one test (S45) |
| "28.4% have motion sensitivity"; "5% to 30% turn on reduced motion" | Unverified | No primary figure exists; measure it on your own traffic (`safety-performance.md` section 7) |
| "Animation improves understanding" | Folklore | A medium effect for representational animation (S17); many wins were unequal comparisons (S16) |
| "Scrollytelling reliably raises engagement" or "improves understanding" | Unsupported | Engagement up against plain text, comprehension at parity, recall mixed (S30, S31) |
| "Stagger helps people follow" | Unsupported | Negligible or negative for tracking (S11) |
| "Animation increases conversion" | No study found | None in the dossier |
| "Smooth scroll feels premium" | No study found | Convention only |
| "Parallax improves the experience" | Contradicted | Fun and coolness, not usability (S34, S35) |
| "Ease-in-out feels natural because human arms move that way" | Analogy | The motor finding is real (Flash and Hogan 1985); the UI evidence is S12 |
| Material's standard curve is the tested slow-in slow-out | Wrong | The tested curve was symmetric quadratic (S12) |
| Card's 0.1 s is a feedback deadline | Misuse | It is a repaint rate; the feedback figure is Nielsen's (S20, S21) |
| "Smooth pursuit breaks at 20 (or 30) degrees per second, so cap motion at 800 px/s" | Unverified | No cited source; treat any speed cap as a design guess |
| "Cause and effect needs the reaction within 50 ms, never past 100 ms" (Michotte) | Unverified | The delay figures come from secondary sources the checker could not open |
| "Doherty threshold: 400 ms is a law" | Folklore name | A 1982 IBM report the checker could not open; direction only |
| "Disney's 12 principles all apply to UI" | Wrong | Lasseter lists 11; squash-and-stretch and exaggeration mislead on data (S13, section 9) |
| "1 s per stage" as a general finding | Over-generalized | About 1 s comes from Robertson 2002; per-stage advice was for scatter plots (S13, S14) |
| "Open loops are remembered better" (Zeigarnik) | Did not replicate | People tend to resume (S40) |
| "Fake activity messages are the most common dark pattern" | Wrong | Low-stock messages were most common (S44) |
| "Beauty makes things usable" | Half true | Apparent usability in ratings; in use, friction lowers beauty (S43) |
| "Peak-end guarantees better UX scores" | Unsupported in UI | Strong in lab pain studies, equivocal in interfaces (S37, S38) |
| "Motion onset captures attention, so animate things in to draw the eye" | Contested | Onset captured in a lab letter search (S1) but not when the following motion was smooth, as web motion is (S2) |
| "A marquee never competes because continuous motion does not capture attention" | Stretch | S1 is a letter-search lab result and is contested (S2); traveling motion distracts most (S3) |
| "Native CSS scroll animation costs 0.16 ms against 1 ms for JS" as a general benchmark | Over-generalized | One DevTools trace on one site under 6x throttling (`stack.md`) |
| "WCAG flags parallax above all other motion" | Overstated | Parallax is one named example of non-essential motion |
| "Animated scrolling to a target cuts task time and reading errors" | Low confidence | Klein and Bederson, CHI 2005 Extended Abstracts, seen only in summary; method unseen |
| "46.1% of people judge credibility by design look" | Unsupported | The cited page does not contain it; do not quote |
