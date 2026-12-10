# Readiness decision

OWNER-SUPPLIED REPOSITORY CONTENT. **NOT READY TO SERVE; the owner reports the original campaign was deleted and no replacement exists. No advertising spend is authorized, and account spend is unverified.** Current repository `main` was checked at `a6ba80e3d87bb86ae6c67d4284624c65a80c167f`; repository code does not prove live website or account state. Matt's 10 December instruction authorizes one adult-focused campaign configuration saved paused/non-serving if account access permits, but does not authorize activation or spend. The available browser had no authenticated tabs and DNS lookup failed for Google Ads and the live landing page, so no account changes were made. The historical £10/day is not a current setting or launch authority.

## Current status — 10 December 2026

- **Consultation conversion:** `PREPARED`; not `CONFIGURED` or
  `PRODUCTION VERIFIED`. Recommend one standard Google Ads offline
  conversion import through the current Data Manager route, independent of
  Worker deployment. It remains blocked until an eligible separately
  consented click ID, authoritative paid conversion record/time and import
  mapping are verified.
- **GA4 event:** `consultation_booking_complete` remains a prepared Worker
  event, not production-verified or imported to Ads. It is not a prerequisite
  for offline paid-revenue reporting or the recommended Ads import.
- **Replacement campaign:** `PREPARED` offline; not configured or created.
  The current browser/network access did not permit account inspection or
  setup. Account status and historical spend remain unverified; advertising
  launch and spend are explicitly unapproved.
- **Privacy and attribution:** Matt's controller publication decision is
  recorded in `docs/attribution-revenue-reporting.md`; it is not legal
  certification or authorization to activate attribution. Keep source
  attribution and advertising identifiers off until the distinct purpose,
  permitted click-ID persistence, paid-booking evidence and import mapping
  are verified.

## Offline implementation checkpoint

The current repository has no live tracking activation, Jotform field,
payment, GA4 or Google Ads account change from this preparation. `assets/js/attribution-source.mjs`
is a source-capture component connected in website source but disabled pending
privacy review and an appropriate consent decision; this change is not evidence
of deployment or production verification.
`assets/scripts/revenue-reconciliation.mjs` is an offline, synthetic-fixture
tested reconciliation utility. It does not establish live Jotform field
continuity, Stripe settlement, GA4 processing or Google Ads attribution.

The campaign remains blocked. Verified paid Consultation measurement,
Jotform hidden-field continuity, Ads import mapping and an enforceable spend
control remain owner-side external requirements.

PASS means the scoped evidence is sufficient, not permission to launch. FAIL means a known conflict with the stated requirement. BLOCKED means a required result cannot be established or used. REQUIRES OWNER EVIDENCE means live/account/owner proof is missing.

