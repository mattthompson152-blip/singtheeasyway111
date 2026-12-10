# Conditional manual build sheet

OWNER-SUPPLIED REPOSITORY CONTENT. **PREPARED only; NOT CONFIGURED and NOT READY TO SERVE.** The owner reports that the original campaign was deleted and no replacement exists. No Google Ads account evidence was accessed, so account-level campaign status and spend are not independently verified. No campaign, conversion action, budget, or spend was created by this preparation.

| Field | Proposed value / required verification |
|---|---|
| Campaign / objective | `STEW_UK_Consultation_Search_14d`; one UK Search campaign using a Sales objective, with one campaign-specific paid-Consultation goal only. Prepared offline; not created or configured. |
| Type and network | Search; Google Search only; Search Partners off; Display Network off. Confirm actual switches in account. |
| Goal | Only the distinct, verified paid-Consultation conversion may become primary. The GA4 import is the recommended method after the event is processed and independently verified; it is currently PREPARED, not CONFIGURED, LIVE-PROCESSED, or PRIMARY. Exclude all-service `booking_complete`, `generate_lead`, clicks and form starts from campaign goals, including custom goals. |
| Location | United Kingdom; choose presence (people in or regularly in the UK), not presence-or-interest. Confirm current interface option. |
| Language | Search campaign language targeting was removed in September 2026; do not specify a campaign-level language. Keep the ad copy and landing page in English. |
| Ad group | One: `Online Vocal Coaching`. No broad-match positive keywords; exact and controlled phrase candidates only after evidence and review. Exact/phrase can match similar intent, not just literal terms. |
| Audience | One UK Search campaign for serious adults aged 18+ seeking individual online coaching. Target inferred age bands 18–24 through 65+ and exclude `Unknown` only if the account offers it and Matt accepts the reach loss; age inference cannot guarantee every impression is 18+. Use interest audiences in Observation only. Do not require professional status or exclude committed beginners. The service remains available from age 16, with guardian purchase for 16–17-year-olds. |
| Schedule and budget | First scenario only: 14 days, £70 campaign-total budget (£5/day arithmetic, not a daily setting). Google documents campaign-total budgets for new Search campaigns; there is no daily spending limit, and the campaign is not charged above its entered total. Confirm the option, dates, currency and billing implications in the account. This is not approved expenditure. |
| Automation | No Performance Max, Display, Demand Gen, YouTube, remarketing, audience expansion, broad keywords or automatic keyword expansion. Verify AI Max/search term matching, text customisation/legacy automatically created assets and final URL expansion are off; verify account-level dynamic assets cannot serve. If unavailable, stop. Do not assume one switch disables all automated assets. |
| Asset selection | Use the adult-focused existing RSA drafts selected below. Do not use the 16+ assets for this adult campaign. Keep sitelinks off until each destination is separately route- and device-reviewed. |
| Billing | GBP account, billing status and any tax/fees outside the campaign media total require account verification. No billing changes were made. |

**Commercial assessment:** No conversion forecast, attributable paid-Consultation history or contribution economics are established. On gross Consultation receipts alone, three £25 bookings produce £75 against £70 media spend; 80 produce £2,000 against a £2,000 spend. These are arithmetic thresholds, not forecasts or break-even proof: payment fees, refunds, tax, owner time and other costs are excluded. Do not assume progression into £150 or £1,400 services. Determine actual contribution and capacity before scaling.

## Destination decision

`book-online.html#consultation` is the strongest existing destination for this offer: it states the paid £25/30-minute Consultation, Teams delivery and assessment/recommendation, then gives a direct paid-form CTA. This PR adds the `#consultation` anchor and routes the separate General and Professional information links to their own website pages rather than directly to either enquiry form. Their exact forms remain available through their separate routes. The page still describes other paid consumer services; no form preselection, mobile production behavior or live destination is claimed. The change is unpublished until the PR is approved and released.

Recommended final URL after publication and live route/device verification:

`https://singtheeasyway.com/book-online.html#consultation`

The page's CTA goes to `https://pci.jotform.com/form/262622799830063`. Repository `data-booking-option="consultation"` is click-observation metadata; it does not establish that Jotform preselects the Consultation. Do not add a guessed `bookingOptions` query value or send campaign data while the feature flag is disabled. Preserve the separate General and Professional Enquiry destinations. No campaign sitelinks are selected until their complete destination paths pass the same review.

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
default branch is `main` at `0fa1b356c679d68b6dc2072f36f018e7e3b59722`. The original
campaign remains deleted. The historical £10/day is not a budget proposal or
authorization.

