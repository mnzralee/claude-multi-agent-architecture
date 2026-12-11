---
paths:
  # [CUSTOMIZE: your frontend app roots, for example "apps/web/src/**"]
  - "**/src/app/**"
  - "**/src/components/**"
  - "**/src/lib/**"
  - "**/src/i18n/**"
  - "**/next.config.*"
---

# Frontend Engineering

> One set of coding standards and patterns for the file system and frontend engineering, for
> every user journey and every file in every frontend the project ships.

This rule carries the non-negotiable core and the checklist. The full standard for your
project, with the evidence and the framework doc path behind every line, lives at
`[CUSTOMIZE: path to your frontend engineering standard]`; build its design half with the
`frontend-design-system` skill (`references/07-component-architecture.md`,
`references/10-stack-adapters.md`). Name one reference implementation
(`[CUSTOMIZE: the app and folder new code should copy]`). Where this rule and a stricter rule
disagree on a forbidden pattern, the stricter rule wins.

**Example binding.** The concrete file names below are for a Next.js App Router project with
React, TanStack Query, Zod and Tailwind (`[CUSTOMIZE: framework and version]`). The structure
(routes thin, one journey pattern, one data path, one source per piece of knowledge) applies
to any framework; translate the file names, keep the rules.

**Read before writing framework code**: the relevant page of the docs that ship with the
installed version (for Next.js, `node_modules/next/dist/docs/`). Framework majors change
request APIs, middleware, caching and error boundaries; never write from memory of an older
version, and confirm every API named below against your installed version before relying on it.

## Rules this one cites instead of repeating

| For | Read |
|---|---|
| Identifier naming, comments, the base import order, named exports | `code-quality.md` |
| Size, nesting, parameters, cognitive complexity | `complexity-limits.md` |
| Boy Scout, dead code, docs follow the schema | `anti-entropy.md` |
| No `any`, no suppressions, no silent fallbacks, typed errors | `production-grade-code.md` |
| A rendered claim must be something the backend said | `faithful-presentation.md` |
| Type order, spacing steps, color, the design loop | `ui-design-loop.md` |
| Hierarchy, forms, flows, permissions, states, motion, accessibility | `hig-design-principles.md` |
| A name must resolve; checkers with a positive control | `unresolved-references.md` |
| A failure must be locatable from what the system emits | `error-observability.md` |
| Red first; behavior-named tests | `tdd-discipline.md` |
| Auth, authorization, input validation, secrets | `security-standards.md` |

## 1. File system

```
src/
  proxy.ts (or middleware.ts), instrumentation.ts      in src/ when the app is src/app
  app/            routes only: route folders, special files, _components/ and _lib/ private folders
    (public)/ (onboarding)/ (main)/   each group owns layout.tsx, loading.tsx, error.tsx
    api/          backend-for-frontend (BFF) route handlers
  components/
    ui/ layout/ fields/ journey/ states/ app-shell/   primitives, one per job, one barrel each
    <domain>/     screens and domain components, by the noun the user sees
  lib/
    bff/ http/ errors/ money/ auth/ telemetry/ flags/  cores: no React components
    <domain>/     model, schemas, query keys, data hooks, flow models
  i18n/           config.ts, request.ts, messages/<locale>.json
  mocks/          fixtures; never imported by production code
  test-utils/     the one helper root
```

- A component used by one route lives in that route's `_components/`; by two or more routes or a journey, in
  `components/<domain>/`; domain-free, in `components/ui` (or `layout`, `fields`, `journey`, `states`).
- Nothing but special files and private folders sits loose in a route folder. No `.tsx` under `lib`.
- No generation in paths (`v1/`, `v2/`, `-legacy`). No mocks beside production code or in production barrels.
- Layer direction: `app` imports `components` and `lib`; `components` imports `lib`; never the reverse.

## 2. Routes

- **`page.tsx` is a Server Component** that exports `generateMetadata` (translated) or a typed `metadata`, awaits
  typed params, and renders exactly one `<Name>Screen` or `<Name>Experience`. No `'use client'` page, no logic in
  a page.
