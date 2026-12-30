import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest } from '../src/index.js';
import { dedupeClient, PENDING_TTL_MS } from '../src/dedupe.js';
import { getPaymentIntentId, hasNoJotformPaymentContradiction, isPaymentVerified } from '../src/payment.js';
import { createStripeVerifier, STRIPE_FAILURE } from '../src/stripe.js';
import { EVENT_PARAM_WHITELIST, PAYLOAD_KEY_WHITELIST } from '../src/ga4.js';
import { ENV, PAYMENT_INTENT_ID, SECRET, SID, fakeNamespace, payment, submission, webhook, mocks } from './helpers.js';

const verifiedTestSettlement = async ({ paymentIntentId, submissionId, amount, amountMinor, currency, bookingType }) =>
  paymentIntentId === PAYMENT_INTENT_ID && submissionId === SID &&
  amount > 0 && amountMinor === amount * 100 && currency === 'GBP' &&
  ['consultation', 'single_lesson', 'development_programme'].includes(bookingType);

function dependencies(m, ns, verifyStripeSettlementAndRefund = verifiedTestSettlement) {
  const deps = { fetch: m.fetch, dedupe: dedupeClient(ns) };
  if (verifyStripeSettlementAndRefund) deps.verifyStripeSettlementAndRefund = verifyStripeSettlementAndRefund;
  return deps;
}

async function run(sub, opts = {}, ns = fakeNamespace(), req = webhook(), verifyStripeSettlementAndRefund = verifiedTestSettlement) {
  const m = mocks(sub, opts);
  const res = await handleRequest(req, ENV, dependencies(m, ns, verifyStripeSettlementAndRefund));
  return { res, body: await res.json(), calls: m.calls, ns };
}

test('configuration diagnostic rejects missing or invalid authorization without revealing state', async () => {
  const blocked = () => { throw new Error('unexpected external or Durable Object access'); };
  const env = { ...ENV, get SUBMISSION_DEDUPE() { return blocked(); } };
  const attempts = [
    new Request('https://w.example/_diagnostics/config-presence', { method: 'POST' }),
    new Request('https://w.example/_diagnostics/config-presence', { method: 'POST', headers: { authorization: 'Bearer wrong' } }),
    new Request('https://w.example/_diagnostics/config-presence', { headers: { authorization: `Bearer ${SECRET}` } }),
    new Request('https://w.example/_diagnostics/config-presence?token=wrong', { method: 'POST', headers: { authorization: `Bearer ${SECRET}` } }),
  ];
  for (const request of attempts) {
    const res = await handleRequest(request, env, { fetch: blocked });
    assert.equal(res.status, 404);
    assert.equal(await res.text(), '');
    assert.equal(res.headers.get('cache-control'), 'no-store');
  }
  const request = new Request('https://w.example/_diagnostics/config-presence', {
    method: 'POST', headers: { authorization: 'Bearer ' },
  });
  const res = await handleRequest(request, { ...ENV, WEBHOOK_SECRET: '' }, { fetch: blocked });
  assert.equal(res.status, 404);
  assert.equal(await res.text(), '');
});

test('configuration diagnostic returns only guard-equivalent booleans and stops before booking work', async () => {
  const blocked = () => { throw new Error('unexpected external or Durable Object access'); };
  const cases = [
    [{}, [true, true, true]],
    [{ JOTFORM_API_KEY: '' }, [false, true, true]],
    [{ GA4_API_SECRET: undefined }, [true, false, true]],
    [{ PRODUCT_FIELD_NAME: '  ' }, [true, true, false]],
    [{ JOTFORM_API_KEY: '', GA4_API_SECRET: '', PRODUCT_FIELD_NAME: '' }, [false, false, false]],
  ];
  const messages = [];
  const originalLog = console.log;
  console.log = (...args) => messages.push(args);
  try {
    for (const [overrides, [jotform, ga4, product]] of cases) {
      const request = new Request('https://w.example/_diagnostics/config-presence', {
        method: 'POST', headers: { authorization: `Bearer ${SECRET}` }, body: 'ignored sensitive body',
      });
      request.formData = blocked;
      request.json = blocked;
      request.text = blocked;
      const env = { ...ENV, ...overrides, get SUBMISSION_DEDUPE() { return blocked(); } };
      const res = await handleRequest(request, env, { fetch: blocked });
      assert.equal(res.status, 200);
      assert.equal(request.bodyUsed, false);
      assert.equal(res.headers.get('cache-control'), 'no-store');
      assert.deepEqual(await res.json(), {
        jotform_api_key_present: jotform,
        ga4_api_secret_present: ga4,
        product_field_name_present: product,
      });
    }
    assert.deepEqual(messages, []);
  } finally {
    console.log = originalLog;
  }
});

test('missing / bad token -> 401, nothing sent', async () => {
  for (const t of [null, 'wrong', '']) {
    const { res, calls } = await run(submission(), {}, fakeNamespace(), webhook(undefined, t));
    assert.equal(res.status, 401);
    assert.equal(calls.ga.length + calls.jotform, 0);
  }
});

