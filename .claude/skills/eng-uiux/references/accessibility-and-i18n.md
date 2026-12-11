# Accessibility, internationalization and scripts

Load this in design mode at step 7, in review mode for categories 10, 11 and 12, and in any run where the charter names more than one language or script. Accessibility is part of the design, not a post-build compliance exercise. Put its constraints into each component and interaction specification from the start. Duties across skills: this skill specifies, eng-test automates the mechanical checks, eng-verify runs the manual assistive-technology and device checks.

## 1. Target and floors

- The default target for a screen surface is WCAG 2.2 level AA, unless the project's own rules set another. The charter records it. Only the owner changes it, by a D- record ([common-contract.md](../../eng/references/common-contract.md) section 8).
- A legal regime is recorded only when the owner names it. Otherwise it is UNKNOWN. This skill draws no legal conclusion.
- A native surface follows the platform's own accessibility guidance. Record which guidance and which version.
- No conformance claim without measurement. An unmet main-path item is HIGH on the single severity scale ([risk-and-gates.md](../../eng/references/risk-and-gates.md)).

The numeric floors below hold unless the charter records different ones. The criterion numbers are WCAG 2.2. They match the design-system floors in [frontend-design-system](../../frontend-design-system/references/09-accessibility-i18n.md) section 1, which also lists redundant entry and accessible authentication (covered here by the Cognitive accessibility row of section 2) and consistent help (3.2.6, which this file does not list), and the accessibility rules of [hig-design-principles.md](../../../rules/hig-design-principles.md) section 12. Where a project adopts that skill or rule, it is a project design rule and binds as one.

| Floor | Value | Criterion |
| --- | --- | --- |
| Text contrast | 4.5 to 1. Large text (18 pt, or 14 pt bold, and up) 3 to 1 | 1.4.3 |
| Non-text contrast: UI boundaries, focus indicators, icons that carry meaning, chart marks | 3 to 1 | 1.4.11 |
| Target size | At least 24 by 24 CSS px, or spacing that gives the same clearance | 2.5.8 |
| Reflow | No two-dimensional scrolling at 320 CSS px width | 1.4.10 |
| Text resize | Up to 200 percent with no loss of content or function | 1.4.4 |
| Text spacing | No loss when spacing is increased | 1.4.12 |
| Keyboard | Everything operable. No keyboard trap | 2.1.1, 2.1.2 |
| Focus | Visible, and not hidden by other content | 2.4.7, 2.4.11 |
| Flashing | No more than three flashes in any one second | 2.3.1 |
| Dragging | A single-pointer alternative to every drag | 2.5.7 |
| Status messages | Announced without moving focus | 4.1.3 |

## 2. The sixteen accessibility items

Consider each one as applicable. For each, the contract states what the row says. Cognitive accessibility means plain wording, consistent navigation and no unexplained time limits.

| Item | The contract states | Criterion |
| --- | --- | --- |
| Semantic HTML | The element or role for each component, and the landmark and heading structure | 1.3.1 |
| Keyboard navigation | The keys for each action. No trap. Shortcuts that do not clash with the platform's | 2.1.1, 2.1.2 |
| Visible focus | The focus indicator and its contrast. It is never hidden by a sticky element | 2.4.7, 2.4.11 |
| Focus order | The order, matching the reading and visual order. Where focus goes after a dialog closes, a route changes or an item is deleted | 2.4.3 |
| Screen-reader semantics | Roles, states, properties and live regions. Names for custom controls | 4.1.2 |
| Labels and instructions | A visible label for each input. Instructions before the field | 3.3.2 |
| Target sizes | The floor and the spacing | 2.5.8 |
| Contrast | The matrix, computed by script ([visual-system.md](./visual-system.md) section 3) | 1.4.3, 1.4.11 |
| Text scaling | The layout holds at 200 percent | 1.4.4, 1.4.12 |
| Zoom | The layout reflows at 320 CSS px | 1.4.10 |
| Reduced motion | A replacement for each animation ([motion-and-interaction.md](./motion-and-interaction.md) section 6) | 2.2.2, 2.3.1 |
| Non-color indicators | A cue other than color for every state that color carries | 1.4.1 |
| Error identification | The error is named in text, tied to its field, with a suggestion where one exists | 3.3.1, 3.3.3 |
| Accessible names | Each control has a name that contains its visible label | 4.1.2, 2.5.3 |
| Status announcements | A live region or status role. Focus does not move | 4.1.3 |
| Cognitive accessibility | Plain wording. Consistent navigation and identification. No unexplained time limit. No re-entry of data already given. An authentication step that does not rely on memory or transcription alone | 3.2.3, 3.2.4, 2.2.1, 3.3.7, 3.3.8 |

