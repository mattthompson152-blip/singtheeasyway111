# Current Marketing Project Status

**Status date:** 10 December 2026
**Repository evidence checked:** `main` at `a6ba80e3d87bb86ae6c67d4284624c65a80c167f`
**Use:** This is the single current marketing-status record. Read it before marketing or advertising work, then consult the linked evidence for detail. It summarizes repository evidence and owner-reported information; it is not authorization to change an account, publish, or spend.

## Overall status

**Google Ads: NOT READY TO SERVE. No advertising spend is authorized.** Matt reports that the original Search campaign was deleted. This session could not inspect the Ads account, so whether any replacement Search campaign exists is unknown.

Matt's 10 December instruction authorizes one replacement Search campaign saved paused/non-serving, but not activation or expenditure. The browser connection exposed only a blank `about:blank` tab, not Matt's authenticated Google Ads session. No account inspection or change was possible. Campaign inventory, billing, spend, settings, and policy warnings remain unknown. Matt reports an unfinished Performance Max draft with an asset group named `UK Consultation Search`; that is not evidence of a Search campaign and must not be continued, activated, or deleted.

## Completed work

- The Deep Vocal Coaching Acquisition Research is complete. Its source report is not present in this repository or available in this review. Preserve the existing recommendation to use `https://singtheeasyway.com/lessons.html` as the search destination, reuse the repository's existing keyword, negative-keyword, and RSA work, and do not restart discovery or invent forecast figures.
- The Google Ads preparation pack already records the candidate keywords, reviewed negative-keyword decisions, draft RSA assets, proposed campaign settings, evidence limits, and prelaunch gates. These are preparation materials, not an approved campaign or approved advertising assets.
- PR #69 is merged to `main` (merge commit `ce4f8e1`). The selected landing-page changes are in repository source. The latest successful Pages build recorded in the evidence pack is for `eaa5562be897e11ccad71b162c891450d0ee6a3e`, before the merge; no later publication or live-route verification is recorded. Treat deployment and live behavior as unverified.
- Offline conversion and attribution preparation is documented. No Google Ads or GA4 account configuration, production conversion processing, or attributable paid Consultation is established by the available evidence.
- The adult-focused campaign copy, controlled keyword/negative candidates and asset instructions are prepared in the latest section of `docs/google-ads/04_CAMPAIGN_BUILD_SHEET.md` and in `docs/google-ads/05_RSA_AND_ASSETS.csv`. They remain offline drafts; the account and live landing page could not be checked.

## Current decisions

- Continue the diagnosis-led positioning in `Project_Master_Context_v1.md`; use a paid Consultation as the acquisition offer, not free assessment or generic lead capture.
- The selected proposed landing destination is `https://singtheeasyway.com/lessons.html`; its hero CTA points to the existing paid form at `https://pci.jotform.com/form/262622799830063`. Live publication, mobile behavior, and Consultation preselection remain unverified.
- If separately authorized after all gates pass, use one UK Google Search campaign, Search-only, with controlled exact/phrase candidates and one paid-Consultation primary conversion. Reuse the existing research rather than broaden or restart it.
- The recommended Ads measurement route is one standard Google Ads offline-conversion import through the current Data Manager route, using a supported permitted click identifier, verified paid Consultation, authoritative conversion time, GBP value, and stable transaction identifier. Do not also import the same booking from GA4.
- Prepare an intended £70 media budget over up to 14 days, preferring a supported Campaign Total Budget. If unavailable, £5 average daily plus monitoring/pause controls is not a guaranteed £70 cap. No expenditure or £2,000 scenario is authorized.

## Current campaign configuration

**Not configured.** The owner reports no replacement campaign exists. No current campaign, budget, billing currency, account spend, or account-level control was inspected. The following are conditional preparation values only, not live settings:

| Setting | Prepared proposal |
|---|---|
| Campaign | `STEW | UK | Consultation | Search`; reuse a suitable paused Search campaign if found, otherwise create one only |
| Network and location | Google Search only; Search Partners and Display off; UK presence targeting |
| Audience | Target supported 18+ age bands; do not exclude age-unknown or other suitable adult groups without evidence. Platform age is inferred, not a guarantee. |
| Keywords | Existing exact/controlled-phrase candidates only; no broad match; all candidates remain provisional |
| Destination | `https://singtheeasyway.com/lessons.html`; live route/device behavior unverified |
| Conversion | One verified paid Consultation via the recommended offline-import route; currently blocked |
| Budget | Prefer a supported £70 Campaign Total Budget over no more than 14 days; if unavailable, £5 average daily plus daily monitor/pause controls, which is not a guaranteed £70 cap. No spend authorized. |

## Approved advertising assets

The new adult-focused RSA and asset candidates are prepared for this instruction but were not entered in an Ads account or policy-reviewed in Google's interface. Sitelinks remain held pending live destination and device review. Do not use client reviews as ad endorsements.

## Conversion measurement

**10 December 2026 diagnosis of Matt's own £25 Consultation test (not an advertising-acquired customer; excluded from genuine revenue and Ads conversions).** Evidence read from authenticated Jotform, Stripe, Cloudflare and GA4 sessions; limits stated.

- **Confirmed:** Jotform submission 23 (10 Dec 2026, Consultation, 25.00 GBP, `analytics_consent=1`, GA client and session identifiers captured). The matching Stripe PaymentIntent is £25.00 GBP and shows **Reversed**, with a full refund at 19:10 UK on 10 December; net retained £0. GA4 (`G-72QBZSZZBP`, "Arpeggio Music - GA4") holds no `booking_complete`, `consultation_booking_complete` or `generate_lead` for 1 Nov to 10 Dec.
- **Confirmed:** the Jotform webhook is configured to the Worker `/jotform` route. Retained Cloudflare Worker request logs show a POST to `/jotform` at 19:10:28 GMT on 10 December. The Worker ran (`outcome: ok`, no exception) and returned **HTTP 500**. Earlier POSTs on 8 and 9 December were also logged as errors.
- **Inference, not proven:** in the repository source, 500 is returned only for `not_configured` (missing Jotform API key, GA4 API secret or product-field name value) or `invalid_product_map`, both checked before payment verification. Secret and variable names exist in the dashboard, but values were not read, and the deployed version may differ from `main`. So the Worker most likely never reached Stripe verification, and the refund is **not** shown to be the reason no event was sent. Application-level log lines were not retained, so the specific 500 reason is unverified.
- **Refund exclusion:** the refund would independently exclude this transaction under the documented Stripe verifier, but that was not demonstrated for this event. Exclusion from genuine revenue and Ads conversions is by policy and is not dependent on the Worker.
- **Code correction:** none justified yet; the cause is a probable deployed-configuration problem, not an established repository defect. Nothing was replayed, created or changed.

**Prepared, not configured or production-verified.** The recommended offline Ads import is blocked until consent-model adequacy, eligible click-ID persistence, authoritative paid-booking/time evidence, and import mapping are established. A distinct `consultation_booking_complete` GA4 event is a separate prepared path, not production-verified, imported, or an Ads primary; do not double-count it with an offline import. Clicks, form starts, page views, thank-you visits, `generate_lead`, and unfiltered multi-service `booking_complete` are not paid Consultation conversions.

## Outstanding work and genuine blockers

- Preserve the controller publication decision recorded in `docs/attribution-revenue-reporting.md`; it does not itself authorize source-attribution activation or an Ads import. Keep attribution disabled until permitted click-ID persistence, paid-booking evidence and import mapping are verified for the distinct advertising purpose.
- Establish permitted click-ID persistence through the paid form, authoritative paid Consultation/time evidence, and the exact offline-import mapping using appropriate existing records; do not create a test booking, payment, or production event.
- Verify destination publication and desktop/mobile journey after an authorized release; confirm actual Jotform behavior without submitting a form.
- Obtain current account-side evidence for billing, campaign settings, currency, spend controls, conversion configuration, and any dated Keyword Planner export before considering setup.
- Verify the actual account, campaign inventory, billing, policy, budget controls and paused/non-serving status through the authenticated browser. No campaign was created or saved by this session.
- Verify the supported Campaign Total Budget option and GBP billing before saving a £70/14-day budget. No expenditure or activation is authorized.
- Conversion evidence/import, live destination/device behavior and account policy review remain required before any later launch.