test('non-POST rejected', async () => {
  const { res } = await run(submission(), {}, fakeNamespace(), webhook(undefined, 's', 'GET'));
  assert.equal(res.status, 405);
});

test('wrong form ID rejected before any API call', async () => {
  const { res, body, calls } = await run(submission(), {}, fakeNamespace(), webhook({ submissionID: SID, formID: '111111111111' }));
  assert.equal(res.status, 400);
  assert.equal(body.status, 'wrong_form');
  assert.equal(calls.jotform, 0);
});

test('verified form mismatch / non-ACTIVE submission sends nothing', async () => {
  for (const over of [{ form_id: '999999' }, { status: 'DELETED' }, { status: 'OVERQUOTA' }]) {
    const { body, calls } = await run(submission(over));
    assert.equal(body.status, 'unpaid_or_unverified');
    assert.equal(calls.ga.length, 0);
  }
});

const unpaid = {
  pending: payment('PENDING'), failed: payment('FAILED'), cancelled: payment('CANCELLED'),
  abandoned: payment('ABANDONED'), refunded: payment('REFUNDED'), unknown: payment('something_else'),
  refundFlag: payment('PAID', { refunded: true }), noStatus: { type: 'control_stripe', answer: {} },
};
for (const [name, p] of Object.entries(unpaid)) {
  test(`isPaymentVerified false + nothing sent + slot not consumed: ${name}`, async () => {
    const sub = submission({ answers: { 4: p } });
    assert.equal(isPaymentVerified(sub), false);
    const ns = fakeNamespace();
    const first = await run(sub, {}, ns);
    assert.equal(first.body.status, name === 'noStatus' ? 'unpaid_or_unverified' : STRIPE_FAILURE.JOTFORM_EVIDENCE_CONFLICT);
    assert.equal(first.calls.ga.length, 0);
    assert.equal(ns.count(), 0);
    // redelivery after payment succeeds
    const second = await run(submission(), {}, ns);
    assert.equal(second.body.status, 'sent');
    assert.equal(second.calls.ga.length, 3);
  });
}

test('isPaymentVerified: paid true; missing payment block false', () => {
  for (const s of ['PAID', 'COMPLETED', 'succeeded']) assert.equal(isPaymentVerified(submission({ answers: { 4: payment(s) } })), true);
  const sub = submission();
  delete sub.answers[4];
  assert.equal(isPaymentVerified(sub), false);
  assert.equal(isPaymentVerified({}), false);
});

test('Jotform control with no status is accepted only after Stripe verification passes', async () => {
  const noStatus = submission({ answers: { 4: payment(undefined) } });
  assert.equal(hasNoJotformPaymentContradiction(noStatus), true);
  assert.equal(isPaymentVerified(noStatus), false);
  const ok = await run(noStatus);
  assert.equal(ok.body.status, 'sent');
  assert.equal(ok.calls.ga.length, 3);
  const failed = await run(noStatus, {}, fakeNamespace(), undefined, async () => STRIPE_FAILURE.PAYMENT_INVALID);
  assert.notEqual(failed.body.status, 'sent');
  assert.equal(failed.calls.ga.length, 0);
});

test('hasNoJotformPaymentContradiction still rejects contradictions and unmapped payments', () => {
  const cases = {
    missingControl: (() => { const sub = submission(); delete sub.answers[4]; return sub; })(),
    pending: submission({ answers: { 4: payment('PENDING') } }),
    failed: submission({ answers: { 4: payment('FAILED') } }),
    cancelled: submission({ answers: { 4: payment('CANCELLED') } }),
    refundedStatus: submission({ answers: { 4: payment('REFUNDED') } }),
    refundFlag: submission({ answers: { 4: payment(undefined, { refunded: true }) } }),
    emptyOuterExplicitInner: submission({ answers: { 4: payment('', { paymentStatus: 'PENDING' }) } }),
    malformedStatus: submission({ answers: { 4: payment(undefined, { status: { nested: 'PAID' } }) } }),
    invalidIntent: submission({ answers: { 4: { type: 'control_stripe', answer: { paymentArray: JSON.stringify({ transactionid: 'pi_bad' }) } } } }),
  };
  for (const [name, sub] of Object.entries(cases)) assert.equal(hasNoJotformPaymentContradiction(sub), false, name);
});

test('verified PaymentIntent mapping is read from paymentArray.transactionid only', () => {
  const sub = submission();
  assert.equal(getPaymentIntentId(sub), PAYMENT_INTENT_ID);

  sub.answers[4].answer.paymentArray = JSON.parse(sub.answers[4].answer.paymentArray);
  assert.equal(getPaymentIntentId(sub), PAYMENT_INTENT_ID);
});

