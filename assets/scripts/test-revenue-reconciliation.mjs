import test from 'node:test';
import assert from 'node:assert/strict';
import { captureSourceParams, classifySource, mergeBookingSource, decorateBookingUrl, initAttributionCapture } from '../js/attribution-source.mjs';
import { reconcile } from './revenue-reconciliation.mjs';

const booking = (overrides = {}) => ({
  submission_id: '555555555555555',
  payment_intent_id: 'pi_Synthetic123456',
  service: 'consultation',
  amount_gbp_minor: 2500,
  currency: 'GBP',
  booking_date: '2026-12-09',
  campaign: 'STEW_UK_Consultation_Search_14d',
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
});

test('distinguishes paid and organic Google traffic and direct traffic', () => {
  assert.equal(classifySource({ gclid: 'clicked' }).platform, 'google_ads');
  assert.equal(classifySource({ utm_source: 'google', utm_medium: 'organic' }).platform, 'google_organic');
  assert.equal(classifySource({}, '').platform, 'direct');
  assert.equal(classifySource({ utm_source: 'tiktok' }).platform, 'tiktok');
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
  const refunded = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 2500 }] })] });
  assert.equal(refunded.platform_summary.google || undefined, undefined);
  assert.equal(refunded.transactions[0].refund_status, 'fully_refunded');
});

test('partial refunds are retained and aggregated', () => {
  const report = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 500 }] })] });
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
  const refunded = reconcile({ jotform: [booking()], stripe: [payment({ refunds: [{ amount: 2500 }] })] });
  assert.equal(refunded.platform_summary.google_ads, undefined);
});

test('report aggregates revenue and ad spend without inventing values', () => {
  const report = reconcile({ jotform: [booking()], stripe: [payment({ balance_transaction_fee: 75 })], adSpend: [{ period: '2026-12', platform: 'google_ads', campaign: 'STEW_UK_Consultation_Search_14d', spend_minor: 1000 }] });
  assert.equal(report.ad_spend[0].spend_minor, 1000);
  assert.equal(report.platform_summary.google_ads.net_after_fees_minor, 2425);
  assert.equal(report.campaign_summary.STEW_UK_Consultation_Search_14d.count, 1);
});

test('consent denial produces no persistent attribution', () => {
  const fake = {
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: false, marketing: false })), referrer: '' },
    window: { location: { search: '?utm_source=google&utm_medium=cpc&gclid=secret-synthetic' } },
    sessionStorage: { getItem() { return null; }, removeItem() {}, setItem() { throw new Error('must not be written'); } },
  };
  assert.equal(initAttributionCapture(fake).state, 'consent_denied');
});

test('analytics consent persists first/latest while marketing click IDs remain separate', () => {
  let stored = null;
  const storage = { getItem() { return stored; }, setItem(_key, value) { stored = value; } };
  const first = initAttributionCapture({
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: true, marketing: false })), referrer: '' },
    window: { location: { search: '?utm_source=tiktok&utm_medium=social&gclid=synthetic-click' } },
    sessionStorage: storage,
  });
  assert.equal(first.first.utm_source, 'tiktok');
  assert.equal(first.captured.gclid, undefined);
  const second = initAttributionCapture({
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: true, marketing: false })), referrer: 'https://www.google.com/' },
    window: { location: { search: '' } },
    sessionStorage: storage,
  });
  assert.equal(second.first.utm_source, 'tiktok');
  assert.equal(second.platform, 'tiktok');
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
});
