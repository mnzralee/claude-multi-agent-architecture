# Visual system: typography, color, surfaces, layout and responsive behavior

Load this in design mode at step 7 (specify), and in review mode for categories 4 to 7 and 10. The rules that hold the tier and the target come from the charter ([ux-charter.md](../templates/ux-charter.md)). Accessibility floors are in [accessibility-and-i18n.md](./accessibility-and-i18n.md). Script-specific typography is in section 6 of that file.

## 1. What the skill must know

The skill has strong working knowledge of these 35 areas.

| Group | Areas |
| --- | --- |
| Type | typography; typeface selection; font pairing; font metrics; optical sizing; variable fonts; hierarchy; line length; line height; tracking; kerning; text contrast; numerical typography; editorial rhythm |
| Color | color theory; semantic color systems; color contrast; light/dark themes |
| Surface | surface hierarchy; borders; shadows; elevation; opacity; gradients; texture |
| Layout | spacing systems; grids; alignment; proportions; density |
| Imagery and composition | iconography; imagery; visual balance; composition; responsive layout |

Knowing an area is not a reason to use it. Each area that shapes the product gets a decision and a reason in the rationale table of the charter. An area with no decision is N/A.

## 2. Typography

- Typography is structural, not a final cosmetic pass. Decide it before layout, because it fixes the hierarchy, the density and the line lengths.
- Select typography from the product's personality, reading conditions, language requirements, content density, platform and technical availability.
- Never default to a fashionable typeface without a reason. Inter is one such default, and so is whatever the last generated interface used. A common default with a recorded reason is fine.

What to decide and record:

| Topic | Decide |
| --- | --- |
| Typeface and pairing | The families, the role of each, and why. One family is a valid answer |
| Metrics and optical sizing | x-height and cap-height against the size steps. Use optical sizes where the family has them |
| Variable fonts | Use them when the family offers the axes the design needs and the payload allows. Otherwise use static weights |
| Hierarchy | A type scale with a named role for each step. Every heading, label and body style comes from the scale |
| Line length | A measure for running text, in characters per line. Check it for the scripts used |
| Line height | A value per role. Tall marks and dense scripts need more (accessibility-and-i18n.md section 6) |
| Tracking and kerning | Default unless a display size needs adjusting. No added tracking on joined scripts |
| Text contrast | The floors in accessibility-and-i18n.md section 1, computed by script |
| Numerical typography | Tabular numerals where numbers align in columns. Proportional numerals in prose. State the numeral system for each locale |
| Editorial rhythm | One vertical rhythm: consistent spacing between paragraphs, headings and lists |

The typeface row of the rationale table also states:

- The reading conditions, and the script and numeral coverage. Check that every glyph, diacritic and mark the product needs renders, with no fallback to an unrelated face.
- The license, and what it permits: commercial use, embedding, self-hosting.
- The delivery: a self-hosted subset or system fonts, with a named fallback stack.
- The payload cap, from the performance budget ([motion-and-interaction.md](./motion-and-interaction.md) section 8).

A paid font is an owner decision. Never add a font whose license is unstated. An unknown license is UNKNOWN and blocks that asset.

## 3. Color system

Color decisions have semantic intent. Define a color for a job, never for its look.

Define, where appropriate, these 14 elements:

- brand colors
- primary and secondary actions
- backgrounds
- surfaces
- borders
- primary, secondary and muted text
- success
- warning
- error
- informational states
- selected and active states
- focus states
- disabled states
- dark-mode equivalents

Rules:

- Color is never the sole mechanism for communicating meaning. Where color carries a state, add a non-color cue: an icon, a label, a shape, a pattern or a position.
- Consider contrast, color-vision deficiencies, cultural meaning where relevant, visual fatigue, and consistency across states.
- A dark theme is not an inversion. Define every semantic token for both themes and check the contrast again.
- Opacity lowers contrast. Compute contrast on the composited color, not on the token before it is blended.
- Foundation colors are primitives. Components use semantic tokens, not primitives, so that a change to the brand color is one edit ([exploration-and-handoff.md](./exploration-and-handoff.md) section 4).

