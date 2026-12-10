# Offline attribution and revenue reporting

## Status

**OWNER-SUPPLIED REPOSITORY CONTENT.** This document describes an offline
implementation only. No website deployment, Jotform change, Stripe change,
GA4 change, Google Ads change, Worker release or advertising spend is
authorised by this implementation.
Current release status: `BOOKING_ATTRIBUTION_ENABLED=false`; the code is
prepared offline and not production-verified. No report has been run against
production records. The next-record persistence check remains pending the
next legitimate post-activation booking; do not create a test booking or
payment to satisfy it.

## Privacy decision record — 10 December 2026

- **Owner controller publication decision — Matt Thompson:** Matt, as the
  data controller and business owner, approves the commercial purpose and
  publication of PR #69 on the stated basis that the existing GA4 processing
  and published privacy wording have an appropriately documented lawful basis
  and comply with applicable UK privacy requirements. This is a controller
  decision recorded in the repository, not independent legal advice or a
  certification that each provider's account configuration has been verified.
- **Lawful-basis decision:** the controller records consent as the basis for
  (a) consent-gated GA4 website measurement, including consented page URLs
  and UTMs, and (b) the separate optional booking-source and advertising-
  identifier purposes. Contractual necessity is the basis for taking and
  performing a paid booking, while legal obligations cover applicable tax
  and accounting records. Payment reconciliation is kept separate from
  optional attribution. A single analytics choice does not authorize the
  separate booking-source or advertising purposes.
- **Storage and access decision:** the existing analytics and preference
  cookies are addressed through the consent notice and withdrawal controls;
  the consent-preference cookie supports recording browser choices and is
  treated separately from analytics. Optional booking-source session storage
  and advertising identifiers are disabled and require separate affirmative
  choices before any future activation. No booking-source or advertising
  identifier collection is activated by this publication decision.
- **Disclosure and evidence decision:** the published wording accurately
  distinguishes analytics from independent Jotform and Stripe data flows,
  explains that a link click is not a booking or payment, preserves the
  optional and withdrawable choices, and states that the browser preference
  record is not an independent audit log or proof. The non-specific provider
  retention and transfer wording is considered adequate for publication,
  without a claim of fixed retention, UK-only processing or immediate
  erasure. Specific provider durations or deletion guarantees must not be
  added until account-specific evidence is obtained.
- **Data-sharing decision:** existing GA4 measurement may receive the
  consented page URL and UTMs, with `gclid`, `gbraid` and `wbraid` removed
  from the configured `page_location`. Stripe may receive payment and
  transaction information, but no campaign values. Jotform may receive
  submitted booking fields and only separately approved permitted values
  after activation. An Ads import will remain separately blocked unless
  its purpose, conversion fields and de-duplication are expressly approved.
- **Publication scope:** merge and publication are approved for PR #69.
  The published Privacy Policy may describe these purposes; it must not
  claim activation or verified provider-account facts. The feature flag
  remains `BOOKING_ATTRIBUTION_ENABLED=false`; no advertising identifiers,
  booking-source handoff or source-to-revenue association is activated.

- **Commercial requirement approved by Matt:** optional booking-source
  attribution may be prepared to measure paid bookings and revenue. It must
  remain optional, separate from analytics and advertising identifiers, and
  must not be required to book. This is not legal or regulatory approval.
- **Verified implementation facts:** the first-party consent cookie stores
  purpose choices, interface version and a client-generated timestamp for up
  to 365 days. It is editable in the browser. The owner reports an optional,
  URL-prepopulated `booking_source_consent` field on the paid Jotform form;
  its saved-submission persistence has not been verified. The field is
  browser-supplied and is not proof by itself. `BOOKING_ATTRIBUTION_ENABLED`
  remains `false`. Existing GA4 analytics may receive the page URL and UTM
  parameters after analytics consent; Google Ads click identifiers are
  removed from the analytics page URL. The separate booking-source choice
  controls session capture, Jotform handoff and source-to-revenue association.
- **ICO guidance:** the controller must be able to demonstrate consent. ICO
  online-consent guidance recommends keeping the submitted choice, timestamp
  and relevant capture-form version; it does not prescribe a universal
  server-side receipt or immutable database. The current record is therefore
  not automatically sufficient or automatically unlawful. The controller
  must decide and document whether the available records and safeguards are
  proportionate for this specific use. The controller may seek qualified
  privacy advice if needed; no independent reviewer or server-side logging
  requirement is inferred here.
- **Proportionate evidence decision:** the browser cookie captures choice,
  timestamp and interface version but is user-editable; the Jotform value is
  client-supplied and has no timestamp or wording version. The latter is not
  independent proof, and its persistence is not verified. The exact question
  is whether the published wording/version, browser record and (if persisted)
  Jotform status together let the controller demonstrate the specific
  booking-source choice. If not, the minimal gap is a reviewable association
  of purpose, choice, timestamp and wording version with the relevant booking
  submission; the evidence mechanism is not presumed to be server-side. Do
  not build anything unless the controller identifies this need.
- **Provider facts and limits:**

  | Provider | Confirmed purpose/data flow | Unconfirmed account facts |
  |---|---|---|
  | Jotform | Hosts the paid booking and enquiry forms; receives submitted form fields and any permitted URL-prefilled values. Owner confirms the optional consent-status field is configured. | Actual submission persistence, account/contract role, region, subprocessors, retention, deletion controls and transfer safeguards. |
  | Stripe | Receives payment data; the existing offline reconciliation reads payment metadata to verify service, amount, currency, settlement, refunds and disputes. Campaign values are not sent to Stripe. | Account-specific contract/role, data region, retention, deletion eligibility and transfer safeguards. |
  | Google Analytics 4 | Existing code loads the configured GA4 measurement ID after analytics consent and sends site events; page URL campaign parameters may be included in that analytics flow. | Correct property/stream, account settings, configured retention/deletion and transfer safeguards. |
  | Google Ads | No Ads account, conversion action or campaign was inspected or configured. Source code supports a separate optional click-ID handoff. | Account linkage, tags, settings, retention, provider roles and transfer safeguards. |
  | GitHub Pages | Serves the static site from the repository's `main` branch/root with the custom domain. | Host log contents/retention and account-specific contractual or transfer details. The latest known Pages evidence showed HTTPS enforcement disabled; public behavior remains unverified. |