test('missing, malformed, conflicting or ambiguous PaymentIntent identifiers fail closed', async () => {
  const noTransaction = JSON.stringify({ total: '25.00 GBP', product: ['Consultation'] });
  const conflicting = JSON.stringify({
    total: '25.00 GBP',
    product: ['Consultation'],
    transactionid: PAYMENT_INTENT_ID,
    transaction_id: 'pi_ConflictingIdentifier123',
  });
  const cases = [
    payment('COMPLETED', { paymentArray: noTransaction }),
    payment('COMPLETED', { paymentArray: '{malformed json' }),
    payment('COMPLETED', { paymentArray: JSON.stringify({ transactionid: 'pi_short' }) }),
    payment('COMPLETED', { paymentArray: conflicting }),
    payment('COMPLETED', { paymentArray: '[]' }),
  ];
  for (const p of cases) {
    const sub = submission({ answers: { 4: p } });
    assert.equal(getPaymentIntentId(sub), null);
    let verificationCalls = 0;
    const result = await run(sub, {}, fakeNamespace(), webhook(), async () => { verificationCalls++; return true; });
    assert.equal(result.body.status, 'unpaid_or_unverified');
    assert.equal(result.calls.ga.length, 0);
    assert.equal(result.ns.count(), 0);
    assert.equal(verificationCalls, 0);
  }

  const multiple = submission({ answers: { 10: payment('COMPLETED') } });
  assert.equal(getPaymentIntentId(multiple), null);
});

test('PaymentIntent id and Jotform status alone cannot dispatch a conversion', async () => {
  const ns = fakeNamespace();
  const result = await run(submission(), {}, ns, webhook(), null);
  assert.equal(result.body.status, STRIPE_FAILURE.NOT_CONFIGURED);
  assert.equal(result.calls.ga.length, 0);
  assert.equal(ns.count(), 0);
});

test('only literal true from the complete verifier can reach dedupe or GA4', async () => {
  for (const resultValue of [false, 'true', { verified: true }, new Boolean(true)]) {
    const ns = fakeNamespace();
    const result = await run(submission(), {}, ns, webhook(), async () => resultValue);
    assert.equal(result.body.status, STRIPE_FAILURE.VERIFICATION_UNAVAILABLE);
    assert.equal(result.calls.ga.length, 0);
    assert.equal(ns.count(), 0);
  }
});

test('unverified or refunded Stripe settlement blocks dispatch before dedupe claim', async () => {
  const ns = fakeNamespace();
  const sub = submission();
  const rejected = await run(sub, {}, ns, webhook(), async (request) => {
    assert.equal(request.paymentIntentId, PAYMENT_INTENT_ID);
    assert.deepEqual({
      bookingType: request.bookingType,
      amount: request.amount,
      amountMinor: request.amountMinor,
      submissionId: request.submissionId,
      currency: request.currency,
    }, {
      bookingType: 'consultation',
      amount: 25,
      amountMinor: 2500,
      submissionId: SID,
      currency: 'GBP',
    });
    return false;
  });
  assert.equal(rejected.body.status, STRIPE_FAILURE.VERIFICATION_UNAVAILABLE);
  assert.equal(rejected.calls.ga.length, 0);
  assert.equal(ns.count(), 0);

  const verified = await run(sub, {}, ns, webhook(), verifiedTestSettlement);
  assert.equal(verified.body.status, 'sent');
  assert.equal(verified.calls.ga.length, 3);
});

test('rechecks Stripe evidence before each event and blocks Consultation dispatch after a refund', async () => {
  const ns = fakeNamespace();
  let verifierCalls = 0;
  const result = await run(submission(), {}, ns, webhook(), async () => {
    verifierCalls++;
    return verifierCalls < 3;
  });
  assert.equal(verifierCalls, 4);
  assert.equal(result.body.status, 'sent');
  assert.deepEqual(result.calls.ga.map((payload) => payload.events[0].name), ['booking_complete']);
  assert.equal((await dedupeClient(ns).claim(SID + ':consultation')).state, 'needs_review');
  assert.equal((await dedupeClient(ns).claim(SID + ':lead')).state, 'needs_review');
});

test('records a refund found before the Consultation-only event and separate lead event', async () => {
  const ns = fakeNamespace();
  let verifierCalls = 0;
  const result = await run(submission(), {}, ns, webhook(), async () => {
    verifierCalls++;
    return verifierCalls < 3 ? true : STRIPE_FAILURE.REFUNDED;
  });
  assert.equal(result.body.status, 'sent');
  assert.deepEqual(result.calls.ga.map((payload) => payload.events[0].name), ['booking_complete']);
  assert.equal((await dedupeClient(ns).claim(SID)).state, 'refund_reconciliation_required');
  assert.equal((await dedupeClient(ns).claim(SID + ':consultation')).state, 'needs_review');
  assert.equal((await dedupeClient(ns).claim(SID + ':lead')).state, 'needs_review');
});

test('production wiring fails closed without runtime Stripe configuration', async () => {
  const sub = submission();
  const m = mocks(sub);
  const ns = fakeNamespace();
  const res = await handleRequest(webhook(), ENV, {
    fetch: m.fetch,
    dedupe: dedupeClient(ns),
  });
  assert.equal((await res.json()).status, STRIPE_FAILURE.NOT_CONFIGURED);
  assert.equal(m.calls.ga.length, 0);
  assert.equal(ns.count(), 0);
});

