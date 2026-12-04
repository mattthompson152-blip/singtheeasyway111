# Conversion and prelaunch gate

OWNER-SUPPLIED REPOSITORY CONTENT. **£0 spend unless every gate passes and Matt separately explicitly authorises launch.** A named event or code file is not proof of live measurement. A `thank-you.html` view is only a receipt-page view, not payment or confirmed appointment.

## Measurement hierarchy

| Action | Proposed treatment | Required distinction |
|---|---|---|
| Completed paid Consultation / `booking_complete` | One service-specific primary, **only after verification** | Verified paid Consultation, exactly once per real booking, `booking_type=consultation`, value 25, GBP and appropriate consent. Existing event covers multiple products; do not import all-service events as Consultation-only without a verified filter/separate action. |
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

`generate_lead` is also sent by the Worker; ensure it and any duplicate native/imported action are not simultaneously primary for the same booking. GA4/Ads counting settings alone do not prove deduplication of events. Consent-denied bookings can remain valid business bookings without an analytics event; reconcile without inventing identities or counting them as observed conversions.

## Required external proof, not supplied

- [ ] Correct GA4 property and stream, with `G-72QBZSZZBP` matched to the actual property by Matt, not assumed solely from code; correct Ads account linked to that property and auto-tagging verified.
- [ ] Correct current Jotform paid form, booking product, status, amount and explicit GBP from actual payment evidence; no credentials or personal data shared in this pack.
- [ ] One controlled end-to-end **paid £25 Consultation** test, independently reconciled against owner payment and booking records; capture timestamps, redacted transaction reference, service, value, currency and consent choice.
- [ ] The actual GA4 `booking_complete` appears once with correct service, `25` and `GBP`; webhook redelivery/refresh/revisit does not duplicate it. Review the documented crash/retry dedupe window; observe Google Ads import and correct attribution when eligible rather than treating event receipt as attribution.
- [ ] Verify unpaid/abandoned booking sends no primary event; analytics-denied booking works without analytics event; test acceptance, rejection and withdrawal and inspect all consent signals. Current UI grants analytics only and keeps advertising denied; no consent change is authorised here.
- [ ] Verify current live worker configuration, payment status semantics, product map, hidden fields and event filtering. Current default £85/£700 differs from published £150/£1,400, and the code accepts absent payment currency while emitting GBP. Resolve only under separate authorisation.
- [ ] Verify source/medium and GCLID handling from ad landing through Jotform/payment to GA4 and Ads under the actual consent choices. UTMs and click IDs are **not proven** to survive. No advertising-consent grant or bypass is authorised.
- [ ] Confirm one primary Consultation-only conversion, correct Ads goal inclusion and counting, secondary observations and no double-counted `generate_lead` or duplicate import. Check account-specific import latency and evidence without claiming immediate reporting.
- [ ] Owner confirms separately how attended sessions, later services and revenue reconcile, without exposing personal data.

## Other prelaunch checks

- [ ] Landing and sitelinks meet strict consumer route separation; usable on mobile and desktop, crawlable and consistent with prices, policy, privacy and guardian rules.
- [ ] Dated Keyword Planner export passes all internal thresholds, after at most one documented refinement; negative decisions and RSA combinations reviewed.
- [ ] Google Ads policy and account settings verified: Search only, UK presence, English, networks off, automation off and proposed dates.
- [ ] Billing reviewed and an enforceable £70 total or equivalent independently verified for this Search campaign and bidding choice, including the owner's total financial exposure. The daily average and end date alone are not caps.
- [ ] Matt has reviewed the paused/non-published build and separately given explicit launch authorisation **after** every gate passes.

If any check fails or is missing: **no launch, £0 advertising spend**. Fixing protected systems, account settings or website content needs separate precise authorisation.