- **Controller decision required before consent-based activation:** does the
  proposed consent recordkeeping
  (versioned notice and code, browser choice/version/timestamp, and a
  submission's persisted browser-reported status when available) let the
  controller demonstrate a freely given, specific and informed choice for
  session capture, Jotform handoff and later payment association? The browser
  cookie is editable, and the Jotform value alone is not independently
  verified. If the controller concludes the model is inadequate, keep the
  feature off and identify the specific evidence gap; do not presume a
  server-side system is legally mandatory or build one without a demonstrated
  need. The controller may obtain qualified privacy advice where needed.
- **Controller decisions before publication:** Matt, as controller, must
  decide whether the disclosure accurately and clearly describes GA4's
  page-URL/UTM collection (with Google Ads click identifiers removed from
  `page_location`), the independent Jotform attribution and advertising
  choices, and withdrawal; whether the separate choices and booking-without-
  tracking path are sufficiently clear; and whether the existing consent
  evidence is adequate for the intended use. If evidence is insufficient,
  specify the minimum missing submission-linked facts before proposing
  infrastructure. Matt must confirm the material account-specific provider
  facts listed below, resolve inaccuracies and separately authorize
  publication. This is a controller decision, not legal certification;
  independent legal advice is not presumed mandatory.
- **Exact lawful-basis and storage/access decisions:** the controller, with
  privacy advice if needed, must record the applicable UK GDPR lawful basis
  for (a) GA4 website measurement, including page URLs and UTMs; (b) optional
  booking-source capture, Jotform submission association and source-to-
  revenue reporting; (c) optional Google Ads click-identifier handling and
  any later conversion import; and (d) processing required to take and
  reconcile a paid booking, separately from optional attribution. The
  controller must also determine which browser storage/access operations
  require consent under applicable e-privacy rules, including analytics
  cookies, the first-party preference cookie and session storage. Do not
  assume one lawful basis covers every purpose or infer that consent to one
  purpose authorizes another.
- **Exact data-sharing decisions:** approve the described recipients and
  fields for each purpose: GA4 may receive consented website events, page
  URLs and UTMs, with `gclid`, `gbraid` and `wbraid` removed from its
  configured `page_location`; the paid Jotform route may receive latest
  permitted UTMs and the browser-reported booking-source status only after
  its separate choice and feature approval; supported Google Ads click IDs
  may be passed to that paid form only after the separate advertising
  choice; Stripe receives payment/transaction information but no campaign
  values; offline reconciliation joins authorized Jotform submission and
  Stripe payment metadata; any later Ads import must be limited to the
  approved conversion fields and must not also import the same booking
  through GA4. Confirm whether those disclosures, provider roles and
  purposes are accurate.
- **Exact provider-retention and transfer decisions:** the following
  account-specific facts remain **unverified**: Jotform submission
  persistence, retention, deletion/trash and backup behavior; Stripe
  payment-record retention and deletion limits; configured GA4 property
  retention and cookie behavior; applicable Google Ads conversion-data
  retention; and GitHub Pages access-log contents and retention. Provider
  roles, relevant subprocessors, processing locations and transfer safeguards
  also depend on the applicable settings and contracts. Before publication,
  the controller confirms every provider-role/data-flow statement and decides
  whether the current non-specific retention/transfer wording is adequate.
  Confirm exact values before making a specific claim, relying on deletion,
  or enabling the corresponding data flow; do not invent a duration,
  location or deletion guarantee. The first-party consent cookie's 365-day
  expiry is established by code; browser session-storage lifetime is
  browser-controlled.
- **Exact decision record:** the controller records the selected lawful
  bases, storage/access decision, adequacy of the consent evidence, approved
  recipients/data fields and account facts supporting the exact proposed
  consent interface and Privacy Policy sections 11, 12 and 15. If advice is
  obtained, record any resulting changes; no separate independent sign-off
  is inferred unless a real law, contract or repository rule requires it.
  Matt separately authorizes website publication. Commercial approval alone
  is not legal advice or certification.
- **Decision classification:** **RESOLVED BY EXISTING EVIDENCE** — code and
  synthetic tests establish separate consent controls, legacy/malformed
  fail-closed handling, withdrawal behavior, booking without optional
  tracking, disabled attribution, and removal of Google Ads click IDs from
  GA4 `page_location`; existing copy distinguishes GA4 URL/UTM data from
  Jotform attribution. **REQUIRES HUMAN LEGAL/PRIVACY DECISION** — the
  controller documents lawful bases per purpose, applicable storage/access
  consent, wording adequacy, and whether browser plus persisted form status
  can demonstrate the source choice. **REQUIRES ACCOUNT-SPECIFIC FACT** —
  confirm Jotform persistence and material provider roles/settings before
  making specific policy claims or enabling data flows; confirm actual
  payment/click-ID and Ads configuration before conversion import.
  **OPTIONAL IMPROVEMENT** — a server-side consent receipt, immutable log or
  new database is not a default requirement; consider it only if the
  controller identifies a concrete evidence gap.
- **Stage gates and exact actions:**

  | Stage | Missing evidence / why it matters | Who and exact action | Acceptance |
  |---|---|---|---|
  | **A. PR merge** | The classic branch-protection endpoint returned 403; the rulesets query returned no rules, and the PR reports no required checks/review. Thus mandatory approval requirements are not fully established; `CLEAN` is not authority to bypass a merge rule. | Repository owner/admin verifies any classic protection and actual merge box requirements; Matt separately authorizes merge/publication. | Merge only after all rules actually shown by GitHub are satisfied and explicit merge/publication authority is given. Do not invent an independent-review requirement. |
  | **B. Website publication** | The consent/Privacy Policy copy becomes public through the Pages release. Material purpose, recipient and provider statements must be accurate; the draft states no fixed provider retention or deletion guarantee. | Matt, as controller, records the lawful-basis/storage-access decisions relevant to this notice, approves the exact copy, and confirms provider roles/data flows used in it. Obtain qualified advice if needed, not as an assumed mandatory sign-off. | A dated controller decision and publication authorization; correct any inaccurate claim. Exact retention/location details need confirmation before making specific claims, but the current non-specific wording may remain if the controller determines it is adequate. |
  | **C. Attribution activation** | Existing browser and Jotform statuses are not independently verified evidence; Jotform persistence is unverified. Without an approved purpose/evidence model, do not associate source with submissions/revenue. | Matt documents the purpose/lawful-basis and applicable storage/access decision, decides whether the evidence is proportionate, and separately authorizes activation. Use an already-authorized existing Jotform submission to verify persistence; do not make a test submission/payment. | The relevant purpose, separate affirmative choice and submission-linked evidence meet the documented model. Otherwise keep `BOOKING_ATTRIBUTION_ENABLED=false` and report source unknown. No server-side log is presumed. |
  | **D. Google Ads launch** | No account configuration or eligible conversion evidence is established. Accurate paid measurement and bounded spend are necessary to avoid optimizing to clicks/unpaid leads or exceeding approved exposure. | Matt authorizes read-only account verification and later separate setup/launch; verify one permitted supported click ID, authoritative time, successful £25 GBP Consultation, refund/dispute exclusion, stable dedupe ID, Data Manager mapping, live destination, GBP billing and supported spend controls. | One primary paid-Consultation offline import only, no duplicate GA4 import; campaign settings and budget match the approved build; explicit budget and launch approvals. |
  | **E. Optional improvement** | Server-side receipt, immutable consent store, additional database, or further attribution refinements have no demonstrated necessity. | Consider only if the controller documents a specific evidence or operational gap and separately authorizes the solution. | Not a blocker unless that demonstrated gap makes the existing model inadequate. |
- **Activation conditions:** document the controller's privacy decision and
  any required lawful-basis/notice changes; confirm material provider facts;
  verify the consent controls and, when available, Jotform persistence using
  existing legitimate records; keep the flag false until separately
  authorized activation; report source as unknown whenever the approved
  evidence is insufficient. Commercial approval does not substitute for the
  review.

The existing website booking endpoint remains
`https://pci.jotform.com/form/262622799830063`. General and Professional
Enquiry routes remain separate and must not be changed or mixed into this
revenue path.

## Implemented offline components

- `assets/js/attribution-source.mjs` captures only the supplied
  `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`,
  `utm_id`, `gclid`, `gbraid` and `wbraid` values.
- It preserves first and latest source state in `sessionStorage` only after a
  distinct affirmative booking-source choice. Advertising identifiers require
  their own separate affirmative choice; neither analytics acceptance nor a
  legacy `marketing` value grants either new purpose.
- `assets/scripts/revenue-reconciliation.mjs` accepts authorised JSON imports
  containing Jotform submission metadata and Stripe payment state. It emits a
  reconciliation report with consent-gated source dimensions, fee-unknown
  states and verified-spend CPA only when a matching paid-booking count exists.
  It does not import raw customer fields.
- Source-to-revenue dimensions require an operator attestation
  (`booking_source_consent_verified: true`) that the consent evidence for the
  specific submission was reviewed under a privacy-approved evidence model,
  plus a separate review that source/campaign values fit an approved
  non-personal taxonomy (`source_dimensions_reviewed: true`). The attestation
  is not proof by itself. A Jotform hidden-field value alone is insufficient.
  Without both reviews, source values are omitted and the booking remains
  unattributed.
- `assets/scripts/test-revenue-reconciliation.mjs` uses synthetic values only.

The website's shared script contains the paid booking handoff, but
`BOOKING_ATTRIBUTION_ENABLED` is `false`: new campaign capture and handoff are
inactive. Tests exercise the prepared path with synthetic opt-ins, not actual
visitor consent.
Existing GA4 click/session identifier handling remains separately gated by
analytics consent.
This is source-level behaviour, not evidence of deployment or production use.
**Activation gate:** the controller must document the lawful basis and
applicable storage/access consent decision for retaining campaign parameters,
passing them to Jotform and associating them with submissions/payment records.
Existing analytics consent does not grant this separate handoff. Do not enable
it until the appropriate disclosure and any required consent mechanism or
renewed consent are approved, implemented and verified. Also assess the
existing GA identifier handoff under the current disclosure. Qualified
privacy advice may be sought if needed; no separate independent sign-off is
presumed mandatory.

## Existing current website attribution

The current consent manager loads GA4 only after analytics consent. The
offline interface now offers separate analytics, booking-source and
advertising-identifier choices; all are optional, and advertising identifiers
default off. Old consent records do not opt into either new purpose. The UTM
capture and Jotform source handoff remain disabled by the code feature flag.
If separately enabled after approval, only the latest permitted UTM values
would be sent to the paid Jotform form. A separately selected advertising
choice permits supported Google click identifiers; it does not grant
booking-source consent. Duplicate source parameters are rejected, not
combined. A new tagged arrival replaces the latest set rather than mixing
campaigns; a later untagged page keeps the latest known set. First and latest
are session-local.
No organic, referral or direct values are fabricated into URL fields.

On booking-source withdrawal, session attribution is cleared and decorated
booking links are cleaned without changing analytics consent or the booking
route. Advertising withdrawal removes stored click identifiers and decorated
click-ID fields, but cannot delete data already submitted to Jotform. The
shared script imports the attribution module only when the feature flag is
enabled; with the flag off, the module is not fetched. If a future enabled
import fails, the booking link remains usable but UTM/session attribution may
be absent. URL campaign values are untrusted and may contain personal data;
the current pattern check cannot identify every name or personal detail.
Review campaign values against an approved non-personal taxonomy before
handoff and reporting, and do not put personal information in campaign
parameters.

### Consent evidence model — legal sufficiency unresolved; no new infrastructure presumed

The current first-party consent record is a 365-day browser cookie containing
the selected purposes, consent-interface version `1`, and client-generated ISO
timestamp. It is an operational preference used to gate this browser's
behavior; it is editable by the browser user and is not server-signed,
server-recorded, or tamper-resistant. The exact consent-interface and policy
wording can be retained with the source commit and publication record.

The paid Jotform `booking_source_consent` hidden value is separately reported
by the owner as configured for `granted`/`denied` URL prefill. It is also
client-supplied. Its submitted value can be associated with a Jotform
submission only if persistence is verified; the field itself has no consent
wording version or choice timestamp and does not prove what notice was shown
or that an affirmative action occurred.

The ICO's UK GDPR consent guidance says the controller must be able to
demonstrate consent. For online consent, it recommends records of the
submitted choice, a timestamp and the relevant version of the capture form.
It does not prescribe a universal server-side receipt service or immutable
database. The existing browser record and Jotform field are useful operational
signals, but neither is independently verified or tamper-resistant; the
Jotform value alone is not proof of informed consent. Whether the combination
of a clear live choice, versioned notice/code, browser record and a persisted
submission status is proportionate for this source-to-revenue use is a
specific privacy/accountability decision, not something established by code.

Do not add a database, Worker endpoint, Durable Object, Jotform field, third
party or identifier-bearing URL by default. Keep attribution disabled until
the controller records whether the existing model is adequate and Jotform
persistence is verified using existing legitimate records where available.
If the model is not adequate, keep source unknown and identify the specific
evidence gap before proposing any separately authorized change.
`booking_source_consent_verified: true` is an operator attestation after that
decision, not evidence by itself. This gate does not prevent synthetic testing
or reporting independently verified paid revenue with unattributed source.

## Consent and privacy decision package — COMMERCIAL OBJECTIVE APPROVED; PRIVACY/LEGAL REVIEW REQUIRED. NOT PUBLISHED.

The following owner-supplied wording is preserved for review. It is not legal
approval and does not change the live consent interface or published Privacy
Policy. `BOOKING_ATTRIBUTION_ENABLED` remains `false`; the interface now says
that booking-source capture and UTM handoff are disabled and that a saved
preference alone does not collect or pass UTM values. The supplied active-state
wording must be reviewed again if the feature is activated. Do not publish or
activate before the decisions and release gates below are resolved.

### Consent interface draft

Owner/privacy review wording — proposed only; do not publish or activate
until approved:

The following supporting copy and control labels are also in the current
unpublished branch and require the same review:

- Analytics: “Analytics is optional. After you choose analytics, Google
  Analytics may receive the page URL, including campaign parameters such as
  UTMs; Google Ads click identifiers are removed from that analytics URL.
  This does not enable the separate booking-source handoff to Jotform or
  booking and revenue matching.”
- Essential storage: “Includes: the first-party consent preference cookie,
  which remembers your choices.”
- Advertising identifiers: “Google Ads click identifiers are a separate
  optional choice in Cookie Settings and remain off unless selected. This
  choice does not enable personalized advertising.”
- Cookie Settings: “Choose analytics, booking-source analysis and advertising
  identifiers separately. Each is optional; advertising identifiers are off
  unless you select them.”
- Controls: “Accept analytics”, “Cookie Settings”, “Reject All”, “Reject
  optional”, “Cancel” and “Save selected preferences”.

Optional booking source tracking

This option is currently disabled. If it is separately enabled, and you
choose it, we will read supported campaign information from the link you
followed and may store it in this browser tab's session storage. If you open
the paid Jotform booking form, the latest permitted UTM values and the
website-recorded choice may be passed to that form. If you submit a booking,
those values may be associated with the submission and reconciled with
verified Stripe payment records to report source and revenue.

This is optional and is not required to book. Analytics and advertising
identifiers are separate choices. The browser preference and Jotform status
are not independent proof or an audit record of consent.

You can change or withdraw this choice in Cookie Settings. Withdrawal stops
future optional capture and handoff and clears this website's session
attribution. It does not delete information already submitted to Jotform or
records held by another provider. See the Privacy Policy or contact
matt@singtheeasyway.com with a question.

Google Ads click identifiers, if used, require a separate optional
advertising choice and are not enabled by analytics or booking-source
permission.

### Privacy Policy addition

Marketing Attribution and Booking Source Information

With your permission, Sing The Easy Way may collect marketing information contained in the link you followed to our website.

This may include campaign source, medium, campaign name and other campaign parameters.

We may temporarily store the first and most recent available marketing source information in your browser's session storage.

When you open our paid booking form, the most recent permitted information may be passed to Jotform.

If you complete a booking, this information may be associated with your submission and reconciled against verified Stripe payment records.

We use this information to understand which marketing activities generate enquiries, paid bookings and genuine revenue.

This tracking is optional and is not required to book a service.

Advertising click identifiers, including Google Ads identifiers, require a separate affirmative advertising choice and remain off unless selected.

You may withdraw permission through our cookie settings. Withdrawal clears the website's stored session attribution information but does not automatically delete information previously submitted to Jotform.

You may contact us regarding access to, correction of, or deletion of your personal information, subject to applicable legal requirements.

Further information about our service providers and data handling is provided elsewhere in this Privacy Policy.

The proposed policy copy in `privacy-policy.html` is conditional on separate
approval and activation, explicitly describes the current disabled state, and
distinguishes browser session storage, the Jotform submission, offline Stripe
reconciliation and website analytics. It does not claim that a Worker records
paid bookings in GA4, guarantee cross-device attribution, or promise provider
retention or deletion outcomes. The field `booking_source_consent` is
described only as a browser-reported status, not independent audit evidence.

## Proposed Privacy Policy amendments — owner/privacy approval required; not published

`privacy-policy.html` now contains draft additions in the existing sections.
Review comments mark unresolved legal and provider facts. These changes remain
unpublished and are not approved legal text. The existing valid wording should
be retained, and the published policy must not be updated until owner/privacy
review approves the copy and provider facts.

### Section 11 — Cookies and browser storage

> **Proposed, not published:** Essential cookies support the cookie preference controls. Google Analytics 4 is loaded only after you choose analytics; after that choice, GA4 may receive the page URL, including campaign parameters such as UTMs. Google Ads click identifiers are removed from that analytics URL. This website analytics flow is separate from optional booking-source analysis, which would store permitted source values in this browser tab and pass the latest permitted values to the paid Jotform form for possible booking and revenue association. That separate handoff is currently disabled; choosing the booking-source preference does not collect or pass UTMs while disabled. Advertising identifiers have a separate optional choice. Session storage is not a cookie, and the website does not create an attribution cookie for this purpose.
>
> **Optional campaign attribution:** This feature is currently disabled. If it is separately approved and enabled, and you separately choose booking-source analysis, campaign values supplied in the link you followed may be stored in this browser tab's session storage. The first and latest known source are kept in the session; only the latest permitted campaign values are prepared for the paid Jotform booking form. The browser controls the session-storage lifecycle, so we do not promise a fixed expiry time here. This process is optional and is not required to use the booking form.

Confirm the live cookie inventory and actual duration before publishing; do
not describe session storage as expiring at a fixed time until verified.

### Section 12 — Your Consent

> **Proposed, not published:** Analytics, optional booking-source analysis and advertising identifiers are separate choices in Cookie Settings. Each is optional. Analytics may include the page URL and campaign parameters in GA4 measurement; Google Ads click identifiers are removed from that analytics URL. Analytics does not enable the separate booking-source capture, Jotform handoff or booking/revenue association, or advertising identifiers. An older saved analytics or marketing choice does not enable either new purpose. Advertising identifiers remain off unless you select them separately. Booking-source capture and UTM handoff are currently disabled; a saved preference does not cause that separate handoff while this feature remains disabled.
>
> **Withdrawing or changing consent:** You can change or withdraw each optional choice at any time through Cookie Settings or the link in the footer. Withdrawing analytics stops future GA4 measurement in this browser and the website attempts to remove its analytics cookies. Withdrawing booking-source permission stops future optional capture and handoff and clears the website's session attribution. Withdrawing advertising permission stops future click-identifier handoff and clears those identifiers from the website's session attribution. These actions do not delete information already sent to Google, submitted to Jotform or held by Stripe or another provider. You can still use the booking form without optional tracking.
>
> Withdrawing consent does not affect the lawfulness of processing based on consent before its withdrawal.

Privacy review must confirm the appropriate lawful basis and whether the
proposed wording and controls are sufficient. This proposal is not legal
approval or a claim that the current live banner has changed.

### Section 15 — Analytics, booking links and revenue reporting

> **Proposed, not published — Website analytics and booking links:** After you choose analytics, Google Analytics 4 measures the existing clicks to the paid-service booking form, the General Enquiry form and the Professional Artist and Industry Enquiry form. These events identify the route selected and, for paid coaching, the service option. A link click is not a booking, form submission or payment. The website's current GA4 click events do not establish that a completed paid booking or its revenue has been recorded in GA4. GA4 may also receive the page URL, including campaign parameters such as UTMs, for website analytics; Google Ads click identifiers are removed from this analytics URL. When analytics is selected and available, the paid booking link may also include the analytics-consent status and GA client, session and session-number identifiers. These online identifiers may be personal data when combined with other information. The code prepares the URL handoff; it does not prove Jotform saved the values or that GA4 processed a completed booking. This analytics flow is separate from optional booking-source capture, Jotform handoff and later booking/revenue association, and from advertising identifiers.
>
> **Optional campaign attribution and revenue reporting:** Booking-source capture and UTM handoff are currently disabled. If they are separately approved and enabled, and you separately choose booking-source analysis, campaign values supplied in the link you followed may include UTM source, medium, campaign, content, term and campaign ID. Values that match common email-address or UK telephone-number patterns are rejected, but this cannot identify every possible personal detail; campaign links must not contain names, contact details or other personal information. The website may keep first and latest source information in this browser tab's session storage. If you open the paid coaching form, only the latest permitted UTM values and the website-reported consent status are prepared for that Jotform route; they are not added to the General Enquiry or Professional Artist and Industry Enquiry routes. If this feature is activated, the optional hidden field `booking_source_consent` is intended to record the website-reported choice as `granted` or `denied`; it is client-supplied and is not independent proof or an audit record of informed consent.
>
> If you submit a paid booking, permitted campaign values passed to Jotform may be associated with that submission. For offline source-to-revenue reporting, an authorized reconciliation may match the Jotform submission by its payment reference to Stripe payment records, including the selected service, amount, currency, payment and refund status. This reconciliation uses the submission and payment records; it does not send campaign values to Stripe and is separate from website analytics or GA4. It does not guarantee cross-device attribution or identify every booking source.
>
> GA4 conversion events and Google Ads conversion measurement are separate from booking-link clicks and this offline reconciliation. This policy does not claim that the live website records completed paid bookings or revenue in GA4, that a Google Ads conversion has been verified, or that a replacement Cloudflare Worker is deployed.
>
> **Advertising identifiers:** Google advertising click identifiers, where present in a link, are subject to a separate optional advertising choice. They are not enabled by analytics consent or booking-source analysis. If selected, the website may pass supported click identifiers to the paid Jotform form; this does not enable personalized advertising or ad user-data signals. No Google Ads conversion action or campaign is configured by this disclosure.
>
> **Data handling and retention:** Form submissions and payment records may be held by Jotform and Stripe, and reporting data may be handled in the systems used for reconciliation and analytics. Session attribution is cleared from this website when the relevant permission is withdrawn, but that does not remove campaign values already submitted to Jotform or records held by another provider. Provider retention periods, deletion from backups, processing locations and international transfers may vary. We do not claim UK-only processing, a fixed provider retention period or immediate complete erasure from every system. Contact matt@singtheeasyway.com with a question or request about your information.

The website's session-storage entry is cleared on withdrawal; the browser
controls its session lifecycle. Withdrawal cannot delete source values already
submitted to Jotform or records retained by Jotform, Stripe or other providers.
The current reconciliation reads Stripe data for offline matching and does not
send source values to Stripe. Do not claim the replacement Worker is deployed.
Confirm Jotform, Stripe, Google and other provider roles, retention, deletion,
processing locations and international-transfer details before publication;
these facts are not established in this repository. Do not promise a
retention period or provider deletion outcome without evidence.

The first-party consent cookie now carries consent-interface version `1` and
an ISO timestamp. This is a browser-held preference record, not a signed
server-side audit log. Neither the cookie nor Jotform's browser-reported
`booking_source_consent` value is independently available in the
submission-to-payment reconciliation. The attribution flow therefore remains
blocked until an approved, reviewable consent-evidence path is established.
The code does not add names, email addresses or phone numbers to booking URLs;
GA client/session identifiers and separately consented click IDs are distinct
online identifiers. Advertising click IDs (`gclid`, `gbraid`, `wbraid`) have a
separate default-off choice. Google Consent Mode currently updates
`ad_storage` only for this click-identifier choice and keeps
`ad_user_data`/`ad_personalization` denied. The new UTM handoff remains disabled
(`BOOKING_ATTRIBUTION_ENABLED = false`) and nothing has been published.

## Provider and legal evidence register — accessed 10 December 2026

These sources support bounded wording only. Official search excerpts were
available for Jotform, Stripe, Microsoft, Google and ICO; direct page retrieval
for those hosts failed in this environment because the hosts did not resolve.
The excerpts are not account-specific terms, settings or legal approval.
Confirm applicable contracts, settings and service configuration before
publishing claims about this business.

| Title and URL | Applicable service | Exact supported fact | Evidence type / limits |
|---|---|---|---|
| [Guidance on storage and access technologies](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/) | Browser storage, analytics and identifiers | ICO's final guidance covers PECR and relevant UK GDPR requirements for device storage/access; consent is required unless an applicable exception applies. | Regulator guidance, published 29 April 2026; general guidance, not approval of this implementation. |
| [How should we obtain, record and manage consent?](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/consent/how-should-we-obtain-record-and-manage-consent/) | Demonstrating UK GDPR consent | Controller must be able to demonstrate consent. ICO recommends online records of the submitted choice and timestamp linked to the applicable capture-form wording/version; it does not specify a universal server-side technology. | Regulator guidance, official search excerpt accessed 10 December 2026; legal sufficiency remains context-specific and requires human review. |
| [About offline conversion imports](https://support.google.com/google-ads/answer/2998031?hl=en-001) and [Guidelines for importing offline conversions](https://support.google.com/google-ads/answer/15081888?hl=en) | Google Ads paid-conversion import | Google documents offline conversion import using click identifiers and conversion times, duplicate handling, and current migration to Data Manager workflows. | Official Google Ads Help, current search results accessed 10 December 2026; account interface, mapping, identifier persistence and consent remain unverified. Do not use enhanced-conversion customer data for this preparation. |
| [Jotform Privacy Policy](https://www.jotform.com/privacy/) | Paid Jotform form and submissions | Jotform's policy describes submission data on provider servers/backups and use of subprocessors; its stated retention/deletion terms depend on account/form state and legal obligations. | Provider-published policy / official search excerpt only; exact region, contract, subprocessors, account controls and retention for form `262622799830063` remain unverified. |
| [How to Delete Form Submission Data](https://www.jotform.com/help/377-how-to-delete-form-submission-data/) | Jotform submission management | Jotform documents submission deletion/trash controls, a 30-day trash period and an auto-delete feature. | Provider-published help / official search excerpt only; no deletion or auto-delete settings were inspected or changed for this account. |
| [Redact personal data](https://docs.stripe.com/privacy/redaction?locale=en-GB) and [Handling customer deletion requests](https://docs.stripe.com/privacy/deletion-requests?locale=en-GB) | Stripe payment records | Stripe documents redaction controls and notes legal/operational requirements can require data to remain; redaction availability depends on object and timing. | Provider-published docs / official search excerpts only; account, payment, eligibility, retention and deletion state are unverified. |
| [Teams meeting recording and transcript storage](https://learn.microsoft.com/en-us/microsoftteams/tmr-meeting-recording-change) and [Teams retention](https://learn.microsoft.com/en-us/purview/retention-policies-teams) | Microsoft Teams, OneDrive and SharePoint | Microsoft documents that meeting recordings/transcripts can be stored in OneDrive or SharePoint by meeting type and configured retention affects deletion. | Provider-published docs / official search excerpts only; this site's tenant, actual transcription path, storage location and retention policy are unverified. |
| [Set up consent mode on websites](https://developers.google.com/tag-platform/security/guides/consent) | Google tag consent mode | Google says set defaults before tags, update states after visitor choice, and keep `analytics_storage`, `ad_storage`, `ad_user_data` and `ad_personalization` distinct. | Provider-published implementation guidance / official search excerpt; code is locally tested, not production-observed. |
| [Data retention](https://support.google.com/analytics/answer/7667196?hl=en) | Google Analytics 4 | GA4 retention is configurable for user- and event-level data at property level, with deletion according to the configured period. | Provider-published help / official search excerpt; actual property and retention settings are unknown. |
| [Measure web key events from GA4 properties](https://support.google.com/google-ads/answer/9520128?hl=en-GB) and [Create conversions from Analytics key events](https://support.google.com/google-ads/answer/10632359?hl=en-GB) | GA4 to Google Ads import | Google documents numeric event values, conversion counting options, and that GA4-imported actions may default to Secondary. | Provider-published help / official search excerpts; no property link, conversion action or Ads account setting was accessed. |
| [Securing your GitHub Pages site with HTTPS](https://docs.github.com/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https) | Static site hosting | GitHub documents that HTTPS enforcement redirects HTTP requests to HTTPS. The read-only Pages API response reported the custom domain and approved certificate, but `https_enforced` was `false`; the public hostname did not resolve from this environment. | Provider-published documentation plus repository hosting configuration, accessed 10 December 2026. No setting was changed. |

| Owner-provided or code-derived fact | Classification | Scope |
|---|---|---|
| Consent choices are separate; historical analytics consent must not grant booking-source or advertising permission. | Owner decision and code behavior | Current branch; not production verified. |
| Jotform form `262622799830063` is reported by the owner to have one optional hidden Short Text `booking_source_consent`, empty default. | Owner-provided fact | Not independently inspected; submission persistence unverified. A submitted value is browser-supplied status, not proof by itself. |
| First/latest UTM values are held in browser `sessionStorage` only with a current explicit source choice and are not submitted as first-touch fields. | Code behavior | Feature flag remains off; no live capture. |
| A local-storage timestamp suppresses the mailing-list invitation for 30 days. | Code behavior | Existing website behavior, not attribution storage. |
| `SingTheEasyWay_Consent` is written with a 365-day cookie expiry; GA4 loads only after analytics consent. | Code behavior | Does not establish GA4 property-level retention. |
| The public-site base URL uses GitHub Pages `main` branch/root; Pages API says HTTPS enforcement is off. | Hosting configuration | Public content could not be fetched in this environment; no DNS/settings modification authorized. |
| No approved SharePoint website source or evidence was available or inspected for this release review. | Unavailable evidence | Do not infer SharePoint content, authority or publication state; preserve it unchanged. |

Do not treat provider-policy descriptions as proof of this business's
contract, data region, subprocessor list, account retention controls, deletion
execution or lawful basis. The public wording therefore avoids exact provider
retention periods, fixed processing locations, international-transfer
mechanisms and deletion guarantees.

### Outstanding owner/privacy decisions before activation

- Approve the purpose, lawful basis and actual consent model for collecting
  campaign parameters, storing them in session storage, and associating them
  with Jotform submissions and verified Stripe records. The new interface
  requires separate choices; old analytics/marketing records normalize the
  new choices to off.
- Decide whether the existing consent recordkeeping model is adequate for a
  submission-level attribution decision. The owner has confirmed that the
  `booking_source_consent` field now exists on the paid form as one optional
  Hidden Short Text field with an empty default and URL prepopulation; intended
  values are exactly `granted` and `denied`. No direct Jotform change or
  independent inspection was performed in this repository task. The
  URL-prefilled value is browser-reported status, not proof of informed
  consent. Do not recreate the field, repurpose `analytics_consent` or
  `ads_consent`, or treat the field as consent audit evidence.
- Confirm what “temporarily” means in practice, the browser/session expiry,
  what happens to attribution after withdrawal, and the applicable Jotform and
  Stripe retention/deletion arrangements. Do not promise provider deletion or
  a fixed retention period without evidence.
- A client cookie or Jotform-prefilled status alone is not independent proof.
  The specific evidence gap and proportionate remedy are set out once in the
  Privacy decision record above. If the controller considers the present model
  inadequate, keep attribution disabled until a separately authorized
  remedy is implemented and verified.
- Approve safeguards for untrusted URL parameters, including avoiding or
  removing personal information accidentally included in campaign tags.
- Decide whether GA client/session identifiers remain in booking URLs and
  submissions under the existing disclosure; this proposal does not resolve
  that separate handoff.
- Approve the separate advertising-identifier purpose and wording before any
  publication or use; the prepared setting defaults off and is independent of
  analytics and booking-source permission.
- Decide whether enquiry attribution is in scope. It is not implemented by
  this handoff and is not established by the proposed wording.

Until these decisions, any necessary consent-control and published-policy
changes, the approved evidence model and production verification are
complete, keep the new handoff
disabled. The draft is not evidence that Jotform has saved attribution values,
that Stripe reconciliation has been run on live data, or that GA4 measures
completed bookings or revenue.

The existing booking link attribution does not prove Jotform or Stripe received
its source parameters. It is website JavaScript, not evidence of Jotform saved
configuration or GA4/Ads processed reporting.

## Reconciliation report contract

The repeatable command accepts JSON arrays (or `{ "records": [...] }`) from
authorized read-only exports. It filters Jotform submissions by submission
date, includes matching PaymentIntents for those submissions, filters
unmatched Stripe records by Stripe creation date, and includes ad spend only
when the supplied calendar-month period is wholly covered by the requested
reporting period. Unknown dates and excluded/partial-period inputs are counted
as exceptions; values are not coerced to zero.

```sh
node assets/scripts/revenue-reconciliation.mjs \
  --jotform /secure/path/jotform-metadata.json \
  --stripe /secure/path/stripe-payment-metadata.json \
  --ad-spend /secure/path/verified-ad-spend.json \
  --period-start YYYY-MM-DD \
  --period-end YYYY-MM-DD \
  --provenance authorized-read-only-export \
  --out-dir /secure/path/redacted-report
```

Omit an unavailable input rather than inventing an empty/zero value; a
not-supplied input is treated as no supplied records and must be described as
such in the run record. For test fixtures use
`--provenance synthetic-fixture`; never label fixtures as production evidence.
Without `--out-dir`, the redacted JSON is written to stdout. Only
`reconciliation-report.json` is written to the selected output directory; keep
both source imports and report in access-controlled storage and do not commit
or attach customer-level exports.

Schema version 1 includes report generation time, reporting-period bounds,
input provenance and record counts, redaction declarations, eligible and
unattributed paid-booking counts, aggregate source/medium/campaign/service
dimensions, first/latest/session-source summaries, UTM content/term/ID
summaries, click-ID presence categories, verified ad-spend/CPA fields, and
exception counts by fixed code. It omits customer-level rows, submission and
PaymentIntent IDs, raw click IDs and exception details. Source/campaign labels
must be reviewed for personal data before setting
`source_dimensions_reviewed: true`; email-like and UK-phone-like strings are
rejected automatically, but that pattern check is not a complete PII detector.
Never serialize `reconcile()` directly: its internal result contains
record-level identifiers and raw source values.

The exact next legitimate-record check is read-only: after a legitimate
post-activation booking exists, use the existing authorized Jotform read-only
access to inspect only that submission's UTM and consent-status fields, then
verify its PaymentIntent linkage with the existing Stripe read-only verifier.
The Jotform field alone does not establish what notice was shown or when a
choice was made. Apply the documented controller decision to determine
whether the available record for that submission is sufficient. Until the
controller accepts the model and the record meets it, leave
`booking_source_consent_verified` false and report source as unknown. Only
after separately reviewing the source dimensions
against an approved non-personal taxonomy may the minimized metadata import
set `source_dimensions_reviewed: true`. Then run the command above on the
securely stored metadata exports. Until then, field persistence is `PENDING
NEXT LEGITIMATE BOOKING`, not a failed code test.

### Exact release sequence and dependencies

1. Matt, as controller, records the decisions above, confirms the provider
   facts material to the published wording and authorizes publication.
   Qualified privacy/legal advice may be obtained if he needs help resolving
   the lawful-basis, storage/access or evidence questions; a separate
   independent review is not assumed to be a legal or GitHub prerequisite.
   Do not activate booking-source or advertising-identifier handoff until
   the relevant purpose, permission and evidence decisions are documented.
2. Keep the owner-confirmed Jotform field as configured; do not recreate or
   change it. After separately approved website publication, verify the
   existing saved form behavior and submission persistence using authorized
   existing records where available. Do not create a test booking or payment.
3. Matt approved merging PR #69 and publishing the website changes on
   10 December 2026. Keep `BOOKING_ATTRIBUTION_ENABLED` false during
   publication unless activation is separately approved after Step 1.
4. After separate activation approval, enable the feature in an authorized
   change and verify live consent acceptance, rejection and withdrawal,
   URL-tamper resistance, permitted UTM handoff, and no optional data when
   denied or unchosen. Do not infer success from source tests.
5. Use existing legitimate Jotform and read-only Stripe records to reconcile
   submission, PaymentIntent, service, amount, GBP currency, settled status,
   refunds/disputes, duplicates and any separately reviewable consent
   evidence. Do not request or create another payment if existing records
   suffice. Keep attribution unknown where evidence is absent.
6. Confirm the GA4 property and stream, observe actual processing of the
   Consultation-specific event after authorized Worker release, and verify
   consent, £25 GBP value, refunds and deduplication. A transport response,
   source test or event name is not processing evidence.
7. Configure exactly one primary Ads conversion only after the method is
   selected and verified. The recommended route is one standard Google Ads
   offline conversion import via Data Manager, using a supported separately
   permitted click ID, authoritative conversion timestamp, verified payment
   and stable transaction/order identifier. It is independent of Worker
   deployment but remains blocked until consent-model adequacy, ID
   persistence, mapping and payment evidence are verified. Do not also import
   the same Consultation through GA4.
8. Resolve paid-form Consultation selection, mobile/HTTPS destination,
   account linking, current campaign controls and final ads. The proposed
   first test is £5 average daily for up to 14 days, with daily monitoring and
   a £35 pause trigger if no verified Consultation has processed. Obtain
   explicit budget approval and either verify any required total-spend cap or
   record that the daily budget is not a hard £70 limit. Matt's separate
   launch approval is required after all gates pass. No campaign, spend or
   account change is authorized by this document.

## Jotform field status and handoff contract

The owner confirms that paid form `262622799830063` now contains exactly one
optional Hidden Short Text field labelled and uniquely named
`booking_source_consent`, with an empty default and URL prepopulation enabled.
The website's intended supplied values are `granted` and `denied`; a missing,
empty or any other value means no established permission. The text field does
not itself constrain submitted values, authorize tracking, or prove informed
consent. Existing UTM, advertising, analytics, payment, notification and
booking configuration was reported preserved. No Jotform setting was changed
or independently inspected in this repository task; do not recreate or alter
the field.

The six confirmed UTM fields and existing click-ID, consent and GA identifier
fields remain unchanged. Submission-level persistence has not been
independently verified. The website's prepared handoff sends only the latest
supported UTM values; first-source state remains in browser session storage
and is not in the confirmed Jotform mapping. Consequently, a first-source to
payment view is not production-available through this mapping.

The website feature remains disabled by default. After separate approval to
activate it, website code may set this field to `granted` only from its own
saved, affirmative booking-source choice, or `denied` only from an explicit
saved rejection. For missing, legacy or malformed preferences, omit it. The
website must strip any URL-supplied `booking_source_consent` value and must
never use a Jotform/URL value to change the consent state or start capture.
When permission is absent or denied, no optional UTM values are passed.

Even when populated, this hidden field is a record of the browser-reported
choice, not independent proof that informed consent was given; a URL value can
be tampered with. The offline reconciler therefore recognizes only the exact
`granted` value and additionally requires an operator-provided
`booking_source_consent_verified: true` backed by separate, independently
reviewable consent evidence. This verification property belongs only in an
authorized reconciliation import, not in Jotform or the URL. If no such
evidence exists, leave it false/absent and report source as unknown. Do not
replay, create a payment or modify the live form as part of this procedure.

Advertising identifiers remain a separate purpose. The reconciler does not
attribute a click ID from the Jotform `ads_consent` value alone; an
operator-provided `advertising_consent_verified: true` must be supported by
separate reviewable evidence as well. A valid click ID with no verified
advertising choice is reported as an exception and does not receive Google Ads
source credit. Click IDs do not require booking-source/UTM consent, and
booking-source consent does not authorize click-ID processing. Apply the
same privacy evidence-model review separately to the advertising choice.
The existing `ads_consent` value is also browser-reported status, not
independent evidence of the separate advertising choice.

Required hidden-field candidates:

| Candidate field | Suggested Jotform hidden-field name | Validated values |
|---|---|---|
| Source | `utm_source` | Exact supplied non-empty text, maximum 500 characters |
| Medium | `utm_medium` | Exact supplied non-empty text |
| Campaign | `utm_campaign` | Exact supplied non-empty text |
| Content | `utm_content` | Exact supplied non-empty text |
| Term | `utm_term` | Exact supplied non-empty text |
| Campaign ID | `utm_id` | Exact supplied non-empty text |
| Google click ID | `gclid` | Only with separate affirmative advertising permission |
| iOS Google click ID | `gbraid` | Only with separate affirmative advertising permission |
| iOS web click ID | `wbraid` | Only with separate affirmative advertising permission |

After separate website deployment approval, verify on desktop and mobile that
the existing form opens with the supported URL fields and inspect an
authorised existing submission for saved values where available. Do not
require a new booking or payment. Preserve `bookingOptions`, amounts,
PaymentIntent, notifications, conditional logic and redirect behaviour.

## Reconciliation

The deterministic match key is Jotform `submission_id` to one exact Stripe
PaymentIntent. Customer name is never used as a match key.

A row is included only when:

- submission and PaymentIntent IDs are unique;
- the selected service matches the known expected amount;
- Jotform and Stripe currency are GBP;
- Stripe status is `succeeded`;
- captured and received amounts equal the expected minor-unit amount;
- no dispute or full refund excludes the transaction;
- no conflicting evidence remains.

The report separately records:

- submission received;
- payment created/pending/failed/cancelled;
- captured/succeeded;
- partial or full refund;
- dispute;
- unmatched Jotform or Stripe record;
- duplicate submission or PaymentIntent;
- missing source;
- ambiguous source;
- amount/currency/service mismatch.

Refunded test payments are never customer revenue. A Stripe fee value is used
only when the import explicitly marks it `fee_verified: true`; otherwise fees
remain unknown. Aggregate
net-after-fee is `null` if an included fee is unknown, with known fee subtotals
and unknown counts kept separately. Source/medium, campaign, first/latest/
booking-session source and booking-date summaries remain distinct. Campaign
data is excluded from attribution unless the consent evidence model has been
approved and an operator has verified that the available record satisfies it.
The Jotform `booking_source_consent` value is only a URL-prefilled copy of
the website's choice, not proof by itself. The reconciliation import requires
an operator attestation `booking_source_consent_verified: true`; this is not
a Jotform field and must never be copied from the URL or hidden field. Until
the review and record check pass, source and campaign dimensions remain
unknown. Google click IDs require a separate explicit advertising choice and
the same privacy evidence-model review.
Advertising spend is used only when the import explicitly marks its amount
`verified: true`, and is joined to paid-booking counts only for a matching
platform, campaign and month. Unverified or missing spend and a missing
denominator are not reported as zero or zero CPA.

## Attribution model

The report distinguishes:

- first known source;
- latest known non-direct source;
- booking-session source;
- unknown or unattributed.

These are a booking reconciliation model, not a claim to replicate GA4 or
Google Ads attribution. A visitor found on TikTok and later arriving from
Google is assigned by the separately defined booking-session and source rules;
it must not be counted as revenue in both platforms.

## Revenue views

The reconciliation JSON provides platform, source/medium, campaign, service,
booking-date and week-start summaries, one transaction view and one exceptions
view. It includes cost per paid booking only where verified spend and a
matching paid-booking count are available. Unknown values remain `null`, not
zero.

No visitor, enquiry, booking-start or paid-booking count is fabricated. Synthetic
fixtures must remain explicitly labelled and never presented as business
performance.

## Google Ads

The existing campaign pack remains NOT READY and the original campaign is
deleted. Recommend one standard Google Ads offline-conversion action through
the current Data Manager route, using a supported separately permitted click
ID and a verified paid Consultation record. This does not depend on Worker
deployment. `consultation_booking_complete` remains a separate unverified
GA4 event and must not also be imported for the same booking.
`booking_complete`, `generate_lead`, clicks, page views and thank-you visits
remain secondary or excluded.

No campaign, goal, budget, bidding or billing change is included.

The selected ad destination is `https://singtheeasyway.com/lessons.html`;
its new first-screen CTA names the paid £25 Consultation and links to the
existing form. The source change is unpublished, and live/mobile behavior and
Jotform service selection are not verified.

| Scenario | Planning value | Status |
|---|---|---|
| Initial experiment | £5 average daily for up to 14 days; about £70 nominal spend | Not approved. Average daily budget can spend up to £10 on one day and has a monthly limit of 30.4 × average daily budget (£152 for a full active month). The £35 pause trigger if no verified Consultation has processed is operational, not a hard £70 cap. |
| Later staged ceiling | Up to £2,000 only after the first experiment demonstrates verified economics and capacity | Not approved. This is not a 60-day commitment or automatic campaign; release only in separately owner-approved tranches with performance review. |

Google may spend up to twice the average daily budget on a day; the monthly
limit is 30.4 times that budget for most campaigns. Ad scheduling does not
reduce the monthly limit. If Matt requires a strict £70 cap, verify that a
supported Search campaign-total control is available and confirm its terms
and billing scope; otherwise, do not launch. Alerts and manual pauses are
not equivalent to a hard cap. See [Google Ads spending limits](https://support.google.com/google-ads/answer/10486637?hl=en)
and [Search campaign total budgets](https://support.google.com/google-ads/answer/15137812?hl=en).

Existing RSA candidates use up to 15 headlines of 30 characters and 4
descriptions of 90 characters. No CPC, search volume or conversion forecast
is asserted; the owner-reported December export is not accessible here. The
paid booking form is `https://pci.jotform.com/form/262622799830063`; the final
campaign URL is `https://singtheeasyway.com/lessons.html`. Live route,
Consultation selection, consent, attribution and mobile behavior remain
unverified. The recommended single Ads conversion method is a standard
offline conversion import via Data Manager, using a supported click ID,
conversion time, verified payment, value/currency and stable transaction
identifier. Use the current Google-provided template and avoid enhanced
conversion personal data. Consent-model adequacy, ID persistence, and
account-specific import mapping remain blockers. Do not import the same
booking through the GA4 event as well. This Ads import is distinct from basic
offline revenue reporting, which can run from verified payment evidence with
source left unknown.

## Owner-side verification

This plan is future production verification, not evidence that any check has
passed. Do not send live events, create a payment or modify provider/account
settings under this preparation.

1. Match Measurement ID `G-72QBZSZZBP` to Matt's correct GA4 property and web
   stream; verify Consent Mode defaults and the actual published consent
   behavior. Do not infer the GA4 property ID from a Measurement ID alone.
2. Use the owner-confirmed existing Jotform field configuration; do not
   recreate or alter fields. Verify URL-prefill persistence in authorized
   existing submission records where possible. Verify General and
   Professional Enquiry routes remain distinct. Do not ask for a new booking.
3. Use only separately authorized existing Jotform and read-only Stripe
   evidence to reconcile the submission ID with one exact PaymentIntent,
   selected service, GBP amount received, successful status, refunds/disputes
   and duplicate references. Treat test refunds as non-revenue.
4. Verify acceptance/rejection/withdrawal and which consent status and latest
   UTM values were persisted, using authorized existing records where
   possible. The hidden status is not independent proof of consent. Follow
   the consent evidence decision above before attributing source. Confirm
   first/latest source limits: the current form mapping can receive latest
   UTMs only.
5. After a separately authorized Worker release, verify one
   `consultation_booking_complete` for an eligible paid £25 Consultation only,
   no duplicate, no unpaid/refunded event, and no claim from a thank-you view.
   Confirm event processing in the correct GA4 property after normal delay;
   HTTP 2xx or source-level tests do not prove processing.
6. Confirm the correct Google Ads account is linked, auto-tagging and
   attribution are evidenced, and only the single paid Consultation action
   is primary. Never import both GA4 and offline Ads conversions for one
   payment.
7. Reconcile source/medium/campaign, paid count, gross, refunds, net before
   fees, verified fees, spend and CPA against matched authorized records.
   Keep unknowns distinct from zero and do not claim perfect cross-device
   attribution.
8. Separately verify campaign billing, final URL and mobile experience,
   network/location/bidding/negative/asset/policy settings, £5 average daily
   setting, up-to-14-day end/review, £35 pause trigger and whether a hard
   total cap is available. Obtain Matt's explicit spend and launch approval
   before any campaign or expenditure.

## Controller decision and advice boundary

Matt's commercial approval can confirm the service offer and prices, selected
landing page, intended measurement purposes, provider facts known to the
business, and whether to keep attribution disabled. That approval is not
legal advice or certification. As controller, Matt must document the lawful
basis and applicable device-storage/consent decisions, decide whether the
wording, withdrawal and existing consent evidence are adequate, and confirm
material provider roles/data flows before publication or activation.
Qualified privacy/legal advice may be obtained if needed; no independent
review requirement is presumed unless an applicable law, contract or actual
repository rule establishes one. The cited provider documents and public
search excerpts are general guidance, not evidence of account configuration.

The existing 30-day local-storage timestamp used to suppress the optional
mailing-list invitation is described separately in Privacy Policy section 11
but is not controlled by the three optional choices. The controller must
assess its purpose and applicable device-storage requirements; do not assume
the current consent choices cover it. It is outside this attribution handoff
and was not changed here.

The current cookie and Jotform values are browser-reported, not independent
submission-correlated consent evidence. No database, Worker, Durable Object,
Jotform field or new tracking infrastructure is authorized to solve that
gap. Keep `BOOKING_ATTRIBUTION_ENABLED=false` and source/revenue attribution
fail-closed unless the controller has documented a proportionate and
reviewable evidence basis. If it is indispensable and remains unavailable, do
not activate source attribution; continue only those offline revenue reports
supported by verified payment records, with source unknown.

Exact activation gates: controller's documented privacy/evidence decision
(with qualified advice if needed); provider-fact confirmation; any GitHub
reviews/checks actually required; separate merge/publication authorization;
HTTPS, SEO and mobile verification; live consent
accept/reject/withdrawal checks; Jotform persistence verified from existing
legitimate records; existing legitimate Stripe reconciliation; correct GA4
property/stream and processed deduplicated Consultation event; one
non-duplicated Ads conversion method; and separate campaign, budget and
advertising-launch approval. None of these approvals is implied by this
offline package.

## Implementation delivery status — 10 December 2026

- **Implemented:** Offline consent, attribution, reconciliation, Privacy
  Policy draft, selected `/lessons.html` campaign destination, campaign pack,
  and lowercase legacy logo filenames on the existing PR branch.
- **Tested:** 57 focused synthetic consent, attribution, reconciliation and
  client tests passed; the site checker passed 83 pages; JavaScript syntax
  checks and `git diff --check` passed. Both renamed logo files have unchanged
  bytes.
- **Committed and pushed:** The original PR head was
  `27a1dc5290564abc7e3f5eba4c17c76ac3940127` on
  `copilot/jotform-attribution-handoff-20261209`. The current PR head after
  the controller-record correction will be reported after the update is
  committed and pushed.
- **PR state:** Open and Ready for review; GitHub reports `CLEAN`, no checks,
  no review requests and no submitted review. The rulesets query returned no
  rules; classic branch-protection details are inaccessible, so the exact
  mandatory approval rule is unknown. Do not infer a review requirement or
  bypass one GitHub enforces at merge time.
- **Merged, deployed, production verified:** No. No live form, payment,
  Worker, GA4 or Ads settings were changed. `BOOKING_ATTRIBUTION_ENABLED`
  remains `false`.
- **Outstanding:** existing-record verification
  of Jotform field persistence before attribution or offline Ads import.
  Campaign configuration, measurement, budget and launch approvals remain
  unconfigured and unauthorized. Do not recreate the Jotform field; preserve
  unknown attribution where evidence is insufficient.