test('real adapter integration validates Stripe evidence before guarded GA4 dispatch', async () => {
  const intent = {
    object: 'payment_intent',
    id: PAYMENT_INTENT_ID,
    status: 'succeeded',
    livemode: false,
    amount: 2500,
    amount_received: 2500,
    amount_capturable: 0,
    currency: 'gbp',
    metadata: { submissionID: SID },
    latest_charge: {
      object: 'charge',
      id: 'ch_Synthetic12345',
      payment_intent: PAYMENT_INTENT_ID,
      metadata: {},
      status: 'succeeded',
      currency: 'gbp',
      amount: 2500,
      amount_captured: 2500,
      amount_refunded: 0,
      captured: true,
      paid: true,
      refunded: false,
    },
  };
  const stripeEnv = {
    ...ENV,
    STRIPE_VERIFIER_ENABLED: 'true',
    STRIPE_RESTRICTED_API_KEY: 'rk_test_synthetic12345',
    STRIPE_EXPECTED_LIVEMODE: 'false',
    STRIPE_EXPECTED_ACCOUNT_ID: 'acct_synthetic12345',
    STRIPE_ACCOUNT_SCOPE_CONFIRMED: 'true',
  };
  const m = mocks(submission());
  const order = [];
  const fetchImpl = async (url, init) => {
    const address = String(url);
    if (address.includes('api.stripe.com/v1/payment_intents/')) {
      order.push('stripe_payment');
      return new Response(JSON.stringify(intent));
    }
    if (address.includes('api.stripe.com/v1/refunds?')) {
      order.push('stripe_refunds');
      return new Response(JSON.stringify({ object: 'list', data: [], has_more: false }));
    }
    if (address.startsWith('https://www.google-analytics.com/')) order.push('ga4');
    return m.fetch(url, init);
  };
  const ns = fakeNamespace();
  const res = await handleRequest(webhook(), stripeEnv, {
    fetch: fetchImpl,
    stripeFetch: fetchImpl,
    dedupe: dedupeClient(ns),
    verifyStripeSettlementAndRefund: createStripeVerifier(stripeEnv, fetchImpl),
  });
  assert.equal((await res.json()).status, 'sent');
  assert.deepEqual(order, [
    'stripe_payment', 'stripe_refunds',
    'stripe_payment', 'stripe_refunds', 'ga4',
    'stripe_payment', 'stripe_refunds', 'ga4',
    'stripe_payment', 'stripe_refunds', 'ga4',
  ]);
  assert.equal(m.calls.ga.length, 3);
  assert.ok(!JSON.stringify(m.calls.ga).includes(PAYMENT_INTENT_ID));
});

test('real adapter blocks refunded test transactions even when Jotform also reports refunded', async () => {
  const intent = {
    object: 'payment_intent',
    id: PAYMENT_INTENT_ID,
    status: 'succeeded',
    livemode: false,
    amount: 2500,
    amount_received: 2500,
    amount_capturable: 0,
    currency: 'gbp',
    metadata: { submissionID: SID },
    latest_charge: {
      object: 'charge',
      id: 'ch_Synthetic12345',
      payment_intent: PAYMENT_INTENT_ID,
      status: 'succeeded',
      currency: 'gbp',
      amount: 2500,
      amount_captured: 2500,
      amount_refunded: 2500,
      captured: true,
      paid: true,
      refunded: true,
    },
  };
  const stripeEnv = {
    ...ENV,
    STRIPE_VERIFIER_ENABLED: 'true',
    STRIPE_RESTRICTED_API_KEY: 'rk_test_synthetic12345',
    STRIPE_EXPECTED_LIVEMODE: 'false',
    STRIPE_EXPECTED_ACCOUNT_ID: 'acct_synthetic12345',
    STRIPE_ACCOUNT_SCOPE_CONFIRMED: 'true',
  };
  const sub = submission({ answers: { 4: payment('REFUNDED') } });
  const m = mocks(sub);
  const order = [];
  const fetchImpl = async (url, init) => {
    const address = String(url);
    if (address.includes('api.stripe.com/v1/payment_intents/')) {
      order.push('stripe_payment');
      return new Response(JSON.stringify(intent));
    }
    if (address.includes('api.stripe.com/v1/refunds?')) {
      order.push('stripe_refunds');
      return new Response(JSON.stringify({
        object: 'list',
        data: [{
          object: 'refund',
          id: 're_Synthetic12345',
          payment_intent: PAYMENT_INTENT_ID,
          amount: 2500,
          currency: 'gbp',
          status: 'succeeded',
        }],
        has_more: false,
      }));
    }
    return m.fetch(url, init);
  };
  const ns = fakeNamespace();
  const res = await handleRequest(webhook(), stripeEnv, {
    fetch: fetchImpl,
    stripeFetch: fetchImpl,
    dedupe: dedupeClient(ns),
    verifyStripeSettlementAndRefund: createStripeVerifier(stripeEnv, fetchImpl),
  });
  assert.equal((await res.json()).status, STRIPE_FAILURE.REFUNDED);
  assert.deepEqual(order, ['stripe_payment', 'stripe_refunds']);
  assert.equal(m.calls.ga.length, 0);
  assert.equal((await dedupeClient(ns).claim(SID)).claimed, true);
});

