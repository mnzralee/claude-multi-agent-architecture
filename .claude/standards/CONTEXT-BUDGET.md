# Context Budget: Measurement Doctrine

The always-loaded rule `.claude/rules/context-budget.md` sets the tiers and their targets. This standard is the long form of four measurement lessons behind it, read on demand: where measured figures may live, how to recount them, the ceiling for path-scoped rules that load together, and one optional technique for shrinking the universal tier.

---

## 1. The fixed-point lesson: a figure never lives inside the tier it measures

A budget document that sits in the always-loaded tier and also states that tier's measured size cannot stay true. Writing the number changes the number: the edit adds bytes to the very tier being counted, so the figure is stale the moment it is saved. A measured incident: three hand readings of the universal-rule total, written into the rule over nine days, were each wrong on the day they were written.

Two forms converge; hand-typing does not:

1. **Recount, never retype.** Keep the commands in the document, not their output, and run them when you need the figure:

   ```bash
   wc -l -c CLAUDE.md
   cd .claude/rules && for f in *.md; do head -5 "$f" | grep -q '^paths:' || wc -c "$f"; done | awk '{s+=$1; n++} END{print n, s}'
   ```

   The second line prints the count of universal rules (files with no `paths:` frontmatter) and their combined bytes.

2. **A generated block outside the measured tier.** If the project wants the current figures written down, a script writes them between markers in a file that is NOT loaded every turn (for example a generated file next to the rules, never a rule itself), re-measuring until the output stops changing. `[CUSTOMIZE: your measurement command]`. No such script ships with this template.

The general principle is the same as the rest of the evidence bar: a figure is a claim, and a claim about a file you are editing expires on your next edit.

---

## 2. The lazy-tier ceiling: path-scoped rules that load together

Path-scoping moves a rule out of the always-loaded tier, but it does not make the rule free. When one file matches several path-scoped rules (for example a frontend component that matches the frontend, accessibility, design and testing rules), all of them load together on that read. That co-loading set is a tier of its own and has its own ceiling.

- **Set the ceiling at the measured size** of the largest co-loading set when you start counting, with a lower target beside it (`[CUSTOMIZE: target, for example 40 KB]`).
- **Over the ceiling, cut the same number of bytes in the same commit.** Move detail from one of the listed rules into its long-form standard under `.claude/standards/`, and leave a pointer.
- **Never cut a safety line** to make room. A line that prevents data loss, a leaked secret or a destructive command stays in the rule.
- **Never raise the ceiling to fit.** A ceiling that moves whenever it is reached measures nothing.

---

## 3. The absence of the instrument is not a pass

A budget check that cannot find what it measures (the generated block is missing, the measurement script is absent, the count printed nothing) must fail, not pass. A gate that reports success when its input is missing reports the same thing whether the budget is met or never looked at. Treat a metric with no instrument as unmeasured, and say so, rather than as within target. Some targets have no instrument by nature (sub-agent prompt size is composed at run time; session quality has no counter): list them as unmeasured.

---

## 4. Option, not adopted: a short core file distilled from path-scoped rules

One technique for a universal tier far over its target: path-scope the heavy rules (database, git, security, work records, review) so their full text loads only when a matching file is opened, and add one short universal file that carries only the lines that must hold in every session whatever is being touched, each with a pointer to its full rule.

The trade-off: the core file must be kept in step with the rules it distills (two copies of the same knowledge; see `.claude/standards/ANTI-ENTROPY.md` Rule 9, part 5), and a rule that is universal today would load its core lines twice if the core file were added without path-scoping it. This template keeps those rules universal; adopting the technique is a project decision: `[CUSTOMIZE: adopt the core-file technique or not]`.

---

## Related

- `.claude/rules/context-budget.md` (the tiers and targets this standard explains)
- `.claude/rules/deterministic-review.md` (a figure is evidence only with the command that produced it)
- `.claude/standards/ANTI-ENTROPY.md` (one source of truth per fact)
