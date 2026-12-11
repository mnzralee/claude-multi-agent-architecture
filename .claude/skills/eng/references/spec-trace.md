# Specification traceability

> Provenance record, ported with this template's eng pack. The source documents (S, M, X) are the original authoring inputs and are not shipped: their line ranges are kept as provenance only and do not resolve in this template. The Landed in column names files and headings of the pack, which skill-evals.md static check 8 verifies; a line number inside it is as of the original build and may have moved.

This file maps every normative requirement of the specifications to where it is carried in the skills. Read it to check that nothing in a specification was dropped. Source column: S is the first specification, M is the master prompt file it came from, X is the extension, followed by line ranges. A location names the file and the section heading as they were when the requirement was carried; a later edit may have renamed a heading, so search the file when one does not match.

## Totals

| Requirements | Count |
| --- | --- |
| Extracted from the documents | 732 |
| Placed at a named location | 730 |
| Delegated to a shared reference | 2 |
| Not traced | 0 |

## System-wide material (75)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-SYS-001 | S:L5 | principle | eng/references/workflows.md 10. Decay modes and who defends against them |
| R-SYS-002 | S:L7 | constraint | eng/references/common-contract.md intro; 7. Questions to the owner; eng/references/interaction-matrix.md 4. Per-skill matrix (intro); 6. Routing findings upstream (rule 4) |
| R-SYS-003 | S:L7 | responsibility | eng/references/common-contract.md intro |
| R-SYS-004 | S:L7 | constraint | eng/references/common-contract.md intro; 9. Never silently |
| R-SYS-005 | S:L9-20 M:L61-74 | list | eng/references/common-contract.md 14. Ownership and write scope; eng/references/interaction-matrix.md 5. Ownership (Owns column) |
| R-SYS-006 | M:L33-55 | list | eng/references/common-contract.md 14. Ownership and write scope; eng/references/interaction-matrix.md 5. Ownership (Owns and Does not own columns) |
| R-SYS-007 | M:L57 | constraint | eng/references/common-contract.md 14. Ownership and write scope; eng/references/interaction-matrix.md 1. Rules for every edge (rule 8); 5. Ownership (intro); eng/references/skill-evals.md 3. Scenarios |
| R-SYS-008 | M:L63 | constraint | eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-009 | M:L76 | constraint | eng/references/common-contract.md 14. Ownership and write scope; eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-010 | S:L22 M:L841 | principle | eng/references/common-contract.md 2. Start protocol (Tier step); eng/references/workflows.md 4. Shrinking a chain to the smallest safe one; eng/references/risk-and-gates.md Tiers |
| R-SYS-011 | M:L5 | other | delegated to eng/SKILL.md; eng |
| R-SYS-012 | M:L7-9 | responsibility | eng/references/common-contract.md 4. How a skill is invoked; eng/references/interaction-matrix.md whole file (edges, per-skill matrix, ownership); eng/references/orchestration-mechanics.md 1. Calling a skill |
| R-SYS-013 | M:L11-25 | list | eng/references/common-contract.md 15. Where the shared elements live in a SKILL.md; eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-014 | M:L27 | principle | eng/references/common-contract.md intro; eng/references/workflows.md 10. Decay modes and who defends against them |
| R-SYS-015 | S:L926 M:L29 | principle | eng/references/common-contract.md 1. Priorities |
| R-SYS-016 | S:L28-30 | principle | eng/references/common-contract.md intro; 9. Never silently; eng/references/interaction-matrix.md 6. Routing findings upstream (rule 4); 4. Per-skill matrix (intro) |
| R-SYS-017 | M:L818-828 | principle | eng/references/common-contract.md intro |
| R-SYS-018 | M:L826-828 | stop | eng/references/common-contract.md intro; 8. Stop, override and failure |
| R-SYS-019 | S:L32-34 M:L33-41 | principle | eng/references/common-contract.md 14. Ownership and write scope; eng/references/interaction-matrix.md 5. Ownership (Scope and Architect rows, overlap pair 7) |
| R-SYS-020 | S:L36-43 | list | eng/references/epistemic-model.md 3. Domain states and realization classes |
| R-SYS-021 | S:L45 | antipattern | eng/references/epistemic-model.md 1. Two axes; eng/references/workflows.md 6. K. Partially implemented project; also delegated: epistemic-model.md |
| R-SYS-022 | S:L47-56 M:L805-812 | list | eng/references/epistemic-model.md 2. Evidence status: admission tests |
| R-SYS-023 | S:L58 M:L803 | constraint | eng/references/epistemic-model.md 2. Evidence status: admission tests (Promotion); common-contract.md 9. Never silently |
| R-SYS-024 | S:L60-62 | principle | eng/references/epistemic-model.md 5. Terms every skill uses (Value source and decision authority); eng/references/risk-and-gates.md Gates: entry, exit and proof |
| R-SYS-025 | M:L788-801 | list | eng/references/epistemic-model.md 7. Sources of truth |
| R-SYS-026 | S:L64-66 | principle | eng/references/common-contract.md 11. Shared definitions (Smallest coherent change); 10. Honest statements; eng/references/workflows.md 5. C (existence check); 10. Decay modes (duplicate implementation row) |
| R-SYS-027 | S:L68-70 | principle | eng/references/common-contract.md 14. Ownership and write scope; 9. Never silently; 10. Honest statements; eng/references/workflows.md 10. Decay modes (unverified claims row); 6. K |
| R-SYS-028 | S:L72-74 | principle | eng/references/common-contract.md 14. Ownership and write scope (Debug bullet); eng/references/interaction-matrix.md 6. Routing findings upstream; 3. Edge table, From Debug; workflows.md 5. D1 |
| R-SYS-029 | S:L76-78 | principle | eng/references/common-contract.md 15. Where the shared elements live in a SKILL.md (DURABLE ARTIFACTS); eng/references/state-model.md When an item needs a durable artifact |
| R-SYS-030 | S:L80-82 | principle | eng/references/workflows.md 4. Shrinking a chain to the smallest safe one; tier table is delegated: risk-and-gates.md; eng/references/risk-and-gates.md Tiers |
| R-SYS-031 | M:L843-855 | list | eng/references/risk-and-gates.md Tiers |
| R-SYS-032 | M:L873 | principle | eng/references/workflows.md 1. How to use the chains; 4. Shrinking a chain; eng/references/orchestration-mechanics.md 5. The execution plan |
| R-SYS-033 | S:L86-110 | list | eng/references/common-contract.md 15. Where the shared elements live in a SKILL.md; eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-034 | S:L112 | constraint | eng/references/common-contract.md 14. Ownership and write scope; 15. Where the shared elements live in a SKILL.md; eng/references/interaction-matrix.md 5. Ownership (Owns and Does not own columns); eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-035 | S:L833-855 | list | eng/references/state-model.md The artifacts: writer, readers, class, default file |
| R-SYS-036 | S:L857 | principle | eng/references/epistemic-model.md 6. The provenance line |
| R-SYS-037 | M:L742-766 | list | eng/references/state-model.md The artifacts: writer, readers, class, default file |
| R-SYS-038 | M:L744 | constraint | eng/references/state-model.md The artifacts: writer, readers, class, default file |
| R-SYS-039 | M:L768-770 | constraint | eng/references/state-model.md The artifacts: writer, readers, class, default file |
| R-SYS-040 | M:L772-784 | list | eng/references/project-kinds.md 3. Shape and condition |
| R-SYS-041 | S:L863-865 M:L861-863 | workflow-step | eng/references/workflows.md 2. Order rules (rule 1); 5. C |
| R-SYS-042 | S:L867 | constraint | eng/references/common-contract.md 13. Boundaries and conventions (fan-out bullet); eng/references/workflows.md 1. How to use the chains (rule 2); 2. Order rules (rules 4, 10); interaction-matrix.md 4. Per-skill matrix (intro); eng/references/orchestration-mechanics.md 7. Parallel work |
| R-SYS-043 | S:L869-871 | workflow-step | eng/references/workflows.md 2. Order rules (rule 6); 5. B; 6. J |
| R-SYS-044 | M:L865-867 | workflow-step | eng/references/workflows.md 6. J. Legacy onboarding |
| R-SYS-045 | S:L873-875 M:L869-871 | workflow-step | eng/references/workflows.md 5. D1 (bug) and D2 (production incident) |
| R-SYS-046 | S:L877-879 | workflow-step | eng/references/workflows.md 5. E. Scope change during development; 9. Impact analysis and change control |
| R-SYS-047 | S:L881-883 M:L857-859 | workflow-step | eng/references/workflows.md 6. Q. Prototype; eng/references/project-kinds.md 3. Shape and condition; eng/references/risk-and-gates.md The smallest safe workflow |
| R-SYS-048 | S:L885 | principle | eng/references/workflows.md 1. How to use the chains (rule 1) |
| R-SYS-049 | S:L891 S:L904 | interaction | eng/references/common-contract.md 4. How a skill is invoked; eng/references/interaction-matrix.md 1. Rules for every edge (rules 2 to 4); eng/references/orchestration-mechanics.md 1. Calling a skill |
| R-SYS-050 | S:L893-902 | list | eng/references/interaction-matrix.md 3. Edge table; eng/references/orchestration-mechanics.md 1. Calling a skill |
| R-SYS-051 | S:L908-924 | list | eng/references/workflows.md 10. Decay modes and who defends against them |
| R-SYS-052 | M:L966-987 | list | eng/references/workflows.md 10. Decay modes and who defends against them |
| R-SYS-053 | S:L932-938 M:L830-835 | list | eng/references/common-contract.md 8. Stop, override and failure (The override record); eng/references/risk-and-gates.md Waivers, overrides and acceptances |
| R-SYS-054 | M:L835 | override | eng/references/common-contract.md 8. Stop, override and failure; eng/references/risk-and-gates.md Waivers, overrides and acceptances |
| R-SYS-055 | S:L930 S:L940 | override | eng/references/common-contract.md 8. Stop, override and failure; 9. Never silently; eng/references/risk-and-gates.md Waivers, overrides and acceptances |
| R-SYS-056 | S:L944-958 | dod | eng/references/risk-and-gates.md The done check |
| R-SYS-057 | S:L960 | principle | eng/references/common-contract.md intro |
| R-SYS-058 | S:L964-988 | list | eng/references/common-contract.md 15. Where the shared elements live in a SKILL.md; eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-059 | S:L990 | constraint | eng/references/common-contract.md 14. Ownership and write scope; eng/references/interaction-matrix.md 5. Ownership; eng/references/skill-evals.md 3. Scenarios |
| R-SYS-060 | M:L991-995 | constraint | eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-061 | M:L997-1020 | list | eng/references/common-contract.md 15. Where the shared elements live in a SKILL.md; eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-062 | M:L1022 | constraint | eng/references/skill-evals.md 2. Rules the skills are built by |
| R-SYS-063 | M:L1028-1032 | principle | eng/references/common-contract.md 1. Priorities |
| R-SYS-064 | M:L1034-1050 | example | eng/references/common-contract.md 10. Honest statements |
| R-SYS-065 | M:L1052 | principle | eng/references/common-contract.md 10. Honest statements |
| R-SYS-066 | M:L1054-1059 | output | eng/references/interaction-matrix.md 3. Edge table; 4. Per-skill matrix |
| R-SYS-067 | M:L1061-1069 | output | eng/references/workflows.md 5. Workflows A to G |
| R-SYS-068 | M:L1071 | principle | delegated to eng/SKILL.md; eng |
| R-SYS-069 | M:L879 | constraint | eng/references/common-contract.md 2. Start protocol (Artifacts step); eng/references/workflows.md 5. B. Existing project (entry); eng/references/project-kinds.md 3. Shape and condition; ... |
| R-SYS-070 | M:L881-913 | list | eng/references/workflows.md 5. B (step 4); also delegated: state-model.md (Entering an existing project); eng/references/state-model.md Entering an existing project |
| R-SYS-071 | M:L919-936 | list | eng/references/state-model.md Feature states |
| R-SYS-072 | M:L938 | antipattern | eng/references/epistemic-model.md 1. Two axes; eng/references/workflows.md 6. K; also delegated: state-model.md; eng/references/state-model.md Feature states |
| R-SYS-073 | M:L944-946 | constraint | eng/references/workflows.md 5. E; 9. Impact analysis and change control |
| R-SYS-074 | M:L948-960 | question | eng/references/workflows.md 9. Impact analysis and change control (eleven-question table) |
| R-SYS-075 | M:L962 | workflow-step | eng/references/workflows.md 9. Impact analysis and change control (change class table) |

## Scope (47)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-SCO-001 | S:L118-120 M:L82-84 | responsibility | eng-scope/SKILL.md PURPOSE |
| R-SCO-002 | M:L84 | other | eng-scope/SKILL.md ROLE |
| R-SCO-003 | S:L122 | responsibility | eng-scope/SKILL.md PURPOSE |
| R-SCO-004 | S:L124-138 | question | eng-scope/references/interview-guide.md Primary questions; eng-scope/references/interview-guide.md Primary questions (linked from SKILL.md PURPOSE); eng-scope/references/interview-guide.md Primary questions: 13 numbered questions counted; linked from SKILL.md PURPOSE |
| R-SCO-005 | M:L86 | constraint | eng-scope/SKILL.md Choose the mode; eng-scope/SKILL.md DECISION FRAMEWORK, Choose the mode; WORKFLOW Mode A and Mode B |
| R-SCO-006 | M:L88-92 | workflow-step | eng-scope/SKILL.md Mode A: new project; eng-scope/SKILL.md WORKFLOW, Mode A: new project |
| R-SCO-007 | M:L94-123 | question | eng-scope/references/interview-guide.md Mode A question bank; eng-scope/references/interview-guide.md Mode A question bank (28 questions, all present); eng-scope/references/interview-guide.md Mode A question bank: 28 numbered questions counted |
| R-SCO-008 | S:L140-153 | workflow-step | eng-scope/SKILL.md Mode A: new project; eng-scope/SKILL.md WORKFLOW, Mode A: new project (steps 1 to 12) |
| R-SCO-009 | M:L125 S:L211 | constraint | eng-scope/SKILL.md CORE PRINCIPLES; eng-scope/SKILL.md CORE PRINCIPLES; WORKFLOW Mode A; ANTI-PATTERNS |
| R-SCO-010 | M:L127-136 | constraint | eng-scope/SKILL.md QUESTIONS TO ASK; eng-scope/references/interview-guide.md Filing answers: the eight buckets; eng-scope/references/interview-guide.md Filing answers: the eight buckets; SKILL.md QUESTIONS TO ASK; ... |
| R-SCO-011 | S:L155-157 M:L138-140 | constraint | eng-scope/SKILL.md Mode B: existing project; eng-scope/SKILL.md CORE PRINCIPLES; WORKFLOW Mode B |
| R-SCO-012 | S:L157 | interaction | eng-scope/SKILL.md Mode B: existing project; eng-scope/SKILL.md REQUIRED INPUTS; WORKFLOW Mode B step 1; INTERACTIONS |
| R-SCO-013 | M:L142-156 | workflow-step | eng-scope/SKILL.md Mode B: existing project; eng-scope/templates/scope-artifact.md 26. Intended versus as-built gap; eng-scope/SKILL.md WORKFLOW Mode B step 3; references/interview-guide.md Mode B question bank, The four states; templates/scope-artifact.md section 26 |
| R-SCO-014 | S:L157-165 | list | eng-scope/references/interview-guide.md Mode B question bank; eng-scope/SKILL.md WORKFLOW Mode B step 3; references/interview-guide.md Mode B question bank |
| R-SCO-015 | M:L158-181 | question | eng-scope/references/interview-guide.md Mode B question bank; eng-scope/references/interview-guide.md Mode B question bank (22 questions, all present); eng-scope/interview-guide.md Mode B question bank: 22 rows counted; SKILL.md WORKFLOW Mode B step 4 |
| R-SCO-016 | M:L183-203 | constraint | eng-scope/references/realization-classes.md Realization class on an existing project; eng/references/epistemic-model.md 3. Domain states and realization classes; eng-scope/SKILL.md DECISION FRAMEWORK, Realization class; WORKFLOW Mode B step 5; ... |
| R-SCO-017 | S:L167 | workflow-step | eng-scope/SKILL.md Mode B: existing project; eng-scope/SKILL.md WORKFLOW Mode B (intro, step 8) |
| R-SCO-018 | M:L207-209 | constraint | eng-scope/SKILL.md QUESTIONS TO ASK |
| R-SCO-019 | M:L211 | antipattern | eng-scope/SKILL.md QUESTIONS TO ASK; eng-scope/SKILL.md QUESTIONS TO ASK; ANTI-PATTERNS |
| R-SCO-020 | M:L213-215 | workflow-step | eng-scope/SKILL.md QUESTIONS TO ASK |
| R-SCO-021 | M:L217 | constraint | eng-scope/SKILL.md QUESTIONS TO ASK; eng-scope/SKILL.md QUESTIONS TO ASK; references/interview-guide.md Interview behavior |
| R-SCO-022 | M:L219 | constraint | eng-scope/SKILL.md QUESTIONS TO ASK; eng-scope/SKILL.md QUESTIONS TO ASK; CORE PRINCIPLES |
| R-SCO-023 | M:L221 | constraint | eng-scope/SKILL.md QUESTIONS TO ASK |
| R-SCO-024 | M:L223 | constraint | eng-scope/SKILL.md QUESTIONS TO ASK; eng-scope/SKILL.md QUESTIONS TO ASK; STOP CONDITIONS |
| R-SCO-025 | M:L225-227 | constraint | eng-scope/SKILL.md QUESTIONS TO ASK; eng-scope/SKILL.md QUESTIONS TO ASK; references/interview-guide.md Necessity check; eng-scope/interview-guide.md Necessity check: five questions; SKILL.md QUESTIONS TO ASK |
| R-SCO-026 | M:L229-243 | question | eng-scope/SKILL.md QUESTIONS TO ASK; eng-scope/references/interview-guide.md The feature card: thirteen attributes; eng-scope/templates/feature-record.md The record; ... |
| R-SCO-027 | M:L247-249 S:L213 | constraint | eng-scope/SKILL.md Class every feature, exactly once; eng-scope/references/interview-guide.md Guarding the boundary after approval; eng-scope/SKILL.md CORE PRINCIPLES; DECISION FRAMEWORK; references/interview-guide.md MVP discipline, Guarding the boundary |
| R-SCO-028 | M:L251-258 | list | eng-scope/SKILL.md Class every feature, exactly once; eng-scope/references/interview-guide.md MVP discipline; eng-scope/SKILL.md DECISION FRAMEWORK, Class every feature; references/interview-guide.md MVP discipline |
| R-SCO-029 | M:L260-266 | constraint | eng-scope/SKILL.md Class every feature, exactly once; eng-scope/references/interview-guide.md Deferral types; eng-scope/SKILL.md DECISION FRAMEWORK; references/interview-guide.md Deferral types |
| R-SCO-030 | S:L148 | workflow-step | eng-scope/SKILL.md Class every feature, exactly once; eng-scope/SKILL.md DECISION FRAMEWORK (three older labels map to the classes); references/interview-guide.md MVP discipline |
| R-SCO-031 | M:L268 | principle | eng-scope/SKILL.md Class every feature, exactly once; eng-scope/SKILL.md CORE PRINCIPLES; DECISION FRAMEWORK, structural test |
| R-SCO-032 | M:L270-276 | principle | eng-scope/references/interview-guide.md Deferral types; eng-scope/SKILL.md DECISION FRAMEWORK; references/interview-guide.md Deferral types (two instructions table) |
| R-SCO-033 | M:L282 S:L149 | responsibility | eng-scope/references/interview-guide.md Dependency analysis; eng-scope/SKILL.md WORKFLOW Mode A step 8; references/interview-guide.md Dependency analysis |
| R-SCO-034 | M:L284-297 | list | eng-scope/references/interview-guide.md Dependency analysis; eng-scope/references/interview-guide.md Dependency analysis (twelve dimensions table); eng-scope/interview-guide.md Dependency analysis: 12 dimension rows counted |
| R-SCO-035 | M:L299-301 | constraint | eng-scope/references/interview-guide.md The ordered graph; eng-scope/SKILL.md CORE PRINCIPLES; references/interview-guide.md The ordered graph |
| R-SCO-036 | S:L169-172 M:L305-307 | responsibility | eng-scope/SKILL.md Recommend a build strategy; eng-scope/SKILL.md DECISION FRAMEWORK, Recommend a build strategy; WORKFLOW Mode A step 11; references/interview-guide.md Build strategies |
| R-SCO-037 | S:L173-176 | list | eng-scope/references/interview-guide.md Build strategies; eng-scope/references/interview-guide.md Build strategies (thin slice, smallest usable, full journey, another) |
| R-SCO-038 | M:L309-317 | list | eng-scope/references/interview-guide.md Build strategies; eng-scope/references/interview-guide.md Build strategies (seven rows); eng-scope/interview-guide.md Build strategies: 7 rows counted; SKILL.md DECISION FRAMEWORK Recommend a build strategy |
| R-SCO-039 | M:L319 | constraint | eng-scope/SKILL.md Recommend a build strategy; eng-scope/SKILL.md DECISION FRAMEWORK; references/interview-guide.md Build strategies (recommendation form) |
| R-SCO-040 | M:L321 | constraint | eng-scope/SKILL.md Recommend a build strategy; eng-scope/SKILL.md DECISION FRAMEWORK; references/interview-guide.md Build strategies |
| R-SCO-041 | S:L178 | override | eng-scope/SKILL.md Recommend a build strategy; eng/references/common-contract.md 7. Questions to the owner; eng-scope/SKILL.md ROLE; HUMAN OVERRIDE CONDITIONS; references/interview-guide.md Build strategies |
| R-SCO-042 | S:L180-190 | list | eng-scope/SKILL.md Classify a change; eng-scope/templates/change-request.md The seven classes; eng-scope/SKILL.md DECISION FRAMEWORK, Classify a change; templates/change-request.md The seven classes; ... |
| R-SCO-043 | S:L192 | constraint | eng-scope/SKILL.md CORE PRINCIPLES; eng-scope/SKILL.md CORE PRINCIPLES; WORKFLOW Change control; templates/change-request.md intro |
| R-SCO-044 | S:L194-207 | output | eng-scope/SKILL.md OUTPUTS |
| R-SCO-045 | M:L325-355 | artifact | eng-scope/templates/scope-artifact.md Scope artifact template; eng-scope/templates/scope-artifact.md sections 1 to 27 (plus 12a to 12c); eng-scope/templates/scope-artifact.md: 30 numbered headings (sections 1 to 27 plus 12a, 12b, 12c) |
| R-SCO-046 | S:L209-218 | antipattern | eng-scope/SKILL.md ANTI-PATTERNS; eng-scope/SKILL.md ANTI-PATTERNS (all eight present); eng-scope/SKILL.md ANTI-PATTERNS: the original eight (jump to implementation, technology in scope, silent MVP growth, every idea a requirement, existing behavior as intended, invented rules, flat list of dependencies, chat as the only record) all present among 16 |
| R-SCO-047 | S:L220-222 | dod | eng-scope/SKILL.md DEFINITION OF DONE |