The missing research report, Planner export, account evidence and production observations are evidence gaps—not permission to recreate research, infer values, or bypass a gate. The controller publication decision is recorded; advertising-purpose consent evidence and Jotform persistence for any attribution remain unverified.

## Deployed Worker finding (read-only Cloudflare check, 10 December 2026)

- The 19:10:28 GMT HTTP 500 ran Worker version `bd76b7ee` (Dashboard secret change, 9 Dec 18:20 UTC). Its code is the last Wrangler deployment of 13 Oct 2026, which predates every December repository change (Stripe verifier, Consultation-only event, price corrections, diagnostics). Those changes are merged but not deployed.
- The 13 Oct code has only one explicit 500: `not_configured` (empty `JOTFORM_API_KEY`, `GA4_API_SECRET` or `PRODUCT_FIELD_NAME`). It has no `invalid_product_map` path. So `not_configured` is the **probable** cause (inference, not verified: retained logs carry no app-level detail).
- Bindings present: `GA4_API_SECRET` and `JOTFORM_API_KEY` (secrets, values hidden, so emptiness cannot be tested), `PRODUCT_FIELD_NAME` = `bookingOptions` (non-empty). Therefore the empty value, if any, is one of the two secrets; the Jotform field's unique name matching `bookingOptions` is unconfirmed.
- Stripe verification and the refund exclusion never ran in production because that code is not deployed. The refund is therefore not shown to be the cause.
- No code defect is established; no code change is justified.

### Update, 11 December 2026 (supersedes the inferences above where they conflict)

- **Verified:** `JOTFORM_API_KEY` was empty (diagnostic showed `jotform_api_key_present:false`); after it was re-entered the Worker returned 200. Consent and GA4 identifiers on the 22:02 booking were present.
- **Verified via live `wrangler tail`:** a first Stripe-enabled booking returned `stripe_configuration_invalid` (stored restricted key malformed; re-entered). The next returned `stripe_unavailable`; cause was `redirect: 'error'` in `worker/src/stripe.js`, fixed to `'manual'` and deployed as version `81749ceb` (04:00 UTC). The next booking then returned `stripe_account_scope_mismatch` (HTTP 200, no GA4 event).
- **Triggering field: UNKNOWN.** The Stripe dashboard does not expose `application`, `on_behalf_of`, `transfer_data`, `application_fee_amount` or metadata `accountID` for the 04:02 payment; the metadata shows `host: submit.jotform.com` and no `accountID`. Whether Jotform's Stripe integration legitimately sets a Connect field is unproven. The guard is unchanged.
- **PR #73 merged (04:10 UTC)** with a field-name-only diagnostic (no values). Latest deployed version `81749ceb` was created before the merge, so the diagnostic is **not deployed**. It can only report on a new transaction; historical payments cannot be inspected by it.
- No `consultation_booking_complete` event has been produced in production. Google Ads remains Paused.

## Update, 13 December 2026 (Stripe application allowlist released; supersedes the "Next executable action" below where they conflict)

