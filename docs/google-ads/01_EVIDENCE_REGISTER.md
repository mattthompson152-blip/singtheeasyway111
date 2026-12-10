# Evidence register

OWNER-SUPPLIED REPOSITORY CONTENT. Current default branch `main` was fetched
and inspected on 10 December 2026 at
`eaa5562be897e11ccad71b162c891450d0ee6a3e`. Current user instruction is
highest authority. Read-only GitHub Pages configuration and Actions metadata
were accessed. No public page content loaded because the in-session domain
lookup failed; this is not evidence that the site is unavailable publicly. No
Google Ads, GA4 or SharePoint account was accessed. Historical source lists
below are retained as research records; older SHAs are not the current audit
baseline.

PR #45 is **merged**, no longer open or draft, and the nine original documents exist on current `main`. No open PR touching this package or newer Google Ads pack was found at inspection. No genuine dated Planner export was found in the current tracked filenames/text. Older pack entries reported an existing paused `Sing The Easy Way Controlled test` campaign; the owner's current instruction supersedes that report: the original campaign was deleted and replacement preparation is unfinished. The previously discussed £10/day is planning context only. Account access and independent verification were not performed.

**Current release checkpoint (10 December 2026):** PR #69 is the existing
open draft based on `main`. At the start of this review, its branch head was
`4f3a4aaf09aba0a58bfcea3557cdf2f2b97a81a5`, 12 commits ahead and 0 behind
the fetched `origin/main` SHA above, with no listed checks or reviews. This
task adds offline landing-page and campaign-preparation changes to that same
branch. This is a starting snapshot; the resulting pushed head and PR check
status are reported in the PR and delivery handoff.
The code flag
`BOOKING_ATTRIBUTION_ENABLED` remains `false`. The Consultation event is
`PREPARED`, not `CONFIGURED`, `LIVE-PROCESSED` or `PRIMARY`; no GA4/Ads
account was accessed. The replacement campaign is `PREPARED` offline only,
not configured; account campaign status and spend are unverified. Do not
interpret owner-reported £0 spend as independently confirmed account evidence.

The GitHub Pages API reports source `main`/root, custom domain
`singtheeasyway.com`, approved TLS certificate and `https_enforced=false`.
The latest successful Pages build observed was build `1449115117` for commit
`eaa5562be897e11ccad71b162c891450d0ee6a3e` at 2026-12-09 21:42:32 UTC.
This is the last observed publication/rollback reference, not a tested
rollback procedure. The public domain did not resolve through the session's
network fetch; public DNS and direct HTTPS remain unverified.
Branch-protection API access returned 403; required
review/check rules could not be established. That API limitation is not
evidence that protections are absent. Do not infer public-site availability
from DNS behavior in an isolated environment. No SharePoint website source
or evidence was available or inspected; preserve it unchanged and do not
invent SharePoint authority or publication state.

## Repository sources consulted

