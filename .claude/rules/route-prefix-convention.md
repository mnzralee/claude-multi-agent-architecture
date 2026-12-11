---
paths:
  # [CUSTOMIZE: where your services mount their HTTP routes, for example "apps/*/src/app.ts"]
  - "**/src/**/routes/**"
  - "**/src/app.ts"
---

# Route Prefix Convention

## Scope

For a project with **several backend services behind one API host or one ingress**. Every service mounts its HTTP routes under a single, predictable service-scoped prefix, so the shared API surface is collision-free and reviewable by reading one file per service.

A single-service API follows `.claude/skills/api-design/SKILL.md` as written. That skill's Service Conventions table shows unscoped examples (`/api/v1/users`, `/api/v1/admin/*`); in a multi-service backend those become `/api/v1/<service-scope>/...` under this rule, and the admin namespace belongs to one service (Reserved namespaces, below). Resource naming, methods, pagination and response shapes stay as `api-design` defines them.

**Why.** A measured case: an audit of one multi-service backend found two live path collisions on the running cluster (one notifications path mounted by two services; an admin namespace owned by one service and squatted by three others) and seven services mounting routes under a bare `/api/v1` with no service scope. Both patterns block public-API stability and force per-service ingress rules that would otherwise be one line each.

---

## The convention

### Required pattern

```
/api/v1/<service-scope>/<resource>[/<subresource>]
```

`<service-scope>` is the canonical identifier of the service that owns the route. The scope MUST be the third path segment, right after `/api/v1`.

### Service-scope registry

`[CUSTOMIZE: one row per service; keep this table in this file]`

| Service | Scope |
|---|---|
| svc-orders | `orders` |

New services adopt the convention from their first mount. Adding a service to the registry means updating this table in the same pull request that introduces the service.

**A registry row is a promise to callers, not a label for whoever currently owns the code.** A measured case: a sub-plane that lived inside a messaging service, mounted under its own scope, was extracted into a service of its own so that a plaintext store and a mail credential would stop sharing a process with an end-to-end encrypted relay. The scope stayed byte-identical through the split ON PURPOSE: the extraction changed which pod answers, never the path, so every in-cluster caller repointed one base URL and edited nothing else. Renaming the scope to match the new service would have turned a mechanical manifest change into a silent 404 for every existing caller.

Two things a moved scope must NOT bring with it:

- **No alias under the old owner's scope.** In the same case, an alias of the extracted routes under the messaging scope had existed once. The ingress published the messaging prefix as a `pathType: Prefix` rule on several public hosts, so the alias put bulk campaign sends on the public internet behind a shared secret. It was removed. Before mounting anything under an existing scope, check which hosts that prefix is published on.
- **No ingress rule by default.** A service whose routes are all service-to-service (secret-gated, in-cluster only) carries no ingress rule at all.

### Examples

```typescript
// CORRECT: service-scoped
app.use('/api/v1/orders/carts', cartRoutes);
app.use('/api/v1/orders/returns', returnRoutes);
app.use('/api/v1/billing/invoices', invoiceRoutes);
app.use('/api/v1/messaging/notifications', notificationRoutes);

// WRONG: bare /api/v1, no service scope
app.use('/api/v1', invoiceRoutes);                     // collision risk
app.use('/api/v1/carts', cartRoutes);                  // which service owns carts?
app.use('/api/v1/notifications', notificationRoutes);  // two services, one path (a real collision)
```

---

## Reserved namespaces

### `/api/v1/admin/*`: reserved for one admin service

`[CUSTOMIZE: the service that owns the admin namespace, for example svc-admin]` owns `/api/v1/admin/*`. NO other service mounts inside it. Another service's admin-facing endpoints live under its own scope:

```typescript
// CORRECT: the organization service's admin endpoints
app.use('/api/v1/organization/admin/organizations', orgAdminRoutes);

// WRONG: squats inside the admin service's reserved namespace
app.use('/api/v1/admin/organizations', orgAdminRoutes);
```

