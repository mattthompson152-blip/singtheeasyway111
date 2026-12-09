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

## Proposed disclosure for review only

The following is not approved legal wording or a substitute for an informed
consent decision. It must not be published until reviewed against the final
consent controls and actual Jotform and payment-record practices:

**Consent interface:** “Booking-source analysis is optional. If you agree, we
use campaign details from the link you followed to understand which sources
lead to bookings and revenue. We temporarily store those details in this
browser tab and pass them to our Jotform booking form, where they can be
associated with your submission. You can book without agreeing. See our Privacy
Policy for details.”

**Privacy policy:** “With your permission for booking-source analysis, we may
use campaign parameters supplied in the link you followed, such as source,
medium and campaign. We store the first and most recent available values in
your browser's session storage and pass the most recent available values to
Jotform when you open the paid booking form. If you submit the form, these
values may be associated with that submission and used with verified payment
records to understand bookings and revenue by source. They are optional and
not needed to make a booking. You can withdraw permission using the applicable
settings; withdrawal clears the website's session attribution but does not
automatically erase information already submitted to Jotform. Provider
retention and deletion depend on their systems; contact us with a request
about your information. Advertising click identifiers require separate
permission and are not enabled by the current consent interface.”

The proposed interface would need a real choice, accurate settings and a
reviewed approach to existing consent records before enabling this feature.
The booking form, GA analytics identifiers and any future advertising
identifiers have distinct purposes and must not be described as necessary
booking data. Enquiry routes are not decorated by this implementation, so
enquiry-by-source measurement needs separate design and privacy review; the
proposed wording does not claim that it already exists.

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