| Current path | What it supports / limitation |
|---|---|
| `Project_Master_Context_v1.md` | Active authority, positioning, full services, eligibility, approved form destinations, protected systems and intended conversion. |
| `AI_RULES.md` | Authority order, claims, enquiry separation, consent and validation boundaries. |
| `README.md` | Current practical repository guidance, services and protected areas. |
| `HANDOVER.md` | Current checkpoint and owner-reported deployment; not independent live proof. Historical claims in it were not used. |
| `book-online.html` | Paid Consultation details, actual consumer CTA, both other enquiry links, audience, footer privacy and consent defaults. |
| `pricing.html` | Service prices, lengths, audience and beginners; candidate pricing sitelink. |
| `lessons.html` | Final selected Ads landing page: search-relevant Vocal Coaching title/canonical, individual coaching, testimonials, full pricing and a new first-screen paid Consultation CTA. This source is unpublished. |
| `developing-singers.html` | Developing-singer focus and individual song work. |
| `development-programme.html` | Programme structure, eligibility and candidate sitelink. |
| `professional-services.html` | Separate confidential professional scope and rate. |
| `testimonials.html` | Client Feedback destination and existing approved-review context; no endorsement is reproduced in ads. |
| `privacy-policy.html` | Published policy is not changed by this draft branch. The branch now contains proposed amendments in existing sections 11, 12 and 15, with unresolved provider/legal facts marked in HTML comments. Neither is legal or live compliance proof. |
| `terms.html` | Prices, purchase/guardian and cancellation terms. |
| `thank-you.html` | Noindex receipt wording; not payment or appointment proof. |
| `docs/booking-conversion-tracking.md` | Intended flow and explicit not-live-verified status; conflicting prices and consent description noted below. |
| `assets/js/main.js` | Consent-gated funnel events, booking link decoration, and identifier handling; the current draft branch prepares a feature-flagged UTM handoff, which is not production evidence. |
| `assets/js/cookie-consent.js` | The current draft branch separates analytics, booking-source and default-off advertising choices; it is not evidence of live consent behavior. |
| `worker/src/config.js`, `worker/wrangler.toml` | Default product values, measurement/form identifiers and `bookingOptions`; runtime overrides unknown. |
| `worker/src/index.js`, `worker/src/payment.js`, `worker/src/ga4.js` | Intended paid verification, currency check, event payload, consent and deduplication; code is not proof of deployed configuration or receipt. |
| `assets/css/styles.css`, `assets/css/responsive.css` | Referenced destination styles; no assertion of live device rendering. |
| `blog/Screenshot 2026-11-09 at 15.27.13.png`, `blog/Screenshot 2026-11-09 at 15.28.18.png` | Inspected only to classify screenshot-named files; neither is Keyword Planner evidence. Their contents are not used as business evidence. |
| `assets/scripts/check-site.py` | Executed as repository validation; output is not evidence of live behaviour. |

Matt reports that completed commercial acquisition research and a December Keyword Planner forecast already exist. The underlying research report and forecast export are not present in the current repository evidence or available through this session; no quantitative values are repeated or invented. Repository keyword and negative-decision tables remain the reusable source of truth for the candidate set. Ordinary website image assets are not assumed to be Planner screenshots. No PR template was found.

## Conflicts and unresolved facts — earlier repository snapshot

The observations below preserve the earlier evidence review. The later
offline-branch checkpoint supersedes consent-code observations where noted;
production and account verification remain unresolved.

1. The authoritative Consultation is £25; Private Vocal Coaching is £150 and the Programme £1,400. `worker/src/config.js` and `docs/booking-conversion-tracking.md` still describe `single_lesson` £85 and Programme £700. A runtime product-map override may exist but is not evidenced. The Consultation default is £25; no live settings or payment correctness can be inferred.
2. **Historical finding superseded by the PR #69 branch:** the earlier interface exposed analytics only and kept marketing/ad signals denied. The current draft provides separate analytics, booking-source and advertising-identifier choices; legacy preferences do not grant the latter purposes. This is branch-only code and is not production evidence.
3. Before this task, `book-online.html` directly linked both separate enquiry forms. The current PR changes the Consultation heading to `#consultation` and routes those two references to their own informational pages. This source is unpublished; it does not prove deployed navigation or mobile behavior.
4. `booking_complete` is emitted for mapped paid services, so an unfiltered imported event is not established as a Consultation-only primary. `generate_lead` also fires, risking double counting if both are primary. Selection event in `main.js` is a link click, not confirmed in-form selection; `private_vocal_coaching` does not match that script's `single_lesson` selection key.
5. Worker amount check accepts missing payment currency and sends configured GBP. Payment status semantics and Jotform field/configuration are assumptions; dedupe has a documented crash/retry window. Real payment, GBP, once-only delivery and Ads attribution need independent proof.
6. **Historical finding superseded by the PR #69 branch for source handoff:** link decoration now separately gates analytics identifiers, source UTM values and advertising click identifiers. It does not establish Jotform persistence, GA4 property identity, Ads auto-tagging, link/import or attribution across payment; those remain unverified.
7. Consultation itself is not promised to include work on a song; that is supported for broader coaching. Individual outcomes, diagnosis as medical treatment and superiority are not supported. The live destination and form, device behaviour, billing, account settings and forecast remain unverified.
8. The proposed Pricing & Services sitelink destination `pricing.html` itself directly links the professional enquiry form. All sitelinks are held, and the same strict routing test must be applied to each rather than assuming inspection constitutes approval.
9. `privacy-policy.html:265–266` says only route clicks are measured and no payment event is measured; `assets/js/main.js:143–268` defines additional interaction events and `worker/src/index.js:181–185` sends paid booking events if deployed/configured. `docs/booking-conversion-tracking.md` claims a different privacy description. `assets/js/cookie-consent.js:240–244` does not suppress the default `page_view` in Google's documented configuration. Resolve the actual deployed processing and notice under separate authority, not by guessing that Worker is live.
10. **Historical click-observation finding:** PR #69 compares the parsed Jotform origin/path, so owned query parameters no longer prevent matching the paid-form click. That click remains an observation, not a payment. `assets/js/main.js:249–267` can send `generate_lead` for a support form if that element is present; current `contact.html` has no such ID. Do not equate any `generate_lead` with paid Consultation.
11. `app/api/bookingRouter.ts` and `app/src/pages/BookingPage.tsx` describe a separate application booking flow. Current public booking links point to Jotform; repository evidence does not establish that the app handles the paid consumer funnel or any live payment.
12. `worker/src/ga4.js:33–37` treats HTTP 2xx as sent; Google explicitly says it only acknowledges receipt, not valid processing. `worker/test/worker.test.js` tests mock traffic and explicitly asserts the obsolete £85/£700 defaults; passing tests do not establish live service values.