test('a later Stripe refund marks a sent booking for manual reconciliation without GA4 correction', async () => {
  const ns = fakeNamespace();
  const first = await run(submission(), {}, ns);
  assert.equal(first.body.status, 'sent');
  assert.equal(first.calls.ga.length, 3);

  const later = await run(submission(), {}, ns, webhook(), async () => STRIPE_FAILURE.REFUNDED);
  assert.equal(later.body.status, STRIPE_FAILURE.REFUNDED);
  assert.equal(later.calls.ga.length, 0);
  assert.equal((await dedupeClient(ns).claim(SID)).state, 'refund_reconciliation_required');
  assert.equal((await dedupeClient(ns).claim(SID + ':lead')).state, 'sent');
});

test('Stripe failure logs contain only fixed categories, not submission or PaymentIntent IDs', async () => {
  const lines = [];
  const originalLog = console.log;
  console.log = (...args) => lines.push(args.join(' '));
  try {
    await run(submission(), {}, fakeNamespace(), webhook(), async () => STRIPE_FAILURE.REFUNDED);
  } finally {
    console.log = originalLog;
  }
  const output = lines.join('\n');
  assert.ok(output.includes(STRIPE_FAILURE.REFUNDED));
  assert.ok(!output.includes(SID));
  assert.ok(!output.includes(PAYMENT_INTENT_ID));
});

const products = [
  ['Consultation', 'consultation', 25],
  ['Private Vocal Coaching', 'single_lesson', 150],
  ['Development Programme', 'development_programme', 1400],
];
for (const [label, type, value] of products) {
  test(`product ${label} -> ${type} ${value} GBP, txn id = submission id`, async () => {
    const sub = submission({ answers: {
      3: { name: 'bookingOptions', answer: label },
      4: payment('COMPLETED', {}, `${value}.00 GBP`, `${label} (Qty: 1, Amount: ${value}.00 GBP)`),
    } });
    const { body, calls } = await run(sub);
    assert.equal(body.status, 'sent');
    const [main, consultation, lead] = type === 'consultation'
      ? calls.ga
      : [calls.ga[0], null, calls.ga[1]];
    assert.equal(main.events[0].name, 'booking_complete');
    assert.equal(lead.events[0].name, 'generate_lead');
    assert.equal(consultation?.events[0].name, type === 'consultation' ? 'consultation_booking_complete' : undefined);
    assert.ok(!JSON.stringify(calls.ga).includes(PAYMENT_INTENT_ID));
    const eventParams = [main.events[0].params, lead.events[0].params];
    if (consultation) eventParams.push(consultation.events[0].params);
    for (const p of eventParams) {
      assert.equal(p.booking_type, type); assert.equal(p.value, value);
      assert.equal(p.currency, 'GBP'); assert.equal(p.transaction_id, SID);
    }
    assert.equal(calls.ga.length, type === 'consultation' ? 3 : 2);
  });
}

test('one Booking Options payment field identifies each mapped service', async () => {
  for (const [label, type, value] of products) {
    const sub = submission({ answers: {
      3: { ...payment('COMPLETED', {}, `${value}.00 GBP`, `${label} (Qty: 1)`), name: 'bookingOptions' },
    } });
    delete sub.answers[4];
    const { body, calls } = await run(sub);
    assert.equal(body.status, 'sent');
    assert.equal(calls.ga[0].events[0].params.booking_type, type);
    assert.equal(calls.ga[0].events[0].params.value, value);
  }
});

test('obsolete product amounts fail closed', async () => {
  for (const [label, value] of [['Single Lesson', 85], ['Private Vocal Coaching', 85], ['Development Programme', 700]]) {
    const sub = submission({ answers: {
      3: { name: 'bookingOptions', answer: label },
      4: payment('COMPLETED', {}, `${value}.00 GBP`, `${label} (Qty: 1)`),
    } });
    const { body, calls } = await run(sub);
    assert.equal(body.status, 'needs_review');
    assert.equal(calls.ga.length, 0);
  }
});

test('unverified legacy and professional labels fail closed', async () => {
  for (const label of ['Single Lesson', 'Professional Coaching']) {
    const sub = submission({ answers: {
      3: { name: 'bookingOptions', answer: label },
      4: payment('COMPLETED', {}, '150.00 GBP', `${label} (Qty: 1)`),
    } });
    const { body, calls } = await run(sub);
    assert.equal(body.status, 'needs_review');
    assert.equal(calls.ga.length, 0);
  }
});