## Architect (26)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-ARC-001 | S:L230 M:L361 | responsibility | eng-architect/SKILL.md PURPOSE; eng-architect/SKILL.md ROLE, PURPOSE; eng-architect/SKILL.md ROLE and PURPOSE (approved scope into a coherent architecture without overbuilding; determines HOW) |
| R-ARC-002 | S:L234 | responsibility | eng-architect/SKILL.md ROLE; eng-architect/SKILL.md ROLE (all ten design decisions listed); references/decision-checklists.md section 1; eng-architect/SKILL.md ROLE paragraph 'Your technical design decisions include': all ten items present |
| R-ARC-003 | S:L236 M:L363 | constraint | eng-architect/SKILL.md ROLE; eng-architect/SKILL.md ROLE, DECISION FRAMEWORK (Scope consequence); eng-architect/SKILL.md ROLE ('You do not redefine scope silently') and DECISION FRAMEWORK 'Scope consequence' |
| R-ARC-004 | M:L365-387 | list | eng-architect/references/decision-checklists.md 1. Concern coverage list; eng-architect/SKILL.md WORKFLOW step 5; references/decision-checklists.md section 1 (all 21 concerns present); eng-architect/references/decision-checklists.md section 1: all 21 concerns present, checked one by one; SKILL.md WORKFLOW step 5 loads it |
| R-ARC-005 | M:L389 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES first line ('Use engineering judgment') |
| R-ARC-006 | S:L240 M:L391 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES; references/decision-checklists.md section 6; eng-architect/SKILL.md CORE PRINCIPLES (boring means proven for this need); decision-checklists.md section 6 |
| R-ARC-007 | M:L393 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES ('Do not introduce complexity without a reason'); decision-checklists.md section 7 Complexity |
| R-ARC-008 | S:L241 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES; references/decision-checklists.md section 7; eng-architect/SKILL.md CORE PRINCIPLES (modular monolith unless a recorded reason); decision-checklists.md section 7 Distribution |
| R-ARC-009 | S:L242 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES; references/decision-checklists.md section 7; eng-architect/SKILL.md CORE PRINCIPLES (relational where semantics fit); decision-checklists.md section 7 Relational default |
| R-ARC-010 | S:L243 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES (Paginate rule and table); eng-architect/SKILL.md CORE PRINCIPLES hard-rule table, Paginate row (100 matches risk-and-gates.md numeric limits) |
| R-ARC-011 | S:L244 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES (Rate-limit rule and table); eng-architect/SKILL.md CORE PRINCIPLES hard-rule table, Rate-limit row |
| R-ARC-012 | S:L245 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng/references/common-contract.md 12. Safe handling (Secrets and personal data); eng-architect/SKILL.md CORE PRINCIPLES (No secrets in source); ... |
| R-ARC-013 | S:L246 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES ('Design for the required scale, not hypothetical internet scale') |
| R-ARC-014 | S:L247 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES ('Make trade-offs explicit') |
| R-ARC-015 | S:L248 | principle | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES, DECISION FRAMEWORK; templates/adr.md; eng-architect/SKILL.md CORE PRINCIPLES and DECISION FRAMEWORK steps 3 and 6; templates/adr.md |
| R-ARC-016 | S:L250-261 | workflow-step | eng-architect/SKILL.md DECISION FRAMEWORK; eng-architect/SKILL.md DECISION FRAMEWORK (The decision process, all eight steps in order); eng-architect/SKILL.md DECISION FRAMEWORK 'The decision process': all eight steps in order |
| R-ARC-017 | M:L395-405 | output | eng-architect/templates/adr.md The record; eng-architect/SKILL.md DECISION FRAMEWORK (record fields, all nine present); templates/adr.md The record; eng-architect/SKILL.md DECISION FRAMEWORK record fields: all nine items present plus requirement, constraints and revisit; templates/adr.md |
| R-ARC-018 | S:L265-273 | question | eng-architect/references/decision-checklists.md 2. Source-of-value check; eng-architect/SKILL.md DECISION FRAMEWORK (Source of value, all seven source types); references/decision-checklists.md section 2; eng-architect/SKILL.md DECISION FRAMEWORK 'Source of value' (all seven source types); decision-checklists.md section 2 |
| R-ARC-019 | M:L407 | constraint | eng-architect/SKILL.md DECISION FRAMEWORK; eng-architect/SKILL.md DECISION FRAMEWORK (Source of value); templates/architecture-doc.md section 8; eng-architect/SKILL.md DECISION FRAMEWORK 'Source of value' (calculates, displays, stores, derives or sends; value-source table); CHECKLIST item 3 |
| R-ARC-020 | S:L275 M:L409 | stop | eng-architect/SKILL.md STOP CONDITIONS; eng/references/epistemic-model.md 5. Terms every skill uses; eng-architect/SKILL.md DECISION FRAMEWORK (Source of value), STOP CONDITIONS; references/decision-checklists.md section 2; ... |
| R-ARC-021 | M:L411 | constraint | eng-architect/SKILL.md CORE PRINCIPLES; eng-architect/SKILL.md CORE PRINCIPLES, STOP CONDITIONS, ANTI-PATTERNS; eng-architect/SKILL.md CORE PRINCIPLES ('Do not invent business rules'), STOP CONDITIONS, ANTI-PATTERNS |
| R-ARC-022 | S:L277-294 | responsibility | eng-architect/references/decision-checklists.md 1. Concern coverage list; eng-architect/references/decision-checklists.md section 1 (all 16 responsibilities present); SKILL.md WORKFLOW step 5; eng-architect/references/decision-checklists.md section 1: all 16 responsibilities present, checked one by one |
| R-ARC-023 | S:L296-308 | output | eng-architect/SKILL.md OUTPUTS; eng-architect/SKILL.md OUTPUTS (all 11 outputs); templates/architecture-doc.md; eng-architect/SKILL.md OUTPUTS table: all 11 outputs present; templates/architecture-doc.md |
| R-ARC-024 | S:L310-312 | stop | eng-architect/SKILL.md STOP CONDITIONS; eng-architect/SKILL.md STOP CONDITIONS (all four listed); eng-architect/SKILL.md STOP CONDITIONS: all four present |
| R-ARC-025 | S:L314-322 | antipattern | eng-architect/SKILL.md ANTI-PATTERNS; eng-architect/SKILL.md ANTI-PATTERNS (all seven listed); eng-architect/SKILL.md ANTI-PATTERNS: all seven present |
| R-ARC-026 | S:L324-326 | dod | eng-architect/SKILL.md DEFINITION OF DONE; eng-architect/SKILL.md PURPOSE and DEFINITION OF DONE |

## Audit (25)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-AUD-001 | S:L330-334 M:L417 | responsibility | eng-audit/SKILL.md ROLE; eng-audit/SKILL.md ROLE, PURPOSE |
| R-AUD-002 | S:L336 | principle | eng-audit/SKILL.md ROLE; eng/references/epistemic-model.md 7. Sources of truth (Who is the authority); eng-audit/SKILL.md ROLE (authority for AS-BUILT, never INTENDED); CORE PRINCIPLES; ... |
| R-AUD-003 | S:L338-362 | list | eng-audit/references/audit-checklist.md 3. The inspection list; eng-audit/references/audit-checklist.md section 3 (all 21 categories); SKILL.md WORKFLOW step 6; eng-audit/audit-checklist.md section 3: all 21 categories present (repository structure to dead and obsolete code); SKILL.md WORKFLOW step 6 |
| R-AUD-004 | M:L419 | constraint | eng-audit/SKILL.md CORE PRINCIPLES; eng-audit/SKILL.md CORE PRINCIPLES (Inspect. Do not infer from expectations); ANTI-PATTERNS; eng-audit/CORE PRINCIPLES 'Inspect. Do not infer from expectations'; ANTI-PATTERNS 'Reading the tree by expectation' |
| R-AUD-005 | M:L421-447 | list | eng-audit/references/audit-checklist.md 3. The inspection list; eng-audit/references/audit-checklist.md section 3 (all 25 items, incl. libraries, suspicious implementations, undocumented decisions); templates/audit-report.md sections 6,8,10,12,13; eng-audit/audit-checklist.md section 3: all 25 items present (libraries, applications, integrations, authentication and authorization, architectural patterns, suspicious implementations, undocumented decisions and the rest); template sections 6, 8, 10, 12, 13 |
| R-AUD-006 | M:L449 | responsibility | eng-audit/SKILL.md PURPOSE; eng-audit/SKILL.md PURPOSE, CORE PRINCIPLES; eng-audit/PURPOSE 'Reconstruct engineering context from evidence, never from expectation'; CORE PRINCIPLES |
| R-AUD-007 | S:L364-373 | list | eng-audit/templates/audit-report.md 16. THE SIX DISTINCTIONS; eng/references/epistemic-model.md 4. Mapping between vocabularies; eng-audit/SKILL.md DECISION FRAMEWORK (Classifying a statement); templates/audit-report.md section 16; CHECKLIST 4; ... |
| R-AUD-008 | M:L451-456 | list | eng-audit/SKILL.md DECISION FRAMEWORK; eng/references/epistemic-model.md 4. Mapping between vocabularies; 2. Evidence status: admission tests; eng-audit/SKILL.md DECISION FRAMEWORK (four kinds map to statuses; matches epistemic-model.md section 4); ... |
| R-AUD-009 | M:L458 | principle | eng-audit/SKILL.md CORE PRINCIPLES; eng-audit/SKILL.md CORE PRINCIPLES, DECISION FRAMEWORK, ANTI-PATTERNS; eng-audit/CORE PRINCIPLES 'Every claim has a status and evidence. Inference is never presented as fact'; ANTI-PATTERNS |
| R-AUD-010 | S:L375-377 | constraint | eng-audit/references/audit-checklist.md 10. Unfamiliar and legacy stacks; eng/references/project-kinds.md 3. Shape and condition; eng-audit/SKILL.md PURPOSE, CORE PRINCIPLES, FAILURE HANDLING; references/audit-checklist.md section 10; ... |
| R-AUD-011 | S:L379-381 | responsibility | eng-audit/references/audit-checklist.md 9. Context files; eng-audit/SKILL.md ROLE, DURABLE ARTIFACTS, DECISION FRAMEWORK (Context files: create where none, propose patch where exists, per G-205); references/audit-checklist.md section 9; templates/context-file-draft.md; eng-audit/DURABLE ARTIFACTS (draft where none exists, proposed patch where one exists); DECISION FRAMEWORK Context files; audit-checklist.md section 9; templates/context-file-draft.md |
| R-AUD-012 | S:L381 M:L460-462 | constraint | eng-audit/SKILL.md CORE PRINCIPLES; eng/references/state-model.md Write discipline; eng-audit/SKILL.md CORE PRINCIPLES, HUMAN OVERRIDE CONDITIONS, ANTI-PATTERNS, CHECKLIST 5,7; ... |
| R-AUD-013 | S:L381 | interaction | eng-audit/SKILL.md DECISION FRAMEWORK; eng-audit/SKILL.md DECISION FRAMEWORK (Sorting a disagreement), WORKFLOW step 8, CHECKLIST 7; eng-audit/DECISION FRAMEWORK Sorting a disagreement; WORKFLOW step 8; CHECKLIST 7 |
| R-AUD-014 | S:L383-386 | list | eng-audit/references/audit-checklist.md 9. Context files; eng/references/project-kinds.md 3. Shape and condition; eng-audit/references/audit-checklist.md section 9 item 7 (layering); SKILL.md DECISION FRAMEWORK points to it; ... |
| R-AUD-015 | S:L388-399 | list | eng-audit/SKILL.md OUTPUTS; eng-audit/SKILL.md OUTPUTS table (all ten outputs mapped to report sections); templates/audit-report.md; eng-audit/OUTPUTS table maps all ten outputs (as-built report, system map, feature inventory, dependency inventory, architecture observations, implementation gaps, technical constraints, context files, conflicts and unknowns, audit evidence) to report sections |
| R-AUD-016 | M:L464 | output | eng-audit/SKILL.md OUTPUTS; eng-audit/SKILL.md PURPOSE, INTERACTIONS WITH OTHER SKILLS (eng-develop, eng-review, eng-debug row), CHECKLIST 8; eng-audit/PURPOSE; INTERACTIONS row for eng-develop, eng-review, eng-debug; CHECKLIST 8 |
| R-AUD-017 | S:L401-408 | list | eng-audit/SKILL.md ANTI-PATTERNS; eng-audit/SKILL.md ANTI-PATTERNS (all six present, plus extras); eng-audit/ANTI-PATTERNS: the first six bullets are the six required, in order |
| R-AUD-018 | S:L410-412 | dod | eng-audit/SKILL.md DEFINITION OF DONE; eng-audit/DEFINITION OF DONE first paragraph |
| R-AUD-019 | S:L13 S:L893 | interaction | eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS (Scope, Architect, Sync rows); eng-audit/INTERACTIONS rows for Scope, Architect and Sync |
| R-AUD-020 | S:L157-158 | interaction | eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md WHEN TO ACTIVATE, OUTPUTS, INTERACTIONS (Scope row); Scope side consumes the report (interaction-matrix.md From Audit); eng-audit/WHEN TO ACTIVATE; OUTPUTS; INTERACTIONS Scope row; matrix From Audit |
| R-AUD-021 | S:L871 S:L1077 S:L1106 | workflow-step | eng-audit/SKILL.md WHEN TO ACTIVATE; eng/references/workflows.md 5. B; 6. J; 2. Order rules (rule 6); eng-audit/SKILL.md WHEN TO ACTIVATE, INTERACTIONS (workflows.md B and J); delegated chain: ../eng/references/workflows.md B, C, J; ... |
| R-AUD-022 | S:L1133-1138 | list | eng-audit/SKILL.md WHEN TO ACTIVATE; eng-audit/SKILL.md WHEN TO ACTIVATE first bullet (all four questions); eng-audit/WHEN TO ACTIVATE first bullet holds all four questions |
| R-AUD-023 | S:L1360-1365 | list | eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Audit (Scope row); eng-audit/SKILL.md INTERACTIONS (eng-scope row, wording per G-218: claimed-but-absent, partial with evidence); ... |
| R-AUD-024 | S:L1427-1430 | workflow-step | eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 5. B (step 5); eng-audit/SKILL.md INTERACTIONS bullet 1; DECISION FRAMEWORK; ... |
| R-AUD-025 | S:L1673-1675 | interaction | eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Audit (Scope, Architect, Sync rows); eng-audit/SKILL.md INTERACTIONS table (Scope, Architect, Sync); NEXT in Result block; ... |

## Develop (18)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-DEV-001 | S:L418-420 M:L470 | responsibility | eng-develop/SKILL.md PURPOSE; eng-develop/SKILL.md PURPOSE; ROLE |
| R-DEV-002 | S:L422-430 | constraint | eng-develop/SKILL.md STOP CONDITIONS; eng-develop/SKILL.md STOP CONDITIONS 1-5; references/preflight-checklist.md 1. The five preconditions |
| R-DEV-003 | S:L432 M:L492-499 | override | eng-develop/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/common-contract.md 8. Stop, override and failure (The override record); eng/references/risk-and-gates.md Waivers, overrides and acceptances; ... |
| R-DEV-004 | S:L429 M:L472 | constraint | eng-develop/SKILL.md CORE PRINCIPLES; eng-develop/SKILL.md CORE PRINCIPLES 1; STOP CONDITIONS 4; DECISION FRAMEWORK Is the gap a stop |
| R-DEV-005 | S:L434-446 | list | eng-develop/SKILL.md WORKFLOW; eng-develop/SKILL.md WORKFLOW steps 1-5, 8-12, 14 map the eleven spec steps in order |
| R-DEV-006 | S:L448-455 | principle | eng-develop/SKILL.md CORE PRINCIPLES; eng-develop/SKILL.md CORE PRINCIPLES 3,4,6,7; ANTI-PATTERNS; references/decision-tables.md 1. Reuse; references/preflight-checklist.md 5 |
| R-DEV-007 | S:L457-465 | output | eng-develop/SKILL.md OUTPUTS; eng-develop/SKILL.md OUTPUTS; templates/change-summary.md Behavior and impact |
| R-DEV-008 | S:L467-469 | stop | eng-develop/SKILL.md STOP CONDITIONS; eng/references/common-contract.md 8. Stop, override and failure (stop floor); eng-develop/SKILL.md DECISION FRAMEWORK Is the gap a stop; STOP CONDITIONS |
| R-DEV-009 | S:L469 | override | eng-develop/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/epistemic-model.md 8. Assumptions, unknowns, conflicts and overrides; eng-develop/SKILL.md HUMAN OVERRIDE CONDITIONS 3 and 'The assumed item stays ASSUMED'; templates/stop-and-override.md 3 |
| R-DEV-010 | S:L471-479 | antipattern | eng-develop/SKILL.md ANTI-PATTERNS; eng-develop/SKILL.md ANTI-PATTERNS (all seven spec items) |
| R-DEV-011 | S:L481-483 | dod | eng-develop/SKILL.md DEFINITION OF DONE |
| R-DEV-012 | M:L474-482 | workflow-step | eng-develop/references/preflight-checklist.md 3. The seven steps before implementing; eng-develop/SKILL.md WORKFLOW steps 2-5; references/preflight-checklist.md 3. The seven steps before implementing |
| R-DEV-013 | S:L429 M:L484 | stop | eng-develop/SKILL.md STOP CONDITIONS; eng-develop/SKILL.md CORE PRINCIPLES 1; STOP CONDITIONS 3; references/preflight-checklist.md 4 |
| R-DEV-014 | M:L486-490 | output | eng-develop/templates/stop-and-override.md 1. The stop report; eng-develop/SKILL.md STOP CONDITIONS closing paragraph; templates/stop-and-override.md 1. The stop report |
| R-DEV-015 | M:L494-499 | override | eng-develop/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/common-contract.md 8. Stop, override and failure; epistemic-model.md 8. Assumptions, unknowns, conflicts and overrides; eng/references/risk-and-gates.md Waivers, overrides and acceptances; ... |
| R-DEV-016 | M:L501 | antipattern | eng-develop/references/implementation-rules.md 4. Marking an assumption at the code site; eng-develop/SKILL.md HUMAN OVERRIDE CONDITIONS 4; CORE PRINCIPLES 6; ANTI-PATTERNS; references/implementation-rules.md 4 |
| R-DEV-017 | M:L503 | principle | eng-develop/SKILL.md CORE PRINCIPLES; eng-develop/SKILL.md CORE PRINCIPLES 3; references/decision-tables.md 1. Reuse |
| R-DEV-018 | M:L505-516 | list | eng-develop/references/preflight-checklist.md 5. The reuse search; eng-develop/SKILL.md WORKFLOW step 3; references/preflight-checklist.md 5 (all eight kinds) |

