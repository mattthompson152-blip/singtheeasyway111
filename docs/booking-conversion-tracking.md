# Booking conversion tracking and Consultation-only conversion

**Status: Consultation-only event is PREPARED in source; NOT CONFIGURED, LIVE-PROCESSED or PRIMARY in GA4/Google Ads, and NOT production-verified.** The existing `booking_complete` behavior remains the all-service paid event. Production Worker state and GA4 processing/attribution remain unverified. This document is technical reference, not authorization to modify production.

## Release status and exact gated sequence

`BOOKING_ATTRIBUTION_ENABLED=false` remains mandatory. Consent preference is
versioned and timestamped in a client-editable browser cookie; the Jotform
`booking_source_consent` value is also client supplied and its persistence is
unverified. Neither item alone proves informed consent. The privacy decision
record in `docs/attribution-revenue-reporting.md` states the exact evidence
adequacy question and the minimum gap if the reviewer finds the existing model
insufficient. ICO guidance does not prescribe a universal server-side receipt.
Do not add an endpoint, database, Worker, Durable Object, Jotform field or
identifier in a URL unless that review demonstrates a need and Matt separately
authorizes it. Keep source attribution unavailable to the revenue report
until the existing evidence model has been reviewed and the relevant
submission evidence is available; report source as unknown rather than
assuming consent.

The website's normal publishing mechanism is GitHub Pages from `main`/root
with custom domain `singtheeasyway.com`. The latest observed successful build
was for `eaa5562be897e11ccad71b162c891450d0ee6a3e`; Pages currently reports
HTTPS enforcement disabled. GitHub currently reports PR #69 `CLEAN`, with no
review requests or status checks; the rulesets query returned no rules, while
classic branch-protection details were inaccessible. The applicable mandatory
review/check requirements are therefore not established; do not invent an
independent reviewer requirement or bypass any rule that GitHub enforces at
merge time. A merge/publication still requires Matt's separate authorization.
The controller must document the privacy decisions relevant to the published
consent/policy wording; independent legal advice is not presumed mandatory.
HTTPS enforcement must be addressed through an authorized Pages settings
change and verified before advertising launch. The build SHA is a last known
publication reference, not proof that a rollback has been executed or tested.
A future rollback must use the protected `main` process to revert the specific
published change and verify the resulting Pages build; do not make a direct
provider or branch-protection change as part of this offline work.

1. **Controller decision:** Matt records lawful bases by purpose, determines
   which storage/access operations require consent, decides whether the
   browser and any persisted Jotform status provide proportionate evidence,
   and approves the exact consent/policy wording. He confirms only material
   provider facts used in that wording. Qualified advice may be obtained if
   needed; no independent legal sign-off is presumed mandatory.
2. **PR and publication authorization:** verify the current PR head and any
   actual GitHub-enforced rules/checks. Request an eligible reviewer only if
   a rule or owner asks for one. Matt separately authorizes merge/publication.
   Keep attribution disabled. Do not merge under the current no-merge
   authorization.
3. **GitHub Pages release:** after authorization, merge through GitHub's
   permitted process. Record the merge SHA as the rollback point, verify the
   Pages build completed for that SHA, and check the custom-domain mapping,
   public DNS, certificate/TLS and HTTP-to-HTTPS behavior from the public
   hostname. If HTTPS enforcement is still off, obtain authorization to enable
   it in Pages settings, then verify it; do not change production settings as
   part of this offline work.
4. **SEO and consumer journey:** verify robots directives, sitemap, canonical,
   indexability, structured data and page metadata; check the published
   `/lessons.html` Consultation offer, responsive/mobile layout, accessibility
   and paid CTA. Confirm the paid Jotform route remains separate from General
   and Professional Enquiries. Verify navigation to the form without
   submitting a booking or payment. If the route, price, service or HTTPS
   fails, stop Ads launch and use the recorded merge SHA for an authorized
   protected-process revert.
5. **Existing records and measurement:** using only authorized existing
   records, verify Jotform field persistence and reconcile PaymentIntent,
   £25 GBP Consultation, successful payment, timestamp, refunds/disputes and
   duplicate exclusion with Stripe. If no eligible record exists, mark this
   production proof pending; do not create a transaction. Confirm the correct
   GA4 property/stream and processed events independently; event receipt is
   not proof of processing.
6. **Attribution and conversion:** keep `BOOKING_ATTRIBUTION_ENABLED=false`
   until the controller's purpose/consent/evidence decision is documented and
   separately authorizes activation. For the recommended Google Ads Data
   Manager offline import, verify one supported click ID captured under the
   separate permission, correct conversion time/value/currency, transaction
   dedupe and exclusion of refunds/disputes. Import only the paid Consultation
   and do not also import the same booking from GA4.
