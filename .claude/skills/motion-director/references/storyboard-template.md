# Storyboard template (MKT)

The storyboard is the motion spec for a marketing page. It slots into
`.claude/skills/design-director/references/design-spec.md`: the header, scene table and beat tables go in section 7
(chosen design), the budget and capture lines in section 9 (targets and exceptions), the lost motion concept in
section 10. It stays DRAFT until the owner's go. Product screens get no storyboard: they get the per-state table of
SKILL.md "Product-screen mode".

**Rules for filling it in.**
- One scene per reader question. Each scene root in the build carries `data-scene="<scene id>"`.
- One beat row per moving thing. Every beat has an ID from `effect-matrix.md`, one job, a trigger, a range, timing,
  easing and a **rest frame** (the scroll position where its motion has finished and its text is readable).
- **Positions.** VH means one viewport height (100vh in CSS). Write each range in VH from the scene's top and in
  pixels at **1280 by 900**, the `measure-page.mjs` default viewport (1 VH = 900 px). The capture table writes each
  beat's absolute `scrollY` per run type as an expression (the scene's top plus the offset), because pin spacers exist
  only in the Full run; the critic turns the expressions into numbers at review with `scripts/scene-offsets.mjs`
  (`review-checks.md` section 2).
- **Timing and captures.** `metrics.json` is read about 600 ms after a scroll and the screenshot at least about 1.8 s
  after. A time-based beat that must be read from metrics finishes within about 600 ms of its trigger; a scrub's
  catch-up (`scrub` in seconds) stays at or under 0.6 (SKILL.md step e).
