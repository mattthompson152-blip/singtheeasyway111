# Offline attribution and revenue reporting

## Status

**OWNER-SUPPLIED REPOSITORY CONTENT.** This document describes an offline
implementation only. No website deployment, Jotform change, Stripe change,
GA4 change, Google Ads change, Worker release or advertising spend is
authorised by this implementation.

The existing website booking endpoint remains
`https://pci.jotform.com/form/262622799830063`. General and Professional
Enquiry routes remain separate and must not be changed or mixed into this
revenue path.

## Implemented offline components

- `assets/js/attribution-source.mjs` captures only the supplied
  `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`,
  `utm_id`, `gclid`, `gbraid` and `wbraid` values.
- It preserves the first and latest source state for a browser session using
  `sessionStorage`; it does not create marketing cookies. It requires analytics
  consent before source capture and requires separate marketing consent before
  click identifiers are retained.
- `assets/scripts/revenue-reconciliation.mjs` accepts authorised JSON imports
  containing Jotform submission metadata and Stripe payment state. It emits a
  privacy-safe reconciliation report and no raw customer fields.
- `assets/scripts/test-revenue-reconciliation.mjs` uses synthetic values only.

The website's shared script contains the paid booking handoff, but
`BOOKING_ATTRIBUTION_ENABLED` is `false`: the new campaign capture and handoff
are inactive. Tests exercise the prepared path with a synthetic opt-in to the
code, not an actual visitor consent. Existing GA identifier handling is separate.
This is source-level behaviour, not evidence of deployment or production use.
**Activation blocker:** obtain an owner/privacy review of the consent basis for
retaining campaign parameters, passing them to Jotform and associating them
with submissions and payment records. Existing analytics consent was collected
without this new handoff being described. Do not enable the handoff until
appropriate disclosure and any required consent mechanism or renewed consent
have been separately approved, implemented and verified. Also review the
existing GA identifier handoff under the current disclosure.

## Existing current website attribution

The current consent manager loads GA4 only after analytics consent and keeps
advertising consent denied. The prepared `assets/js/main.js` path would decorate
the paid Jotform link with supplied UTM values when analytics consent is granted;
it is disabled pending a decision on the additional purpose. Existing consent
state and validated GA4 IDs remain separate. Google click IDs are sent only
under the existing separate marketing-consent branch, which the current
consent interface does not grant. Duplicate source parameters are rejected,
not combined. A new tagged arrival replaces the latest set rather than mixing
campaigns; a later untagged page keeps the latest known set. First and latest
are session-local; only the latest supported values are sent to Jotform.
No organic, referral or direct values are fabricated into URL fields.

On analytics withdrawal the session attribution is cleared and decorated
booking links are cleaned. Eligible pages load the module before the shared
script's DOM-ready handler; if the module fails to load, the booking link
remains usable but UTM/session attribution may be absent. URL campaign values
are untrusted and may contain personal data; review safeguards and campaign
tagging practices before enabling, and do not put personal information in
campaign parameters.

## Proposed disclosure — PROPOSED FOR OWNER PRIVACY APPROVAL. NOT PUBLISHED.

The following owner-supplied drafts are proposals only. They are not approved
legal wording, do not change the live consent interface or Privacy Policy, and
must not be published or used to activate the handoff before the decisions
below are resolved.

### Consent interface draft

Optional booking source tracking

With your permission, we use information from the link you followed to understand which marketing channels bring visitors, bookings and paying customers.

We may temporarily store this information in your browser and pass it to our Jotform booking form, where it can be associated with your booking and payment records.

This helps us understand which marketing activities generate genuine business.

You can book without agreeing to this tracking.

You can withdraw your permission through our cookie settings. Please see our Privacy Policy for further details.

### Privacy Policy addition

Marketing Attribution and Booking Source Information

With your permission, Sing The Easy Way may collect marketing information contained in the link you followed to our website.

This may include campaign source, medium, campaign name and other campaign parameters.

We may temporarily store the first and most recent available marketing source information in your browser's session storage.

When you open our paid booking form, the most recent permitted information may be passed to Jotform.

If you complete a booking, this information may be associated with your submission and reconciled against verified Stripe payment records.

We use this information to understand which marketing activities generate enquiries, paid bookings and genuine revenue.

This tracking is optional and is not required to book a service.

Advertising click identifiers, including Google Ads identifiers, require separate permission and are not currently enabled through our website consent interface.

You may withdraw permission through our cookie settings. Withdrawal clears the website's stored session attribution information but does not automatically delete information previously submitted to Jotform.

You may contact us regarding access to, correction of, or deletion of your personal information, subject to applicable legal requirements.

Further information about our service providers and data handling is provided elsewhere in this Privacy Policy.

## Existing Privacy Policy consistency review — proposed corrections only

`privacy-policy.html` is unchanged. Before activating attribution, review and
update the published policy and consent interface consistently with the
owner-approved wording:

- **Section 11, Cookies:** the existing statement that Google Analytics loads
  only after analytics consent and that advertising/marketing cookies are not
  enabled remains accurate for the current implementation. Session storage is
  not a cookie, but its proposed use and the transfer of campaign parameters
  to Jotform are not described there. Explain the optional session-storage
  purpose without implying that new cookies are being created.
- **Section 12, Your Consent:** the existing interface offers an analytics
  choice and does not request marketing consent. That is not itself a distinct
  choice for booking-source attribution. Do not treat acceptance of analytics
  as consent to associate campaign data with a Jotform submission/payment
  record. Implement and explain a separate, meaningful attribution choice and
  withdrawal control if the approved basis requires consent. The policy must
  describe what withdrawal clears and that it cannot by itself erase data
  already submitted to Jotform.
- **Section 15, Analytics and booking links:** the statement that website
  analytics measures form clicks only and that no form completion or payment
  event is measured by the website remains important and must not be removed
  or contradicted. If approved, add a separate explanation that permitted
  campaign fields may travel with the paid Jotform link and, after submission,
  may be used in an offline reconciliation against verified Stripe records.
  Do not describe that reconciliation as a live GA4 purchase/completed-booking
  event or as current website revenue measurement. The draft's reference to
  “enquiries” must not imply enquiry-by-source tracking: this implementation
  does not decorate either enquiry route.

The proposed UTM/campaign fields are distinct from booking-required contact,
service and payment information. The draft also does not authorize or enable
Google Ads click identifiers (`gclid`, `gbraid`, `wbraid`), GA client/session
identifiers, advertising conversions, or ad-account configuration. Each has a
separate purpose and must be considered separately. The current website consent
manager explicitly denies marketing, and the new handoff remains disabled
(`BOOKING_ATTRIBUTION_ENABLED = false`).

### Outstanding owner/privacy decisions before activation

- Approve the purpose, lawful basis and actual consent model for collecting
  campaign parameters, storing them in session storage, and associating them
  with Jotform submissions and verified Stripe records. Decide whether this
  needs a separate choice from analytics and how existing consent records are
  handled.
- Confirm what “temporarily” means in practice, the browser/session expiry,
  what happens to attribution after withdrawal, and the applicable Jotform and
  Stripe retention/deletion arrangements. Do not promise provider deletion or
  a fixed retention period without evidence.
- Approve safeguards for untrusted URL parameters, including avoiding or
  removing personal information accidentally included in campaign tags.
- Decide whether GA client/session identifiers remain in booking URLs and
  submissions under the existing disclosure; this proposal does not resolve
  that separate handoff.
- Keep advertising click identifiers disabled unless their separate purpose,
  permission and consent control are expressly approved and implemented.
- Decide whether enquiry attribution is in scope. It is not implemented by
  this handoff and is not established by the proposed wording.

Until these decisions, any necessary consent-control and published-policy
changes, and production verification are complete, keep the new handoff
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

Required hidden-field candidates:

| Candidate field | Suggested Jotform hidden-field name | Validated values |
|---|---|---|
| Source | `utm_source` | Exact supplied non-empty text, maximum 500 characters |
| Medium | `utm_medium` | Exact supplied non-empty text |
| Campaign | `utm_campaign` | Exact supplied non-empty text |
| Content | `utm_content` | Exact supplied non-empty text |
| Term | `utm_term` | Exact supplied non-empty text |
| Campaign ID | `utm_id` | Exact supplied non-empty text |
| Google click ID | `gclid` | Only with separate owner-approved marketing consent |
| iOS Google click ID | `gbraid` | Only with separate owner-approved marketing consent |
| iOS web click ID | `wbraid` | Only with separate owner-approved marketing consent |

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

Refunded test payments are never customer revenue. Fees and refunds remain
unknown unless a verified balance-transaction or Stripe fee import supplies
them.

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

The reconciliation JSON provides platform, campaign, service and weekly
summary objects, one transaction view and one exceptions view. Marketing spend
is unknown unless a normalised spend import is supplied.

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
| Conservative test | £70 over 14 days, £5/day arithmetic average | Not approved; no enforceable total-spend ceiling is verified |
| Proposed experiment | £1,000/month for two months, £2,000 nominal total | Not approved; no live control or budget authority exists |

Daily averages are not hard caps. The exact campaign, account and billing
controls must be verified before launch.

## Owner-side verification

Before relying on live reporting:

1. Confirm Jotform hidden-field IDs and URL prefill behaviour.
2. Supply a redacted Jotform export and Stripe read-only payment/refund export.
3. Confirm the Stripe account, live mode, exact amounts and fees.
4. Verify GA4 property/stream, consent, processed events and Ads linkage.
5. Verify the exact paid Consultation conversion action and no duplicate import.
6. Decide and separately authorise campaign spend and an enforceable total
   expenditure control.
