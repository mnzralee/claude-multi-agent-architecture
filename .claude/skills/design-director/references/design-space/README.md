# Design space: options, mechanisms and how to combine them

A catalog of what a page, section or component can be (layout, type, color, graphics, presentation, interaction,
section archetypes, brand treatment, motion and density), each option tied to the human mechanism that makes it work,
plus an engine that combines them into 2 to 3 strong candidates for a given job. It was built from an eight-lens
research pass, with every lens fact-checked against primary sources; corrections are applied, failed claims dropped,
and folklore labeled with the reason.

It serves one reader: **the design-director skill** (`.claude/skills/design-director/`), as reference material when
it explores compositions (layer 6), chooses visual evidence (layer 11) and explains a decision. It does not replace
the skill's method, rubric, benchmarks or spec template, and it never overrides the project's written rules: the
design canon (`[CUSTOMIZE: path to your design-system canon]`), the marketing-site rules
(`[CUSTOMIZE: path to your marketing-site rules]`), `.claude/rules/hig-design-principles.md`, recorded owner decisions,
or the uiux-designer's UX contract.

## One pass: how an agent uses this set

0. **Name the profile** (MKT, APP, DLG, ADM, CAP; `combination-engine.md` 1.1). MKT runs the whole engine; product
   profiles go to the engine's section 5 and follow its procedure (5.2), where interaction, motion, density and states
   come from the uiux-designer's UX contract.
1. **Start from the job, not the look.** Read the brief and product truth (design-director layers 1 and 2). Name the
   section's job (J1 to J10) and the reader's moment (R1 to R6).
2. **Generate candidates with the engine** (`combination-engine.md` section 3): seed archetypes from the job row,
   strike clashing values with the cross-consistency matrix and each kept option's Compatibility section, run the rule
   pass against the project's written rules (section 2.9), apply the page sequence rules, and produce 2 or 3
   candidates: Safe is the job's default row, and the others differ in skeleton (archetype, layout, graphic, motion,
   interaction, density), not only in color or type.
3. **Respect precedence.** The project's written rules and recorded owner decisions outrank research and benchmarks.
   Where they disagree the combination is RULE-BOUND: the rule stays the default, the research is the case for change,
   and the conflict goes to the owner-decision list (`[CUSTOMIZE: path to the owner-decision list]`). Nothing a rule
   mandates is struck or excluded.
4. **Look up each option you use** in its lens file for build notes, accessibility and cliche risk; for motion,
   `motion.md` and then the motion-director's effect matrix, at
   `.claude/skills/motion-director/references/effect-matrix.md`.
5. **Justify every choice with its mechanism.** Each choice in a candidate carries a study key (for example
   [FESSENDEN-2018]) or a rubric id with its standing (for example C10, Judgement). Open `science-and-psychology.md`
   for the finding and its limits before leaning on it. A V3 entry is a lead, never a reason on its own. "Cleaner",
   "modern" and "better UX" are not reasons.
6. **Check folklore before writing a rationale.** The folklore register at the end of `science-and-psychology.md`
   lists claims never to use (golden ratio, "7 plus or minus 2", "users don't scroll", "50 ms to leave", the 60,000x
   visuals myth, dyslexia fonts, blue means trust, and others) and what to say instead.
7. **Hand over** the candidates side by side, each with ASCII wireframes at 1280 and 390, a one-line idea, the id
   string and its gloss in plain words, QOC lines, CAREFUL conditions, RULE-BOUND items and owner flags, into
   design-spec section 6; open decisions go to section 10. Status stays DRAFT until the owner's go.

## How evidence is labeled

| This set | Meaning | Design-director source label |
|---|---|---|
| Study key, V1 or V2 | an empirical finding read at primary or reliable secondary level | Ref |
| Study key, V3 | not verified; a lead only | Judgement until verified |
| Convention | common practice with no study behind it | Judgement |
| The design canon, the marketing-site rules, `hig-design-principles.md`, a recorded owner decision | a written project rule | Rule |
| Rubric id (C1 to C29) | the standing in the rubric's own Source column: Rule, Ref or Judgement | as the rubric says |
| "Judgement" written inline | the research pass's own design opinion | Judgement |

## Id scheme

| Prefix | Dimension or lens | File |
|---|---|---|
| J1 to J10, R1 to R6, N1 to N3 | job, reader moment, density | `combination-engine.md` |
| M0 to M9 | motion budgets, mapped to the motion-director's effects E1 to E38 | `motion.md` |
| L1 to L20 | layout | `layout.md` |
| T1 to T17 | type treatment | `typography.md` |
| K1 to K16 | color mode and treatment (K, because C1 to C29 are rubric checks) | `color.md` |
| G0, G1 to G15 | graphics and imagery (G0 = no visual) | `graphics.md`; G0 in `combination-engine.md` |
| P1 to P18 | presentation and persuasion (treatments) | `presentation.md` |
| I0 to I18 | interaction (I0 = read-only) | `interaction.md` |
| A1 to A20 | section archetypes | `section-archetypes.md` |
| B1 to B16 | brand distinctiveness (treatments); B3 is the project's owned asset kit | `brand-distinctiveness.md` |
| [AUTHOR-YEAR] | study keys | `science-and-psychology.md`, `sources.md` |

Lens option numbers keep the research dossier's order (for example layout O8 is L8), so each option can be traced back
to its source report. The engine's section 6 maps every id to its name. The project's written rules carry whatever
ids the project gives them; this set names them in words.

## File map

