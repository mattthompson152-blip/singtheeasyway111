# Worker deployment preparation: not cleared

This is a review plan, not authority to upload, deploy, roll back, change
configuration, replay a webhook, or process a payment. Do not execute its
write operations without separate owner authorisation.

## Evidence and blockers

- The approved Worker implementation and runtime configuration are on `main` at
  `e0366356aec57981e87701ab9c9d2c2e977f36e7`, including merged PR #58
  (PaymentIntent mapping and Stripe verifier), PR #59 (release preparation),
  PR #60 (the `STRIPE_RESTRICTED_API_KEY` binding correction), and PR #61
  (fixed Stripe runtime configuration). Repository commits are not evidence
  that Cloudflare has the code.
- Matt supplied current Cloudflare dashboard screenshots showing Worker
  `singtheeasyway-booking-tracker`, active version prefix `c3b709bd`, an
  existing workers.dev address, `SUBMISSION_DEDUPE` targeting
  `singtheeasyway-booking-tracker_SubmissionDedupe`, compatibility date
  `2025-01-01`, Default placement, Worker logs enabled, and previous versions
  displayed as Ready. Use the screenshot-visible routes as current owner-
  supplied evidence; do not infer that unseen route entries are absent. This
  evidence does not establish the full active version ID or namespace
  ID/migration continuity. Matt's later rollback confirmation dialog displayed
  current deployment information, selected
  `79ba520c-7c3a-4180-9f04-f9447f2c2830` as the rollback target, and offered
  the rollback action; it was not executed. This establishes dashboard
  selection/availability at screenshot time, not the target's binding
  inheritance or Durable Object compatibility.
- On 8 December 2026, the previous read-only probe observed
  `79ba520c-7c3a-4180-9f04-f9447f2c2830` as active before and after the reads.
  That is historical evidence, superseded as the current-active-version
  description by the later `c3b709bd` dashboard prefix. The observed live
  module was byte-identical to the local pre-diagnostic baseline except for
  one added relative `sourceMappingURL` comment. The diagnostic remains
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

The latest owner-supplied dashboard evidence shows active prefix `c3b709bd`
and a rollback confirmation dialog selecting
`79ba520c-7c3a-4180-9f04-f9447f2c2830`; Cloudflare offered the rollback action,
which Matt did not execute. Treat this as evidence that the full-ID candidate
was selectable in the dashboard at that time, not proof of its code, binding
inheritance, or Durable Object compatibility. Before a later authorized
deployment, privately re-confirm the full active version ID, that this exact
candidate remains selectable, its code/settings/binding names and types, and
that `SUBMISSION_DEDUPE` still targets the same namespace with migration `v1`.
A dashboard “Ready” label alone does not establish these properties. Record
the evidence privately without exposing secret values.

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

## 9 December 2026 checkpoint

The current repository authority is `main` at
`7b688f62970fee12e36c494f61ebb52ba7ba9b0f`; this is later than the historical
approved Worker release commit. No Worker upload, production deployment,
traffic change, rollback, secret change, or billing operation was performed.

The latest available read-only Actions run is historical:
`48148105479`, run from `10de9ed5d2a3f30bea12ce700ae419fce7bbc76c` on
8 December. It read active version
`79ba520c-7c3a-4180-9f04-f9447f2c2830` at 100% at that time, confirmed the
then-expected Jotform/GA4/webhook secret bindings and Durable Object binding,
and blocked on live `usage_model` review and a bundle mismatch. The later
dashboard screenshot record has active prefix `c3b709bd`; therefore the
historical full ID and 100% allocation are not current production evidence.
The prior token/API request succeeded for Worker reads; this does not prove
the current release token can upload or deploy.

No new preflight was dispatched. Supplying the public key would run the
encrypted preservation probe, which in the current `main` implementation
requests zone routes after the prior route-list request returned HTTP 403.
That would repeat the prohibited request. The smallest correction is to omit
zone-route API reads and retain the supplied dashboard screenshots as the
route evidence; the encrypted report must not imply that unseen routes are
absent. A fresh 2048-bit RSA pair was generated only in the session's
permission-restricted private storage (private key mode 0600); no key or
encrypted report was placed in the repository or printed. The existing
procedure supports this format and local decryption, but no report was
produced or decrypted in this checkpoint.

