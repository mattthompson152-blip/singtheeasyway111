# Worker deployment preparation: not cleared

This is a review plan, not authority to upload, deploy, roll back, change
configuration, replay a webhook, or process a payment. Do not execute its
write operations without separate owner authorisation.

## Mixed-version release assessment

**Inactive upload and activation remain BLOCKED.** The current merged
`worker/` tree at `f0df17db77bde6ded5054ef913f4ff6a86f35979` matches the
approved tree at `7a04e3c3918be68fc35454e5699b82d8472a9587`. A controlled
version deployment can leave the booking webhook endpoint enabled; it does
not prove zero errors, complete webhook deliveries, or that all old requests
have finished. Do not introduce the draft 503 fallback as a booking-continuity
solution. The existing Durable Object namespace and migration `v1` must be
preserved; unchanged storage alone is not a transition or rollback guarantee.

The actual old and approved contracts are not safely interchangeable. The
old Durable Object lacks `/prepare-dispatch`; the new object lacks `/release`.
The historical Worker sends GA4 after `/claim` without another ownership
check, independent Stripe verification, or a mechanism to revoke an already
granted claim. The old object can grant a second claim for stale `pending` and
refresh its timestamp. If a new Worker receives that claim from the old object
and then calls `prepare-dispatch` after the object changes version, the new
object accepts the refreshed claim while the original old invocation can
still send. Both callers can therefore have permission to dispatch. A
synthetic test exercises the actual stores and shared SQLite state; it does
not assert that two production events were sent.

