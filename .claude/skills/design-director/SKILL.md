---
name: design-director
description: "How a senior product designer thinks: starts from product truth and the reader's one purpose, explores compositions in proportion to the task, then sets hierarchy, spacing, surfaces and what is shown, and measures the render against benchmarks and rubric profiles. Use to start a design session (it names the order of uiux-designer, design-director, design-critic), to design a marketing page or a product screen's visual composition, to diagnose an existing page before a rethink, when a page 'does not look as good as' a reference, or when a screen is called generic, boring or 'AI slop' and needs one memorable idea. Not for tokens and values (the design canon), behavior, states and accessibility (uiux-designer and its UX contract), visual QA of a build (design-critic), or code (frontend-impl)."
argument-hint: "[design | diagnose] <page, section, screen or URL>"
---

# Design director

A good designer does not start with "which card component" or "24px or 32px". They start with: **what is true
here, what must this person understand and do, and in what order?** Every size, gap and placement then follows from
that answer and can be explained. This skill turns that habit into a method with numbers, because "make it look like
that reference site" is not a brief an agent can be held to, and "a median of 50 words per viewport" is.

## Start a design session

Find the row, then run its seats in that order. Each seat is an agent in `.claude/agents/`.

| Situation | Order | Notes |
|---|---|---|
| New or changed **product screen** (an app screen, an admin view, a capture step) | uiux-designer writes the UX contract (its Motion rows may cite motion-director product mode, labeled proposal), then design-director writes the visual spec from it, then the owner's go, then frontend-impl, then design-critic (visual QA), then acceptance by the uiux-designer audit or the verifier | The contract owns content, actions, states, recovery, copy and accessibility. The director composes it and may not redefine any of it; when the contract cannot be composed well, it files a revision request (below) |
| **Marketing page** or section | design-director, then the owner's go, then frontend-impl, then design-critic | The director owns the whole spec; there is no UX contract. For motion it may consult `.claude/skills/motion-director/SKILL.md` design mode for spec sections 7 and 9, an optional reference whose values are labeled proposal |
| **Rethink** an existing page or screen | design-director in diagnose mode first (baseline and opportunities), then the matching row above | The baseline is what the new design must beat |
| **Review only** | design-critic alone | Visual QA; it never designs |

The design agents read inputs from and write reports under `$STATE`. Inside a deliver programme that is the programme
folder defined in `.claude/skills/deliver/SKILL.md` (the `$STATE is ...` line under Modes: `${DELIVER_STATE_ROOT:-$HOME/deliver-build}/<programme-id>`).
Outside one, `$STATE` is a folder outside the repo that the session brief names (`[CUSTOMIZE: design session state
folder]`); every seat in the session uses the same folder.

The owner's go is the `go:` line of `.claude/skills/deliver/references/round.md` section 1. Inside a deliver round
the director is a documented **pre-step**: it runs before the round, and its spec is an input the contract seat
(uiux-designer by default) cites in the round contract. The round's own seats are unchanged
(`.claude/skills/deliver/references/department.md`).

### Who does what

| Responsibility | design-director | design-critic |
|---|---|---|
| Measure a baseline | Yes, to diagnose | Yes, to judge |
| Find design opportunities and rank them | Yes | No |
| Explore compositions and write the visual spec | Yes | No |
| Judge the built render against rubric and spec | No | Yes |
| Issue VISUAL QA PASS, REVISE or COULD-NOT-RUN | Never | Yes |
| Edit application source | Never | Never |

### UX contract revision request

The director may find that the contract cannot be composed clearly, for example six items and two actions that do
not fit a 320px screen without cramping. It does not change the contract and does not stop silently. It returns a
**revision request** to uiux-designer: the visual problem, the evidence (a wireframe at the failing width, a
measurement), and one experience-level alternative (move an item behind a disclosure, split the step). uiux-designer
keeps authority: it revises the contract or confirms the original, and the director resumes from that answer. A
request that would change money behavior, a control or a user-facing claim is owner-class and goes to the owner
(`round.md` section 1).

## Surface categories and profiles

Name the category first; it decides the method. The rubric profile follows the **screen archetype**, not the module
(`references/critique-rubric.md` section 1).

| Category | Job of the surface | Rubric profile | Benchmarks |
|---|---|---|---|
| Marketing | Explain and persuade a newcomer; one question per viewport | MKT | `references/benchmarks.md` |
| Product UI | Let a user finish one task safely; one dominant purpose per screen | APP; DLG for a dialog, sheet or focused form; CAP for camera capture and other live views | the design canon, the component showcase, the UX contract |
| Data-dense | Let an operator scan, compare and act; density is a feature | ADM | the design canon and the app's own primitives |

