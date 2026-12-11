# Combination engine

How to turn the option menus in this set into 2 or 3 strong, materially different candidates for one section,
component or screen, each justified by mechanism, in one pass. It is the working tool for design-director layer 6
("explore before choosing, in proportion to the task") and fills sections 6 and 10 of the design spec
(`.claude/skills/design-director/references/design-spec.md`).

Method sources: general morphological analysis and cross-consistency assessment [RITCHEY-2015] (after Zwicky 1969),
design space analysis with questions, options and criteria [MACLEAN-1991], morphological design spaces [CARD-1991],
parallel prototyping [DOW-2010] and side-by-side testing [TOHIDI-2006]. Full entries in `science-and-psychology.md`.

## 0. Precedence: project rules outrank research

The project's written rules and recorded owner decisions outrank every study and benchmark in this set
(design-director SKILL.md, "Precedence": the rule stands and the conflict goes to the owner-decision list). The written
rules are the design canon (`[CUSTOMIZE: path to your design-system canon]`), the marketing-site rules
(`[CUSTOMIZE: path to your marketing-site rules]`), `.claude/rules/hig-design-principles.md`, and every recorded owner
decision; section 2.9 is where a project lists them. The engine applies precedence in four ways:
1. **A value a written rule mandates is never struck, excluded or deleted.** Where research argues against it, the
   combination is marked **RULE-BOUND**: the rule is the default, the research is cited as the case for change, and
   the conflict is listed in the owner-decision list (`[CUSTOMIZE: path to the owner-decision list]`) with options and
   a recommendation.
2. **A value a written rule forbids is CLASH [R].**
3. **A candidate that departs from a mandate** may be presented only as a departure, flagged **U-rule (departs)**
   with the rule named in words and its owner-decision entry, and is never the recommended default until the owner
   rules.
4. **Which rule binds depends on the profile.** On MKT the marketing-site rules apply; on APP, DLG, ADM and CAP the
   design canon applies; `hig-design-principles.md` and recorded owner decisions that name no profile bind every
   profile. The same value can therefore be RULE-BOUND on one profile and CLASH [R] on another (for example a gradient
   heading that the marketing rules mandate and the canon forbids).

Rubric checks carry their own standing (`critique-rubric.md`, the Source column): only a check whose Source is
**Rule** is a written rule here. A check whose Source is **Ref** is a measured reference range, open to a justified
exception (for example C3 headline length and C5 words per viewport); a check whose Source is **Judgement** is the
rubric's design opinion (for example C9 gradient text and C10 a real artifact early). Read the standing from the
rubric itself before citing a check.

## Why 2 to 3 candidates

- Designers who built three prototypes in parallel before the first critique beat those who iterated one, on real
  click-through and on expert ratings, and produced more diverse work [DOW-2010].
- A single design shown alone is rated higher and criticized less than the same design shown among alternatives
  [TOHIDI-2006]: one candidate hides its problems.
- The full space is enormous; the matrix prunes it so only consistent configurations are considered [RITCHEY-2015].
- **Never 1 for a new page, a major redesign or a significant component; small refinements follow design-director
  layer 6** (alternatives only where they change the outcome, otherwise one line on why one is enough). Never 20.

---

## 1. The dimensions and their options

Ten dimensions. Six use the option ids of the lens files (archetype, layout, type, color, graphic, interaction);
four are defined in this set's engine and motion lens (job, reader moment, motion, density). **Treatments** ride on
top of a configuration: presentation (P) and brand (B), which say how the content is argued and how it becomes the
brand. Written rules have no id slot of their own: a candidate names each rule it keeps or departs from in words, in
its flags.