The old caller also releases claims after uncertain GA4 outcomes, and the old
object may reclaim pending work after rollback. New `delivery_uncertain`
states are not automatically reclaimed by the old store, but that does not
make rollback safe: other pending and in-flight work remains vulnerable.
Extending the new object's HTTP routes or retaining the same namespace cannot
fence an old invocation that has already obtained permission to send. A
gradual split increases mixed-version exposure; a 100% switch does not prove
old invocations have drained. Cloudflare documents [cross-version Durable
Object compatibility requirements](https://developers.cloudflare.com/workers/versions-and-deployments/gradual-deployments/with-durable-objects/)
even without gradual deployment. No fixed timeout or sampled-log quiet period
proves that every old invocation has stopped.

The smallest viable direction to investigate is a separately reviewed durable
ingress and reconciliation boundary, not a purported drop-in compatibility
patch: keep the booking form available; durably record every accepted webhook
before acknowledgement; hold dispatch through the cutover; and retain the
original submission/payment evidence and consent needed for review. Establish
that the supported routing mechanism covers the actual existing endpoint and
all ingress paths, including transition propagation, and that accepted
deliveries survive failures. A queue cannot recover a webhook never received.
Existing in-flight and ambiguous events must be quarantined, not automatically
replayed; prove non-dispatch before any individually authorized conversion.
The inventory, retention, routing and reconciliation requirements are not
verified, and this direction may require new infrastructure or separately
authorized endpoint changes. No change to the existing namespace or
migration is assumed necessary, but it is not proven unnecessary for the
complete design. Booking continuity is not established by this proposal.

Fail-forward recovery after a future separately approved cutover requires a
reviewed, deployable version retaining Stripe settlement/refund verification,
consent and uncertainty fencing, the same namespace and bindings, and an
independently verified booking/payment inventory. If a fault occurs, record
the affected interval and traffic; leave the booking form available where
verified; retain accepted intake and hold affected conversions. Under separate
authorization, switch only to the compared safe version and confirm endpoint,
traffic, bindings and namespace. Reconcile held records privately; never
automatically retry `dispatching`, `delivery_uncertain`, or unknown outcomes,
and do not treat HTTP 2xx as proof GA4 processed an event. If safe intake or a
safe version is unavailable, obtain separate incident authority; neither
historical rollback nor HTTP 503 is an established safe recovery. No such
recovery version or full intake boundary is currently proven.

The evidence and candidate commands below are historical and remain subject
to the stricter gates above. Do not upload, change traffic, replay webhooks or
modify production based on this document.

## Durable intake and reconciliation design gates

The existing SQLite-backed `SubmissionDedupe` namespace is a candidate store,
not an existing inbox. Its objects are currently keyed by submission/event and
provide no enumerable receipt inventory or receipt endpoint. A possible design
would use a separately named coordinator object in the same namespace and
`v1` class, with a separate SQLite receipt table. This avoids changing the
namespace or migration in the proposed design, but actual capacity, retention,
access controls and Cloudflare acceptance are not verified. Do not assume the
coordinator can safely handle production volume or that its receipt is the
complete Jotform booking record.

The candidate receiver must authenticate the existing webhook token and validate
the form and submission IDs before storing a minimal receipt, deduplicated by
form and submission ID. Its SQLite write must be durable before success is
returned; no GA4 call belongs on the acknowledgement path. Store no token,
secret, raw payment details or unnecessary form data. Bound storage and access,
and define retention and monitored recovery before activation. Cloudflare's
[SQLite storage documentation](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)
describes output gates for durable writes; they cannot protect a request which
never reaches the receiver. Failed acknowledgement does not establish that
Jotform will retry. An independent, complete Jotform submission inventory remains
necessary to identify missed intake.

The coordinator must expose a bounded, authenticated, paginated inventory and
keep receipt status separately from per-event dispatch status. A receipt is not
proof of payment or consent. Processing must re-read the authoritative Jotform
record and use the existing Stripe verifier for account, mode, amount, currency,
capture and current refund status. Before each eligible conversion, persist a
fenced `dispatching` transition; a crash before that transition can be reviewed
for safe resumption, whereas a crash after it is ambiguous. `dispatching`,
`delivery_uncertain`, and unknown outcomes must be held without automatic GA4
replay. A GA4 response does not prove reporting or attribution.

For a bounded, overlapping incident interval, reconcile a complete,
privacy-restricted inventory against Jotform, Stripe and reliable dispatch
evidence. Record these distinct facts without inferring one from another:

| Fact | Required evidence or action |
| --- | --- |
| Submission received | Durable receipt; also enumerate independent Jotform records to find missing receipts. |
| Payment verified | Current Stripe settlement, identity, amount and currency match the authoritative Jotform submission. |
| Payment refunded | Record current full, partial, pending or failed refunds for review; do not report refunded test payments as revenue. |
| Conversion eligible | Verified payment and original valid consent and identifiers, with no disqualifying refund or conflict. |
| Conversion dispatched | Durable dispatch evidence; do not equate transport acceptance with processed GA4 reporting. |
| Delivery uncertain | Send may have begun or its outcome is unknown; hold rather than retry. |
| Reconciliation required | Missing, conflicting, refunded or ambiguous evidence; retain for authorized manual review. |

Use explicit interval bounds, stable pagination and overlapping windows for
delayed or edited records. Preserve the source timestamps and review outcomes
without exposing identifiers in logs or artifacts. A missing receipt is not
proof that a conversion was never dispatched. Any backfill requires separate
authorization and positive evidence that dispatch never began; otherwise leave
the conversion unreported. The completeness, retention and accessibility of
this form's Jotform inventory and the availability of sufficient dispatch
evidence are not established.

Before any release, a separately reviewed cutover must establish all of the
following, in order:

1. Verify a supported ingress boundary for the exact existing workers.dev URL,
   including all direct paths and propagation, and durable receipt before
   acknowledgement. A route on a separately owned domain is not evidence that
   it can front this workers.dev hostname. If the existing URL cannot be
   covered, an endpoint change requires separate owner authorization and
   independent continuity proof.
2. Provide an independently enforced way to stop historical GA4 dispatch or
   prove every historical invocation with a granted claim has ended. The
   mechanism and its effect on in-flight requests are currently unproven.
   Maintain the boundary until the proof and reconciliation gates pass; an
   old caller does not consult the new object's fence before sending.
3. Keep newly received submissions in durable intake without conversion
   dispatch while the overlapping historical interval is inventoried and
   uncertain work is held. A fixed delay, dedupe TTL, sampled logs or a 100%
   version setting is not proof of a drain.
4. Separately approve and upload only an exact reviewed candidate, preserve all
   existing routes, bindings, secrets, `SUBMISSION_DEDUPE`, `v1` and traffic,
   use `--keep-vars`, and privately compare the inactive version. The current
   source guard pins the approved Worker tree; a changed Worker must be reviewed
   and explicitly approved rather than bypassing or silently repinning it.
5. Only after an independently verified transition and recovery plan, and
   separate traffic authorization, activate the compared version. Monitor
   intake, processing and errors; fail forward to a reviewed version that
   retains intake and the same safety gates. If no such version or independent
   dispatch boundary exists, stop and seek incident authority rather than
   deploy the 503 fallback or roll back to historical code.

No receiver, coordinator, dispatch boundary or reconciliation system is
implemented by this document. The historical object cannot accept the
proposed receipt protocol, and the historical Worker can bypass the proposed
new dispatch fence. Implementing or enabling only the new side would not meet
the stated transition guarantees. A Durable Object alarm is not a permanent
retry guarantee: Cloudflare documents [at-least-once alarms with limited
automatic retries](https://developers.cloudflare.com/durable-objects/api/alarms/);
recovery and monitoring must account for exhausted retries and never turn
uncertain conversion dispatch into an automatic resend.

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