7. **Campaign build and launch:** use the existing UK Search build, selected
   final URL, reviewed exact/phrase keywords, negatives and adult-focused
   RSA. Verify Search Partners/Display and automated expansion are off, UK
   presence targeting, billing and supported spend controls. Obtain Matt's
   explicit approval of the £5 average daily, up-to-14-day experiment and
   accept that this is not a hard £70 cap, or verify an approved total-spend
   limit. Create/configure only under separate authorization; keep paused
   until the conversion, route, budget and policy gates pass. Obtain separate
   launch approval, monitor spend/search terms/conversions daily, pause at
   £35 if no verified Consultation has processed, and stop for review by day
   14. The £2,000 scenario remains unapproved.

## Offline source-to-revenue implementation

The repository contains consent-aware source capture and synthetic-tested
payment reconciliation utilities:

- `assets/js/attribution-source.mjs` is included by eligible pages, but the
  new source capture and Jotform campaign handoff remain disabled by
  `BOOKING_ATTRIBUTION_ENABLED = false`. When prepared code is enabled after
  approval, UTM collection requires the separate booking-source choice;
  advertising click IDs require the separate advertising choice. Deployment
  and Jotform submission persistence are not verified.
- `assets/scripts/revenue-reconciliation.mjs` is a repeatable offline importer.
- `assets/scripts/test-revenue-reconciliation.mjs` uses synthetic identifiers.

No Jotform field, Jotform webhook, Stripe record, GA4 account or Google Ads
account was modified. The utilities do not prove live source continuity,
payment settlement or event processing.

The report command and schema are documented in
`docs/attribution-revenue-reporting.md`. Production reconciliation remains
pending authorized, legitimate post-activation records; there is no
customer-level export in the repository. Source/campaign labels require a
separate operator review for personal data in addition to independent
consent-evidence review.

`booking_complete` is recorded server-side for every mapped service only after verified paid Jotform submission (form `262622799830063`), once per Jotform submission ID and only with analytics consent. For a verified £25 GBP Consultation only, the Worker additionally emits `consultation_booking_complete` through its own Durable Object dedupe key and the same payment/consent/delivery safeguards. This Worker event is not production-verified and is not the selected Ads import dependency: the campaign pack recommends a single supported Google Ads offline conversion import via Data Manager after eligible click-ID consent/persistence and payment evidence are verified. Do not also import the same booking from GA4, and do not import all-service `booking_complete` as a Consultation goal. `generate_lead` remains a separate observation and is not another paid booking. Page loads (including `/thank-you.html`) never count. `pricing_viewed`, `book_online_click`, `consultation_selection`, `single_lesson_selection` and `development_programme_selection` remain secondary funnel events, not conversions.

## Hosting finding

The repo root has a `CNAME` (`singtheeasyway.com`) and no `wrangler.toml`, `netlify.toml`, `vercel.json` or `.github/workflows` at the root, so the site is a static GitHub Pages site. Cloudflare Pages Functions need Cloudflare Pages hosting and therefore are not compatible. The solution is a **standalone Cloudflare Worker** in `worker/`, on a `*.workers.dev` URL. No DNS, domain or website hosting change. (Inferred from the repository only; confirm in GitHub Pages settings.)

## Data flow

1. Visitor clicks a booking link to `https://pci.jotform.com/form/262622799830063`. `assets/js/main.js` rewrites the link's `href` at `mousedown`/`touchstart`/`keydown`/`contextmenu`/`click` (capture) so new-tab and middle-click carry the parameters too.
   - Booking-source permission is independent of analytics. Without it, no UTM capture or handoff occurs and previously decorated source fields are removed. A missing `bookingSourceAnalysis` property in an old consent record is false.
   - UTM handoff remains disabled by the code feature flag. With analytics consent and gtag loaded, existing `analytics_consent=1`, `ga_client_id`, `ga_session_id`, `ga_session_number` use the official `gtag('get', 'G-72QBZSZZBP', ...)` API when available, otherwise validated `_ga` and `_ga_72QBZSZZBP` cookies. Links are built synchronously; async `gtag` callbacks only refresh the cache.
   - A separate advertising choice, default off and not inferred from old `marketing` values, permits `ads_consent=1` and valid `gclid` / `gbraid` / `wbraid` from the URL, session attribution or eligible Google cookies. It does not enable UTM/source analysis.
   - Campaign values come from the landing URL; do not include personal or appointment information in them.
