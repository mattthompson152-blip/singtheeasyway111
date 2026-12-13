import test from 'node:test';
import assert from 'node:assert/strict';
import { createStripeVerifier, STRIPE_FAILURE } from '../src/stripe.js';

const request = Object.freeze({
  paymentIntentId: 'pi_SyntheticPayment1234',
  submissionId: '5555555555555555555',
  bookingType: 'consultation',
  amount: 25,
  amountMinor: 2500,
  currency: 'GBP',
});

const env = Object.freeze({
  STRIPE_VERIFIER_ENABLED: 'true',
  STRIPE_RESTRICTED_API_KEY: 'rk_test_synthetickey123',
  STRIPE_EXPECTED_LIVEMODE: 'false',
  STRIPE_EXPECTED_ACCOUNT_ID: 'acct_synthetic12345',
  STRIPE_ACCOUNT_SCOPE_CONFIRMED: 'true',
});

function paymentIntent(input = request, overrides = {}) {
  const amount = input.amountMinor;
  const charge = {
    object: 'charge',
    id: 'ch_synthetic12345',
    payment_intent: input.paymentIntentId,
    status: 'succeeded',
    currency: 'gbp',
    amount,
    amount_captured: amount,
    amount_refunded: 0,
    metadata: { submissionID: input.submissionId },
    captured: true,
    paid: true,
    refunded: false,
  };
  return {
    object: 'payment_intent',
    id: input.paymentIntentId,
    status: 'succeeded',
    livemode: false,
    amount,
    amount_received: amount,
    amount_capturable: 0,
    currency: 'gbp',
    metadata: { submissionID: input.submissionId },
    latest_charge: charge,
    ...overrides,
  };
}

function refund(id, amount, status = 'succeeded', input = request) {
  return {
    object: 'refund',
    id,
    payment_intent: input.paymentIntentId,
    amount,
    currency: 'gbp',
    status,
  };
}

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), { status });
}

function stripeFetch({ intent = paymentIntent(), pages = [{ object: 'list', data: [], has_more: false }], responses = {} } = {}) {
  const calls = [];
  let pageIndex = 0;
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), init });
    if (responses.payment) return responses.payment;
    if (String(url).includes('/payment_intents/')) return jsonResponse(intent);
    if (responses.refunds) return responses.refunds;
    const page = pages[pageIndex++];
    return page instanceof Response ? page : jsonResponse(page);
  };
  return { calls, fetchImpl };
}

async function verify(options = {}) {
  const fixture = stripeFetch(options);
  const verifier = createStripeVerifier(options.env || env, fixture.fetchImpl, options.limits);
  return { result: await verifier(options.request || request), calls: fixture.calls };
}

test('independently verifies the three approved services using integer GBP minor units', async () => {
  const services = [
    { bookingType: 'consultation', amount: 25, amountMinor: 2500 },
    { bookingType: 'single_lesson', amount: 150, amountMinor: 15000 },
    { bookingType: 'development_programme', amount: 1400, amountMinor: 140000 },
  ];
  for (const service of services) {
    const input = { ...request, ...service };
    const { result, calls } = await verify({ request: input, intent: paymentIntent(input) });
    assert.equal(result, true);
    assert.equal(calls.length, 2);
    assert.ok(calls.every(({ init }) => init.method === 'GET'));
    assert.ok(calls.every(({ init }) => !Object.hasOwn(init, 'body')));
    assert.ok(calls.every(({ init }) => init.redirect === 'manual'));
  }
});

