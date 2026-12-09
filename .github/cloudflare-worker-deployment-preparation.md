# Worker deployment preparation: not cleared

This is a review plan, not authority to upload, deploy, roll back, change
configuration, replay a webhook, or process a payment. Do not execute its
write operations without separate owner authorisation.

## Evidence and blockers

- On 8 December 2026, the read-only probe observed active version
  `79ba520c-7c3a-4180-9f04-f9447f2c2830` before and after the reads. The
  live module is byte-identical to the local pre-diagnostic baseline except
  for one added relative `sourceMappingURL` comment. The diagnostic remains
  undeployed; source-map availability and mapping were not checked.
- `usage_model` is `standard`. Cloudflare documents the Wrangler config
  property as deprecated; do not modify pricing settings to resolve this.
- Eight expected live binding names/types and the repository variable values
  matched. Secret values remain unreadable and their correctness or
  preservation has not been proven. The single matching Durable Object
  namespace was SQLite-backed; its identity must remain unchanged.
- The Worker subdomain and preview URLs were enabled, schedules empty, and
  the account custom-domain list empty in the first, complete response.
  The token's zone listing showed one visible zone, but listing its Worker routes
  returned HTTP 403. The absence of routes is **not** established.
- Live settings include disabled observability and logpush. A new version
  must be compared privately against all current version and script settings,
  including observability, placement, limits, logging, compatibility and
  subdomain/preview configuration. Absence from one API response is not proof
  of a default or of preservation.
- The observed live baseline uses £85 for Single Lesson and £700 for the
  Development Programme, while current governance specifies £150 and £1,400.
  Draft PR #51 proposes those corrected values and preserves Consultation at
  £25. It is not deployed; confirm its merge and actual deployed version
  before considering the price correction active. The exact Jotform option
  labels and submission shape remain unverified. No `PRODUCT_MAP_JSON`
  binding appeared in the read-only comparison; recheck it before release.
  The diagnostic alone does not repair this mismatch or prove conversions work.

## Smallest candidate method

After resolving the blockers and obtaining separate owner authorisation,
prefer a two-stage, version-based release over an immediate `wrangler deploy`:

1. Recheck the exact active version, all bindings, settings, complete
   zone routes and custom domains, namespace identity and existing rollback
   version immediately before making changes. Stop on any drift. Confirm the
   existing credential has only the required scope for each authorised stage;
   read access does not prove upload or deployment permission.
2. With the pinned lockfile and the approved source, build using
   `wrangler versions upload --dry-run --keep-vars --strict
   --no-upload-source-maps`. Compare its bundle to the approved diagnostic.
   This is a local build, not a preservation proof. On 8 December 2026 its
   bundle matched the corresponding diagnostic `deploy --dry-run` byte for
   byte; repeat after any source or toolchain change. The guard accepts the
   original diagnostic and the exact mapping source reviewed in PR #51. PR
   #58 proposes an additional exact blob-and-mode allowlist for the combined
   mapping, Stripe-verifier, and diagnostic Worker source set; every other
   changed Worker path or altered blob remains blocked. The allowlist only
   recognizes that exact reviewed source set. Passing this source check is
   not approval to deploy any version.
3. Only with explicit authority for an upload, use
   `wrangler versions upload --keep-vars --strict --no-upload-source-maps`
   to create an inactive version. Upload itself is a Cloudflare write, even
   though it does not shift traffic. Do not invoke its version URL or send
   requests to it: version URLs can access production resources.
4. Privately compare the resulting version's complete code, compatibility,
   binding types/values, namespace and settings against the recorded live
   state and approved diagnostic delta. Verify secret inheritance uses the
   intended current version; secret names alone do not prove secret contents.
   Recheck unchanged routes and Worker-level settings. If any fact cannot be
   established, do not deploy.
5. Only after those checks pass and the owner separately authorises the exact
   deployment, route 100% to the verified version using `wrangler versions
   deploy <verified-version-id>@100`. Monitor without replaying webhooks.
   Confirm the active version, routes, settings and bindings again.

`--keep-vars` preserves dashboard variables, but conflicts and secret-name
collisions need review. The pinned Wrangler states that omitted secrets are
inherited, but no read-only check can establish their actual values. A staged
version is not itself proof that route, runtime or secret behaviour is safe.
Do not modify the Durable Object class or migration for this diagnostic.

## Rollback, only with separate authorisation

Record the active version and its associated settings, routes, secret-binding
state and namespace before any upload or deployment. Confirm that version is
still retained and deployable. If the authorised deployment causes a
problem, stop further changes and, with separate rollback authority, use the
Cloudflare dashboard or `wrangler rollback <recorded-version-id>` to restore
that version at 100%. For the observed state the version ID is
`79ba520c-7c3a-4180-9f04-f9447f2c2830`; recheck immediately before release.
Privately verify the resulting deployment, routes, bindings and settings.

Rollback returns to the previous code and versioned configuration, not to
working conversions: the observed version returned `not_configured`. It does
not undo external effects, requests already processed, or Durable Object
data changes. Resource deletion or a Durable Object lifecycle change can
prevent rollback. A rollback to a version with older secrets may restore old
secret bindings; verify without exposing or rotating values. Do not delete the
Worker or remove its webhook as a rollback shortcut.
