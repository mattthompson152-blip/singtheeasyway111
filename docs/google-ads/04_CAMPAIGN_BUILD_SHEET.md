# Conditional manual build sheet

OWNER-SUPPLIED REPOSITORY CONTENT. **PREPARED only; NOT CONFIGURED and NOT READY TO SERVE.** The owner reports that the original Search campaign was deleted. The Ads account could not be inspected, so whether a replacement Search campaign exists and current spend are unknown. No campaign, conversion action, budget, or spend was created or saved by this preparation. See the latest dated section below for the current authorized setup and budget preference.

The final section, **10 December 2026 owner-authorized adult campaign preparation**, supersedes all earlier campaign names, age exclusions, budget preference, keyword/negative selection, asset selection and account setup instructions in this historical build sheet.

| Field | Proposed value / required verification |
|---|---|
| Campaign / objective | `STEW_UK_Consultation_Search_14d`; one UK Search campaign using a Sales objective, with one campaign-specific paid-Consultation goal only. Prepared offline; not created or configured. |
| Type and network | Search; Google Search only; Search Partners off; Display Network off. Confirm actual switches in account. |
| Goal | Recommend one standard Google Ads offline-conversion action through the current Data Manager route, independent of Worker deployment. It remains blocked pending consent review, eligible click-ID persistence, verified payment/time and the current import template. Do not also import the same booking from GA4. Exclude all-service `booking_complete`, `generate_lead`, clicks and form starts from campaign goals, including custom goals. |
| Location | United Kingdom; choose presence (people in or regularly in the UK), not presence-or-interest. Confirm current interface option. |
| Language | Search campaign language targeting was removed in September 2026; do not specify a campaign-level language. Keep the ad copy and landing page in English. |
| Ad group | One: `Online Vocal Coaching`. No broad-match positive keywords; exact and controlled phrase candidates only after evidence and review. Exact/phrase can match similar intent, not just literal terms. |
| Audience | One UK Search campaign for serious adults aged 18+ seeking individual online coaching. Target supported age bands 18–24 through 65+ and do not exclude `Unknown` or any suitable adult group without evidence; age inference cannot guarantee every impression is 18+. Use interest audiences in Observation only; no household-income targeting, remarketing or restrictive audience requirement. Do not require professional status or exclude committed beginners. The service remains available from age 16, with guardian purchase for 16–17-year-olds. |
| Schedule and budget | Initial experiment proposal: £5 average daily budget, scheduled for up to 14 days (about £70 nominal spend). An average daily budget is not a £70 total cap; it may spend up to £10 on a day and up to £152 over a full month. Confirm GBP billing and any independent total-spend control before launch. Pause at £35 if no verified Consultation has processed. No spend is approved. |
| Automation | No Performance Max, Display, Demand Gen, YouTube, remarketing, audience expansion, broad keywords or automatic keyword expansion. Verify AI Max/search term matching, text customisation/legacy automatically created assets and final URL expansion are off; verify account-level dynamic assets cannot serve. If unavailable, stop. Do not assume one switch disables all automated assets. |
| Asset selection | Use the adult-focused existing RSA drafts selected below. Do not use the 16+ assets for this adult campaign. Keep sitelinks off until each destination is separately route- and device-reviewed. |
| Billing | GBP account, billing status and any tax/fees outside the campaign media total require account verification. No billing changes were made. |

**Commercial assessment:** No conversion forecast, attributable paid-Consultation history or contribution economics are established. On gross Consultation receipts alone, three £25 bookings produce £75 against £70 media spend; 80 produce £2,000 against a £2,000 spend. These are arithmetic thresholds, not forecasts or break-even proof: payment fees, refunds, tax, owner time and other costs are excluded. Do not assume progression into £150 or £1,400 services. Determine actual contribution and capacity before scaling.

## Destination decision

**Final destination: `https://singtheeasyway.com/lessons.html`.** Matt's latest reported commercial research recommended this page; the underlying research report is not available in the repository or this session, so no unsupported figures or claims from it are repeated. The page has a search-relevant Vocal Coaching title and canonical, detailed owner-delivered coaching information, client testimonials, full price transparency and a new first-screen CTA for the £25 paid Consultation. The hero CTA leads directly to the existing paid Jotform form. This keeps the organic coaching page and avoids creating a duplicate landing page.

