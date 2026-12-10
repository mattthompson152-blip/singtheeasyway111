# Conversion and prelaunch gate

OWNER-SUPPLIED REPOSITORY CONTENT. **Conversion status: PREPARED, not CONFIGURED, LIVE-PROCESSED or PRIMARY. Campaign status: PREPARED offline only; not configured.** The owner reports the original campaign was deleted and no replacement exists. Matt's 10 December instruction authorizes one campaign configuration saved paused/non-serving if account access permits; it does not authorize launch or spend. No Google Ads account state or spend was independently inspected, and no account changes were made because authenticated browser access and DNS resolution were unavailable. A named event or code file is not proof of live measurement. A `thank-you.html` view is only a receipt-page view, not payment or confirmed appointment.

## Measurement hierarchy

| Action | Proposed treatment | Required distinction |
|---|---|---|
| `booking_complete` | Keep as the existing multi-service paid event; not a Consultation-only Ads primary | A raw import may include multiple services. Never use it as the Consultation goal without a verified service-specific filter. |
| `consultation_booking_complete` | Separate GA4 measurement candidate; not the selected Ads import | Must prove a successfully captured £25 GBP Consultation, analytics consent, unique transaction/submission correlation, refund exclusion and no duplicate. Current status: `PREPARED`; not `CONFIGURED` or production-verified. Do not import it to Ads if the same booking is imported offline. |
| `consultation_selection` | Secondary observation | Current repository event comes from the Consultation link click, not proven selection in external form. |
| Genuine form start | Secondary only if actually measurable and consented | No verified external form-start event established; do not invent one. |
| `book_online_click` / paid service click | Secondary observation | Link click, not booking or payment; current click events may have different coverage. |
| Page view, including thank-you | Not a conversion | No payment inference. |
| General Enquiry | Not this consumer campaign conversion | Separate information route. |
| Professional Enquiry | Separate; not this campaign conversion | Confidential professional route. |
| Attended Consultation | Separately reconciled business outcome | Owner booking/attendance records; not automatically proven by paid event. |
| Private Vocal Coaching booking | Separate downstream outcome | Verify actual service and current £150 price; not a Consultation primary. |
| Development Programme enrolment | Separate downstream outcome | Verify actual commitment and current £1,400 price; not a Consultation primary. |
| Attributed revenue | Separately reconciled reporting | Only after service, value, currency, consent and attribution are verified; never equate inferred revenue with paid Consultation count. |

`generate_lead` is also sent by the Worker for all mapped paid products, and `assets/js/main.js:249–267` defines a separate support-form `generate_lead` listener when its element exists; the current `contact.html` does not contain that element. Never use an undifferentiated `generate_lead` as this campaign's primary. Google documents that a custom goal can optimise secondary actions too, so merely marking calls or enquiries secondary is insufficient if included in a custom goal. Check campaign goal membership and fallback to account defaults. GA4/Ads counting settings alone do not prove event deduplication. Consent-denied bookings can remain valid business bookings without an analytics event; reconcile without inventing identities or counting them as observed conversions.

**Recommended single Ads primary:** one standard Google Ads offline
conversion action for verified paid Consultations, imported through the
current Data Manager route using an eligible Google click identifier
(`gclid`, `gbraid` or `wbraid` where supported), exact conversion time,
£25 GBP value, and a stable order/transaction ID for deduplication. Use no
enhanced-conversion personal data. This route does not depend on the Cloudflare
Worker or the GA4 Measurement Protocol event, but is currently `BLOCKED`:
the click-ID handoff and Jotform persistence are unverified, the consent-model
decision is pending, and there is no eligible verified paid record/import
mapping in evidence. Import only a captured, non-refunded, dispute-cleared
Consultation after matching it to the existing Jotform/Stripe evidence.

Do not also import `consultation_booking_complete` into Google Ads for the
same bookings. The distinct GA4 event remains a separate, unverified
measurement path; Worker deployment is not a prerequisite for offline
revenue reporting or the recommended Ads import. If the offline route cannot
meet the consent, click-ID, time, verification or deduplication gates, do not
launch; reassess the single GA4 import only after that event is production
verified and choose one method before configuring Ads.