## 8 December official-source update

Access date **2026-12-08**; publisher Google; live search returned first-party source excerpts, not account evidence. Google documentation does not approve any proposed ad or guarantee future performance.

| Source | Supported point | Classification |
|---|---|---|
| [Manage spend](https://support.google.com/google-ads/answer/1704424?hl=en) | £10 daily average can mean £20 charged in one day; a stable full-month example is £304. Budget changes and periods can affect calculation. | Official guidance |
| [Campaign total budgets](https://support.google.com/google-ads/answer/10486938?hl=en) | New Search campaigns may support totals; existing campaigns cannot switch from average daily to total. Account availability and exact terms must still be verified. | Official guidance |
| [Account budgets](https://support.google.com/google-ads/answer/7054229?hl=en) | Monthly-invoicing advertisers may use account-wide budgets; eligibility, scope, credits and financial exposure require verification. | Official guidance |
| [Spending limits](https://support.google.com/google-ads/answer/10486637?hl=en) | Average daily and monthly charging rules; schedule is not a total campaign cap. | Official guidance |
| [Campaign-specific conversion goals](https://support.google.com/google-ads/answer/9143218?hl=en) | A custom goal can optimise secondary actions; removing all goal actions can revert to account defaults. | Official guidance |
| [Maximise conversions](https://support.google.com/google-ads/answer/7381968?hl=en) | Bidding seeks conversions and, without a target, aims to spend the budget; target labels may differ. | Official guidance |
| [Maximise clicks](https://support.google.com/google-ads/answer/6268626?hl=en) | CPC bid limit is available for supported strategies; bid adjustments can apply on top. | Official guidance |
| [Search Network](https://support.google.com/google-ads/answer/1722047?hl=en) | Search Partners may be included by default and can be opted out; separately check Display. | Official guidance |
| [Text customisation](https://support.google.com/google-ads/answer/16738708?hl=en) | AI Max/text customisation transition and setting-specific controls; inspect actual account and dynamic assets separately. | Official guidance |
| [Rename and generate events](https://support.google.com/analytics/answer/10085872?hl=en) | GA4 event modifications are client-side and cannot modify server-to-server Measurement Protocol events; do not assume the UI can create the necessary filtered server event. | Official guidance; derived-event feasibility must be demonstrated |
| [Measurement Protocol validation](https://developers.google.com/analytics/devguides/collection/protocol/ga4/validating-events) | 2xx does not prove a valid event was processed; use validation and independent observation. | Official specification |
| [Pageviews](https://developers.google.com/analytics/devguides/collection/ga4/views) | Google tag `config` sends `page_view` by default unless disabled; enhanced measurement has separate behaviour. | Official specification |
| [Measurement Protocol overview](https://developers.google.com/analytics/devguides/collection/protocol/ga4) | Client/session context can associate server-side and online activity; this does not prove the current journey's Ads attribution. | Official guidance |
| [Ads and GA4 linking](https://support.google.com/analytics/answer/9379420?hl=en) | Links and auto-tagging influence reporting and paid attribution. | Official guidance |

## Official Google sources

Access date for all: **2026-12-04**; publisher: **Google**. Consulted current Google first-party help excerpts returned by web research; direct page fetch failed in this environment, so full-page details and account-specific availability remain unverified. Classification refers to the source statement, not approval of this campaign.

| Title and direct URL | Supports | Classification |
|---|---|---|
| [About responsive search ads](https://support.google.com/google-ads/answer/7684791?hl=en) | 3–15 headlines, 2–4 descriptions; 30/90 characters, double-width characters count as two; combinations can vary. | Official specification/guidance |
| [About callout assets](https://support.google.com/google-ads/answer/6079510?hl=en-GB) | 25-character callouts for most languages. | Official specification |
| [About sitelink assets](https://support.google.com/google-ads/answer/2375416?hl=en) | 25-character sitelink text for most languages; two needed to appear. | Official specification |
| [Use Keyword Planner](https://support.google.com/google-ads/answer/7337243?hl=en) | Upload, forecasts, date range and download. | Official guidance |
| [About Keyword Planner forecasts](https://support.google.com/google-ads/answer/3022575?hl=en) | Estimates, forecasts, monthly searches and their limitations. | Official guidance |
| [Refine your new keywords](https://support.google.com/google-ads/answer/6325025?hl=en-GB) | Location, language and Google-only versus partner settings. | Official guidance |
| [About keyword matching options](https://support.google.com/google-ads/answer/7478529?hl=en-GB) | Exact and phrase match can cover similar meaning/intent, not literal-only search. | Official guidance |
| [About negative keywords](https://support.google.com/google-ads/answer/2453972?hl=en) | Negative exact/phrase/broad differ from positive match; close variants need separate review. | Official guidance |
| [Manage your spend](https://support.google.com/google-ads/answer/1704424?hl=en) | Average daily budget can overdeliver up to twice on a day and has a monthly limit. | Official rule/guidance |
| [Campaign total budgets FAQs](https://support.google.com/google-ads/answer/15137812?hl=en) | Search total budgets described with start/end dates; no daily limit; account availability must be checked. | Official guidance |
| [Advanced location options](https://support.google.com/google-ads/answer/1722038?hl=en) | Presence versus presence-or-interest. | Official guidance |
| [About Maximize clicks bidding](https://support.google.com/google-ads/answer/6268626?hl=en) | Maximum CPC bid limit and bid adjustments. | Official guidance |
| [About Manual CPC bidding](https://support.google.com/google-ads/answer/2464960?hl=en) | Manual CPC and bid-adjustment exceptions. | Official guidance |
| [About Maximise conversions bidding](https://support.google.com/google-ads/answer/7381968?hl=en) | Conversion automation and budget behaviour. | Official guidance |
| [Turn text customisation on or off](https://support.google.com/google-ads/answer/16738708?hl=en-GB) | Legacy automatically created assets and AI Max/text customisation transition. | Official guidance |
| [About dynamic callouts](https://support.google.com/google-ads/answer/6292940?hl=en) | Dynamic account assets can serve alongside/instead of manual assets. | Official guidance |
| [Misrepresentation](https://support.google.com/adspolicy/answer/6020955?hl=en) | Accurate, available offers and honest pricing. | Official policy rule |
| [Destination requirements](https://support.google.com/adspolicy/answer/6368661?hl=en-GB) | Functional destination on common devices/browsers, accessible and crawlable. | Official policy rule |
| [Healthcare and medicines](https://support.google.com/adspolicy/answer/176031?hl=en-GB) | Health-related content can be restricted; avoid medical implications. | Official policy rule; applicability here is an inference, not a medical-service classification |
| [Google Ads policies](https://support.google.com/google-ads/answer/6008942?hl=en) | Clear, relevant editorial and professional standards. | Official policy guidance |
| [About auto-tagging](https://support.google.com/google-ads/answer/3095550?hl=en) | GCLID and GA4 auto-tagging priority; no guarantee across an external payment journey. | Official guidance |
| [Link GA4 and Google Ads](https://support.google.com/google-ads/answer/7519537?hl=en-GB) | Link and auto-tagging prerequisites. | Official guidance |
| [Create conversions from Analytics events](https://support.google.com/google-ads/answer/2375435?hl=en) | Imports, primary/secondary and counting behaviour. | Official guidance |
| [Set up cross-domain measurement](https://support.google.com/analytics/answer/10071811?hl=en) | Cross-domain identity requires supported configuration; external attribution must be verified. | Official guidance |
| [About consent mode](https://support.google.com/analytics/answer/10000067?hl=en) | Consent signals and basic vs advanced behaviour. | Official guidance |
| [Verify consent mode implementation](https://support.google.com/analytics/answer/14218557?hl=en) | Verify default and update signals in a test. | Official guidance |

Interpretations, risk ratings and the commercial forecast threshold in this pack are internal inferences, not Google approvals or benchmarks.

## 9 December 2026 update

The repository baseline recorded by that historical update was `main` at
`7b688f62970fee12e36c494f61ebb52ba7ba9b0f`. The current campaign remains
deleted and no replacement campaign, account access, GA4 dispatch, conversion
action, billing change, or advertising spend occurred. The existing qualitative
keyword research is reused. Matt reports a December Planner forecast; its
export is not available in the repository or this session, so no metrics are
repeated.

Official first-party guidance rechecked 9 December 2026:

| Source | Current point used in the draft | Classification |
|---|---|---|
| [Search campaign specifications](https://support.google.com/google-ads/answer/17092074?hl=en) and [responsive search ads](https://support.google.com/google-ads/answer/7684791?hl=en) | Up to 15 headlines at 30 characters and four descriptions at 90 characters; assets may be combined in different orders. | Official specification |
| [Callout assets](https://support.google.com/google-ads/answer/6079510?hl=en) and [sitelinks](https://support.google.com/google-ads/answer/2375416?hl=en) | Callout and sitelink text limits are 25 characters for most languages; two sitelinks are needed to show. | Official specification |

## 10 December 2026 landing and acquisition update

The final selected destination is
`https://singtheeasyway.com/lessons.html`. It preserves the existing Vocal
Coaching title/canonical, useful coaching content and testimonials while its
new hero CTA explicitly names the £25 paid Consultation and leads to the
existing PCI form. Matt's reported deep commercial research recommended this
page; the report itself was unavailable, so no unverified research figures
are cited. `book-online.html#consultation` remains the dedicated Consultation
information page and retains the PR's separate General and Professional
enquiry routing. No Jotform preselection is claimed. PR #69 is not merged or
published, so no live route, mobile journey, AdsBot access or form selection
is established.

The tracked `docs/google-ads/` package contains the existing qualitative
keyword inputs, negative-decision table and RSA drafts. Matt reports completed
deep commercial research and a December Planner forecast, but the report and
dated export are not available in this repository or session. Reuse the
existing candidates; do not restart discovery or infer search volume/CPC.

Current first-party Google guidance rechecked 2026-12-10:

| Source | Supported point | Classification |
|---|---|---|
| [Campaign total budgets](https://support.google.com/google-ads/answer/10486938?hl=en) and [Search campaign total-budget FAQ](https://support.google.com/google-ads/answer/15137812?hl=en) | New Search campaigns can use a total budget with start/end dates; there is no daily spending limit and Google states it will not charge more than the entered total. Search durations are limited to 90 days; confirm the option and billing scope in the account. | Official guidance; no account inspection |
| [Spending limits](https://support.google.com/google-ads/answer/10486637?hl=en) | For average daily budgets, the ordinary daily limit is 2× and monthly limit is 30.4×; ad scheduling does not reduce the monthly limit. | Official guidance |
| [Demographic targeting](https://support.google.com/google-ads/answer/2580383?hl=en) | Age bands include 18–24 through 65+ and Unknown; demographics are inferred and not known for all users. | Official guidance |
| [Audience observation](https://support.google.com/google-ads/answer/7365594?hl=en) | Observation reports on audiences without narrowing Search reach. | Official guidance |
| [Search language targeting](https://support.google.com/google-ads/answer/1722078?hl=en-GB) | From September 2026, Search campaign-level language targeting is removed; ads are matched based on ad language. | Official guidance |
| [Keyword Planner keyword lists](https://support.google.com/google-ads/answer/12059261?hl=en) and [Use Keyword Planner](https://support.google.com/google-ads/answer/7337243?hl=en) | “Get search volume and forecasts” accepts a one-column CSV headed `Keyword`; a forecast can be prepared without creating a campaign. | Official Google Ads guidance; no account or current forecast accessed |
| [Responsive search ad specifications](https://support.google.com/google-ads/answer/7684791?hl=en) | Up to 15 headlines at 30 characters and four descriptions at 90 characters. | Official specification |
| [Campaign-specific conversion goals](https://support.google.com/google-ads/answer/9143218?hl=en) | Campaign-specific goals can isolate relevant actions; custom goals may also include secondary actions. | Official guidance |

The initial proposal is £5 average daily for up to 14 days (about £70 nominal),
with daily monitoring and a £35 pause trigger if no verified Consultation
has processed. Average daily budget is not a hard £70 cap. The £2,000 amount
is a later staged ceiling only, requiring separate approval; neither scenario
is approved expenditure. The December forecast is owner-reported but its
export and authenticated Planner access are unavailable here. No account
controls, current budget setting, currency, billing scope, or spend were
inspected. No campaign or spend was created.
| [Campaign total budgets](https://support.google.com/google-ads/answer/10486938?hl=en) and [Search campaign total-budget FAQ](https://support.google.com/google-ads/answer/15137812?hl=en) | A new Search campaign may use a fixed campaign total budget over dates; account UI and billing scope still require verification. An average daily budget is not a hard total cap. | Official guidance |
| [Maximize Clicks](https://support.google.com/google-ads/answer/6268626?hl=en) | A maximum CPC limit can control bids; bid adjustments may still apply and a low cap may restrict delivery. | Official guidance |
| [Advanced location options](https://support.google.com/google-ads/answer/1722038?hl=en-GB) | Presence and presence-or-interest are distinct location choices. | Official guidance |
| [Google Search Network](https://support.google.com/google-ads/answer/1722047?hl=en-GB) | Search Partners may be included by default; opt out and separately inspect Display. | Official guidance |
| [Google Ads language-targeting change](https://developers.google.com/ads/blog/posts/2026/08/google-ads-language-targeting-changes) | Since September 2026, Search campaign language criteria are removed; Search ads match based on ad language. Do not prescribe an English campaign-language control. | Official Google Ads update |
| [Offline conversion import guidance](https://support.google.com/google-ads/answer/15479791?hl=en-EN) and [offline import guidelines](https://support.google.com/google-ads/answer/15081888?hl=en) | Offline events require conversion time plus an accepted identifier such as GCLID, user-provided data or BRAIDs; duplicate handling and timing rules must be followed. No PII-based matching is proposed here. | Official guidance |
| [Enhanced conversions for leads / import migration](https://support.google.com/google-ads/answer/15713840?hl=en-GB) | From 15 June 2026, offline conversion and enhanced-lead imports moved to Data Manager API; legacy Google Ads API import is blocked. Use the supported current UI/Data Manager route and verify eligibility. | Official Google Ads update |
| [GA4 event modification and creation](https://support.google.com/analytics/answer/10085872?hl=en) | Measurement Protocol server-to-server events cannot be modified in the GA4 event editor. | Official guidance |
| [Create Ads conversions from Analytics events](https://support.google.com/analytics/answer/10632359?hl=en) | Import a relevant GA4 key event after the Ads/Analytics link; imported action may be Secondary by default and requires review. | Official guidance |
| [GA4 Measurement Protocol validation](https://developers.google.com/analytics/devguides/collection/protocol/ga4/validating-events) | HTTP 2xx is receipt, not proof of valid processing; validate requests and inspect processed reporting separately. | Official specification |

These sources justify preparation only. They are not account evidence, forecast
data, a claim of policy approval, or permission to create or activate ads.

## 10 December 2026 targeted source check

Official Google search excerpts were checked on 10 December 2026 for the
specific budget and adult-audience questions. They do not establish
availability in this Ads account; direct page access and account settings were
not used.

| First-party source | Supported fact used | Limit |
|---|---|---|
| [About campaign total budgets](https://support.google.com/google-ads/answer/10486938?hl=en-EN) | A campaign total budget is intended for a known full-campaign spend; average daily budgets have separate daily and monthly charging limits. | Exact Search campaign eligibility, currency, dates, fees and UI availability must be checked in-account. |
| [Budgets overview](https://support.google.com/google-ads/answer/10486536?hl=en-ne) | Average daily spend may exceed the average on a day; a full-month example uses 30.4 times the average daily amount. | No daily budget is a hard 14-day total cap. |
| [About demographic targeting](https://support.google.com/google-ads/answer/2580383?hl=en-GB&co=ADWORDS.IsAWNCustomer%3Dtrue) | Google age categories begin at 18–24; an `Unknown` category exists, and Google states advertisers cannot target ads to teens under 18. | Does not guarantee every served impression is known to be 18+; actual Search controls and excluded unknown reach remain unverified. |

The recommendation is now an average daily budget of £5 for up to 14 days;
that amounts to about £70 nominally, but is not a hard total cap. If Matt
requires an enforceable £70 ceiling, verify a compatible campaign-total
control before launch or do not launch. The £2,000 amount is a later staged
ceiling requiring separate approval, not a 60-day commitment. No forecast
data, account setting, campaign or spend was created here.

## Latest offline branch update — 10 December 2026

The earlier conflict notes above preserve their dated repository snapshot.
Current `origin/main` for this preparation is
`eaa5562be897e11ccad71b162c891450d0ee6a3e`; the existing PR branch remains
open and draft. Its offline consent preparation now distinguishes analytics,
booking-source analysis and advertising identifiers. Legacy records do not
grant the new choices; advertising defaults off. The UTM handoff remains feature-flagged off. The branch contains proposed
changes to Privacy Policy sections 11, 12 and 15, flagged for review; they are
unpublished and the published policy remains unchanged.

The owner now confirms the optional `booking_source_consent` field exists on
the paid form; no direct inspection or submission-persistence verification
was performed in this repository task. First-source state is not in the
confirmed form mapping; only latest UTM values are designed for handoff.
These limits prevent production source-to-revenue verification. The local
revenue utility requires an operator attestation after review of the
privacy-approved consent evidence model, retains unknown fees/spend as unknown
and reports CPA only when spend and paid-booking evidence match. A
URL-prefilled value is not proof of informed consent by itself.

The campaign is owner-reported deleted, no replacement is approved or
configured, and no spend is authorized; account spend is unverified. The
final destination is `https://singtheeasyway.com/lessons.html`, with its
paid Consultation hero CTA at `https://pci.jotform.com/form/262622799830063`.
The page changes are unpublished. Do not claim Jotform preselection or live
mobile behavior. Recommend one standard Google Ads offline conversion import
through the current Data Manager route from a verified paid £25 GBP
Consultation and separately permitted supported click ID, with authoritative
conversion time and deduplication. This does not depend on Worker deployment
but is blocked by unresolved consent-model adequacy, click-ID persistence,
time and upload mapping. `consultation_booking_complete` remains an
unverified GA4 event and must not also be imported for the same booking. The
first budget proposal is £5 average daily for up
to 14 days; £70 is nominal only, not a cap. £2,000 is a later staged ceiling
and is not approved. GBP billing, account controls and live conversion
behavior remain unverified. No live account, Worker or provider behavior is
proven by this source or by synthetic tests.