The bounded probe/test change implements that correction and passed its
focused test. It is not merged; do not dispatch the main-branch workflow with
a public key until this correction is reviewed and merged.

The historical dashboard evidence still supports only the visible Worker
identity, workers.dev presence, compatibility date, visible route entries,
Default placement, log status, Durable Object class/namespace label, and the
rollback selector shown at screenshot time. The later active full version,
traffic allocation, complete route list, current deployment settings,
namespace ID, migration continuity, and candidate retention/deployability
remain unverified. Owner-confirmed Stripe bindings and variables are not an
independent Cloudflare read.

**Release status:** read-only evidence is historical or owner-supplied;
current production state is not verified. The previously passed dry-run and
offline preservation tests are reused. GitHub's comparison from the approved
Worker release commit to current main shows four commits ahead and changes only
to the release-preparation document and preflight workflow; Worker source and
configuration are unchanged. No inactive upload is authorized, and
inactive-upload readiness is **BLOCKED** until the safe preflight can run on
main and establish the current baseline. Before any later upload, retain
`--keep-vars`, exact-source guard, binding and Durable Object continuity
checks, rollback proof, inactive-version comparison, and separate
traffic-activation approval.

### Post-deployment verification plan (not executed)

After separate deployment authority only, use the existing Cloudflare
dashboard and Worker logs. Verify full active version and 100% allocation,
routes, workers.dev, compatibility/settings, all binding names/types and
dashboard-managed variables, Stripe verifier configuration, and the same
Durable Object namespace and migration. Monitor existing outcome categories
without exposing submission IDs: `not_configured`, Jotform verification
failures, Stripe settlement/refund failures, `needs_review`, `no_consent`,
`consented_missing_identifiers`, `duplicate`, `dedupe_unavailable`, and
`delivery_uncertain`. Reconcile normal Jotform processing, confirmed Stripe
payments/refunds, consent-gated GA4 dispatch, and duplicate prevention from
existing records. A Worker `sent`/HTTP 2xx is not proof of GA4 processing or
Ads attribution. Do not send test payments, refunds, webhooks, or GA4 events;
stop on any new error, incorrect service/value/currency, changed route/binding,
or uncertain namespace continuity and seek separate rollback authority.

## 9 December 2026 read-only preflight result

The single owner-authorized workflow dispatch completed as run
`48368451993` against current `main` commit
`0fa1b356c679d68b6dc2072f36f018e7e3b59722`. Both encrypted reports were
decrypted locally with the retained RSA private key in permission-restricted
session storage; neither key nor report was committed or printed. The
preflight failed closed on the blockers below. It made only read requests and
did not upload, deploy, roll back, or shift traffic.

- **Current active version and traffic:** `fc9a549d-46c7-4ee4-b4d3-a6d0ffe0a084`,
  allocated 100% in the latest deployment observed by the preflight. It is
  different from the previously reported `c3b709bd` screenshot prefix and the
  historical `79ba520c...` preflight version.
- **Code and compatibility:** the live code comparison is
  `normalized_baseline`; exact bytes differ from both local bundles and the
  preflight logged a bundle mismatch. The current live code therefore has not
  been proven to equal the approved Worker source. Compatibility date is
  `2025-01-01`; migration tag is `v1`; `usage_model=standard` remains a
  private-review blocker. The bundle normalization is only a comparison
  classification, not source identity or semantic equivalence.
- **Workers.dev and routes:** Cloudflare reports the script subdomain enabled
  and previews enabled. Current deployment settings did not expose a
  `workers_dev` setting value. The domains read returned zero custom domains;
  zone routes were deliberately not requested. Thus the complete current
  route list remains unknown; use the already supplied dashboard screenshots
  only for their visible routes and do not infer unseen routes are absent.