Google says Analytics UI event modifications cannot modify server-to-server
Measurement Protocol events; do not assume a UI-only filter works. Exclude
all-service `booking_complete`, `generate_lead`, clicks and form starts from
the Consultation campaign's primary goal.

## Required external proof, not supplied

- [ ] Correct GA4 property and stream, with `G-72QBZSZZBP` matched to the actual property by Matt, not assumed solely from code; correct Ads account linked to that property and auto-tagging verified.
- [ ] Correct current Jotform paid form, booking product, status, amount and explicit GBP from actual payment evidence; no credentials or personal data shared in this pack.
- [ ] Use existing legitimate, owner-authorized paid £25 Consultation records where they provide adequate evidence; independently reconcile redacted booking/payment records, service, amount, GBP currency, status, consent and refunds. Do not request or create another booking/payment if existing records suffice. Any additional real payment would require separate explicit authorization and is not part of this preparation.
- [ ] The actual GA4 `booking_complete` appears once with correct service, `25` and `GBP`; webhook redelivery/refresh/revisit does not duplicate it. Review the documented crash/retry dedupe window; observe Google Ads import and correct attribution when eligible rather than treating event receipt as attribution.
- [ ] Verify unpaid/abandoned booking sends no primary event; analytics-denied booking works without analytics event; test acceptance, rejection and withdrawal and inspect all consent signals. The published UI's current behavior remains analytics-only with advertising denied; PR #69's separate consent choices are offline draft behavior, not production evidence.
- [ ] Verify current live worker configuration, payment status semantics, product map, hidden fields and event filtering. Current default £85/£700 differs from published £150/£1,400, and the code accepts absent payment currency while emitting GBP. Resolve only under separate authorisation.
- [ ] Verify source/medium and click-ID handling from ad landing through Jotform/payment to GA4 and Ads under actual consent choices. UTMs and click IDs are **not proven** to persist in submitted records. The prepared, unpublished cookie code separates booking-source permission from analytics and separate advertising permission; legacy records do not grant the new choices. The owner confirms `booking_source_consent` is configured, but its URL-prefilled value is only browser-reported status, not independent proof of informed consent. Verify submission persistence using authorized existing records where available and require separate evidence before source attribution. Do not repurpose `analytics_consent` or `ads_consent`.
- [ ] Confirm one primary Consultation-only conversion, correct Ads goal inclusion and counting, secondary observations and no double-counted `generate_lead` or duplicate import. Check account-specific import latency and evidence without claiming immediate reporting.
- [ ] Owner confirms separately how attended sessions, later services and revenue reconcile, without exposing personal data.

## Other prelaunch checks

- [ ] Use the selected final URL `https://singtheeasyway.com/lessons.html`. PR #69 adds a first-screen paid £25 Consultation CTA to the existing booking form while preserving its SEO page and service prices; the source is unpublished. Verify the deployed consumer journey, mobile behavior and HTTPS route after approved publication. Keep sitelinks off until each destination is separately route- and device-reviewed.
- [ ] Reuse the owner-reported December forecast if available. The export is not accessible in this session; if it cannot be retrieved from the owner's existing files, prepare a dated Planner forecast using the existing keyword list and the documented one-column upload procedure, without creating a campaign. Review negatives and RSA combinations.
- [ ] Google Ads policy and account settings verified: Search only, UK presence, Search Partners/Display off, automation off and proposed dates. Google removed campaign-level language targeting for Search in September 2026; do not require an English language control. Keep the ads and destination in English and verify the current interface.
- [ ] Matt explicitly approves the £5 average daily, up-to-14-day experiment and accepts that it is not a hard £70 cap, or a compatible enforceable total-spend control is independently verified. Monitor daily and pause at £35 if no verified Consultation has processed. The historical £10/day, duration, alerts and end date alone are not caps.
- [ ] After separate authorization to prepare it, Matt reviews the replacement campaign, approvals, settings, budget and goals and gives explicit launch authorization **after** every gate passes.

