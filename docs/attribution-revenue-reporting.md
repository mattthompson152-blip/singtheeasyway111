# Offline attribution and revenue reporting

## Status

**OWNER-SUPPLIED REPOSITORY CONTENT.** This document describes an offline
implementation only. No website deployment, Jotform change, Stripe change,
GA4 change, Google Ads change, Worker release or advertising spend is
authorised by this implementation.
No SharePoint website evidence was available in this session; no live provider
or production account evidence is inferred from that absence.

The existing website booking endpoint remains
`https://pci.jotform.com/form/262622799830063`. General and Professional
Enquiry routes remain separate and must not be changed or mixed into this
revenue path.

## Implemented offline components

- `assets/js/attribution-source.mjs` captures only the supplied
  `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`,
  `utm_id`, `gclid`, `gbraid` and `wbraid` values.
- It preserves first and latest source state in `sessionStorage` only after a
  distinct affirmative booking-source choice. Advertising identifiers require
  their own separate affirmative choice; neither analytics acceptance nor a
  legacy `marketing` value grants either new purpose.
- `assets/scripts/revenue-reconciliation.mjs` accepts authorised JSON imports
  containing Jotform submission metadata and Stripe payment state. It emits a
  reconciliation report with consent-gated source dimensions, fee-unknown
  states and verified-spend CPA only when a matching paid-booking count exists.
  It does not import raw customer fields.
- `assets/scripts/test-revenue-reconciliation.mjs` uses synthetic values only.

The website's shared script contains the paid booking handoff, but
`BOOKING_ATTRIBUTION_ENABLED` is `false`: new campaign capture and handoff are
inactive. Tests exercise the prepared path with synthetic opt-ins, not actual
visitor consent.
Existing GA4 click/session identifier handling remains separately gated by
analytics consent.
This is source-level behaviour, not evidence of deployment or production use.
**Activation blocker:** obtain an owner/privacy review of the consent basis
for retaining campaign parameters, passing them to Jotform and associating
them with submissions and payment records. Existing analytics consent was
collected without this new handoff being described. Do not enable the handoff until
appropriate disclosure and any required consent mechanism or renewed consent
have been separately approved, implemented and verified. Also review the
existing GA identifier handoff under the current disclosure.

## Existing current website attribution

The current consent manager loads GA4 only after analytics consent. The
offline interface now offers separate analytics, booking-source and
advertising-identifier choices; all are optional, and advertising identifiers
default off. Old consent records do not opt into either new purpose. The UTM
capture and Jotform source handoff remain disabled by the code feature flag.
If separately enabled after approval, only the latest permitted UTM values
would be sent to the paid Jotform form. A separately selected advertising
choice permits supported Google click identifiers; it does not grant
booking-source consent. Duplicate source parameters are rejected, not
combined. A new tagged arrival replaces the latest set rather than mixing
campaigns; a later untagged page keeps the latest known set. First and latest
are session-local.
No organic, referral or direct values are fabricated into URL fields.

On booking-source withdrawal, session attribution is cleared and decorated
booking links are cleaned without changing analytics consent or the booking
route. Advertising withdrawal removes stored click identifiers and decorated
click-ID fields, but cannot delete data already submitted to Jotform. Eligible
pages load the module before the shared
script's DOM-ready handler; if the module fails to load, the booking link
remains usable but UTM/session attribution may be absent. URL campaign values
are untrusted and may contain personal data; review safeguards and campaign
tagging practices before enabling, and do not put personal information in
campaign parameters.

## Proposed disclosure — PROPOSED FOR OWNER PRIVACY APPROVAL. NOT PUBLISHED.

The following owner-supplied drafts are proposals only. They are not approved
legal wording, do not change the live consent interface or published Privacy
Policy, and must not be published or used to activate the handoff before the
decisions below are resolved. The branch contains unpublished source changes
to the consent interface and draft copy in `privacy-policy.html`; neither has
been deployed or legally approved.

### Consent interface draft

Optional booking source tracking

With your permission, we use information from the link you followed to understand which marketing channels bring visitors, bookings and paying customers.

We may temporarily store this information in your browser and pass it to our Jotform booking form, where it can be associated with your booking and payment records.

This helps us understand which marketing activities generate genuine business.

You can book without agreeing to this tracking.

You can withdraw your permission through our cookie settings. Please see our Privacy Policy for further details.