- **Bindings:** the preflight confirmed the expected Jotform, GA4, webhook,
  fixed Stripe variables, and `SUBMISSION_DEDUPE` namespace binding. It
  confirmed the four Stripe runtime variables are present, including a
  well-formed account-specific value, without printing values. However,
  `STRIPE_RESTRICTED_API_KEY` was **missing or not a secret binding** in the
  current version. An additional plain-text binding named
  `SING_THE_EASY_WAY_WORKER_RELEASE` was unexpected; its value remains
  withheld. These are release blockers and contradict earlier owner-reported
  Stripe secret presence; do not overwrite or recreate settings under this
  preparation.
- **Durable Object:** the active binding is class `SubmissionDedupe` and its
  namespace ID matches the single listed namespace for
  `singtheeasyway-booking-tracker_SubmissionDedupe`; the version migration tag
  is `v1`. This establishes current binding-to-namespace consistency, not
  continuity from the earlier screenshot or compatibility of the recorded
  rollback candidate.
- **Rollback:** no fresh read established whether
  `79ba520c-7c3a-4180-9f04-f9447f2c2830` is still retained/deployable or has
  compatible bindings and namespace. The prior visible dashboard selector is
  historical only. Rollback readiness is not proven.

The workflow's exact-source guard, dependency tests, and Wrangler dry-run
steps succeeded for the current main source. The exact-source guard and its
focused tests were also rerun successfully on the Consultation-event branch;
the Worker suite passed all 82 tests, preservation-probe tests passed (4), and
the preflight logic tests passed (11). A Wrangler `versions upload --dry-run
--keep-vars --strict --no-upload-source-maps` was rerun on this candidate and
exited successfully at 41.45 KiB (10.49 KiB gzip). It performs no upload and
does not prove live settings or binding preservation. The main Worker source remains
unchanged from approved release commit
`e0366356aec57981e87701ab9c9d2c2e977f36e7`; subsequent merged changes were
release/preflight work only. This does not resolve the live source mismatch or
binding blockers. **Inactive-upload readiness: BLOCKED** by the missing Stripe
secret binding, unexpected live binding, code mismatch, settings review, and
unverified current routes/rollback continuity. Do not upload until each is
resolved by authorized read-only evidence and preservation is proven.
## 9 December 2026 Consultation-event implementation checkpoint

The current branch adds `consultation_booking_complete` for the verified
Consultation (`consultation`, 25 GBP) only. It reuses the existing
`verifyLatest` function, consent gate, `sendOnce` state machine, and
`SubmissionDedupe` namespace under a separate `<submissionID>:consultation`
key. The original all-service `booking_complete` and `generate_lead` events
remain; the new event adds no Durable Object migration. Google Ads must import
only the Consultation-specific event as its paid Consultation conversion.

The exact-source guard is extended with exact blobs for the event handler,
dedupe key documentation, and focused tests. The guard's accepted/rejected
cases are expanded accordingly. This implementation is only on the current
draft branch, not on `main`; the read-only preflight above therefore describes
the pre-change `main` source. The offline Worker suite passes all 82 tests.
The draft is not merged or deployed; no production GA4 event was sent.

**Release gate remains BLOCKED.** The current preflight found the Stripe
restricted-key secret missing or wrong type and an unexpected plain-text
binding; it also reported a live code/bundle mismatch, `usage_model` review
requirement, and incomplete route evidence. The successful candidate dry run is offline evidence only. Before any future
release consideration, run the exact-source guard and documented Wrangler
dry run against the merged exact source, then resolve current
production bindings, source/settings, route, namespace/rollback evidence.
None of these blockers is an upload or deployment authorization.

## 9 December 2026 source/configuration reconciliation

Follow-up to the single read-only preflight, run `48373334626` on `main` at
`0fa1b356c679d68b6dc2072f36f018e7e3b59722`. No Cloudflare read was repeated
for this reconciliation; the encrypted report from that run was decrypted
locally. No production setting changed during the preflight.