| Gate | Status | Evidence / resolution |
|---|---|---|
| 1. Repository authority and freshness | PASS | Fetched default `main` at `a6ba80e3d87bb86ae6c67d4284624c65a80c167f`; recheck it before any future account decision. |
| 2. Offer accuracy | PASS | Master context and current pages agree on £25/30-minute Consultation, £150/60-minute Private Vocal Coaching and £1,400 Programme; stale worker defaults conflict, see gate 13. |
| 3. Audience definition | PASS | Age 16+, parent/guardian purchases for 16–17; contemporary/popular, online; beginners not excluded. Ad-platform age targeting must not be assumed to implement this precisely. |
| 4. Landing-page message match | PARTIALLY VERIFIED | PR #69 is merged to `main`; current repository source for `https://singtheeasyway.com/lessons.html` contains the £25 paid Consultation CTA, 30-minute Microsoft Teams assessment, next-step recommendation and current £150/£1,400 prices. Live publication, rendering and device behavior could not be verified in this task. |
| 5. Booking-route correctness | PARTIALLY VERIFIED | Current repository source links the hero CTA to paid form `262622799830063`; no Jotform preselection is claimed. The separate General and Professional enquiry routes remain intact, and `book-online.html#consultation` remains the booking information page. Live form selection and route behavior remain unverified. |
| 6. Mobile and desktop destination requirements | BLOCKED | Local repository evidence/tests do not establish live layout, redirect, purchase selection or AdsBot accessibility. Validate the final page and booking CTA after the approved website release; do not make a test submission. |
| 7. Privacy and consent evidence | PARTIALLY VERIFIED | Matt's controller publication decision is recorded in `docs/attribution-revenue-reporting.md`; it is not legal certification or authorization to activate attribution. Separate advertising-purpose consent evidence and Jotform submission persistence remain unverified; keep attribution off. |
| 8. Keyword research | PARTIALLY VERIFIED | Matt reports that completed commercial research and December keyword research exist. Reuse the repository's existing eight primary exact, two phrase and five secondary exact candidates plus its negative research; the underlying deep-research report is not available in the repository or this session. Do not restart discovery or invent volume, competition or CPC. |
| 9. Keyword Planner forecast | BLOCKED | The December forecast is owner-reported but its export and authenticated Planner access are unavailable here. The exact no-campaign CSV import procedure is in the build sheet. Obtain/use the existing forecast where available; do not treat historical estimates as current or invent a CPC cap. |
| 10. Negative-keyword review | REQUIRES OWNER EVIDENCE | Every candidate is reviewed in CSV; Matt must approve individual exclusions and check query impact. No bulk application. |
| 11. Advert accuracy and character limits | PARTIALLY VERIFIED | The latest adult-campaign draft in the build sheet has 15 counted headlines and four counted descriptions within limits. Combinations, live offer and in-account Google review remain unverified. |
| 12. Google Ads policy review | REQUIRES OWNER EVIDENCE | Official policy screened; Google account-level review, destination and final ads remain unverified. |
| 13. Conversion implementation | PARTIALLY VERIFIED | Repository source contains the distinct `consultation_booking_complete` alongside all-service `booking_complete` and separate `generate_lead`; it is not production-verified. Recommend one standard Ads offline conversion import via Data Manager from verified paid-booking records with a separately permitted supported click ID. No GA4 or Ads action is configured. |
| 14. Live conversion verification | BLOCKED | No eligible post-release legitimate Consultation evidence is available in this review. This is a pending production observation, not a failed code test; do not create a booking or payment. |
| 15. GA4 and Google Ads linkage | REQUIRES OWNER EVIDENCE | Correct property, linkage, import and primary/secondary settings are not established. |
| 16. Attribution preservation | BLOCKED | The branch prepares latest-UTM handoff behind `BOOKING_ATTRIBUTION_ENABLED = false` and separate optional advertising identifiers. No proof of source/medium, consent-record adequacy, Jotform/payment continuity or Ads attribution. |
| 17. Budget containment | BLOCKED | Recommended preparation is £5 average daily for up to 14 days (about £70 nominal), with daily monitoring and a £35 pause trigger if no verified Consultation has processed. Daily budgets are not a £70 total cap; verify GBP billing and any required total-spend control before launch. The £2,000 amount is only a later staged ceiling, requiring separate approval. |
| 18. Billing review | REQUIRES OWNER EVIDENCE | Matt reports updating payment method; current account currency, billing status, tax and controls are not independently verified. Do not enter/change billing here. |
| 19. Campaign settings | REQUIRES OWNER EVIDENCE | Live interface, networks, location presence, assets, bidding, dates and total-budget compatibility not verified. |
| 20. Owner approval | PARTIALLY VERIFIED | Matt authorizes one paused/non-serving campaign configuration only. No activation or expenditure is authorized. |

## Exact next action

Restore authenticated browser access and working DNS for the Ads account and
live destination, then perform only the already-authorized paused/non-serving
campaign setup. Do not activate ads or spend; the conversion and launch gates
remain in force.

## 9 December 2026 offline checkpoint

Current repository authority is `main` at
`0fa1b356c679d68b6dc2072f36f018e7e3b59722`. No Google Ads or GA4 account was accessed
or changed, no event was dispatched, no conversion action was created, and no
campaign or spend exists. The £10/day figure remains historical planning only.