The competing PR route, `book-online.html#consultation`, is more transactional and remains useful as the dedicated booking information page; the existing PR changes keep General and Professional enquiries on their separate routes. It is not the selected Ads destination because the `lessons.html` page better preserves search intent, trust and SEO while its hero now makes the paid offer and next action explicit. Neither page's real mobile rendering or Jotform Consultation preselection is verified. The change is unpublished until the PR is approved and released.

Final URL after website publication and live route/device verification:

`https://singtheeasyway.com/lessons.html`

The hero CTA goes directly to `https://pci.jotform.com/form/262622799830063`. Repository `data-booking-option="consultation"` is click-observation metadata; it does not establish that Jotform preselects the Consultation. Do not add a guessed `bookingOptions` query value or send campaign data while the feature flag is disabled. Preserve the separate General and Professional Enquiry destinations. No campaign sitelinks are selected until their complete destination paths pass the same review.

Asset counts in `05_RSA_AND_ASSETS.csv` were checked programmatically as characters including spaces and punctuation; all supplied text uses single-width Latin characters or symbols, so Google’s two-count rule for double-width characters does not change those counts. The limits are 30 for headlines, 90 for descriptions and 25 for callout/sitelink text. Counts are not policy approval; responsive combinations can appear in different orders, so a separate contextual description cannot safely qualify a standalone medical-sounding headline.

## Bidding comparison

| Option | Benefit | Risk and decision |
|---|---|---|
| Manual CPC | Preferred only if genuinely available and suitable for the campaign. | Availability and bid-adjustment behavior are account-specific; no bid is selected or configured. |
| Maximise Clicks with a CPC cap | Fallback only if Manual CPC is unavailable or unsuitable, using a reviewed cap based on a dated forecast. | No CPC forecast or cap is available; do not invent one. Bid adjustments can affect effective costs and a cap is not a total-spend limit. |
| Conversion-based Smart Bidding | Not recommended before reliable service-specific conversion volume. | Conversion status is PREPARED, not LIVE-PROCESSED or PRIMARY; do not optimize toward an unverified or mixed goal. |

An internal decision gate, **not a Google benchmark or promise**: at least 15 forecast relevant clicks, total forecast cost at most £70, implied average CPC at most £4.67 (rounded from £70/15 = £4.666...), and predominantly paid private online vocal-coaching intent. Apply both cost and click conditions, not rounded CPC alone. A first failure permits **one** documented refinement with secondary candidates; a second failure means recommend **£0**.

## Keyword strategy

The eight primary exact and two primary phrase candidates in `02_KEYWORD_PLANNER_INPUT.csv` remain research inputs. Strongest semantic fit: `[private vocal coach online]`, `[private singing lessons online]`, `[online vocal coach]`, `[online vocal coaching]`; still no forecast or proof they are current campaign keywords. `[online singing teacher]`, `[online singing lessons]`, `[singing lessons online]`, `[vocal lessons online]` and the two phrases are broader in intent and can attract children, free resources or price-shopping; review actual queries. Five secondary exact candidates are reserved for one refinement. None of the included positive terms is inherently a problem-only or exercise-information query; such searches, professional/medical intent and competitors are not candidates.

Use the reviewed negatives individually, not as a blanket list: `free trial`, `taster`, `vocal remover`, `medical treatment` and `in-person lessons` are higher-confidence proposals with documented false-positive risks. Review `free`, `cheap`, `app`, `choir`, `classical`, `kids`, `near me` and medical terms carefully; do not blanket-exclude beginners, children/parents, or UK regions. Phrase/exact negatives do not cover every variant, and positive exact can match similar intent. Reuse the existing CSV; its candidates remain provisional, not approved for application.

## Recommended RSA for owner approval

These are the existing prepared assets selected for an adult Consultation
campaign. Do not use the 16+ headline, description or callout in the
adult-targeted ad. Counts include spaces and punctuation. This is draft
campaign material, not account configuration or live policy approval. Check
every possible combination against the final destination; no pinning is
assumed.