| # | Dimension | Ids | Defined in |
|---|---|---|---|
| 1 | Job | J1 to J10 | 1.2 below |
| 2 | Reader moment | R1 to R6 | 1.4 below |
| 3 | Archetype (MKT only) | A1 to A20 | `section-archetypes.md` |
| 4 | Layout | L1 to L20 | `layout.md` |
| 5 | Type treatment | T1 to T17 | `typography.md` |
| 6 | Color mode and treatment | K1 to K16 | `color.md` |
| 7 | Graphic | G0 (none), G1 to G15 | `graphics.md`; G0 below |
| 8 | Motion | M0 to M9 | `motion.md` (mapped to the motion-director's E1 to E38) |
| 9 | Interaction | I0 (read-only), I1 to I18 | `interaction.md` |
| 10 | Density | N1 to N3 | 1.6 below |

Treatments: P1 to P18 (`presentation.md`) and B1 to B16 (`brand-distinctiveness.md`). B3 is the project's owned asset
kit (`[CUSTOMIZE: owned asset list]`, built as `brand-distinctiveness.md` B3 describes). The appendix (section 6) maps
every id to its name.

**G0, no visual.** The words and the interaction carry the section; no image, diagram or icon is added
(design-director layer 11: "use no extra visual when the content and interaction already communicate clearly").

**K is set per section.** The page mode is usually K2 (light-primary). In a candidate string the K slot names the
section's own mode: K2 for a white or muted section, K1 for a night band. Treatments stack with a plus sign, for
example `K2+K6+K14` for a light hero with orbs and gradient text.

### 1.1 Profile filter (step 0)

| Profile | Archetype (`critique-rubric.md` section 1) | What the engine does |
|---|---|---|
| MKT | A marketing page or section | The full engine: sections 1 to 4. The marketing-site rules and the rules for every profile bind |
| APP | A screen where a user finishes one task | Section 5, procedure 5.2. Job J9; interaction, motion, density and states come from the UX contract; the design canon binds |
| DLG | A dialog, sheet or single focused form | Section 5, as APP, composed over the screen it opens on |
| ADM | A data-dense screen built to scan, compare and act | Section 5; L15 dense mode and C21 apply |
| CAP | Capture and live interaction | Section 5; the live preview is the visual (C22 to C29) |

### 1.2 Job (J): what the section must do for the reader

One job per section. The seed archetypes are where step 3 starts; the common treatments are options often applied
to that job (they are not archetypes).

| Id | Job | Profiles | Seed archetypes | Common treatments |
|---|---|---|---|---|
| J1 | Orient: what is this, for whom | MKT | A1, A2, A3 | P18, B1, B4 |
| J10 | Motivate: why should I care | MKT | A5, A11 | P3, P17 |
| J2 | Prove: why believe it | MKT | A4, A11, A12, A13, A20 | P10, P11, P12, B6, B7 |
| J3 | Explain a mechanism or sequence: how it works | MKT | A7, A8, A10, A14 | G8, P5, P15, P17 |
| J4 | Show breadth: what it covers | MKT | A6, A7 | L13, L14, B13 |
| J5 | Decide or compare | MKT | A9, A15 | P8, P14 |
| J6 | Reassure: answer objections | MKT | A16 | P13, B7 |
| J7 | Invite: one next step | MKT | A17 | P16, B11 |
| J8 | Navigate, including developer routes | MKT | A18, A19 | L14 |
| J9 | Product task (review, confirm, list, capture) | APP, DLG, ADM, CAP | none: section 5 | the UX contract |

Every archetype A1 to A20 is reachable from a job row. A19 (agent dock) needs a real API, SDK or MCP server; A20
(living-proof ribbon) needs updates at least monthly; A5 suits readers who do not yet feel the problem; A10 is an
ordered sequence over time or over thresholds.

### 1.3 Per-job Safe defaults (MKT)

The Safe candidate is defined before scoring: it is the job's default row below, adjusted only where the matrix strikes
a value for this brief. **Where a written rule fixes a configuration** (for example a marketing-site rule that
mandates a hero pattern), the Safe default is that rule's configuration instead, and the candidate names the rule in
its flags.

| Job | Safe default string | Why this is the default |
|---|---|---|
| J1 (top-level hero) | `R1 \| A1 L7 T7 K2 G12 M2 I0 N1` | A prototypical statement hero [TUCH-2012], type-led, the next section peeking [FLAHERTY-2016]; motion is the E1 complete first frame with at most one short secondary entrance, never on the LCP element |
| J1 (sub-page hero) | `R1 \| A1 L7 T7 K2 G12 M0 I0 N1` | A slim sub-page hero that hands over to the page's own navigation |
| J10 | `R2 \| A5 L3 T7 K2 G0 M2 I0 N1` | One reframe, read in seconds |
| J2 | `R2 \| A11 L19 T17 K2 G0 M0 I0 N2` | A stats band in the high-attention zone [FESSENDEN-2018] |
| J3 | `R3 \| A7 L4 T7 K2 G8 M0 I0 N2` | Words next to an informative diagram [MAYER-2023] |
| J4 | `R3 \| A6 L6 T7 K2 G1 M0 I0 N2` | Unequal tiles of real product (B13) |
| J5 | `R5 \| A9 L3 T9 K2 G0 M0 I8 N2` | A semantic table on screen [COWAN-2001] |
| J6 | `R4 \| A16 L3 T7 K2 G0 M0 I0 N2` | An open list keeps verification content visible (2.4) |
| J7 | `R5 \| A17 L20 T7 K2 G0 M0 I0 N1` | A light closing band; one visibly primary action, at most one visibly secondary (C8) |
| J8 | `R6 \| A18 L1 T7 K2 G0 M0 I0 N2` | A conventional footer [LARSON-1998] |

Default treatments for every MKT candidate: P17 (layer-cake copy), B1 (familiar skeleton, owned skin) and at least one
owned asset from the kit (B3). With no kit yet, the candidate says so and the kit goes to the owner as a decision.
Where a rule fixes the skeleton (a mandated hero pattern), the asset sits outside the rule-fixed layer, in the peek or
the neighboring section (step 8).

### 1.4 Reader moment (R): where the reader's attention is

| Id | Moment | What it implies |
|---|---|---|
| R1 | First glance (the first 50 ms to a few seconds) | low complexity, recognizable skeleton [TUCH-2012]; appeal forms fast [LINDGAARD-2006] (V2, via TUCH-2012) |
| R2 | Orienting skim, first two screens | claim headings, one proof, one action; 74% of viewing time lands here [FESSENDEN-2018] |
| R3 | Evaluating, scrolling with intent | layer-cake headings, informative images [PERNICE-2019], [NIELSEN-2010] |
| R4 | Verifying a claim | sources, dates, tables, links [FOGG-2002] |
| R5 | Deciding | comparison on screen, honest frames [COWAN-2001], [TVERSKY-1981] |
| R6 | Returning or doing a task | speed, recall layers, no decoration [COCKBURN-2007] |

### 1.5 Motion (M)

Defined in `motion.md`, which maps each budget to the motion-director's effects: M0 stillness (E1, E38); M1 state
feedback and live values (E28, E15); M2 one short entrance (E2, E3, E4); M3 reader-paced steps (E5, E9, E14, E16, E26,
E37); M4 pinned scene (E8); M5 ambient field (E19, E32, decorative orbs); M6 marquee or auto-advance (E23, E25, avoid);
M7 operational progress (product busy states); M8 continuity (E6, E7, E11, E13, E17, and the chrome enter and exit of
a dialog, sheet or popover); M9 the one signature beat (E10, E12, E20, E21, E24, E36). A section names one M. The one
exception is a section where written rules mandate two budgets (for example a hero pattern that requires both a
headline entrance and animated orbs), whose slot reads `M2+M5`. The seat that writes the spec chooses the effect
inside the budget and writes the storyboard, using the motion-director as a reference: the design-director on MKT; on
a product screen the uiux-designer, in the UX contract. Every M except M0 honors `prefers-reduced-motion` (rubric C17,
Rule) and never flashes (WCAG 2.3.1).

### 1.6 Density (N) and section spacing tiers

Maps to rubric C5 (Ref: median 50 words or fewer per viewport at 1280 by 900, none above 110 except an FAQ, legal
text, testimonials or the footer) and to the project's section spacing tiers (`[CUSTOMIZE: your section spacing
tokens]`; never an arbitrary one-off padding).

| Id | Density | Rough content per viewport | Spacing tier |
|---|---|---|---|
| N1 | Sparse | one idea; well under 50 words | the major tier (key value propositions); a hero tier for heroes only |
| N2 | Medium | 3 to 5 items; near 50 words | the standard tier (the default) |
| N3 | Dense | 6 or more items; data surfaces | the compact tier (FAQ items, sub-sections); ADM screens use the canon's dense spacing |

---

## 2. Cross-consistency matrix

Pairs are assessed once and stored; candidates are filtered by inference instead of by enumerating configurations.
Only blocks with a direct relationship get entries; everything not listed is unconstrained [RITCHEY-2015].

**Degrees**
- **WORKS**: a good fit.
- **CAREFUL**: possible but on the boundary; the condition in the reason must be met.
- **CLASH**: rejected.
- **RULE-BOUND**: a written rule mandates it on this profile while research argues against it. Kept as the default,
  never struck; the candidate carries U-rule with the rule named and its owner-decision entry (section 0).

The rows below give the research degree. **Every row is overridden by the project's written rules** (2.9): where a
rule mandates a value the research rates CAREFUL or CLASH, the degree becomes RULE-BOUND on that profile; where a rule
forbids a value, the degree becomes CLASH [R].

**Constraint types** (after [RITCHEY-2015], with the rubric's sources added)
- [F] formal: cannot be built that way.
- [E] empirical: evidence says it fails.
- [Np] normative, practical: cost, maintenance, data.
- [Ne] normative, ethical: accessibility, honesty.
- [R] a written rule: the design canon, the marketing-site rules, `hig-design-principles.md`, a recorded owner
  decision, or a rubric check whose Source is Rule.
- [Ref] a rubric check whose Source is a measured reference range (for example C3, C5): open to a justified exception.
- [J] a rubric check whose Source is Judgement (for example C9, C10).

### 2.1 Job x Archetype

| Pair | Degree | Reason |
|---|---|---|
| J1 with A1 | WORKS | prototypical hero [TUCH-2012] |
| J1 with A2 | WORKS | product as the hero visual (C10, Judgement) |
| J1 with A3 | CAREFUL [Np] | only with real, confirmed data and a calculation the product actually supports (U-data) |
| J1 with A9 | CAREFUL [Np] | comparing before orienting assumes the reader knows the alternatives |
| J10 with A5 | WORKS | a reason to scroll [SCHADE-2015] |
| J10 with A11 | WORKS | one sourced figure frames the problem (T17) |
| J2 with A4, A11, A12, A13 | WORKS | only with real, current, attributable proof |
| J2 with A20 | CAREFUL [Np] | only with updates at least monthly (U-data) |
| J3 with A8 | WORKS (with the A8 conditions) | a true sequence is what pinning is for (Goldsand, in `benchmarks.md`) |
| J3 with A7, A14 | WORKS | depth per step; a sandbox only if a safe simulated mode exists (U-cost) |
| J3 with A10 | WORKS | an ordered sequence of real milestones or thresholds |
| J3 with A6 | CAREFUL [E] | bento shows breadth, not mechanism; tiles cannot carry a sequence |
| J4 with A6 | WORKS | 4 to 7 parallel features of unequal weight |
| J4 with A7 | CAREFUL [E] | alternation suits 2 to 3 rows with informative images [FLAHERTY-2017] |
| J5 with A9, A15 | WORKS | comparison on screen [COWAN-2001] |
| J5 with A8 | CLASH [Np] | a decision needs everything visible at once; pinned scenes hide it |
| J6 with A16 | WORKS | late objections [FESSENDEN-2018] |
| J7 with A17 | WORKS | one invitation; where two buttons appear, one is visibly primary (C8) |
| J7 with A8 | CLASH [Np] | the invitation must not be inside a scroll scene [PAUL-2023] |
| J8 with A18 | WORKS | medium breadth and depth [LARSON-1998] |
| J8 with A19 | WORKS | developers and their agents; a real artifact (C10) |

### 2.2 Archetype x Layout

| Pair | Degree | Reason |
|---|---|---|
| A8 with L17 | WORKS (required) | a pinned story needs a pinned stage |
| any archetype other than A8 on a pinned stage | CAREFUL [E] | pinning without a sequence is scrolljacking [PAUL-2023] |
| A1 with L7 | WORKS | prototypical hero skeleton [TUCH-2012]; where a written hero pattern exists, it is usually this pair |
| A1 or A2 with L10 | WORKS | the split hero; a departure (U-rule) wherever a written hero pattern fixes a centered column |
| A2 with L8 | WORKS | product as the hero visual (C10) |
| A3 with L9 | WORKS | tool as the hero |
| A7 with L13 | WORKS | aligned rows for 4 or more parallel features [FLAHERTY-2017] |
| A9 with P8 inside L3 or L1 | WORKS | a comparison needs aligned rows; masonry (CSS columns, used only by the A12 quote wall, where nothing needs aligning) cannot align rows, so it never carries a comparison |
| A6 with a P8 or P9 table inside the bento | CLASH [F] | two grid logics in one section |
| A10 on a horizontal track | CAREFUL [E] | carousel visibility problems [NIELSEN-2013], [FLAHERTY-2016]; allowed only under sequence rule 7 (5 items or fewer, overflow visible, never auto-advancing); a ladder of 6 or more steps is therefore vertical. A horizontal track is not a layout option of its own (no L id) |
| A11 with L19 | WORKS | the stats band in the high-attention zone [FESSENDEN-2018] |

### 2.3 Archetype x Motion and Job x Motion

| Pair | Degree | Reason |
|---|---|---|
| A1 with M4 | CLASH [E] | pinned sequences never first [PAUL-2023] |
| A1 with M5 on a top-level hero | CAREFUL [E] | movement is an ad cue [PERNICE-2018]; past 5 s it needs a pause control or must settle (WCAG 2.2.2); RULE-BOUND where a written hero pattern mandates animated orbs |
| any archetype other than A8 with M4 | CLASH [E] | `motion.md` |
| A16 with anything beyond M1 | CLASH [Np] | an FAQ needs no motion beyond the disclosure |
| A4 or A12 with M6 | CAREFUL [Ne] | needs a visible pause control (WCAG 2.2.2, Level A); M6 is avoided by default |
| A11 with M1 count-up on a live figure | CAREFUL [Ne] | only for a figure the product updates (E15); the final value is in the DOM [RAYNER-2016] |
| A11 with M1 count-up on a static figure | CLASH [Ne] | a static figure renders at its final value (`motion.md`) |
| A3 or A14 with M5 | CAREFUL [Np] | competing motion beside a live tool |
| J5 or J7 with M4 | CLASH [Np] | decisions and invitations stay out of scroll scenes |
| any job with M5 or M6 over 5 s and no pause | CLASH [Ne] | WCAG 2.2.2 |
| J3 with M3 | WORKS | reader-paced segments [MAYER-2023] |
| a second M4 or M9 on one page | CLASH [Np] | one pinned scene and one signature beat per page (the motion-director's pacing budget) |

### 2.4 Reader moment x Motion, Interaction and Density

| Pair | Degree | Reason |
|---|---|---|
| R1 with M5 or M6 | CAREFUL [E] | movement is an ad cue and pulls attention off the message [PERNICE-2018], [PALCU-2017] |
| R1 with N3 | CLASH [E] | complexity lowers first-glance appeal [TUCH-2012], [REINECKE-2013] |
| R2 with A8 or M4 | CLASH [E] | delays the first proof past two screens [FESSENDEN-2018] |
| R4 with I7 hiding the evidence | CLASH [Ne] | verification content is never behind a disclosure (GOV.UK) |
| R5 with I9 hover-only detail | CLASH [Ne] | touch readers never see it [HARLEY-2014] |
| R6 with I18 | WORKS | experts recall, novices search [COCKBURN-2007] |
| R6 with M4 or M5 | CLASH [Np] | motion slows a returning task |

### 2.5 Layout x Density and Graphic x Density

| Pair | Degree | Reason |
|---|---|---|
| L6 bento with N1 | CLASH [F] | a bento needs 4 or more tiles |
| L6 with more than 9 tiles | CAREFUL, Judgement | aligned with `layout.md` L6 (5 to 9 tiles); [REINECKE-2013] gives only the direction (more elements, more complexity), not a count |
| L11 full-bleed with N3 | CAREFUL [E] | dense content on a full-bleed image fails contrast and scanning |
| a P8 or P9 table with N1 | CAREFUL [F] | a table with little to compare should be prose |
| G5 or G6 (3D, shader) with N3 | CLASH [E] | stacked complexity [TUCH-2012] |
| G2 photography with N3 | CAREFUL [E] | faces compete with tasks [DJAMASBI-2012] |
| L15 dense mode on a marketing viewport | CAREFUL [Ref] | rubric C5 median 50 words |

### 2.6 Color x Type and Color x Graphic

Contrast figures here are computed per brand pair (`color.md`, "Building the contrast table"); the rows name the
threshold, not a brand color.

| Pair | Profiles | Degree | Reason |
|---|---|---|---|
| an accent color as text below large-text size where it measures under 4.5:1 on its ground (T4, T14, captions, small labels, body) | all | CLASH [R] (C11, Rule) | fails WCAG 1.4.3; where a written rule mandates the accent for those labels it is CAREFUL [R]: set the label at large-text size or on a ground where it passes, or keep the label in a passing color beside an accent mark, and list the conflict |
| an accent at large-text size where it measures 3:1 or more (T3 accent words, T17 numerals, labels of 24px, or 18.66px bold) | all | WORKS | large text and graphics pass 3:1 |
| a dark accent as text, icon or stroke on a night band, under 3:1 | all | CLASH [R] | C11; WCAG 1.4.11 for marks |
| K14 gradient heading on a night band where one stop falls under 3:1 | MKT | CAREFUL [Ne] | set the heading on a light lead-in above the band, or change the stop |
| K1 night with long reading (T4) | all | CAREFUL [E] | positive polarity reads better [PIEPENBROCK-2013]; use a light reading island |
| K14 gradient text on more than one heading per viewport | MKT | CAREFUL [J] | C9 (Judgement), the generated-site tell, [HUNT-1995]; RULE-BOUND where a written rule mandates it on every display heading, and the critic then reports C9 as RULE-BOUND |
| K14 gradient text anywhere | APP, DLG, ADM, CAP | CAREFUL [J] | decoration on a task screen; CLASH [R] wherever the canon forbids gradient fills |
| K6 orbs in a hero or a community section | MKT | CAREFUL [E] | the generated-site tell and B2; RULE-BOUND where a written rule mandates them |
| K6 on most sections of a marketing page | MKT | CAREFUL [E] | used selectively it marks a place; everywhere it is wallpaper (B2, B9) |
| K6 gradient fills | APP, DLG, ADM, CAP | CAREFUL [J] | CLASH [R] wherever the canon forbids gradient fills |
| K6 and K14 together in one viewport | MKT | CAREFUL [E] | one accent against neutrals is found pre-attentively and more accents dilute isolation [TREISMAN-1980], [HUNT-1995]; RULE-BOUND where a hero pattern mandates both |
| K7 glow added to a viewport that already carries K6 or K14 | MKT | CLASH [E] | a third light effect [HUNT-1995] |
| B14 glass for featured cards | MKT | CAREFUL [Ne] | legible only over a controlled backdrop (`brand-distinctiveness.md` B14); RULE-BOUND where the card rules mandate it |
| B14 glass | APP, DLG, ADM, CAP | CAREFUL [Ne] | CLASH [R] wherever the canon retires glass, except the surfaces it names |
| K2 light-primary with a T7 pairing | MKT | WORKS | positive polarity plus a distinct display voice |
| T6 one family as the only voice | all | CLASH [R] where a written rule names separate heading and body families; otherwise CAREFUL [E] | one family alone is part of the generated-site tell (`brand-distinctiveness.md` B16) |

### 2.7 Interaction x Graphic and Archetype x Interaction

| Pair | Degree | Reason |
|---|---|---|
| I15 configurator or A14 sandbox with G2 photography | CLASH [F] | a sandbox needs product UI, not photos |
| I9 hover as the only route to content | CLASH [Ne] | WCAG 1.4.13; touch |
| I1 tool with G10 data illustration | WORKS | the output is the chart |
| A3 or A14 with I0 read-only | CLASH [F] | a tool must be operable |
| A15 or A9 with I8 toggle | WORKS | period or detail toggles |
| I10 cursor effects with G7 busy illustration | CAREFUL [E] | competing focal points |
| I13 optimistic undo on value movement | CLASH [Ne] | transfers need explicit confirmation plus I12 |
| I17 gamification near value movement | CLASH [Ne] | [SAILER-2020]; risk of encouraging risky behavior |

### 2.8 Lens-level clashes (folded in from each lens's Compatibility section)

Step 4 walks these rows too, and then reads the Compatibility section of every option kept, because a lens may hold
a condition too specific for a row.

| Pair | Degree | Reason (source) |
|---|---|---|
| L5 broken grid with L2 Swiss grid on one page | CLASH [Np] | pick one grid logic; broken grid at most once (`layout.md`) |
| more than one tiled section (L6, L13 with a grid, L14) on one page | CAREFUL [E] | three tiled systems raise complexity [REINECKE-2013]; one tiled section per page (`layout.md`) |
| L20 centered narrative with paragraphs over two lines | CLASH [E] | centered multi-line text fights left-edge scanning [PERNICE-2017], [FESSENDEN-2017] |
| L11 full-bleed autoplay with M5 or M6 | CAREFUL [Ne] | false floor and ad cue; needs a pause control (`layout.md`) |
| T6 with T7 | CLASH [F] | exclusive font strategies (`typography.md`) |
| T13 kinetic type with T15 comfort mode | CLASH [Ne] | comfort mode disables kinetic effects |
| T3 on photos or gradients | CAREFUL [E] | contrast at the lightest point (WCAG F83); test the worst pixel; RULE-BOUND where a written hero pattern sets display type over an image layer |
| G4 photoreal objects with G7 flat illustration on one page | CLASH [E] | two incompatible realities (`graphics.md`) |
| G6 shader graphics with M4 or M9 in the same viewport | CLASH [E] | one living element per viewport (`graphics.md`) |
| G2 or G3 in a first viewport heavy with tasks (forms, tools) | CLASH [E] | above-the-fold faces hurt task performance [DJAMASBI-2012] |
| G3 with animated or autoplay portraits | CLASH [E] | an animated face drew far longer dwell on the banner as a whole (not measured on the face) [PALCU-2017]; that the movement, not the message, holds the eye is inference |
| G5 with K8 heavy grain and B14 glass | CAREFUL [E] | stacked complexity [TUCH-2012] |
| P4 next to P6 | CLASH [E] | a dense chart beside the story dilutes sympathy; separate sections (`presentation.md`) |
| P18 with A8 above the second screen | CLASH [E] | the first proof must not slip past two screens |
| P1 or P13 hiding fees, risks or constraints | CLASH [Ne] | required disclosure is never hidden |
| P11 with marquees, live-activity toasts or countdowns | CLASH [Ne] | dark-pattern risk [MATHUR-2019] |
| P2 with a bento of 9 to 12 equal tiles | CLASH [E] | chunks need groups, not a wall |
| I10 with E20 parallax and M2 scroll reveals at once | CLASH [E] | stacked motion (`interaction.md`) |
| I9 inside a dense bento on touch | CLASH [Ne] | hover detail never reaches touch readers |
| pinned narratives (A8) with embedded drag controls | CLASH [E] | gestures compete (`interaction.md`) |
| B8 calm restraint with M4, M9 or autoplay video | CLASH [E] | restraint is the point of B8 |

### 2.9 The project's written rules ([CUSTOMIZE])

List here every written rule that binds a profile, so step 5 can run against it. A value a rule mandates is
RULE-BOUND where research disagrees, and never struck; a value it forbids is CLASH [R]. Name each rule in words in a
candidate's flags; keep the project's own ids, if it has any, in the Source column.

| Rule (in words) | Profile | Mandates or forbids | Source | Owner-decision entry |
|---|---|---|---|---|
| `[CUSTOMIZE: for example "hero pattern: centered column, fixed height, background image layer, gradient headline"]` | MKT | mandates | `[CUSTOMIZE: path to your marketing-site rules]` | `[CUSTOMIZE: entry, or none]` |
| `[CUSTOMIZE: for example "gradient text on every display heading"]` | MKT | mandates | `[CUSTOMIZE: source path]` | `[CUSTOMIZE: entry, or none]` |
| `[CUSTOMIZE: for example "section spacing tiers only; no one-off padding"]` | MKT | mandates | `[CUSTOMIZE: source path]` | `[CUSTOMIZE: entry, or none]` |
| `[CUSTOMIZE: for example "no gradient fills, no glass"]` | APP, DLG, ADM, CAP | forbids | `[CUSTOMIZE: path to your design-system canon]` | `[CUSTOMIZE: entry, or none]` |
| `[CUSTOMIZE: for example "accent token for primary action; positive token for success"]` | APP, DLG, ADM, CAP | mandates | `[CUSTOMIZE: source path]` | `[CUSTOMIZE: entry, or none]` |
| Motion explains a change; 150 to 300 ms for most transitions; reduced motion is a hard switch | all | mandates | `.claude/rules/hig-design-principles.md` sections 3 and 10 | none |
| Rubric checks whose Source is Rule (for example C8 one primary action, C11 contrast, C12 targets, C17 reduced motion) | as each check says | mandates | `.claude/skills/design-director/references/critique-rubric.md` | none |

With no marketing-site rules and no canon yet, only the last two rows bind, and the research degrees in 2.1 to 2.8
stand as written.

### 2.10 Owner flags (not degrees; listed on every candidate that triggers them)

- **U-cost**: 3D renders, shaders, sandboxes (A14) and simulations need budget approval.
- **U-legal**: naming competitors, financial figures, regulatory wording and future dates need compliance sign-off.
- **U-data**: tools, stat bands, live counts and ribbons need a live, trustworthy source; product figures come only
  from `[CUSTOMIZE: path to the source of product figures]` or from data the product actually serves.
- **U-truth**: a capability or state shown must exist (design-director layer 1, "product truth beats polish").
- **U-rule (kept)**: the candidate keeps a RULE-BOUND value; name the rule and its owner-decision entry so the spec
  lists them.
- **U-rule (departs)**: the candidate departs from a mandate; name each departure, the rule and its owner-decision
  entry. It is the case for change, never the default.

---

## 3. Procedure: from a section job to 2 or 3 candidates in one pass

0. **Profile filter** (1.1). MKT continues here; APP, DLG, ADM and CAP go to section 5 and follow its procedure (5.2).
1. **Read product truth and the brief** (layer 1): what exists, what is promised, what must not be implied; the
   section's position on the page; whether the page is top-level or a sub-page (written rules often differ).
2. **Fix the job (J) and the reader moment (R)** (layer 2). One job per section. If two jobs compete, split the
   section into two (worked example 4.3 does).
3. **Seed archetypes**: start from the job's seed list (1.2), add any archetype with a WORKS row for that job in 2.1,
   remove every CLASH, note every CAREFUL condition. This usually leaves 2 to 5.
4. **Infer forward**: for each remaining archetype, walk 2.2 to 2.8 and strike every value of L, T, K, G, M, I and N
   marked CLASH; note every CAREFUL condition; then read the Compatibility section of every option you keep. This is
   Ritchey's inference by exclusion.
5. **Rule pass** (2.9): for every value left, check the written rules of the profile. A value a rule mandates is kept
   and marked RULE-BOUND with its owner-decision entry, even where research is against it; a value a rule forbids is
   struck.
6. **Apply the page sequence rules** (`section-archetypes.md`): neighbors differ in tone and density; at most one
   scroll-linked section; one peak; front-load proof; end with A17 then A18; on sub-pages a distinct layout identity.
7. **Generate candidates that differ in skeleton, not skin.**
   - **Safe**: the job's default row (1.3), adjusted only where steps 3 to 6 struck a value. It conforms to every
     written rule.
   - **Distinctive**: the best configuration that differs from Safe in at least three of archetype, layout, graphic,
     motion, interaction and density.
   - **Bold** (optional): a peak candidate that differs from both, usually the page's one peak.
   - Changing only color or type is a variant, not a candidate.
   - **When a rule fixes the skeleton** (a mandated hero pattern, a mandated sub-page hero), Safe is the rule and
     cannot vary in three dimensions; Distinctive and Bold are then departures, flagged U-rule (departs), presented as
     the case for change.
8. **Apply treatments and the asset and tell gates**: choose the P options (how the content is argued) and B options
   (how it becomes the brand). Every MKT candidate, Safe included, names at least one owned asset from the kit (B3)
   and passes the B16 tell scan. In that scan an element a written rule mandates (gradient headings, hero orbs) is
   reported as RULE-BOUND with its owner-decision entry, not as a failure. **Where a rule fixes the skeleton, the rule
   wins over the asset gate**: the asset sits in the peek (which shows the next section), in the neighboring section,
   or in a slot the rule itself permits, and the candidate passes. Putting the asset inside the rule-fixed layer (for
   example in place of a mandated background image) is a departure: the candidate is then U-rule (departs) and cannot
   be Safe. Product profiles skip this gate (5.2).
9. **Score each candidate with QOC criteria** [MACLEAN-1991], one line each, with a study key or rubric id: clarity
   at first glance; skim tells the story (C1); verifiable credibility; accessibility (C11, C12, C17); performance (one
   LCP, never lazy-loaded); distinctiveness (B16); build cost; rule fit (the written rules in 2.9). A real spec writes
   a line for all eight on every candidate; the worked examples list only the criteria that separate their
   candidates.
10. **Check against the rubric before presenting**, with each check's standing as the rubric gives it: hero headline
    about 8 words or fewer (C3); sentence case (C4); median 50 words or fewer per viewport (C5); one visibly primary
    action (C8); gradient-text count per viewport (C9; where a written rule mandates the gradient, report the count
    as RULE-BOUND); a real artifact in viewport 1 or 2 (C10); no interruption (C20).
11. **Present side by side** [TOHIDI-2006], each candidate in the format below. Recommend one with reasons a
    non-designer can check ("cleaner" and "more modern" are not reasons). **The recommended build default conforms to
    the written rules**; a departure is offered as the case for change and goes to the owner-decision list.
12. **Record** the explored candidates and the choice in design-spec section 6, and the open decisions the choice
    touches in section 10; status stays DRAFT until the owner's go.
13. **Tune the matrix**: if a value never changes an outcome, fuse it with its neighbor; if a value is too broad to
    assess, split it. If far fewer than 1% of configurations survive, the matrix is over-constrained; Ritchey puts a
    healthy solution space between 1 and 10%.

### Candidate format (step 11)

Each candidate carries, in this order (design-director layer 6; design-spec section 6):
1. **Name and idea in one line.**
2. **ASCII wireframes at 1280 and 390** (the profile's widths; DLG at the widths of the screen it opens over).
3. **The id string**, for example `J3 R3 | A8 L17 T7 K1 G8 M4 I0 N1 | P15 P17 B9 | asset: tier axis`, read as job
   and moment, then archetype, layout, type, color, graphic, motion, interaction and density, then treatments, then
   the owned asset from the kit. The motion slot holds one M, or a rule-mandated pair joined with a plus sign (1.5).
4. **The string in plain words**, one sentence, so the owner can read it without opening a lens file.
5. **QOC lines**, CAREFUL conditions, RULE-BOUND items with the rule named and its owner-decision entry, and owner
   flags.

---

## 4. Worked examples (MKT, a fictional product)

The product is fictional: a storage service that bills by the gigabyte-month, keeps three copies of every file in
separate regions, and gives every account 5 GB free. **Every figure below is illustrative**, chosen to show the
procedure, not taken from any real product. A real spec takes its figures from the project's source of truth
(`[CUSTOMIZE: path to the source of product figures]`).

To show how RULE-BOUND works, these examples assume the project's marketing-site rules (2.9) mandate three things:
- **the hero-pattern rule**: a centered column, a fixed hero height of 90vh, a faint background image layer, the
  headline in a gradient span, and a fade-up entrance on the headline;
- **the orb rule**: animated gradient orbs in top-level heroes;
- **the gradient-heading rule**: every section display heading ends in a gradient span.

A project without those rules reads every RULE-BOUND item below as its research degree (CAREFUL), and Safe becomes the
job's research default (1.3).

4.1 writes out the tell scan (step 8) for every candidate and 4.2 and 4.3 leave it out; every example lists only the
QOC criteria that separate its candidates. A real spec writes the tell scan and all eight QOC criteria (step 9) for
each candidate.

**Wireframe legend**: a word or short phrase in square brackets inside a heading is the gradient span the
gradient-heading rule asks for; square brackets elsewhere name a component, an owned asset, a field or a button (for
example `[tier axis, asset]`, `[ 300 GB ]`, `[ Primary action ]`); `(orb)` marks a gradient orb; a full-width row of
`=` marks a hard cut into a night band, and a run of `=` inside a row is a bar.

The owned asset kit (B3) assumed for these examples: a **hairline ledger grid** (texture behind fact strips), a
**tier axis** (the price tiers as equal labeled segments), and a **three-copies glyph** (three offset squares, the
product's one promise drawn as a mark).

### 4.1 Homepage hero (top-level page)

**Brief**: J1 orient, R1 and R2. Product truth: every file is stored three times in separate regions; billing is per
gigabyte-month on average daily usage; the first 5 GB are free. Neighbor below: a proof section.

**Seeded and pruned**: A1, A2, A3 seeded. A3 struck for now (no confirmed cost calculator to put in a hero; U-truth).
A8 struck (CLASH with the first viewport and R2).

**Rule pass**: the hero-pattern rule fixes the skeleton and the orb rule adds orbs, so Safe is the rule and B and C
are departures, each with U-rule (departs) and the case for change.

**Candidate A, safe (the written hero pattern)**
- Idea: one plain claim, set exactly as the hero pattern, with the facts arriving in the 10vh peek.
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| nav                                                        |  | nav               menu |
|  (orb)     [background image layer, faint]          (orb)  |  |  [image layer, orbs]   |
|                                                            |  |                        |
|            Every file, kept in three places                |  |  Every file, kept in   |
|   Three regions, one bill per gigabyte-month.              |  |  three places          |
|                                                            |  |  Three regions, one    |
|                                       (90vh ends here)     |  |  bill per gigabyte-    |
|------------------------------------------------------------|  |  month.                |
| The facts | 3 regions | 5 GB free | billed per GB-month    |  |------------------------|
+------------------------------------------------------------+  | The facts ...          |
                                                                +------------------------+
```
- String: `J1 R1 | A1 L7 T7 K2+K6+K14 G14 M2+M5 I0 N1 | P18 B1 B4 | asset: ledger grid`
- Plain words: a centered statement hero on white with the background layer, orbs and gradient headline the rules
  require, the headline fading up and the orbs moving until they settle; the next section's fact strip, drawn on the
  ledger grid, shows in the last tenth of the screen. The asset sits in that strip, not in the hero layer, because the
  hero-pattern rule fixes the hero (step 8).
