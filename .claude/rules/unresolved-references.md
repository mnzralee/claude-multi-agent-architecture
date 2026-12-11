---
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/i18n/**"
  # [CUSTOMIZE: docs/programs/**, where your plans and registers live]
  - "docs/programs/**"
---

# Unresolved References

> **A string that NAMES something which must exist is a claim, and nothing in the
> type system or the test suite checks it.** A measured incident: three instances were found
> in three different file types inside 48 hours, each caught by a different thing and one
> caught by nothing at all. That is a class, not three coincidences.
>
> Path-scoped deliberately (`context-budget.md`). A rule about unchecked references that is
> itself loaded on every turn would be paying the cost it exists to reduce.

---

## The shape

A reference of this class has three properties together:

1. It is a **string** in code or prose, so it is well-typed by construction. `"/sign-in"`
   is a perfectly good `string`. `t('supportCta')` type-checks. A file path in a markdown
   table is just text.
2. The thing it names lives in a **different artifact**: a route tree, a message
   catalog, a spec directory, a manifest.
3. Resolution happens at **runtime, or by a human**, never at compile time.

**So `tsc` is structurally blind and tests are usually blind too.** The compiler sees a
valid string. A test only catches it if the test happens to traverse that exact reference,
and the reference is typically on a path a test does not drive.

The failure mode is uniformly quiet: a user taps a link and gets a 404, a reader
sees a raw key path rendered as UI copy, an engineer reads a plan row whose acceptance
names a file nobody can run.

---

## The three measured instances

| Instance | The string | What it named | Caught by |
|---|---|---|---|
| **Dangling nav target** | `/sign-in` in a submitted-state panel | a route that does not exist; the auth route group holds `login` | the app's screen-design gate |
| **Missing message key** | `t('supportCta')` in the recovery namespace | an i18n key absent from the catalog | **NOTHING.** tsc passes, every test passes, a reader of the other locale gets the raw key path on screen |
| **Missing acceptance artifact** | an `*.integration.spec.ts` file named in a plan register row | a spec file that had never existed | a register-acceptance gate, **but only on DONE rows** |

Two of the three are worth dwelling on.

**The message key was caught by nothing**, and its blast radius is a locale: a key added to
one catalog and not the other reproduces the defect for the other locale's readers, silently.

**The acceptance path is worse than ungated, it is gated in the wrong half.** A PARTIAL
row is ALLOWED an in-flight artifact, which is correct behavior: a row being worked on
may name a spec not yet written. The consequence is that a WRONG acceptance path is
invisible precisely while the row is being worked on, which is exactly when it is being
read. The gate reports `0 missing-artifact` and is telling the truth about DONE rows only.

The root cause of the nav-target instance generalizes past this rule and is recorded here
because it will recur: **the copy key was `backToSignInCta` and the route is `login`.** The
author read the key name and wrote the route it implied. A naming convention that almost
matches the thing it refers to is a trap with a fuse on it.

---

## The rule

**When you write a reference of this shape, either a checker already covers it or you
extend one in the same change.** Not a later ticket: the reference and its check land
together, because the window between them is exactly the silent-bug surface.

The check is always the same three lines, and the third is the one people skip:

1. **Enumerate the references.** Every string in the referencing position, from source.
2. **Enumerate the container.** Every route in the route tree, every key in every locale
   catalog, every file in the spec tree.
3. **Assert the set difference is empty, AND run a positive control.** A reference you
   know is broken must be FOUND by the checker. Without the control, an empty result and a
   broken enumerator are the same output, which is the defect this rule exists to stop.

Report **could-not-establish** rather than absence when your subject and your control both
come back empty. You measured your own grep.

---

## Inventory, and what to do about the gaps

Keep this table current for your project. The rows below are the classes that recur; the
Checker and Status columns are yours to fill.

| Reference class | Checker | Status |
|---|---|---|
| Nav targets (`href`, redirects, router pushes) to app routes | `[CUSTOMIZE: your route checker]` | `[CUSTOMIZE: GATED, or GAP]` |
| Plan or register acceptance artifacts | `[CUSTOMIZE: your register checker]` | Typical shape: gated on DONE rows only, PARTIAL and TODO rows unchecked by design |
| i18n message keys | `[CUSTOMIZE]` | Often a **GAP.** Needs a checker that walks `t('...')` call sites against every locale catalog, and fails on a key missing from ANY locale rather than from the default one |
| Acceptance artifacts on non-DONE rows | `[CUSTOMIZE]` | Often a **GAP.** Distinct from "not yet written": the check is whether the PATH is well-formed and its directory exists, which catches a typo without demanding the file |
| Acceptance COMMANDS still exit 0 | `[CUSTOMIZE]` | Often the largest **GAP.** A gate that proves artifacts EXIST does not prove the command still passes |

A gate added for any of these must be **ratcheted** if it opens red: record the current hits
as a baseline that may only shrink. A permanently red gate carries exactly as much
information as a permanently green one, and gets deleted within a week.

---

## Why this is not covered by the existing rules

`deterministic-review.md` requires evidence for a FINDING. This rule is about a reference
in shipped code that no finding was ever raised against.

`production-grade-code.md` forbids silent fallbacks, and these are not fallbacks: nothing
is caught and nothing degrades. The reference is simply wrong and the system carries it
faithfully to the user.

`faithful-presentation.md` is the closest neighbor, and the overlap is real: a raw message
key rendered as copy is an unfaithful presentation. But that rule governs whether a
rendered CLAIM is true, and this one governs whether a NAME resolves, which fails earlier
and in artifacts a user never sees.

---

## Related

- `.claude/rules/faithful-presentation.md` (whether the rendered claim is true)
- `.claude/rules/deterministic-review.md` (hallucination prevention: confirm a name exists before citing it)
- `.claude/skills/verification-integrity-sweep/references/hollow-green-checklist.md` (the grep that could never have matched, and the absence published from it)