test('amount mismatch -> needs_review, nothing sent', async () => {
  const sub = submission({ answers: { 4: payment('COMPLETED', {}, '85.00 GBP') } });
  const { body, calls } = await run(sub);
  assert.equal(body.status, 'needs_review');
  assert.equal(calls.ga.length, 0);
});

test('missing or non-GBP payment currency -> needs_review, nothing sent', async () => {
  for (const total of ['25.00', '25.00 USD', '25.00 EUR']) {
    const sub = submission({ answers: { 4: payment('COMPLETED', {}, total) } });
    const { body, calls } = await run(sub);
    assert.equal(body.status, 'needs_review');
    assert.equal(calls.ga.length, 0);
  }
  const conflicting = submission({ answers: { 4: payment('COMPLETED', { currency: 'USD' }) } });
  const result = await run(conflicting);
  assert.equal(result.body.status, 'needs_review');
  assert.equal(result.calls.ga.length, 0);
  const explicitGBP = submission({ answers: { 4: payment('COMPLETED', { currency: 'GBP' }, '25.00') } });
  assert.equal((await run(explicitGBP)).body.status, 'sent');
});

test('invalid or outdated product-map override fails closed', async () => {
  const overrides = [
    '{',
    JSON.stringify({ consultation: { labels: ['Consultation'], booking_type: 'consultation', value: 85 } }),
    JSON.stringify({ other: { labels: ['Professional Coaching'], booking_type: 'professional', value: 250 } }),
    JSON.stringify({ consultation: { labels: ['Professional Coaching'], booking_type: 'consultation', value: 25 } }),
  ];
  for (const override of overrides) {
    const m = mocks(submission());
    const res = await handleRequest(webhook(), { ...ENV, PRODUCT_MAP_JSON: override }, {
      fetch: m.fetch, dedupe: dedupeClient(fakeNamespace()),
    });
    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { status: 'invalid_product_map' });
    assert.equal(m.calls.ga.length + m.calls.jotform, 0);
  }
});

test('unknown product -> needs_review, nothing sent', async () => {
  const sub = submission({ answers: { 3: { name: 'bookingOptions', answer: 'Mystery' }, 4: payment('COMPLETED', {}, '25.00 GBP', 'Mystery (Qty: 1)') } });
  const { body, calls } = await run(sub);
  assert.equal(body.status, 'needs_review');
  assert.equal(calls.ga.length, 0);
});

test('product field and payment block disagree -> needs_review', async () => {
  const sub = submission({ answers: { 3: { name: 'bookingOptions', answer: 'Single Lesson' } } });
  assert.equal((await run(sub)).body.status, 'needs_review');
});

test('analytics_consent absent / 0 -> no GA4 call, no_consent recorded permanently', async () => {
  for (const v of [undefined, '', '0']) {
    const answers = { 5: { name: 'analytics_consent', answer: v } };
    const ns = fakeNamespace();
    const { body, calls } = await run(submission({ answers }), {}, ns);
    assert.equal(body.status, 'no_consent');
    assert.equal(calls.ga.length, 0);
    assert.equal((await run(submission({ answers }), {}, ns)).body.status, 'duplicate');
  }
});

test('consent=1 with valid ids -> genuine client_id, session_id, session_number, consent denied without ads_consent', async () => {
  const { calls } = await run(submission());
  const p = calls.ga[0];
  assert.equal(p.client_id, '1234567890.1700000000');
  assert.equal(p.events[0].params.session_id, '1700000001');
  assert.equal(p.events[0].params.session_number, 3);
  assert.equal(p.events[0].params.engagement_time_msec, 1);
  assert.equal(p.events[0].params.conversion_location, 'jotform_webhook');
  assert.equal(p.events[0].params.form_id, '262622799830063');
  assert.deepEqual(p.consent, { ad_user_data: 'DENIED', ad_personalization: 'DENIED' });
});

test('ads_consent=1 -> consent object GRANTED', async () => {
  const { calls } = await run(submission({ answers: { 6: { name: 'ads_consent', answer: '1' } } }));
  assert.deepEqual(calls.ga[0].consent, { ad_user_data: 'GRANTED', ad_personalization: 'GRANTED' });
});

test('consent=1 with missing/invalid ids -> nothing sent, never invented', async () => {
  const bad = [
    { 7: { name: 'ga_client_id', answer: '' } }, { 7: { name: 'ga_client_id', answer: 'abc.def' } },
    { 8: { name: 'ga_session_id', answer: '' } }, { 8: { name: 'ga_session_id', answer: '12x' } },
    { 9: { name: 'ga_session_number', answer: 'x' } },
  ];
  for (const answers of bad) {
    const { body, calls } = await run(submission({ answers }));
    assert.equal(body.status, 'consented_missing_identifiers');
    assert.equal(calls.ga.length, 0);
  }
});

