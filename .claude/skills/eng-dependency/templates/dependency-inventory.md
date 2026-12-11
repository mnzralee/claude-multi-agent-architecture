# DEPENDENCY_INVENTORY template

Load this file when you create or update the inventory (T2 and above, or when the project already keeps a dependency policy file). Bind it by the discovery order in [state-model.md](../../eng/references/state-model.md): the project's own dependency policy first, else `dependencies.md`. In a monorepo keep one inventory per lockfile root. At T0 and T1 the inventory is a pointer to the manifest and the lockfile, with exceptions kept as D- records, and no file is created.

The inventory holds decisions and classifications. It points to the code as `path@anchor` and never copies the manifest or the lockfile. Transitive packages stay in the lockfile, counted here by number and by hash. The DP- ids and their statuses are defined in [epistemic-model.md](../../eng/references/epistemic-model.md), section 10. The inventory carries no approval of its own: each accepted component or exception cites its D- record.

## File header

```
DEPENDENCY_INVENTORY
schema: 1 | version: N | status: proposed anchor a1b2c3d 2026-09-21
lockfile root: path/to/lockfile@digest | manifest: path/to/manifest
transitive packages: count, tree hash
```

Use `status: draft`, `proposed` or `superseded`, as the interaction matrix (section 2) says. Do not write `approved`: approval belongs to the D- records.

## Policy

Each line names its source. A value with no source is UNKNOWN and gets a U- item.

| Item | Value | Source |
| --- | --- | --- |
| License policy: allowed SPDX ids | The owner's list, or UNKNOWN | The owner, the file and the date |
| License policy: ids that need a D- each time | The owner's list, or UNKNOWN | Same |
| Registries and sources allowed | Names only. No token, no credential | Configuration file path |
| Pin rule | Exact version plus integrity hash for packages, and the forms in the checklist file, section 7 | This skill |
| Update cadence | For example: patch and minor monthly, security on advisory | The owner, or ASSUMED |
| Cooldown before adopting a new release | 7 days by default | SKILL.md, or a D- that changed it |
| Scanner in use | Tool, version, advisory database date, local or hosted | Observed this run |
| Approval needed (D-) | New runtime dependency, any exception, a breaking major upgrade, a base image change | risk-and-gates.md, Conditional gates |

## DP- entries

One entry per direct dependency that a run adds or changes. Do not backfill the existing ones. A record starts with its id and then its provenance line, as epistemic-model.md, section 6, says.

```
DP-014 | npm:http-client | status: accepted | D-041
  pinned: 2.4.3, integrity hash in the lockfile | scope: production
  purpose: F-012, AC-031 | need: searched 214 files and 38 packages, none does it; no native capability
  license: MIT (SPDX) | policy: allowed by the owner's list, D-007 | class: permissive
  provenance: T2 level reached: name and publisher confirmed, 14 releases read, install scripts none
  maintenance: last release 2026-08-02, 3 months idle, not archived (OBSERVED 2026-09-21)
  advisories: ID-2026-0042 fixed in 2.4.3 | ID-2026-0055 accepted by D-042 until 2026-12-20 | none open
  scan: tool 3.1, database 2026-09-20, scope 212 of 212 packages
  review-by: 2026-12-20 (exception only) | refs: F-012, D-041, D-042
```

Fields, in order:

| Field | Holds |
| --- | --- |
| Id and key | The DP- id, then `ecosystem:name` as the external key |
| Status | proposed, accepted, excepted, retiring, removed |
| Decision | The D- id of the acceptance or the exception |
| Pinned | The resolved version, or the digest, or the commit, in the pinned form for its kind |
| Scope | production, development, or base image. Also pipeline action, IaC module, chart, build tool, client SDK, remote script, model or dataset |
| Purpose | The F-, AC- or D- id the component serves, and the need-test result |
| License | The SPDX id, and how it stands against the owner's policy (allowed, needs a D-, UNKNOWN) |
| Provenance | The level reached (name and publisher, plus history and scripts, plus signature) |
| Maintenance | The note and the date it was read |
| Advisories | Each one: fixed, accepted by a D-, or open |
| Scan | Tool, version, database date, and the scope with its denominator |
| Review-by | The revisit date of an exception. The default period is in risk-and-gates.md |

## Update records

One line each, newest first. A record of an update that stayed within policy needs no D-.

```
2026-09-21 | DP-014 | 2.4.1 to 2.4.3 | security ID-2026-0042 | tests exit 0 | tree diff: 0 added, 1 changed | lockfile@digest
```

## Exceptions

Each exception is a D- record tagged `exception`. This section lists them so a reader sees what is open. An exception past its review-by date is a finding.

```
D-042 | DP-014 | advisory ID-2026-0055 | exposure: development tooling only | expires 2026-12-20 | revisit trigger: a fixed release, or the tool leaves CI
```

## Retired

A record never leaves the inventory. An ended one collapses to one tombstone line here, and it still counts for id allocation.

```
DP-009 | removed 2026-09-15 | D-036 | npm:old-date-lib, replaced by native date handling
```