2. Jotform pre-fills hidden fields from the URL parameters. The visible form, payment flow and the parameter-free redirect to `/thank-you.html` are unchanged.
3. Jotform webhook -> `POST https://<worker-name>.<ACCOUNT_SUBDOMAIN>.workers.dev/jotform?token=<WEBHOOK_SECRET>`.
4. Worker: constant-time token check (401), POST only, takes only `submissionID` and `formID` from the payload, rejects a wrong form ID, never logs the payload.
5. Worker re-fetches the submission from the Jotform API and checks form ID, submission ID, status `ACTIVE`, and Jotform's payment-state screening. Jotform's Stripe control may report no payment status (observed on submission 6729640187423129100, 13 December 2026), so the screen rejects only a missing/unmapped Stripe control, a refund indicator, or any explicit or malformed non-paid status, and runs only after the Stripe verifier has passed; a missing status never substitutes for Stripe verification. The PaymentIntent is read once from the owner-verified path `JSON.parse(content.answers["13"].answer.paymentArray).transactionid`; it is a lookup key only. The merged verifier independently retrieves Stripe evidence and returns literal `true` only after all payment, capture, identity, amount, currency and refund checks pass. The production Worker remains unverified until a controlled release and runtime configuration are separately authorized and completed.
6. Product is read from the **verified submission** (the product field and/or payment block product names), never from client data, via the config map (`worker/src/config.js`, override with `PRODUCT_MAP_JSON`). The paid amount must equal the mapped value in GBP, otherwise `needs_review` and nothing is sent.

   | Booking Option | booking_type | value |
   | --- | --- | --- |
   | Consultation | `consultation` | 25 |
   | Private Vocal Coaching | `single_lesson` | 150 |
   | Development Programme | `development_programme` | 1400 |

   The owner verified these labels and values; `single_lesson` remains the event identifier for Private Vocal Coaching. The legacy Single Lesson label and Professional Coaching have no verified current mapping. Currency must be explicitly present as `GBP` with no conflicting currency. `PRODUCT_MAP_JSON` shape: `{"consultation":{"labels":["Consultation"],"booking_type":"consultation","value":25}, ...}`. An invalid override or one with an unverified label, type or value fails closed with `invalid_product_map`. Product IDs and the payment-status source still require validation against a genuinely paid submission before deployment.
7. Consent, decided server-side from the verified record's hidden fields:
   - `analytics_consent` != `1`: no GA4 event; outcome `no_consent` stored permanently.
   - `1` with valid `ga_client_id` and `ga_session_id` (and `ga_session_number` if present): `booking_complete` and `generate_lead` are sent via Measurement Protocol with the genuine `client_id`, and in event params `session_id`, `session_number`, `engagement_time_msec: 1`, `transaction_id` (submission ID), `booking_type`, `value`, `currency`, `form_id`, `conversion_location: "jotform_webhook"`. For `booking_type=consultation`, `value=25`, and `currency=GBP`, `consultation_booking_complete` is also sent with the same verified parameters and separate dedupe key. The MP `consent` object has `ad_user_data` / `ad_personalization` = `GRANTED` only if `ads_consent` = `1`, else `DENIED`.
   - `1` but identifiers missing/invalid: outcome `consented_missing_identifiers`, nothing sent. **No identifier is ever invented** (no client id hashed from the submission ID). The owner decides what to do with these; they appear in Worker logs as that outcome word.
   - No `user_id`, `user_data`, user properties, IP, user agent or geo override are sent.
8. Permanent dedupe: a SQLite-backed Durable Object (`SubmissionDedupe`, one object per key) gives an atomic claim. KV is not used because it has no atomic put-if-absent. Each event moves from `pending` to `dispatching` only after its final Stripe read; the atomic transition fences a stale owner from dispatching after another request marks that event uncertain. Terminal outcomes include `sent`, `delivery_uncertain`, `no_consent`, `needs_review`, and `consented_missing_identifiers`; a later refund observed for a previously sent paid event changes the booking event's outcome to `refund_reconciliation_required`. `generate_lead` uses `<submissionID>:lead`; `consultation_booking_complete` uses `<submissionID>:consultation`. These event claims are independent: uncertainty for one event prevents resending that event but does not erase another successfully sent event. Concurrent duplicate webhooks do not resend an event. A network failure, non-2xx response or stale `pending`/`dispatching` claim becomes `delivery_uncertain` and is not retried automatically: it may have reached GA4. This avoids automatic duplicate sends but may leave a conversion missing; reconcile manually without blindly replaying it. A `sent` outcome only means GA4 returned HTTP 2xx, not that it processed or attributed the event. Stored data: key, outcome, booking type, timestamp only.
   - Terminal outcomes (`no_consent`, `needs_review`, `consented_missing_identifiers`) are permanent by design. To reprocess one after fixing a mapping you must delete that Durable Object's data (Cloudflare dashboard) or ask for an admin endpoint to be added.