test('payload whitelist: no personal data, no user_id/user_data/IP', async () => {
  const sub = submission({ ip: '203.0.113.9' });
  const { calls } = await run(sub);
  for (const p of calls.ga) {
    assert.deepEqual(Object.keys(p).sort(), [...PAYLOAD_KEY_WHITELIST].sort());
    for (const e of p.events) for (const k of Object.keys(e.params)) assert.ok(EVENT_PARAM_WHITELIST.includes(k), k);
    const text = JSON.stringify(p);
    for (const s of ['Jane', 'Singer', 'jane@example.com', '203.0.113.9', '"user_id"', '"user_data"', 'ip_override']) assert.ok(!text.includes(s), s);
  }
});

test('gclid in submission is not forwarded to GA4', async () => {
  const sub = submission({ answers: { 10: { name: 'gclid', answer: 'EAIaIQobChMI12345678' } } });
  const { calls } = await run(sub);
  assert.ok(!JSON.stringify(calls.ga).includes('EAIaIQ'));
});

test('duplicate delivery -> exactly one booking_complete, Consultation conversion, and generate_lead', async () => {
  const ns = fakeNamespace();
  const m = mocks(submission());
  const deps = dependencies(m, ns);
  assert.equal((await (await handleRequest(webhook(), ENV, deps)).json()).status, 'sent');
  assert.equal((await (await handleRequest(webhook(), ENV, deps)).json()).status, 'duplicate');
  assert.deepEqual(m.calls.ga.map((c) => c.events[0].name), [
    'booking_complete', 'consultation_booking_complete', 'generate_lead',
  ]);
});

test('concurrent duplicate deliveries -> exactly one GA4 send per eligible event', async () => {
  const ns = fakeNamespace();
  const m = mocks(submission(), { delay: 20 });
  const deps = dependencies(m, ns);
  await Promise.all(Array.from({ length: 6 }, () => handleRequest(webhook(), ENV, deps)));
  const names = m.calls.ga.map((c) => c.events[0].name).sort();
  assert.deepEqual(names, ['booking_complete', 'consultation_booking_complete', 'generate_lead']);
});

test('Consultation event delivery uncertainty is independently fenced and never resent', async () => {
  const ns = fakeNamespace();
  const m = mocks(submission());
  const originalFetch = m.fetch;
  m.fetch = async (url, init) => {
    if (String(url).startsWith('https://www.google-analytics.com/mp/collect')) {
      const payload = JSON.parse(init.body);
      m.calls.ga.push(payload);
      return new Response(null, { status: payload.events[0].name === 'consultation_booking_complete' ? 500 : 204 });
    }
    return originalFetch(url, init);
  };
  const deps = dependencies(m, ns);
  const first = await handleRequest(webhook(), ENV, deps);
  assert.equal(first.status, 502);
  assert.equal((await first.json()).status, 'delivery_uncertain');
  const second = await handleRequest(webhook(), ENV, deps);
  assert.equal((await second.json()).status, 'delivery_uncertain');
  assert.deepEqual(m.calls.ga.map((call) => call.events[0].name), [
    'booking_complete', 'consultation_booking_complete', 'generate_lead',
  ]);
  assert.equal((await dedupeClient(ns).claim(SID)).state, 'sent');
  assert.equal((await dedupeClient(ns).claim(SID + ':consultation')).state, 'delivery_uncertain');
  assert.equal((await dedupeClient(ns).claim(SID + ':lead')).state, 'sent');
});

test('stale Consultation-event ownership is fenced before GA4 dispatch', async () => {
  const ns = fakeNamespace();
  const originalNow = Date.now;
  let now = originalNow();
  let verifierCalls = 0;
  Date.now = () => now;
  try {
    const result = await run(submission(), {}, ns, webhook(), async () => {
      verifierCalls++;
      if (verifierCalls === 3) {
        now += PENDING_TTL_MS + 1;
        assert.deepEqual(await dedupeClient(ns).claim(SID + ':consultation'), {
          claimed: false,
          state: 'delivery_uncertain',
        });
      }
      return true;
    });
    assert.equal(result.body.status, 'delivery_uncertain');
    assert.deepEqual(result.calls.ga.map((call) => call.events[0].name), ['booking_complete', 'generate_lead']);
    assert.equal((await dedupeClient(ns).claim(SID + ':consultation')).state, 'delivery_uncertain');
  } finally {
    Date.now = originalNow;
  }
});

test('refund verification failures never dispatch the Consultation conversion', async () => {
  for (const failure of [STRIPE_FAILURE.REFUNDED, STRIPE_FAILURE.REFUND_PENDING, STRIPE_FAILURE.PARTIAL_REFUND]) {
    const result = await run(submission(), {}, fakeNamespace(), webhook(), async () => failure);
    assert.equal(result.body.status, failure);
    assert.equal(result.calls.ga.length, 0);
  }
});

test('ambiguous GA4 delivery is retained for review, not resent on webhook retry', async () => {
  const ns = fakeNamespace();
  let fail = true;
  const m = mocks(submission(), { ga: () => {
    if (fail) throw new Error('connection lost after request');
    return 204;
  } });
  const deps = dependencies(m, ns);
  const first = await handleRequest(webhook(), ENV, deps);
  assert.equal(first.status, 502);
  assert.equal((await first.json()).status, 'delivery_uncertain');
  fail = false;
  const second = await handleRequest(webhook(), ENV, deps);
  assert.equal((await second.json()).status, 'delivery_uncertain');
  assert.equal(m.calls.ga.filter((c) => c.events[0].name === 'booking_complete').length, 1);
});