## 3. What a scanner cannot show

A scanner pass is evidence only for the rules it covers. It never proves that a page is accessible.

Before any conformance claim, record all of these:

1. A keyboard-only walk of each critical flow: tab order, visible focus, no trap, Escape closes overlays, and focus returns to where it was.
2. Zoom and reflow at the floors above.
3. A reduced-motion check and a forced-colors check.
4. A screen-reader pass, where a human or a platform tool exists. Otherwise write "screen reader: not tested". Never write "accessible".

Report each criterion as automated, manual or not tested, and list the known gaps. A reproduced manual finding outranks a scanner pass. Violations that existed before this change are baselined, so the report separates them from new ones.

## 4. Internationalization

- The charter records a locale and script inventory. The owner decides it. A deferred language is recorded FUTURE, and its structures are kept, never removed.
- Put no text in images.
- Use logical CSS properties, not left and right.
- Allow 30 to 40 percent expansion in interface text. Test long strings.
- Write whole-sentence messages with placeholders and plural rules. Never build a sentence by concatenation.
- Use the platform's Intl functions or the project's i18n library for dates, numbers, currency and names.
- Give each string a translator note: where it appears, what a placeholder holds and any limit.
- Test with a pseudo-locale and a long-string pass.
- Never generate a translation where an official one exists, or where the owner has deferred that language. Language rules live in the project's own rules ([project-kinds.md](../../eng/references/project-kinds.md) section 6).

## 5. Right-to-left and bidirectional text

- Take a language profile as input: languages, scripts, direction, numerals and calendar.
- Set dir and lang for each document and each embedded run.
- Use dir=auto or bdi isolation for mixed-direction and user-supplied text.
- Use logical properties for layout, spacing and alignment.
- Mirror layout, navigation, progress and directional motion. Do not mirror logos, media transport controls, clocks or the order of digits in a numeral.
- Supply a directional icon variant for each icon that points or implies movement.
- Verify every contract state in a flipped-direction screenshot pass. Read the rendering. Do not read the source.
- Check mixed runs: numbers, Latin words, brackets and punctuation inside right-to-left text.

## 6. Script-specific typography

- Check the typeface's script coverage: the glyphs, diacritics and marks all render, with no fallback to an unrelated face. This covers Arabic shaping and marks, Sinhala, Tamil, Devanagari and CJK.
- Apply no letter-spacing, no italics and no forced uppercase to cursive or joined scripts.
- Leave extra line height for tall marks.
- Never fold, normalize or correct diacritics, vowel marks or ligatures. They are content.
- Authoritative text (scripture, a statute, a judgment) is shown verbatim, as the source has it.
- Where color marks meaning in such text, add a non-color cue.
- Say which unit a length or a sort uses: code points, grapheme clusters or words. The answer differs by script.
- The font is embedded in every export that carries the script.

## 7. Non-web interfaces

The core method does not change. Only the conventions and the tools do. Per-surface detail is in [surfaces.md](./surfaces.md).

- Native mobile and desktop: follow the platform's accessibility guidance and its screen-reader interface. Support the platform's text-size and reduced-motion settings. This skill has no surface section for native applications, so say so and apply these general principles, labeled general.
- Command line: never use color as the only signal. Output reads correctly when linear and when piped. Color and animation switch off when output is not a terminal or when NO_COLOR is set.
- Documents and slides: use real headings in a logical order, alt text on images, a reading order that matches the visual order, and sufficient contrast. Export as a tagged PDF or an accessible DOCX. One message per slide.
- Email: use semantic structure, alt text and a plain-text alternative. Test near 600 px.
- Social and static images: text in an image is repeated as alt text or a caption. Check contrast at the size shown.
- Conversational, voice and spatial surfaces are unsupported here. Say so. Apply the general principles (task success, feedback, error recovery, no reliance on one sense) and label them as general.
