import test from 'node:test';
import assert from 'node:assert/strict';
import { captureSourceParams, classifySource, mergeBookingSource, decorateBookingUrl, initAttributionCapture } from '../js/attribution-source.mjs';
import { createRedactedReport, reconcile, selectPeriodInputs } from './revenue-reconciliation.mjs';

const booking = (overrides = {}) => ({
  submission_id: '555555555555555',
  payment_intent_id: 'pi_Synthetic123456',
  service: 'consultation',
  amount_gbp_minor: 2500,
  currency: 'GBP',
  booking_date: '2026-12-09',
  campaign: 'STEW_UK_Consultation_Search_14d',
  booking_source_consent: 'granted',
  booking_source_consent_verified: true,
  source_dimensions_reviewed: true,
  ads_consent: '1',
  advertising_consent_verified: true,
  utm_source: 'google',
  utm_medium: 'cpc',
  gclid: 'synthetic-gclid',
  ...overrides,
});
const payment = (overrides = {}) => ({
  id: 'pi_Synthetic123456',
  status: 'succeeded',
  amount: 2500,
  amount_received: 2500,
  currency: 'gbp',
  refunds: [],
  disputed: false,
  ...overrides,
});

test('captures only supported, supplied source parameters', () => {
  assert.deepEqual(captureSourceParams('?utm_source=google&utm_campaign=search&unknown=x'), {
    utm_source: 'google',
    utm_campaign: 'search',
  });
  assert.deepEqual(captureSourceParams(''), {});
  assert.deepEqual(captureSourceParams(`?utm_source=${'x'.repeat(501)}&utm_campaign=valid%0Avalue`), {});
  assert.deepEqual(captureSourceParams(`?utm_source=${'x'.repeat(501)}&utm_campaign=valid`), { utm_campaign: 'valid' });
  assert.deepEqual(captureSourceParams('?gclid=short&gbraid=INVALID!'), {});
  assert.deepEqual(captureSourceParams('?utm_source=google&utm_campaign=person%40example.com'), {});
  assert.deepEqual(captureSourceParams('?utm_source=google&utm_term=%2B447700900123'), {});
});

test('distinguishes paid and organic Google traffic and direct traffic', () => {
  assert.equal(classifySource({ gclid: 'CLICKIDENTIFIER123' }).platform, 'google_ads');
  assert.equal(classifySource({ gclid: 'short' }).platform, 'unknown');
  assert.equal(classifySource({ utm_source: 'google', utm_medium: 'organic' }).platform, 'google_organic');
  assert.equal(classifySource({}, 'https://www.google.com/search').platform, 'google_organic');
  assert.equal(classifySource({}, 'https://www.tiktok.com/').platform, 'tiktok');
  assert.equal(classifySource({}, 'https://www.instagram.com/').platform, 'instagram');
  assert.equal(classifySource({}, 'https://www.facebook.com/').platform, 'facebook');
  assert.equal(classifySource({}, 'https://www.youtube.com/').platform, 'youtube');
  assert.equal(classifySource({}, '').platform, 'direct');
  assert.equal(classifySource({ utm_source: 'tiktok' }).platform, 'tiktok');
  for (const [source, expected] of [['instagram', 'instagram'], ['facebook', 'facebook'], ['youtube', 'youtube']]) {
    assert.equal(classifySource({ utm_source: source }).platform, expected);
  }
  assert.equal(classifySource({}, 'https://www.example.org/article').platform, 'referral');
  assert.equal(classifySource({ utm_source: 'google', utm_medium: 'social' }).platform, 'unknown');
  assert.equal(classifySource({}, 'not a URL').platform, 'unknown');
});

test('preserves first and latest source and handles a direct later visit', () => {
  const first = mergeBookingSource(null, { utm_source: 'tiktok', utm_medium: 'social' }, '');
  assert.equal(first.first.utm_source, 'tiktok');
  const latest = mergeBookingSource(first, {}, 'https://www.google.com/');
  assert.equal(latest.first.utm_source, 'tiktok');
  assert.equal(latest.platform, 'tiktok');
  assert.deepEqual(decorateBookingUrl('https://pci.jotform.com/form/262622799830063', { captured: { utm_source: 'tiktok' } }).includes('utm_source=tiktok'), true);
});

test('duplicate and mixed-version source values are rejected rather than mixed', () => {
  assert.deepEqual(captureSourceParams('?utm_source=google&utm_source=tiktok'), {});
});