Analytics is a separate optional choice. Accepting analytics does not enable booking-source analysis or advertising identifiers. Advertising identifiers are a third optional choice in Cookie Settings and remain off unless selected.

### Privacy Policy addition

Marketing Attribution and Booking Source Information

With your permission, Sing The Easy Way may collect marketing information contained in the link you followed to our website.

This may include campaign source, medium, campaign name and other campaign parameters.

We may temporarily store the first and most recent available marketing source information in your browser's session storage.

When you open our paid booking form, the most recent permitted information may be passed to Jotform.

If you complete a booking, this information may be associated with your submission and reconciled against verified Stripe payment records.

We use this information to understand which marketing activities generate enquiries, paid bookings and genuine revenue.

This tracking is optional and is not required to book a service.

Advertising click identifiers, including Google Ads identifiers, require a separate affirmative advertising choice and remain off unless selected.

You may withdraw permission through our cookie settings. Withdrawal clears the website's stored session attribution information but does not automatically delete information previously submitted to Jotform.

You may contact us regarding access to, correction of, or deletion of your personal information, subject to applicable legal requirements.

Further information about our service providers and data handling is provided elsewhere in this Privacy Policy.

## Proposed Privacy Policy amendments — owner/privacy approval required; not published

`privacy-policy.html` now contains draft additions in the existing sections.
Review comments mark unresolved legal and provider facts. These changes remain
unpublished and are not approved legal text. The existing valid wording should
be retained, and the published policy must not be updated until owner/privacy
review approves the copy and provider facts.

### Section 11 — Cookies and browser storage

> **Proposed, not published:** Google Analytics is optional and is enabled
> only after an analytics choice. Optional booking-source analysis is a
> separate purpose. If selected, supplied campaign parameters may be held in
> this browser tab's session storage; session storage is not a cookie and this
> implementation does not create an attribution cookie. Advertising
> identifiers are a third, separate optional choice and are off unless
> selected. The website does not load an advertising tag through this choice.

Confirm the live cookie inventory and actual duration before publishing; do
not describe session storage as expiring at a fixed time until verified.

### Section 12 — Your Consent

> **Proposed, not published:** Analytics, booking-source analysis and
> advertising identifiers are separate optional choices. Accepting analytics
> does not enable booking-source analysis or advertising identifiers.
> Previously saved consent choices do not grant either new purpose. You can
> change or withdraw each optional choice through Cookie Settings. Withdrawing
> booking-source permission stops future optional capture and handoff and
> clears the website's session attribution. It cannot remove information
> already submitted to Jotform or records held by other providers.

Privacy review must confirm the appropriate lawful basis and whether the
proposed wording and controls are sufficient. This proposal is not legal
approval or a claim that the current live banner has changed.

### Section 15 — Analytics, booking links and revenue reporting

> **Proposed, not published:** After analytics permission, website GA4
> measures the existing booking and enquiry link-click events; these clicks
> are not bookings or payments. Separately, if you choose booking-source
> analysis, supplied UTM source, medium, campaign, content, term and campaign
> ID values may be stored for this browser session. The latest permitted
> values may be passed only to the paid Jotform form. They are not added to
> General Enquiry or Professional Enquiry routes. If you complete a booking,
> the source values may be saved with the Jotform submission and matched
> offline, using the submission ID, to verified Stripe PaymentIntent, payment
> status, refund and service information for revenue-source reporting. Source
> values are not sent to Stripe by this reconciliation. This is not a website
> GA4 purchase event and does not guarantee cross-device attribution.
> GA4 conversion events and Google Ads conversion measurement are separate;
> no claim is made here that the live website records completed paid bookings
> in GA4.

The website's session-storage entry is cleared on withdrawal; the browser
controls its session lifecycle. Withdrawal cannot delete source values already
submitted to Jotform or records retained by Jotform, Stripe or other providers.
The current reconciliation reads Stripe data for offline matching and does not
send source values to Stripe. Do not claim the replacement Worker is deployed.
Confirm Jotform, Stripe, Google and other provider roles, retention, deletion,
processing locations and international-transfer details before publication;
these facts are not established in this repository. Do not promise a
retention period or provider deletion outcome without evidence.