- **`layout.tsx` is a Server Component** that composes the shell; interactive parts are client children. It does no
  authorization and reads no `searchParams`.
- **A route group exists only to share a layout or boundary.** Every route sits in one group; one URL prefix comes from
  one tree; a group with no layout is flattened.
- **Special files**: one `loading.tsx` (skeleton matching the layout) and one `error.tsx` per group root; `template.tsx`
  only for per-navigation remount; `default.tsx` for every `@slot`. Default exports only for special files.
- **Error boundaries** are one line over a shared segment error boundary that takes a scope and a home link, log only
  `message` and `digest`, and wire Retry to the recovery function your framework version documents.
- **Request gate** (proxy or middleware): one file, default-deny matcher derived from the public group, optimistic
  cookie checks only (real authorization happens on the server). A test enumerates the route tree and asserts each
  page is gated or public, with a positive control.
- **Segment config**: no `runtime` export without a recorded reason; a URL-reading client hook goes inside
  `<Suspense>`, never behind `force-dynamic`. Each app records its caching model in its `CLAUDE.md`.
- **Metadata** is typed (`Metadata`, `Viewport`); no `next/head`, no manual `<title>` except in `global-error.tsx`.

## 3. Naming

- Non-component files are kebab-case. Component-file casing is one convention per app
  (`[CUSTOMIZE: PascalCase or kebab-case]`), enforced by lint; never mixed inside one app.
- Hooks: `use-<noun>.ts`, and the `use-` prefix only on files whose exports are all hooks.
- `<domain>-model.ts` (wire types and parsers), `<domain>-query-keys.ts`, `<noun>.schema.ts`, `<noun>.types.ts`,
  `<journey>-steps.ts`, `<journey>-flow-model.ts`, `<noun>-config.ts` (never `.tsx` for data).
- Screen entries end in `Screen` or `Experience`; journey steps in `Step`; terminal and status panels in `Panel`.
- Tests: `__tests__/<subject>.test.ts(x)`; Playwright: `e2e/<journey>.spec.ts`.
- New files use the domain's own terms (`[CUSTOMIZE: path to your glossary]`).

## 4. Exports and imports

- Named exports; `export function Name(props: NameProps)` with `interface NameProps`. No `React.FC`; no new
  `forwardRef` on React 19 or later (`ref` is a prop).
- `route.ts` exports only method handlers and framework config; wire types and test seams live in `lib`.
- One alias, `@/*` to `./src/*`. `./` for siblings only; never `../` across folders.
- Order: `react`, framework; other packages; `@/`; `./`; `import type` last; blank line between groups.
- A barrel only at a public module boundary (`lib` cores, primitive folders), never re-exporting mocks or dead code,
  never mixing server and client modules. No import cycles.
- Formatting is machine work. Never reformat lines you did not change, and never run a formatter over a whole app
  that does not already enforce it.

## 5. Server and client boundary

- `'use client'` only on component files that are client entry points, as the first statement. Hook and model modules
  carry no directive.
- `import 'server-only'` first in every module that reads non-public env, `cookies()`, `headers()`, or holds BFF
  transport code; `import 'client-only'` in modules that touch `window`.
- Providers wrap `{children}` and mount as deep as possible.
- No Server Actions unless a recorded decision adopts them (`anti-entropy.md` rule 3, ADR).

## 6. The journey pattern

Every journey (registration, identity verification, onboarding, recovery, checkout, admin workflows):

1. **Steps**: `lib/<journey>/<journey>-steps.ts`, `const STEPS = [...] as const`, the only list of steps.
2. **Flow model**: `lib/<journey>/<journey>-flow-model.ts`, a pure reducer or state machine, exhaustively unit-tested.
3. **Flow hook**: `lib/<journey>/use-<journey>-flow.ts`, binds the model to React and the BFF.
4. **Experience**: `components/<journey>/<Journey>Experience.tsx`, the one client entry; renders the journey shell and
   switches on the step.
5. **Steps and panels**: presentational. Props in, callbacks out. No query, mutation, fetch, router, or flow state.