- Words: a display headline "Every file, kept in three places" (6 words, C3), wholly in the gradient span as the
  rule shows; one subtitle line. The fact strip names the three regions, the 5 GB free allowance and the billing
  unit.
- QOC for: rule fit (hero-pattern and orb rules); first-glance clarity [TUCH-2012]; a specific, verifiable claim
  [FOGG-2002].
- QOC against: distinctiveness rests on the headline, the display face and the ledger grid (B1, B3); the real
  artifact arrives only in viewport 2 (C10, Judgement); the background image is decorative; performance: the fade-up
  starts the headline, the likely LCP element, at opacity 0, which delays the largest paint (RULE-BOUND).
- Conditions: the 10vh peek shows the fact strip's heading, not blank padding; the orbs settle within 5 s and freeze
  under reduced motion (WCAG 2.2.2).
- Tell scan: gradient headline and orbs present, reported RULE-BOUND; one family is not the only voice.
- Flags: U-rule (kept) for the gradient headline, the orbs, the fixed height without a measured peek, the decorative
  background layer and the headline entrance, each with its owner-decision entry; U-legal only if the durability or
  pricing wording is regulated where the product sells.

**Candidate B, distinctive (departs from the hero pattern)**
- Idea: the product proves the claim: the headline on the left, a real file browser panel on the right showing one
  file's three copies.
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| nav                                                        |  | nav               menu |
|  (orb)                                                     |  |  Every file, kept in   |
|  Every file, kept in         +-------------------------+   |  |  three places          |
|  three places                |  report.pdf             |   |  |  Three regions, one    |
|  Three regions, one bill     |  Region 1  Region 2  R3 |   |  |  bill ...              |
|  per gigabyte-month.         |  [file panel, real      |   |  |  +------------------+  |
|                              |   components]           |   |  |  | report.pdf  x3   |  |
|                              +-------------------------+   |  |  +------------------+  |
|------------------------------------------------------------|  |------------------------|
+------------------------------------------------------------+  +------------------------+
```
- String: `J1 R1 | A2 L10 T7 K2+K6+K14 G1 M0 I0 N2 | P18 B1 B9 | asset: three-copies glyph`
- Plain words: a split hero with the headline left and a real file panel right, built from the product's own
  components, with the three-copies glyph as the panel's mark.
- Plain words, motion: nothing moves; the orbs are drawn but held still and the headline renders at full opacity, so
  the eye goes to the panel.
- The rules, clause by clause. Kept: the fixed height, the white ground, the display headline, a one-sentence
  subtitle, orbs present. Departures (U-rule departs): a left-aligned split instead of the centered column; the
  product panel replaces the background image; the gradient covers the last words of the headline, not the whole of
  it; no entrance on the headline; orbs static where the orb rule asks for animated orbs.
- QOC for: a real product artifact in viewport 1 (C10) [NIELSEN-2010]; the text on the left is read first
  [FESSENDEN-2017].
- QOC against: depends on the file panel being finished (U-truth).
- Tell scan: the held orbs and the gradient on the headline's last words are present because the rules ask for them,
  rationed as the departures list, and reported RULE-BOUND; a split hero with a real product panel, not a hero plus
  three cards; one family is not the only voice.
- Flags: U-rule (departs) for the centered column, the background layer, the full-headline gradient, the entrance and
  animated orbs; U-rule (kept) for the orbs themselves; U-truth.

**Candidate C, bold (departs from the hero pattern)**
- Idea: where each dollar of a bill goes is the hero image.
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| nav                                                        |  | nav               menu |
| Every file,      | Storage hardware        ======== 48%    |  |  Every file, kept in   |
| kept in three    | Network and bandwidth   ====     20%    |  |  three places          |
| places           | The two extra copies    ===      12%    |  |  Storage hardware      |
| [cols 1 to 4]    | Support                 ==       10%    |  |  ======== 48%          |
|                  | Everything else         ==       10%    |  |  Network and bandwidth |
|                  | [cols 5 to 12, bars on ledger grid]     |  |  ====     20%          |
+------------------------------------------------------------+  +------------------------+
```
- String: `J1 R1 | A1 L2 T7 K2 G10 M0 I0 N2 | P6 P7 B15 | asset: ledger grid`
- Plain words: a Swiss-grid hero with the headline in four columns and the cost breakdown drawn as aligned bars with
  direct labels across the other eight, over the ledger grid, which is the hairline grid behind the bars.