The proposed UTM/campaign fields are distinct from booking-required contact,
service and payment information. The draft also does not authorize or enable
GA client/session identifiers, advertising conversions, or ad-account
configuration. Advertising click identifiers (`gclid`, `gbraid`, `wbraid`)
have a separate default-off choice. The current offline code offers that
choice, but the new UTM handoff remains disabled
(`BOOKING_ATTRIBUTION_ENABLED = false`) and nothing has been published.

### Outstanding owner/privacy decisions before activation

- Approve the purpose, lawful basis and actual consent model for collecting
  campaign parameters, storing them in session storage, and associating them
  with Jotform submissions and verified Stripe records. The new interface
  requires separate choices; old analytics/marketing records normalize the
  new choices to off.
- Resolve consent evidence at submission: `booking_source_consent` is not
  confirmed as added. The exact proposed form field is documented below; do not
  reuse `analytics_consent` or `ads_consent`. Even if configured, the
  URL-prefilled value is not independent proof of informed consent. A future
  activation needs separately reviewable consent evidence; no live form change
  is included here.
- Confirm what “temporarily” means in practice, the browser/session expiry,
  what happens to attribution after withdrawal, and the applicable Jotform and
  Stripe retention/deletion arrangements. Do not promise provider deletion or
  a fixed retention period without evidence.
- Approve safeguards for untrusted URL parameters, including avoiding or
  removing personal information accidentally included in campaign tags.
- Decide whether GA client/session identifiers remain in booking URLs and
  submissions under the existing disclosure; this proposal does not resolve
  that separate handoff.
- Approve the separate advertising-identifier purpose and wording before any
  publication or use; the prepared setting defaults off and is independent of
  analytics and booking-source permission.
- Decide whether enquiry attribution is in scope. It is not implemented by
  this handoff and is not established by the proposed wording.

Until these decisions, any necessary consent-control and published-policy
changes, independent consent evidence and production verification are
complete, keep the new handoff
disabled. The draft is not evidence that Jotform has saved attribution values,
that Stripe reconciliation has been run on live data, or that GA4 measures
completed bookings or revenue.

The existing booking link attribution does not prove Jotform or Stripe received
its source parameters. It is website JavaScript, not evidence of Jotform saved
configuration or GA4/Ads processed reporting.

## Jotform owner-side configuration

No Jotform configuration was changed by this repository work. The owner
confirmed that the six UTM hidden fields and the existing click-ID, consent
and GA identifier fields support URL prepopulation. The precise submission
field IDs and saved values have not been independently verified here.
The confirmed hidden-field list does not include a booking-source-consent
field. Do not recreate fields or repurpose `analytics_consent` or
`ads_consent`; that consent-evidence gap blocks activation until an
owner-approved persistence method is separately authorized.
The website's prepared handoff sends only the latest supported UTM values;
first-source state remains in browser session storage and is not included in
the current Jotform field mapping. Consequently, a first-source-to-payment
view is not production-available unless a separately approved data source or
form mapping is provided. No Jotform field or workflow change is authorized
here.

### Proposed `booking_source_consent` field contract — not configured

The field is **not confirmed as added**. If Matt or an authorized Jotform
operator approves the change, add exactly one Hidden Short Text field to paid
form `262622799830063` with unique name `booking_source_consent`, an empty
default, and only the values `granted` or `denied`. Do not change any
existing field name or add this field to either enquiry form.

The website feature remains disabled by default. After separate approval to
activate it, website code may set this field to `granted` only from its own
saved, affirmative booking-source choice, or `denied` only from an explicit
saved rejection. For missing, legacy or malformed preferences, omit it. The
website must strip any URL-supplied `booking_source_consent` value and must
never use a Jotform/URL value to change the consent state or start capture.
When permission is absent or denied, no optional UTM values are passed.

Even when populated, this hidden field is a record of the browser-reported
choice, not independent proof that informed consent was given; a URL value can
be tampered with. The offline reconciler therefore recognizes only the exact
`granted` value and additionally requires an operator-provided
`booking_source_consent_verified: true` backed by separate, independently
reviewable consent evidence. This verification property belongs only in an
authorized reconciliation import, not in Jotform or the URL. If no such
evidence exists, leave it false/absent and report source as unknown. Do not
replay, create a payment or modify the live form as part of this procedure.

Required hidden-field candidates:

| Candidate field | Suggested Jotform hidden-field name | Validated values |
|---|---|---|
| Source | `utm_source` | Exact supplied non-empty text, maximum 500 characters |
| Medium | `utm_medium` | Exact supplied non-empty text |
| Campaign | `utm_campaign` | Exact supplied non-empty text |
| Content | `utm_content` | Exact supplied non-empty text |
| Term | `utm_term` | Exact supplied non-empty text |
| Campaign ID | `utm_id` | Exact supplied non-empty text |
| Google click ID | `gclid` | Only with separate affirmative advertising permission |
| iOS Google click ID | `gbraid` | Only with separate affirmative advertising permission |
| iOS web click ID | `wbraid` | Only with separate affirmative advertising permission |

After separate website deployment approval, verify on desktop and mobile that
the existing form opens with the supported URL fields and inspect an
authorised existing submission for saved values where available. Do not
require a new booking or payment. Preserve `bookingOptions`, amounts,
PaymentIntent, notifications, conditional logic and redirect behaviour.

## Reconciliation

The deterministic match key is Jotform `submission_id` to one exact Stripe
PaymentIntent. Customer name is never used as a match key.

A row is included only when:

- submission and PaymentIntent IDs are unique;
- the selected service matches the known expected amount;
- Jotform and Stripe currency are GBP;
- Stripe status is `succeeded`;
- captured and received amounts equal the expected minor-unit amount;
- no dispute or full refund excludes the transaction;
- no conflicting evidence remains.

The report separately records:

- submission received;
- payment created/pending/failed/cancelled;
- captured/succeeded;
- partial or full refund;
- dispute;
- unmatched Jotform or Stripe record;
- duplicate submission or PaymentIntent;
- missing source;
- ambiguous source;
- amount/currency/service mismatch.

Refunded test payments are never customer revenue. A Stripe fee value is used
only when the import explicitly marks it `fee_verified: true`; otherwise fees
remain unknown. Aggregate
net-after-fee is `null` if an included fee is unknown, with known fee subtotals
and unknown counts kept separately. Source/medium, campaign, first/latest/
booking-session source and booking-date summaries remain distinct. Campaign
data is excluded from attribution without explicit booking-source-consent
evidence. The Jotform `booking_source_consent` value is only a URL-prefilled
copy of the website's choice, not proof by itself. Offline attribution also
requires an independently supported `booking_source_consent_verified: true`
on the reconciliation import; this is not a Jotform field and must never be
copied from the URL or hidden field. Until independent evidence is available,
source and campaign dimensions remain unknown. Google click IDs require
explicit advertising-consent evidence.
Advertising spend is used only when the import explicitly marks its amount
`verified: true`, and is joined to paid-booking counts only for a matching
platform, campaign and month. Unverified or missing spend and a missing
denominator are not reported as zero or zero CPA.

## Attribution model

The report distinguishes:

- first known source;
- latest known non-direct source;
- booking-session source;
- unknown or unattributed.

These are a booking reconciliation model, not a claim to replicate GA4 or
Google Ads attribution. A visitor found on TikTok and later arriving from
Google is assigned by the separately defined booking-session and source rules;
it must not be counted as revenue in both platforms.

## Revenue views

The reconciliation JSON provides platform, source/medium, campaign, service,
booking-date and week-start summaries, one transaction view and one exceptions
view. It includes cost per paid booking only where verified spend and a
matching paid-booking count are available. Unknown values remain `null`, not
zero.

No visitor, enquiry, booking-start or paid-booking count is fabricated. Synthetic
fixtures must remain explicitly labelled and never presented as business
performance.

## Google Ads

The existing campaign pack remains NOT READY and the original campaign is
deleted. The principal proposed conversion remains a verified
`consultation_booking_complete` or demonstrably filtered and independently
verified paid Consultation conversion. `booking_complete`, `generate_lead`,
clicks, page views and thank-you visits remain secondary or excluded.

No campaign, goal, budget, bidding or billing change is included.

| Scenario | Planning value | Status |
|---|---|---|
| Conservative test | £70 over 14 days; £5 average daily arithmetic | Not approved. Average daily budget can spend up to £10 on one day; official monthly spend limit is 30.4 × daily average (£152 for a full active month, subject to actual start/end dates). This arithmetic is not a £70 hard total cap. |
| Proposed experiment | £1,000 intended per month for about two months; £2,000 nominal total. £32.89 average daily maps to £1,000 × 30.4-day month; £33.33/day is only £2,000/60 days arithmetic. | Not approved. At £32.89/day, daily spend may reach about £65.78; Google’s monthly limit is about £1,000 per active month. Actual dates and billing interface determine exposure; a daily budget is not a two-month total cap. |