test('rejects missing credentials, disabled configuration, invalid key mode and unverified account scope', async () => {
  const cases = [
    [{ ...env, STRIPE_VERIFIER_ENABLED: undefined }, STRIPE_FAILURE.NOT_CONFIGURED],
    [{ ...env, STRIPE_RESTRICTED_API_KEY: '' }, STRIPE_FAILURE.NOT_CONFIGURED],
    [{ ...env, STRIPE_RESTRICTED_API_KEY: 'sk_test_unrestricted' }, STRIPE_FAILURE.CONFIGURATION_INVALID],
    [{ ...env, STRIPE_RESTRICTED_API_KEY: undefined, STRIPE_API_KEY: 'rk_test_legacyname123' }, STRIPE_FAILURE.NOT_CONFIGURED],
    [{ ...env, STRIPE_EXPECTED_LIVEMODE: 'true' }, STRIPE_FAILURE.CONFIGURATION_INVALID],
    [{ ...env, STRIPE_ACCOUNT_SCOPE_CONFIRMED: 'false' }, STRIPE_FAILURE.ACCOUNT_SCOPE_UNVERIFIED],
    [{ ...env, STRIPE_EXPECTED_ACCOUNT_ID: '' }, STRIPE_FAILURE.NOT_CONFIGURED],
  ];
  for (const [configuration, expected] of cases) {
    const { result, calls } = await verify({ env: configuration });
    assert.equal(result, expected);
    assert.equal(calls.length, 0);
  }
});

test('requires a valid PaymentIntent and exact Jotform submission metadata match', async () => {
  const cases = [
    [paymentIntent(request, { id: 'pi_DifferentPayment123' }), STRIPE_FAILURE.UNEXPECTED_RESPONSE],
    [paymentIntent(request, { metadata: {}, latest_charge: { ...paymentIntent().latest_charge, metadata: {} } }), STRIPE_FAILURE.SUBMISSION_MISMATCH],
    [paymentIntent(request, { metadata: { submissionID: '5555555555555555554' } }), STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT],
    [paymentIntent(request, { latest_charge: { ...paymentIntent().latest_charge, metadata: { submissionID: '5555555555555555554' } } }), STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT],
    [paymentIntent(request, { metadata: { submissionID: request.submissionId, submission_id: 'other' } }), STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT],
    [paymentIntent(request, { metadata: { submissionID: request.submissionId, accountID: 'acct_other' } }), STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH],
    [paymentIntent(request, { on_behalf_of: 'acct_connected' }), STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH],
  ];
  for (const [intent, expected] of cases) {
    const { result } = await verify({ intent });
    assert.equal(result, expected);
  }
});

test('accepts a non-null application only when it exactly matches a valid expected application ID', async () => {
  const withApp = (application) => {
    const charge = { ...paymentIntent().latest_charge, application };
    return paymentIntent(request, { application, latest_charge: charge });
  };
  const expected = { ...env, STRIPE_EXPECTED_APPLICATION_ID: 'ca_synthetic123' };

  assert.equal((await verify({ intent: withApp('ca_synthetic123'), env: expected })).result, true);
  assert.equal((await verify({ intent: withApp({ id: 'ca_synthetic123' }), env: expected })).result, true);
  assert.equal((await verify({ intent: withApp(null), env: expected })).result, true);

  const rejected = [
    [withApp('ca_other456'), expected],
    [withApp('ca_synthetic123'), env],
    [withApp('ca_synthetic123'), { ...env, STRIPE_EXPECTED_APPLICATION_ID: '' }],
    [withApp('ca_synthetic123'), { ...env, STRIPE_EXPECTED_APPLICATION_ID: 'ca_bad-id!' }],
    [withApp('ca_synthetic123'), { ...env, STRIPE_EXPECTED_APPLICATION_ID: 'acct_synthetic123' }],
  ];
  for (const [intent, testEnv] of rejected) {
    assert.equal((await verify({ intent, env: testEnv })).result, STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH);
  }
});

test('rejects malformed application values and never logs the expected or received application ID', async () => {
  const expected = { ...env, STRIPE_EXPECTED_APPLICATION_ID: 'ca_synthetic123' };
  const logs = [];
  const original = console.log;
  console.log = (line) => logs.push(line);
  try {
    for (const application of ['', 0, {}, { id: 123 }, ['ca_synthetic123'], { id: 'ca_other456' }]) {
      const charge = { ...paymentIntent().latest_charge, application };
      const intent = paymentIntent(request, { application, latest_charge: charge });
      assert.equal((await verify({ intent, env: expected })).result, STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH);
    }
  } finally {
    console.log = original;
  }
  assert.ok(logs.length > 0);
  assert.ok(logs.every((line) => !line.includes('ca_')));
});

