# UX charter: <product or surface name>

Template for the charter, the standing design record for a product or surface. One charter per product, or per surface when surfaces differ. Fill each field, or write "UNKNOWN: U-id" or "N/A: reason". Delete these instruction lines when you write the file. Where the project already has a design record, adopt it and add only the fields it lacks.

```
schema: 1
version: 1
status: draft
```

The status line reads `draft`, `proposed`, `approved D-NNN DATE` or `superseded by <path>`. The owner approves the charter by a D- record before Develop builds from a contract that cites it. Each important statement carries a provenance line: `STATUS statement | source | certainty | may be changed by | date` ([epistemic-model.md](../../eng/references/epistemic-model.md) section 6).

## 1. Surface and users

- Surfaces declared: web, command line, document, slide, email, social image, other. Say "unsupported" for one with no section in [surfaces.md](../references/surfaces.md).
- Primary user types and their tasks. Each with a status and a source. A persona lists a source for each attribute. An attribute with no source is a hypothesis.
- Children or other vulnerable users: yes, no or UNKNOWN. Regulated domain (finance, health, education, legal): yes, no or UNKNOWN. Effect on the tier: raised by one.
- Tier and its reason.

## 2. Targets

| Target | Value | Set by | Status |
| --- | --- | --- | --- |
| Accessibility | WCAG 2.2 AA, or the owner's other target | the owner, D-id if changed | |
| Legal accessibility regime | named by the owner, or UNKNOWN | | |
| Primary viewport | | | |
| Floor viewport | | | |
| Deferred viewport | FUTURE, with its minimum-safe behavior, or out of scope | | |
| Input modes | pointer, touch, keyboard, other | | |
| Browsers | default ASSUMED: evergreen, last two versions, plus the mobile system browser | | |
| Themes | light, dark, other | | |
| Locales and scripts | languages, scripts, direction, numerals, calendar. A deferred language is FUTURE and its structures stay | | |
| Connectivity | | | |
| Performance budget and reference device | UNKNOWN when none is recorded | | |
| Motion timings in force | feedback, transitions, spatial, exits | | |
| Numeric floors in force | contrast, target size, reflow | | |

## 3. Design language

- Where the design rules come from: the project's own rules by path, the design system or token source (path and anchor), an external design file (file key, node id, version viewed, date).
- Direction: the chosen direction, and the D- id of the decision that chose it. Rejected directions are in that D- record.
- Token location, and the layers in use (foundation, semantic, component), each with its current consumer.
- Voice and tone note. A short glossary of product terms.
- Component behaviors named once for the product: form validation timing, table behavior, and which chart skill or library draws charts.

The rationale table. Each top-level decision cites a product answer, a reference, a project rule or an accessibility need. A common default with no reason is a flag that needs a recorded reason. It is not a ban.

| Decision | Choice | Reason: product answer, reference, project rule or accessibility need | Status |
| --- | --- | --- | --- |
| Typeface | Families and roles. Also: reading conditions, script and numeral coverage, license and what it permits, delivery and fallback, payload cap | | |
| Palette | Semantic roles and both themes | | |
| Radius | | | |
| Shadow and elevation | | | |
| Icons | Family, weight, size set | | |
| Layout and navigation model | | | |
| Density | Per user type | | |
| Motion language | | | |
| Imagery | | | |

## 4. Inspiration register

One to three references per direction. Borrow principles, never the assets, layouts or wording of a protected product.

| Source | Date | Principle borrowed | What is adapted | Why it fits this product |
| --- | --- | --- | --- | --- |

## 5. Open items

List the open U-, A- and C- ids that touch the charter, and which invocation each one blocks.