9. The Worker replies with `{"status":"..."}` only: `sent`, `duplicate`, `in_progress`, `no_consent`, `needs_review`, `consented_missing_identifiers`, the fixed `stripe_*` categories, `delivery_uncertain` (502), `invalid_product_map` (500), plus 4xx errors. Logs contain only a fixed outcome word and submission ID.

## Merged Stripe verifier (not deployed)

`worker/src/stripe.js` uses only server-side GET requests to Stripe's documented API:

1. `GET /v1/payment_intents/{id}?expand[]=latest_charge` retrieves the PaymentIntent and latest Charge needed to establish capture. It requires the returned PaymentIntent ID to equal the Jotform `transactionid` and requires the canonical `metadata.submissionID` on the returned PaymentIntent to equal the verified Jotform submission ID. Charge metadata is not accepted as a substitute; if it contains a submission-ID value, that value must agree or verification fails. This avoids assuming that metadata on one Stripe object is present on another. The verifier also requires `livemode` to match explicit runtime configuration, successful status, exact service amount in pence, `gbp`, `amount_received` equal to the expected amount and no remaining capturable amount. The expanded Charge must belong to the same PaymentIntent and show `paid`, `captured`, full `amount_captured`, and matching amount/currency.
2. `GET /v1/refunds?payment_intent={id}&limit=100` is followed through every `starting_after` page. At most 25 pages (2,500 records) are read; if Stripe still reports another page, evidence is incomplete and conversion is blocked. Successful refund totals must agree with the Charge's `amount_refunded` and `refunded` fields. A full refund, partial refund, pending/action-required refund, failed/cancelled refund, or conflicting evidence never qualifies as an eligible paid conversion.

All three approved service amounts are checked as integer minor units: Consultation 2500, Private Vocal Coaching 15000, and Development Programme 140000; currency must be GBP. The mapping is not inferred from the PaymentIntent amount: it must agree with the verified Jotform product selected by the existing product map.

The verifier has a five-second timeout per request, a 1.5 MB response limit, no automatic retries, and fixed non-sensitive result categories such as `stripe_authentication_failed`, `stripe_permission_denied`, `stripe_rate_limited`, `stripe_timeout`, `stripe_submission_mismatch`, `stripe_payment_processing`, `stripe_not_captured`, `stripe_refunded`, `stripe_partial_refund`, `stripe_refund_pending`, `stripe_refund_failed`, `stripe_refund_evidence_conflict`, and `stripe_refund_pagination_incomplete`. It does not log the API key, PaymentIntent ID, customer fields, Stripe response or exception text. The handler accepts only literal boolean `true`; false, a truthy object/string, an exception or an unknown category cannot dispatch.

Before each event dispatch, the Worker uses the existing independently verified Stripe result, claims that event's Durable Object key, rechecks payment/refund evidence, and atomically transitions the current claim from `pending` to `dispatching`. This prevents a stale owner from sending after a competing request fences that event as uncertain. The Consultation-specific event does not create another payment-verification pathway or migration. A refund discovered before a separate event dispatch, or on a later authenticated Jotform webhook, blocks dispatch or marks the prior booking event for `refund_reconciliation_required`; it never deletes or reverses a GA4 event and never resends an uncertain one. There is no independent Stripe refund webhook or polling job, so a later refund with no subsequent Jotform webhook still requires owner-controlled reconciliation. No accounting adjustment policy is inferred.

### Stripe production configuration (separate authorization required)

The adapter is disabled unless the following Cloudflare Worker bindings are present:

| Binding | Type | Required production value |
|---|---|---|
| `STRIPE_RESTRICTED_API_KEY` | Secret | Owner-confirmed Cloudflare binding for the dedicated restricted key; intended read-only PaymentIntent, Charge and Refund access. Account association and successful runtime authentication remain unverified. |
| `STRIPE_VERIFIER_ENABLED` | Plain-text var | `true` |
| `STRIPE_EXPECTED_LIVEMODE` | Plain-text var | `true` |
| `STRIPE_EXPECTED_ACCOUNT_ID` | Plain-text var | Exact `acct_...` account ID verified privately against the key and Jotform Stripe account |
| `STRIPE_EXPECTED_APPLICATION_ID` | Plain-text var (optional) | Exact `ca_...` Stripe application ID the owner privately confirms Jotform's Stripe integration sets on genuine payments. Must match `^ca_[A-Za-z0-9]+$`; never commit the value. If unset or invalid, every non-null `application` is rejected |
| `STRIPE_ACCOUNT_SCOPE_CONFIRMED` | Plain-text var | `true`, only after owner verifies the account binding |