If any check fails or is missing: **no launch and no spend is authorized**.
Actual account spend has not been independently checked. Fixing protected
systems, account settings or website content needs separate precise
authorization.

## Release-dependent GA4 verification plan

This is a future validation plan only. No GA4 event, consent setting, property, stream, or account was accessed or changed.

| Validation | Required evidence |
|---|---|
| Paid event and service | `booking_complete` appears only after the Stripe verifier returns literal `true`; confirm `booking_type` is `consultation`, `single_lesson`, or `development_programme` and the matching GBP value is 25, 150, or 1,400. The Worker also emits a separately deduplicated `generate_lead`; it must never be treated as another paid booking. |
| Consent | Analytics-denied submissions produce no GA4 call. With analytics consent, confirm only the consented client/session identifiers are used. Advertising consent remains separate; no consent change or identifier bypass is allowed. |
| Refunds and test payments | Verify full, partial, pending, failed, conflicting, or unavailable Stripe refund evidence blocks dispatch. Refunds of Matt's test transactions are not revenue. Later refunds require reconciliation; no automatic GA4 delete/reversal is implemented. |
| Duplicate and uncertainty | Confirm concurrent and repeated Jotform deliveries do not duplicate `booking_complete`. A crash, timeout, non-2xx, or ambiguous GA4 response after dispatch begins remains `delivery_uncertain`; do not resend automatically. |
| API receipt versus processing | Record the Measurement Protocol HTTP result as transport/API receipt only. Separately verify actual event processing in the correct GA4 property and reporting/key-event surfaces after their normal processing delay. Do not equate 2xx, DebugView acceptance, or a Worker `sent` state with Ads attribution. |
| Attribution | Verify GA4 property/stream and Ads link, campaign tagging, consent and source/medium/session attribution from observed reporting. A Jotform submission or event receipt alone does not establish attributed source/medium; do not assume click IDs survive the journey. |

The current Worker event is multi-service. Google Ads must not import or optimize against an unfiltered all-service event as a Consultation-only goal. Before a campaign, require a verified Consultation-specific conversion or an officially supported, independently demonstrated filter. No event modification or Ads goal change is included here.

## Release-dependent Google Ads checklist

**Offline preparation:** ad copy and destination consistency can be reviewed without account changes. **Live-account evidence required:** conversion goals/import and counting, billing and spend controls, campaign targeting, current policy/status, bidding, Keyword Planner and campaign status. No replacement campaign currently exists; do not create or activate one without separate authorization.

- [ ] One trustworthy paid Consultation goal only; exclude `generate_lead`, clicks, page views, thank-you visits, and unfiltered multi-service `booking_complete`.
- [ ] Correct GBP value, consent behavior, source/medium, GA4 processing and Ads attribution independently verified.
- [ ] Search campaign only; Search Partners and Display disabled for the initial test.
- [ ] United Kingdom location targeting uses presence (people in or regularly in included locations), not presence-or-interest, if the control is available; confirm exclusions. Do not set Search campaign language targeting, which Google removed in September 2026.
- [ ] Aim at adults aged 18+ using current supported adult age ranges. Do not exclude age-unknown or other suitable adult groups without evidence. Do not claim every impression is verified 18+. The service remains available to ages 16–17 with parent/guardian purchase.
- [ ] Keyword match types, search terms and negative keywords reviewed; don't enable broad expansion or automated query matching without separate evidence and approval.
- [ ] Bidding method is suitable for the verified conversion volume; do not optimize toward an unverified or mixed goal.
- [ ] Daily and total spend controls, account billing, taxes/fees, campaign dates, end/review condition and spend reporting independently checked. The historical £10/day is planning context only; it is not launch authority or a hard cap. Do not assume a daily budget or campaign end date enforces a total ceiling.
- [ ] Mobile and desktop destination, prices, Consultation description, privacy/policy links, booking route and consumer/professional enquiry separation verified.
- [ ] A paused/non-serving campaign configuration is authorized by Matt's 10 December instruction if account access permits. It must remain paused until every gate passes and Matt separately authorizes launch. No automatic activation or spend.