test('a matching application never bypasses the other Connect fields or a mismatched Charge', async () => {
  const expected = { ...env, STRIPE_EXPECTED_APPLICATION_ID: 'ca_synthetic123' };
  const charge = (extra) => ({ ...paymentIntent().latest_charge, application: 'ca_synthetic123', ...extra });
  const cases = [
    paymentIntent(request, { application: 'ca_synthetic123', on_behalf_of: 'acct_x', latest_charge: charge() }),
    paymentIntent(request, { application: 'ca_synthetic123', transfer_data: { destination: 'acct_x' }, latest_charge: charge() }),
    paymentIntent(request, { application: 'ca_synthetic123', application_fee_amount: 1, latest_charge: charge() }),
    paymentIntent(request, { application: 'ca_synthetic123', latest_charge: charge({ application_fee_amount: 1 }) }),
    paymentIntent(request, { application: 'ca_synthetic123', latest_charge: charge({ application: 'ca_other456' }) }),
  ];
  for (const intent of cases) {
    assert.equal((await verify({ intent, env: expected })).result, STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH);
  }
});

test('scope mismatch logs only the triggering field name and source, never values', async () => {
  const logs = [];
  const original = console.log;
  console.log = (line) => logs.push(line);
  try {
    const charge = { ...paymentIntent().latest_charge, application: 'ca_secretvalue123' };
    const { result } = await verify({ intent: paymentIntent(request, { latest_charge: charge }) });
    assert.equal(result, STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH);
  } finally {
    console.log = original;
  }
  assert.deepEqual(logs, ['{"stripe_scope_field":"application","source":"charge"}']);
});

test('requires canonical PaymentIntent metadata and rejects Charge-only or conflicting identifiers', async () => {
  const chargeOnly = paymentIntent(request, { metadata: {} });
  assert.equal((await verify({ intent: chargeOnly })).result, STRIPE_FAILURE.SUBMISSION_MISMATCH);

  const intentOnly = paymentIntent(request, {
    latest_charge: { ...paymentIntent().latest_charge, metadata: {} },
  });
  assert.equal((await verify({ intent: intentOnly })).result, true);

  const missing = paymentIntent(request, {
    metadata: {},
    latest_charge: { ...paymentIntent().latest_charge, metadata: {} },
  });
  assert.equal((await verify({ intent: missing })).result, STRIPE_FAILURE.SUBMISSION_MISMATCH);

  const conflict = paymentIntent(request, {
    latest_charge: {
      ...paymentIntent().latest_charge,
      metadata: { submissionID: '5555555555555555554' },
    },
  });
  assert.equal((await verify({ intent: conflict })).result, STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT);
});

test('rejects invalid service, amount, currency and PaymentIntent input', async () => {
  const cases = [
    [{ ...request, bookingType: 'professional' }, STRIPE_FAILURE.SERVICE_MISMATCH],
    [{ ...request, amount: 85, amountMinor: 8500 }, STRIPE_FAILURE.AMOUNT_MISMATCH],
    [{ ...request, amountMinor: 2500.5 }, STRIPE_FAILURE.AMOUNT_MISMATCH],
    [{ ...request, currency: 'USD' }, STRIPE_FAILURE.CURRENCY_MISMATCH],
    [{ ...request, paymentIntentId: 'pi_bad' }, STRIPE_FAILURE.PAYMENT_INVALID],
    [{ ...request, submissionId: 'not-a-submission-id' }, STRIPE_FAILURE.PAYMENT_INVALID],
  ];
  for (const [input, expected] of cases) {
    const { result, calls } = await verify({ request: input });
    assert.equal(result, expected);
    assert.equal(calls.length, 0);
  }
});