The owner confirms the existing Cloudflare secret binding is named `STRIPE_RESTRICTED_API_KEY`; do not recreate or overwrite it. Never put its value in source, Wrangler vars, logs, Actions inputs or chat. The four plain-text variables still require private runtime confirmation. Production must use an `rk_live_` key whose mode matches `STRIPE_EXPECTED_LIVEMODE`; unrestricted `sk_` keys are rejected. The adapter sends no `Stripe-Account` header and does not support Connect routing. `on_behalf_of`, `transfer_data` and `application_fee_amount` are always rejected on the PaymentIntent and the latest Charge. `application` is accepted only when null or exactly equal (string or expanded object ID) to `STRIPE_EXPECTED_APPLICATION_ID` on both objects; any other value, or an unset/invalid variable, returns `stripe_account_scope_mismatch`. A genuine Jotform payment on 11 December 2026 was rejected solely because `application` was non-null. The allowlist does not prove account ownership, which still rests on the restricted key and the `STRIPE_EXPECTED_ACCOUNT_ID` attestation, and the application ID is never logged. It rejects conflicting Stripe account metadata when present.

Grant the key read access only to PaymentIntents, Charges (the expanded latest Charge), and Refunds; grant no write access or other resource access. The API calls are GET PaymentIntent retrieval with `expand[]=latest_charge`, plus `GET /v1/refunds` filtered by PaymentIntent with cursor pagination. Stripe's permissions reference is current but did not expose endpoint-to-dashboard permission labels in the available evidence; verify the exact labels privately in the key-creation UI before granting. Do not guess or broaden permissions.

The expected account ID and confirmation variable are an explicit deployment attestation, not a cryptographic account lookup. Standard PaymentIntent/Charge/Refund responses do not independently identify the owning account. Before configuration, the owner must privately verify the restricted key belongs to the exact Stripe account connected to the paid Jotform form. If that cannot be established, keep the verifier disabled. Matt supplied Dashboard evidence that the exact Jotform `submissionID` appears in metadata on the payment associated with the correct PaymentIntent; no transaction/customer values are recorded here. This confirms historical metadata presence but not the exact Jotform-specific API response shape. The runtime PaymentIntent response must contain canonical `metadata.submissionID`; Charge metadata is only checked for conflicts and cannot substitute. No live API request was made.

Stripe's restricted-key documentation describes read/write permissions per resource and recommends restricted keys. The owner states the dedicated key was created with intended **Read** access for PaymentIntents, Charges and Refunds and no intended write access. This authorization report is owner-confirmed, not independently tested; do not broaden permissions. No live Stripe API request or payment record was accessed for this implementation.

Official Stripe sources (publisher: Stripe; accessed 9 December 2026):

| Source | URL | Supports | Classification |
|---|---|---|---|
| Retrieve a PaymentIntent | https://docs.stripe.com/api/payment_intents/retrieve | Read-only PaymentIntent retrieval | Official API reference |
| PaymentIntent object | https://docs.stripe.com/api/payment_intents/object | `status`, `livemode`, `amount`, `amount_received`, `amount_capturable`, `currency`, `metadata`, and `latest_charge` fields | Official API reference |
| Retrieve a charge | https://docs.stripe.com/api/charges/retrieve | Charge capture and captured-amount evidence | Official API reference |
| List all refunds | https://docs.stripe.com/api/refunds/list | Refund filtering by PaymentIntent, page size and cursor pagination | Official API reference |
| Metadata | https://docs.stripe.com/metadata | Stripe specifies a one-time PaymentIntent-to-Charge metadata snapshot at Charge creation; this does not establish Jotform-specific runtime object contents | Official guidance |
| Restricted API keys | https://docs.stripe.com/keys/restricted-api-keys | Per-resource Read/Write/None permissions and restricted-key guidance | Official guidance |
| Authentication | https://docs.stripe.com/api/authentication | Restricted-key mode prefixes | Official API reference |

### Release, GA4 and campaign gates (preparation only)