| Setting | Proposed value |
|---|---|
| Campaign name/objective | `STEW_UK_Consultation_Search_14d`; Sales objective; one campaign-specific conversion goal containing only the verified paid Consultation action. |
| Network | Google Search only; opt out of Search Partners and disable Display. Confirm both network controls in the actual account. |
| Location and language | United Kingdom; choose presence (people in or regularly in the UK), not presence-or-interest. Search campaign-level language targeting was removed in September 2026; do not specify an English campaign-language control. Keep the ads and destination in English. |
| Age and audience | Use 18–24, 25–34, 35–44, 45–54, 55–64 and 65+ age ranges; exclude `Unknown` if the account supports it to reduce under-18 reach, accepting that some eligible adults may also be excluded. Age is inferred and cannot guarantee every impression is 18+. Use any interest audiences in Observation only. |
| Keywords | Existing eight exact and two phrase primary candidates in `02_KEYWORD_PLANNER_INPUT.csv`; no broad match. The five existing secondary exact candidates are eligible for at most one documented refinement, only if Planner evidence justifies it. |
| Bidding | Manual CPC first if genuinely available and suitable. Otherwise use Maximise Clicks only with an owner-reviewed CPC cap and active query controls; do not invent a bid or cap. Do not use Maximise Conversions or target CPA before reliable Consultation conversion volume. |
| Budget/period | Preferred initial scenario: a new Search campaign total budget of £70 over 14 days. Google's current public guidance says Search supports campaign-total budgets for new campaigns, with no daily limit and no charge above the entered total; verify the option and billing scope in the actual account. No spend is approved. If the total-budget setting is unavailable, keep the campaign uncreated. |
| Final URL | `https://singtheeasyway.com/book-online.html#consultation`. The page explains the paid Consultation and links its CTA to `https://pci.jotform.com/form/262622799830063`. Preselection is **not verified**; the website's `data-booking-option` is click-observation metadata, not proof of Jotform prefill. Do not guess URL values or change the form. |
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
| Networks / location / language | Google Search only; Search Partners and Display excluded; UK presence targeting (not presence-or-interest). Use adult age bands and exclude Unknown only if the owner accepts the reach loss; inference cannot guarantee that every impression is 18+. Use any interests in Observation. Search campaign-level language targeting was removed in September 2026; no English language control is required. Keep ad and destination in English. |
| Final URL | `https://singtheeasyway.com/book-online.html#consultation`. The Consultation CTA leads to `https://pci.jotform.com/form/262622799830063`. Consultation preselection remains unverified; no query value is guessed and no Jotform change is authorized. The page no longer links directly to the General or Professional enquiry forms in this PR branch; deployment and mobile journey remain unverified. |
| Conversion | Recommended single method: import the distinct GA4 `consultation_booking_complete` key event only after it is released, correctly processed and independently reconciled as one captured £25 GBP Consultation with consent, unique transaction/submission correlation and refund exclusion. Keep Secondary while verifying; then it may be the sole Primary with campaign-specific goals. Do not use the unfiltered `booking_complete`, `generate_lead`, clicks or thank-you views, including in custom goals. The event is not production-verified. The offline Ads import is not a ready fallback: click-ID continuity, independent advertising consent, timestamp and upload mapping are not established. Never count one booking through both methods. |
| Ads / bidding | Reuse the selected RSA assets above. The package uses 14 headlines (≤30 characters) and four descriptions (≤90). No CPC or volume forecast is claimed. Use Manual CPC if available and suitable; otherwise use Maximise Clicks only with an owner-reviewed CPC cap and active query controls. No conversion-based bidding until a reliable Consultation signal exists. |
| Monitoring / stop | Daily spend, query, location/network and policy-status checks during any separately authorized test; structured day-7 and final day-14 review. Stop for wrong price/service, route leakage, consent mismatch, duplicate/refunded conversion, unsupported traffic or approaching the approved total. The existing £35 no-verified-Consultation pause threshold is a proposed guard, not approval. |

### Budget scenarios (neither approved expenditure)

| Scenario | Period and daily equivalent | Exposure control and review |
|---|---|---|
| A. Initial test (recommended first) | £70 total over 14 days; £5/day arithmetic only | Use a new Search campaign's total-budget setting if present in the account. Google says campaign-total Search budgets have no daily limit and will not be charged above the entered total; delivery can be uneven and may use more on a given day. Check spend, search terms, network/location, policy and the landing route daily for 72 hours, then at day 7 and day 14. Pause at £35 if no independently verified Consultation has processed, while retaining the total cap. |
| B. Later experiment (not a launch plan) | £2,000 total over about 60 days; £33.33/day arithmetic. A £1,000/30.4-day month is about £32.89/day. | Use a £2,000 Search campaign total budget only after the first test has verified economics, capacity and conversion quality and Matt separately approves it. Review daily, at day 7, day 14, and monthly; no automatic continuation or scaling. |

If available, platform spend alerts are supplementary early warnings, not
spending caps. Assign a human monitor before launch; the verified campaign
total remains the required exposure control.

Google's current public guidance states that Search campaign-total budgets
are available for new campaigns with start/end dates, have no daily spending
limit, and do not bill above the entered campaign total. Search duration may
be up to 90 days (the help page recommends at least 3 days). Confirm the
setting, currency, dates and billing scope in the actual account. These
campaign-total scenarios are distinct from an average daily budget: with a
£5/day average, the normal daily limit is £10 and the monthly limit is
£152; with a £32.89/day average, those figures are about £65.78/day and
£1,000/month. Ad scheduling does not reduce the 30.4× monthly limit. Do not
replace a requested total cap with daily-budget arithmetic, alerts or manual
pauses. Source: [campaign total budgets](https://support.google.com/google-ads/answer/10486938?hl=en),
[Search total-budget FAQ](https://support.google.com/google-ads/answer/15137812?hl=en),
and [spending limits](https://support.google.com/google-ads/answer/10486637?hl=en).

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
