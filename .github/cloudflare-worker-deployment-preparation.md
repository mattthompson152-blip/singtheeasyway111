# Worker deployment preparation: not cleared

This is a review plan, not authority to upload, deploy, roll back, change
configuration, replay a webhook, or process a payment. Do not execute its
write operations without separate owner authorisation.

## Evidence and blockers

- The approved Worker implementation is on `main` at
  `1b33d9bf83defa26d4612a780b2bdcde70f0849f`, including merged PR #58
  (PaymentIntent mapping and Stripe verifier), PR #59 (release preparation),
  and PR #60 (the `STRIPE_RESTRICTED_API_KEY` binding correction). This
  configuration follow-up is not part of `main` until reviewed and merged.
  Repository commits are not evidence that Cloudflare has the code.
- Matt supplied current Cloudflare dashboard screenshots showing Worker
  `singtheeasyway-booking-tracker`, active version prefix `79ba520c`, an
  existing workers.dev address, `SUBMISSION_DEDUPE` targeting
  `singtheeasyway-booking-tracker_SubmissionDedupe`, compatibility date
  `2025-01-01`, Default placement, Worker logs enabled, and previous versions
  displayed as Ready. Use the screenshot-visible routes as current owner-
  supplied evidence; do not infer that unseen route entries are absent. This
  evidence does not establish a full active version ID, namespace
  ID/migration continuity, or that a displayed Ready version can actually
  be restored.
- On 8 December 2026, the previous read-only probe observed active version
  `79ba520c-7c3a-4180-9f04-f9447f2c2830` before and after the reads. The
  live module is byte-identical to the local pre-diagnostic baseline except
  for one added relative `sourceMappingURL` comment. The diagnostic remains
  undeployed; source-map availability and mapping were not checked.
- `usage_model` is `standard`. Cloudflare documents the Wrangler config
  property as deprecated; do not modify pricing settings to resolve this.
- Existing production bindings include the Jotform, GA4 and webhook bindings
  plus the `SUBMISSION_DEDUPE` Durable Object. Matt confirms the
  `STRIPE_RESTRICTED_API_KEY` secret binding and all four plain-text Stripe
  variables are configured with corrected formatting. The secret's API
  functionality and account association have not been independently tested.
  `wrangler.toml` now pins the three fixed values
  (`STRIPE_VERIFIER_ENABLED=true`, `STRIPE_EXPECTED_LIVEMODE=true`, and
  `STRIPE_ACCOUNT_SCOPE_CONFIRMED=true`). The account-specific
  `STRIPE_EXPECTED_ACCOUNT_ID` remains dashboard-managed; retain it with
  `--keep-vars`. The existing read-only preflight recognizes and validates
  binding names/types and safe value formats without exposing secret values.
  Existing secret
  values remain unreadable and their correctness or preservation has not
  been proven. The prior observed Durable Object namespace was SQLite-backed;
  preserve its identity, data and migration state.
- A prior read-only API attempt to list zone routes returned HTTP 403. Do not
  repeat it; current owner-supplied dashboard evidence is the route source for
  this preparation. No route absence is inferred.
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

1. Use the screenshot evidence already supplied for the active version prefix,
   visible routes, bindings, settings and deployment history. Immediately
   before any production change, privately confirm the full active version ID,
   all routes/settings/binding names and types, `SUBMISSION_DEDUPE` namespace
   continuity, and a retained deployable rollback version. The old route-list
   HTTP 403 is historical; do not repeat that request. Stop on any drift or
   unverified preservation item. Confirm the existing credential is authorized
   for each separately approved stage; read access does not prove upload or
   deployment permission.
2. At the exact reviewed `main` commit, run the exact-source guard and focused
   preservation tests. With pinned dependencies, run
   `wrangler versions upload --dry-run --keep-vars --strict
   --no-upload-source-maps` and compare the bundle to the reviewed candidate.
   This is a local build, not a preservation proof. The source guard pins the
   mapping/verifier/diagnostic source set and, after this configuration PR is
   merged, the exact `wrangler.toml` blob. Any other Worker source/config
   change remains blocked. Passing the guard is not approval to upload or
   deploy.
