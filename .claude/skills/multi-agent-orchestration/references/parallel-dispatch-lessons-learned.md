# Parallel Dispatch Lessons Learned

Referenced from the core `SKILL.md`'s "Cross-Agent Race Avoidance Protocol" and "Lessons Learned (running log)" sections. Read this for the worked example (two safe parallel cases and one failure case) that motivated the Always-Serialize List and `planned_files` declaration step, and for the running log of parallel-dispatch successes and failures. The core section already states the resulting rule; this file is the narrative evidence behind it, not new guidance.

### Lesson Learned: archetype-file collisions

Two safe parallel cases and one failure case make the rule concrete.

Safe case: two agents dispatched in parallel across disjoint service trees (one service's internal endpoints versus another service's internal endpoints). Result: both succeeded, no conflicts, roughly 40% wall-clock saving over sequential. The `planned_files` union had an empty intersection.

Failure case: two agents dispatched in parallel both targeted `container.ts` in different services with similar refactor intent. Result: the lint-staged hook ran against both pending changes concurrently, the lint cache invalidation collapsed mid-commit, and the orchestrator had to manually un-stage and re-serialize. The `planned_files` union contained `container.ts` in both services, but the orchestrator did not check.

Generalization: even when the file paths differ by service, refactors that touch the same archetype file (`container.ts` in any service) tend to invoke the same downstream hooks. Treat archetype filenames as a soft serialization signal and dispatch one-at-a-time when in doubt. Cognition's principle holds: "single-agent architectures with intelligent scaffolding are more robust" for tightly coupled work (https://cognition.ai/blog/dont-build-multi-agents).

## Lessons Learned (running log)

### Parallel dispatch boundaries

- Two agents across two different service trees (one service's internal endpoints versus another's): parallel SUCCESS (roughly 40% wall-clock saving). The `planned_files` union had an empty intersection.
- Two agents across two services' `container.ts` refactors: parallel FAILURE (lint-staged collapse). The `planned_files` union contained `container.ts` in both services; the archetype-filename collision invoked shared lint hooks.
- Resolution: added the Always-Serialize List plus the `planned_files` declaration to the parallel dispatch protocol.

### Three orchestrator verification failures, none of them agentic

All three cost a push cycle in one day, and none came from a sub-agent. They came from the ORCHESTRATOR trusting a signal that did not mean what it looked like. They are recorded here because the orchestrator is the one component the show-your-work rule does not police, so it has to police itself.

1. **A compound command's exit code belongs to its LAST statement.** `docker build ... > log 2>&1; echo "BUILD-EXIT=$?"; tail -5 log` reports the build's status only in the `BUILD-EXIT` line. The harness's completion notification reports the exit code of the whole command, which is the trailing `tail`, and that is always 0. A failed build was nearly imported and deployed on the strength of a green notification plus a log tail that happened to look plausible. **Rule: never infer success from a task notification on a compound command. Grep the explicit `<STEP>-EXIT=` marker, or run the fallible command alone.** The detector half of this lesson (a detector never ends in `echo "EXIT=$?"`, which makes every run exit 0) is in `.claude/skills/deliver/references/lessons.md`, "Entry format".
2. **A generated artifact is discarded AFTER the push, never before.** Pre-push gates read the working tree, not the index. Regenerating a gate-checked artifact (a generated architecture document), then reverting it with `git checkout --` because it was byte-identical to a peer's committed version, put the stale content back in the working tree and failed the very gate the regeneration had just satisfied. This was done twice in a row before the ordering was seen. **Rule: regenerate, push, then discard. If the artifact must be dropped, drop it after the last gate that reads it.**
3. **`git stash` does not stash commits, so it cannot prove a break is pre-existing.** A broken spec was declared "pre-existing, not mine" because stashing and re-running still failed. The fix under investigation was already committed, so the stash removed nothing relevant. The diff stated the answer the whole time (one added field in the assertion). **Rule: to test whether a break predates your change, check out the pre-change commit (in a detached worktree) or read the diff. Never use `git stash` as the control.**

Generalization across all three: each was a verification whose scope did not cover what it was being read to prove. That is the defect class the Red-Flag Matrix catches in sub-agents, applied to the orchestrator. **Before treating any signal as proof, state what the signal would ALSO show if the claim were false.** If the answer is "the same thing", it is not evidence.

### Harness preconditions before an impact-analysis dispatch

Two preconditions were stale at dispatch time and would have silently degraded every agent downstream:

- The code map was stale on exactly the three repositories the work touched. A stale map gives stale locations, which is the no-hunch rule (`.claude/rules/depth-first-impact-analysis.md`) violated at the tooling level, but nothing in the dispatch checklist forced the check.
- The generated ORM client predated a peer's new models, so a workspace type-check failed on models that were genuinely present in the schema file.

**Rule: before dispatching any agent that will reason about code location or database types, check the code map's freshness (`[CUSTOMIZE: code map status command]`) and rebuild it if stale, and run the ORM generate command (`[CUSTOMIZE: for example npx prisma generate]`) if the schema has moved.** Both are cheap; skipping either invalidates every downstream conclusion.

(Add future lessons as new agentic failure modes are discovered.)