| File | What it holds |
|---|---|
| `README.md` | this guide, the id scheme and the evidence labels |
| `combination-engine.md` | precedence and the RULE-BOUND degree, the ten dimensions with per-job defaults, the cross-consistency matrix (WORKS, CAREFUL, CLASH, RULE-BOUND), the slot for the project's written rules, the one-pass procedure, three worked marketing examples with wireframes, the product-screen block with a worked dialog, and the id index |
| `motion.md` | the motion budgets M0 to M9, each mapped to the motion-director's effects, with example tokens, profile limits and matrix rows |
| `layout.md` | 20 layout options: grids, heroes, rhythm, density, sticky splits, container queries |
| `typography.md` | 17 type treatments, WCAG type rules, contrast facts to compute per brand |
| `color.md` | 16 color modes and treatments, the precedence table, how to build a contrast table |
| `graphics.md` | 15 kinds of visual evidence, the shared image build baseline, LCP facts |
| `presentation.md` | 18 ways to present arguments, numbers, comparisons and proof, with the ethics gate |
| `interaction.md` | 18 interaction patterns, response-time limits, target and focus rules |
| `section-archetypes.md` | 20 section types, the A8 pinned-story conditions, page-level sequence rules |
| `brand-distinctiveness.md` | 16 brand treatments, how to build an owned asset kit, the corrected generated-site tell |
| `science-and-psychology.md` | every study with citation, finding, method, limits, verification level and design rule; then the folklore register |
| `sources.md` | the bibliography with URLs, grouped by lens, plus the project sources that govern values and words |

## Conflicts with written rules

Where research points one way and a written project rule another, the written rule stands in every design until the
owner decides (design-director SKILL.md, "Precedence"). Do not "fix" these in a page; list the ones a design touches
in its spec (design-spec section 10) and keep each one, with options, a recommendation and the default until ruled, in
the owner-decision list (`[CUSTOMIZE: path to the owner-decision list]`). Typical conflicts this research raises
against house styles:
- a mandated gradient on display headings (research: one accent per viewport, rubric C9, the generated-site tell);
- decorative gradient orbs or glass cards (research: B2, B14 and the tell sources);
- one color meaning both "primary action" on one surface and "success" on another;
- a fixed hero height of about 90vh with no peek (research: about 80svh with the next section visible);
- an entrance animation from opacity 0 on the hero headline, which is often the LCP element;
- a brand accent used for small text below 4.5:1;
- ambient animation that runs past 5 s with no pause control (WCAG 2.2.2).

## Corrections applied from the fact-checks (headline list)

- Dyson and Haselgrove 2001, as reported in [DYSON-2004] (the paper itself was not opened): about 55 cpl gave better
  comprehension than 100 cpl; long lines read faster (Dyson and Kipping 1998, same source). "55 is optimal" is
  overstated.
- Next.js 16: `priority` is deprecated; `preload` does not set `fetchPriority` by itself; `qualities` defaults to
  `[75]`.
- Gradients: hex, `rgb()` and `hsl()` tokens still interpolate in gamma sRGB; use `oklch()` tokens or `in oklab`.
- The generated-site tell names purple gradients on white, not purple on dark; light mode alone does not escape it.
- Choice overload: real under four moderators [CHERNEV-2015], not a myth and not a law.
- Faces did not pull attention into ignored areas; above-the-fold faces hurt task performance [DJAMASBI-2012].
- Site of the Year 2023 was Lusion v3 (Prometheus Fuels won in 2021).
- Dropped as unsupported: the Wise hex codes, typeface name and type-style counts; Stanford's 46.1%; Liquid Glass
  "beta 3"; the Doherty 400 ms threshold; the "mono is dull" line; "Tuch favors media right of the headline"; the
  Norman 2016 clarification.
- Became Judgement, not mechanism: "low numbers backfire", "stale dates hurt more than none", peak-end applied to web
  pages.
- Rubric numbers replaced dossier numbers: hero headline about 8 words (not 12); 44px targets (not 24); 12px text
  floor (not 11).

The full list sits in each lens file beside the option it affects and in `science-and-psychology.md`.

## Known gaps

- **Motion** had no research lens in this pass. `motion.md` maps the motion budgets to the motion-director's effect
  matrix (E1 to E38) and its science file, which carry the motion evidence; durations and easings are mostly
  convention there too.
- Unverified: visual clutter metrics (Rosenholtz 2007), Material 3 window size classes and Apple HIG layout canon,
  mobile-specific scroll data, right-to-left layout beyond the mirrored F, non-native readers and typography, kinetic
  web typography, illustration against photography and trust, financial-promotion rules for any regulated market.
- Many example sites are marked [UNVERIFIED] or "not re-checked"; look before citing one.
- Product figures in a real spec come only from the project's own source of truth
  (`[CUSTOMIZE: path to the source of product figures]`); the worked examples in `combination-engine.md` use a
  fictional product and illustrative numbers.

## Related

- `.claude/skills/design-director/SKILL.md`: the method this set serves ("Precedence", layers 6 and 11).
- `.claude/skills/design-director/references/critique-rubric.md` and `references/design-spec.md`: rubric ids and the
  spec sections 6 and 10 the candidates fill.
- `.claude/skills/motion-director/SKILL.md`: the motion reference behind `motion.md`, where installed (pack:motion). Without it, `motion.md` still states each budget; the effect ids are then names only.
- `.claude/rules/hig-design-principles.md`: the written rule for behavior, accessibility and motion on every surface.
- `.claude/skills/frontend-design-system/SKILL.md`: tokens, components and quality gates once a direction is chosen.