### `/api/v1/<service>/public/*`: a public surface inside a private service

A service with both internal and public-facing endpoints separates them by a role segment after its scope:

```typescript
app.use('/api/v1/catalog/admin/products', catalogAdminRoutes);
app.use('/api/v1/catalog/public/products', publicCatalogRoutes);
```

---

## Health and discovery endpoints (non-scoped exceptions)

These paths are NOT under `/api/v1/<service>/*`, on purpose:

| Path | Reason |
|---|---|
| `/health` | Kubernetes liveness and readiness probe convention. Every service mounts it at root. |
| `/livez`, `/readyz` | Standard probe aliases. Optional. |
| `/.well-known/jwks.json` | RFC 8615 standard location. The auth service only. |
| `/.well-known/<other>` | RFC 8615 documents (OpenID Connect discovery, DID documents and similar). Use sparingly. |
| `/metrics` | Prometheus convention. Internal only; never exposed through a public ingress. |

Any other path outside `/api/v1` needs an explicit justification in the pull request and either an addition to this list or an ADR (`.claude/rules/anti-entropy.md` rule 3).

---

## Permanent exceptions (frozen, do not extend)

`[CUSTOMIZE: paths that exist today and must not be normalized, one row each]`. Two kinds that recur:

| Kind | Example | Rule |
|---|---|---|
| A legacy prefix kept for a backward-compatible external caller | `/api/<old-product-name>/<resource>` | Frozen. Never add a new route under it. |
| A test-fixture surface | `/test-fixtures` | Non-production environments only. MUST NEVER be exposed on any public ingress. Hard rule. |

---

## Common violations

### Bare `/api/v1` mount

```typescript
// WRONG: claims the whole /api/v1 namespace for one service
app.use('/api/v1', allMyRoutes);

// WRONG: same problem, a sub-router does not fix it
const v1 = Router();
v1.get('/carts', handler);
app.use('/api/v1', v1);

// CORRECT: the service scope is mandatory
app.use('/api/v1/orders', orderRoutes);
```

### Cross-service prefix squat

```typescript
// WRONG: the organization service owns this, not the admin service
// (in the admin service's app.ts)
app.use('/api/v1/admin/organizations', handler);

// CORRECT: the organization service owns its own admin surface
// (in the organization service's app.ts)
app.use('/api/v1/organization/admin/organizations', handler);
```

### Feature collision

```typescript
// In svc-orders
app.use('/api/v1/notifications', orderNotificationRoutes);

// In svc-messaging: a direct collision
app.use('/api/v1/notifications', messagingNotificationRoutes);

// CORRECT: scope per service
app.use('/api/v1/orders/notifications', orderNotificationRoutes);
app.use('/api/v1/messaging/notifications', messagingNotificationRoutes);
```

---

## Enforcement

`[CUSTOMIZE: a lint rule]`, for example a custom ESLint rule that flags any `app.use('<path>', ...)` call where:

1. `<path>` starts with `/api/v1`, AND
2. the next segment is NOT in the service-scope registry above, AND
3. `<path>` is not in the permanent exception list.

Severity: `warn` while existing services migrate, `error` once the migration is done. Until the lint rule lands, code review against this rule is the load-bearing gate: reviewers check every route mount against the registry (`.claude/skills/review/SKILL.md`). Migrating a non-conformant service is a planned change with its own pull request per service; an audit of current mounts is evidence, and this rule is the convention.

---

## Related

- `.claude/skills/api-design/SKILL.md`: resource naming, methods, response shapes and versioning; this rule adds the service-scope segment for multi-service backends
- `.claude/rules/clean-architecture.md`: route mounting happens in the interface layer
- `.claude/rules/code-quality.md`: file and identifier naming, including route files
- `.claude/rules/security-standards.md`: what may be exposed publicly, and how service-to-service routes are protected