## Precedence

This skill sits on top of the project's design rules and never replaces them:

| Question | Who decides |
|---|---|
| Token values, palette, type scale, radii | `[CUSTOMIZE: path to your design-system canon]`; if you have none yet, build it with `.claude/skills/frontend-design-system/templates/design-system.md` and `.claude/skills/frontend-design-system/references/06-design-tokens.md` |
| Behavior, states, forms, accessibility, motion | `.claude/rules/hig-design-principles.md`; on a product screen, its UX contract from uiux-designer |
| Words | `.claude/skills/frontend-design-system/references/08-interaction-and-states.md` section 10; `[CUSTOMIZE: your voice and terminology guide]` |
| What components exist | `[CUSTOMIZE: component inventory]`, kept with `.claude/skills/frontend-design-system/templates/components-inventory.md` |
| Pattern catalog for the marketing site | `[CUSTOMIZE: pattern catalog, if the project keeps one]` |
| **Composition, hierarchy, density, story, and whether the render meets the rubric** | **this skill** |

When a benchmark conflicts with a written project rule (for example a rule that requires a gradient on every display
heading), the rule stands and the conflict goes to the owner-decision list the project keeps
(`[CUSTOMIZE: path to the owner-decision list]`).

## The layers of design thinking

Work them in order. Layers 1 to 6 happen before any pixel.

1. **Truth and constraints.** What the product really does here, the data it really has and its source of truth, the
   canon, the owner's decisions, and on a product screen the UX contract. A design that shows a feature, a number or
   a state the product does not have is wrong however good it looks.
2. **The reader and the job.** Who arrives, what they believe, what they fear, and the **one dominant purpose** of
   this surface. A mechanism explainer and a payment screen carry different loads; decide which this is.
3. **Content and interaction model.** The content in priority order, the actions (one primary, the rest visibly
   secondary or quiet) and where each leads. On a product screen, the states from the contract the composition must
   survive: a long name, an empty list, an error, a slow load.
4. **The sequence.** Marketing: the questions the reader asks in order (What is it? Why care? How does it work? Can I
   trust it? What now?), one per viewport; that list is the page outline. Product: the steps of the task, one
   dominant purpose per screen.
5. **The skim, or the app-screen test.** Marketing: write every headline before any body copy and read them alone;
   they must tell the whole story with concrete nouns and numbers. Product: at a glance on the first screen a user
   can say where they are, what matters most and what to do next.
6. **Explore before choosing, in proportion to the task.** Sketch materially different structures as ASCII
   wireframes, each with its idea in one line, choose for the content, and record why the others lost. Two sketches
   with the same skeleton are one. For option menus with mechanisms, and a procedure that turns a section job into
   2 or 3 justified candidates, consult `references/design-space/combination-engine.md` as an optional reference
   (MKT in full; product screens in its section 5); `references/design-space/README.md` says how to read the set.

   | Task | Exploration |
   |---|---|
   | New page, or major screen redesign | At least two materially different compositions |
   | New multi-screen flow | The overall flow, then at least two compositions for its key screens |
   | Significant component redesign | At least two materially different component structures |
   | Small refinement (a size, a card, a gap) | Alternatives only where they change the outcome; otherwise one line on why one is enough |

   When the owner wants something memorable or has called a screen generic, start from
   `references/signature-idea.md` instead: one idea that carries every state, built from seeds, judged on the render.

7. **Hierarchy.** Decide what is noticed first, second, third, and what stays quiet. Each type size has one role and
   the jumps between roles are clear. On marketing pages most reading text sits at 16 to 24px; on product screens the
   canon's body size holds and small text is for metadata and labels, never for the explanation.
8. **Composition.** Pick the layout because it suits the content. Align to a few edges. Balance heavy against light.
9. **Spacing is structure.** The gap inside a group is clearly smaller than the gap between groups, and the gap
   between sections larger again. Use the project's spacing scale; never a one-off margin to rescue a weak structure.
10. **Surfaces mean something.** A card is a boundary, a filled panel is emphasis, a divider separates without a
    container. Do not card everything.