- Figures (illustrative): storage hardware 48%, network and bandwidth 20%, the two extra copies 12%, support 10%,
  everything else 10%.
- The rules, clause by clause. Kept: the fixed height, the white ground, the display headline. Departures (U-rule
  departs): no background image (the bars replace it); a Swiss grid instead of the centered column, and no subtitle
  line; no gradient headline; no entrance, nothing moves; no orbs.
- QOC for: data as the brand image, rarely seen in the category [HAROZ-2015], [BORKIN-2013]; position-first encoding
  [CLEVELAND-1984].
- QOC against: higher complexity at R1 [TUCH-2012]; must keep 50 words or fewer in the viewport (C5, Ref).
- Tell scan: no gradient, orbs or blobs; not a hero plus three cards; a display face over a text face, so one family
  is not the only voice; nothing to report as RULE-BOUND, because every mandated element is dropped as a departure.
- Flags: U-rule (departs) for the gradient headline, the orbs, the centered column, the background layer and the
  entrance; U-legal (financial figures); U-data (the breakdown must come from the finance team's numbers).

**Recommendation**: A is the build default, because it is the written rule. B is the case for change to bring to the
owner once the file panel is real, because it meets C10 inside viewport 1. C is recorded as an option for the same
ruling.

Note on the grouped row: "everything else" groups the smallest cost lines into one labeled bar only to keep the bar
count at five. Any real build checks the grouping against its source and names the grouped lines in its table
alternative.

### 4.2 Mechanism explainer: how billing works

**Brief**: J3 explain, R3. Product truth (illustrative): the first 5 GB are never billed; above that, tiers at
USD 0.020 per GB-month (5 GB to 100 GB), 0.018 (100 GB to 1 TB), 0.015 (1 TB to 10 TB) and 0.012 (above 10 TB), five
tiers in all with the free one; the bill uses average daily usage over the month; of every 100 dollars billed, 60 pay
for storage (the two extra copies included), 20 for network and 20 for operations, the same breakdown 4.1 charts.

**Seeded and pruned**: A7, A8, A10, A14 seeded. A6 not seeded for J3: 2.1 rates J3 with A6 CAREFUL, and step 3 adds
only WORKS rows. A10 kept as a seed but not used: a timeline or ladder shows milestones with status tags and "what is
next" (`section-archetypes.md` A10), so it implies a reader advancing rung by rung. A price tier is a level usage falls
in, not a stage anyone moves through, and a ladder of falling rates could read as a goal to climb. The tiers are drawn
as an axis instead (the tier-axis asset).

**Rule pass**: every candidate's section heading is a display heading ending in a gradient span (the
gradient-heading rule, RULE-BOUND).