- **Current version and preserved bindings:** version
  `bd76b7ee-15b3-4805-8725-e588b1a8196d` received 100% of observed traffic.
  This differs from `fc9a549d-46c7-4ee4-b4d3-a6d0ffe0a084` in the previous
  preflight; the evidence establishes a new active version but does not
  attribute its creation solely to the Stripe secret replacement. The version
  remained unchanged during this run. `STRIPE_RESTRICTED_API_KEY` is a
  `secret_text` binding. All four Stripe runtime variables passed the
  presence/format checks. Jotform and GA4 bindings matched their expected
  names/types and repository variables. `SUBMISSION_DEDUPE` is still class
  `SubmissionDedupe`, namespace
  `1bc58ac5fcb24a1dbe7cf9bc756a504b`; compatibility date remains
  `2025-01-01` and migration tag `v1`.
- **Exact source difference:** the decrypted live-to-historical-baseline diff
  is one appended comment, `//# sourceMappingURL=index.js.map`. The pinned
  normalizer uses esbuild with `legalComments: none`, so this comment is
  removed and the report classifies the live bundle as `normalized_baseline`.
  This explains the byte mismatch against that baseline and is not itself an
  executable code change. However, that baseline is commit
  `3b79abfd3db73149e6d6c058459e27bba9de5156`, not the current approved
  release source. Comparing that baseline with current `main` shows material
  Worker changes across ten files, including the Stripe verifier, stricter
  payment/deduplication handling, updated product/GBP validation and runtime
  configuration. The live bundle normalizes to the older source, not the
  current approved Worker. Therefore `normalized_baseline` is not release
  equivalence: the live-source discrepancy remains a genuine blocker. The
  source-map file and mapping were not validated.
- **Additional binding:** the earlier preflight record identified
  `SING_THE_EASY_WAY_WORKER_RELEASE` as an unexpected plaintext binding. This
  run again reports an additional live binding, but deliberately does not
  expose its name or value. Existing evidence therefore cannot confirm that
  the current extra binding is that same name, nor confirm that the owner-
  reported plaintext removal is complete. Do not remove or overwrite it as
  part of this read-only preparation.
