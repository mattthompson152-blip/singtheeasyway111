# Readiness decision

OWNER-SUPPLIED REPOSITORY CONTENT. **NOT READY; the owner reports the original campaign was deleted, no replacement exists, and no advertising spend is authorized. Account spend is not independently verified.** The current preparation branch is based on `origin/main` at `eaa5562be897e11ccad71b162c891450d0ee6a3e`; repository code does not prove deployment or account state. The owner's current instruction supersedes older pack statements that an existing paused campaign remains. The previously discussed £10/day is planning context only, not a current setting, approved budget or launch authority.

## Current status — 10 December 2026

- **Consultation conversion:** `PREPARED`; not `CONFIGURED`, `LIVE-PROCESSED`
  or `PRIMARY` in GA4/Google Ads. No production event processing is evidenced.
- **Google Ads conversion action:** `BLOCKED`; no account action was created
  or inspected. Do not import the event until its processing and property
  linkage are independently verified.
- **Replacement campaign:** `PREPARED` in the manual build sheet only; not
  configured or created. No campaign was paused or made non-serving by this
  work. Account status and historical spend remain unverified; advertising
  launch and spend are explicitly unapproved.
- **Privacy evidence:** `BLOCKED`; the current browser cookie and Jotform
  status field are client supplied and no authorized independent,
  submission-correlated receipt path exists. Keep source attribution off.

## Offline implementation checkpoint

The current branch has added no live tracking activation, Jotform field,
payment, GA4 or Google Ads account change. `assets/js/attribution-source.mjs`
is a source-capture component connected in website source but disabled pending
privacy review and an appropriate consent decision; this change is not evidence
of deployment or production verification.
`assets/scripts/revenue-reconciliation.mjs` is an offline, synthetic-fixture
tested reconciliation utility. It does not establish live Jotform field
continuity, Stripe settlement, GA4 processing or Google Ads attribution.

The campaign remains blocked. Verified paid Consultation measurement,
Jotform hidden-field continuity, GA4/Ads linkage and an enforceable spend
control remain owner-side external requirements.

PASS means the scoped evidence is sufficient, not permission to launch. FAIL means a known conflict with the stated requirement. BLOCKED means a required result cannot be established or used. REQUIRES OWNER EVIDENCE means live/account/owner proof is missing.

| Gate | Status | Evidence / resolution |
|---|---|---|
| 1. Repository authority and freshness | PASS | Fetched default `main` at the SHA above; recheck it before any future decision. |
| 2. Offer accuracy | PASS | Master context and current pages agree on £25/30-minute Consultation, £150/60-minute Private Vocal Coaching and £1,400 Programme; stale worker defaults conflict, see gate 13. |
| 3. Audience definition | PASS | Age 16+, parent/guardian purchases for 16–17; contemporary/popular, online; beginners not excluded. Ad-platform age targeting must not be assumed to implement this precisely. |
| 4. Landing-page message match | BLOCKED | `book-online.html` describes the £25 assessment and contemporary/popular focus, but the page is a multi-service directory and device rendering is unverified. It names no explicit classical exclusion. |
| 5. Booking-route correctness | FAIL | Consultation CTA links to the correct form; General and Professional Enquiry links remain directly on the same page. This is a genuine competing-route risk, not evidence that a visitor has actually taken either path. Under the existing strict consumer-routing condition, the page is not approved. |
| 6. Mobile and desktop destination requirements | REQUIRES OWNER EVIDENCE | No authorised live browser, AdsBot, redirect or real form/device test. Repository markup is not live usability or policy proof. |
| 7. Privacy and consent evidence | BLOCKED | The unpublished branch prepares separate analytics, booking-source and default-off advertising choices, and draft changes to `privacy-policy.html`; neither is production evidence or legally approved. The owner confirms the optional `booking_source_consent` field is configured, but its URL-prefilled value alone is not independent proof of informed consent; submission persistence and independent consent evidence remain unverified. |
| 8. Keyword research | BLOCKED | Intent review only; no dated Keyword Planner export or screenshot-derived data found. No volume, competition or CPC is invented. |
| 9. Keyword Planner forecast | BLOCKED | No 14-day forecast for the stated settings. Run the initial plan and at most one documented refinement; see document 07. |
| 10. Negative-keyword review | REQUIRES OWNER EVIDENCE | Every candidate is reviewed in CSV; Matt must approve individual exclusions and check query impact. No bulk application. |
| 11. Advert accuracy and character limits | REQUIRES OWNER EVIDENCE | Counted recommended draft in build sheet; final owner and Google review, combinations and live offer remain unverified. |
| 12. Google Ads policy review | REQUIRES OWNER EVIDENCE | Official policy screened; Google account-level review, destination and final ads remain unverified. |
| 13. Conversion implementation | PARTIALLY VERIFIED | Repository source contains the distinct `consultation_booking_complete` alongside all-service `booking_complete` and separate `generate_lead`; it is not production-verified. No GA4 or Ads action is configured. |
| 14. Live conversion verification | BLOCKED | No eligible post-release legitimate Consultation evidence is available in this review. This is a pending production observation, not a failed code test; do not create a booking or payment. |
| 15. GA4 and Google Ads linkage | REQUIRES OWNER EVIDENCE | Correct property, linkage, import and primary/secondary settings are not established. |
| 16. Attribution preservation | BLOCKED | The branch prepares latest-UTM handoff behind `BOOKING_ATTRIBUTION_ENABLED = false` and separate optional advertising identifiers. No proof of source/medium, source-consent retention, Jotform/payment continuity or Ads attribution. |
| 17. Budget containment | BLOCKED | No replacement campaign or budget control exists to verify. The historical £10/day planning figure is not a hard daily limit or spending approval. Confirm the maximum total exposure and verify a compatible enforceable control, including billing/tax implications, before any future launch. |
| 18. Billing review | REQUIRES OWNER EVIDENCE | Matt reports updating payment method; current account currency, billing status, tax and controls are not independently verified. Do not enter/change billing here. |
| 19. Campaign settings | REQUIRES OWNER EVIDENCE | Live interface, networks, location presence, assets, bidding, dates and total-budget compatibility not verified. |
| 20. Owner approval | REQUIRES OWNER EVIDENCE | No separate explicit launch authorisation. |