**Candidate A, safe**
- Idea: one row, words beside the tier axis, the cost split as 100 dots.
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| The first 5 GB are never [billed]       <- display heading |  | The first 5 GB are     |
| 1 Under 5 GB: free        | 0   .020  .018  .015  .012     |  | never [billed]         |
| 2 Above it: four tiers    | |-----|-----|-----|-----|      |  | 1 Under 5 GB ...       |
| 3 Where it goes: 60/20/20 |   [tier axis, asset]           |  | 2 Above it ...         |
|                           |  [10 x 10 dots] Of every 100   |  | 3 Where it goes ...    |
|                           |  dollars: 60, 20, 20           |  | [tier axis, stacked]   |
+------------------------------------------------------------+  | [dots]                 |
                                                                +------------------------+
```
- String: `J3 R3 | A7 L4 T7 K2 G8+G9 M0 I0 N2 | P5 P17 | asset: tier axis`
- Plain words: a single asymmetric row with three short steps on the left and, on the right, the five-tier axis with
  rates as labels and a 10 by 10 dot array of the 60, 20, 20 split with its frequency sentence.
- QOC for: words next to the graphic [MAYER-2023]; natural frequency plus icon array [GIGERENZER-1995],
  [GARCIA-RETAMERO-2009]; one informative visual, so the zigzag cost does not arise [FLAHERTY-2017]; cheap.
- QOC against: less memorable.
- Spacing: the standard tier (N2).
- Flags: U-rule (kept) for the gradient heading.

**Candidate B, distinctive**
- Idea: the page's one peak: a pinned story in four steps on a night band.
```
1280                                                          390 (and reduced motion)
+------------------------------------------------------------+  +------------------------+
| [white lead-in] How a monthly bill is [made]               |  | How a monthly bill is  |
|============================================================|  | [made]                 |
| night band, pinned stage (L17)                             |  |------------------------|
|  Step 2 of 4             |   [tier diagram, step 2 lit]    |  | 1 Under 5 GB ...       |
|  Above 5 GB, usage is    |                                 |  | [diagram 1]            |
|  billed by tier.         |   [progress rail]               |  | 2 Above it ...         |
|  [light reading island]  |                                 |  | [diagram 2] ...        |
+------------------------------------------------------------+  +------------------------+
```
- String: `J3 R3 | A8 L17 T7 K1 G8 M4 I0 N1 | P15 P17 B9 | asset: tier axis`
- Plain words: a pinned story on a night band; four steps advance at normal scroll speed (under 5 GB nothing is
  billed; above it the tiers apply; the bill averages daily usage; 60 to storage, 20 to network, 20 to operations); a
  stacked list on phones and under reduced motion.
- Rule notes: the gradient heading sits on a white lead-in above the band, because a gradient stop that passes on
  white can fall under 3:1 on night (the rule and C11 both met).
- Motion: M4, effect E8 (or E9 if no scrub is needed, budget M3), specified in a storyboard the design-director
  writes, using the motion-director as a reference.
- QOC for: a true sequence with a visual that carries meaning (Goldsand, in `benchmarks.md`); a peak section
  [KAHNEMAN-1993] (Judgement).
- QOC against: scrolljacking risk [PAUL-2023]; paragraphs need light reading islands (K1).
- Conditions (A8): below the fold, never first, one per page, normal scroll speed and direction, all step text in the
  DOM, tested.
- Flags: U-rule (kept) for the gradient heading; U-cost (high-cost effect).

**Candidate C, bold**
- Idea: the reader enters a usage figure and sees its tier.
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| Find the tier for your [usage]                             |  | Find the tier for your |
| Usage    [ 300 GB        ]   | Tier 3: USD 0.018 per       |  | [usage]                |
|                              | GB-month                    |  | [ 300 GB        ]      |
| Example shown by default     | The first 5 GB are free     |  | Tier 3: USD 0.018      |
|                              | [tier axis, tier 3 lit]     |  | [tier axis, 3 lit]     |
+------------------------------------------------------------+  +------------------------+
```
- String: `J3 R3 | A14 L4 T9 K2 G10 M1 I1 N2 | P14 B6 | asset: tier axis`
- Plain words: a mid-page tier lookup; the reader enters a usage figure and the output names the tier and its rate,
  with the free 5 GB stated in both frames; no monthly total is computed until the product has a calculation it
  stands behind.
