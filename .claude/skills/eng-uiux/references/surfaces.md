# Surfaces: per-surface conventions and verification

Load this at step 1 of any mode, once the charter has declared the surface. The core method stays surface-independent. This file holds only the short per-surface sections the owner's projects need: web, command line, documents, slides, email and social images, plus the rules for a product that shows model-generated content. A surface not listed here is unsupported (section 6).

## 1. How a surface is chosen

- The charter declares the surface or surfaces. Take it from the project, or ask.
- Load the section for each declared surface. Read its conventions authority before you design.
- A project that delivers more than one surface is treated surface by surface. The stricter rule wins where two meet.
- For a non-software project (a document set, a deck, an asset set), the mapped words are in [project-kinds.md](../../eng/references/project-kinds.md) section 4. Layout, typography and render checks apply to pages, slides and assets at target size and in each script used.

## 2. Web

- Conventions authority: WCAG 2.2 for accessibility, the platform's semantic elements, and the project's stack and design system.
- Every screen has an entry path and every non-happy state has a safe way to force it ([exploration-and-handoff.md](./exploration-and-handoff.md) section 7).
- The capture matrix is the charter's viewports, themes and locales crossed with the contract's states ([ux-audit-and-review.md](./ux-audit-and-review.md) section 5).
- Advanced effects have plain fallbacks and stay inside the declared browser target.

## 3. Command line

A terminal interface is a UX surface. The rules:

- `--help` shows usage and examples.
- Verbs and flags are consistent across commands.
- An error says what happened, why, and what to do next. It goes to stderr.
- Exit codes are meaningful, and they are documented.
- Color and animation appear only on a terminal. They switch off under NO_COLOR and when output is piped. They are never the only status signal.
- Output that another program consumes is stable and machine-readable (for example `--json`).
- A long operation shows progress.
- A destructive command has `--dry-run` or asks for confirmation.

Verify by running the command in a terminal and again with output piped. Record both.

## 4. Documents, slides, email and social images

No new mode. Use this section when the charter declares one of these surfaces. Specify:

| Item | Content |
| --- | --- |
| Page or canvas size | The size, and the bleed or safe area where it applies |
| Margins | A value for each edge |
| Type scale | By named styles. No ad hoc sizes |
| Fonts | Embedded, each with its license ([visual-system.md](./visual-system.md) section 2) |
| Color values | The exact values, and the color space for print or screen |
| Heading order | One logical order, with no skipped levels |
| Alt text | On every image that carries meaning. Decorative images marked |
| Accessible export | A tagged PDF or an accessible DOCX |
| Slides | One message per slide |
| Email | Tested near 600 px, with a plain-text alternative |
| Brand assets | The owner's assets, looked up first and never recreated |

Verify the exported file, not the source. Open the export at target size and check fonts, dimensions, contrast, reading order and, for each script used, the rendering.

## 5. Products with model-generated content

Where the product shows content that a model generated:

- Mark generated, retrieved and inferred content wherever the product's own rules or a stated regime require it.
- Show the sources. Show uncertainty where the product's rules ask for it.
- Specify the streaming, partial, refusal, error and timeout states, with stop and retry controls.
- Loading copy describes the actual steps, such as reading the sources or checking a citation.
- Never present model output as verified.
- A label the product's own rules already require stays. Removing one is a change to those rules, so it goes to the owner.

## 6. Other surfaces

Native mobile and desktop applications, conversational and voice interfaces, and spatial interfaces have no section here. Say "unsupported" in the Result block. Apply the general principles that hold across surfaces (task success, feedback and system status, error prevention and recovery, accessibility through the platform's own guidance) and label every statement that rests on them as general. Ask the owner whether a section should be written.