test('failed, pending, cancelled and unmatched payments produce exceptions', () => {
  for (const status of ['processing', 'requires_payment_method', 'canceled']) {
    const report = reconcile({ jotform: [booking()], stripe: [payment({ status })] });
    assert.equal(report.transactions.length, 0);
  }
  assert.ok(reconcile({ jotform: [booking()], stripe: [] }).exceptions.some((x) => x.code === 'unmatched_submission'));
});

test('matches a successful GBP payment deterministically and excludes full refunds', () => {
  const report = reconcile({ jotform: [booking()], stripe: [payment()] });
  assert.equal(report.transactions.length, 1);
  assert.equal(report.transactions[0].net_retained_before_fees_minor, 2500);
  const refunded = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 2500, status: 'succeeded' }] })] });
  assert.equal(refunded.platform_summary.google || undefined, undefined);
  assert.equal(refunded.transactions[0].refund_status, 'fully_refunded');
});

test('partial refunds are retained and aggregated', () => {
  const report = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 500, status: 'succeeded' }] })] });
  assert.equal(report.transactions[0].refunded_amount_minor, 500);
  assert.equal(report.transactions[0].net_retained_before_fees_minor, 2000);
  assert.equal(report.platform_summary.google_ads.count, 1);
});

test('duplicate submission and duplicate PaymentIntent are exceptions', () => {
  const report = reconcile({ jotform: [booking(), booking()], stripe: [payment(), payment()] });
  assert.ok(report.exceptions.some((x) => x.code === 'duplicate_submission'));
  assert.ok(report.exceptions.some((x) => x.code === 'duplicate_payment_intent'));
});

test('unmatched Stripe payment and ambiguous service are reported', () => {
  const unmatched = reconcile({ jotform: [], stripe: [payment()] });
  assert.ok(unmatched.exceptions.some((x) => x.code === 'unmatched_payment'));
  const ambiguous = reconcile({ jotform: [booking({ service: 'unknown' })], stripe: [payment()] });
  assert.ok(ambiguous.exceptions.some((x) => x.code === 'ambiguous_service'));
});

test('amount and currency mismatches fail closed', () => {
  assert.ok(reconcile({ jotform: [booking({ amount_gbp_minor: 15000 })], stripe: [payment()] }).exceptions.some((x) => x.code === 'jotform_amount_mismatch'));
  assert.ok(reconcile({ jotform: [booking({ currency: 'EUR' })], stripe: [payment()] }).exceptions.some((x) => x.code === 'currency_mismatch'));
  assert.ok(reconcile({ jotform: [booking()], stripe: [payment({ amount: 15000 })] }).exceptions.some((x) => x.code === 'stripe_amount_mismatch'));
});

test('one PaymentIntent cannot be counted twice across repeat imports', () => {
  const first = reconcile({ jotform: [booking()], stripe: [payment()] });
  const repeated = reconcile({ jotform: [booking(), booking()], stripe: [payment(), payment()] });
  assert.equal(first.transactions.length, 1);
  assert.equal(repeated.transactions.length, 0);
});

test('missing source is unknown and refunded tests are excluded', () => {
  const report = reconcile({ jotform: [booking({ utm_source: null, gclid: null })], stripe: [payment()] });
  assert.equal(report.transactions[0].marketing_source, 'unknown');
  assert.equal(report.platform_summary.unknown.count, 1);
  const refunded = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 2500, status: 'succeeded' }] })] });
  assert.equal(refunded.platform_summary.google_ads, undefined);
});

test('report aggregates revenue and ad spend without inventing values', () => {
  const report = reconcile({ jotform: [booking({
    first_source: { utm_source: 'tiktok', utm_medium: 'social' },
    latest_source: { utm_source: 'google', utm_medium: 'cpc' },
  })], stripe: [payment({ balance_transaction_fee: 75, fee_verified: true })], adSpend: [{ period: '2026-12', platform: 'google_ads', campaign: 'STEW_UK_Consultation_Search_14d', spend_minor: 1000, verified: true }] });
  assert.equal(report.ad_spend[0].spend_minor, 1000);
  assert.equal(report.ad_spend[0].spend_verified, true);
  assert.equal(report.ad_spend[0].paid_booking_count, 1);
  assert.equal(report.ad_spend[0].cost_per_paid_booking_minor, 1000);
  assert.equal(report.platform_summary.google_ads.net_after_fees_minor, 2425);
  assert.equal(report.campaign_summary.STEW_UK_Consultation_Search_14d.count, 1);
  assert.equal(report.transactions[0].first_source.utm_source, 'tiktok');
  assert.equal(report.transactions[0].latest_source.utm_source, 'google');
  assert.equal(report.source_medium_summary['google / cpc'].count, 1);
  assert.equal(report.booking_date_summary['2026-12-09'].count, 1);
  assert.equal(report.first_source_summary.tiktok.count, 1);
  assert.equal(report.latest_source_summary.google.count, 1);
  assert.equal(report.click_id_presence_summary.present_verified.count, 1);
});