test('requires expected Stripe environment, exact currency and amount', async () => {
  const cases = [
    [paymentIntent(request, { livemode: true }), STRIPE_FAILURE.ENVIRONMENT_MISMATCH],
    [paymentIntent(request, { currency: 'usd' }), STRIPE_FAILURE.CURRENCY_MISMATCH],
    [paymentIntent(request, { amount: 8500, amount_received: 8500 }), STRIPE_FAILURE.AMOUNT_MISMATCH],
    [paymentIntent(request, { amount_received: 2400 }), STRIPE_FAILURE.PARTIALLY_CAPTURED],
    [paymentIntent(request, { status: 'processing' }), STRIPE_FAILURE.PAYMENT_PROCESSING],
    [paymentIntent(request, { status: 'requires_action' }), STRIPE_FAILURE.PAYMENT_REQUIRES_ACTION],
    [paymentIntent(request, { status: 'canceled' }), STRIPE_FAILURE.PAYMENT_CANCELLED],
    [paymentIntent(request, { status: 'requires_payment_method' }), STRIPE_FAILURE.PAYMENT_FAILED],
    [paymentIntent(request, { status: 'requires_capture' }), STRIPE_FAILURE.NOT_CAPTURED],
  ];
  for (const [intent, expected] of cases) {
    const { result } = await verify({ intent });
    assert.equal(result, expected);
  }
});

test('requires captured charge evidence that agrees with the PaymentIntent', async () => {
  const cases = [
    [paymentIntent(request, { latest_charge: 'ch_synthetic12345' }), STRIPE_FAILURE.UNEXPECTED_RESPONSE],
    [paymentIntent(request, { latest_charge: { ...paymentIntent().latest_charge, captured: false } }), STRIPE_FAILURE.NOT_CAPTURED],
    [paymentIntent(request, { latest_charge: { ...paymentIntent().latest_charge, amount_captured: 1200 } }), STRIPE_FAILURE.PARTIALLY_CAPTURED],
    [paymentIntent(request, { latest_charge: { ...paymentIntent().latest_charge, payment_intent: 'pi_other123456789' } }), STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT],
    [paymentIntent(request, { latest_charge: { ...paymentIntent().latest_charge, status: 'failed' } }), STRIPE_FAILURE.PAYMENT_UNSETTLED],
  ];
  for (const [intent, expected] of cases) {
    const { result } = await verify({ intent });
    assert.equal(result, expected);
  }
});

test('handles full, partial, pending and failed refunds conservatively', async () => {
  const cases = [
    [[refund('re_full12345', 2500)], 2500, true, STRIPE_FAILURE.REFUNDED],
    [[refund('re_part12345', 500)], 500, false, STRIPE_FAILURE.PARTIAL_REFUND],
    [[refund('re_pending12345', 2500, 'pending')], 0, false, STRIPE_FAILURE.REFUND_PENDING],
    [[refund('re_action12345', 2500, 'requires_action')], 0, false, STRIPE_FAILURE.REFUND_PENDING],
    [[refund('re_failed12345', 2500, 'failed')], 0, false, STRIPE_FAILURE.REFUND_FAILED],
    [[refund('re_cancelled12345', 2500, 'canceled')], 0, false, STRIPE_FAILURE.REFUND_FAILED],
  ];
  for (const [refunds, amountRefunded, fullyRefunded, expected] of cases) {
    const intent = paymentIntent(request);
    intent.latest_charge.amount_refunded = amountRefunded;
    intent.latest_charge.refunded = fullyRefunded;
    const { result } = await verify({
      intent,
      pages: [{ object: 'list', data: refunds, has_more: false }],
    });
    assert.equal(result, expected);
  }
});

test('sums multiple refunds across every page and rejects inconsistent evidence', async () => {
  const first = refund('re_pageone12345', 1000);
  const second = refund('re_pagetwo12345', 1500);
  const intent = paymentIntent(request);
  intent.latest_charge.amount_refunded = 2500;
  intent.latest_charge.refunded = true;
  const { result, calls } = await verify({
    intent,
    pages: [
      { object: 'list', data: [first], has_more: true },
      { object: 'list', data: [second], has_more: false },
    ],
  });
  assert.equal(result, STRIPE_FAILURE.REFUNDED);
  assert.equal(calls.length, 3);
  assert.ok(calls[2].url.includes(`starting_after=${first.id}`));

  const contradictory = paymentIntent(request);
  contradictory.latest_charge.amount_refunded = 500;
  const conflict = await verify({
    intent: contradictory,
    pages: [{ object: 'list', data: [], has_more: false }],
  });
  assert.equal(conflict.result, STRIPE_FAILURE.REFUND_CONFLICT);
});