- The shell mounts **once**, at the highest segment containing every step: the journey `layout.tsx` when steps are
  routes, the `Experience` when steps are state. The step indicator starts at the first step and counts to the end
  (`hig-design-principles.md` section 7).
- Every journey reuses the shared primitives in `components/journey` and `components/fields`: the journey shell, the
  step indicator, the code input, the panel, the error summary and the form field. Re-implementing one inside a domain
  folder is a defect. *Measured incident: one app carried four copies of its step indicator; folding them into one
  took a redesign of the flow that used them.*

## 7. Data access

- The browser calls only the app's own `/api` route handlers, through one typed client (`request<T>()` in `lib/http`).
  No raw `fetch('/api/...')` in components, no framework rewrites to services, no bearer token in the browser, no
  database URL or signing secret in a frontend deployment.
- Route handlers are one builder call from `lib/bff`; new needs are builder options, not sibling mechanisms. Every
  inbound body and query is Zod-parsed. Upstream failures surface sanitized, never guessed (`error-observability.md`).
- Backend base URLs have one source (for example `lib/bff/services.ts`); no silent `localhost` defaults.
- Server state lives only in TanStack Query (or your one server-state library). Keys come from
  `lib/<domain>/<domain>-query-keys.ts`, built from one root key file; no inline key arrays. `{ queryKey, queryFn }`
  via `queryOptions()`.
- Data hooks follow the reference hook (`[CUSTOMIZE: path to your reference data hook]`): typed wire, parse at the
  boundary, domain key, typed app error propagated, `staleTime` override only with a reason. Screens call feature
  hooks, never inline `useQuery`.
- Filters and pagination in the URL; cross-route UI state in a context mounted by the group layout; no global store
  for tokens.

## 8. Forms and Zod

- One Zod schema per request shape in `<noun>.schema.ts`; its type by `z.infer`, never a hand-written twin.
- The same schema validates the form and the route handler body.
- React Hook Form with `zodResolver` on new and touched forms; one Zod major across the project.
- Responses parse at the `lib/<domain>` model boundary and fail loudly; an absent field renders as unknown
  (`faithful-presentation.md`).

## 9. i18n

- Every user-facing string, page titles included, goes through the translation API (for next-intl,
  `useTranslations` and `getTranslations`).
- One namespace per domain, camelCase keys, in every locale catalog the app ships (`[CUSTOMIZE: locales]`); a key
  missing from any locale is a defect (`unresolved-references.md`).
- No catalog import outside `src/i18n`. Untranslated coverage may only shrink.

## 10. Styling

- Tokens only: no hex, no `rgb()`, no arbitrary px, no raw palette classes; inline `style` only for runtime values
  (`.claude/skills/frontend-design-system/scripts/check-raw-values.mjs` finds them).
- Tailwind v4 CSS-first `@theme`; no JS config through `@config` in new work.
- Type uses only the design system's role classes, never arbitrary length values such as `text-[13px]`.
- `cn()` (or your one class-merge helper) for every conditional class; no template-literal `className`.
- Icons only from one icon module (for example `@/lib/icons`; add the glyph there first). Any exception is recorded
  with its reason.
- New guardrails ship as `warn` with a shrink-only baseline (`[CUSTOMIZE: your lint ratchet script]`; `.claude/skills/frontend-design-system/scripts/check-raw-values.mjs`
  with `--baseline` is one for raw design values), so the count of hits can fall and never rise.

## 11. Behavior, states, navigation, performance

- **No internal identifiers in the interface**: never render a UUID, cuid or opaque token (invite code, request or
  session id) as visible text; show the email, handle, name or initials that fit the spot. Identifiers may ride inside
  links and QR codes. Tests of identity lists assert that no identifier-shaped text renders, through one shared test
  helper.
- Behavior and accessibility: `hig-design-principles.md` and `ui-design-loop.md`, in full.
- Four states per data view from one set in `components/states`; skeletons over spinners; no `window.confirm`.
- Screens render one page container, then one page header, then content; full-bleed exceptions are named in the standard.
- `<Link>` for user-clicked navigation; `router` after a mutation or effect; `window.location` only for an
  intended full reload, with a reason. Every target resolves to a real route.
