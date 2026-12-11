schema: 1
version: 1
status: draft

# Data record for one store

This is Data's implementation-level record of one store. It holds the data-protection specification and the query-performance record that MIGRATION_PLAN points to. It is not DATA_MODEL. DATA_MODEL is Architect's, and a change to it routes back to eng-architect. Never copy the model here: cite it as `path@anchor`.

Every line is filled or written as UNKNOWN. Every claim carries a status. Never write a secret, a connection string, raw personal data or a production literal here. Samples are synthetic or redacted.

## Store

```
store:               name, engine and version
schema files:        path@anchor
anchor:              migration head id, date, OBSERVED, command
model reference:     DATA_MODEL path@anchor, and its D- ids
```

## Field table

One row per table and column that is new, changed or sensitive. The class comes from the owner, with a source. A guess is INFERRED and is asked about.

```
table.column | type | data class (none, personal, sensitive, secret) | source of the class (D- id or document) | masking rule for test data | retention rule and source | readers and writers
```

## Constraints

```
table | constraint and stable name | why (from DATA_MODEL or the AC- id) | existing violations counted before adding | proof it rejects a bad row
```

## Access paths and indexes

```
query pattern | source (Develop's storage needs, code search, redacted log) | frequency | filter and sort fields | index | write cost noted | plan evidence (path) | usage evidence
```

An index with no query in this table is not added. A foreign key with no index says why.

## Query-performance record

One entry per query that was measured.

```
id | query pattern | environment class and engine version | data volume (rows, source) | plan before and after (path) | timing before and after (percentile, runs) | date | recommendation routed to Develop (RF- id) or none
```

Plans and timings on a tiny table are not entered here. EXPLAIN ANALYZE entries come from a disposable database only.

## Retention and purge

```
data set | retention value | the owner's source (D- id) | mechanism (job or manual) | purge script and its MG- id | archive location and retention date | approval per occasion (A3)
```

A retention job lands disabled until a standing allowance names its action, scope, limits, expiry and off switch.

## Test data and masking

```
strategy:            synthetic at volume (seed, generator path) | masked production-derived set (D- id)
seed scripts:        path, and the target guard (the host list and the test that shows the refusal)
masking scripts:     path, and the same guard
masking proof:       classification list | every sensitive column masked: yes or no | scan of the copy for classified patterns: patterns, sample size, result | deletion date
fixtures:            owned by eng-test, built from these scripts
```

## Growth

```
expected growth:     rate and source, or UNKNOWN
consequence:         index, lock and volume assumptions that depend on it, and any question routed to Architect
```
