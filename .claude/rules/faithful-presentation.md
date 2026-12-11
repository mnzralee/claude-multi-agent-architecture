---
paths:
  # [CUSTOMIZE: your frontend source globs, for example "apps/*/src/**"]
  - "**/src/**/*.tsx"
  - "**/src/**/*.jsx"
  - "**/src/**/*.vue"
  - "**/src/**/*.svelte"
---

# Faithful Presentation

> Whatever we present in the frontend has to be faithful, and has to make sense and be
> meaningful for the people who use the screen.

## The rule

**A rendered claim must be something the backend actually said.** Not something the
frontend inferred, defaulted, or filled in because a field was missing.

This is not a styling rule. On review and back-office surfaces, people make consequential
decisions about real people: approving an identity (KYC) application, adjudicating a
sanctions hit, releasing money. A screen that overstates what it knows produces a
decision the evidence does not support, and the reviewer has no way to tell.

---

## Three failures this rule exists to stop

A measured incident: all three were live on one KYC review page at the same time, and they
were found by a person looking at the screen rather than by any check the project had.

### 1. Inference presented as fact

```ts
// The consent helper, BEFORE
if (typeof accepted === "boolean") return accepted || acceptedAt != null;
```

A user who explicitly DECLINED (`accepted: false`) rendered as accepted the
moment any timestamp existed. **A refusal became a consent.** The `||` reads as
defensive tolerance and is actually a compliance defect: the reviewer sees
"Consents 3/3" for someone who said no.

Worse, the boolean it tolerates had never existed. The application type carried only
`termsAcceptedAt`, `privacyAcceptedAt` and `dataProcessingConsentAt`, so `accepted` was
always `undefined`, the fallback always fired, and the chip was really reporting
"a timestamp is present" while claiming to report consent.

**The rule:** if the backend does not send a field, the UI says so. `Unknown` is a
faithful answer. A cheerful default is not.

### 2. Counting a subset while implying the whole

The chip read `Consents N/3`. The schema carried FIVE consent facets, including
`biometricConsentDeclined`, an explicit decline the UI never read. A user who
declined biometrics could still display `Consents 3/3`.

**The rule:** a count must name its denominator honestly, or not be a count. If the
surface shows three of five facets, it says which three.

### 3. A number with no provenance

An OCR confidence pill was banded at `>=80 high`, `>=50 medium`. There was no `confidence`
in the KYC service's domain layer, so the reviewer saw a color derived from a number whose
origin, method and meaning were invisible. Asked "confidence in what, measured how",
the screen had no answer.

**The rule:** any score, band, percentage or traffic light shown to a reviewer must be
able to explain itself in place. What was measured, by what, against what threshold,
and when. A pill is a summary of an explanation, never a substitute for one.

---

## What to do instead

| Situation | Wrong | Right |
|---|---|---|
| Field absent from the response | Default to `false`, `0`, `[]`, or "not accepted" | Render `Unknown` or `Not reported`, visually distinct from a real negative |
| Boolean absent, timestamp present | Infer acceptance from the timestamp | Show what you have: "recorded at HH:MM, acceptance flag not reported" |
| Score or band | Bare pill | Pill plus an in-place detail: source, method, threshold, measured-at |
| Partial data | Count the ones you have | State the denominator, or list facets individually |
| Upstream error | Translate a status code into a domain sentence | Report what failed; never invent a cause |

That last row has its own measured incident. A storage service returned **404** for
"feature disabled", and the client's error classifier mapped any NOT_FOUND to
*"There is no open application to attach this capture to."* The user, and then
two engineers, went hunting for a missing application that was never missing. **A
status code is not a diagnosis.**

---

## Progressive disclosure: the hover detail

Anything that needs clarifying reveals its detail and context in place. A score shows how
it was derived.

**Hover is the disclosure layer, never the only route.** A reviewer on a tablet has no
hover, a keyboard user never fires it, and a screen-reader user is not told it exists.
So the pattern is: the summary is always visible, the explanation is reachable by
hover AND focus AND tap, and nothing decision-critical lives only behind the reveal.

### The contract, per WCAG 2.2 SC 1.4.13 (Content on Hover or Focus)

| Property | Requirement |
|---|---|
| Dismissible | Escape closes it without moving the pointer |
| Hoverable | The pointer can travel into the panel without it vanishing |
| Persistent | It stays until dismissed, focus leaves, or it stops being valid |

Additionally:

- **Trigger on focus, not only hover.** The element is focusable (a `button`, not a
  `div`), so the keyboard reaches it.
- **Wire it with `aria-describedby`** to the panel, so the explanation is announced
  rather than merely drawn.
- **Tap opens it on touch.** A hover-only affordance is invisible on the devices
  reviewers actually use in the field.
- **Do not nest interaction inside a tooltip.** If the panel needs a link or a button,
  it is a popover, not a tooltip, and takes focus management with it.

### What a score's detail panel must carry

A band without provenance is the defect this rule was written for. The panel answers,
in this order:

1. **The raw value**, not just the band. `82`, not merely `High`.
2. **What was measured.** Which field, which document, which check.
3. **By what.** The engine or service, named: an OCR engine, a biometric provider, a
   named rule.
4. **Against what threshold.** State the bands, so `82` and `79` are visibly different
   decisions rather than two colors.
5. **When**, and **on what version** if the thresholds can move.
6. **What it does NOT mean.** An OCR confidence is a character-recognition score, not
   a judgment that the document is genuine. A reviewer conflating the two is exactly
   the harm here.

If any of those six is unknown, the panel says so. An explanation that invents its own
provenance is the original defect wearing a longer sentence.

---

## The distinction that matters

An empty state and an unknown state are different, and conflating them is the whole
of this rule:

- **Empty**: the backend told us there is nothing. Zero documents, no sanctions hits.
  Render it plainly.
- **Unknown**: the backend did not tell us. Render it as unknown, and never let it
  render identically to empty.

A reviewer approving on "no sanctions hits" when the truth is "the sanctions check
did not report" is the exact harm this rule prevents.

---

## Checklist before shipping any decision-bearing surface

- [ ] Every rendered claim traces to a field the backend actually emits. No inference.
- [ ] Absent data renders as Unknown, and is visually distinct from a real negative.
- [ ] Every score, band or color can explain its source, method and threshold in place.
- [ ] Every count states its denominator, and the denominator matches the domain.
- [ ] No status code is translated into a domain claim the system cannot support.
- [ ] A decline is never rendered as an acceptance, under any fallback.
- [ ] Every hover detail also opens on focus and tap, and meets WCAG 2.2 SC 1.4.13.

---

## Related

- `.claude/rules/production-grade-code.md` (no silent fallbacks; this rule is its UI form)
- `.claude/rules/deterministic-review.md` (a claim needs evidence; a pixel is a claim)
- `.claude/rules/hig-design-principles.md` (how a screen behaves; the four states of every data view)
- `.claude/rules/ui-design-loop.md` (whether the claim is legible; this rule is whether it is true)
- `.claude/rules/unresolved-references.md` (a raw message key on screen is both a broken name and an unfaithful claim)
- `.claude/skills/frontend-design-system/references/08-interaction-and-states.md` (states, consequential actions and honesty)