- QOC for: the reader produces the answer [FRANKE-2010]; instant feedback [NIELSEN-1993].
- QOC against: few readers interact [HOHMAN-2020], so the default state already shows an example.
- Flags: U-rule (kept) for the gradient heading; U-data; U-legal (financial figures); U-cost (sandbox).

**Recommendation**: B as the page's peak if no other pinned section exists; A otherwise. C waits for a calculation
the product supports. All three keep the gradient heading.

### 4.3 Closing stretch (homepage)

**Brief**: the end of the homepage. One job per section, so each candidate is a short closing sequence, every section
with its own job. Product truth (illustrative): the roadmap has real milestones: three regions (shipped), file
versioning (shipped), object lock (in progress), a fourth region (next). The primary action must be a real route
(U-truth).

**Rules**: no assumed rule fixes the closing section. All three candidates use two buttons with one visibly primary,
which meets C8 and reuses well on sub-pages.

**Candidate A, safe (one section)**
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| (muted ground)                                             |  | Start with five        |
|            Start with five [free gigabytes]                |  | [free gigabytes]       |
|            [ Primary action ]  [ secondary, outline ]      |  | [ Primary action    ]  |
|------------------------------------------------------------|  | [ secondary         ]  |
| footer (visible beneath)                                   |  |------------------------|
+------------------------------------------------------------+  | footer                 |
                                                                +------------------------+
```
- String: `J7 R5 | A17 L20 T7 K2 G0 M0 I0 N1 | P16 B11 | asset: three-copies glyph`
- Plain words: one light closing band with a restated promise, one primary action and one visibly secondary action,
  the three-copies glyph as its only mark, and the footer showing beneath it.
- QOC for: ends with one clear action (C8) [KAHNEMAN-1993] (Judgement); the cheapest build.
- QOC against: generic unless the copy is specific.
- Conditions: the footer shows beneath it so the band is not a false floor [FLAHERTY-2016].
- Flags: U-rule (kept) for the gradient heading.

**Candidate B, distinctive (two sections: J6, then J7)**
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| Questions before you [begin]          (white, open list)   |  | Questions before you   |
| What "three copies" does and does not protect against      |  | [begin]                |
|   answer ...                                               |  | What "three copies"    |
| What happens above 5 GB          answer ...                |  |   answer ...           |
| How to export everything         answer ...                |  | ...                    |
| Who can read my files            answer ...                |  |------------------------|
|------------------------------------------------------------|  | (muted) closing band   |
| (muted) closing band, as A: one primary, one secondary     |  +------------------------+
+------------------------------------------------------------+
```
- Strings: `J6 R4 | A16 L3 T7 K2 G0 M0 I0 N2 | P13` then `J7 R5 | A17 L20 T7 K2 G0 M0 I0 N1 | P16 B11 | asset: three-copies glyph`
- Plain words: four frank answers as an open list in a two-thirds column on white (nothing behind an accordion, so
  verification content stays visible), then the light closing band with one primary action and a visibly secondary
  "Read the pricing details" link.