test('report period filtering is explicit and excludes partial-month spend', () => {
  const selected = selectPeriodInputs({
    jotform: [
      booking(),
      booking({ submission_id: 'old-submission', payment_intent_id: 'pi_OldSynthetic123', booking_date: '2026-11-30' }),
      booking({ submission_id: 'unknown-date', payment_intent_id: 'pi_UnknownDate123', booking_date: 'invalid' }),
    ],
    stripe: [
      payment(),
      payment({ id: 'pi_UnmatchedSynthetic123', created_at: '2026-12-12T10:00:00Z' }),
      payment({ id: 'pi_OldSynthetic123', created_at: '2026-11-30T10:00:00Z' }),
      payment({ id: 'pi_UnknownStripeDate123' }),
    ],
    adSpend: [
      { period: '2026-12', platform: 'google_ads', campaign: 'december', spend_minor: 500, verified: true },
      { period: '2026-11', platform: 'google_ads', campaign: 'november', spend_minor: 400, verified: true },
    ],
  }, '2026-12-01', '2026-12-31');
  assert.equal(selected.jotform.length, 1);
  assert.equal(selected.stripe.length, 2);
  assert.equal(selected.adSpend.length, 1);
  assert.equal(selected.counts.jotform_outside_period, 1);
  assert.equal(selected.counts.jotform_date_unknown, 1);
  assert.equal(selected.counts.stripe_date_unknown, 1);
  assert.equal(selected.counts.ad_spend_outside_or_partial_period, 1);
  assert.ok(reconcile(selected).exceptions.some((item) => item.code === 'unmatched_payment'));
});

test('published report schema contains aggregates only and redacts identifiers and raw click IDs', () => {
  const detailed = reconcile({
    jotform: [booking({
      submission_id: 'sensitive-submission-id',
      payment_intent_id: 'pi_SensitivePaymentId',
      gclid: 'synthetic-private-click-id',
      campaign: 'person@example.com',
      utm_campaign: 'person@example.com',
    })],
    stripe: [payment({ id: 'pi_SensitivePaymentId' })],
  });
  const safe = createRedactedReport(detailed, {
    periodStart: '2026-12-01',
    periodEnd: '2026-12-31',
    provenance: 'synthetic-fixture',
    generatedAt: '2026-12-10T07:00:00.000Z',
    inputCounts: { jotform_input: 1, stripe_input: 1 },
  });
  const output = JSON.stringify(safe);
  for (const secret of ['sensitive-submission-id', 'pi_SensitivePaymentId', 'synthetic-private-click-id', 'person@example.com']) {
    assert.equal(output.includes(secret), false, secret);
  }
  assert.equal(safe.schema_version, 1);
  assert.equal(safe.reporting_period.start, '2026-12-01');
  assert.equal(safe.eligible_paid_booking_count, 1);
  assert.equal(safe.click_id_presence_summary.present_verified.count, 1);
  assert.equal(safe.campaign_summary.unknown.count, 1);
  assert.deepEqual(safe.redaction.raw_click_identifiers, 'omitted');
  assert.equal(Object.hasOwn(safe, 'transactions'), false);
  assert.equal(Object.keys(safe.reconciliation_exception_counts).length, 0);
});

test('consent denial produces no persistent attribution', () => {
  const fake = {
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: false, marketing: false })), referrer: '' },
    window: { location: { search: '?utm_source=google&utm_medium=cpc&gclid=secret-synthetic' } },
    sessionStorage: { getItem() { return null; }, removeItem() {}, setItem() { throw new Error('must not be written'); } },
  };
  assert.equal(initAttributionCapture(fake).state, 'consent_denied');
});