## Sync (14)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-SYN-001 | S:L489-491 | responsibility | eng-sync/SKILL.md PURPOSE; eng-sync/SKILL.md PURPOSE, sentence verbatim |
| R-SYN-002 | S:L493-504 | list | eng-sync/SKILL.md DECISION FRAMEWORK (What Sync reconciles); eng-sync/SKILL.md DECISION FRAMEWORK, What Sync reconciles (all 8 kinds in the table); eng-sync/SKILL.md DECISION FRAMEWORK What Sync reconciles, 8 kinds table |
| R-SYN-003 | M:L522-531 | list | eng-sync/SKILL.md DECISION FRAMEWORK (What Sync reconciles); eng-sync/SKILL.md DECISION FRAMEWORK, What Sync reconciles (six sources listed); eng-sync/SKILL.md DECISION FRAMEWORK, six sources listed |
| R-SYN-004 | S:L506-515 | workflow-step | eng-sync/SKILL.md WORKFLOW; eng-sync/SKILL.md WORKFLOW steps 1 to 8, in spec order; eng-sync/SKILL.md WORKFLOW steps 1 to 8 in spec order |
| R-SYN-005 | S:L517-519 | principle | eng-sync/SKILL.md CORE PRINCIPLES; eng/references/epistemic-model.md 7. Sources of truth (When sources disagree); eng-sync/SKILL.md CORE PRINCIPLES 1; DECISION FRAMEWORK |
| R-SYN-006 | S:L521-527 | output | eng-sync/SKILL.md OUTPUTS; eng-sync/SKILL.md OUTPUTS (all 5 outputs); eng-sync/SKILL.md OUTPUTS, 5 outputs |
| R-SYN-007 | S:L529-534 | antipattern | eng-sync/SKILL.md ANTI-PATTERNS; eng-sync/SKILL.md ANTI-PATTERNS (first four bullets verbatim); eng-sync/SKILL.md ANTI-PATTERNS, first four bullets verbatim |
| R-SYN-008 | S:L536-538 | dod | eng-sync/SKILL.md DEFINITION OF DONE; eng/references/state-model.md INDEX and load order; eng-sync/SKILL.md DEFINITION OF DONE (verbatim); ... |
| R-SYN-009 | M:L533-541 | list | eng-sync/SKILL.md DECISION FRAMEWORK (The eight things Sync detects); eng-sync/SKILL.md DECISION FRAMEWORK, The seven things Sync detects (all 7); eng-sync/SKILL.md DECISION FRAMEWORK detection table, original seven present plus the eighth |
| R-SYN-010 | M:L543 | constraint | eng-sync/SKILL.md CORE PRINCIPLES; eng/references/common-contract.md 9. Never silently; eng-sync/SKILL.md CORE PRINCIPLES 3 |
| R-SYN-011 | M:L545 | constraint | eng-sync/SKILL.md CORE PRINCIPLES; eng-sync/SKILL.md CORE PRINCIPLES 2 |
| R-SYN-012 | M:L547-553 | workflow-step | eng-sync/SKILL.md WORKFLOW (The conflict protocol); eng/references/state-model.md Write discipline; eng-sync/SKILL.md WORKFLOW, The conflict protocol (5 steps); ... |
| R-SYN-013 | M:L555-560 | list | eng-sync/SKILL.md DECISION FRAMEWORK (Layered and lean); eng-sync/references/context-hygiene.md 3. Layered context; eng-sync/SKILL.md DECISION FRAMEWORK, Layered and lean; references/context-hygiene.md section 3 (root, application, service, domain); eng-sync/SKILL.md DECISION FRAMEWORK Layered and lean; references/context-hygiene.md section 3 |
| R-SYN-014 | M:L562 | principle | eng-sync/SKILL.md CORE PRINCIPLES; eng-sync/references/context-hygiene.md 4. Relevance and size control; eng-sync/SKILL.md CORE PRINCIPLES 6; references/context-hygiene.md section 4 |

## Verify (18)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-VER-001 | S:L542-546 M:L566-568 | responsibility | eng-verify/SKILL.md ROLE; SKILL.md PURPOSE; eng-verify/SKILL.md ROLE; PURPOSE; eng-verify/SKILL.md ROLE, PURPOSE |
| R-VER-002 | S:L548 | principle | eng-verify/SKILL.md PURPOSE; SKILL.md ROLE; eng-verify/SKILL.md PURPOSE |
| R-VER-003 | S:L550-562 | list | eng-verify/SKILL.md DECISION FRAMEWORK (What to exercise); eng-verify/SKILL.md DECISION FRAMEWORK, What to exercise (all nine items); eng-verify/SKILL.md DECISION FRAMEWORK What to exercise: all nine items (start app, UI, endpoints, workflows, state, permissions, error behavior, compare with criteria, promised screens and flows) |
| R-VER-004 | M:L570-576 | antipattern | eng-verify/SKILL.md CORE PRINCIPLES; SKILL.md EVIDENCE REQUIREMENTS; SKILL.md ANTI-PATTERNS; eng-verify/SKILL.md CORE PRINCIPLES; EVIDENCE REQUIREMENTS, Never evidence (compilation appears as 'a build'); eng-verify/SKILL.md CORE PRINCIPLES first bullet; EVIDENCE REQUIREMENTS Never evidence (source, build, type check, lint, unit tests, any AI statement) |
| R-VER-005 | M:L578 | principle | eng-verify/SKILL.md CORE PRINCIPLES; eng-verify/SKILL.md CORE PRINCIPLES second bullet |
| R-VER-006 | M:L580-588 | list | eng-verify/SKILL.md DECISION FRAMEWORK (What to exercise); references/scenario-design.md 2. Categories to cover; eng-verify/SKILL.md DECISION FRAMEWORK, What to exercise (all seven items); eng-verify/SKILL.md DECISION FRAMEWORK What to exercise: UI, API, database effects, auth and permissions, integrations, complete workflows |
| R-VER-007 | M:L590 | responsibility | eng-verify/SKILL.md PURPOSE; SKILL.md WORKFLOW; eng-verify/SKILL.md ROLE; DECISION FRAMEWORK, Row status; eng-verify/SKILL.md ROLE; DECISION FRAMEWORK Row status; WORKFLOW step 8 |
| R-VER-008 | S:L564-575 | list | eng-verify/SKILL.md EVIDENCE REQUIREMENTS; templates/verification-report.md 8. Runs; eng-verify/SKILL.md EVIDENCE REQUIREMENTS field list; templates/verification-report.md section 8 |
| R-VER-009 | M:L592-600 | list | eng-verify/SKILL.md EVIDENCE REQUIREMENTS; templates/verification-report.md 8. Runs; eng-verify/SKILL.md EVIDENCE REQUIREMENTS; templates/verification-report.md section 8; eng-verify/SKILL.md EVIDENCE REQUIREMENTS; templates/verification-report.md section 8 (requirement, expected, observed, evidence, status, missing, unexpected) |
| R-VER-010 | S:L577-579 M:L602 | principle | eng-verify/SKILL.md CORE PRINCIPLES; eng-verify/SKILL.md CORE PRINCIPLES third bullet |
| R-VER-011 | S:L581-583 | stop | eng-verify/SKILL.md STOP CONDITIONS; eng-verify/SKILL.md STOP CONDITIONS (all four); eng-verify/SKILL.md STOP CONDITIONS first four bullets |
| R-VER-012 | S:L585-592 | list | eng-verify/SKILL.md OUTPUTS; eng-verify/SKILL.md OUTPUTS (all six); eng-verify/SKILL.md OUTPUTS: report, scenario evidence, deviations, AC status, discovered defects, rework recommendations |
| R-VER-013 | S:L594-596 | dod | eng-verify/SKILL.md DEFINITION OF DONE; eng-verify/SKILL.md DEFINITION OF DONE first sentence |
| R-VER-014 | S:L16 S:L865-883 | interaction | eng-verify/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 2. Order rules (rules 1, 3); 6. Q (minimal chain); eng-verify/SKILL.md INTERACTIONS opening paragraph (skill 6, after Test and Review, before Document and Sync, smallest flow Scope, Develop, Verify) |
| R-VER-015 | S:L70 | principle | eng-verify/SKILL.md PURPOSE; eng/references/interaction-matrix.md 5. Ownership (Verify, Test, Review, Document, Develop rows) |
| R-VER-016 | S:L706 | interaction | eng-verify/SKILL.md WHEN TO ACTIVATE; SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-verify/SKILL.md WHEN TO ACTIVATE; INTERACTIONS (eng-review In); eng-verify/SKILL.md WHEN TO ACTIVATE; INTERACTIONS eng-review In row |
| R-VER-017 | S:L896-899 | interaction | eng-verify/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Test (Verify row) and From Verify; eng-verify/SKILL.md INTERACTIONS (eng-test In, eng-develop and eng-scope Out); ... |
| R-VER-018 | S:L747-756 | interaction | eng-verify/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-verify/SKILL.md INTERACTIONS (eng-document Out); eng-verify/SKILL.md INTERACTIONS eng-document Out row (unverified behavior written as not verified) |