| Selected RSA headline | Characters |
|---|---:|
| Online Vocal Coaching | 21 |
| £25 Vocal Consultation | 22 |
| 30-Minute Consultation | 22 |
| Individual Vocal Assessment | 27 |
| Assessment-Led Coaching | 23 |
| One-to-One With Matt | 20 |
| Owner-Delivered Coaching | 24 |
| Contemporary Singing Coach | 26 |
| Popular Singing Coaching | 24 |
| Online Sessions On Teams | 24 |
| Private Vocal Coach Online | 26 |
| Your Voice, Your Assessment | 27 |
| Book A Paid Consultation | 24 |
| Begin With An Assessment | 24 |

| Description | Characters |
|---|---:|
| £25 for a paid 30-minute online Consultation with an individual vocal assessment. | 81 |
| Owner-delivered one-to-one coaching for contemporary and popular singers. | 73 |
| Sessions are online on Microsoft Teams. Start with an assessment and recommendation. | 84 |
| Explore private vocal coaching. An individual assessment and recommendation on Teams. | 85 |

Callouts retained for review: `Live On Microsoft Teams` (23),
`Owner-Delivered Coaching` (24), `Contemporary & Popular` (22), and
`One-To-One Online` (17). Do not use `For Singers Aged 16+` in the
adult-targeted campaign. `No Generic Curriculum` is not generally applicable
without Programme context. No selected ad uses a medical-diagnosis,
guaranteed-result or comparative-superiority claim. Account review remains
outstanding.

## Manual interface order (future only)

1. Review the dated forecast, destination and conversion evidence; resolve blockers through separately authorised work.
2. Verify account, billing, property, consent, attribution and total-budget control without changing them under this task.
3. Only under separately authorized account-change work, prepare and review a replacement campaign; it does not currently exist.
4. Only after explicit permission, align its goal, ad group, reviewed exact/phrase keywords, negatives and approved RSA and destination. Review paused status and all policy warnings.
5. Stop before enabling or publishing anything; launch requires a later separate explicit instruction after all gates pass.

## 10 December 2026 proposed build (offline only)

**Status: draft; not created, configured, or approved to spend.** Current
default branch is `main` at `eaa5562be897e11ccad71b162c891450d0ee6a3e`. The original
campaign remains deleted. The historical £10/day is not a budget proposal or
authorization.

| Setting | Proposed value |
|---|---|
| Campaign name/objective | `STEW_UK_Consultation_Search_14d`; Sales objective; one campaign-specific conversion goal containing only the verified paid Consultation action. |
| Network | Google Search only; opt out of Search Partners and disable Display. Confirm both network controls in the actual account. |
| Location and language | United Kingdom; choose presence (people in or regularly in the UK), not presence-or-interest. Search campaign-level language targeting was removed in September 2026; do not specify an English campaign-language control. Keep the ads and destination in English. |
| Age and audience | Use 18–24, 25–34, 35–44, 45–54, 55–64 and 65+ age ranges. Do not exclude `Unknown` or any suitable adult group without evidence. Age is inferred and cannot guarantee every impression is 18+. Use any interest audiences in Observation only; do not use household-income targeting or remarketing. |
| Keywords | Existing eight exact and two phrase primary candidates in `02_KEYWORD_PLANNER_INPUT.csv`; no broad match. The five existing secondary exact candidates are eligible for at most one documented refinement, only if Planner evidence justifies it. |
| Bidding | Manual CPC first if genuinely available and suitable. Otherwise use Maximise Clicks only with an owner-reviewed CPC cap and active query controls; do not invent a bid or cap. Do not use Maximise Conversions or target CPA before reliable Consultation conversion volume. |
| Budget/period | Proposed initial test: £5 average daily budget for up to 14 days, about £70 nominal spend. Google Ads average daily budgets may spend up to 2× on a day and have a monthly limit of 30.4×; this is not a £70 cap. Pause at £35 if no independently verified Consultation has processed. If Matt requires a hard £70 ceiling, do not launch until a compatible total-spend control is verified. No spend is approved. |
| Final URL | `https://singtheeasyway.com/lessons.html`. The page's hero clearly identifies the £25 paid, 30-minute Consultation on Microsoft Teams, individual assessment and next-step recommendation; its CTA leads to `https://pci.jotform.com/form/262622799830063`. Preselection is **not verified**; `data-booking-option` is click-observation metadata, not proof of Jotform prefill. |
| Sitelinks/assets | Use the selected adult-focused RSA and callout copy above. Keep sitelinks off until each destination passes the consumer-route and device review; do not link to General or Professional enquiry forms. |
| Automation controls | Keep Search Partners, Display, broad match, AI Max/search-term expansion, text customization/automatically created assets, final-URL expansion, and automated audience expansion off where controls exist. Inspect account-level assets separately. |

