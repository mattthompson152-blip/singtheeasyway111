# Readiness decision

OWNER-SUPPLIED REPOSITORY CONTENT. **NOT READY; advertising spend must remain £0.** Evidence is pinned to `9211022f2c26da23e85323d3647eb5aa2c2e5397`; it does not prove the deployed site or external account state.

PASS means the scoped evidence is sufficient, not permission to launch. FAIL means a known conflict with the stated requirement. BLOCKED means a required result cannot be established or used. REQUIRES OWNER EVIDENCE means live/account/owner proof is missing.

| Gate | Status | Evidence / resolution |
|---|---|---|
| 1. Repository authority and freshness | PASS | Fetched default `main` at the SHA above; recheck it before any future decision. |
| 2. Offer accuracy | PASS | Master context and current pages agree on £25/30-minute Consultation, £150/60-minute Private Vocal Coaching and £1,400 Programme; stale worker defaults conflict, see gate 13. |
| 3. Audience definition | PASS | Age 16+, parent/guardian purchases for 16–17; contemporary/popular, online; beginners not excluded. Ad-platform age targeting must not be assumed to implement this precisely. |
| 4. Landing-page message match | BLOCKED | `book-online.html` accurately describes the paid assessment, but only positively names contemporary/popular and does not explicitly exclude classical/operatic. It links both excluded enquiry forms. See gate 5. |
| 5. Booking-route correctness | FAIL | The Consultation CTA points to the correct consumer form, but the same destination presents direct General and Professional Enquiry links. The instruction says consumer traffic must not enter either; direct availability cannot establish that guarantee. No alternate destination is approved. |
| 6. Mobile and desktop destination requirements | REQUIRES OWNER EVIDENCE | No authorised live browser, AdsBot, redirect or real form/device test. Repository markup is not live usability or policy proof. |
| 7. Privacy and consent evidence | BLOCKED | Policy and code exist, but documentation describes a marketing toggle while current UI always sets marketing false and denies ad consent; live behaviour and compliance need independent verification. |
| 8. Keyword research | BLOCKED | Intent review only; no dated Keyword Planner export or screenshot-derived data found. No volume, competition or CPC is invented. |
| 9. Keyword Planner forecast | BLOCKED | No 14-day forecast for the stated settings. Run the initial plan and at most one documented refinement; see document 07. |
| 10. Negative-keyword review | REQUIRES OWNER EVIDENCE | Every candidate is reviewed in CSV; Matt must approve individual exclusions and check query impact. No bulk application. |
| 11. Advert accuracy and character limits | BLOCKED | Candidates counted; several require revision or rejection. Neither policy acceptance nor safe combinations nor final selection is established. |
| 12. Google Ads policy review | REQUIRES OWNER EVIDENCE | Official policy screened; Google account-level review, destination and final ads remain unverified. |
| 13. Conversion implementation | BLOCKED | Code intends verified paid events for all mapped products, not a proven Consultation-only Ads primary. Worker defaults retain £85/£700; live override unknown. Currency may be absent from payment evidence and defaulted to GBP. Resolve separately, not here. |
| 14. Live conversion verification | REQUIRES OWNER EVIDENCE | No end-to-end paid test, reconciliation, duplicate/redelivery, consent-denied or unpaid test supplied. |
| 15. GA4 and Google Ads linkage | REQUIRES OWNER EVIDENCE | Correct property, linkage, import and primary/secondary settings are not established. |
| 16. Attribution preservation | BLOCKED | Code passes selected consent-gated identifiers, not UTMs; advertising consent is denied by current UI. No proof of source/medium or Ads attribution through Jotform/payment. |
| 17. Budget containment | BLOCKED | £5/day average is not a hard cap. No verified enforceable £70 total or equivalent, including any billing/tax implications. |
| 18. Billing review | REQUIRES OWNER EVIDENCE | Currency, charges, tax, payment method and spending limits in the account are unknown. Do not enter/change billing here. |
| 19. Campaign settings | REQUIRES OWNER EVIDENCE | Live interface, networks, location presence, assets, bidding, dates and total-budget compatibility not verified. |
| 20. Owner approval | REQUIRES OWNER EVIDENCE | No separate explicit launch authorisation. |

## Exact next action

Matt should first review the exposed enquiry links and decide on an authorised, evidence-supported consumer destination that meets the strict routing requirement; no page change is authorised here. Separately, if he chooses to perform a **no-spend** research step, use the primary rows of `02_KEYWORD_PLANNER_INPUT.csv` in Keyword Planner as described in `07_MANUAL_IMPLEMENTATION_SEQUENCE.md`, save a dated export and settings evidence, and apply the forecast gate. Neither action authorises a campaign or spending. Tracking, consent, attribution, budget and billing evidence remain independent prerequisites.