- **Fact carried** is the one fact the scene leaves behind, with its source file and line. Invent no figures
  (`.claude/rules/faithful-presentation.md`; the project's source of truth, `[CUSTOMIZE: path]`).
- **Fallback columns** say what the reader **sees instead**, never "disabled". The Static column is F evidence only:
  `measure-page.mjs` cannot turn JS off, so the critic checks the server-rendered markup.
- **DOM added** names each element the beat adds and its reason (layout, semantics or accessibility), and where the
  code lives (the screen's own file unless used by three screens, or unless the screen file would pass 300 lines
  without it), per SKILL.md "Composition".
- **Prescribed motion.** Motion a written project rule prescribes, which the research disputes, is recorded as built
  with "conflict: <owner-decision entry>" (SKILL.md step b, "When a project rule prescribes the motion").
- The project's writing rules apply to every word (`[CUSTOMIZE: path to your writing or terminology rule]`).

## Header

```
Page:                     <route>                 Profile: MKT
Reader and one purpose:   <from design-spec section 2>
Concepts explored:        A <one line>   B <one line>   chosen <A|B>, why B lost: <one line> (spec section 10)
Hero object:              <the one thing that carries the story>
Signature beat:           <beat id and what it says>, or "restraint: no signature beat" and why
Peak:                     <beat id and the transformation>
Ending:                   <what comes to rest, and the one action, visible at rest>
Easing family:            arrive <token>  move <token>  leave <token>  spring bounce 0   (SKILL.md "Motion character")
Pacing budget:            pins <n> of max 1   longest pin <n> VH of max 2   high-cost effects <n> of max 1;
                          a prescribed pin above the fold adds "pin above the fold, conflict: <entry>" (expected
                          MO5: FAIL, advisory; no exception declared)
Longer than 300 ms:       <beat ids of time-based transitions over 300 ms, each with its job>, or none; a prescribed
                          hero entrance adds "<element>, <duration>, fix path: <entry>" (loops go on the Pause
                          controls line, not here)
Tiers built:              Full | Lite | Reduced | Static
Owner decisions open:     <entries from the owner-decision list this page depends on>, or none
```

## Scene table

| # | Scene id (`data-scene`) | Reader question | At rest: server-rendered frame (Static tier, F) | Fact carried (source file:line) |
|---|---|---|---|---|
| 1 | | | | |

## Beat table

| Beat | Element | Effect | Job | Trigger (once, scrub) | Range: VH from scene top [px at 1280 by 900] | Duration or scrub | Ease | Rest frame: VH [px] | DOM added, reason, file |
|---|---|---|---|---|---|---|---|---|---|
| 1a | | | | | | | | | |

## Beat fallbacks

| Beat | Lite | Reduced | Static (F only) | Phone (iPhone 13, Pixel 7, iPhone SE) |
|---|---|---|---|---|
| 1a | | | | |

## Capture table (absolute `scrollY` at each rest frame, as expressions; the critic computes the numbers at review)

| Beat | Full, 1280 by 900 | Reduced, 1280 by 900 | iPhone 13 | Pixel 7 | iPhone SE |
|---|---|---|---|---|---|
| 1a | | | | | |

## Budget and gates (design-spec section 9)

```
LCP element:              <element>, initial style visible in server HTML (MO2); a prescribed hero entrance from
                          opacity 0 writes "<element>, conflict: <entry>" and proposes the fix in spec section 10
Motion JS loaded:         after LCP, Full and Lite tiers only
GPU layer:                <none | OGL field | three scene>, poster: <file>
Pause controls:           <every loop over 5 s and every auto-updating figure, with location> (MO8); a prescribed
                          loop with no control writes "<element> loops with no control, conflict: <entry>" (the
                          critic still FAILS MO8 at HIGH, with that entry as the fix path)
Flash list:               <hard cuts and theme flips, each a single change> (MO9)
Vestibular:               largest moving area <n>% of viewport; parallax layers <n>; horizontal sections <n>
Captures for the critic:  the capture table above; both --motion settings; iPhone 13, Pixel 7, iPhone SE
Exceptions declared:      <rubric section 6 entries, or none>
```

---

## Worked example: "What happens to a photo you upload" (a section of /how-it-works)

Illustrative only: it shows the format, for an invented photo-backup product. Its signature beat belongs to this
section and is not a default for other pages (SKILL.md, safeguards). The fact used would come from the product's
source of truth (`[CUSTOMIZE: path:line]`); here it is the claim that a photo is encrypted on the device before it
leaves it, so the server never holds a readable copy.

```
Page:                     /how-it-works (illustrative section)        Profile: MKT
Reader and one purpose:   A first-time reader wants to know whether the service can see their photos.
Concepts explored:        A "The photo becomes the lock": the photo thumbnail morphs into a padlock on the device,
                          then nothing moves.  B "The journey": a horizontal pinned strip that carries the photo
                          from phone to server to backup.  Chosen A. B lost: a horizontal pin disorients (S32),
                          costs a pin and a horizontal section, and an animated journey suggests the readable photo
                          travels to the server, which is the opposite of the fact (S13: never animate a cause the
                          system does not have).
Hero object:              The photo thumbnail, the same SVG element in every scene.
Signature beat:           2a. The photo becomes the lock, then holds still while the reader scrolls on: the
                          stillness itself says "it stays locked".
Peak:                     2a (E17 shape morph).
Ending:                   Scene 3: the lock at rest; one action, "Back up your first photo", visible in server HTML.
Easing family:            arrive --ease-arrive  move --ease-move  leave --ease-leave  spring bounce 0
Pacing budget:            pins 1 of max 1   longest pin 1.2 VH of max 2   high-cost effects 0 of max 1
Longer than 300 ms:       none in this section (2a is scrubbed)
Tiers built:              Full, Lite, Reduced, Static
Owner decisions open:     none in this section
```

| # | Scene id | Reader question | At rest: server-rendered frame | Fact carried |
|---|---|---|---|---|
| 1 | `photo-question` | Can the service see my photos? | Heading "What happens to a photo you upload" and the photo thumbnail, both visible | Sets the question; no figure |
| 2 | `photo-lock` | What happens before it leaves my phone? | The padlock and the caption "Encrypted on your device before upload", visible | `[CUSTOMIZE: source file:line]` |
| 3 | `photo-ending` | Where do I start? | The padlock outline, one sentence, the action button | Points to the first backup |

| Beat | Element | Effect | Job | Trigger | Range [px] | Duration or scrub | Ease | Rest frame [px] | DOM added, reason, file |
|---|---|---|---|---|---|---|---|---|---|
| 1a | Underline under "upload" (an `::after` on the heading's own span) | E3 | focus | once, at scene top plus 0.2 VH [180] | 0.2 VH [180] | 300 ms | `arrive` | 0.2 VH [180] | None: a pseudo-element on the perceived word |
| 2a | The photo thumbnail's path | E17 | connect (peak) | scrub 0.5, pinned | 0 to 0.6 VH [0 to 540] | scrub | timeline `none`, morph segment `move` | 0.6 VH [540], held to 1.2 VH [1080] | One pin stage `div` (layout: GSAP pins a stage, never the animated element) and GSAP's pin spacer (layout); in the section's own file. MorphSVG registered in the one registration module |
| 3a | The action button | E28 press | reward | press | n/a | 100 ms press, about 200 ms release | `arrive` | n/a | None: the state sits on the button itself |

| Beat | Lite | Reduced | Static (F only) | Phone |
|---|---|---|---|---|
| 1a | Same | Underline present, no sweep | Underline present in markup | Same as Reduced |
| 2a | No pin: the morph plays once, 300 ms, `move`, when the scene is half in view | No pin: the end state (the padlock) beside the caption | The padlock outline in server HTML, caption visible | Two stacked stills, the photo then the padlock, caption between |
| 3a | Same | Color and outline change only | Button in markup | Press color and a subtle scale |

| Beat | Full, 1280 by 900 | Reduced, 1280 by 900 | iPhone 13 | Pixel 7 | iPhone SE |
|---|---|---|---|---|---|
| 1a | top(`photo-question`) + 180 | top(`photo-question`) | top(`photo-question`) | top(`photo-question`) | top(`photo-question`) |
| 2a | top(`photo-lock`) + 540 | top(`photo-lock`) | top(`photo-lock`) | top(`photo-lock`) | top(`photo-lock`) |
| 3a | top(`photo-ending`) | top(`photo-ending`) | top(`photo-ending`) | top(`photo-ending`) | top(`photo-ending`) |

(At review the critic runs `scripts/scene-offsets.mjs` per run type, turns each expression into a number, for example
2a Full = 3412, and records the numbers in its report.)

```
LCP element:              the page hero heading (outside this section), visible in server HTML
Motion JS loaded:         after LCP; ScrollTrigger (already registered) and MorphSVG (new, in the registration module)
GPU layer:                none
Pause controls:           none needed in this section (no loop, no auto-update)
Flash list:               none
Vestibular:               largest moving area under 15% of viewport; parallax layers 0; horizontal sections 0
Captures for the critic:  the capture table; both --motion settings; iPhone 13, Pixel 7, iPhone SE
Exceptions declared:      none
```