### Draft responsive-search-ad assets

`05_RSA_AND_ASSETS.csv` contains the prepared asset set; the selected pack
above uses 14 headlines (maximum 30 characters each) and four descriptions
(maximum 90 each). Google currently supports up to 15 headlines and four
descriptions. Callout and sitelink text limits are 25 characters. Existing
16+ audience assets are not selected for an adults-only campaign. Draft status
does not establish ad policy approval. Copy avoids medical diagnosis,
guaranteed results, testimonials and unsupported superiority.

### Review and stop rules

Review spend, search terms, network/location delivery, rejected assets, and
destination health daily for the first 72 hours; make a structured review at
day 7 and final decision at day 14. Stop immediately for incorrect price or
service, non-UK/partner/display traffic, route leakage, consent mismatch,
tracking duplication, or an account charge approaching the approved cap.
Pause at £35 media spend if no independently verified Consultation has
processed; do not increase bids to compensate for missing or delayed tracking.
Do not scale without a verified paid Consultation, correct GBP value,
consent and attribution, suitable acquisition economics, and separate owner
approval. A 14-day schedule and a daily budget alone are not hard total-spend
controls.

If campaign-total budget is unavailable, the operational fallback would
require an explicitly named owner to check actual spend at least daily, enable
available spend notifications, set conservative daily spend and calendar
reminders, and manually pause immediately at an agreed lower threshold that
leaves headroom for reporting/serving lag. Those steps are not a hard cap and
cannot guarantee a £70 maximum. If Matt requires the £70 ceiling to be
enforceable, keep the replacement campaign uncreated/unlaunched until a
supported total-budget control is verified; do not treat alerts or a daily
budget as equivalent.