Use the current Google Ads Data Manager offline-conversion import route,
not the retired/unsupported legacy upload route. The standard click-ID import
must use the current Google template and field validation; the minimum
evidence includes a supported click ID, conversion action, authoritative
conversion time, value/currency and a stable transaction/order identifier.
Jotform's `ads_consent` value is browser-reported and is not proof by itself.
Retain the explicit optional advertising choice, verify that the permitted
click ID persisted with the legitimate submission, and have the privacy
review approve the consent-evidence model before import. Import once only;
exclude the GA4 event for the same booking.

The exact owner-confirmed paid form route is
`https://pci.jotform.com/form/262622799830063`. The selected ad landing
destination is `https://singtheeasyway.com/lessons.html`, whose new hero CTA
links to that form. Jotform service preselection and live mobile behavior
remain unverified; do not infer them from link metadata. The PR's
`book-online.html#consultation` anchor remains available as a separate
booking-information page.

Neither budget is approved. The first proposed experiment is £5 average daily
for up to 14 days (about £70 nominal), with daily monitoring and a £35 pause
trigger if no verified Consultation has processed. An average daily budget
may spend up to 2× on a day and has a 30.4× monthly limit; the nominal 14-day
amount, alerts and manual pauses do not create a hard £70 cap. If Matt
requires an enforceable £70 maximum, verify a compatible total-spend control
in the account before launch or do not launch. The £2,000 amount is only a
later staged ceiling, requiring separate approval; it is not a 60-day
commitment.

No campaign or account operation is authorized by this checklist. Search
campaign-level language targeting was removed in September 2026; verify
current Search controls rather than looking for an English language setting.

## 9 December 2026 service-isolation recommendation

**No GA4 or Ads settings were changed.** Keep `booking_complete` as the
existing multi-service event with its existing fields:
`booking_type`, `value`, `currency`, and `transaction_id`. Do not import or
optimize against it as though every occurrence were a Consultation. The
distinct server-side event `consultation_booking_complete` has been
implemented in the current draft branch through the same payment, consent,
and Durable Object deduplication path. It is emitted only when the verified,
consented, deduplicated payment is explicitly
`booking_type=consultation`, `value=25`, and `currency=GBP`. Preserve the same
verified transaction identity and refund/payment safeguards. Do not add a
second primary action for the same booking.

After implementation and a controlled verification authorized separately:

1. Match the configured Measurement ID to the actual GA4 property and web
   stream; verify the Google Ads link and auto-tagging in both products.
2. Observe the distinct event in the correct property's processed event/key
   event reporting, and independently reconcile its service, £25 GBP value,
   consent choice, transaction deduplication, and refund exclusion to
   owner-controlled booking/payment evidence.
3. Keep the Ads primary on the selected standard offline-conversion import
   route. Do not import this GA4 event into Ads for the same booking. If a
   separately approved future decision replaces the offline route with GA4,
   first confirm the linked property's import settings and prevent overlap;
   never switch or double-count automatically.
4. Exclude all-service `booking_complete`, `generate_lead`, page views, clicks,
   and enquiry observations from this campaign's primary goal, including any
   custom goal that could optimize against secondary actions.
5. Distinguish event receipt from processing: the Measurement Protocol
   validation endpoint checks request structure; HTTP 2xx and Worker `sent`
   do not establish that GA4 processed or reported the event. Verify reporting
   after normal processing delay. Verify source/medium and Ads attribution in
   reporting; do not assume UTMs or click IDs survived the form/payment path.

This implementation is not merged or deployed and its event has not been
dispatched to GA4. Google's event editor cannot modify events sent
server-to-server through Measurement Protocol. Consent must remain the
existing gate; do not add production GA4 events, payments, refunds, webhooks,
or account changes under this preparation.