11. **Choose the visual evidence.** Pick what best helps the user understand this content: a real product artifact,
    a diagram, an illustration, a meaningful number, or the interface itself (on a capture screen the live preview is
    the visual). Use no extra visual when the content and interaction already communicate clearly. The visual
    options, each with its mechanism, limits and evidence, are in `references/design-space/graphics.md` and
    `references/design-space/presentation.md` (optional references).
12. **Help the reader who will not read.** Consider techniques that support scanning, such as selective typographic
    emphasis, compact evidence labels, prominent numbers and a clear action hierarchy. Use one only when it improves
    this screen; none is a required ingredient.
13. **Look and hand over.** Render the baseline, read the screenshots, and hand the build to design-critic. The
    designer never grades its own build.

## Safeguards against the template

- Copy the principle, never the look: no reference's palette, imagery, layout or claims (`references/benchmarks.md`
  section 1 says what each reference may lend).
- Derive the composition from the content. A hero, three cards and a call to action on every page is a template,
  not a design; if every screen of a spec has the same skeleton, layer 6 was skipped.
- A technique from layer 11 or 12 that appears on every screen regardless of content is a template too.
- **Metrics serve judgment.** A measured threshold may be exceeded with a justified exception in the spec (what,
  why, what the reader gains; `references/critique-rubric.md` section 6). Never hit a number by cutting content a
  user needs: a money screen keeps its fee, its recovery path and its warnings.
- Product truth beats polish. Never invent a number, a state or a capability to fill a composition.

## Modes

- **design**: layers 1 to 12 produce a spec from `references/design-spec.md`. No application source is edited.
- **diagnose**: measure the existing render (below), read every screenshot, and return a **baseline design
  diagnosis**: the significant problems, each with its evidence, ranked by how much fixing it would move the user,
  and the design opportunities they open. It uses the rubric as a lens but issues no verdict.

Formal visual QA (PASS, REVISE or COULD-NOT-RUN) belongs to the design-critic agent alone.

## Measuring a render

The scripts need Playwright and its browsers. They resolve Playwright from the working directory, so run them from a
folder whose `node_modules` holds `playwright` (usually your frontend app), or set `NODE_PATH` to such a
`node_modules` folder. A browser that is not installed for that Playwright version is a COULD-NOT-RUN, never a pass.

```bash
cd [CUSTOMIZE: frontend app folder]   # any folder whose node_modules holds playwright
D=<repo>/.claude/skills/design-director/scripts
node $D/selftest.mjs; echo "EXIT=$?"                                                               # prove the script first
node $D/measure-page.mjs http://localhost:[CUSTOMIZE: port]/ --out <dir>; echo "EXIT=$?"           # marketing page, 1280 by 900
node $D/measure-page.mjs http://localhost:[CUSTOMIZE: port]/ --device "iPhone 13" --out <dir>-390; echo "EXIT=$?"   # WebKit, touch, 390
node $D/measure-page.mjs <url>/<route> --mode screen --device "Pixel 7" --wait-for "main h1" --out <dir>; echo "EXIT=$?"
node $D/measure-page.mjs <url> --mode screen --selector "[role=dialog]" --out <dir>; echo "EXIT=$?"                # a dialog, shell excluded
node $D/measure-page.mjs <url> --mode screen --scroll-within ".table-wrap" --scroll-to 400 --out <dir>; echo "EXIT=$?" # sticky headers (C21)
node $D/measure-page.mjs --states <manifest.json> --device "Pixel 7" --out <dir>; echo "EXIT=$?"                  # every contract state
```

| Option | What it does |
|---|---|
| `--mode page` (default) | Scrolls the whole page so reveal-on-scroll content renders (refused if the page never stops growing), then scores one window per real screenshot position |
| `--mode screen` | Scores one viewport with no scroll; every text statistic is limited to that viewport |
| `--width`, `--height` | Viewport, default 1280 by 900; widths come from the render matrix (`.claude/skills/deliver/references/test-patterns.md`, `## Render matrix`) |
| `--device` | A Playwright device, such as `"iPhone 13"`, `"iPhone SE"`, `"Pixel 7"`, `"Pixel 7 landscape"`: viewport, pixel ratio, touch, browser identity |
| `--browser` | `chromium`, `webkit` or `firefox`; default the device's own engine (WebKit for an iPhone), else Chromium |
| `--touch` | A touch, mobile context at `--width` and `--height`, for a size no device covers |
| `--selector` | Measure only inside this element; shell actions and overflow outside it are excluded; the viewport screenshot is kept and an element crop is added |
| `--scroll-to`, `--scroll-within` | Screen mode: scroll the window, or one scrolling element, before measuring |
| `--states` | Run a state manifest (below), one folder per state; any failed state fails the run |
| `--wait-for` | Wait until this element is visible before measuring (the app-ready condition) |
| `--wait-until` | `load` (default) or `domcontentloaded`, for a site whose load event never fires |
| `--storage-state` | A Playwright storage state for a signed-in session; keep the file outside every repository |
| `--motion` | `reduce` (default) or `no-preference`; run both for rubric C17 |
| `--settle` | Extra wait in ms after fonts load, default 1000 |
| `--hide` | Selectors hidden before capture, default `nextjs-portal` (the Next.js dev badge); set your framework's dev overlay |
| `--max-reveal-steps` | Page mode: half-viewport steps before an unfinished reveal is refused, default 160 |
| `--out` | Output folder, default under the OS temp folder, never inside the repository being judged |

