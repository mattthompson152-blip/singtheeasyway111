# Worker deployment preparation: not cleared

This is a review plan, not authority to upload, deploy, roll back, change
configuration, replay a webhook, or process a payment. Do not execute its
write operations without separate owner authorisation.

## Evidence and blockers

- Current `main` at the start of this correction is
  `fb5d16ee7e6d01ad43ae4ca5704e437e238678cd`, containing merged PRs #51
  (service-map correction), #58 (PaymentIntent mapping and Stripe verifier),
  and #59 (release-preparation docs/preflight). The secret-name correction
  in this PR is not part of `main` until reviewed and merged. Repository
  commits are not evidence that Cloudflare has the code. No deployment of
  these release changes has occurred.
- Matt supplied current Cloudflare dashboard screenshots showing Worker
  `singtheeasyway-booking-tracker`, active version prefix `79ba520c`, an
  existing workers.dev address, `SUBMISSION_DEDUPE` targeting
  `singtheeasyway-booking-tracker_SubmissionDedupe`, compatibility date
  `2025-01-01`, Default placement, Worker logs enabled, and previous versions
  displayed as Ready. No custom domain or zone route was shown. This evidence
  does not establish a complete route inventory, full active version ID,
  namespace ID/migration continuity, or that a displayed Ready version can
  actually be restored. Do not treat unseen routes as absent.
- On 8 December 2026, the previous read-only probe observed active version
  `79ba520c-7c3a-4180-9f04-f9447f2c2830` before and after the reads. The
  live module is byte-identical to the local pre-diagnostic baseline except
  for one added relative `sourceMappingURL` comment. The diagnostic remains
  undeployed; source-map availability and mapping were not checked.
- `usage_model` is `standard`. Cloudflare documents the Wrangler config
  property as deprecated; do not modify pricing settings to resolve this.
- Existing production bindings include the Jotform, GA4 and webhook bindings
  plus the `SUBMISSION_DEDUPE` Durable Object. Matt confirms the
  `STRIPE_RESTRICTED_API_KEY` secret binding is configured; this is owner-
  confirmed presence, not proof the key authenticates successfully. The
  verifier requires that secret and
  four plain-text bindings (`STRIPE_VERIFIER_ENABLED`,
  `STRIPE_EXPECTED_LIVEMODE`, `STRIPE_EXPECTED_ACCOUNT_ID`, and
  `STRIPE_ACCOUNT_SCOPE_CONFIRMED`). The existing read-only preflight now
  recognizes and validates these bindings without printing their values.
  The four plain-text Stripe variables remain unverified. Existing secret
  values remain unreadable and their correctness or preservation has not
  been proven. The prior observed Durable Object namespace was SQLite-backed;
  preserve its identity, data and migration state.
- The Worker subdomain and preview URLs were enabled, schedules empty, and
  the account custom-domain list empty in the first, complete response.
  The token's zone listing showed one visible zone, but listing its Worker routes
  returned HTTP 403. The absence of routes is **not** established.
- Live settings include disabled observability and logpush. A new version
  must be compared privately against all current version and script settings,
  including observability, placement, limits, logging, compatibility and
  subdomain/preview configuration. Absence from one API response is not proof
  of a default or of preservation.
- PR #51 is merged: current source defaults are £25 Consultation, £150
  Private Vocal Coaching and £1,400 Development Programme, with explicit GBP
  validation. The 8 December live baseline predates these fixes and reported
  £85/£700; it is historical, not proof of current production settings. The
  default product map exists in `worker/src/config.js`;
  `PRODUCT_MAP_JSON` is optional, and no such override appeared in the prior
  read-only comparison. Current live code/configuration remain unverified.

## Smallest candidate method

After resolving the blockers and obtaining separate owner authorisation,
prefer a two-stage, version-based release over an immediate `wrangler deploy`:

1. Recheck the exact active version, all bindings, settings, complete
   zone routes and custom domains, namespace identity and existing rollback
   version immediately before making changes. Stop on any drift. The prior
   zone Worker-route read returned HTTP 403; do not repeat that probe or infer
   route absence. Have an already-authorized Cloudflare operator obtain and
   privately record the complete current route mapping through an authorized
   dashboard or account source. If that cannot be obtained, cancel release.
   Confirm the
   existing credential has only the required scope for each authorised stage;
   read access does not prove upload or deployment permission.
2. With the pinned lockfile and the approved source, build using
   `wrangler versions upload --dry-run --keep-vars --strict
   --no-upload-source-maps`. Compare its bundle to the approved diagnostic.
   This is a local build, not a preservation proof. The 8 December byte
   comparison predates PR #51/#58 and is not evidence for this candidate;
   repeat the workflow's dry-run comparison against current `main`. The
   merged source guard accepts the original approved diagnostic and exact
   reviewed mapping/verifier/diagnostic blobs; altered blobs or unexpected
   Worker files remain blocked. Passing this source check is not approval to
   deploy any version.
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

`--keep-vars` is required to preserve dashboard variables during the staged
release, but conflicts and secret-name collisions need review. Verify that
the four Stripe runtime variables and `STRIPE_RESTRICTED_API_KEY` are present on the
candidate version; preflight withholds actual values and cannot prove that
the restricted key matches the attested account/mode or that its resource
permissions are least-privilege. The pinned Wrangler states that omitted
secrets are inherited, but no read-only check establishes their actual
values. A staged version is not proof that route, runtime or secret behaviour
is safe. PR #58 adds no Durable Object migration; retain the existing
`SUBMISSION_DEDUPE` namespace and SQLite data.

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
