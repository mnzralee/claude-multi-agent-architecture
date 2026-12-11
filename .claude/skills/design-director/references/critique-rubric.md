# Critique rubric (visual QA)

The design-critic scores a rendered page or screen with this rubric. The verdict is **visual QA**: it says whether
the render meets the spec and the rubric. It is not acceptance. Acceptance of a product screen belongs to the
uiux-designer audit against the UX contract, or to the verifier against the acceptance criteria.

## 1. Profiles

Pick the profile from the **screen archetype**, not from the module the screen lives in: a full-page settings form
in an admin app is APP, not ADM, and a transaction table in a consumer app is ADM if it is built for scanning. The
spec names the profile (`design-spec.md`, header); a check marked for a profile is scored for it, any other is not
reported.

| Profile | Archetype | Examples |
|---|---|---|
| **MKT** | A marketing page or section that explains and persuades | marketing site pages |
| **APP** | An application screen where a user finishes one task | an account home, a send or checkout step, an item detail, onboarding steps, a full-page settings form in any app |
| **DLG** | A dialog, sheet, drawer or single focused form over another screen | confirm a payment, edit a field, a reason-for-action prompt |
| **ADM** | A data-dense screen built to scan, compare and act | admin queues, tables, reports, analytics |
| **CAP** | Capture and live interaction: a camera feed or other real-time view the user must act within | a face-verification step, document capture |

CAP is scored with every APP and DLG check that applies, plus C22 to C29.

## 2. Contexts and widths