Google may spend up to twice the average daily budget on a day; the monthly
limit is 30.4 times that budget for most campaigns. Ad scheduling does not
reduce the monthly limit. Prefer the documented Search campaign total-budget
control only if it is available for this new campaign in the actual account
and its terms and billing scope are verified. If unavailable, do not
substitute alerts, manual pause or a daily average; keep the campaign
uncreated. See [Google Ads spending limits](https://support.google.com/google-ads/answer/10486637?hl=en)
and [Search campaign total budgets](https://support.google.com/google-ads/answer/15137812?hl=en).

Existing RSA candidates use up to 15 headlines of 30 characters and 4
descriptions of 90 characters. No CPC, search volume or conversion forecast
is asserted. The paid booking destination is
`https://pci.jotform.com/form/262622799830063`; final campaign URL approval
remains blocked on service preselection, consent, attribution, mobile and
destination verification. The principal proposed conversion is one
Consultation-only `consultation_booking_complete` GA4 import after Worker
release and processed-event proof; do not also import or upload the same
booking as an offline primary conversion. A supported Google Ads offline
import from verified Stripe records and consented click IDs is an alternative
only if the GA4 route is unsuitable, and requires separate implementation and
approval.

## Owner-side verification

This plan is future production verification, not evidence that any check has
passed. Do not send live events, create a payment or modify provider/account
settings under this preparation.

1. Match Measurement ID `G-72QBZSZZBP` to Matt's correct GA4 property and web
   stream; verify Consent Mode defaults and the actual published consent
   behavior. Do not infer the GA4 property ID from a Measurement ID alone.
2. Verify the approved existing Jotform field IDs and exact prefill/storage
   behavior for the paid route. Verify General and Professional Enquiry routes
   remain distinct. Do not ask for a new booking or alter the form.
3. Use only separately authorized existing Jotform and read-only Stripe
   evidence to reconcile the submission ID with one exact PaymentIntent,
   selected service, GBP amount received, successful status, refunds/disputes
   and duplicate references. Treat test refunds as non-revenue.
4. Verify acceptance/rejection/withdrawal and that source consent is retained
   with the record. The current field gap means this check cannot pass without
   a separately approved persistence method. Confirm first/latest source
   evidence; the current form mapping can receive latest UTMs only.
5. After a separately authorized Worker release, verify one
   `consultation_booking_complete` for an eligible paid £25 Consultation only,
   no duplicate, no unpaid/refunded event, and no claim from a thank-you view.
   Confirm event processing in the correct GA4 property after normal delay;
   HTTP 2xx or source-level tests do not prove processing.
6. Confirm the correct Google Ads account is linked, auto-tagging and
   attribution are evidenced, and only the single paid Consultation action
   is primary. Never import both GA4 and offline Ads conversions for one
   payment.
7. Reconcile source/medium/campaign, paid count, gross, refunds, net before
   fees, verified fees, spend and CPA against matched authorized records.
   Keep unknowns distinct from zero and do not claim perfect cross-device
   attribution.
8. Separately verify campaign billing, final URL and mobile experience,
   network/location/bidding/negative/asset/policy settings, supported total
   budget and stop rules. Obtain Matt's explicit spend and launch approval
   before any campaign or expenditure.

## Implementation delivery status

- **Implemented:** Offline consent, attribution, reconciliation, Privacy Policy
  draft and related launch-preparation documentation on
  `copilot/jotform-attribution-handoff-20261209`.
- **Tested:** 56 focused synthetic consent, attribution, reconciliation and
  client tests passed. Site validation checked 83 pages and reported two
  existing case-sensitive logo filename exceptions; `git diff --check` passed.
- **Committed and pushed:** Yes, on the existing branch and associated with
  draft PR #69.
- **Draft PR:** #69 remains open and in draft; its description was updated to
  reflect this implementation and validation.
- **Merged, deployed, production verified:** No. No live form, payment,
  Worker, GA4 or Ads settings were changed.
- **Blocked / outstanding approval:** Human owner/privacy review of the
  consent and policy wording, provider retention/deletion/location/transfer
  facts, and an approved way to retain booking-source consent with Jotform.
  The confirmed field mapping also lacks first-source persistence. Attribution
  stays disabled by default; campaign launch and expenditure remain
  unauthorized.
