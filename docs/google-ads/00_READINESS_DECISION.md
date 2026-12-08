# Readiness decision

OWNER-SUPPLIED REPOSITORY CONTENT. **NOT READY; keep the existing campaign paused; advertising spend remains £0.** Updated against `main` at `3b79abfd3db73149e6d6c058459e27bba9de5156`; repository code does not prove deployment or account state. Matt reports `Sing The Easy Way Controlled test` is paused with £10/day, updated payment method, no successful traffic and previous £0 spend; independent evidence is outstanding.

PASS means the scoped evidence is sufficient, not permission to launch. FAIL means a known conflict with the stated requirement. BLOCKED means a required result cannot be established or used. REQUIRES OWNER EVIDENCE means live/account/owner proof is missing.

| Gate | Status | Evidence / resolution |
|---|---|---|
| 1. Repository authority and freshness | PASS | Fetched default `main` at the SHA above; recheck it before any future decision. |
| 2. Offer accuracy | PASS | Master context and current pages agree on £25/30-minute Consultation, £150/60-minute Private Vocal Coaching and £1,400 Programme; stale worker defaults conflict, see gate 13. |
| 3. Audience definition | PASS | Age 16+, parent/guardian purchases for 16–17; contemporary/popular, online; beginners not excluded. Ad-platform age targeting must not be assumed to implement this precisely. |
| 4. Landing-page message match | BLOCKED | `book-online.html` describes the £25 assessment and contemporary/popular focus, but the page is a multi-service directory and device rendering is unverified. It names no explicit classical exclusion. |
| 5. Booking-route correctness | FAIL | Consultation CTA links to the correct form; General and Professional Enquiry links remain directly on the same page. This is a genuine competing-route risk, not evidence that a visitor has actually taken either path. Under the existing strict consumer-routing condition, the page is not approved. |
| 6. Mobile and desktop destination requirements | REQUIRES OWNER EVIDENCE | No authorised live browser, AdsBot, redirect or real form/device test. Repository markup is not live usability or policy proof. |
| 7. Privacy and consent evidence | BLOCKED | `privacy-policy.html:266` says analytics measures only route clicks and no payment event; current code includes other events and a proposed server-side paid event. Documentation describes a marketing toggle but UI always denies marketing. Live configuration and notice consistency need review. |
| 8. Keyword research | BLOCKED | Intent review only; no dated Keyword Planner export or screenshot-derived data found. No volume, competition or CPC is invented. |
| 9. Keyword Planner forecast | BLOCKED | No 14-day forecast for the stated settings. Run the initial plan and at most one documented refinement; see document 07. |
| 10. Negative-keyword review | REQUIRES OWNER EVIDENCE | Every candidate is reviewed in CSV; Matt must approve individual exclusions and check query impact. No bulk application. |
| 11. Advert accuracy and character limits | REQUIRES OWNER EVIDENCE | Counted recommended draft in build sheet; final owner and Google review, combinations and live offer remain unverified. |
| 12. Google Ads policy review | REQUIRES OWNER EVIDENCE | Official policy screened; Google account-level review, destination and final ads remain unverified. |
| 13. Conversion implementation | BLOCKED | Worker sends `booking_complete` and `generate_lead` for all mapped products, not a proven Consultation-only Ads primary. Defaults retain £85/£700; live override unknown. Missing payment currency can still result in emitted GBP. |
| 14. Live conversion verification | REQUIRES OWNER EVIDENCE | No end-to-end paid test, reconciliation, duplicate/redelivery, consent-denied or unpaid test supplied. |
| 15. GA4 and Google Ads linkage | REQUIRES OWNER EVIDENCE | Correct property, linkage, import and primary/secondary settings are not established. |
| 16. Attribution preservation | BLOCKED | Code passes selected consent-gated identifiers, not UTMs; advertising consent is denied by current UI. No proof of source/medium or Ads attribution through Jotform/payment. |
| 17. Budget containment | BLOCKED | £10/day is an average; 14 days implies £140 at that average, not £70. No verified enforceable £70 total control or equivalent, including billing/tax implications. Google says existing daily-budget campaigns cannot switch to campaign-total budgets. |
| 18. Billing review | REQUIRES OWNER EVIDENCE | Matt reports updating payment method; current account currency, billing status, tax and controls are not independently verified. Do not enter/change billing here. |
| 19. Campaign settings | REQUIRES OWNER EVIDENCE | Live interface, networks, location presence, assets, bidding, dates and total-budget compatibility not verified. |
| 20. Owner approval | REQUIRES OWNER EVIDENCE | No separate explicit launch authorisation. |

## Exact next action

Matt should provide the **single consolidated, redacted evidence bundle** in `07_MANUAL_IMPLEMENTATION_SEQUENCE.md`, including the no-spend Planner export. In parallel, decide whether to retain the recommended £70 maximum and approve a separately scoped remedy for the destination and measurement only after reviewing `08_TECHNICAL_REMEDY_PROPOSALS.md`. No launch or changes are authorised.