Every width the profile names is a separate run into its own folder. A device row runs on its own engine: an iPhone
descriptor runs on WebKit (Safari's engine), a Pixel on Chromium. Emulation sets the viewport, pixel ratio, touch and
browser identity; it does not reproduce a real phone's camera, GPU, inference speed or browser chrome, so anything
that depends on them is a real-device check for the verifier (section 7).

| Profile | Runs (`measure-page.mjs` options) |
|---|---|
| MKT | Page mode at `--width 1280 --height 900` for the scored numbers; `--device "iPhone 13"` (WebKit, 390), `--device "Pixel 7"` (Chromium, 412) and `--device "iPhone SE"` (WebKit, 320) for the mobile checks, all touch |
| APP | Screen mode at `--device "Pixel 7"` and `--device "iPhone 13"` first, then `--device "iPhone SE"` and `--width 1280 --height 900` |
| DLG | Screen mode with `--selector` on the dialog, at the runs of the screen it opens over |
| ADM | Screen or page mode at `--width 1280 --height 900` and `--width 1440 --height 900`; a second run with `--scroll-within` on the table container for C21 |
| CAP | The APP runs, plus `--device "Pixel 7 landscape"` and `--device "iPhone 13 landscape"`, and a short-height run (`--width 390 --height 560 --touch`) |

Widths come from the render matrix (`.claude/skills/deliver/references/test-patterns.md`, `## Render matrix`); where
the project's matrix names other widths, it wins. Every state the UX contract lists is captured with a `--states`
manifest (SKILL.md, "State capture"), one folder per state.

## 3. Evidence and sources

Evidence: **M** is a field of `metrics.json` from `scripts/measure-page.mjs`; **S** is a screenshot the critic has
read, named by file; **F** is a file:line in source. A finding without its evidence is inadmissible
(`.claude/rules/deterministic-review.md`). `metrics.json` holds every finding in full; `evidence` gives the count of
each list, and the critic reads the whole list, not a sample.

Source says where a pass line comes from, because not every line has the same standing:
- **Rule**: a written project rule (`hig-design-principles.md`, the design canon, an owner decision, the UX
  contract). Not open to exception in a spec.
- **Ref**: the measured reference range in `benchmarks.md` section 2 (marketing only). A pass line beyond the range
  states its buffer and why.
- **Judgement**: a design principle with no measurement or written rule behind it. The critic states its reasoning
  and the screenshot it rests on. A pattern seen in every reference is still Judgement until the owner adopts it as
  a rule.

## 4. Checks

| # | Check | Profiles | Pass line | Evidence | Source | Severity on fail |
|---|---|---|---|---|---|---|
| C1 | The skim tells the story | MKT | Reading only `skim`, a newcomer can say what this is, why it matters and what to do. Each headline names a concrete thing, number or outcome | M `skim` quoted in full | Judgement; every reference skim names concrete things | HIGH |
| C2 | The app-screen test | APP, DLG, ADM, CAP | From the first screenshot alone, at a glance: where am I, what matters most here, what do I do next | S of the first viewport | Judgement, from `hig-design-principles.md` section 1 (the title says what the screen is for; one job per screen). "Five seconds" is a heuristic, not a written rule | HIGH |
| C3 | Hero headline length | MKT | Guidance: about 8 words or fewer; a longer headline carries a justified exception | M `heroHeadline` | Ref: 3 to 6 words | MEDIUM |
| C4 | Headline case | MKT | Sentence case unless a written project rule says otherwise; each `titleCase` flag read against the words (proper nouns are not Title Case) | M `headings[].titleCase`, the heading text | Rule: `hig-design-principles.md` section 11 (sentence case for titles) | LOW |
| C5 | Density | MKT | Median at most 50 words per viewport at 1280 by 900; no viewport above 110 words except an FAQ, legal text, testimonials or the footer, named from the screenshot | M `medianWordsPerViewport`, `wordsPerViewport`, `windows`, S | Ref: medians 29 to 43, plus a deliberate 7-word buffer (`benchmarks.md` section 2) | HIGH |
| C6 | Reading size | MKT | At least 65% of words at 16 to 24px; no `smallText` entry with role `explanatory`; each entry with `roleSource` "inferred" and role `meta` confirmed on the screenshot as metadata | M `readingShare16to24`, `smallText[]`, S | Ref: 0.65 to 0.87 | HIGH |
| C7 | Reading size | APP, DLG, ADM, CAP | Explanatory text at the canon's body size (`[CUSTOMIZE: body size, for example 14px]`) or larger; one step smaller only for dense metadata; the caption step (the project's minimum text size) only for labels and captions; inferred `meta` entries confirmed on the screenshot | M `smallText[]` (viewport scope in screen mode), F | Rule: the design canon's type scale (`[CUSTOMIZE: path to your design-system canon]`); `hig-design-principles.md` section 2 (minimum text size is the caption step) | HIGH |
| C8 | One primary action | all | Each viewport (MKT) or screen has at most one visibly primary action; others are visibly secondary. Shell actions (`scope` "shell") are judged apart from the screen's own | M `primaryActionsPerViewport` where `data-design-role` is set, `actions[]`, S | Rule: `hig-design-principles.md` section 1 | HIGH on APP, DLG and CAP, MEDIUM otherwise |
| C9 | One accent | MKT | At most one gradient-text element per viewport | M `gradientTextPerViewport` | Judgement: the references use none. Where a written project rule mandates a gradient on display headings, the rule stands and the conflict is an owner decision | MEDIUM |
| C10 | Product shown | MKT | A real product artifact (an app screen, a real number from its source of truth) in viewport 1 or 2 | S `screen-01`, `screen-02` | Judgement: all three references do it; a project rule only if the owner adopts it | MEDIUM |
| C11 | Contrast | all | No entry in `contrast.failures` (established: 4.5:1, or 3:1 for large text). Every `contrast.sampled` entry with status `fail-candidate`, and every `contrast.unknown` entry not sampled, judged on its screenshot as CONFIRMED or DISMISSED with the reason. `contrast.exempt` (inactive controls) does not count | M `contrast`, S | Rule: `hig-design-principles.md` section 2; WCAG 1.4.3 for the inactive-control exemption | HIGH for an established or CONFIRMED failure |
| C12 | Targets | all | No `targetsUnder44` entry in a touch run (`context.touch` true), inline links inside prose excepted. Not measured from a desktop run | M `targetsUnder44`, `context.touch` | Rule: `hig-design-principles.md` section 4 | HIGH on APP, DLG and CAP, MEDIUM otherwise |
| C13 | No overflow | all | `horizontalOverflow` false in every run of the profile (scoped to the `--selector` element when one is given) | M `horizontalOverflow`, `documentOverflow` | Rule: the render matrix (`test-patterns.md`, `## Render matrix`) | HIGH |
| C14 | States | APP, DLG, ADM, CAP | Every state the UX contract lists is captured by the `--states` manifest and read (loading, empty, error, success, disabled, and the contract's own); a state with no deterministic way to reach it is UNMEASURED and named | M `states.json`, S per state, the contract's states matrix | Rule: the UX contract; `hig-design-principles.md` section 9 | HIGH |
| C15 | Task fit | APP, DLG, CAP | Where the UX contract marks the task single-screen: its necessary context and primary action are visible without scrolling in every touch run (`actions[].fullyInViewport`). Where the contract allows a longer form: reading order holds, essential context stays near what it explains, and the primary action is reliably reachable (pinned or at the end), with nothing cramped to avoid a scroll | M `actions[]`, S, the contract | Rule: the UX contract decides which kind of task it is | HIGH |
| C16 | Safe areas | APP, DLG, CAP | Every pinned or edge-bound element (a bottom bar, a sheet, a capture control) honors `env(safe-area-inset-*)`. N/A, with the reason, when the screen has no such element | F, S with a device run | Rule: `hig-design-principles.md` section 3 | MEDIUM |
| C17 | Reduced motion | all | The `--motion reduce` capture and a `--motion no-preference` capture of the same state both show the final content, with nothing essential hidden or mid-animation | S of both runs, same state | Rule: `hig-design-principles.md` sections 3 and 10 | MEDIUM |
| C18 | Grouping | all | The gap inside a group is visibly smaller than the gap between groups; the section gap larger again | S, F for the spacing classes | Judgement | MEDIUM |
| C19 | Squint test | all | With the screenshot blurred, the one thing meant to stand out is the thing that does | S | Judgement | MEDIUM |
| C20 | No interruption | MKT | No band under half a viewport breaks the question sequence between two related viewports | M `regions[]` (`ownWords`, `inclusiveWords`), S | Judgement | LOW |
| C21 | Scan and compare | ADM | Numbers in tabular figures and aligned; after scrolling the table (`--scroll-within`), `tableHeaders[].headerInView` true; no value truncated without a way to read it in full | M `tableHeaders[]` from the scrolled run, S, F | Judgement; `faithful-presentation.md` for what a value may claim | MEDIUM |
| C22 | Preview first | CAP | The live preview is the largest element and the instruction is the next thing read; nothing else competes | S per run | Judgement | HIGH |
| C23 | Clear framing | CAP | The face or document guide is visible on any background, and no overlay (mesh, label, control) covers the area the guide asks the user to fill | S of the capture states | Judgement | HIGH |
| C24 | Where am I in the sequence | CAP | The current challenge is distinct from those done and those to come, by more than color | S of each challenge state | Rule: `hig-design-principles.md` section 2 (never color alone) | HIGH |
| C25 | Stable while live | CAP | Live updates do not move the layout: `layoutShift` under 0.1 in Chromium runs; in WebKit, two captures of the same state compared | M `layoutShift`, S | Judgement; 0.1 is the common "good" line for layout shift | MEDIUM |
| C26 | Camera states | CAP | Loading, permission prompt, permission denied, camera unavailable, paused, failed and recovered are each captured by the manifest and each says what to do next | S per state, `states.json` | Rule: the UX contract; `hig-design-principles.md` section 9 | HIGH |
| C27 | Every orientation | CAP | Portrait, landscape and the short-height run keep the preview, the instruction and every control visible and reachable | S per run, M `actions[].fullyInViewport` | Judgement | HIGH |
| C28 | Honest feedback | CAP | Feedback states only what the system knows (a pose detected, a step done); no invented score, percentage or measurement | S, F for the source of each value | Rule: `faithful-presentation.md` | HIGH |
| C29 | Real device | CAP | The capture flow is run once on a real Android phone and a real iPhone; emulation cannot see the camera, inference speed or rendering on that hardware | The verifier's recording or screenshots | The limit of emulation, section 7 | UNMEASURED by the critic; reported for the verifier |

## 5. Qualitative dimensions

Scored for every profile, each as MEETS or FALLS SHORT, with one sentence of reasoning and the screenshot it rests
on. Metrics serve this judgment; they do not replace it.

| Dimension | The question |
|---|---|
| Intent and coherence | Does every screen serve the one purpose the spec names, and do the screens read as one design? |
| Visual balance | Is the weight distributed so the eye has an entry point and a path, with nothing fighting it? |
| Brand authenticity | Does it look like this product (its canon, its own imagery and voice), not like a reference or a template? |
| Content integrity | Is every claim, number and state true to the product and its source of truth? |
| Interaction clarity | Is it obvious what can be pressed, what it will do, and what happened after? |
| Visual comfort | Can a user read it for a minute without strain (size, contrast, line length, motion)? |
| Visual craft and finish | Does it show deliberate control of the details (alignment, proportion, line breaks, component consistency, spacing rhythm, icon sizing, surface treatment, transitions), so it reads as composed rather than assembled? It does not ask for decoration |

FALLS SHORT counts as MEDIUM, except content integrity, which counts as HIGH: a design that claims what the product
cannot do has failed whatever its numbers say.

## 6. Justified exceptions

A spec may declare an exception to a Ref or Judgement check: what is exceeded, why, and what the reader gains (a
money screen keeps its fee and recovery copy even if that costs density). The critic marks it JUSTIFIED when the
reason holds on the screenshot, and then it does not count; otherwise REJECTED, and it counts. A Rule check and the
content integrity dimension take no exception.

## 7. Verdict

Each check of the profile ends as PASS, FAIL, N/A (not applicable, with the reason, such as C16 with no pinned
element) or UNMEASURED (applicable but not measured, with the reason). UNMEASURED is never reported as a pass.

- **VISUAL QA PASS**: no HIGH, at most two MEDIUM, every applicable **Rule** check measured, and every HIGH check
  measured. UNMEASURED Judgement checks are listed and do not count as passed.
- **REVISE**: any HIGH, or three or more MEDIUM. List the fixes in order of how much each moves the user.
- **COULD-NOT-RUN**: the page did not render, a run failed, the script exited non-zero, a HIGH check could not be
  measured, or an applicable Rule check of any severity could not be measured. Name what was missing and what would
  measure it. Never a pass.

What emulation cannot verify (a real camera, on-device inference, hardware rendering, browser chrome, the installed
PWA's safe areas on a notched phone) is listed for the verifier as a real-device check; the critic does not claim it.

## 8. The critic's last question

Before returning VISUAL QA PASS: for each HIGH check, name the change that would have made it fail, and confirm the
render does not contain it. A rubric that cannot fail measured nothing
(`.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md`).