- QOC for: objections answered at the decision point [FOGG-2002]; exit symmetry [LUGURI-2021].
- QOC against: longer; the FAQ viewport stays under 110 words (C5 allows an FAQ above it, but aim lower).
- Flags: U-rule (kept) for the gradient heading.

**Candidate C, bold (two sections: J3, then J7)**
```
1280                                                          390
+------------------------------------------------------------+  +------------------------+
| What we have shipped, and what is [next]                   |  | What we have shipped,  |
| milestone                     status                       |  | and what is [next]     |
|  Three regions                shipped                      |  | Three regions          |
|  File versioning              shipped                      |  |    shipped             |
|  Object lock                  in progress                  |  | ...                    |
|  A fourth region              next                         |  |------------------------|
|------------------------------------------------------------|  | closing band           |
| (muted) closing band, as A                                 |  +------------------------+
+------------------------------------------------------------+
```
- Strings: `J3 R3 | A10 L3 T7 K2 G8 M0 I0 N2 | P2 B15 | asset: ledger grid` then the A closing band
- Plain words: the roadmap as a vertical timeline with a status tag per milestone, grouped as shipped and coming; then
  the closing band. No countdown and no promised dates [MATHUR-2019].
- QOC for: a true, specific, distinctive fact; novelty within a familiar form [HEKKERT-2003]; honest status framing.
- QOC against: "next" can read as a promise, so copy stays neutral (P16).
- Flags: U-rule (kept) for the gradient heading; U-legal (future features); U-truth (every status is checked against
  the release record on the day the page ships).

**Recommendation**: B on the homepage, because R5 readers decide on objections; C on a product-updates page; A on a
short page.

---

## 5. Product screens (APP, DLG, ADM, CAP)

On a product screen the UX contract owns content, actions, states, recovery, copy, accessibility and motion
(design-director SKILL.md, "Start a design session"). The engine therefore does less: it composes, it does not
choose behavior.

**What is read, not chosen**
- Interaction (I), density (N) and every state: from the UX contract.
- Motion (M): from the motion rows of the uiux-designer's UX contract, bounded by `hig-design-principles.md`
  sections 3 and 10 and the canon's motion rules (design-director SKILL.md, "Precedence"; `motion.md`: M0, M1, M7, M8
  only). The uiux-designer may use the motion-director's product mode as a reference; no step here dispatches it.
- Archetypes (A) are marketing sections and do not apply.

**What the director chooses**, within the canon: layout L1, L4, L15 (ADM) or L18; type treatment roles T9 (figures
with `tabular-nums`, plus `lining-nums` as this set's recommendation), T11 (monospace only in the contexts the canon
names) and T12 inside the canon scale; color roles K5, K9, K10, K11 (money flows), K13; graphic G0, G1, G11 or G15;
and the composition's hierarchy, grouping and surfaces (layers 7 to 10).

**J9 sub-jobs**

| Id | Sub-job | Usual profile | Checks to design for |
|---|---|---|---|
| J9a | Review a state (a balance, an activity detail) | APP | C2, C7, C14 |
| J9b | Confirm a value movement or an irreversible step | DLG or APP | C2, C8, C14, C15, C16 |
| J9c | List, scan and act (queues, tables, activity) | ADM or APP | C2, C7, C14, C21 |
| J9d | Capture (camera, live view) | CAP | C22 to C29 with the APP and DLG checks |

**Product rows** (in addition to 2.6 and 2.7): K6, K14 and B14 are decoration on a task screen and CLASH [R] wherever
the canon forbids them; M2 to M6 and M9 are CLASH [Np] except E3 (M2) and E16 on APP (M3), per the Profiles column in
`motion.md`; on a value-movement screen only M0, M1, M7 and the M8 chrome enter and exit of the dialog or sheet itself
are allowed (150 to 300 ms, hig section 10; the content stays still, E38); parallax (E20) is CLASH on product
(`motion.md`) and removed under reduced motion everywhere
(`.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9); I13 and I17 near value
movement are CLASH [Ne]; G2 or G3 on a task screen is CLASH [E] [DJAMASBI-2012]; a contract that cannot be composed
well goes back as a revision request, never a fix here.

**String format**: `J9b R6 | L1 T9 K11 G0 | contract: I, M, N, states`. The procedure is 5.2; the worked example is
5.1.

### 5.1 Worked example: transfer review (DLG, J9b)

Truth: from the UX contract (the fields, the fee wording, the states and the recovery path) and the canon. The fee
comes from the contract, which takes it from the project's source of product figures; no figure is invented here.
The amount is shown code first ("USD 1,000.00"), in the product's figure face with `tabular-nums` (T9, with
`lining-nums` as this set's recommendation; not monospace, unless the canon names a transfer review as a monospace
context); the primary action uses the canon's accent token; no gradient, no glass. The contract fixes that this is one
screen with a pinned action (C15). Motion is the contract's: the dialog's own enter and exit is the M8 chrome
transition (150 to 300 ms, hig section 10, with easing from the canon's motion tokens; centered from about 0.95 scale plus opacity,
`.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 9); at 390, where it is drawn
as a full-width sheet, it enters from the bottom edge it is pinned to (Judgement, unless the contract sets it); the
figures inside stay still (M0), and Confirm shows press feedback (M1) and the busy row while the transfer is sent
(M7).

Safe (5.2 step 4) is the contract's order composed in L1. In this example the contract lists amount, recipient, fee,
total, so Safe is Candidate A.

**Candidate A: amount first**
```
390                                   1280 (dialog over the screen)
+-----------------------------+       +---------------------------------------------+
| Review transfer         [x] |       |   +-------------------------------------+   |
|                             |       |   | Review transfer                 [x] |   |
|  USD 1,000.00               |       |   | USD 1,000.00                        |   |
|  to  [avatar] Name          |       |   | to [avatar] Name                    |   |
|  Fee       from contract    |       |   | Fee                from contract    |   |
|  Total     from contract    |       |   | Total              from contract    |   |
|-----------------------------|       |   | [ Confirm transfer ]  [ Cancel ]    |   |
| [ Confirm transfer        ] |       |   +-------------------------------------+   |
+-----------------------------+       +---------------------------------------------+
```
- Idea: the amount is the first thing seen; the rows below it explain it.
- String: `J9b R6 | L1 T9 K11 G0 | contract: I, M, N, states`
- Plain words: a single-column sheet, the amount at the canon's h1 step in tabular figures, then recipient, fee and
  total as quiet rows, and one pinned primary action. The amount never takes the canon's display step where the canon
  reserves it for one hero figure per page (`[CUSTOMIZE: the canon rule, if any]`), because the screen under the
  dialog may already carry it.
- QOC for: the amount, which a confirmation must make unmistakable, is the one thing seen first (C2, C19; Judgement);
  it follows the contract's order, so no revision request is needed; cheapest to build.
- QOC against: the recipient, the other common error (the wrong person), gets less weight than the amount; fee and
  total do not visibly add up to anything.
- J9b checks:
  - C2: the title says what the screen is for, the amount is what matters most, Confirm is what to do next.
  - C8: Confirm transfer is the one visibly primary action; Cancel (and [x]) is visibly secondary.
  - C14: every state the contract lists (for example sending, failed with its recovery path, insufficient balance,
    success) is composed in the same frame, with the amount still first.
  - C15: amount, recipient, fee, total and Confirm are visible without scrolling at 390, as the contract requires.
  - C16: the pinned action honors `env(safe-area-inset-bottom)`.
- Flags: U-rule none (conforms to the canon); U-truth (fee and total come from the contract and the product, never
  invented here); U-legal only if the contract marks the fee wording as regulatory.

**Candidate B: recipient first, ledger rows**
```
390                                   1280 (dialog over the screen)
+-----------------------------+       +---------------------------------------------+
| Review transfer         [x] |       |   +-------------------------------------+   |
| [avatar] Name               |       |   | [avatar] Name           Review  [x] |   |
| Amount       USD 1,000.00   |       |   | Amount               USD 1,000.00   |   |
| Fee            from contract|       |   | Fee                  from contract  |   |
| -------------------------   |       |   | ---------------------------------   |   |
| Total          from contract|       |   | Total                from contract  |   |
| [ Confirm transfer        ] |       |   | [ Confirm transfer ]  [ Cancel ]    |   |
+-----------------------------+       +---------------------------------------------+
```
- Idea: who receives it comes first; the figures read as a ledger with a total line (P9).
- String: `J9b R6 | L1 T9 K11 G0 | contract: I, M, N, states | P9`
- Plain words: the recipient leads, the amount, fee and total align as right-aligned ledger rows at the canon's body
  step with a rule above the total, which takes a heading step, and one pinned primary action.