- **Cloudflare release:** follow `worker/CONFIG_PRESENCE_DIAGNOSTIC.md` and `.github/cloudflare-worker-deployment-preparation.md`. The exact-source guard recognizes only the reviewed mapping/verifier/diagnostic Worker blobs; unrelated or altered Worker sources remain blocked. This correction pins the exact revised verifier blob and updates read-only preflight to expect the owner-confirmed Stripe secret name. The guard is not deployment authority. The known Worker route-list HTTP 403 remains unresolved; do not infer route absence or repeat that investigation. Before any separately authorized release, capture and compare the active Worker version, complete routes/custom domains, compatibility/runtime settings, all vars and secret binding names/inheritance (never secret values), Durable Object namespace identity and migration state, traffic/webhook routing, GA4 measurement configuration, and a retained deployable rollback version. Stop if anything is unknown or drifted. This change does not configure Cloudflare or deploy/migrate the Worker.
- **Stripe bindings and Durable Object continuity:** the owner confirms the `STRIPE_RESTRICTED_API_KEY` secret binding exists; its API functionality is not verified. The four ordinary-text variables still required are `STRIPE_VERIFIER_ENABLED=true`, `STRIPE_EXPECTED_LIVEMODE=true`, the privately verified `STRIPE_EXPECTED_ACCOUNT_ID=acct_...`, and `STRIPE_ACCOUNT_SCOPE_CONFIRMED=true`. Confirm their live presence without changing or exposing secrets before a separately authorized release. Keep the existing `SUBMISSION_DEDUPE` binding, `SubmissionDedupe` class, SQLite namespace identity, and migration state; this verifier adds no SQL schema migration. Never clear or replace existing dedupe storage. A rollback to old code may treat newer `dispatching` or refund-reconciliation outcomes as duplicates and leave them for manual review; it must not trigger automatic resends. Preserve a verified, deployable prior Worker version and recheck its routes/settings before any separately authorized rollback.
- **GA4 validation after release authority:** separately verify one `booking_complete` for each product with correct `booking_type`, exact GBP value and currency, and one additional `consultation_booking_complete` only for an eligible £25 GBP Consultation. Verify analytics consent, no event when consent is absent, no resend on duplicate webhook, and no GA4 dispatch for refund/verification failures. Keep `generate_lead` separate and never include it as another paid booking. A successful Measurement Protocol HTTP response is only API receipt; independently confirm actual event processing and the relevant reporting/key-event and Ads-link state in GA4. Preserve source/medium and session attribution only where observed; do not assume attribution from receipt. No GA4 production event was sent in this task.
- **Google Ads:** the original campaign was deleted; no replacement exists and spend remains £0. Before separate authorization to prepare and launch a replacement, verify that the sole primary goal is a Consultation-only verified paid conversion (not the multi-service `booking_complete` without a service filter and not `generate_lead`), values are accurate GBP, attribution/consent are proven, Search only is enabled with UK presence targeting and English, keyword match types and negative lists are reviewed, bidding is suitable for verified data, and mobile/desktop landing and booking routes match the offer. Independently verify a total-spend maximum, enforceable controls, billing, start/end/review conditions and campaign status. The historical £10/day figure is planning context only, not a current setting or spending authority; no replacement campaign, activation, billing change or spend is authorized.

## Runtime requirements not established by offline evidence

1. **Independent Stripe verification.** The verified Jotform path supplies a PaymentIntent identifier only. `isPaymentVerified()` checks Jotform-reported status/refund fields but is not independent Stripe evidence. The merged verifier checks settlement, capture, identity, amount, currency and refunds. Owner-provided Dashboard evidence confirms submission-ID metadata on the payment, but not its exact PaymentIntent API response location. Therefore the code requires canonical `metadata.submissionID` on the retrieved PaymentIntent; Charge metadata cannot substitute and any conflict fails closed. The code is merged but not deployed or configured with a production Stripe credential; the current production Worker remains unverified, and a Jotform status such as `COMPLETED` alone cannot dispatch a conversion.
2. **Product field unique name.** Confirmed by the owner as `bookingOptions` and set in `worker/wrangler.toml`; not defaulted in code. `PRODUCT_FIELD_NAME` must be set (see "Finding the Booking Options unique name"); without it the Worker returns `not_configured` and processes nothing. The product field value must be present in the verified submission and, if the payment block lists products, must agree with it; otherwise `needs_review`.
3. **Amount format.** Total is read from the payment block (`total`, e.g. `25.00 GBP`). If it can't be read the result is `needs_review`.
4. **API host.** `JOTFORM_API_BASE`: `https://api.jotform.com` (default), `https://eu-api.jotform.com` for EU-safe accounts, or your enterprise/PCI/HIPAA host if the account requires it (the form is on `pci.jotform.com`; use whichever host accepts your read-only key for this form).

## Finding the Booking Options unique name

In Jotform, open the form in the builder, click the Booking Options field, open its Properties (gear), then Advanced, and read **Unique Name**. Alternatively, call `GET <API host>/form/262622799830063/questions?apiKey=<read-only key>` and read the `name` of the question whose `text` is the Booking Options label. Use exactly that value (case-sensitive) as `PRODUCT_FIELD_NAME`. Do not guess.

## Settled payment evidence and remaining runtime requirement

Owner-supplied Dashboard evidence already established the correct PaymentIntent, Jotform form ID, `submissionID` metadata on the payment record, an associated Charge, and subsequent refunds. Do not request or repeat that evidence. It does not by itself prove the exact PaymentIntent API response shape: on any separately authorized runtime verification, the retrieved PaymentIntent must contain canonical `metadata.submissionID` matching the verified Jotform submission; missing or conflicting data fails closed. No live Stripe API request was made for this preparation.