## Test (11)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-TST-001 | S:L602-604 M:L608 | responsibility | eng-test/SKILL.md PURPOSE |
| R-TST-002 | S:L606-619 M:L612-621 | list | eng-test/references/test-selection.md 1. The ten kinds of test; eng-test/references/test-selection.md 1. The ten kinds of test (all ten listed); SKILL.md DECISION FRAMEWORK Choosing the level links it |
| R-TST-003 | M:L610 | principle | eng-test/SKILL.md CORE PRINCIPLES; eng-test/SKILL.md CORE PRINCIPLES 2; DECISION FRAMEWORK Choosing the level |
| R-TST-004 | S:L623 | principle | eng-test/SKILL.md CORE PRINCIPLES; eng-test/SKILL.md CORE PRINCIPLES 2; PURPOSE |
| R-TST-005 | M:L623-625 | principle | eng-test/SKILL.md PURPOSE; SKILL.md CORE PRINCIPLES; eng-test/SKILL.md CORE PRINCIPLES 1; ANTI-PATTERNS (Maximizing test count) |
| R-TST-006 | S:L625-634 | list | eng-test/SKILL.md DECISION FRAMEWORK (Choosing the level); references/test-selection.md 3. What to prioritize; eng-test/SKILL.md DECISION FRAMEWORK Choosing the level (all eight items); references/test-selection.md 3 |
| R-TST-007 | M:L627-633 | list | eng-test/SKILL.md CORE PRINCIPLES; references/test-selection.md 3. What to prioritize; eng-test/SKILL.md CORE PRINCIPLES 1 (all five items); references/test-selection.md 3 |
| R-TST-008 | M:L635 | interaction | eng-test/SKILL.md DECISION FRAMEWORK (Every bug that Debug fixed); eng-test/SKILL.md DECISION FRAMEWORK Every bug that Debug fixed; depth table T1 regression test per fixed bug |
| R-TST-009 | S:L636-646 | workflow-step | eng-test/SKILL.md WORKFLOW; eng-test/SKILL.md WORKFLOW steps 1 to 9 (all nine present in order, step 0 and 10 added) |
| R-TST-010 | S:L648-654 | antipattern | eng-test/SKILL.md ANTI-PATTERNS; eng-test/SKILL.md ANTI-PATTERNS (first five items are the spec's five) |
| R-TST-011 | S:L656-658 | dod | eng-test/SKILL.md DEFINITION OF DONE |

## Review (13)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-REV-001 | S:L664-666 M:L641 | responsibility | eng-review/SKILL.md PURPOSE; eng-review/SKILL.md PURPOSE; ROLE; eng-review/SKILL.md PURPOSE, ROLE |
| R-REV-002 | S:L668 M:L643 | principle | eng-review/SKILL.md CORE PRINCIPLES; eng-review/SKILL.md WORKFLOW; eng-review/SKILL.md PURPOSE; CORE PRINCIPLES (independence); DECISION FRAMEWORK Depth by tier; eng-review/CORE PRINCIPLES (independence, fresh context L1), P3, WHEN NOT TO ACTIVATE (same-context review is L0) |
| R-REV-003 | S:L670-685 | list | eng-review/references/review-checklists.md 1. How to use this file; eng-review/SKILL.md WORKFLOW; eng-review/references/review-checklists.md section 1 table and section 3; SKILL.md WORKFLOW R4 (all 14 spec categories present among the nineteen); eng-review/R4 lists all nineteen categories, which include the 14 spec categories; review-checklists.md s1 table and s3 |
| R-REV-004 | M:L645-660 | list | eng-review/references/review-checklists.md 1. How to use this file; eng-review/SKILL.md WORKFLOW; eng-review/references/review-checklists.md section 1 table (master names marked); SKILL.md WORKFLOW R4 (all 14 master items present); eng-review/R4 and review-checklists.md s1 (the 14 master categories all present) |
| R-REV-005 | M:L662-664 | principle | eng-review/SKILL.md CORE PRINCIPLES; eng-review/SKILL.md ANTI-PATTERNS; eng-review/SKILL.md CORE PRINCIPLES; ANTI-PATTERNS; eng-review/CORE PRINCIPLES find problems, do not summarize; ANTI-PATTERNS |
| R-REV-006 | M:L666 | constraint | eng-review/SKILL.md CORE PRINCIPLES; eng-review/SKILL.md WORKFLOW; eng-review/templates/review-report.md 1. The report; eng/references/risk-and-gates.md Severity, findings and blocking; eng-review/SKILL.md CORE PRINCIPLES; WORKFLOW R7; ... |
| R-REV-007 | S:L689-696 | list | eng-review/SKILL.md WORKFLOW; eng-review/templates/review-report.md 2. The finding record; eng/references/risk-and-gates.md Severity, findings and blocking; eng-review/SKILL.md WORKFLOW R5; templates/review-report.md section 2 (all six fields); ... |
| R-REV-008 | M:L668-674 | list | eng-review/SKILL.md WORKFLOW; eng-review/templates/review-report.md 2. The finding record; eng-review/templates/review-report.md section 2 (location, issue, evidence, impact, recommended action); SKILL.md WORKFLOW R5; eng-review/R5; review-report.md s2 |
| R-REV-009 | S:L698 | principle | eng-review/SKILL.md DECISION FRAMEWORK; eng-review/references/review-checklists.md 7. Defect or preference, worked; eng-review/SKILL.md DECISION FRAMEWORK Defect or preference; references/review-checklists.md section 7; eng-review/DECISION FRAMEWORK Defect or preference; review-checklists.md s7 |
| R-REV-010 | M:L676 | principle | eng-review/SKILL.md CORE PRINCIPLES; eng-review/SKILL.md ANTI-PATTERNS; eng-review/SKILL.md CORE PRINCIPLES; EVIDENCE REQUIREMENTS; ANTI-PATTERNS; eng-review/CORE PRINCIPLES do not manufacture criticism; ANTI-PATTERNS |
| R-REV-011 | S:L700-707 | list | eng-review/SKILL.md DECISION FRAMEWORK; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md DECISION FRAMEWORK Routing (all six routes); eng-review/DECISION FRAMEWORK Routing: six routes, documentation mismatch split Document and Sync |
| R-REV-012 | S:L709-715 | list | eng-review/SKILL.md ANTI-PATTERNS; eng-review/SKILL.md ANTI-PATTERNS (all five items present); eng-review/ANTI-PATTERNS: rubber-stamping, rewriting code to show activity, style preferences as defects, no scope or architecture read, changed lines only |
| R-REV-013 | S:L717-719 | dod | eng-review/SKILL.md DEFINITION OF DONE; eng/references/interaction-matrix.md 6. Routing findings upstream; eng-review/DEFINITION OF DONE opening sentence, spec wording kept |

## Document (9)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-DOC-001 | S:L723-727 | responsibility | eng-document/SKILL.md ROLE; SKILL.md PURPOSE; eng-document/SKILL.md ROLE; PURPOSE; eng-document/SKILL.md PURPOSE ('durable human-readable record of what was decided, changed, verified and learned'); ROLE |
| R-DOC-002 | S:L729-743 | list | eng-document/SKILL.md OUTPUTS; eng/references/state-model.md The artifacts: writer, readers, class, default file; eng-document/SKILL.md OUTPUTS (all 11 items: decision records, change summaries, release notes, PR descriptions, technical documentation, API documentation, operational notes, migration notes, known limitations, verification records, troubleshooting) ; eng-document/templates/doc-records.md sections 1-3, 5-12; ... |
| R-DOC-003 | M:L680-695 | list | eng-document/SKILL.md OUTPUTS; eng-document/SKILL.md OUTPUTS (PR description, change summary, changelog, implementation notes, decision record with link to ADR, migration notes, operational notes, release notes); eng-document/templates/doc-records.md sections 1-8. ADR is written by eng-architect per state-model, eng-document renders and links it (template 5); eng-document/SKILL.md OUTPUTS: PR description (3), change summary (1), changelog (2), implementation notes (4), decision record with the link to the ADR (5), migration notes (6), operational notes (7), release notes (8): all 8 items present |
| R-DOC-004 | S:L745-747 M:L684 | principle | eng-document/SKILL.md CORE PRINCIPLES; eng-document/SKILL.md CORE PRINCIPLES 1; ROLE; eng-document/SKILL.md CORE PRINCIPLES 1 (actual scope, footprint diff, verification evidence, approved decisions, never memory of intent); ROLE |
| R-DOC-005 | M:L682-684 | principle | eng-document/SKILL.md CORE PRINCIPLES; eng-document/SKILL.md CORE PRINCIPLES 1; WORKFLOW step 4 (footprint diff read this session); EVIDENCE REQUIREMENTS; eng-document/SKILL.md CORE PRINCIPLES 1, WORKFLOW step 4 (footprint diff read this session), EVIDENCE REQUIREMENTS |
| R-DOC-006 | S:L749-751 | principle | eng-document/SKILL.md CORE PRINCIPLES; eng-document/SKILL.md CORE PRINCIPLES 2; PURPOSE; HUMAN OVERRIDE CONDITIONS (rewrite an earlier entry: refuse); eng-document/SKILL.md CORE PRINCIPLES 2 and PURPOSE ('never rewrites history'); HUMAN OVERRIDE CONDITIONS row 'Rewrite an earlier entry so it reads better -> Refuse' |
| R-DOC-007 | M:L697-704 | list | eng-document/SKILL.md CORE PRINCIPLES; eng-document/SKILL.md CORE PRINCIPLES 5; eng-document/templates/doc-records.md section 1 (all six parts in order); eng-document/SKILL.md CORE PRINCIPLES 5 (all six parts named in order: what changed, why it changed, what did not change, known limitations, follow-up work, decisions made); templates/doc-records.md section 1; EXAMPLES summary entry has one line per part |
| R-DOC-008 | S:L753-759 | list | eng-document/SKILL.md ANTI-PATTERNS; eng-document/SKILL.md ANTI-PATTERNS (all five items present, first five bullets); eng-document/SKILL.md ANTI-PATTERNS first five bullets carry all five items (documentation generated before stabilizing and not reconciled, claiming what verification did not establish, omitting known limitations, converting assumptions into facts, documentation nobody can maintain) |
| R-DOC-009 | S:L761-763 | dod | eng-document/SKILL.md DEFINITION OF DONE; eng-document/SKILL.md DEFINITION OF DONE (first sentence verbatim); eng-document/SKILL.md DEFINITION OF DONE first sentence, verbatim |

## Debug (30)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-DBG-001 | S:L767-771 M:L708-710 | responsibility | eng-debug/SKILL.md ROLE; eng-debug/SKILL.md ROLE; PURPOSE |
| R-DBG-002 | S:L20 | responsibility | eng-debug/SKILL.md PURPOSE; eng-debug/SKILL.md ROLE (row 14 quote); CORE PRINCIPLES; eng-debug/SKILL.md ROLE quotes the section 14 row 'INVESTIGATE causes, not guesses' |
| R-DBG-003 | S:L72-74 | principle | eng-debug/SKILL.md PURPOSE; eng-debug/SKILL.md PURPOSE; CORE PRINCIPLES |
| R-DBG-004 | S:L72-74 S:L795-800 M:L738 | override | eng-debug/SKILL.md Root-cause class and route; eng-debug/SKILL.md DECISION FRAMEWORK Root-cause class and route; STOP CONDITIONS; eng-debug/SKILL.md Root-cause class and route (requirement to eng-scope, design to eng-architect, no code workaround); STOP CONDITIONS decision-level cause |
| R-DBG-005 | S:L773-785 | list | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW steps 2 to 13 (all 11 spec steps present); eng-debug/WORKFLOW steps 2, 4, 5, 6, 7, 8, 10, 11, 12, 13: all 11 spec steps present |
| R-DBG-006 | M:L712-726 | list | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW steps 2 to 13 (all 13 master steps present); eng-debug/WORKFLOW steps 2 to 13: reproduce, exact failure, isolate, evidence, one hypothesis, test, discard, next hypothesis, root cause, fix, verify original gone, regression, same defect elsewhere: all 13 present |
| R-DBG-007 | S:L775 M:L714 | workflow-step | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW step 2; DECISION FRAMEWORK Reproduction verdicts |
| R-DBG-008 | S:L776 M:L715-716 | workflow-step | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW steps 3 and 4 |
| R-DBG-009 | S:L778 M:L718 | constraint | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md CORE PRINCIPLES; WORKFLOW step 6 |
| R-DBG-010 | S:L781 M:L720-721 | workflow-step | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW step 8 |
| R-DBG-011 | S:L780 | constraint | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md CORE PRINCIPLES; WORKFLOW step 7 |
| R-DBG-012 | S:L782 M:L723 | workflow-step | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW step 10; DECISION FRAMEWORK The smallest correct fix |
| R-DBG-013 | S:L783 M:L725 | workflow-step | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW steps 10-12; DECISION FRAMEWORK Regression protection |
| R-DBG-014 | S:L784 M:L726 | workflow-step | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW step 13 |
| R-DBG-015 | S:L785 M:L724 | workflow-step | eng-debug/SKILL.md WORKFLOW; eng-debug/SKILL.md WORKFLOW step 11 |
| R-DBG-016 | M:L728 | antipattern | eng-debug/SKILL.md CORE PRINCIPLES; eng-debug/SKILL.md CORE PRINCIPLES; ANTI-PATTERNS |
| R-DBG-017 | M:L730 | antipattern | eng-debug/SKILL.md CORE PRINCIPLES; eng-debug/SKILL.md CORE PRINCIPLES; ANTI-PATTERNS |
| R-DBG-018 | S:L787-789 M:L732 | principle | eng-debug/SKILL.md Symptom or cause; eng-debug/SKILL.md CORE PRINCIPLES; DECISION FRAMEWORK Symptom or cause; ANTI-PATTERNS |
| R-DBG-019 | S:L789 M:L734-736 | example | eng-debug/SKILL.md CORE PRINCIPLES; eng-debug/SKILL.md CORE PRINCIPLES (null guard); DECISION FRAMEWORK Symptom or cause; templates/debug-record.md field 8; eng-debug/CORE PRINCIPLES 'Cause, not symptom' null guard bullet; DECISION FRAMEWORK Symptom or cause; template field 8 'why the value was what it was' |
| R-DBG-020 | S:L791-798 | list | eng-debug/SKILL.md Root-cause class and route; eng/references/interaction-matrix.md 6. Routing findings upstream (routing table); eng-debug/SKILL.md DECISION FRAMEWORK Root-cause class and route table (requirement, design, code, missing test); ... |
| R-DBG-021 | S:L800 | principle | eng-debug/SKILL.md PURPOSE; eng-debug/SKILL.md PURPOSE; CORE PRINCIPLES; references/investigation-patterns.md section 6 |
| R-DBG-022 | M:L738 | override | eng-debug/SKILL.md STOP CONDITIONS; eng-debug/SKILL.md DECISION FRAMEWORK route table; STOP CONDITIONS; INTERACTIONS; eng-debug/STOP CONDITIONS 'The cause is a decision'; Root-cause class and route; HUMAN OVERRIDE CONDITIONS |
| R-DBG-023 | S:L802-816 | list | eng-debug/templates/debug-record.md The eleven evidence fields; eng-debug/SKILL.md EVIDENCE REQUIREMENTS (eleven fields listed); templates/debug-record.md fields 1 to 11; eng-debug/EVIDENCE REQUIREMENTS lists all eleven fields; templates/debug-record.md fields 1 to 11 |
| R-DBG-024 | S:L818-825 | list | eng-debug/SKILL.md ANTI-PATTERNS; eng-debug/SKILL.md ANTI-PATTERNS (all six present); eng-debug/ANTI-PATTERNS carries all six: random edits, many variables, success because the error disappeared, masking symptoms, leftover experimental edits, skipping regression protection |
| R-DBG-025 | S:L827-829 | dod | eng-debug/SKILL.md DEFINITION OF DONE |
| R-DBG-026 | S:L875 | interaction | eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 5. D1 (bug); eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS (bug chain); ... |
| R-DBG-027 | S:L900 S:L1696-1699 | interaction | eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Debug; eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS table (Develop, Test, Architect, Scope) |
| R-DBG-028 | S:L1169-1171 | interaction | eng-debug/SKILL.md WHEN TO ACTIVATE |
| R-DBG-029 | S:L1355-1358 | interaction | eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Debug (Test row); eng-debug/SKILL.md INTERACTIONS table row eng-test Out (root cause, correction, regression scenario); also interaction-matrix.md From Debug; ... |
| R-DBG-030 | S:L1511-1515 | interaction | eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 5. D1 and D2; eng-debug/SKILL.md INTERACTIONS (bug and incident chains); workflows.md D1 and D2; ... |

## Orchestrator A (45)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-ORA-001 | S:L1000-1001 M:L1079-1080 | responsibility | eng/SKILL.md ROLE |
| R-ORA-002 | S:L1003-1009 M:L1082-1088 | list | eng/SKILL.md PURPOSE; eng/SKILL.md PURPOSE (all seven items: understand task, choose skills, order, parallel coordination, dependencies, conflicts, coherent final result) |
| R-ORA-003 | S:L1011 M:L1090 | constraint | eng/SKILL.md ROLE |
| R-ORA-004 | S:L1012 M:L1091 | principle | eng/SKILL.md ROLE |
| R-ORA-005 | S:L1015-1026 M:L1094-1105 | list | eng/SKILL.md ROLE; eng/references/interaction-matrix.md 4. Per-skill matrix; 5. Ownership (all twelve skills); eng/SKILL.md ROLE (eleven specialists named) and DECISION FRAMEWORK Skill selection by responsibility table |
| R-ORA-006 | S:L1028-1029 M:L1107-1108 | responsibility | eng/SKILL.md ROLE; eng/references/workflows.md 1. How to use the chains (rule 2); eng/references/orchestration-mechanics.md 1. Calling a skill |
| R-ORA-007 | S:L1031-1032 M:L1110-1111 | principle | eng/SKILL.md ROLE; eng/SKILL.md ROLE and CORE PRINCIPLES |
| R-ORA-008 | S:L1037-1053 M:L1116-1132 | question | eng/references/plan-format.md 2. The fifteen determinations; eng/references/orchestration-mechanics.md 4. Orient before choosing a workflow; eng/SKILL.md QUESTIONS TO ASK (Questions answered before any plan) pointing at eng/references/plan-format.md section 2 (all fifteen rows present) |
| R-ORA-009 | S:L1055-1056 M:L1134-1135 | principle | eng/SKILL.md PURPOSE; eng/references/workflows.md 4. Shrinking a chain to the smallest safe one; eng/SKILL.md PURPOSE and CORE PRINCIPLES |
| R-ORA-010 | S:L1059-1061 M:L1138-1140 | antipattern | eng/SKILL.md ROLE; eng/references/orchestration-mechanics.md 4. Orient before choosing a workflow; eng/SKILL.md ROLE and ANTI-PATTERNS |
| R-ORA-011 | S:L1063-1067 M:L1142-1146 | example | eng/SKILL.md Existence check; eng/references/orchestration-mechanics.md 4. Orient before choosing a workflow; eng/SKILL.md QUESTIONS TO ASK (Existence check) and EXAMPLES |
| R-ORA-012 | S:L1069-1079 M:L1148-1158 | question | eng/SKILL.md Existence check; eng/references/workflows.md 5. C (check context, existence check); also delegated: orchestration-mechanics.md; eng/references/orchestration-mechanics.md 4. Orient before choosing a workflow; ... |
| R-ORA-013 | S:L1081 M:L1160 | workflow-step | eng/SKILL.md CORE PRINCIPLES; eng/references/workflows.md 4. Shrinking a chain to the smallest safe one; eng/references/orchestration-mechanics.md 5. The execution plan; ... |
| R-ORA-014 | S:L1084-1087 M:L1163-1166 | workflow-step | eng/SKILL.md Project state awareness; eng/references/workflows.md 3. Classifying the request; eng/references/orchestration-mechanics.md 4. Orient before choosing a workflow; ... |
| R-ORA-015 | S:L1089-1102 M:L1168-1181 | list | eng/references/execution-graph.md 2. Project state to workflow, and the overlays; eng/references/workflows.md 3. Classifying the request (twelve-state table); eng/SKILL.md DECISION FRAMEWORK Project state awareness (all twelve states in the table, mapped to workflows) |
| R-ORA-016 | S:L1104 M:L1183 | constraint | eng/SKILL.md Project state awareness; eng/references/workflows.md 1. How to use the chains (rule 6); eng/references/orchestration-mechanics.md 4. Orient before choosing a workflow; ... |
| R-ORA-017 | S:L1106-1108 M:L1185-1187 | workflow-step | eng/SKILL.md Project state awareness; eng/references/workflows.md 1. How to use the chains (rule 6); 5. B; eng/references/orchestration-mechanics.md 4. Orient before choosing a workflow; ... |
| R-ORA-018 | S:L1113-1114 M:L1192-1193 | principle | eng/SKILL.md Skill selection by responsibility; eng/references/interaction-matrix.md 9. Choosing between skills that seem to fit; eng/references/orchestration-mechanics.md 6. The decision gate; ... |
| R-ORA-019 | S:L1116-1124 M:L1195-1203 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-scope row (all seven questions) |
| R-ORA-020 | S:L1126-1131 M:L1205-1210 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-architect row (all four) |
| R-ORA-021 | S:L1133-1138 M:L1212-1217 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-audit row (all four) |
| R-ORA-022 | S:L1140-1144 M:L1219-1223 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-develop row (all three) |
| R-ORA-023 | S:L1146-1151 M:L1225-1230 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-sync row (all four) |
| R-ORA-024 | S:L1153-1155 M:L1232-1234 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-verify row |
| R-ORA-025 | S:L1157-1159 M:L1236-1238 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-test row |
| R-ORA-026 | S:L1161-1163 M:L1240-1242 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-review row |
| R-ORA-027 | S:L1165-1167 M:L1244-1246 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-document row |
| R-ORA-028 | S:L1169-1171 M:L1248-1250 | list | eng/references/execution-graph.md 3. Skill selection by responsibility; eng/SKILL.md DECISION FRAMEWORK Skill selection table, eng-debug row |
| R-ORA-029 | S:L1174-1177 M:L1253-1256 | constraint | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/workflows.md 1. How to use the chains (rule 2); 2. Order rules; eng/references/orchestration-mechanics.md 1. Calling a skill; ... |
| R-ORA-030 | S:L1179-1188 M:L1258-1267 | example | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 2. Order rules (rule 1); eng/SKILL.md WORKFLOW Sequential; eng/references/workflows.md section 2 rule 1 and eng/references/plan-format.md section 5 (normal feature chain; Review placed before Verify by design, gap G-372/G-032) |
| R-ORA-031 | S:L1190-1191 M:L1269-1270 | constraint | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/interaction-matrix.md 2. When a handoff is valid and sufficient; eng/references/orchestration-mechanics.md 9. Valid returns, and coverage counted in code; ... |
| R-ORA-032 | S:L1193-1194 M:L1272-1273 | example | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/interaction-matrix.md 3. Edge table (Architect to Develop, Blocks column); 4. Per-skill matrix (Develop blocked by); eng/SKILL.md WORKFLOW Sequential |
| R-ORA-033 | S:L1196-1198 M:L1275-1277 | example | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/interaction-matrix.md 3. Edge table (Develop to Verify, Scope to Verify); 4. Per-skill matrix (Verify blocked by); eng/SKILL.md WORKFLOW Sequential |
| R-ORA-034 | S:L1201-1209 M:L1280-1288 | list | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/orchestration-mechanics.md 7. Parallel work; eng/SKILL.md WORKFLOW Parallel (all five conditions) |
| R-ORA-035 | S:L1211-1220 M:L1290-1299 | example | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/workflows.md 2. Order rules (rule 10); eng/references/orchestration-mechanics.md 7. Parallel work; ... |
| R-ORA-036 | S:L1222-1227 M:L1301-1306 | example | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/workflows.md 2. Order rules (rules 1, 3, 4); eng/references/orchestration-mechanics.md 7. Parallel work; ... |
| R-ORA-037 | S:L1229-1230 M:L1308-1309 | constraint | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/orchestration-mechanics.md 7. Parallel work; eng/SKILL.md WORKFLOW Parallel (decide explicitly every time, record in plan) |
| R-ORA-038 | S:L1235-1236 M:L1314-1315 | constraint | eng/SKILL.md Building the plan; eng/references/orchestration-mechanics.md 5. The execution plan; eng/SKILL.md WORKFLOW Building the plan (dependency graph, not a checklist) |
| R-ORA-039 | S:L1238-1250 M:L1317-1329 | list | eng/references/plan-format.md Node lines; eng/references/orchestration-mechanics.md 5. The execution plan; eng/references/plan-format.md section 1 Node lines (all eleven core fields), pointed to from eng/SKILL.md WORKFLOW Building the plan |
| R-ORA-040 | S:L1252-1274 M:L1331-1353 | example | eng/references/plan-format.md Graph shape and plan checks; eng/references/workflows.md 1. How to use the chains (rule 1: any graph shown is an illustration); 2. Order rules (rule 2); eng/references/plan-format.md section 1 Graph shape (illustration, TEST + REVIEW parallel); Scope-before-Architect is a deliberate change (eng/references/workflows.md section 2 rule 2, gap G-372), the SKILL says the graph is generated per task |
| R-ORA-041 | S:L1276 M:L1355 | constraint | eng/SKILL.md Building the plan; eng/references/workflows.md 1. How to use the chains (rule 1); eng/references/orchestration-mechanics.md 5. The execution plan; ... |
| R-ORA-042 | S:L1281-1282 M:L1360-1361 | antipattern | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/orchestration-mechanics.md 7. Parallel work; eng/SKILL.md WORKFLOW Parallel and ANTI-PATTERNS |
| R-ORA-043 | S:L1284-1293 M:L1363-1372 | list | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/orchestration-mechanics.md 7. Parallel work; eng/SKILL.md WORKFLOW Parallel (all eight checks listed) |
| R-ORA-044 | S:L1295 M:L1374 | constraint | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/workflows.md 1. How to use the chains (rule 2: if uncertain, run sequentially); eng/references/orchestration-mechanics.md 7. Parallel work; ... |
| R-ORA-045 | S:L1297 M:L1376 | principle | eng/references/execution-graph.md 5. Sequential and parallel execution; eng/references/orchestration-mechanics.md 7. Parallel work; eng/SKILL.md CORE PRINCIPLES |

## Orchestrator B (57)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-ORB-001 | S:L1302 M:L1073-1814 | constraint | eng/SKILL.md Sequential and parallel execution, and handoffs; eng/references/common-contract.md 6. The handoff packet; eng/references/interaction-matrix.md 1. Rules for every edge; ... |
| R-ORB-002 | S:L1304-1310 | list | eng/SKILL.md Sequential and parallel execution, and handoffs; eng/references/common-contract.md 6. The handoff packet; eng/references/orchestration-mechanics.md 9. Valid returns, and coverage counted in code; ... |
| R-ORB-003 | S:L1312-1313 | antipattern | eng/SKILL.md Sequential and parallel execution, and handoffs; eng/references/common-contract.md 6. The handoff packet; eng/references/interaction-matrix.md 1. Rules for every edge (rule 5); ... |
| R-ORB-004 | S:L1315-1324 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Scope (Architect row); eng/references/plan-format.md section 3 (Scope to Architect, all seven); eng/references/interaction-matrix.md section 3 |
| R-ORB-005 | S:L1326-1332 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Architect (Develop row); eng/references/plan-format.md section 3 (Architect to Develop, all six) |
| R-ORB-006 | S:L1334-1338 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Develop (Test row); eng/references/plan-format.md section 3 (Develop to Test, all four) |
| R-ORB-007 | S:L1340-1343 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Develop (Verify row); criteria come from the Scope to Verify row; eng/references/plan-format.md section 3 (Develop to Verify, all three) |
| R-ORB-008 | S:L1345-1348 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Develop (Review row); eng/references/plan-format.md section 3 (Develop to Review, all three) |
| R-ORB-009 | S:L1350-1353 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Verify (Document row); eng/references/plan-format.md section 3 (Verify to Document, all three) |
| R-ORB-010 | S:L1355-1358 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Debug (Test row); eng/references/plan-format.md section 3 (Debug to Test, all three) |
| R-ORB-011 | S:L1360-1365 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Audit (Scope row); eng/references/plan-format.md section 3 (Audit to Scope, all five) |
| R-ORB-012 | S:L1367-1370 | list | eng/references/plan-format.md 3. Core handoffs; eng/references/interaction-matrix.md 3. Edge table, From Document and from Sync (caller row); eng/references/plan-format.md section 3 (Sync to all, all three) and eng/SKILL.md WORKFLOW Handoffs |
| R-ORB-013 | S:L1373-1388 | question | eng/SKILL.md The decision gate; eng/references/orchestration-mechanics.md 6. The decision gate; eng/SKILL.md DECISION FRAMEWORK The decision gate (all nine questions) |
| R-ORB-014 | S:L1387-1388 | workflow-step | eng/SKILL.md The decision gate; eng/references/orchestration-mechanics.md 6. The decision gate; eng/SKILL.md DECISION FRAMEWORK The decision gate (closing sentence) |
| R-ORB-015 | S:L1391-1403 | list | eng/SKILL.md Decision escalation; eng/references/common-contract.md 7. Questions to the owner; eng/SKILL.md DECISION FRAMEWORK Decision escalation (all nine triggers) |
| R-ORB-016 | S:L1405-1406 | constraint | eng/SKILL.md Decision escalation; eng/references/common-contract.md 7. Questions to the owner; 9. Never silently; eng/SKILL.md CORE PRINCIPLES and DECISION FRAMEWORK Decision escalation |
| R-ORB-017 | S:L1409-1412 | principle | eng/SKILL.md Conflict management; eng/references/interaction-matrix.md 6. rule 6; 8. rule 6; also delegated: orchestration-mechanics.md; eng/references/orchestration-mechanics.md 7. Parallel work; ... |
| R-ORB-018 | S:L1414-1421 | list | eng/SKILL.md Conflict management; eng/references/orchestration-mechanics.md 7. Parallel work; eng/SKILL.md DECISION FRAMEWORK Conflict management and eng/references/plan-format.md section 10 (all six items) |
| R-ORB-019 | S:L1423-1432 | example | eng/SKILL.md Conflict management; eng/references/workflows.md 5. B (step 5); eng/references/orchestration-mechanics.md 7. Parallel work; ... |
| R-ORB-020 | S:L1435-1447 | list | eng/SKILL.md No silent overrides; eng/references/common-contract.md 9. Never silently; eng/SKILL.md CORE PRINCIPLES No silent overrides (all nine acts) with replacements in eng/references/plan-format.md section 9 |
| R-ORB-021 | S:L1449 | constraint | eng/SKILL.md No silent overrides; eng/references/common-contract.md 9. Never silently; eng/SKILL.md CORE PRINCIPLES No silent overrides (visible and traceable, D- record) |
| R-ORB-022 | S:L1454-1455 | responsibility | eng/SKILL.md Quality gates; eng/SKILL.md DECISION FRAMEWORK Quality gates |
| R-ORB-023 | S:L1459-1463 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 SCOPE row (all four criteria); pointed to from eng/SKILL.md Quality gates |
| R-ORB-024 | S:L1465-1468 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 ARCHITECTURE row (all three) |
| R-ORB-025 | S:L1470-1472 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 DEVELOPMENT row (both) |
| R-ORB-026 | S:L1474-1475 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 TEST row |
| R-ORB-027 | S:L1477-1479 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 VERIFICATION row (both) |
| R-ORB-028 | S:L1481-1482 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 REVIEW row |
| R-ORB-029 | S:L1484-1485 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 DOCUMENTATION row |
| R-ORB-030 | S:L1487-1488 | dod | eng/references/plan-format.md 4. Gate completion criteria; eng/references/risk-and-gates.md Gates: entry, exit and proof; eng/references/plan-format.md section 4 SYNC row |
| R-ORB-031 | S:L1490 | principle | eng/SKILL.md Quality gates; eng/references/workflows.md 4. Shrinking a chain to the smallest safe one; gate table is delegated: risk-and-gates.md; eng/references/risk-and-gates.md Gates by tier; ... |
| R-ORB-032 | S:L1493-1495 | principle | eng/SKILL.md Risk-based depth and multi-skill collaboration; eng/references/workflows.md 4. Shrinking a chain to the smallest safe one; eng/SKILL.md DECISION FRAMEWORK Risk-based depth and multi-skill collaboration |
| R-ORB-033 | S:L1497-1499 | workflow-step | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 6. Q. Prototype; eng/references/project-kinds.md 3. Shape and condition; ... |
| R-ORB-034 | S:L1501-1503 | workflow-step | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 2. Order rules (rule 1); eng/references/plan-format.md section 5 (Normal feature) |
| R-ORB-035 | S:L1505-1507 | workflow-step | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 5. B; 6. J; 2. Order rules (rule 6); eng/references/plan-format.md section 5 (Unfamiliar existing application) |
| R-ORB-036 | S:L1509-1511 | workflow-step | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 5. D1 (bug); eng/references/plan-format.md section 5 (Bug) |
| R-ORB-037 | S:L1513-1515 | workflow-step | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 5. D2 (production incident); eng/references/plan-format.md section 5 (Production incident) |
| R-ORB-038 | S:L1517-1520 | workflow-step | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 5. E. Scope change during development; eng/references/plan-format.md section 5 (Requirement change during implementation) |
| R-ORB-039 | S:L1522 | principle | eng/SKILL.md Risk-based depth and multi-skill collaboration; eng/references/workflows.md 1. How to use the chains (rule 1); eng/SKILL.md DECISION FRAMEWORK Risk-based depth ('examples, not rigid templates') and eng/references/plan-format.md section 5 |
| R-ORB-040 | S:L1525-1528 | responsibility | eng/SKILL.md Risk-based depth and multi-skill collaboration; eng/references/workflows.md 5. C (worked example); 8. compound requests; eng/SKILL.md DECISION FRAMEWORK Risk-based depth and multi-skill collaboration |
| R-ORB-041 | S:L1530-1545 | example | eng/references/plan-format.md 5. Workflow examples by depth; eng/references/workflows.md 5. C (subscription billing example); eng/references/plan-format.md section 5 multi-skill billing example (all nine steps) |
| R-ORB-042 | S:L1547-1548 | constraint | eng/SKILL.md Risk-based depth and multi-skill collaboration; eng/references/workflows.md 5. C (replan when an existing implementation is found); eng/SKILL.md DECISION FRAMEWORK Risk-based depth (change the plan, no duplicate) and ANTI-PATTERNS |
| R-ORB-043 | S:L1551-1563 | stop | eng/SKILL.md STOP CONDITIONS; eng/references/risk-and-gates.md Action classes; eng/SKILL.md STOP CONDITIONS (all eight triggers) |
| R-ORB-044 | S:L1565-1571 | output | eng/references/plan-format.md 6. The stop report; eng/references/orchestration-mechanics.md 11. When the owner is absent or speaks mid-run; eng/SKILL.md STOP CONDITIONS (five explanations mapped to the BLOCKED Result block) and eng/references/plan-format.md section 6 |
| R-ORB-045 | S:L1576 | responsibility | eng/SKILL.md Resumption; eng/references/orchestration-mechanics.md 12. The run record, interruption and resumption; eng/SKILL.md WORKFLOW Resumption, and the resume mode under WHEN TO ACTIVATE |
| R-ORB-046 | S:L1578-1588 | list | eng/SKILL.md Resumption; eng/references/orchestration-mechanics.md 12. The run record, interruption and resumption; eng/references/state-model.md Baseline, change detection and resumption; ... |
| R-ORB-047 | S:L1590 | constraint | eng/SKILL.md Resumption; eng/references/orchestration-mechanics.md 12. The run record, interruption and resumption; eng/SKILL.md WORKFLOW Resumption and ANTI-PATTERNS |
| R-ORB-048 | S:L1595-1606 | dod | eng/SKILL.md DEFINITION OF DONE; eng/references/risk-and-gates.md The done check; eng/SKILL.md DEFINITION OF DONE (ten parts, each with proof) |
| R-ORB-049 | S:L1608 | dod | eng/SKILL.md DEFINITION OF DONE; eng/SKILL.md DEFINITION OF DONE and ANTI-PATTERNS |
| R-ORB-050 | S:L1611-1650 | output | eng/references/plan-format.md 1. The execution plan; eng/references/orchestration-mechanics.md 5. The execution plan; eng/references/plan-format.md section 1 (all twelve core plan fields), pointed to from eng/SKILL.md OUTPUTS and WORKFLOW Building the plan |
| R-ORB-051 | S:L1652-1653 | principle | eng/SKILL.md Triage; eng/references/orchestration-mechanics.md 5. The execution plan; eng/SKILL.md DECISION FRAMEWORK Triage and OUTPUTS (plan held internally for simple work, reasoning still done) |
| R-ORB-052 | S:L1658-1667 | artifact | eng/references/interaction-matrix.md 4. Per-skill matrix |
| R-ORB-053 | S:L1669-1703 | interaction | eng/references/interaction-matrix.md 3. Edge table (all 23 relationships and the additions) |
| R-ORB-054 | S:L1705-1706 | principle | eng/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 1. Rules for every edge (rule 3); eng/SKILL.md INTERACTIONS WITH OTHER SKILLS (remains the central coordinator, chooses the path) |
| R-ORB-055 | S:L1709-1716 | principle | eng/SKILL.md PURPOSE |
| R-ORB-056 | S:L1718-1729 | list | eng/SKILL.md PURPOSE; eng/SKILL.md PURPOSE (all ten provisions listed) |
| R-ORB-057 | S:L1731-1735 | principle | eng/SKILL.md PURPOSE; eng/SKILL.md PURPOSE (virtual senior engineering organization) |

## UI/UX A (32)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-UXA-001 | S:L1741-1745 | responsibility | eng-uiux/SKILL.md ROLE |
| R-UXA-002 | S:L1747-1748 | principle | eng-uiux/SKILL.md ROLE |
| R-UXA-003 | S:L1748-1751 | constraint | eng-uiux/SKILL.md CORE PRINCIPLES; eng-uiux/SKILL.md CORE PRINCIPLES 1; references/ux-analysis.md 1 |
| R-UXA-004 | S:L1752-1753 | interaction | eng-uiux/SKILL.md PURPOSE; eng/references/interaction-matrix.md 3. Edge table (UI/UX rows in both directions) |
| R-UXA-005 | S:L1753-1756 | list | eng-uiux/SKILL.md PURPOSE |
| R-UXA-006 | S:L1759-1763 | principle | eng-uiux/SKILL.md CORE PRINCIPLES; eng-uiux/SKILL.md CORE PRINCIPLES 2 |
| R-UXA-007 | S:L1765-1776 | list | eng-uiux/SKILL.md CORE PRINCIPLES; eng-uiux/SKILL.md CORE PRINCIPLES 2 (all 10 items) |
| R-UXA-008 | S:L1778-1779 | principle | eng-uiux/SKILL.md CORE PRINCIPLES; eng-uiux/SKILL.md CORE PRINCIPLES 3 |
| R-UXA-009 | S:L1781-1783 | constraint | eng-uiux/SKILL.md CORE PRINCIPLES; eng-uiux/SKILL.md CORE PRINCIPLES 5; references/exploration-and-handoff.md 2 |
| R-UXA-010 | S:L1788-1791 | responsibility | eng-uiux/references/exploration-and-handoff.md 2. Real-world inspiration and the register; eng-uiux/references/exploration-and-handoff.md 2; SKILL.md CORE PRINCIPLES 6 |
| R-UXA-011 | S:L1792-1793 | principle | eng-uiux/references/exploration-and-handoff.md 2. Real-world inspiration and the register; eng-uiux/references/exploration-and-handoff.md 2 |
| R-UXA-012 | S:L1795-1810 | list | eng-uiux/references/exploration-and-handoff.md 2. Real-world inspiration and the register; eng-uiux/references/exploration-and-handoff.md 2 table (all 10) |
| R-UXA-013 | S:L1812-1813 | workflow-step | eng-uiux/references/exploration-and-handoff.md 2. Real-world inspiration and the register; eng-uiux/references/exploration-and-handoff.md 2 rules |
| R-UXA-014 | S:L1815-1817 | workflow-step | eng-uiux/references/exploration-and-handoff.md 2. Real-world inspiration and the register; eng-uiux/references/exploration-and-handoff.md 2 rules; templates/ux-charter.md 4 |
| R-UXA-015 | S:L1822-1840 | question | eng-uiux/references/ux-analysis.md 1. Product understanding before UI design; eng-uiux/references/ux-analysis.md 1 (all 18) |
| R-UXA-016 | S:L1843-1844 | antipattern | eng-uiux/references/ux-analysis.md 1. Product understanding before UI design; eng-uiux/references/ux-analysis.md 1 Unknown user behavior; SKILL.md CORE PRINCIPLES 7 |
| R-UXA-017 | S:L1844-1845 | stop | eng-uiux/references/ux-analysis.md 1. Product understanding before UI design; eng-uiux/references/ux-analysis.md 1 route table |
| R-UXA-018 | S:L1850-1881 | list | eng-uiux/references/ux-analysis.md 3. UX responsibilities; eng-uiux/references/ux-analysis.md 3 (all 30) |
| R-UXA-019 | S:L1886-1887 | responsibility | eng-uiux/references/ux-analysis.md 5. User behavior and psychology; eng-uiux/references/ux-analysis.md 5 |
| R-UXA-020 | S:L1889-1910 | list | eng-uiux/references/ux-analysis.md 5. User behavior and psychology; eng-uiux/references/ux-analysis.md 5 (all 20) |
| R-UXA-021 | S:L1912-1913 | principle | eng-uiux/references/ux-analysis.md 5. User behavior and psychology; eng-uiux/references/ux-analysis.md 5 |
| R-UXA-022 | S:L1913-1915 | antipattern | eng-uiux/references/ux-analysis.md 6. Dark patterns and consent interfaces; eng-uiux/references/ux-analysis.md 5, 6; SKILL.md CORE PRINCIPLES 9 |
| R-UXA-023 | S:L1917-1923 | list | eng-uiux/references/ux-analysis.md 7. The five labels, personas and user evidence; eng/references/epistemic-model.md 4. Mapping between vocabularies; eng-uiux/references/ux-analysis.md 7; SKILL.md CORE PRINCIPLES 8 |
| R-UXA-024 | S:L1925-1926 | constraint | eng-uiux/references/ux-analysis.md 7. The five labels, personas and user evidence; eng/references/epistemic-model.md 4. Mapping between vocabularies; eng-uiux/references/ux-analysis.md 7; SKILL.md EVIDENCE REQUIREMENTS |
| R-UXA-025 | S:L1931-1967 | list | eng-uiux/references/visual-system.md 1. What the skill must know; eng-uiux/references/visual-system.md 1 (all 35) |
| R-UXA-026 | S:L1969 | principle | eng-uiux/references/visual-system.md 2. Typography; eng-uiux/references/visual-system.md 2 |
| R-UXA-027 | S:L1971-1973 | principle | eng-uiux/references/visual-system.md 2. Typography; eng-uiux/references/visual-system.md 2 |
| R-UXA-028 | S:L1975 | antipattern | eng-uiux/references/visual-system.md 2. Typography; eng-uiux/references/visual-system.md 2 |
| R-UXA-029 | S:L1980 | principle | eng-uiux/references/visual-system.md 3. Color system; eng-uiux/references/visual-system.md 3 |
| R-UXA-030 | S:L1982-1997 | output | eng-uiux/references/visual-system.md 3. Color system; eng-uiux/references/visual-system.md 3 (all 14) |
| R-UXA-031 | S:L1999 | constraint | eng-uiux/references/visual-system.md 3. Color system; eng-uiux/references/visual-system.md 3 |
| R-UXA-032 | S:L2001-2002 | list | eng-uiux/references/visual-system.md 3. Color system; eng-uiux/references/visual-system.md 3 rules (all 5) |

## UI/UX B (42)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-UXB-001 | S:L2005-2008 | responsibility | eng-uiux/references/motion-and-interaction.md 1. Motion capabilities; eng-uiux/references/motion-and-interaction.md intro, 1 |
| R-UXB-002 | S:L2010-2035 | list | eng-uiux/references/motion-and-interaction.md 1. Motion capabilities; eng-uiux/references/motion-and-interaction.md 1 (all 24) |
| R-UXB-003 | S:L2037-2047 | list | eng-uiux/references/motion-and-interaction.md 2. What motion must communicate; eng-uiux/references/motion-and-interaction.md 2 (all 9) |
| R-UXB-004 | S:L2049-2050 | antipattern | eng-uiux/references/motion-and-interaction.md 3. Purpose, duration, easing, interruption and fallback; eng-uiux/references/motion-and-interaction.md 3 |
| R-UXB-005 | S:L2050-2051 | constraint | eng-uiux/references/motion-and-interaction.md 3. Purpose, duration, easing, interruption and fallback; eng-uiux/references/motion-and-interaction.md 3, 5 |
| R-UXB-006 | S:L2053-2064 | list | eng-uiux/references/motion-and-interaction.md 4. What to consider; eng-uiux/references/motion-and-interaction.md 4 (all 10) |
| R-UXB-007 | S:L2067-2070 | principle | eng-uiux/references/motion-and-interaction.md 7. Morphing and expressive interaction; eng-uiux/references/motion-and-interaction.md 7 |
| R-UXB-008 | S:L2072-2078 | example | eng-uiux/references/motion-and-interaction.md 7. Morphing and expressive interaction; eng-uiux/references/motion-and-interaction.md 7 (all 5) |
| R-UXB-009 | S:L2080-2083 | constraint | eng-uiux/references/motion-and-interaction.md 7. Morphing and expressive interaction; eng-uiux/references/motion-and-interaction.md 7 |
| R-UXB-010 | S:L2085-2087 | responsibility | eng-uiux/references/visual-system.md 5. Responsive and adaptive behavior; eng-uiux/references/visual-system.md 5; SKILL.md CORE PRINCIPLES 10 |
| R-UXB-011 | S:L2089-2102 | list | eng-uiux/references/visual-system.md 5. Responsive and adaptive behavior; eng-uiux/references/visual-system.md 5 table (all 12) |
| R-UXB-012 | S:L2104-2105 | principle | eng-uiux/references/visual-system.md 5. Responsive and adaptive behavior; eng-uiux/references/visual-system.md 5 |
| R-UXB-013 | S:L2110 | principle | eng-uiux/references/accessibility-and-i18n.md 1. Target and floors; eng-uiux/references/accessibility-and-i18n.md intro |
| R-UXB-014 | S:L2112-2129 | list | eng-uiux/references/accessibility-and-i18n.md 2. The sixteen accessibility items; eng-uiux/references/accessibility-and-i18n.md 2 (all 16) |
| R-UXB-015 | S:L2131-2132 | constraint | eng-uiux/references/accessibility-and-i18n.md 2. The sixteen accessibility items; eng-uiux/references/accessibility-and-i18n.md intro |
| R-UXB-016 | S:L2137 | principle | eng-uiux/references/ux-analysis.md 8. Content and UX writing; eng-uiux/references/ux-analysis.md 8 |
| R-UXB-017 | S:L2139-2151 | list | eng-uiux/references/ux-analysis.md 8. Content and UX writing; eng-uiux/references/ux-analysis.md 8 (all 11) |
| R-UXB-018 | S:L2153-2154 | constraint | eng-uiux/references/ux-analysis.md 8. Content and UX writing; eng-uiux/references/ux-analysis.md 8; SKILL.md CORE PRINCIPLES 7 |
| R-UXB-019 | S:L2158-2159 | workflow-step | eng-uiux/references/ux-audit-and-review.md 1. Existing-project UI/UX audit; eng-uiux/references/ux-audit-and-review.md 1 |
| R-UXB-020 | S:L2162-2178 | list | eng-uiux/references/ux-audit-and-review.md 1. Existing-project UI/UX audit; eng-uiux/references/ux-audit-and-review.md 1 (all 15) |
| R-UXB-021 | S:L2180-2187 | list | eng-uiux/references/ux-audit-and-review.md 1. Existing-project UI/UX audit; eng-uiux/references/ux-audit-and-review.md 1 table; templates/ux-audit-report.md; SKILL.md WORKFLOW Audit |
| R-UXB-022 | S:L2189 | antipattern | eng-uiux/references/ux-audit-and-review.md 1. Existing-project UI/UX audit; eng-uiux/references/ux-audit-and-review.md 1; SKILL.md ANTI-PATTERNS |
| R-UXB-023 | S:L2192-2193 | principle | eng-uiux/references/ux-analysis.md 2. Design from project nature; eng-uiux/references/ux-analysis.md 2 |
| R-UXB-024 | S:L2196-2201 | example | eng-uiux/references/ux-analysis.md 2. Design from project nature; eng-uiux/references/ux-analysis.md 2 (all 4) |
| R-UXB-025 | S:L2203-2204 | constraint | eng-uiux/references/ux-analysis.md 2. Design from project nature; eng-uiux/references/ux-analysis.md 2 |
| R-UXB-026 | S:L2209-2211 | workflow-step | eng-uiux/references/exploration-and-handoff.md 1. Design exploration; eng-uiux/references/exploration-and-handoff.md 1 |
| R-UXB-027 | S:L2213-2223 | list | eng-uiux/references/exploration-and-handoff.md 1. Design exploration; eng-uiux/references/exploration-and-handoff.md 1; templates/design-directions.md (all 9) |
| R-UXB-028 | S:L2225-2226 | principle | eng-uiux/references/exploration-and-handoff.md 1. Design exploration; eng-uiux/references/exploration-and-handoff.md 1 |
| R-UXB-029 | S:L2228-2229 | override | eng-uiux/references/exploration-and-handoff.md 1. Design exploration; eng-uiux/SKILL.md DECISION FRAMEWORK; references/exploration-and-handoff.md 1 |
| R-UXB-030 | S:L2234-2235 | responsibility | eng-uiux/references/exploration-and-handoff.md 6. The implementation contract; eng-uiux/references/exploration-and-handoff.md 6 |
| R-UXB-031 | S:L2237-2255 | list | eng-uiux/references/exploration-and-handoff.md 6. The implementation contract; eng/references/interaction-matrix.md 3. Edge table, From UI/UX (Develop row); eng-uiux/references/exploration-and-handoff.md 6 table (all 17); templates/handoff-contract.md |
| R-UXB-032 | S:L2257 | antipattern | eng-uiux/references/exploration-and-handoff.md 6. The implementation contract; eng-uiux/references/exploration-and-handoff.md 6; SKILL.md ANTI-PATTERNS |
| R-UXB-033 | S:L2262-2264 | responsibility | eng-uiux/references/exploration-and-handoff.md 4. Design tokens and component architecture; eng-uiux/references/exploration-and-handoff.md 4 |
| R-UXB-034 | S:L2265-2293 | list | eng-uiux/references/exploration-and-handoff.md 4. Design tokens and component architecture; eng-uiux/references/exploration-and-handoff.md 4 table (3 layers with members) |
| R-UXB-035 | S:L2295-2296 | antipattern | eng-uiux/references/exploration-and-handoff.md 4. Design tokens and component architecture; eng-uiux/references/exploration-and-handoff.md 4 |
| R-UXB-036 | S:L2300-2301 | principle | eng-uiux/references/exploration-and-handoff.md 5. Design system, Figma and the design-tool boundary; eng-uiux/references/exploration-and-handoff.md 5 |
| R-UXB-037 | S:L2303-2305 | constraint | eng-uiux/references/exploration-and-handoff.md 5. Design system, Figma and the design-tool boundary; eng-uiux/references/exploration-and-handoff.md 5 |
| R-UXB-038 | S:L2307-2309 | constraint | eng-uiux/references/exploration-and-handoff.md 5. Design system, Figma and the design-tool boundary; eng-uiux/references/exploration-and-handoff.md 5 |
| R-UXB-039 | S:L2311-2313 | constraint | eng-uiux/references/exploration-and-handoff.md 5. Design system, Figma and the design-tool boundary; eng-uiux/references/exploration-and-handoff.md 5 |
| R-UXB-040 | S:L2317-2319 | principle | eng-uiux/references/exploration-and-handoff.md 5. Design system, Figma and the design-tool boundary; eng-uiux/references/exploration-and-handoff.md 5 |
| R-UXB-041 | S:L2321-2329 | list | eng-uiux/references/exploration-and-handoff.md 5. Design system, Figma and the design-tool boundary; eng-uiux/references/exploration-and-handoff.md 5 (all 7) |
| R-UXB-042 | S:L2331-2333 | constraint | eng-uiux/references/exploration-and-handoff.md 5. Design system, Figma and the design-tool boundary; eng-uiux/references/exploration-and-handoff.md 5 |

## UI/UX C (23)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-UXC-001 | S:L2338 | principle | eng-uiux/references/ux-audit-and-review.md 3. Evidence and validation; eng-uiux/references/ux-audit-and-review.md 3 |
| R-UXC-002 | S:L2340-2351 | list | eng-uiux/references/ux-audit-and-review.md 3. Evidence and validation; eng-uiux/references/ux-audit-and-review.md 3 (all 10) |
| R-UXC-003 | S:L2353 | constraint | eng-uiux/references/ux-audit-and-review.md 3. Evidence and validation; eng-uiux/references/ux-audit-and-review.md 3; references/ux-analysis.md 7 |
| R-UXC-004 | S:L2355 | principle | eng-uiux/references/ux-audit-and-review.md 3. Evidence and validation; eng-uiux/references/ux-audit-and-review.md 3 |
| R-UXC-005 | S:L2357-2366 | list | eng-uiux/references/ux-audit-and-review.md 3. Evidence and validation; eng-uiux/references/ux-audit-and-review.md 3 (all 8) |
| R-UXC-006 | S:L2371-2372 | responsibility | eng-uiux/references/ux-audit-and-review.md 6. UI/UX review: the fifteen categories; eng-uiux/references/ux-audit-and-review.md 6 |
| R-UXC-007 | S:L2374-2390 | list | eng-uiux/references/ux-audit-and-review.md 6. UI/UX review: the fifteen categories; eng-uiux/references/ux-audit-and-review.md 6 table (all 15) |
| R-UXC-008 | S:L2392-2393 | output | eng-uiux/references/ux-audit-and-review.md 7. Findings, severity and routing; eng/references/risk-and-gates.md Severity, findings and blocking; eng-uiux/references/ux-audit-and-review.md 7 |
| R-UXC-009 | S:L2398-2412 | list | eng-uiux/SKILL.md WHEN TO ACTIVATE; eng/references/interaction-matrix.md 7. Where UI/UX sits (user-facing surface recognition); selection triggers delegated: eng/SKILL.md; eng-uiux/SKILL.md WHEN TO ACTIVATE (all 13) |
| R-UXC-010 | S:L2416-2425 | workflow-step | eng-uiux/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 7. UI/UX flows (U1); eng-uiux/SKILL.md INTERACTIONS flows table |
| R-UXC-011 | S:L2427-2437 | workflow-step | eng-uiux/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 7. UI/UX flows (U2); eng-uiux/SKILL.md INTERACTIONS flows table |
| R-UXC-012 | S:L2439-2443 | workflow-step | eng-uiux/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 7. UI/UX flows (U3); eng-uiux/SKILL.md INTERACTIONS flows table |
| R-UXC-013 | S:L2445-2449 | workflow-step | eng-uiux/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 7. UI/UX flows (U4); eng-uiux/SKILL.md INTERACTIONS flows table |
| R-UXC-014 | S:L2451-2453 | interaction | eng-uiux/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/workflows.md 2. Order rules (rule 7); interaction-matrix.md 4. Per-skill matrix (eng-uiux Parallel column); eng/references/orchestration-mechanics.md 7. Parallel work; ... |
| R-UXC-015 | S:L2458-2480 | list | eng-uiux/references/exploration-and-handoff.md 10. The output contract; eng-uiux/references/exploration-and-handoff.md 10 (all 21); SKILL.md OUTPUTS |
| R-UXC-016 | S:L2482 | constraint | eng-uiux/SKILL.md OUTPUTS; eng-uiux/SKILL.md OUTPUTS Proportion; references/exploration-and-handoff.md 10 |
| R-UXC-017 | S:L2487-2504 | dod | eng-uiux/SKILL.md DEFINITION OF DONE; eng-uiux/SKILL.md DEFINITION OF DONE table (all 13) |
| R-UXC-018 | S:L2509 | antipattern | eng-uiux/SKILL.md ANTI-PATTERNS; eng-uiux/SKILL.md ANTI-PATTERNS (all 18, desktop-first per owner-target caveat) |
| R-UXC-019 | S:L2534-2535 | responsibility | eng-uiux/SKILL.md PURPOSE |
| R-UXC-020 | S:L2537-2539 | principle | eng-uiux/SKILL.md ROLE |
| R-UXC-021 | S:L2541-2543 | principle | eng-uiux/SKILL.md PURPOSE |
| R-UXC-022 | S:L2545 | principle | eng-uiux/SKILL.md PURPOSE |
| R-UXC-023 | S:L2547-2548 | principle | eng-uiux/SKILL.md PURPOSE |

## DevSecOps and Platform (38)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-DSO-001 | X:L29 | responsibility | eng-devsecops/SKILL.md ROLE; eng-devsecops/SKILL.md ROLE, line 13 |
| R-DSO-002 | X:L31-47 | list | eng-devsecops/SKILL.md ROLE; eng-devsecops/SKILL.md ROLE line 15, all 15 items in the 'You own' list |
| R-DSO-003 | X:L49 | constraint | eng-devsecops/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (eng-devsecops row); eng/references/interaction-matrix.md 5. Ownership; ... |
| R-DSO-004 | X:L55-64 | list | eng-devsecops/SKILL.md PURPOSE; eng-devsecops/SKILL.md PURPOSE lines 32-41, all 8 items |
| R-DSO-005 | X:L66 | principle | eng-devsecops/SKILL.md PURPOSE; eng-devsecops/SKILL.md PURPOSE line 43 (worded 'as little dependence ... as the project can bear', a light qualification tied to lite mode) |
| R-DSO-006 | X:L72-87 | list | eng-devsecops/SKILL.md WHEN TO ACTIVATE; eng-devsecops/SKILL.md WHEN TO ACTIVATE lines 47-62, all 14 items |
| R-DSO-007 | X:L93-101 | list | eng-devsecops/SKILL.md WHEN NOT TO ACTIVATE; eng-devsecops/SKILL.md WHEN NOT TO ACTIVATE table lines 75-86, all 7 items with owners |
| R-DSO-008 | X:L103 | interaction | eng-devsecops/SKILL.md WHEN NOT TO ACTIVATE; eng/references/interaction-matrix.md 5. Ownership; eng-devsecops/SKILL.md WHEN NOT TO ACTIVATE table, Send-it-to column (Develop, Scope, Architect, Data, Debug, Test) |
| R-DSO-009 | X:L105 | interaction | eng-devsecops/SKILL.md WHEN NOT TO ACTIVATE; eng/references/interaction-matrix.md 3. Edge table, From Develop and From DevSecOps; eng-devsecops/SKILL.md line 73 'may still support them ... receives a routed item' |
| R-DSO-010 | X:L111-121 | list | eng-devsecops/SKILL.md REQUIRED INPUTS; eng-devsecops/SKILL.md REQUIRED INPUTS lines 92-102, all 11 items |
| R-DSO-011 | X:L127-137 | list | eng-devsecops/SKILL.md OPTIONAL INPUTS; eng-devsecops/SKILL.md OPTIONAL INPUTS line 106, all 11 items (Terraform/CloudFormation merged with IaC) |
| R-DSO-012 | X:L143-154 | output | eng-devsecops/SKILL.md OUTPUTS; eng/references/common-contract.md 14. Ownership and write scope (eng-devsecops row); eng-devsecops/SKILL.md OUTPUTS line 112, all 12 items |
| R-DSO-013 | X:L160-175 | artifact | eng-devsecops/SKILL.md DURABLE ARTIFACTS; eng/references/state-model.md The domain artifacts (eng-devsecops row); The artifacts table; eng-devsecops/SKILL.md DURABLE ARTIFACTS lines 118-124, all 14 items |
| R-DSO-014 | X:L181-183 | principle | eng-devsecops/SKILL.md CORE PRINCIPLES; eng-devsecops/SKILL.md CORE PRINCIPLES 1, line 143 |
| R-DSO-015 | X:L185 | constraint | eng-devsecops/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Environments and side effects (console bullet); eng/references/state-model.md The domain artifacts (change made outside the code bullet); ... |
| R-DSO-016 | X:L187 | constraint | eng-devsecops/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Waivers, overrides and acceptances (emergency row); eng/references/state-model.md The domain artifacts (change made outside the code bullet); ... |
| R-DSO-017 | X:L189-191 | principle | eng-devsecops/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Gates: entry, exit and proof (Conditional gates, DELIVERY); eng/references/state-model.md Secrets, personal data and conventions (domain artifacts bullet); ... |
| R-DSO-018 | X:L193 | constraint | eng-devsecops/SKILL.md CORE PRINCIPLES; eng-devsecops/SKILL.md CORE PRINCIPLES 2, line 144 |
| R-DSO-019 | X:L195-197 | principle | eng-devsecops/SKILL.md CORE PRINCIPLES; eng-devsecops/SKILL.md CORE PRINCIPLES 3, line 145 |
| R-DSO-020 | X:L199 | constraint | eng-devsecops/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Gates: entry, exit and proof (Conditional gates, DELIVERY); Waivers; eng-devsecops/SKILL.md CORE PRINCIPLES 3 (block unless overridden under approved emergency procedure) and WORKFLOW step 6 |
| R-DSO-021 | X:L201-203 | principle | eng-devsecops/SKILL.md CORE PRINCIPLES; eng-devsecops/SKILL.md CORE PRINCIPLES 4, line 146 |
| R-DSO-022 | X:L205-207 | principle | eng-devsecops/SKILL.md CORE PRINCIPLES; eng-devsecops/SKILL.md CORE PRINCIPLES 5, line 147 |
| R-DSO-023 | X:L209-211 | principle | eng-devsecops/SKILL.md CORE PRINCIPLES; eng-devsecops/SKILL.md CORE PRINCIPLES 6, line 148 |
| R-DSO-024 | X:L213-215 | principle | eng-devsecops/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Gates: entry, exit and proof (DELIVERY); Release readiness; eng-devsecops/SKILL.md CORE PRINCIPLES 7, line 149 |
| R-DSO-025 | X:L221-234 | question | eng-devsecops/SKILL.md QUESTIONS TO ASK; eng-devsecops/SKILL.md QUESTIONS TO ASK line 166, all 14 questions |
| R-DSO-026 | X:L240-249 | workflow-step | eng-devsecops/SKILL.md DECISION FRAMEWORK; eng-devsecops/SKILL.md DECISION FRAMEWORK lines 172-181, all 10 steps verbatim |
| R-DSO-027 | X:L255-267 | workflow-step | eng-devsecops/SKILL.md WORKFLOW; eng-devsecops/SKILL.md WORKFLOW lines 198-210, all 13 steps in order |
| R-DSO-028 | X:L273-284 | list | eng-devsecops/SKILL.md EVIDENCE REQUIREMENTS; eng/references/risk-and-gates.md Gates: entry, exit and proof (DELIVERY proof and snapshot); eng/references/state-model.md The candidate, and what goes stale (release can carry more than the code revision); ... |
| R-DSO-029 | X:L290-299 | stop | eng-devsecops/SKILL.md STOP CONDITIONS; eng/references/skill-evals.md 3. Scenarios (eng-devsecops/3); eng-devsecops/SKILL.md STOP CONDITIONS lines 251-260, all 8 items |
| R-DSO-030 | X:L305-312 | override | eng-devsecops/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/risk-and-gates.md Waivers, overrides and acceptances (emergency row); eng/references/skill-evals.md 3. Scenarios (eng-devsecops/3 override run); ... |
| R-DSO-031 | X:L314 | override | eng-devsecops/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/risk-and-gates.md Waivers, overrides and acceptances (emergency row); eng/references/state-model.md Open items (D- tags); The domain artifacts (change made outside the code bullet); ... |
| R-DSO-032 | X:L320-331 | failure | eng-devsecops/SKILL.md FAILURE HANDLING; eng/references/risk-and-gates.md Action classes (A3 failure bullet); eng-devsecops/SKILL.md FAILURE HANDLING lines 297-308, all 10 steps in order, plus binding rules; risk-and-gates.md s11 A3 failure rule exists (line 262) |
| R-DSO-033 | X:L337-347 | interaction | eng-devsecops/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From DevSecOps and inbound rows; eng-devsecops/SKILL.md INTERACTIONS tables lines 326-356: Architect, Scope, Develop, Data, Dependency, Telemetry (receive); Test, Verify, Audit, Debug, Sync (send); all 11 present |
| R-DSO-034 | X:L353-355 | example | eng-devsecops/SKILL.md EXAMPLES; eng-devsecops/SKILL.md EXAMPLES line 367 |
| R-DSO-035 | X:L357-370 | example | eng-devsecops/SKILL.md EXAMPLES; eng-devsecops/SKILL.md EXAMPLES line 371, all 10 actions |
| R-DSO-036 | X:L376-384 | antipattern | eng-devsecops/SKILL.md ANTI-PATTERNS; eng-devsecops/SKILL.md ANTI-PATTERNS lines 395-402, all 9 items (plus 6 extra) |
| R-DSO-037 | X:L390-399 | list | eng-devsecops/SKILL.md CHECKLIST; eng-devsecops/SKILL.md CHECKLIST lines 415-424, all 10 items each with a 'Proved by' |
| R-DSO-038 | X:L405 | dod | eng-devsecops/SKILL.md DEFINITION OF DONE; eng-devsecops/SKILL.md DEFINITION OF DONE line 428, sentence verbatim with all 6 clauses |

## Data and Database (52)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-DAT-001 | X:L413 | responsibility | eng-data/SKILL.md ROLE; eng-data/SKILL.md ROLE (lines 13-33), PURPOSE line 43 |
| R-DAT-002 | X:L415-428 | list | eng-data/SKILL.md ROLE; eng-data/SKILL.md ROLE 'You own' lines 17-19: all 12 items present |
| R-DAT-003 | X:L430 | constraint | eng-data/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (eng-data row; Data bullet); eng/references/interaction-matrix.md 5. Ownership; ... |
| R-DAT-004 | X:L436-444 | list | eng-data/SKILL.md PURPOSE; eng-data/SKILL.md PURPOSE line 43: all 7 harms named |
| R-DAT-005 | X:L450-466 | list | eng-data/SKILL.md WHEN TO ACTIVATE; eng-data/SKILL.md WHEN TO ACTIVATE line 49: all 15 items |
| R-DAT-006 | X:L472-478 | list | eng-data/SKILL.md WHEN NOT TO ACTIVATE; eng-data/SKILL.md WHEN NOT TO ACTIVATE table lines 56-64: all 5 items |
| R-DAT-007 | X:L480 | constraint | eng-data/SKILL.md WHEN NOT TO ACTIVATE; eng/references/interaction-matrix.md 5. Ownership; eng-data/SKILL.md WHEN NOT TO ACTIVATE table routes to eng-scope, eng-architect, eng-develop, eng-devsecops |
| R-DAT-008 | X:L486-494 | list | eng-data/SKILL.md REQUIRED INPUTS; eng-data/SKILL.md REQUIRED INPUTS lines 72-80: all 9 items |
| R-DAT-009 | X:L500-506 | list | eng-data/SKILL.md OPTIONAL INPUTS; eng-data/SKILL.md OPTIONAL INPUTS line 86: all 7 items |
| R-DAT-010 | X:L512-520 | output | eng-data/SKILL.md OUTPUTS; eng-data/SKILL.md OUTPUTS lines 90-93: all 9 items |
| R-DAT-011 | X:L526-533 | artifact | eng-data/SKILL.md DURABLE ARTIFACTS; eng/references/common-contract.md 14. Ownership and write scope (eng-data row); eng/references/state-model.md The domain artifacts (eng-data row); The artifacts table; ... |
| R-DAT-012 | X:L539-543 | principle | eng-data/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (DATA); eng-data/SKILL.md CORE PRINCIPLES item 1 line 116 |
| R-DAT-013 | X:L545-555 | list | eng-data/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (DATA); epistemic-model.md 10. Identifiers (MG- bullet); eng-data/SKILL.md CORE PRINCIPLES item 1 line 116: all 7 progression steps; references/database-checklists.md section 1 |
| R-DAT-014 | X:L557-559 | principle | eng-data/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Data classes; Action classes; eng/references/state-model.md Secrets, personal data and conventions (domain artifacts bullet); ... |
| R-DAT-015 | X:L561-563 | principle | eng-data/SKILL.md CORE PRINCIPLES; eng-data/SKILL.md CORE PRINCIPLES item 3 line 118 |
| R-DAT-016 | X:L565-575 | list | eng-data/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (DATA); eng-data/SKILL.md CORE PRINCIPLES item 4 line 119 (7 analyses); references/database-checklists.md section 2 |
| R-DAT-017 | X:L577-579 | principle | eng-data/SKILL.md CORE PRINCIPLES; eng-data/SKILL.md CORE PRINCIPLES item 5 line 120 |
| R-DAT-018 | X:L583-596 | question | eng-data/SKILL.md QUESTIONS TO ASK; eng-data/SKILL.md QUESTIONS TO ASK table lines 136-149: all 12 questions |
| R-DAT-019 | X:L600-612 | list | eng-data/SKILL.md DECISION FRAMEWORK; eng-data/SKILL.md DECISION FRAMEWORK 'The eleven steps' lines 161-171: all 11 |
| R-DAT-020 | X:L616-629 | list | eng-data/SKILL.md WORKFLOW; eng-data/SKILL.md WORKFLOW steps 1-12 lines 208-219 |
| R-DAT-021 | X:L633-644 | list | eng-data/SKILL.md EVIDENCE REQUIREMENTS; eng/references/risk-and-gates.md Conditional gates (DATA proof); eng-data/SKILL.md EVIDENCE REQUIREMENTS table lines 243-254: all 8 items plus backup and target |
| R-DAT-022 | X:L648-658 | stop | eng-data/SKILL.md STOP CONDITIONS; eng/references/skill-evals.md 3. Scenarios (eng-data/3); eng-data/SKILL.md STOP CONDITIONS lines 260-274: all 7 plus extras |
| R-DAT-023 | X:L662-670 | override | eng-data/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/risk-and-gates.md Waivers, overrides and acceptances (emergency row); eng/references/skill-evals.md 3. Scenarios (eng-data/3 override run); ... |
| R-DAT-024 | X:L674-687 | failure | eng-data/SKILL.md FAILURE HANDLING; eng/references/risk-and-gates.md Action classes (A3 failure bullet); eng-data/SKILL.md FAILURE HANDLING numbered steps 1-10 lines 301-310 |
| R-DAT-025 | X:L689 | failure | eng-data/SKILL.md FAILURE HANDLING; eng/references/risk-and-gates.md Release readiness (rollback path definition); eng/references/workflows.md 5. D2 step 3; ... |
| R-DAT-026 | X:L695 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you receive' row eng-architect line 331 |
| R-DAT-027 | X:L696 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you receive' row eng-develop line 332 |
| R-DAT-028 | X:L697 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you receive' row eng-audit line 329 |
| R-DAT-029 | X:L698 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you receive' row eng-devsecops line 333 |
| R-DAT-030 | X:L699 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you send' row eng-test line 345 |
| R-DAT-031 | X:L700 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you send' row eng-verify line 347 |
| R-DAT-032 | X:L701 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you send' row eng-debug line 348 |
| R-DAT-033 | X:L702 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you send' row eng-sync line 353; WORKFLOW step 12 line 219 |
| R-DAT-034 | X:L703 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Data and inbound rows; eng-data/SKILL.md INTERACTIONS 'What you send' row eng-dependency line 350 |
| R-DAT-035 | X:L709-711 | example | eng-data/SKILL.md EXAMPLES; eng/references/skill-evals.md 3. Scenarios (eng-data/1); eng-data/SKILL.md EXAMPLES line 370 |
| R-DAT-036 | X:L715-727 | example | eng-data/SKILL.md EXAMPLES; eng/references/workflows.md 6. Workflow M; eng/references/skill-evals.md 3. Scenarios (eng-data/1); ... |
| R-DAT-037 | X:L729 | example | eng-data/SKILL.md EXAMPLES; eng-data/SKILL.md EXAMPLES line 384 |
| R-DAT-038 | X:L733-742 | antipattern | eng-data/SKILL.md ANTI-PATTERNS; eng-data/SKILL.md ANTI-PATTERNS lines 413-420: all 8 items (plus 7 more) |
| R-DAT-039 | X:L746-756 | list | eng-data/SKILL.md CHECKLIST; eng-data/SKILL.md CHECKLIST lines 433-442: all 9 items covered across 10 numbered items, each with 'Proved by' |
| R-DAT-040 | X:L760-762 | dod | eng-data/SKILL.md DEFINITION OF DONE; eng-data/SKILL.md DEFINITION OF DONE line 446 |
| R-DAT-041 | X:L1772 | other | eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/SKILL.md ROLE line 39 now states group System with Architect and Audit under the orchestrator and cites interaction-matrix.md section 10 (verified: matrix section 10 row 'System / Architect, Audit, Data' line 472) |
| R-DAT-042 | X:L1808 | other | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/SKILL.md INTERACTIONS receive rows (Architect, Develop) and send rows (Develop, Test, DevSecOps, Verify); inputs in REQUIRED INPUTS; line 235 states read-only Data analysis and design run beside other work when independent of unfinished implementation and cites interaction-matrix.md section 4 (verified line 338) |
| R-DAT-043 | X:L1804 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/SKILL.md INTERACTIONS 'What you receive' row eng-architect line 331 (matrix line 120) |
| R-DAT-044 | X:L1807 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/SKILL.md INTERACTIONS 'What you receive' row eng-develop line 332 (matrix line 151) |
| R-DAT-045 | X:L1838-1846 | other | eng-data/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (pair table); eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; ... |
| R-DAT-046 | X:L103 | other | eng-data/SKILL.md ROLE; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/SKILL.md WHEN NOT TO ACTIVATE table line 60 and ROLE 'You do not own' line 27 |
| R-DAT-047 | X:L340 | interaction | eng-data/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/SKILL.md INTERACTIONS 'What you send' row eng-devsecops line 346 (apply procedure, backup and rollback needs, deploy order) |
| R-DAT-048 | X:L1894-1936 | workflow-step | eng-data/references/migration-operations.md 3. Where Data sits in the workflows; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/references/migration-operations.md section 3 S1 (Data follows Architect in the contract wave; second Data node validates the merged candidate before Test and Review close); SKILL.md line 235 points at it; parallelism of Data, Telemetry and Dependency validation is in workflows.md line 553 (section 13), which migration-operations.md section 3 cites. The skill text does not itself name Telemetry and Dependency: accepted as delegation, reference verified |
| R-DAT-049 | X:L1938-1974 | workflow-step | eng-data/references/migration-operations.md 3. Where Data sits in the workflows; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/references/migration-operations.md section 3 S2 (Data follows Scope, workflow M, before Develop); workflows.md line 488 verified |
| R-DAT-050 | X:L1976-2008 | workflow-step | eng-data/references/migration-operations.md 3. Where Data sits in the workflows; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; eng-data/references/migration-operations.md section 3 S3 (Data runs only when Debug names it and the incident needs it) |
| R-DAT-051 | X:L2057-2140 | other | eng-data/SKILL.md ROLE; eng/references/common-contract.md 4. How a skill is invoked; eng/references/interaction-matrix.md 10, 4 and 5; workflows.md 11 and 15; ... |
| R-DAT-052 | X:L2142-2144 | principle | eng-data/SKILL.md CORE PRINCIPLES; eng/references/common-contract.md 4. How a skill is invoked; eng/references/workflows.md 15. The three dimensions; ... |

## Dependency and Supply Chain (30)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-DEP-001 | X:L770 | responsibility | eng-dependency/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (eng-dependency row); eng-dependency/SKILL.md ROLE line 13 |
| R-DEP-002 | X:L772-784 | list | eng-dependency/SKILL.md ROLE; eng-dependency/ROLE line 15, all 11 items |
| R-DEP-003 | X:L790 | principle | eng-dependency/SKILL.md PURPOSE; eng-dependency/PURPOSE line 38 |
| R-DEP-004 | X:L792-794 | principle | eng-dependency/SKILL.md PURPOSE; eng-dependency/PURPOSE line 40 |
| R-DEP-005 | X:L800-813 | list | eng-dependency/SKILL.md WHEN TO ACTIVATE; eng-dependency/WHEN TO ACTIVATE line 44, all 12 items |
| R-DEP-006 | X:L819-824 | list | eng-dependency/SKILL.md WHEN NOT TO ACTIVATE; eng-dependency/WHEN NOT TO ACTIVATE line 50, all 4 items |
| R-DEP-007 | X:L826 | constraint | eng-dependency/SKILL.md WHEN NOT TO ACTIVATE; eng/references/interaction-matrix.md 5. Ownership; eng-dependency/WHEN NOT TO ACTIVATE line 50 (stay with Develop, Architect, DevSecOps) |
| R-DEP-008 | X:L832-838 | list | eng-dependency/SKILL.md REQUIRED INPUTS; eng-dependency/REQUIRED INPUTS items 1-7 (lines 67-73) |
| R-DEP-009 | X:L844-850 | list | eng-dependency/SKILL.md OPTIONAL INPUTS; eng-dependency/OPTIONAL INPUTS line 79, all 7 items |
| R-DEP-010 | X:L856-864 | output | eng-dependency/SKILL.md OUTPUTS; eng-dependency/OUTPUTS lines 83-90, all 9 items |
| R-DEP-011 | X:L870-880 | artifact | eng-dependency/SKILL.md DURABLE ARTIFACTS; eng/references/common-contract.md 14. Ownership and write scope (eng-dependency row); eng/references/state-model.md The domain artifacts (eng-dependency row); The artifacts table; ... |
| R-DEP-012 | X:L886-888 | principle | eng-dependency/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (DEPENDENCY); eng-dependency/CORE PRINCIPLES 1 |
| R-DEP-013 | X:L890-892 | principle | eng-dependency/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (DEPENDENCY); eng-dependency/CORE PRINCIPLES 2 |
| R-DEP-014 | X:L894-896 | principle | eng-dependency/SKILL.md CORE PRINCIPLES; eng-dependency/CORE PRINCIPLES 3 |
| R-DEP-015 | X:L898-900 | principle | eng-dependency/SKILL.md CORE PRINCIPLES; eng-dependency/CORE PRINCIPLES 4 |
| R-DEP-016 | X:L902-904 | principle | eng-dependency/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (DEPENDENCY); eng-dependency/CORE PRINCIPLES 5 |
| R-DEP-017 | X:L906-908 | principle | eng-dependency/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (Dependency approvals bullet); Waivers; eng-dependency/CORE PRINCIPLES 6 |
| R-DEP-018 | X:L914-924 | question | eng-dependency/SKILL.md QUESTIONS TO ASK; eng-dependency/QUESTIONS TO ASK lines 135-144, all 11 questions (license and compatibility merged in one line) |
| R-DEP-019 | X:L930-941 | workflow-step | eng-dependency/SKILL.md DECISION FRAMEWORK; eng-dependency/DECISION FRAMEWORK lines 161-172, all 12 steps in order |
| R-DEP-020 | X:L947-958 | workflow-step | eng-dependency/SKILL.md WORKFLOW; eng-dependency/WORKFLOW steps 1-12, lines 208-219 |
| R-DEP-021 | X:L964-971 | list | eng-dependency/SKILL.md EVIDENCE REQUIREMENTS; eng/references/risk-and-gates.md Conditional gates (DEPENDENCY proof; snapshot bullet); eng-dependency/EVIDENCE REQUIREMENTS lines 254-262, all 8 items |
| R-DEP-022 | X:L977-985 | stop | eng-dependency/SKILL.md STOP CONDITIONS; eng/references/skill-evals.md 3. Scenarios (eng-dependency/3); eng-dependency/STOP CONDITIONS 1-7, lines 268-274 |
| R-DEP-023 | X:L991-997 | override | eng-dependency/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/risk-and-gates.md Waivers, overrides and acceptances (dependency row); eng/references/skill-evals.md 3. Scenarios (eng-dependency/3 override run); ... |
| R-DEP-024 | X:L1003-1012 | failure | eng-dependency/SKILL.md FAILURE HANDLING; eng-dependency/FAILURE HANDLING steps 1-8, lines 320-327 |
| R-DEP-025 | X:L1018-1025 | interaction | eng-dependency/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Dependency and inbound rows; eng-dependency/INTERACTIONS tables lines 344-369: Audit, Architect, Develop, Test, DevSecOps, Review, Scope, Sync all present |
| R-DEP-026 | X:L1031-1033 | example | eng-dependency/SKILL.md EXAMPLES; eng/references/workflows.md 4. Routine dependency bump and 6. Workflow L; eng/references/skill-evals.md 3. Scenarios (eng-dependency/1) and 4 (near-miss table); ... |
| R-DEP-027 | X:L1037-1047 | example | eng-dependency/SKILL.md EXAMPLES; eng/references/workflows.md 6. Workflow L; eng/references/skill-evals.md 3. Scenarios (eng-dependency/1); ... |
| R-DEP-028 | X:L1053-1060 | antipattern | eng-dependency/SKILL.md ANTI-PATTERNS; eng/references/risk-and-gates.md Conditional gates (Dependency approvals bullet); eng/references/state-model.md Open items (dated obligations bullet); ... |
| R-DEP-029 | X:L1066-1073 | list | eng-dependency/SKILL.md CHECKLIST; eng-dependency/CHECKLIST 1-10 lines 434-443, all 8 questions covered |
| R-DEP-030 | X:L1079 | dod | eng-dependency/SKILL.md DEFINITION OF DONE; eng/references/state-model.md The domain artifacts (eng-dependency row); Size, trimming and archive; eng-dependency/DEFINITION OF DONE lines 447-449 |

## Telemetry and Observability (31)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-TEL-001 | X:L1085-1098 | responsibility | eng-telemetry/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (eng-telemetry row); eng-telemetry/SKILL.md ROLE line 13: all 10 items (logs, metrics, traces, events, health signals, SLIs, SLOs, dashboards, alerts, correlation identifiers) |
| R-TEL-002 | X:L1100 | responsibility | eng-telemetry/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (eng-telemetry row); eng-telemetry/SKILL.md ROLE line 13, 'You provide the evidence needed to understand what the system is actually doing in production' |
| R-TEL-003 | X:L1104-1115 | responsibility | eng-telemetry/SKILL.md PURPOSE; eng-telemetry/SKILL.md PURPOSE line 48: all 8 items |
| R-TEL-004 | X:L1117 | principle | eng-telemetry/SKILL.md PURPOSE; eng/references/risk-and-gates.md Conditional gates (OBSERVABILITY bullet); eng-telemetry/SKILL.md PURPOSE line 50, 'actionable observability rather than maximum telemetry volume' |
| R-TEL-005 | X:L1121-1134 | list | eng-telemetry/SKILL.md WHEN TO ACTIVATE; eng/references/risk-and-gates.md Conditional gates (OBSERVABILITY entry); epistemic-model.md 4. Mapping between vocabularies; eng-telemetry/SKILL.md WHEN TO ACTIVATE lines 54-59 (6 bullets carrying all 10 items) plus plan-driven triggers lines 63-66 |
| R-TEL-006 | X:L1138-1144 | list | eng-telemetry/SKILL.md WHEN NOT TO ACTIVATE; eng-telemetry/SKILL.md WHEN NOT TO ACTIVATE line 70 (3 items) and routing table lines 72-84 |
| R-TEL-007 | X:L1146 | constraint | eng-telemetry/SKILL.md WHEN NOT TO ACTIVATE; eng/references/common-contract.md 14. Ownership and write scope (Telemetry bullet); eng/references/interaction-matrix.md 5. Ownership; ... |
| R-TEL-008 | X:L1148 | interaction | eng-telemetry/SKILL.md WHEN NOT TO ACTIVATE; eng/references/interaction-matrix.md 5. Ownership pair 9; eng-telemetry/SKILL.md line 70, 'Telemetry may nevertheless support all three' |
| R-TEL-009 | X:L1152-1160 | list | eng-telemetry/SKILL.md REQUIRED INPUTS; eng-telemetry/SKILL.md REQUIRED INPUTS lines 92-98, items 1 to 7 in EXT order |
| R-TEL-010 | X:L1164-1173 | list | eng-telemetry/SKILL.md OPTIONAL INPUTS; eng-telemetry/SKILL.md OPTIONAL INPUTS lines 104-105: OpenTelemetry, Prometheus, Grafana, Datadog, Sentry, existing dashboards, alert definitions, logging standards |
| R-TEL-011 | X:L1177-1187 | output | eng-telemetry/SKILL.md OUTPUTS; eng/references/common-contract.md 14. Ownership and write scope (eng-telemetry row); eng-telemetry/SKILL.md OUTPUTS lines 112-114: all 9 items |
| R-TEL-012 | X:L1191-1200 | artifact | eng-telemetry/SKILL.md DURABLE ARTIFACTS; eng/references/common-contract.md 14. Ownership and write scope (eng-telemetry row); eng/references/state-model.md The domain artifacts (eng-telemetry row); The artifacts table; ... |
| R-TEL-013 | X:L1206-1208 | principle | eng-telemetry/SKILL.md CORE PRINCIPLES; eng-telemetry/SKILL.md CORE PRINCIPLES 1, line 126 |
| R-TEL-014 | X:L1210-1212 | principle | eng-telemetry/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (OBSERVABILITY); eng-telemetry/SKILL.md CORE PRINCIPLES 2, line 127 |
| R-TEL-015 | X:L1214-1216 | principle | eng-telemetry/SKILL.md CORE PRINCIPLES; eng-telemetry/SKILL.md CORE PRINCIPLES 3, line 128 |
| R-TEL-016 | X:L1218-1220 | principle | eng-telemetry/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Data classes; Conditional gates (OBSERVABILITY); eng/references/state-model.md Secrets, personal data and conventions (domain artifacts bullet); ... |
| R-TEL-017 | X:L1222-1228 | principle | eng-telemetry/SKILL.md CORE PRINCIPLES; eng-telemetry/SKILL.md CORE PRINCIPLES 5, line 130: metrics, logs, traces each with its purpose |
| R-TEL-018 | X:L1230-1234 | principle | eng-telemetry/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (OBSERVABILITY bullet); Critical; eng-telemetry/SKILL.md CORE PRINCIPLES 6, line 131; depth table in references/observability-checklists.md section 10 |
| R-TEL-019 | X:L1238-1249 | question | eng-telemetry/SKILL.md QUESTIONS TO ASK; eng-telemetry/SKILL.md QUESTIONS TO ASK lines 145-154: all 10 questions verbatim |
| R-TEL-020 | X:L1253-1265 | workflow-step | eng-telemetry/SKILL.md DECISION FRAMEWORK; eng-telemetry/SKILL.md DECISION FRAMEWORK lines 160-170: all 11 steps in order, plus rules table 174-184 |
| R-TEL-021 | X:L1269-1283 | workflow-step | eng-telemetry/SKILL.md WORKFLOW; eng-telemetry/SKILL.md WORKFLOW lines 190-202: all 13 steps in EXT order and titles |
| R-TEL-022 | X:L1287-1297 | output | eng-telemetry/SKILL.md EVIDENCE REQUIREMENTS; eng/references/risk-and-gates.md Conditional gates (OBSERVABILITY); eng-telemetry/SKILL.md EVIDENCE REQUIREMENTS line 228: all 9 items; methods in references/validation-methods.md |
| R-TEL-023 | X:L1301-1310 | stop | eng-telemetry/SKILL.md STOP CONDITIONS; eng/references/risk-and-gates.md Conditional gates (OBSERVABILITY); Numeric limits; eng/references/skill-evals.md 3. Scenarios (eng-telemetry/3); ... |
| R-TEL-024 | X:L1314-1321 | override | eng-telemetry/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/risk-and-gates.md Action classes (per-skill A3 table); eng/references/skill-evals.md 3. Scenarios (eng-telemetry/3 override run); ... |
| R-TEL-025 | X:L1325-1335 | failure | eng-telemetry/SKILL.md FAILURE HANDLING; eng-telemetry/SKILL.md FAILURE HANDLING lines 302-308: all 7 steps in order |
| R-TEL-026 | X:L1339-1349 | interaction | eng-telemetry/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/common-contract.md 14. Ownership and write scope (Telemetry bullet); eng/references/interaction-matrix.md 3. Edge table, From Telemetry and inbound rows; ... |
| R-TEL-027 | X:L1353-1370 | example | eng-telemetry/SKILL.md EXAMPLES; eng/references/workflows.md 5. Workflow C, observability paragraph; eng/references/skill-evals.md 3. Scenarios (eng-telemetry/1); ... |
| R-TEL-028 | X:L1374-1384 | antipattern | eng-telemetry/SKILL.md ANTI-PATTERNS; eng-telemetry/SKILL.md ANTI-PATTERNS lines 396-399: all 9 EXT items, plus extras |
| R-TEL-029 | X:L1388-1398 | list | eng-telemetry/SKILL.md CHECKLIST; eng-telemetry/SKILL.md CHECKLIST lines 414-423: items 1 to 9 map one to one to the 9 EXT questions, item 10 added, each with its proof |
| R-TEL-030 | X:L1402-1404 | dod | eng-telemetry/SKILL.md DEFINITION OF DONE; eng-telemetry/SKILL.md DEFINITION OF DONE line 427 |
| R-TEL-031 | X:L1402-1404 | dod | eng-telemetry/SKILL.md DEFINITION OF DONE; eng-telemetry/SKILL.md DEFINITION OF DONE line 427 (dashboards and actionable alerts exist where required; signals support Verify and Debug) |

## Feedback, Analytics and Feature Management (40)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-FBK-001 | X:L1412 | responsibility | eng-feedback/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (eng-feedback row); eng-feedback/SKILL.md ROLE para 2 (verbatim) |
| R-FBK-002 | X:L1414-1428 | list | eng-feedback/SKILL.md ROLE; eng-feedback/SKILL.md ROLE para 2 (chain of six, in order) |
| R-FBK-003 | X:L1430-1432 | constraint | eng-feedback/SKILL.md ROLE; eng/references/common-contract.md 14. Ownership and write scope (Feedback bullet; pair table); eng/references/interaction-matrix.md 5. Ownership pair 9; ... |
| R-FBK-004 | X:L1436-1448 | list | eng-feedback/SKILL.md PURPOSE; eng-feedback/SKILL.md PURPOSE (all 9 items) |
| R-FBK-005 | X:L1450 | principle | eng-feedback/SKILL.md PURPOSE; eng-feedback/SKILL.md PURPOSE para 2 |
| R-FBK-006 | X:L1454-1467 | list | eng-feedback/SKILL.md WHEN TO ACTIVATE; eng-feedback/SKILL.md WHEN TO ACTIVATE (all 10 items plus the ROLLOUT gate trigger) |
| R-FBK-007 | X:L1471-1479 | list | eng-feedback/SKILL.md WHEN NOT TO ACTIVATE; eng-feedback/SKILL.md WHEN NOT TO ACTIVATE para 1 (all 5) and routing table |
| R-FBK-008 | X:L1481 | constraint | eng-feedback/SKILL.md WHEN NOT TO ACTIVATE; eng/references/interaction-matrix.md 5. Ownership; eng-feedback/SKILL.md WHEN NOT TO ACTIVATE para 1 (Scope, Architect, Develop, DevSecOps) |
| R-FBK-009 | X:L1485-1494 | list | eng-feedback/SKILL.md REQUIRED INPUTS; eng-feedback/SKILL.md REQUIRED INPUTS items 1-8 (all 8; telemetry optional at T0/T1 per E-505) plus item 9 |
| R-FBK-010 | X:L1498-1506 | list | eng-feedback/SKILL.md OPTIONAL INPUTS; eng-feedback/SKILL.md OPTIONAL INPUTS (all 5) |
| R-FBK-011 | X:L1508-1518 | output | eng-feedback/SKILL.md OUTPUTS; eng/references/common-contract.md 14. Ownership and write scope (eng-feedback row); eng-feedback/SKILL.md OUTPUTS (all 9) |
| R-FBK-012 | X:L1522-1532 | artifact | eng-feedback/SKILL.md DURABLE ARTIFACTS; eng/references/common-contract.md 14. Ownership and write scope (eng-feedback row); eng/references/state-model.md The domain artifacts (eng-feedback row); The artifacts table; ... |
| R-FBK-013 | X:L1538-1546 | principle | eng-feedback/SKILL.md CORE PRINCIPLES; eng/references/epistemic-model.md 10. Identifiers (FL- bullet); eng-feedback/SKILL.md CORE PRINCIPLES 1 (all 5 attributes); FL- template fields |
| R-FBK-014 | X:L1548-1550 | principle | eng-feedback/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (ROLLOUT); eng-feedback/SKILL.md CORE PRINCIPLES 2; references/rollout-and-experiments.md s2, s10 |
| R-FBK-015 | X:L1552-1554 | principle | eng-feedback/SKILL.md CORE PRINCIPLES; eng-feedback/SKILL.md CORE PRINCIPLES 3; DECISION FRAMEWORK table |
| R-FBK-016 | X:L1556-1558 | principle | eng-feedback/SKILL.md CORE PRINCIPLES; eng/references/common-contract.md 9. Never silently; risk-and-gates.md Conditional gates (Rollout approval); eng/references/skill-evals.md 3. Scenarios (eng-feedback/5 canary); ... |
| R-FBK-017 | X:L1560-1564 | principle | eng-feedback/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Conditional gates (ROLLOUT); eng-feedback/SKILL.md CORE PRINCIPLES 5; workflow step 5 |
| R-FBK-018 | X:L1566-1568 | principle | eng-feedback/SKILL.md CORE PRINCIPLES; eng/references/risk-and-gates.md Data classes; eng-feedback/SKILL.md CORE PRINCIPLES 6; references s9 |
| R-FBK-019 | X:L1572-1585 | question | eng-feedback/SKILL.md QUESTIONS TO ASK; eng-feedback/SKILL.md QUESTIONS TO ASK table (all 12) |
| R-FBK-020 | X:L1589-1603 | workflow-step | eng-feedback/SKILL.md DECISION FRAMEWORK; eng-feedback/SKILL.md DECISION FRAMEWORK The fourteen steps (1-14 verbatim) |
| R-FBK-021 | X:L1608-1623 | workflow-step | eng-feedback/SKILL.md WORKFLOW; eng-feedback/SKILL.md WORKFLOW steps 1-14 (all 14) |
| R-FBK-022 | X:L1627-1636 | output | eng-feedback/SKILL.md EVIDENCE REQUIREMENTS; eng/references/risk-and-gates.md Conditional gates (ROLLOUT); eng-feedback/SKILL.md EVIDENCE REQUIREMENTS (all 8 items) |
| R-FBK-023 | X:L1640-1651 | stop | eng-feedback/SKILL.md STOP CONDITIONS; eng/references/risk-and-gates.md Conditional gates (ROLLOUT); Numeric limits; eng/references/skill-evals.md 3. Scenarios (eng-feedback/3); ... |
| R-FBK-024 | X:L1655-1663 | override | eng-feedback/SKILL.md HUMAN OVERRIDE CONDITIONS; eng/references/risk-and-gates.md Action classes (A3 row; Abort allowance bullet); eng/references/skill-evals.md 3. Scenarios (eng-feedback/3 override run); ... |
| R-FBK-025 | X:L1667-1677 | failure | eng-feedback/SKILL.md FAILURE HANDLING; eng-feedback/SKILL.md FAILURE HANDLING 1-7 (all 7, in order) |
| R-FBK-026 | X:L1683 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: Scope receive and send rows |
| R-FBK-027 | X:L1684 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: UI/UX receive and send rows |
| R-FBK-028 | X:L1685 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/common-contract.md 14. Ownership and write scope (Feedback bullet); eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; ... |
| R-FBK-029 | X:L1686 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: Test receive and send rows |
| R-FBK-030 | X:L1687 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: Telemetry receive and send rows |
| R-FBK-031 | X:L1688 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: DevSecOps receive and send rows |
| R-FBK-032 | X:L1689 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: Debug receive and send rows |
| R-FBK-033 | X:L1690 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: Verify receive and send rows |
| R-FBK-034 | X:L1691 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: Document send row |
| R-FBK-035 | X:L1692 | interaction | eng-feedback/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 3. Edge table, From Feedback and inbound rows; eng-feedback/SKILL.md INTERACTIONS: Sync send row |
| R-FBK-036 | X:L1696-1715 | example | eng-feedback/SKILL.md EXAMPLES; eng/references/workflows.md 6. Workflow S; eng/references/skill-evals.md 3. Scenarios (eng-feedback/1); ... |
| R-FBK-037 | X:L1719-1729 | antipattern | eng-feedback/SKILL.md ANTI-PATTERNS; eng/references/risk-and-gates.md Conditional gates (Rollout approval); Numeric limits; eng/references/state-model.md Feature states (flag retirement bullet); The domain artifacts (Ids bullet); ... |
| R-FBK-038 | X:L1733-1744 | list | eng-feedback/SKILL.md CHECKLIST; eng-feedback/SKILL.md CHECKLIST items 1-10 (all 10 questions folded, each with proof) |
| R-FBK-039 | X:L1748-1750 | dod | eng-feedback/SKILL.md DEFINITION OF DONE; eng/references/state-model.md Feature states (flag retirement bullet); eng-feedback/SKILL.md DEFINITION OF DONE para 1 |
| R-FBK-040 | X:L1750 | dod | eng-feedback/SKILL.md DEFINITION OF DONE; eng-feedback/SKILL.md DEFINITION OF DONE para 1 |

## Revised interaction model and workflows (56)

| ID | Source | Kind | Landed in |
| --- | --- | --- | --- |
| R-REVX-001 | X:L1756-1792 | list | eng-audit/SKILL.md ROLE; eng-develop/SKILL.md ROLE; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-verify/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-verify/SKILL.md ROLE; ... |
| R-REVX-002 | X:L1765-1777 | interaction | eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-scope/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/execution-graph.md 4. The execution graph: nodes, edges and conditional nodes; ... |
| R-REVX-003 | X:L1779-1785 | interaction | eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS What you send; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-test/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-004 | X:L1785-1791 | interaction | eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-sync/SKILL.md INTERACTIONS WITH OTHER SKILLS (eng-verify and eng-document rows); eng-sync/SKILL.md WHEN TO ACTIVATE; eng-verify/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-005 | X:L1794 | principle | eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-document/SKILL.md ROLE; eng-review/SKILL.md ROLE; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-006 | X:L1800 | list | eng-uiux/references/team-and-interactions.md 2. The matrix row for this skill; eng/references/execution-graph.md 4. The execution graph: nodes, edges and conditional nodes; eng/references/interaction-matrix.md 4. Per-skill matrix; ... |
| R-REVX-007 | X:L1802 | interaction | eng/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/interaction-matrix.md 4. Per-skill matrix and 3. Edge table; eng-audit/SKILL.md INTERACTIONS row 'Orchestrator, to you' (brief in, Result block out); matrix 'From the orchestrator' row; ... |
| R-REVX-008 | X:L1803 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS What you receive; ... |
| R-REVX-009 | X:L1804 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-010 | X:L1805 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md ROLE; eng-scope/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-011 | X:L1806 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS What you receive; ... |
| R-REVX-012 | X:L1807 | interaction | eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md ROLE; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-scope/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-013 | X:L1808 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-014 | X:L1809 | interaction | eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-015 | X:L1810 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS What you send; ... |
| R-REVX-016 | X:L1811 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-017 | X:L1812 | interaction | eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS What you send; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-018 | X:L1813 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md REQUIRED INPUTS; ... |
| R-REVX-019 | X:L1814 | interaction | eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-020 | X:L1815 | interaction | eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-021 | X:L1816 | interaction | eng-architect/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-debug/SKILL.md ROLE; eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS What you receive; ... |
| R-REVX-022 | X:L1817 | interaction | eng-develop/SKILL.md INTERACTIONS WITH OTHER SKILLS What you send; eng-document/SKILL.md ROLE; eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-document/SKILL.md WHEN TO ACTIVATE; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-023 | X:L1818 | interaction | eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-sync/SKILL.md ROLE; eng-sync/SKILL.md WHEN TO ACTIVATE; eng-sync/SKILL.md INTERACTIONS WITH OTHER SKILLS (eng caller row); ... |
| R-REVX-024 | X:L1824 | constraint | eng-architect/SKILL.md ROLE; eng-audit/SKILL.md ROLE; eng-audit/SKILL.md WHEN NOT TO ACTIVATE; eng-audit/SKILL.md ANTI-PATTERNS; eng-develop/references/delivery-contracts.md 1. Who writes which file class; eng-develop/SKILL.md ROLE; ... |
| R-REVX-025 | X:L1826-1888 | list | eng-architect/references/specialist-routing.md 1. Boundaries; eng-debug/references/telemetry-intake.md 1. The boundary; eng-scope/SKILL.md ROLE; ... |
| R-REVX-026 | X:L1828-1830 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/common-contract.md 14. Ownership and write scope (pair table); ... |
| R-REVX-027 | X:L1832-1834 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/common-contract.md 14. Ownership and write scope (pair table); ... |
| R-REVX-028 | X:L1840-1842 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/common-contract.md 14. Ownership and write scope (pair table); ... |
| R-REVX-029 | X:L1844-1846 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/common-contract.md 14. Ownership and write scope (pair table); ... |
| R-REVX-030 | X:L1852-1854 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/common-contract.md 14. Ownership and write scope (pair table); ... |
| R-REVX-031 | X:L1856-1858 | responsibility | eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/common-contract.md 14. Ownership and write scope (pair table); eng/references/interaction-matrix.md 5. Ownership, pair 9 table; ... |
| R-REVX-032 | X:L1864-1866 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng-debug/references/telemetry-intake.md 1. The boundary; eng-verify/SKILL.md ROLE; ... |
| R-REVX-033 | X:L1868-1870 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng-debug/SKILL.md ROLE; eng-verify/SKILL.md ROLE; ... |
| R-REVX-034 | X:L1872-1874 | principle | eng-architect/references/specialist-routing.md 1. Boundaries; eng-debug/SKILL.md CORE PRINCIPLES; eng-verify/SKILL.md ROLE; ... |
| R-REVX-035 | X:L1880-1882 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng-scope/SKILL.md ROLE; eng-uiux/references/flags-and-feedback.md 3. Evidence from Feedback; ... |
| R-REVX-036 | X:L1884-1886 | responsibility | eng-architect/references/specialist-routing.md 1. Boundaries; eng-scope/SKILL.md ROLE; eng-uiux/references/flags-and-feedback.md 3. Evidence from Feedback; ... |
| R-REVX-037 | X:L1888 | antipattern | eng-architect/references/specialist-routing.md 1. Boundaries; eng-document/SKILL.md CORE PRINCIPLES; eng-document/SKILL.md WHEN NOT TO ACTIVATE; eng-document/templates/doc-records.md 17. Rollout record; eng-review/references/review-checklists.md 10.6 Flag and rollout plan; ... |
| R-REVX-038 | X:L1892-2051 | list | eng-architect/SKILL.md WHEN TO ACTIVATE; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md Where the build sits; ... |
| R-REVX-039 | X:L1894-1932 | list | eng-architect/references/specialist-routing.md 5. Where you sit in overlays S1 to S4; eng-develop/SKILL.md Where the build sits; eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; ... |
| R-REVX-040 | X:L1934 | constraint | eng-architect/references/specialist-routing.md 5. Where you sit in overlays S1 to S4; eng-review/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-scope/references/delivery-and-feedback.md Where Scope sits in the overlays; ... |
| R-REVX-041 | X:L1938-1970 | list | eng-architect/references/specialist-routing.md 5. Where you sit in overlays S1 to S4; eng-audit/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-audit/SKILL.md WHEN TO ACTIVATE; eng-develop/SKILL.md Where the build sits; ... |
| R-REVX-042 | X:L1972 | constraint | eng/references/execution-graph.md 2. Project state to workflow, and the overlays; eng/references/workflows.md 11. Overlays, S2 order rule; eng/references/orchestration-mechanics.md 4. Orient (Legacy or unfamiliar work bullet); ... |
| R-REVX-043 | X:L1976-2006 | list | eng-architect/references/specialist-routing.md 5. Where you sit in overlays S1 to S4; eng-debug/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-develop/SKILL.md Where the build sits; ... |
| R-REVX-044 | X:L2008 | constraint | eng-architect/references/specialist-routing.md 5. Where you sit in overlays S1 to S4; eng-debug/SKILL.md Root-cause class and route; eng-scope/SKILL.md WORKFLOW; ... |
| R-REVX-045 | X:L2012-2051 | list | eng-architect/references/specialist-routing.md 5. Where you sit in overlays S1 to S4; eng-develop/SKILL.md Where the build sits; eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-document/SKILL.md WHEN TO ACTIVATE; ... |
| R-REVX-046 | X:L2053 | principle | eng-architect/references/specialist-routing.md 5. Where you sit in overlays S1 to S4; eng-document/SKILL.md CORE PRINCIPLES; eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng-document/templates/doc-records.md 17. Rollout record; eng-review/references/review-checklists.md 10.6 Flag and rollout plan; ... |
| R-REVX-047 | X:L2059-2068 | list | eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/workflows.md 15. The three dimensions; eng/SKILL.md ROLE line 20 now states the earlier lifecycle (WHAT, HOW, BUILD, TEST, VERIFY, RECORD) and points at references/execution-graph.md section 1 (line 33 lists the same six). Repaired and confirmed |
| R-REVX-048 | X:L2059-2070 | principle | eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/workflows.md 15. The three dimensions; eng-uiux/SKILL.md ROLE (dimension line points at workflows.md section 15); the lifecycle text is in workflows.md section 15 and matrix section 10, checked; ... |
| R-REVX-049 | X:L2072-2106 | list | eng-document/SKILL.md WHEN TO ACTIVATE; eng-document/SKILL.md INTERACTIONS WITH OTHER SKILLS; eng/references/execution-graph.md 1. The seventeen skills and the three dimensions; eng/references/workflows.md 15. The three dimensions; ... |
| R-REVX-050 | X:L2108 | principle | eng-architect/references/specialist-routing.md 6. The three dimensions; eng-audit/SKILL.md ROLE; eng-audit/references/audit-checklist.md 12. Delivery, data, signal and flag areas (12.5 Where each inspection category serves); eng-debug/SKILL.md ROLE; ... |
| R-REVX-051 | X:L2110-2116 | list | eng-architect/references/specialist-routing.md 6. The three dimensions; eng-audit/references/audit-checklist.md 12. Delivery, data, signal and flag areas (12.5 Where each inspection category serves); eng-scope/SKILL.md ROLE; ... |
| R-REVX-052 | X:L2118-2128 | list | eng-architect/references/specialist-routing.md 6. The three dimensions; eng-audit/references/audit-checklist.md 12. Delivery, data, signal and flag areas (12.5 Where each inspection category serves); eng-debug/SKILL.md ROLE; ... |
| R-REVX-053 | X:L2130-2138 | list | eng-architect/references/specialist-routing.md 6. The three dimensions; eng-audit/references/audit-checklist.md 12. Delivery, data, signal and flag areas (12.5 Where each inspection category serves); eng-document/SKILL.md ROLE; ... |
| R-REVX-054 | X:L2140 | responsibility | eng-audit/references/audit-checklist.md 12. Delivery, data, signal and flag areas (12.5 Where each inspection category serves); eng-document/SKILL.md ROLE; eng-document/SKILL.md DECISION FRAMEWORK; eng-verify/SKILL.md ROLE; ... |
| R-REVX-055 | X:L2142 | antipattern | eng-architect/references/specialist-routing.md 6. The three dimensions; eng-document/SKILL.md DECISION FRAMEWORK; eng-review/SKILL.md WHEN TO ACTIVATE; eng-review/SKILL.md REQUIRED INPUTS item 6; eng-review/SKILL.md STOP CONDITIONS (May proceed when); ... |
| R-REVX-056 | X:L2144 | principle | eng-architect/references/specialist-routing.md 6. The three dimensions; eng-document/SKILL.md DECISION FRAMEWORK; eng-review/SKILL.md DECISION FRAMEWORK Depth by tier; ... |