test('fails closed on malformed refund evidence and incomplete pagination', async () => {
  const cases = [
    [{ object: 'list', data: [], has_more: 'false' }, STRIPE_FAILURE.UNEXPECTED_RESPONSE],
    [{ object: 'list', data: [refund('re_mismatch12345', 500, 'succeeded', { ...request, paymentIntentId: 'pi_otherPayment1234' })], has_more: false }, STRIPE_FAILURE.REFUND_CONFLICT],
  ];
  for (const [page, expected] of cases) {
    const { result } = await verify({ pages: [page] });
    assert.equal(result, expected);
  }
  const paginated = await verify({
    pages: [
      { object: 'list', data: [refund('re_firstpage12345', 500, 'pending')], has_more: true },
      { object: 'list', data: [refund('re_secondpage12345', 500, 'pending')], has_more: true },
    ],
    limits: { maxRefundPages: 1 },
  });
  assert.equal(paginated.result, STRIPE_FAILURE.REFUND_PAGINATION_INCOMPLETE);
});

test('maps Stripe authentication, permission, rate-limit and missing-payment failures safely', async () => {
  const cases = [
    [401, 'payment', STRIPE_FAILURE.AUTHENTICATION_FAILED],
    [403, 'payment', STRIPE_FAILURE.PERMISSION_DENIED],
    [429, 'payment', STRIPE_FAILURE.RATE_LIMITED],
    [404, 'payment', STRIPE_FAILURE.PAYMENT_NOT_FOUND],
    [429, 'refund', STRIPE_FAILURE.RATE_LIMITED],
    [403, 'refund', STRIPE_FAILURE.PERMISSION_DENIED],
    [404, 'refund', STRIPE_FAILURE.REFUND_UNAVAILABLE],
  ];
  for (const [status, endpoint, expected] of cases) {
    const responses = endpoint === 'payment'
      ? { payment: new Response(null, { status }) }
      : { refunds: new Response(null, { status }) };
    const { result, calls } = await verify({ responses });
    assert.equal(result, expected);
    assert.equal(calls.length, endpoint === 'payment' ? 1 : 2);
  }
});

test('maps network errors, timeouts and malformed API structures without retrying', async () => {
  const offline = stripeFetch();
  const unavailable = await createStripeVerifier(env, async () => { throw new Error('private transport detail'); })(request);
  assert.equal(unavailable, STRIPE_FAILURE.UNAVAILABLE);

  const timeoutVerifier = createStripeVerifier(env, (_url, init) => new Promise((_resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(new DOMException('timeout', 'AbortError')), { once: true });
  }), { timeoutMs: 1 });
  assert.equal(await timeoutVerifier(request), STRIPE_FAILURE.TIMEOUT);

  const malformed = await verify({ responses: { payment: new Response('{not json', { status: 200 }) } });
  assert.equal(malformed.result, STRIPE_FAILURE.UNEXPECTED_RESPONSE);
  assert.equal(malformed.calls.length, 1);
  assert.equal(offline.calls.length, 0);
});

test('returns only fixed categories and never serializes identifiers or Stripe response bodies', async () => {
  const sensitiveResponse = paymentIntent(request, {
    last_payment_error: { message: 'private customer error' },
    metadata: { submissionID: 'different-sensitive-value' },
  });
  const { result, calls } = await verify({ intent: sensitiveResponse });
  const output = JSON.stringify(result);
  assert.equal(result, STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT);
  assert.ok(!output.includes(request.paymentIntentId));
  assert.ok(!output.includes(request.submissionId));
  assert.ok(!output.includes('private customer error'));
  assert.equal(calls.length, 1);
});