Official guidance consulted 10 December 2026: [campaign total budgets](https://support.google.com/google-ads/answer/10486938?hl=en),
[Search total-budget FAQ](https://support.google.com/google-ads/answer/15137812?hl=en),
[spending limits](https://support.google.com/google-ads/answer/10486637?hl=en),
[Maximize Clicks](https://support.google.com/google-ads/answer/6268626?hl=en),
 [location options](https://support.google.com/google-ads/answer/1722038?hl=en-GB),
 [Search Network settings](https://support.google.com/google-ads/answer/1722047?hl=en-GB),
 [Search language targeting](https://support.google.com/google-ads/answer/1722078?hl=en-GB),
 [demographic targeting](https://support.google.com/google-ads/answer/2580383?hl=en),
 [audience observation](https://support.google.com/google-ads/answer/7365594?hl=en),
 [responsive search ads](https://support.google.com/google-ads/answer/7684791?hl=en),
 [campaign-specific conversion goals](https://support.google.com/google-ads/answer/9143218?hl=en).

## Consolidated campaign recommendation — offline, not approved

| Item | Proposed, subject to all gates |
|---|---|
| Objective / structure | `STEW_UK_Consultation_Search_14d`; Sales objective; one campaign-specific goal for one verified paid £25 Consultation, one `Online Vocal Coaching` ad group. Target serious adults seeking individual online contemporary/popular coaching. Reuse the existing exact/phrase candidate set and reviewed negatives; no broad match or new keyword discovery. |
| Networks / location / language | Google Search only; Search Partners and Display excluded; UK presence targeting (not presence-or-interest). Use adult age bands and do not exclude `Unknown` or any suitable adult group without evidence; inference cannot guarantee that every impression is 18+. Use any interests in Observation. Search campaign-level language targeting was removed in September 2026; no English language control is required. Keep ad and destination in English. |
| Final URL | `https://singtheeasyway.com/lessons.html`. Its hero CTA leads directly to `https://pci.jotform.com/form/262622799830063`; no Jotform preselection is claimed. The separate General and Professional enquiry routes remain unchanged. The page is unpublished and its live/mobile journey remains unverified. |
| Conversion | Recommended single method: standard Google Ads offline conversion import via the current Data Manager route, using one supported, separately permitted click ID plus an authoritative conversion time, verified captured £25 GBP Consultation, and stable transaction/order identifier. Do not include enhanced-conversion personal data. This does not depend on the Worker, but is currently BLOCKED: click-ID persistence and consent-model adequacy are unverified, and there is no eligible payment/import mapping in evidence. Exclude refunded/disputed/unpaid transactions. Do not also import `consultation_booking_complete`; never count one booking twice. |
| Ads / bidding | Reuse the selected RSA assets above. The package uses 14 headlines (≤30 characters) and four descriptions (≤90). No CPC or volume forecast is claimed. Use Manual CPC if available and suitable; otherwise use Maximise Clicks only with an owner-reviewed CPC cap and active query controls. No conversion-based bidding until a reliable Consultation signal exists. |
| Monitoring / stop | Daily spend, query, location/network and policy-status checks during any separately authorized test; structured day-7 and final day-14 review. Stop for wrong price/service, route leakage, consent mismatch, duplicate/refunded conversion, unsupported traffic or approaching the approved total. The existing £35 no-verified-Consultation pause threshold is a proposed guard, not approval. |

### Budget recommendation (not approved expenditure)

| Scenario | Period and daily equivalent | Exposure control and review |
|---|---|---|
| A. Initial controlled test (recommended first) | £5 average daily budget for up to 14 days; approximately £70 nominal spend. | Monitor daily; pause at £35 if no verified paid Consultation has processed; end after 14 days and review. A £5 average daily budget can spend up to £10 on a day and up to £152 over a full month. The 14-day end date and pause trigger are operational controls, not a hard £70 cap. If an enforceable total cap is essential, verify an available supported total-budget control before launch or do not launch. |
| B. Later staged ceiling (not a launch plan) | Up to £2,000 only as a later owner-approved ceiling, released in separate evidence-based tranches. | No automatic 60-day campaign or single £2,000 commitment. Each tranche requires verified paid Consultation economics, capacity, measurement and separate owner approval; review actual spend and search terms before authorising another tranche. |

If available, platform spend alerts are supplementary early warnings, not
spending caps. Assign a named human monitor before launch. A campaign-total
budget may provide a separate control if its current availability, currency,
dates and billing scope are verified in the live account; no such control was
checked or configured here.

Google's current public guidance distinguishes campaign-total controls from
average daily budgets. With a £5 average daily budget, the ordinary daily
limit is £10 and the monthly limit is £152; ad scheduling does not reduce the
30.4× monthly limit. The proposed £70 is only the nominal 14-day arithmetic,
not a hard maximum. Sources: [campaign total budgets](https://support.google.com/google-ads/answer/10486938?hl=en),
[Search total-budget FAQ](https://support.google.com/google-ads/answer/15137812?hl=en),
and [spending limits](https://support.google.com/google-ads/answer/10486637?hl=en).

### Keyword Planner forecast procedure (no campaign creation)

Reuse `02_KEYWORD_PLANNER_INPUT.csv`; do not restart keyword discovery.
Google's current Keyword Planner accepts a one-column CSV with the header
`Keyword` through **Get search volume and forecasts**. Prepare that temporary
one-column file from only the already selected primary keyword text; do not
upload the multi-column repository CSV or the negative list. Select the UK
market and Google Search where available, use the existing December forecast
period/settings if the owner-accessible export provides them, and save the
new run as a dated forecast rather than overwriting historical estimates.
The Planner keyword list is demand evidence, not proof of exact/phrase-match
campaign traffic; keep the campaign's actual keywords on the reviewed exact
and controlled phrase list and broad match off. Capture forecast clicks,
impressions, cost and average CPC for the proposed £5/day, up-to-14-day
window. The source report/export and authenticated Planner access were not
available here, so no numbers or CPC cap are supplied. Do not create a
campaign to obtain a forecast. See Google's [Keyword Planner upload guidance](https://support.google.com/google-ads/answer/12059261?hl=en)
and [Keyword Planner overview](https://support.google.com/google-ads/answer/7337243?hl=en).

### First 60-day optimisation framework (staged, not authorised)

| Period | Operating review |
|---|---|
| Before day 1 | Verify destination and mobile route, payment conversion, consent, billing and spend controls. Set £5 average daily for no more than 14 days only after explicit budget and launch approval; assign a named daily monitor. |
| Days 1–3 | Check spend, search terms, UK presence, network, policy and page/form availability daily. Pause immediately for wrong offer, non-UK or excluded-network traffic, tracking/consent mismatch, duplicate conversion or suspected payment issue. |
| Days 4–7 | Continue daily checks; review queries against the existing negative decision table individually. Do not apply provisional negatives wholesale or expand to broad match. |
| Days 8–14 | Review verified paid Consultations, captured GBP value, refunds, source quality, cost per paid Consultation and capacity. Pause at £35 if none has processed. Stop the test at day 14 and decide from verified evidence; no automatic continuation. |
| Days 15–30 | No further spend unless Matt approves a distinct tranche after verified contribution and service capacity. Reconcile refunds, fees and actual ad spend; treat unknown values as unknown. |
| Days 31–60 | If separately approved, review queries and verified outcomes at least weekly and spend daily. Scale only through explicit incremental caps; stop on deteriorating paid-booking quality, unresolved conversion gaps, capacity limits or budget threshold. £2,000 remains a later ceiling, not automatic spend. |

Gross-revenue arithmetic only: three £25 Consultations are £75, exceeding
£70 media spend; 80 are £2,000, matching the second scenario. Neither is a
forecast or true contribution break-even: fees, refunds, tax, owner time and
other costs remain excluded. £150 coaching or £1,400 Programme revenue may
only be included when separately evidenced, not assumed as progression.

Both scenarios require Matt's explicit spend and total-exposure approval,
verified GBP billing and any tax/fee treatment, processed Consultation
conversion, consent and source continuity, the published destination and
mobile journey, the reviewed exact/phrase and negative lists, final RSA,
location/network/bidding controls, policy checks, named monitoring owner and
stop conditions. No campaign, conversion action, account setting or
expenditure is authorized here.

## 10 December 2026 owner-authorized adult campaign preparation

This section supersedes earlier copy, age-unknown exclusion, campaign name, budget preference and asset selections for this campaign only. Matt authorizes configuring one replacement Search campaign and saving it paused/non-serving, but not activating ads or spending. The first Browser Use connection exposed only a blank `about:blank` tab; it did not provide the authenticated Google Ads tab. No second access or DNS attempt was made. No account inspection or changes occurred. Campaigns, billing, spend, settings, policy warnings and budget controls remain unknown. Matt reports that an unfinished Performance Max draft has an asset group named `UK Consultation Search`; this was not independently inspected. Do not continue, activate or delete it. The completed Deep Vocal Coaching Acquisition Research and Final Google Ads Brand and Conversion Review were not available in the repository or session; research was not restarted. This pack reuses the repository keyword and negative decision tables.

### Campaign settings to enter

| Setting | Prepared value |
|---|---|
| Campaign | `STEW | UK | Consultation | Search`; first identify existing, draft and paused campaigns. Reuse a suitable paused Search campaign; otherwise create one new Search campaign only. Never treat the reported PMax asset group as Search or create a duplicate. One `Online Vocal Coaching` ad group. Use no-goal guidance if available; do not accept account-default conversion goals. |
| Networks and location | Google Search only; Search Partners and Display off. UK location with presence (people in or regularly in the UK), not presence-or-interest. |
| Audience | Include supported adult age ranges 18–24, 25–34, 35–44, 45–54, 55–64 and 65+. Do not exclude `Unknown` or any suitable adult age range without evidence. Do not use household-income targeting. Platform age is inferred and cannot guarantee every impression is 18+. |
| Keywords | Use only the 8 existing primary exact candidates and 2 existing primary phrase candidates below. No broad match, AI Max, uncontrolled search-term matching, text customization, automatically created assets, final-URL expansion or audience expansion. |
| Final URL and paths | `https://singtheeasyway.com/lessons.html`; display paths `vocal-coaching` / `consultation`. The repository-source CTA points to `https://pci.jotform.com/form/262622799830063`; live publication and device behavior were not verified. Preserve this existing SEO page; do not create a duplicate landing page or change website code, canonical or tracking. Do not add a guessed Jotform preselection parameter. |
| Conversion goal | Do not use conversion-based bidding or clicks, page views, form starts, unpaid submissions, `generate_lead` or unfiltered `booking_complete` as a purchase. The only intended primary is one standard Google Ads Data Manager offline import for a verified, successfully captured £25 GBP Consultation, with authoritative conversion time, separately permitted supported click-ID evidence, stable transaction deduplication and refund/dispute exclusion. Confirm the conversion action is mapped to the correct account. Do not also import the same booking from GA4. No eligible record or mapping is established; do not invent a conversion action or accept account-default goals. |
| Bidding | Inspect available strategies. With no verified paid conversion, use Manual CPC if available and suitable; otherwise use controlled Maximise Clicks only if account controls support it. Do not invent a CPC limit. No Smart Bidding against unverified conversions. |
| Budget and status | Prefer a supported Campaign Total Budget of £70 with defined start/end dates spanning no more than 14 days, if available for this Search campaign and GBP account. If unavailable, prepare £5 average daily for up to 14 days with daily monitoring and pause controls; this is not a guaranteed £70 cap (Google may charge up to £10 on a day and up to £152 in a month). Verify actual account controls. Save paused/non-serving and confirm it cannot spend. No activation or expenditure is authorized. |
| Monitoring | If later activated under separate authority, check spend, queries, location/network and policy status daily; pause at £35 if no independently verified Consultation has processed and review by day 14. These are operational stop instructions, not a spend cap. |

### Existing keyword candidates

No new keyword discovery or forecast is implied. Square brackets denote exact match; quotation marks denote phrase match. Keep broad match off and review actual search terms individually.

| Match | Keyword |
|---|---|
| Exact | `[online vocal coach]` |
| Exact | `[online vocal coaching]` |
| Exact | `[online singing lessons]` |
| Exact | `[singing lessons online]` |
| Exact | `[private singing lessons online]` |
| Exact | `[private vocal coach online]` |
| Exact | `[online singing teacher]` |
| Exact | `[vocal lessons online]` |
| Phrase | `"online vocal coach"` |
| Phrase | `"online singing lessons"` |

These are the existing eight primary exact and two primary phrase candidates. Secondary candidates in the source research remain excluded from this initial build; do not broaden without an evidence-led review.

### Controlled negative candidates

Apply these as phrase negatives only after checking them against the existing table and any available query evidence. They use multiword intent, not blanket single-word exclusions, to reduce false blocking of adult buyers and classical singers moving to contemporary coaching.

`"free singing lessons"`; `"free vocal lessons"`; `"cheap singing lessons"`; `"cheap vocal coach"`; `"singing teacher jobs"`; `"vocal coach jobs"`; `"singing teacher salary"`; `"singing teacher training"`; `"classical singing lessons"`; `"classical vocal coach"`; `"opera singing lessons"`; `"operatic voice lessons"`; `"singing lessons for kids"`; `"singing lessons for children"`; `"children's singing lessons"`; `"vocal remover software"`; `"singing lesson app"`; `"singing lessons download"`; `"vocal lessons download"`; `"karaoke tracks"`; `"karaoke machine"`.

Do not add broad negatives such as `free`, `cheap`, `classical`, `opera`, `kids` or `children` by themselves. Do not exclude regions, beginners, choirs, medical-history mentions, or people comparing online and in-person options without query evidence.

### Final responsive search ad draft

The £25 price belongs in descriptions, not headlines: lead with Matt's individual coaching and assessment value rather than the entry price. Counts include spaces and punctuation. The copy avoids guarantees, medical claims, testimonials, personal-attribute assumptions and unsupported comparative claims. Do not pin assets unnecessarily; inspect combinations and destination clarity in the account before any later activation.

| Headline | Characters |
|---|---:|
| Vocal Coaching With Matt | 24 |
| Online Vocal Coaching | 21 |
| One-to-One With Matt | 20 |
| Owner-Delivered Coaching | 24 |
| Individual Vocal Coaching | 25 |
| Private Vocal Coach Online | 26 |
| Contemporary Singing Coach | 26 |
| Popular Singing Coaching | 24 |
| Coaching For Adult Singers | 26 |
| For Committed Singers | 21 |
| 30-Minute Consultation | 22 |
| Individual Vocal Assessment | 27 |
| Assessment-Led Coaching | 23 |
| Online Coaching On Teams | 24 |
| Serious Vocal Development | 25 |

| Description | Characters |
|---|---:|
| Matt Thompson assesses your voice individually and recommends clear next steps. | 79 |
| One-to-one coaching in contemporary and popular singing, delivered on Microsoft Teams. | 86 |
| For adult beginners and experienced singers committed to serious vocal development. | 83 |
| Book a paid 30-minute Consultation with Matt Thompson for £25. | 62 |

### Additional assets

| Asset | Prepared content | Status |
|---|---|---|
| Business name | `Sing The Easy Way` | Use if the account supports the asset and name verification succeeds. |
| Callouts | `Owner-Delivered Coaching`; `One-to-One With Matt`; `Contemporary & Popular`; `Live on Microsoft Teams`; `Individual Assessment` | Draft; use only if account eligibility and policy review pass. No call asset or lead form. |
| Sitelinks | `Consultation Details` → `https://singtheeasyway.com/book-online.html#consultation`; `About Matt` → `https://singtheeasyway.com/about.html`; `Pricing & Services` → `https://singtheeasyway.com/pricing.html`; `Development Programme` → `https://singtheeasyway.com/development-programme.html` | Prepared candidates; keep off until each current live destination, mobile path and offer are verified. Do not link General or Professional enquiry routes. |
| Branding | Approved logo `assets/images/Logo/sing-the-easy-way-logo-transparent.png` | Use if Google supports the relevant Search logo asset and account verification succeeds; not uploaded. |
| Image | Approved square owner headshot `assets/images/matt/matt-thompson-studio-headshot.webp` (900 × 900 in repository) | Optional candidate only where Search image assets are supported; verify eligibility, crop and policy in the account. Not uploaded. No stock or unrelated imagery. |
| Display paths | `vocal-coaching` / `consultation` | Within the 15-character path limit. |

### Save and stop sequence

1. In the correct authenticated Ads account, verify account identity, account status, GBP billing, existing/paused/draft/removed campaign inventory, account-level assets, conversion goals, policy warnings and available spend controls without changing billing or tracking. A reported PMax asset group called `UK Consultation Search` is not a Search campaign; leave it untouched.
2. Reuse an existing suitable paused Search campaign if present. Otherwise create only one Search campaign named `STEW | UK | Consultation | Search`. If account status is cancelled or billing is blocked, stop; do not reactivate or change billing.
3. Configure only the single Search campaign and settings above. If the interface requires an unverified conversion goal, an invented CPC or unsupported total-budget control, stop rather than substitute.
4. Enter the RSA, business name, approved logo if supported, callouts, display paths, keyword candidates and controlled negatives. Keep sitelinks off until route/device verification; add the optional approved headshot only if eligible.
5. Prefer a supported Campaign Total Budget of £70 for no more than 14 days with defined dates. If unavailable, use £5 average daily only with daily human monitoring and pause controls; explicitly record it is not a hard £70 cap.
6. Save as paused/non-serving and verify that no campaign or ad is enabled and no spend can occur. Do not publish, activate or spend.

The live page and account were inaccessible in this task, so Google's in-account policy checks, campaign status, actual age/network controls, conversion mapping and budget controls remain genuine blockers. Repository copy review is not Google policy approval or proof of a functioning paid booking journey.