- **Usage model and version guard:** Cloudflare's [Wrangler deprecation
  documentation](https://developers.cloudflare.com/workers/wrangler/deprecations/)
  says `usage_model` no longer has an effect after Workers Standard Pricing
  rollout. The observed value `standard` is not, by itself, a production
  compatibility mismatch; the current repository config does not set it. The
  preflight correction in this branch treats `standard` as informational and
  retains a blocker for other nonempty/unknown values; it does not change
  production pricing. The stale static `79ba520c` version-prefix assertion is
  removed. The preflight still validates the full active version ID and
  requires the latest deployment to allocate exactly 100% to one version; it
  no longer compares that deployment with a historical hard-coded prefix.
- **Remaining preservation evidence:** the probe's successful domains read
  is not a complete route inventory; the earlier zone-route request returned
  HTTP 403 and must not be repeated unchanged. Existing screenshots establish
  only their visible route entries. Current complete route preservation is
  still unproven. The rollback candidate's retention, deployability, binding
  inheritance and Durable Object compatibility are also not freshly
  established. These remain prerequisites to inactive-upload readiness.

The corrected Stripe Secret and runtime variables remove the earlier
Stripe-binding blocker, but **inactive upload remains BLOCKED** by the live
Worker matching a historical pre-verifier baseline, the unresolved extra
binding identity, and incomplete route/rollback evidence. No upload, deploy,
rollback or traffic change was made.

## 9 December 2026 guard correction and rollback compatibility

PR #64 merged at `7a04e3c3918be68fc35454e5699b82d8472a9587`; its
Consultation-only event and Stripe verifier are the approved Worker source.
The exact-source guard had accidentally swapped the blob pins for
`worker/src/index.js` and `worker/src/dedupe.js`. The correction branch pins
their actual merged blobs and checks file modes in the earlier mapping-only
combination. A real-Git regression checks the approved tree and rejects
swapped blobs, an altered blob, a changed mode and an added Worker file. This
guard correction is not on `main` until separately reviewed and merged.

The preferred rollback candidate is the previously observed active version
`bd76b7ee-15b3-4805-8725-e588b1a8196d`, at 100%, with
`SUBMISSION_DEDUPE` namespace `1bc58ac5fcb24a1dbe7cf9bc756a504b` and
migration `v1`. It must be rechecked immediately before release for active
traffic, retention and deployability; a version ID alone is not rollback
proof. The approved Worker retains the same Durable Object class/migration,
but preserves existing SQLite data when code rolls back.

The historical baseline's dedupe store reclaims stale `pending` rows and
its GA4 error path releases claims for retry. An earlier delivery might
therefore be sent again after a rollback. It also treats new `dispatching`,
`delivery_uncertain` and `refund_reconciliation_required` states as generic
duplicates; its separate `generate_lead` dispatch can still run, and the old
code does not independently verify Stripe settlement and refunds. The newer
Worker fences uncertain deliveries and checks Stripe before each dispatch.
The unchanged database schema or namespace does not make these behaviors
rollback-compatible. A synthetic offline test compares the actual historical
and approved stores; it does not operate on production data.

**Activation remains blocked until there is a separately reviewed, deployable
fallback that preserves the newer verification, deduplication and uncertain-
delivery safeguards**, or a separately approved way to stop and drain all
booking deliveries safely, reconcile uncertain records, and keep deliveries
stopped for as long as the old code serves until safe code is restored. A
simple rollback to `bd76...` is not a safe automatic fallback. Do not pause or
replay webhooks, delete data, deploy fallback code or change traffic under
this preparation.

After the guard correction is merged and exact `main` passes the guard, an
inactive upload remains a separate authorization. Until the current active
version and its retention/deployability, binding preservation and safe
rollback plan are established, inactive-upload readiness remains blocked.
The owner reports workers.dev enabled and no custom domains or zone routes
listed; confirm no drift before an authorized upload.

```sh
cd worker
./node_modules/.bin/wrangler versions upload --keep-vars --strict --no-upload-source-maps
./node_modules/.bin/wrangler versions view <inactive-version-id>
```

Before any activation, privately compare the candidate's source, compatibility
date/flags, binding names/types and safe variable values, dashboard-managed
variables, extra plaintext binding, `SUBMISSION_DEDUPE` namespace and
migration, routes, workers.dev settings and unchanged production traffic.
`--keep-vars` preserves dashboard-only variables but configured variables can
still overwrite names; verify secrets and all bindings without printing
values. Do not invoke the version URL. After all comparisons and a safe
rollback/fallback plan pass, a separately authorized traffic shift would use
`./node_modules/.bin/wrangler versions deploy <inactive-version-id>@100`.
The supported rollback command
`./node_modules/.bin/wrangler rollback bd76b7ee-15b3-4805-8725-e588b1a8196d`
must not be used unless the incompatibilities above are first resolved and
rollback is separately authorized.

## 9 December 2026 fail-closed recovery candidate

The corrected guard from PR #65 is merged. At the start of this preparation,
`main` was `f0df17db77bde6ded5054ef913f4ff6a86f35979`; its Worker tree is
the same as the previously tested approved Worker. The historical active
version is not a safe automatic fallback after newer dedupe states are
created, as described above. Its older source is expected until the approved
replacement is deployed; it is not itself an inactive-upload blocker.

**Candidate recovery pause:** prepare a separately reviewed inactive
fail-closed version using `.github/release-fallback/index.mjs` and the
unchanged production `worker/wrangler.toml`. It exports the exact approved
`SubmissionDedupe` implementation and does not read or write its state.
`POST /jotform` returns HTTP 503 with `conversion_delivery_paused`, without
reading the request body, calling Jotform/Stripe/GA4, consuming a dedupe
claim, or reporting successful delivery. Other routes return 404 or 405.
The fallback never sends `booking_complete`, `consultation_booking_complete`,
or `generate_lead`. It does not record or queue submissions.

The fallback and the approved Worker share the existing `SubmissionDedupe`
class and `v1` migration; no namespace or lifecycle change is intended. This
does not prove Cloudflare will accept or preserve the binding in an uploaded
version. An earlier Worker invocation or Durable Object operation may still
be in flight during a version transition: the 503 guarantee applies only
after requests reach the fallback, not retroactively to prior dispatches.
Use Cloudflare deployment/DO monitoring and an approved drain/reconciliation
procedure; do not assume immediate global quiescence.

This is a conversion-**pause**, not a durable queue. Jotform's
[webhook documentation](https://www.jotform.com/help/245-how-to-send-submission-data-via-a-webhook/)
does not establish this form's failed-delivery retry or retention guarantees.
A 503 may leave conversions unreported. The booking/payment form is separate
from the webhook, but uninterrupted booking and payment behavior during
webhook failure has not been independently proven. Before any activation,
establish a durable, consent-aware record of affected submissions and a
reviewed reconciliation plan, confirm booking continuity and provider
failure behavior, and obtain separate owner approval. Do not promise
automatic retries or replay submissions as part of this preparation.

The alternative is a separately approved supported ingress stop-and-drain
mechanism that prevents all new deliveries, waits for in-flight work to end,
keeps deliveries stopped while unsafe historical code serves, and reconciles
pending/uncertain outcomes before restoring safe code. Its availability,
backlog retention and effect on bookings are not established. A bare traffic
block or Jotform webhook disablement is not a durable queue, and neither
approach is authorized here. The fail-closed version is only a possible
dispatch-suppression component; it is **not a complete recovery strategy**
without the independently verified booking inventory and approvals below.

After review and merge, verify the exact reviewed `main` commit and clean
working tree, and run the actual source guard against that commit. The guard
checks the approved `worker/` tree, not the separate fallback file: inspect
and pin the reviewed fallback source and bundle separately. Run `git rev-parse
HEAD`, `git status --porcelain` and `bash .github/scripts/check_approved_worker.sh
HEAD` from the repository root; stop unless HEAD is the separately approved
commit, the worktree is clean and the guard passes. Offline dry run, then only
under separate upload authority:

```sh
cd worker
./node_modules/.bin/wrangler versions upload ../.github/release-fallback/index.mjs --config wrangler.toml --dry-run --keep-vars --strict --no-upload-source-maps
./node_modules/.bin/wrangler versions upload ../.github/release-fallback/index.mjs --config wrangler.toml --keep-vars --strict --no-upload-source-maps
./node_modules/.bin/wrangler versions view <fallback-version-id>
```

Separately upload the approved primary version with the existing command in
the preceding section. Privately compare each uploaded version's exact code,
compatibility date/flags, Worker identity, bindings and safe variable values,
the extra dashboard-managed plaintext binding, `SUBMISSION_DEDUPE` namespace
and migration, routes and workers.dev settings. `--keep-vars` preserves
dashboard-only variables but does not prevent configured values overwriting
matching names; secrets are inherited according to the pinned Wrangler help,
not independently proven. Confirm active traffic remains unchanged. Do not
invoke version URLs, dispatch synthetic webhooks, or print secret values.

Only after all preservation, continuity, reconciliation and safe-fallback
gates pass and traffic activation is separately approved, deploy the approved
primary version using `wrangler versions deploy <primary-version-id>@100`.
If recovery is separately authorized, `wrangler versions deploy
<fallback-version-id>@100` can activate the pre-uploaded fallback; it is not
an automatic rollback or proof that in-flight deliveries are drained.
Monitor errors/traffic, retain the stopped interval and reconcile against
existing records. Restore a verified safe version only under separate
authority. Never automatically resend `delivery_uncertain` or `dispatching`
claims, and do not replay webhooks, change secrets or alter namespace data
under this preparation.

## 9 December 2026 recovery inventory and drain gates

The existing architecture has no durable webhook inbox. The primary Worker
re-fetches a submission from Jotform after receiving a webhook; the Durable
Object keeps per-submission conversion state, not an inventory of every
booking or rejected delivery. The 503 fallback does not read or retain any
submission. Neither it nor a new queue alone can recover a webhook that
never reaches the receiver and is not retried.

Jotform's [webhook guide](https://www.jotform.com/help/245-how-to-send-submission-data-via-a-webhook/)
documents a default five-second timeout; the guide does not state a
failed-delivery retry or retention guarantee. This is not proof that Jotform
never retries. Do not rely on any retry count, delay or eventual delivery.
[Jotform Tables](https://www.jotform.com/help/269-how-to-view-form-submissions/)
can display form submissions, but this form's completeness, access, retention,
consent/identifier fields and behavior during webhook failure are unverified.

**Recovery plan: BLOCKED pending an independently verified booking inventory.**
The least disruptive candidate is to maintain bookings in Jotform while
conversion dispatch is paused, then reconcile an independently retained,
complete submission/payment inventory against existing evidence. This does
not require relying on webhook retries or promising conversion backfill. It
is viable only after the owner confirms the actual form's booking continuity,
retention, authorized read-only access and complete interval enumeration,
including delayed/edited submissions and pagination. If those properties
cannot be established, a conservative alternative is to stop new booking
intake at **every** reachable entry point under separate authority; this
interrupts booking and must not be presented as uninterrupted service.
Stopping an on-site link alone cannot establish that the direct form is
unreachable. No form, route, setting or traffic change is authorized here.

The current Worker has no complete in-flight request inventory and no
read-only Durable Object state endpoint. `claim()` is not a read-only probe:
it can change stale `pending`/`dispatching` rows to `delivery_uncertain`.
Cloudflare [invocation logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)
can be sampled or incomplete; aggregate `sent` does not identify every
event's outcome. Cloudflare documents [no fixed HTTP wall-time limit while
the client remains connected](https://developers.cloudflare.com/workers/platform/limits/),
so the two-minute dedupe TTL, Jotform's timeout, or a quiet dashboard alone
does not prove all earlier invocations or subrequests completed. If the
necessary complete inventory or per-event state cannot be established, hold
the affected interval for manual review; do not infer that a request or
conversion was never dispatched.

Preparation and recovery steps, only after each applicable owner approval:

1. **Before release approval:** validate the independent booking inventory
   and retention, its completeness across the incident interval, access to
   original consent and identifiers, payment/refund evidence and the
   fallback's binding preservation. Define a privacy-restricted incident
   ledger and a reviewed reconciliation procedure; do not treat analytics
   logs or HTTP 503 counts as a booking inventory. If any gate fails, do not
   activate the fallback or the primary version.
2. **Before an emergency traffic change:** obtain separate authorization for
   the exact previously uploaded, compared fallback version and record the
   transition time, active version/traffic and monitoring limitations. Route
   new webhook calls to the fallback only as authorized. It returns 503 and
   does not acknowledge, enqueue, or verify payments. In-flight work from
   the previous version can still complete; its true completion is not
   provable from a fixed delay or sampled logs.
3. **During the pause:** reconcile the independently retained booking and
   payment inventory over an overlapping interval, including records that
   may have been delayed, changed, refunded or missed. Separately identify
   `sent`, `no_consent`, `needs_review`, `pending`, `dispatching`,
   `delivery_uncertain`, and unknown outcomes only where supported by
   reliable evidence. Treat unknown or ambiguous states as held; never use
   a `claim` call to inspect them or automatically retry them. Keep
   `SUBMISSION_DEDUPE` and its data unchanged. A Worker `sent` or GA4 HTTP
   2xx is not proof of processed GA4 reporting.
4. **Before restoring safe code:** obtain separate authorization for the
   exact verified version, preserve bindings/routes/namespace and retain the
   full incident interval. Do not restore the historical Worker as an
   automatic fallback. Normal post-restoration delivery must continue to
   pass the existing consent, independent Stripe settlement/refund checks
   and Durable Object fencing. Never automatically resend `dispatching` or
   `delivery_uncertain` outcomes.
5. **After restoration:** any handling of missing conversions must be
   separately designed, reviewed and authorized, and only for records
   positively proven never dispatched; otherwise keep them unreported for
   manual review. Preserve consent and payment/refund verification. Google's
   [Measurement Protocol guidance](https://developers.google.com/analytics/devguides/collection/protocol/ga4/sending-events)
   limits backdating and warns that late events may not join or attribute as
   expected; do not promise a backfill or infer attribution.

Synthetic tests use an independently retained fake Jotform record to exercise
restored processing and duplicate fencing. They prove neither real Jotform
booking retention nor production retry behavior. No production recovery
operation, webhook replay, submission, or account change was performed.