The Consultation-only conversion path must not use the unfiltered
multi-service `booking_complete` or `generate_lead`. The distinct
`consultation_booking_complete` event is implemented in the current draft
branch through the existing payment, consent, and deduplication path. It is
emitted only for `booking_type=consultation`, `value=25`, `currency=GBP`, and
the verified transaction ID. It is **not merged or deployed**. After
separately authorized release and end-to-end verification, mark only this
event as the GA4 key event, import it into the correctly linked Ads account,
and set only that verified action primary for the Consultation campaign.
Keep `generate_lead`, clicks, page views, and all-service `booking_complete`
separate and out of the campaign's primary goal. GA4's event editor cannot
modify server-to-server Measurement Protocol events. A Measurement Protocol
HTTP 2xx is receipt, not proof of processing; inspect processed GA4 reporting
and Ads attribution independently.

**Current campaign decision: BLOCKED; no spend is authorized and account spend is unverified.** Use the final destination `https://singtheeasyway.com/lessons.html`: the new first-screen CTA names the paid £25 Consultation and leads to the existing paid Jotform form while retaining Vocal Coaching SEO, fuller service information and testimonials. The owner-reported commercial research supports this selection, but its report is not accessible here. Reuse the existing keyword/negative/RSA materials; a December Planner forecast is owner-reported but unavailable for numerical use. The initial proposed experiment is £5 average daily for up to 14 days, about £70 nominal; this is not a hard cap. Pause at £35 if no verified Consultation has processed. The later £2,000 is a staged ceiling only, not authorized expenditure. Account currency, billing, budget controls, public destination and mobile behavior remain unverified. No live account, Worker or provider behavior is proven.

The Consultation-specific event has 82 passing Worker tests on the draft
branch, including payment/refund gating, consent, duplicate/concurrent
delivery, stale ownership, and uncertain GA4 delivery. This is offline
evidence only; do not mark/import it or claim production processing until the
code is merged and separately released, GA4 reports the event as processed,
and attribution and the correct Google Ads goal are independently verified.

## Latest offline implementation checkpoint — 10 December 2026

The existing draft branch now prepares separate optional choices for GA4
analytics, booking-source analysis and advertising identifiers. Legacy consent
records do not grant the new source or advertising purposes; advertising is
off by default. The `BOOKING_ATTRIBUTION_ENABLED` flag remains `false`. Draft
Privacy Policy amendments are in the branch with unresolved claims marked for
review; neither the policy nor consent changes are published. The owner
confirms the optional `booking_source_consent` field is configured on the paid
form; its URL value is not independent consent evidence, and submission
persistence has not been independently verified. There is no Jotform, Stripe,
GA4, Ads, Worker or campaign production change. The prepared handoff sends
only latest UTM values; first-source state is not in the confirmed Jotform
field mapping.

The existing report is still offline-only: it now requires explicit consent
evidence before attributing sources, preserves unknown fee/spend values, and
reports CPA only for matching verified spend and paid bookings. No live
revenue attribution is established.

**Campaign remains BLOCKED; account spend is unverified and no spend is authorized.** Reuse the eight existing keyword
candidates, phrase/exact review, negative list and RSA draft; do not restart
discovery. The final selected destination is
`https://singtheeasyway.com/lessons.html`, whose new hero CTA links to the
exact paid Jotform route `https://pci.jotform.com/form/262622799830063`.
Consultation preselection, mobile production behavior and consent/attribution
continuity remain unverified. The recommended single conversion method is
one standard Google Ads offline-conversion import through the current Data
Manager route, independent of Worker deployment. It remains blocked because
consent-model adequacy, click-ID persistence, authoritative conversion time
and import mapping are not established. The distinct GA4
`consultation_booking_complete` remains an unverified analytics event and
must not also be imported for the same booking. Do not use the all-service
event, `generate_lead` or click signals as a paid Consultation primary.
Never count one booking through multiple methods.

No budget is approved: the recommended first experiment is £5 average daily
for up to 14 days (about £70 nominal), with a £35 pause trigger if no verified
Consultation has processed. A daily budget is not a £70 cap; the monthly
limit for £5/day is £152 and the ordinary daily limit is £10. The £2,000
scenario is a later staged ceiling requiring separate approvals, not a
60-day commitment. Do not launch until the owner accepts the daily-budget
exposure or a compatible total-spend cap is verified.

Offline checks do not prove consent legal sufficiency, Jotform field
persistence, Worker deployment, Stripe revenue reconciliation, GA4 processing
or Google Ads attribution. Matt's separate privacy, measurement, budget,
destination and launch approvals remain required.