## Google Ads attribution (investigation)

Sources I could consult were limited (the sandbox could not open developers.google.com directly), so **the points below marked "unverified" must be checked against the live docs before relying on them**:

- Google Measurement Protocol reference: <https://developers.google.com/analytics/devguides/collection/protocol/ga4/reference> and "Send events": <https://developers.google.com/analytics/devguides/collection/protocol/ga4/sending-events>.
- Supported and used here: `client_id`, `consent.ad_user_data`, `consent.ad_personalization`, event params `session_id`, `session_number`, `engagement_time_msec`, `value`, `currency`, `transaction_id`. Genuine `client_id` and `session_id` may help GA4 associate the event with the originating session, but source/medium and advertising attribution must be verified in the live property.
- **gclid / gbraid / wbraid in Measurement Protocol: not sent.** I could not confirm from official documentation that MP accepts them as event parameters, and the task rule is to send only what is officially supported. They are collected on the link and stored in Jotform only for the optional offline route below; the Worker ignores them and stores nothing extra.
- `consultation_booking_complete` may be verified as a GA4 key event after a separately authorized Worker release; it is not the selected Ads import dependency. Do not import the multi-service `booking_complete` as a Consultation goal; keep `generate_lead` separate and out of paid-Consultation goals. Measurement Protocol receipt does not prove processing or Ads attribution.
- **Recommended Ads path, not configured:** one standard Google Ads offline conversion import via the current Data Manager route, independent of the Worker. Use only a verified captured £25 GBP Consultation with a supported separately permitted Google click identifier, authoritative conversion time and stable transaction/order identifier; do not upload enhanced-conversion personal data. The current supported import route and fields must be confirmed from Google's template. Click-ID handoff, consent-model adequacy, payment evidence and account mapping remain unverified. Do not also import the same booking via GA4.
- **Timing limits:** MP `timestamp_micros` can backdate up to 72 hours (this Worker omits it, so events are stamped on receipt). MP events whose `session_id` is not in an active session window may not attribute to that session. Sending promptly on webhook receipt keeps the event as close to the session as possible. Hits for the real session may not appear in Realtime if the session has expired.

## Consent behaviour change (needs owner sign-off)

`assets/js/cookie-consent.js` now keeps three optional choices independent: analytics grants only `analytics_storage`; booking-source permission enables only the optional UTM purpose (currently feature-flagged off); advertising permission, default off, controls ad storage signals and click-ID handoff. Old records do not grant the new source or advertising permissions. A separate `bookingSourceChoiceMade` marker distinguishes an explicit source rejection from merely accepting analytics; records without this marker fail closed. Withdrawal denies the relevant signals, clears the corresponding session identifiers and cleans Jotform links. With activation separately approved, `booking_source_consent` is copied from the site's saved consent state as `granted` or an explicit `denied`; missing/legacy choices stay absent. The site removes any URL-supplied value before preparing the paid-form link. This field is metadata, not an authority to enable tracking or proof of informed consent. This is offline source only; `privacy-policy.html` contains draft amendments with human-review comments, and neither the consent interface nor policy changes have been deployed or legally approved.

## Jotform setup

1. Owner-confirmed existing hidden fields are `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `utm_id`, `gclid`, `gbraid`, `wbraid`, `analytics_consent`, `ads_consent`, `ga_client_id`, `ga_session_id`, and `ga_session_number`; do not recreate or alter them. The owner also confirmed `booking_source_consent` now exists exactly once on paid form `262622799830063` as an optional Hidden Short Text field with an empty default and URL prepopulation enabled. No direct Jotform inspection or submission-persistence verification was performed in this repository task.
2. The website's intended values are the exact strings `granted` and `denied`; because this is a Short Text field, treat missing, empty, malformed or any other value as no established permission. Do not change the field, its default, any existing unique name, payment logic, conditions, notifications or redirects.
3. The website may populate the field only from its own saved consent choice after the feature flag is separately enabled: `granted` only when booking-source analysis is currently allowed; `denied` only after an explicit saved rejection; omit it for no choice, legacy consent or corrupt consent. It must remove any incoming URL value and must never read the field as permission. A URL-prefilled value alone is not proof of informed consent.
4. For offline reconciliation, `booking_source_consent` must equal the exact string `granted`, and source attribution additionally requires a separate operator-supplied `booking_source_consent_verified: true` after the privacy-approved evidence model is applied to the available record. This verification flag is not a Jotform field and must not be copied from the URL or hidden field. Until the evidence model is approved and the record satisfies it, keep source/campaign attribution unknown. The configured status field does not itself establish that the choice was informed.
5. Settings > Integrations > Webhooks > add `https://<worker-name>.<ACCOUNT_SUBDOMAIN>.workers.dev/jotform?token=<WEBHOOK_SECRET>`.
6. Keep Thank You redirect `https://singtheeasyway.com/thank-you.html` with no parameters.
7. Confirm the payment gateway's status semantics and the product field's unique name (see assumptions).
8. Create a **read-only** API key (Account Settings > API) and confirm the API host.
9. Make sure the webhook fires for the submission only when payment completes, if the gateway allows. The Worker also verifies payment itself.