test('GA4 non-2xx response does not trigger an automatic resend', async () => {
  const ns = fakeNamespace();
  const m = mocks(submission(), { ga: 500 });
  const deps = dependencies(m, ns);
  assert.equal((await (await handleRequest(webhook(), ENV, deps)).json()).status, 'delivery_uncertain');
  assert.equal((await (await handleRequest(webhook(), ENV, deps)).json()).status, 'delivery_uncertain');
  assert.equal(m.calls.ga.filter((c) => c.events[0].name === 'booking_complete').length, 1);
});

test('stale pending claim after a crash is not automatically resent', async () => {
  const ns = fakeNamespace();
  const dedupe = dedupeClient(ns);
  const realNow = Date.now;
  let now = realNow();
  Date.now = () => now;
  try {
    assert.equal((await dedupe.claim(SID)).claimed, true);
    now += PENDING_TTL_MS + 1;
    const m = mocks(submission());
    const res = await handleRequest(webhook(), ENV, {
      fetch: m.fetch,
      dedupe,
      verifyStripeSettlementAndRefund: verifiedTestSettlement,
    });
    assert.equal((await res.json()).status, 'delivery_uncertain');
    assert.equal(m.calls.ga.filter((c) => c.events[0].name === 'booking_complete').length, 0);
    assert.equal((await dedupe.claim(SID)).state, 'delivery_uncertain');
    assert.equal((await dedupe.finalize(SID, 'sent', 'consultation')).ok, false);
  } finally {
    Date.now = realNow;
  }
});

test('stale ownership fencing prevents dispatch after another request marks the claim uncertain', async () => {
  const ns = fakeNamespace();
  const originalNow = Date.now;
  let now = originalNow();
  let verifierCalls = 0;
  Date.now = () => now;
  try {
    const result = await run(submission(), {}, ns, webhook(), async () => {
      verifierCalls++;
      if (verifierCalls === 2) {
        now += PENDING_TTL_MS + 1;
        const staleClaim = await dedupeClient(ns).claim(SID);
        assert.deepEqual(staleClaim, { claimed: false, state: 'delivery_uncertain' });
      }
      return true;
    });
    assert.equal(result.body.status, 'delivery_uncertain');
    assert.equal(result.calls.ga.length, 0);
    assert.equal((await dedupeClient(ns).claim(SID)).state, 'delivery_uncertain');
  } finally {
    Date.now = originalNow;
  }
});

test('logs contain no payload/personal data', async () => {
  const lines = [];
  const orig = console.log;
  console.log = (...a) => lines.push(a.join(' '));
  try {
    await run(submission());
    await run(submission({ answers: { 4: payment('PENDING') } }));
  } finally { console.log = orig; }
  const text = lines.join('\n');
  assert.ok(text.length > 0);
  for (const s of ['Jane', 'jane@example.com', '1234567890.1700000000', SECRET, 'GRANTED']) assert.ok(!text.includes(s), s);
});

test('responses never echo submission data', async () => {
  const { body } = await run(submission());
  assert.deepEqual(Object.keys(body), ['status']);
});

test('not_configured logs only runtime presence flags and refuses to process', async () => {
  const cases = [
    [{ JOTFORM_API_KEY: '' }, [false, true, true]],
    [{ GA4_API_SECRET: undefined }, [true, false, true]],
    [{ PRODUCT_FIELD_NAME: '  ' }, [true, true, false]],
    [{ JOTFORM_API_KEY: '', GA4_API_SECRET: '', PRODUCT_FIELD_NAME: '' }, [false, false, false]],
  ];
  for (const [overrides, [jotform, ga4, product]] of cases) {
    const m = mocks(submission());
    const lines = [];
    const orig = console.log;
    console.log = (...args) => lines.push(args);
    try {
      const res = await handleRequest(webhook(), { ...ENV, ...overrides }, {
        fetch: m.fetch, dedupe: dedupeClient(fakeNamespace()),
      });
      assert.equal(res.status, 500);
      assert.deepEqual(await res.json(), { status: 'not_configured' });
      assert.equal(m.calls.ga.length + m.calls.jotform, 0);
      assert.equal(lines.length, 1);
      assert.equal(lines[0].length, 1);
      assert.deepEqual(JSON.parse(lines[0][0]), {
        outcome: 'not_configured',
        jotform_api_key_present: jotform,
        ga4_api_secret_present: ga4,
        product_field_name_present: product,
      });
    } finally {
      console.log = orig;
    }
  }
});

test('product field missing from verified submission -> needs_review, nothing sent', async () => {
  const sub = submission();
  delete sub.answers[3];
  const { body, calls } = await run(sub);
  assert.equal(body.status, 'needs_review');
  assert.equal(calls.ga.length, 0);
});