- Difference from A (5.2 step 5): the hierarchy lead changes (recipient, not amount) and the grouping changes (the
  amount joins fee and total in one ledger group, closed by a rule before the total). L and G are the same as A,
  because the dialog is one column and the contract supplies the avatar.
- QOC for: the recipient check comes first, against the wrong-person error; the ledger shows that amount and fee make
  the total (P9; `.claude/rules/faithful-presentation.md` for what each row may claim).
- QOC against: the amount is smaller and less unmistakable (C19); right-aligned rows rely on the face's tabular
  digits aligning, which the critic checks on the render (T9); it changes the contract's order, so it needs a revision
  request.
- J9b checks:
  - C2: the title says what the screen is for, the recipient and the total are what matter most, Confirm is next.
  - C8: as A.
  - C14: as A, with the ledger rows kept in every state, so a failure does not move the total.
  - C15: the five rows and Confirm are visible without scrolling at 390.
  - C16: as A.
- Flags: U-rule none; U-truth (as A); U-legal only if the contract marks the fee wording as regulatory; a revision
  request to the uiux-designer for the changed order.

**Recommendation**: A here, because it is Safe (the contract's order) and the amount is what a confirmation must make
unmistakable; B only if the contract names the recipient as the user's first question, through a revision request.
The choice and the reason go to design-spec section 6; any wish to change content or order goes to uiux-designer as
a revision request.

### 5.2 Procedure for product screens

1. **Name the profile and the sub-job** (1.1, J9a to J9d), and read the UX contract in full: content and its order,
   actions, states, recovery, copy, accessibility and the motion rows. With no contract, stop and ask the
   uiux-designer for one; the engine does not invent behavior.
2. **Read, do not choose**: I, M, N and every state come from the contract. A and the archetype steps do not apply.
3. **Rule pass**: the canon's rules in 2.9 and the product rows above; the canon for type (T9 for figures, monospace
   only in the contexts the canon names, the display step only where the canon allows it), color roles, spacing and
   targets. A value a rule forbids is struck.
4. **Safe** is the contract's order composed in L1, with canon type, K roles as the canon assigns them and G0 unless
   the contract needs functional icons (G11). It conforms to every rule and needs no revision request.
5. **A second candidate** must change the hierarchy lead (what is seen first) or the grouping (what sits with what),
   and one more of: the other of those two, L or G. Changing only color, type size or spacing is a variant. Where no
   second composition changes the outcome (a small refinement), present Safe alone with one line on why
   (design-director layer 6). A candidate that changes the contract's content or order needs a revision request to the
   uiux-designer before it can be built.
6. **Gates**: the owned-asset gate (B3) and the B16 asset line are MKT only. The rest of the B16 tell scan applies,
   read against the canon's rules.
7. **Justify each candidate** in the candidate format (step 11): QOC lines with rubric ids; one line per check in the
   sub-job's row of the J9 table, saying how the candidate meets it; owner flags (2.10), at least U-truth for any
   figure or state the contract supplies.
8. **Recommend** the candidate that answers the contract's named first question, or Safe if it names none, and record
   it in design-spec section 6.

---

## 6. Id index

Every id in this set and its name, so a candidate string can be read without opening the lens files.

| Dimension | Ids and names |
|---|---|
| Job (J) | J1 Orient; J2 Prove; J3 Explain a mechanism or sequence; J4 Show breadth; J5 Decide or compare; J6 Reassure; J7 Invite; J8 Navigate; J9 Product task; J9a Review a state; J9b Confirm a value movement or irreversible step; J9c List, scan and act; J9d Capture; J10 Motivate |
| Reader moment (R) | R1 First glance (the first 50 ms to a few seconds); R2 Orienting skim, first two screens; R3 Evaluating, scrolling with intent; R4 Verifying a claim; R5 Deciding; R6 Returning or doing a task |
| Archetype (A) | A1 Statement hero; A2 Product-shot hero; A3 Tool hero; A4 Proof strip; A5 Problem framing; A6 Feature bento; A7 Alternating feature rows; A8 Pinned story; A9 Side-by-side comparison; A10 Timeline or ladder; A11 Stat band; A12 Testimonial wall; A13 Case-study cards; A14 Interactive demo; A15 Pricing or plan tiers; A16 FAQ; A17 Closing invitation; A18 Footer as a destination; A19 Agent dock; A20 Living-proof ribbon |
| Layout (L) | L1 12-column fluid grid in a max-width container; L2 Swiss modular grid; L3 Two-thirds reading column; L4 Asymmetric split grid; L5 Broken grid and overlap; L6 Bento grid; L7 Statement hero; L8 Product-in-hero; L9 Tool-in-hero; L10 Split hero; L11 Full-bleed media hero; L12 Layer-cake section stack; L13 Aligned feature list; L14 Card grid with common region; L15 Density modes: spacious editorial against dense data; L16 Section rhythm and pacing; L17 Sticky split; L18 Intrinsic and container-query components; L19 Proof strip and stats band; L20 Centered single-column narrative |
| Type (T) | T1 Static modular scale; T2 Two-ratio fluid scale; T3 Oversized editorial display headline; T4 Measure-capped reading column; T5 Generous body leading, tight display leading; T6 One variable superfamily; T7 Contrast pairing: warm humanist display with a neutral text sans; T8 Serif editorial voice; T9 Tabular lining figures for every financial number; T10 Proportional figures in prose; T11 Monospace accent for technical truth; T12 Weight and optical size as the hierarchy system; T13 Expressive or kinetic display type; T14 Uppercase tracked micro-labels; T15 Accessible reading settings; T16 Type as brand; T17 Display stat numerals |
| Color (K) | K1 Night canvas, light reading islands; K2 Light-primary with dark color-blocked bands; K3 Section color-blocking rhythm; K4 One-accent discipline; K5 OKLCH tonal ramps and semantic tokens; K6 Atmosphere gradient; K7 Glow accents on dark; K8 Grain and noise texture; K9 Tinted neutrals; K10 Dual theme with OS sync; K11 Finance trust palette; K12 Data color system; K13 Semantic state layer; K14 Gradient text and gradient borders; K15 Brand-tinted duotone imagery; K16 Monochrome plus one photographic color |
| Graphic (G) | G0 No visual; G1 Product UI as hero; G2 Genuine people photography; G3 Gaze-directed face; G4 Photoreal product render or object hero; G5 Abstract 3D still; G6 Real-time generative or shader graphics; G7 Brand illustration system; G8 Explanatory diagram; G9 Isotype pictograph statistics; G10 Data illustration as the visual; G11 Functional icon system with labels; G12 Type-led hero with no image; G13 Photo plus UI overlay; G14 Texture, grain and noise layer; G15 Spot illustration for states |
| Motion (M) | M0 Stillness: nothing moves beyond native behavior; M1 State feedback and live values; M2 One short entrance, content present without it; M3 Reader-paced steps; M4 Scroll-linked pinned scene; M5 Ambient field; M6 Marquee or auto-advance; M7 Operational progress during real waits; M8 Continuity: the same thing in a new state; M9 The page's one signature beat |
| Interaction (I) | I0 Read-only; I1 Proof calculator; I2 Reactive document; I3 Predict, then reveal; I4 Scrubbable simulation; I5 Interactive comparison; I6 Audience tabs; I7 Disclosure accordion; I8 Instant toggle; I9 Hover reveal with a touch equivalent; I10 Cursor-driven effects; I11 Stateful button micro-interaction; I12 Operational-transparency progress; I13 Optimistic UI with undo; I14 Contextual onboarding and empty states; I15 Configurator; I16 Progress meter with real completed steps; I17 Light gamification; I18 Command palette and keyboard layer |
| Density (N) | N1 Sparse; N2 Medium; N3 Dense |
| Presentation (P) | P1 Layered progressive disclosure; P2 Meaningful chunk groups; P3 Narrative page spine: Problem, Turn, Mechanism, Proof, Invitation; P4 One face, then the number; P5 Natural frequency plus icon array; P6 Perception-ranked chart; P7 Chart with a claim; P8 Honest comparison table; P9 Fee and cost ledger; P10 Proof layer: verify, do not trust; P11 Ethical social proof; P12 Authority with receipts; P13 FAQ as objection handler; P14 Dual-frame numbers and honest anchors; P15 Staged disclosure; P16 Consent and exit symmetry; P17 Layer-cake scannable copy; P18 Attention-budget layout |
| Brand (B) | B1 Prototypical skeleton, proprietary skin; B2 Owned color architecture: one owned field, one rationed accent; B3 Distinctive asset kit; B4 Evidence-led hero; B5 Editorial art direction; B6 Proof ledger; B7 Real organization and real people strip; B8 Calm restraint mode; B9 Controlled richness; B10 Authored design system; B11 Voice as a distinctive asset; B12 Light-primary paper mode; B13 Functional bento; B14 Glass, only over controlled backgrounds; B15 Data as the brand image; B16 Taste audit gate |
| Written rules | named in words; listed per project in 2.9 |