- `next/image` (or your framework's image component) for rasters, with an eager or high-priority hint on the largest
  image above the fold; raw `<img>` only for `blob:`, `data:` and object URLs. Fonts load once, in the root layout.
- Scripts name the bundler that runs; `build` matches the Dockerfile.
- One reduced-motion source: the motion library's hook in components, the CSS media query in CSS.

## 12. Testing

- `__tests__/<subject>.test.ts(x)` beside the subject. Configure the test runner's include glob explicitly, and check
  that every test file pattern you use is actually collected (a `.spec.ts` the runner does not include is a test that
  never runs).
- File named after the subject; the behavior sentence in `it()`. DAMP: share builders, never assertions.
- Testing Library, asserting what the user sees and can do; source-text assertions only in structural gates.
- Red first, and the test must fail when its subject is reverted (`tdd-discipline.md`).
- Flow models get exhaustive unit tests, steps get render tests, each journey one Playwright happy path in `e2e/`.

## 13. DRY, dead code, complexity

- Search before writing (Grep and Glob). One source per piece of knowledge: money in `lib/money`, URLs in one services
  file, keys in one root key file, icons in one icon module, steps in `<journey>-steps.ts`, copy in `i18n/messages`.
  Extract on the third repetition; coincidence is not duplication.
- Delete first: no consumer and no ADR means delete. Run a dead-code analyzer (for example `knip`) on the touched
  workspace before pushing (`anti-entropy.md` rule 2).
- One shared lint block in every app, at the `complexity-limits.md` values: `sonarjs/cognitive-complexity` 15,
  `complexity` 15, `max-lines` 600, `max-lines-per-function` 60, `max-params` 3, `max-depth` 3, plus
  `no-explicit-any` and `ban-ts-comment` as errors, `import/order`, and `no-restricted-imports` for upward imports,
  mocks and direct icon-package imports. Roll out at `warn` behind a shrink-only baseline.
- The tree is documented once, in the standard. Nested `CLAUDE.md` files link to it rather than restating a tree.

## Checklist before a frontend change is called done

- [ ] Every new file sits where section 1 puts it; nothing loose in a route folder; no upward import.
- [ ] `page.tsx` and `layout.tsx` are Server Components; the page renders one `Screen` or `Experience`.
- [ ] Group has `loading.tsx` and a one-line `error.tsx`; one URL prefix, one tree.
- [ ] No unexplained segment config; URL hooks inside `<Suspense>`.
- [ ] Names follow section 3; named exports; one alias; import order; barrels only at public boundaries.
- [ ] `'use client'` only on client entry components; `server-only` on server modules.
- [ ] Browser to `/api` only, via the typed client; the route handler is a builder call with a Zod-parsed body.
- [ ] Query key from the domain key file; parse at the boundary; no swallowed error; no silent default.
- [ ] Journey: one steps list, pure flow model, flow hook, one `Experience`, presentational steps, shared primitives.
- [ ] One schema per request shape, `z.infer` types, the same schema on form and handler.
- [ ] Every user-facing string is a catalog key present in every locale; no catalog import outside `src/i18n`.
- [ ] Tokens and role classes only; `cn()`; icons from the one icon module.
- [ ] `hig-design-principles.md`, `ui-design-loop.md` and (decision-bearing surfaces) `faithful-presentation.md` checklists pass.
- [ ] Red-first test, named after its subject, asserting what the user sees, failing on revert.
- [ ] Complexity limits met or the file is on the baseline and did not grow; dead-code analyzer clean for this change.
- [ ] Every `href`, redirect and matcher entry resolves to a real route.

Divergences in each existing frontend, ordered by value with estimates, belong in the standard
(`[CUSTOMIZE: path]`), with any open owner decisions listed there. Code that predates this rule
is migrated by that list, not by drive-by rewrites; a touched file moves toward this rule and
never away from it.