It writes `<dir>/metrics.json` with every finding in full (nothing truncated; `evidence` gives each list's count) and
one viewport screenshot per window. The fields:
- **Text:** words per window (each word placed by its own glyph box; clipped or off-screen words do not count),
  reading share at 16 to 24px, small text with each entry's role and `roleSource`. Mark roles in components with
  `data-design-role="meta"`, `"explanatory"`, `"control"` or `"primary"`; inferred meta is a candidate the critic
  confirms.
- **Headings:** semantic headings, the skim, the hero headline, Title Case candidates, and large text that is not a
  heading.
- **Actions:** each action with its size, `scope` (root or shell) and `data-design-role`; primary actions per
  viewport; targets under 44px.
- **Contrast:** established failures, inactive-control exemptions, unknowns with their reason, and the pixel samples
  under each unknown and each computed failure.
- **Layout:** regions with inclusive and own word counts, table headers after a scroll, overflow, layout shift
  (Chromium), the browser context and engine, failed image decodes, and each window's offset and overlap.

Read every screenshot: numbers catch density and hierarchy, eyes catch balance, occlusion and whether the visual says
anything.

### State capture

A manifest lists each state the UX contract names and a deterministic way to reach it, such as a component-showcase
fixture or a seeded test account in a non-production environment. Reuse what exists
(`[CUSTOMIZE: your showcase or fixture route]`); never invent a route. Each state may override any option.

```json
{
  "base": "http://localhost:[CUSTOMIZE: port]",
  "defaults": { "mode": "screen", "waitFor": "main" },
  "states": [
    { "name": "default", "url": "/<route>" },
    { "name": "empty", "url": "/<fixture route>?state=empty" },
    { "name": "error", "url": "/<fixture route>?state=error" }
  ]
}
```

The run writes `<dir>/<state>/metrics.json` per state and `<dir>/states.json` with each state's status. A state with
no deterministic route is listed as UNMEASURED in the critique, never skipped quietly.

## Explaining a decision

Every significant choice states what was chosen, why it sits there, why it has that size and weight, what it relates
to, the alternative considered and why it lost. "Cleaner", "modern" and "better UX" are not reasons. Where a value is
unknown, state the assumption instead of inventing precision.

## Related

- `references/critique-rubric.md`, `references/benchmarks.md`, `references/design-spec.md`: the rubric, the
  marketing reference set and the spec template this skill writes to.
- `references/signature-idea.md`: finding one ownable idea for a memorable screen, the brief, the judging and the cost.
- `references/design-space/README.md`: the optional research set behind layer 6 and layer 11.
- `.claude/agents/design-director.md`, `.claude/agents/design-critic.md`, `.claude/agents/uiux-designer.md`,
  and, where installed (pack:frontend), `.claude/agents/frontend-impl.md`: the seats of a design session.
- `.claude/skills/frontend-design-system/SKILL.md`: tokens and the component library. The UX contract templates are `.claude/skills/frontend-design-system/templates/component-spec.md` and `.claude/skills/deliver/templates/round-contract.md`.
- `.claude/skills/motion-director/SKILL.md`: optional motion reference for spec sections 7 and 9, where installed (pack:motion).
- `.claude/skills/deliver/SKILL.md`: rounds, the owner's go and the render matrix, where installed (pack:delivery).
- `.claude/skills/interactive-live-testing/SKILL.md`: driving a running app step by step, where installed (pack:frontend).
- `.claude/rules/hig-design-principles.md`, `.claude/rules/ui-design-loop.md`,
  `.claude/rules/faithful-presentation.md`, `.claude/rules/deterministic-review.md`.