- **Released:** PR #77 merged (squash) as `7676bdbcb802ceb9776ea49f2f1dd9fbea86918b`. Jotform's non-null Stripe `application` is accepted only when it equals the exact `STRIPE_EXPECTED_APPLICATION_ID`; `on_behalf_of`, `transfer_data` and `application_fee_amount` are always rejected; an unset or invalid ID fails closed. Worker version `a835b049-c810-42b3-abe6-a0dbc2b8dedd` was deployed at 100% on 13 December 00:18 UTC. Source guard pass; Worker tests 86 of 86; CI (`worker-ci.yml`) pass. Dashboard variables, secrets and the `SUBMISSION_DEDUPE` Durable Object were verified preserved. Rollback candidate: `5b26164b-f917-4d4e-83f6-37f727629747` (fails closed). `bd76b7ee` is unsafe.
- **Not observed:** no webhook was seen after deployment (brief `wrangler tail` only), so a corrected-Worker paid booking is unverified, and GA4 delivery is unverified.
- **Event contract (decision):** a verified paid Consultation sends `consultation_booking_complete` (value 25, GBP, `transaction_id` = Jotform submission ID) after Stripe verification, analytics consent and dedupe. No `purchase` event is sent, deliberately: it would be a second conversion path for the same payment. `booking_complete` and `generate_lead` must not be primary paid conversions. Add `purchase` only if GA4 ecommerce revenue reporting is later required, and then not alongside an equivalent primary conversion.
- **GA4 (read-only check):** `G-72QBZSZZBP` belongs to property `388737175` ("Arpeggio Music - GA4", stream URL arpeggiomusic.net) in account 43617974; the separate "sing the easy way" account (61928635) has two other properties with different IDs (`G-P11BC2P7KD`, `G-HT9YM456EH`), neither receiving data. Matt must confirm which property is intended (already an open gate). Key events listed: `ads_conversion_SUBMIT_LEAD_FORM_1-3`, `booking_complete`, `purchase`; `consultation_booking_complete` is not listed because it has never been received, and the Events page offered no way to pre-register it. Mark it a key event after it first appears.
- **Google Ads:** the browser reported the conversions page as a protected control, so conversion actions, GA4 link and primary/secondary status were not inspected. Nothing was changed; the campaign remains Paused.
- **Refunds:** the Worker verifies refund state before dispatch and records `refund_reconciliation_required`; no GA4 refund event is sent and none was added. A refund after a sent event is not automatically reversed in GA4.
- **Upload script:** `npm run upload-version` now uses `--keep-vars` without `--strict` (strict aborts on dashboard-only variables); compare bindings before any traffic change.
- **Status:** system configured and deployed; end-to-end live purchase verification pending a genuine booking.

## Next executable action

**Matt re-enters the `JOTFORM_API_KEY` and `GA4_API_SECRET` secrets in Cloudflare (values are not recoverable from the dashboard) and confirms the Jotform field unique name is `bookingOptions`. Then separately authorise a deployment of current `main` (rollback target: version `bd76b7ee`) and one genuine, non-refunded Consultation to verify the event. Keep the Google Ads campaign `STEW | UK | Consultation | Search` (ID 24625725595) Paused; no activation or spend.**

Google Ads conversion goal, business name/logo and advertiser verification were not progressed in this pass: the campaign still inherits the default lead goal, the conversions list did not render, and branding shows "Get access" (verification, a step for Matt). Last verified spend £0.

## Source documents

- [Google Ads preparation pack](google-ads/README.md)
- [Readiness decision and current gates](google-ads/00_READINESS_DECISION.md)
- [Evidence register and dated provenance](google-ads/01_EVIDENCE_REGISTER.md)
- [Campaign build sheet and draft assets/settings](google-ads/04_CAMPAIGN_BUILD_SHEET.md)
- [Candidate ad copy and asset decisions](google-ads/05_RSA_AND_ASSETS.csv)
- [Conversion and prelaunch gate](google-ads/06_CONVERSION_AND_PRELAUNCH_GATE.md)
- [Manual implementation sequence](google-ads/07_MANUAL_IMPLEMENTATION_SEQUENCE.md)
- [Conversion tracking reference](booking-conversion-tracking.md)
- [Attribution and revenue reporting reference](attribution-revenue-reporting.md)

For Microsoft Copilot, an authorized project owner may place this Markdown file and the relevant linked documents in an access-controlled SharePoint library. Copilot can use them only when that library is available to it under the user's permissions. Keep this repository as the maintained source and manually refresh any SharePoint copies after approved changes; no direct assistant communication or automatic synchronization is established.