## GA4 setup

1. Admin > Data streams > the web stream > Measurement Protocol API secrets > create; use as `GA4_API_SECRET`.
2. After the new Worker version is separately released and the event is observed in the correct property, mark `consultation_booking_complete` as a GA4 key event for reporting if approved. The selected Ads method is a separate offline import; do not import the same booking through both methods. Do not use `booking_complete` as an unrestricted Consultation conversion, `generate_lead`, page views or thank-you events as paid conversions.
3. Validate payloads against `https://www.google-analytics.com/debug/mp/collect?measurement_id=G-72QBZSZZBP&api_secret=...` (the production endpoint returns 2xx even for bad payloads).
4. Verify in DebugView / Realtime.

## Environment variables

| Name | Kind | Notes |
| --- | --- | --- |
| `WEBHOOK_SECRET` | secret | long random string |
| `JOTFORM_API_KEY` | secret | read-only |
| `GA4_API_SECRET` | secret | MP API secret |
| `JOTFORM_API_BASE` | var | default `https://api.jotform.com` |
| `GA4_MEASUREMENT_ID` | var | default `G-72QBZSZZBP` |
| `JOTFORM_FORM_ID` | var | default `262622799830063` |
| `PRODUCT_FIELD_NAME` | var, REQUIRED | `bookingOptions` (confirmed by owner), set in `wrangler.toml`; no code default |
| `PRODUCT_MAP_JSON` | var, optional | see above |
| `STRIPE_RESTRICTED_API_KEY` | secret | Dedicated restricted key; owner confirms Cloudflare binding is configured; runtime validity is unverified |
| `STRIPE_VERIFIER_ENABLED` | var | Must be explicitly `true`; absent/false keeps all paid dispatch blocked |
| `STRIPE_EXPECTED_LIVEMODE` | var | Explicit `true` for live or `false` for test; must match key prefix and PaymentIntent |
| `STRIPE_EXPECTED_ACCOUNT_ID` | var | Expected `acct_...` identity; owner must confirm key/account binding |
| `STRIPE_EXPECTED_APPLICATION_ID` | var (optional) | Expected `ca_...` Jotform application; dashboard-managed, not committed |
| `STRIPE_ACCOUNT_SCOPE_CONFIRMED` | var | Must be explicitly `true` only after private owner verification of the account binding |

Secrets are set with `wrangler secret put` and never committed. `.dev.vars` is git-ignored.

## Deployment (not authorized)

Do not run `wrangler deploy` (the `deploy` npm script has been removed; use `npm run upload-version` for an inactive version only; it uses `--keep-vars` and deliberately omits `--strict`, which fails on dashboard-only variables; compare bindings with `wrangler versions view` before any traffic change) or configure credentials from this document. There is no Worker deployment workflow; the existing Cloudflare workflow is read-only. For any future separately authorized staged release, use the existing PR #50 preservation and rollback procedure in `.github/cloudflare-worker-deployment-preparation.md`. Preserve current routes, settings, bindings, Durable Object namespace/data and rollback capability; do not apply a Durable Object migration or change the Jotform webhook as a shortcut.

## Rollback (not authorized)

Do not delete the Worker or remove the Jotform webhook as a rollback shortcut. A rollback requires separate authorization and must follow `.github/cloudflare-worker-deployment-preparation.md`, using a currently verified retained version and checking routes, settings, bindings and namespace continuity. Rollback does not undo external events or Durable Object data changes.

## Tests

`cd worker && npm install && npm test` (Node `node:test`; real SQLite via `node:sqlite` behind the production Durable Object class; jsdom for the client link tests). Plus `python3 assets/scripts/check-site.py`.

## Production verification (blocked; no payment or event dispatch authorized)

Do not create a payment, refund, webhook replay or GA4 event under this preparation. After separate production-release authority, verify event receipt and processing, consent, deduplication, refund exclusion, GBP/service values and attribution using a specifically approved procedure that does not repeat settled payment tests. A GA4 HTTP 2xx alone proves neither processing nor Ads attribution. Until then, production conversion tracking is not verified and Google Ads remains unready.