The contrast matrix:

1. Compute contrast by script for each text and background token pair, and for each UI-boundary token (borders, focus rings, icons that carry meaning).
2. Do it across every state (default, hover, focus, active, selected, disabled) and both themes.
3. Compare each result with the floors recorded in the charter. The default floors are 4.5 to 1 for text and 3 to 1 for large text and UI boundaries.
4. Where color carries state, require the non-color cue.
5. Specify forced-colors behavior for every custom component: what stays visible when the system replaces the palette.
6. Color-blindness simulation is optional. APCA is advisory only. Neither replaces the floors.

## 4. Surfaces, spacing, iconography and imagery

Surface and depth. Surface hierarchy, borders, shadows, elevation, opacity, gradients and texture each need a purpose: separating layers, showing what can be acted on, or showing state. A gradient, shadow, radius or card with no purpose is a flag in the rationale table. It is not a ban.

Spacing, grids and density.

- One spacing scale: a base unit and its steps. Every gap comes from it.
- One grid per breakpoint. Alignment follows the grid edges. Proportions stay consistent across screens.
- Density is a decision per user type, recorded in the charter. Expert tools may be dense. A public service is more open. Density never drops a touch target below its floor.
- Excessive whitespace does not by itself mean premium design.

Iconography.

- One family, one stroke weight and one size set.
- An icon whose meaning is not universal carries a text label.
- Directional icons need a mirrored variant for right-to-left ([accessibility-and-i18n.md](./accessibility-and-i18n.md) section 5).

Imagery.

- Each image has a purpose. It carries alt text, or it is marked decorative.
- Each image has provenance and a license in the asset register of the contract. Generated imagery needs owner approval and recorded provenance.
- Look first for the owner's brand assets. They are DECIDED inputs. Creating brand marks is out of scope unless the owner asks.

Balance and composition. Check the visual weight of each screen at its smallest and largest declared viewport. Check the focal point against the task the screen serves.

## 5. Responsive and adaptive behavior

Design behavior, not merely desktop and mobile screenshots. The goal is an intentional experience across viewport sizes, not a desktop layout squeezed into a phone. For a significant interface, specify these 12 things.

| Item | Specify |
| --- | --- |
| Breakpoints or breakpoint strategy | The widths or the container rules, and why they sit there |
| Fluid sizing | Which sizes scale and between which bounds |
| Layout transitions | How layout changes between sizes, and what does not move |
| Content priority | What stays, what collapses, what moves behind an action |
| Component rearrangement | How each component recomposes |
| Navigation changes | How navigation changes form across sizes |
| Touch target behavior | Target sizes and spacing for touch |
| Text wrapping | Wrapping, truncation and the longest string allowed |
| Image behavior | Cropping, aspect ratio, resolution switching |
| Density changes | Where density changes with size or input mode |
| Keyboard behavior | Focus order and shortcuts at each size |
| Orientation changes | What changes between portrait and landscape, where relevant |

The design target:

- The charter records the target: primary and floor viewports, input modes, browsers, themes, locales and connectivity. Read it from the project, or ask. When the owner has not named browsers, the default is ASSUMED: evergreen browsers at their last two versions, plus the mobile system browser.
- The owner-declared target wins. Read the anti-pattern "desktop-first layouts that simply collapse on mobile" as a secondary viewport left to collapse with no intent. It is not a ban on desktop-first. A deferred viewport is recorded FUTURE with a minimum-safe behavior (no horizontal overflow, content reachable, no data loss), or it is out of scope.
- Owner-fixed brand and component constraints are inputs.
- Challenging the target is a recommendation and nothing more.
- Every advanced effect has a plain state-change fallback and never carries meaning that the fallback loses. Effects outside the target are dropped.