test('booking-source permission persists first/latest while marketing click IDs remain separate', () => {
  let stored = null;
  const storage = { getItem() { return stored; }, setItem(_key, value) { stored = value; } };
  const first = initAttributionCapture({
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({
      consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z',
      analytics: false, bookingSourceAnalysis: true, bookingSourceChoiceMade: true, marketing: false,
    })), referrer: '' },
    window: { location: { search: '?utm_source=tiktok&utm_medium=social&gclid=synthetic-click' } },
    sessionStorage: storage,
  });
  assert.equal(first.first.utm_source, 'tiktok');
  assert.equal(first.captured.gclid, undefined);
  const second = initAttributionCapture({
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({
      consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z',
      analytics: false, bookingSourceAnalysis: true, bookingSourceChoiceMade: true, marketing: false,
    })), referrer: 'https://www.google.com/' },
    window: { location: { search: '' } },
    sessionStorage: storage,
  });
  assert.equal(second.first.utm_source, 'tiktok');
  assert.equal(second.platform, 'tiktok');
});

test('legacy analytics consent does not grant source attribution', () => {
  const fake = {
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: true, marketing: false })), referrer: '' },
    window: { location: { search: '?utm_source=google&utm_medium=cpc' } },
    sessionStorage: { getItem() { return null; }, removeItem() {}, setItem() { throw new Error('legacy consent must not capture'); } },
  };
  assert.equal(initAttributionCapture(fake).state, 'consent_denied');
});

test('booking links outside the paid form and consent state remain unchanged', () => {
  assert.equal(decorateBookingUrl('https://form.jotform.com/263014255269052', { captured: { utm_source: 'google' } }), 'https://form.jotform.com/263014255269052');
  assert.equal(decorateBookingUrl('https://singtheeasyway.com/pricing.html', { captured: { utm_source: 'google' } }), 'https://singtheeasyway.com/pricing.html');
});

test('disputed and missing Stripe fee values remain reconciled without invented net revenue', () => {
  const disputed = reconcile({ jotform: [booking()], stripe: [payment({ disputed: true })] });
  assert.ok(disputed.exceptions.some((x) => x.code === 'payment_disputed'));
  assert.equal(disputed.transactions.length, 0);
  const missingFee = reconcile({ jotform: [booking()], stripe: [payment()] });
  assert.equal(missingFee.transactions[0].fee_minor, null);
  assert.equal(missingFee.transactions[0].net_after_fees_minor, null);
  assert.equal(missingFee.platform_summary.google_ads.net_after_fees_minor, null);
  assert.equal(missingFee.platform_summary.google_ads.fees_unknown_count, 1);
  assert.equal(missingFee.ad_spend[0], undefined);
  const unverifiedFee = reconcile({ jotform: [booking()], stripe: [payment({ balance_transaction_fee: 75 })] });
  assert.equal(unverifiedFee.transactions[0].fee_minor, null);
  assert.equal(unverifiedFee.transactions[0].net_after_fees_minor, null);
});

test('unverified spend and source consent stay unknown rather than becoming zero or attribution', () => {
  const report = reconcile({
    jotform: [booking({ booking_source_consent: 'denied', booking_source_consent_verified: false, ads_consent: '0' })],
    stripe: [payment()],
    adSpend: [{ period: '2026-12', platform: 'google_ads', campaign: 'STEW_UK_Consultation_Search_14d', spend_minor: 1000 }],
  });
  assert.equal(report.transactions[0].marketing_source, 'unknown');
  assert.equal(report.transactions[0].campaign, null);
  assert.equal(report.platform_summary.unknown.count, 1);
  assert.equal(report.ad_spend[0].spend_minor, null);
  assert.equal(report.ad_spend[0].spend_verified, false);
  assert.equal(report.ad_spend[0].cost_per_paid_booking_minor, null);
  assert.ok(report.exceptions.some((exception) => exception.code === 'source_without_booking_source_consent'));
  assert.ok(report.exceptions.some((exception) => exception.code === 'click_id_without_advertising_consent'));
});