## Exact next action

Obtain owner/privacy approval of the conservative consent wording and explicit
acknowledgement that the current architecture cannot produce independent
submission-correlated consent evidence. Keep PR #69 draft and attribution off
until that decision is recorded; no account changes, merge, publication,
activation or spend are authorized by this pack.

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

**Current campaign decision: BLOCKED; no spend is authorized and account spend is unverified.** Exact-match and phrase
keyword candidates, RSA copy, route candidates, and a proposed 14-day plan
with a £70 intended media-spend ceiling conditional on an enforceable total
budget are recorded in the existing preparation files. The current source landing
page still exposes separate General and Professional Enquiry routes, so
website sitelinks remain held pending a consumer-route and device review. Use
only the owner-specified PCI Jotform route as the booking URL candidate; its
Consultation preselection and attribution continuity have not been verified.
No Keyword Planner metrics or forecasts are available and none are invented.
Do not launch until service-specific conversion processing, consent,
deduplication, refunds, property/linkage, attribution, route quality, and an
all-in enforceable spending limit are independently verified and Matt gives
separate launch approval.

The Consultation-specific event has 82 passing Worker tests on the draft
branch, including payment/refund gating, consent, duplicate/concurrent
delivery, stale ownership, and uncertain GA4 delivery. This is offline
evidence only; do not mark/import it or claim production processing until the
code is merged and separately released, GA4 reports the event as processed,
and attribution and the correct Google Ads goal are independently verified.

## Latest offline implementation checkpoint — 9 December 2026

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
discovery. Proposed destination is the exact paid Jotform route
`https://pci.jotform.com/form/262622799830063`, but service preselection,
mobile experience and consent/attribution continuity remain unverified. A
one primary conversion method must be selected. If the Worker remains
unavailable, the independent alternative is one supported Google Ads offline
conversion import using verified paid Consultation records, a separately
consented and independently evidenced click identifier, and an authoritative
conversion timestamp. The current report does not prepare that upload or
establish the required timestamp, so it remains blocked. If the distinct GA4
event is released and processed first, that single GA4 import may be used
instead. Never count one booking through both methods.

Budget scenarios are not approved: £70 over 14 days (£5/day arithmetic) or
£1,000 per month for about two months (£32.89 average daily using 30.4
days/month; £2,000 nominal total). Google Ads average daily budgets may spend
up to 2× on a day and have a monthly limit of 30.4× average daily budget;
ad scheduling does not reduce that limit. A daily average is not an
enforceable campaign total. Use a Search campaign total-budget control only
if available and verified in the live account; otherwise do not create the
campaign.

Offline checks do not prove consent legal sufficiency, Jotform field
persistence, Worker deployment, Stripe revenue reconciliation, GA4 processing
or Google Ads attribution. Matt's separate privacy, measurement, budget,
destination and launch approvals remain required.