3. Only with explicit authority for an upload, use
   `wrangler versions upload --keep-vars --strict --no-upload-source-maps`
   to create an inactive version. Upload itself is a Cloudflare write, even
   though it does not shift traffic. Do not invoke its version URL or send
   requests to it: version URLs can access production resources.
4. Privately compare the inactive version's complete code, compatibility
   date/flags, workers.dev endpoint and screenshot-visible routes, script
   settings, binding names/types and safe variable values, Durable Object
   binding and migration tag against the approved baseline. Confirm the
   dashboard-managed `STRIPE_EXPECTED_ACCOUNT_ID` survived and has `acct_...`
   format. Never read or print secret values. Stop if anything is missing,
   changed unexpectedly, ambiguous or cannot be verified.
5. Before any traffic shift, confirm the prior active full version ID is
   retained and restorable, and privately record its current route/settings/
   binding state. Only after all checks pass and Matt separately authorizes
   the exact traffic shift, deploy 100% to the verified inactive version
   using `wrangler versions deploy <verified-version-id>@100`. This production
   change is not authorized by this preparation.
6. After a separately authorized shift, verify from Cloudflare that the
   intended full version ID receives 100%, and that the workers.dev address,
   visible routes, compatibility date, placement, logging, bindings and
   `SUBMISSION_DEDUPE` namespace/migration are unchanged. Monitor fixed Worker
   outcome categories and platform errors without exposing identifiers or
   secrets, replaying webhooks or sending synthetic bookings. Stop and use
   the separately authorized rollback procedure for any unexpected
   route/settings/binding/namespace change, missing Stripe configuration, or
   sustained release-attributable Worker/Stripe failure. Do not claim GA4
   processing from a Worker `sent` status or HTTP 2xx.

`--keep-vars` is required to preserve dashboard variables during the staged
release, including the dashboard-managed `STRIPE_EXPECTED_ACCOUNT_ID`, but
conflicts and secret-name collisions need review. The three fixed boolean
Stripe vars are in `wrangler.toml`; verify all four runtime variables and
`STRIPE_RESTRICTED_API_KEY` are present on the candidate version. Preflight
withholds actual values and cannot prove that the restricted key matches the
attested account/mode or that its resource permissions are least-privilege.
The pinned Wrangler states that omitted
secrets are inherited, but no read-only check establishes their actual
values. A staged version is not proof that route, runtime or secret behaviour
is safe. PR #58 adds no Durable Object migration; retain the existing
`SUBMISSION_DEDUPE` namespace and SQLite data.

## Rollback, only with separate authorisation

The documented pre-release rollback candidate is the currently active version
`79ba520c-7c3a-4180-9f04-f9447f2c2830`, observed in the earlier full-ID
snapshot and matching the `79ba520c` prefix in Matt's current screenshot.
Before a later authorized deployment, re-confirm its full ID and that
Cloudflare still retains it as a deployable version. A dashboard “Ready” label
on an older version does not prove it can be restored. Record its full code,
routes, settings, binding names/types and Durable Object continuity privately.

If rollback is separately authorized and a release stop condition occurs,
use `wrangler rollback 79ba520c-7c3a-4180-9f04-f9447f2c2830` from `worker/`
only after confirming it still targets the intended retained version. Do not
guess a replacement ID. Privately verify afterward that it is active at 100%,
routes/settings/bindings are restored, and `SUBMISSION_DEDUPE` still targets
the same namespace/migration. If the candidate is not retained/deployable,
stop and obtain an explicitly approved alternate rollback version; do not
delete the Worker or remove the webhook.

Rollback returns to the previous code and versioned configuration, not to
working conversions: the observed version returned `not_configured`. It does
not undo external effects, requests already processed, or Durable Object
data changes. Resource deletion or a Durable Object lifecycle change can
prevent rollback. A rollback to a version with older secrets may restore old
secret bindings; verify without exposing or rotating values. Do not delete the
Worker or remove its webhook as a rollback shortcut.