test('a Jotform consent value alone cannot authorize source-to-revenue attribution', () => {
  const report = reconcile({
    jotform: [booking({ booking_source_consent_verified: false, ads_consent: '0', gclid: null })],
    stripe: [payment()],
  });
  assert.equal(report.transactions[0].marketing_source, 'unknown');
  assert.equal(report.transactions[0].source, 'unknown');
  assert.equal(report.transactions[0].campaign, null);
  assert.equal(report.transactions[0].booking_source_consent_verified, false);
  assert.ok(report.exceptions.some((exception) => exception.code === 'source_consent_unverified'));

  const tampered = reconcile({
    jotform: [booking({
      booking_source_consent: true,
      booking_source_consent_verified: true,
      ads_consent: '0',
      gclid: null,
    })],
    stripe: [payment()],
  });
  assert.equal(tampered.transactions[0].marketing_source, 'unknown');
  assert.ok(tampered.exceptions.some((exception) => exception.code === 'source_without_booking_source_consent'));

  const missing = reconcile({
    jotform: [booking({
      booking_source_consent: null,
      booking_source_consent_verified: true,
      ads_consent: '0',
      gclid: null,
    })],
    stripe: [payment()],
  });
  assert.equal(missing.transactions[0].marketing_source, 'unknown');
  assert.ok(missing.exceptions.some((exception) => exception.code === 'source_without_booking_source_consent'));

  const contentOnly = reconcile({
    jotform: [booking({
      booking_source_consent: 'denied',
      booking_source_consent_verified: false,
      utm_source: null,
      utm_medium: null,
      utm_content: 'synthetic-content',
      campaign: null,
      gclid: null,
      gbraid: null,
      wbraid: null,
      ads_consent: '0',
    })],
    stripe: [payment()],
  });
  assert.ok(contentOnly.exceptions.some((exception) => exception.code === 'source_without_booking_source_consent'));
  assert.equal(contentOnly.transactions[0].marketing_source, 'unknown');
});

test('campaign dimensions are omitted unless an operator has reviewed them for personal data', () => {
  const report = reconcile({
    jotform: [booking({
      source_dimensions_reviewed: false,
      utm_source: 'google',
      utm_medium: 'cpc',
      campaign: 'john-doe-private-session',
      utm_campaign: 'john-doe-private-session',
      ads_consent: '0',
      gclid: null,
    })],
    stripe: [payment()],
  });
  const transaction = report.transactions[0];
  assert.equal(transaction.marketing_source, 'unknown');
  assert.equal(transaction.campaign, null);
  assert.equal(transaction.utm_source, null);
  assert.ok(report.exceptions.some((exception) => exception.code === 'source_dimensions_unreviewed'));
  const safe = createRedactedReport(report, {
    periodStart: '2026-12-01',
    periodEnd: '2026-12-31',
    provenance: 'synthetic-fixture',
    generatedAt: '2026-12-10T07:00:00.000Z',
  });
  assert.equal(JSON.stringify(safe).includes('john-doe'), false);
});

test('advertising click IDs use separate verified consent and do not require UTM consent', () => {
  const withoutEvidence = reconcile({
    jotform: [booking({
      booking_source_consent: 'denied',
      booking_source_consent_verified: false,
      ads_consent: '1',
      advertising_consent_verified: false,
      utm_source: null,
      utm_medium: null,
      campaign: null,
      gclid: 'synthetic-click-id',
    })],
    stripe: [payment()],
  });
  assert.equal(withoutEvidence.transactions[0].marketing_source, 'unknown');
  assert.equal(withoutEvidence.transactions[0].source, 'unknown');
  assert.ok(withoutEvidence.exceptions.some((exception) =>
    exception.code === 'click_id_without_verified_advertising_consent'));
  assert.equal(withoutEvidence.exceptions.some((exception) =>
    exception.code === 'source_without_booking_source_consent'), false);

  const verified = reconcile({
    jotform: [booking({
      booking_source_consent: 'denied',
      booking_source_consent_verified: false,
      ads_consent: '1',
      advertising_consent_verified: true,
      utm_source: null,
      utm_medium: null,
      campaign: null,
      gclid: 'synthetic-click-id',
    })],
    stripe: [payment()],
  });
  assert.equal(verified.transactions[0].marketing_source, 'google_ads');
  assert.equal(verified.transactions[0].source, 'unknown');
  assert.equal(verified.transactions[0].advertising_consent_verified, true);
});

test('pending and malformed refunds fail closed; failed refunds do not reduce retained revenue', () => {
  const pending = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 500, status: 'pending' }] })] });
  assert.equal(pending.transactions.length, 0);
  assert.ok(pending.exceptions.some((exception) => exception.code === 'refund_status_unresolved'));

  const missingStatus = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 500 }] })] });
  assert.equal(missingStatus.transactions.length, 0);

  const malformedRefund = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [null] })] });
  assert.equal(malformedRefund.transactions.length, 0);

  const failed = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 500, status: 'failed' }] })] });
  assert.equal(failed.transactions[0].refund_status, 'refund_failed');
  assert.equal(failed.transactions[0].refunded_amount_minor, 0);
  assert.equal(failed.transactions[0].net_retained_before_fees_minor, 2500);
  assert.ok(failed.exceptions.some((exception) => exception.code === 'refund_failed'));
});
