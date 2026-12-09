import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { inspect } from './jotform-payment-readonly.mjs';

const SID = '5555555555555555555';
const INTENT = 'pi_Synthetic123456789';
const options = { region: 'standard', apiKey: 'SYNTHETIC_API_KEY', submissionId: SID };
const sample = () => ({
  id: SID,
  form_id: '262622799830063',
  answers: {
    1: { name: 'customer', answer: 'SYNTHETIC_CUSTOMER_DATA' },
    3: {
      name: 'bookingOptions', type: 'control_stripe',
      answer: { paymentArray: JSON.stringify({ transaction_id: INTENT }) },
    },
  },
});
const inspectSample = (sub) => inspect({ ...options, get: async () => sub });
const category = async (promise, expected) => {
  await assert.rejects(promise, (error) => {
    assert.equal(error.category, expected);
    return true;
  });
};

test('one exact submission GET returns only a safe nested path, type and format', async () => {
  const calls = [];
  const original = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url, method: init.method, apiKey: init.headers.APIKEY, redirect: init.redirect });
    return new Response(JSON.stringify({ responseCode: 200, content: sample() }));
  };
  try {
    const report = await inspect(options);
    assert.deepEqual(calls, [{
      url: `https://api.jotform.com/submission/${SID}`, method: 'GET',
      apiKey: options.apiKey, redirect: 'error',
    }]);
    assert.deepEqual(report, {
      path: 'JSON.parse(content.answers["3"].answer.paymentArray).transaction_id',
      type: 'string',
      format: 'pi_<alphanumeric>',
    });
    for (const secret of [SID, INTENT, options.apiKey, 'SYNTHETIC_CUSTOMER_DATA']) {
      assert.ok(!JSON.stringify(report).includes(secret));
    }
  } finally {
    globalThis.fetch = original;
  }
});

test('supports object paymentArray and intent directly in answer', async () => {
  const sub = sample();
  sub.answers[3].answer.paymentArray = { paymentIntent: INTENT };
  assert.equal((await inspectSample(sub)).path, 'content.answers["3"].answer.paymentArray.paymentIntent');
  sub.answers[3].answer = { payment_intent: INTENT };
  assert.equal((await inspectSample(sub)).path, 'content.answers["3"].answer.payment_intent');
  sub.answers[3].answer = { payment_intent: { id: INTENT } };
  assert.equal((await inspectSample(sub)).path, 'content.answers["3"].answer.payment_intent.id');
});

test('rejects invalid selection before any request', async () => {
  let calls = 0;
  for (const override of [{ submissionId: 'invalid' }, { submissionId: '' }, { region: 'invalid' }, { apiKey: '' }]) {
    await category(inspect({ ...options, ...override, get: async () => { calls++; } }), 'configuration_failure');
  }
  assert.equal(calls, 0);
});

test('distinguishes authentication and permission failures from other retrieval failures', async () => {
  const original = globalThis.fetch;
  try {
    for (const status of [401, 403]) {
      globalThis.fetch = async () => new Response('', { status });
      await category(inspect(options), 'authentication_or_permission_failure');
    }
    globalThis.fetch = async () => new Response('', { status: 503 });
    await category(inspect(options), 'api_retrieval_failure');
    await category(inspect({ ...options, get: async () => { throw new Error(`PRIVATE ${INTENT} ${SID}`); } }), 'api_retrieval_failure');
  } finally {
    globalThis.fetch = original;
  }
});

test('distinguishes malformed API envelopes from mismatched submission or form', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response('{not json', { status: 200 });
    await category(inspect(options), 'invalid_api_response_structure');
    globalThis.fetch = async () => new Response(JSON.stringify({ responseCode: 200, content: [] }));
    await category(inspect(options), 'invalid_api_response_structure');
  } finally {
    globalThis.fetch = original;
  }

  for (const field of ['id', 'form_id']) {
    const sub = sample();
    sub[field] = field === 'id' ? '6666666666666666666' : '999999';
    await category(inspectSample(sub), 'submission_or_form_mismatch');
  }
  const missingAnswers = sample();
  missingAnswers.answers = null;
  await category(inspectSample(missingAnswers), 'invalid_api_response_structure');
});

test('distinguishes invalid Stripe payment-field structure', async () => {
  for (const change of [
    (s) => { s.answers[3].name = 'other'; },
    (s) => { s.answers[3].type = 'control_radio'; },
    (s) => { s.answers[4] = { ...s.answers[3] }; },
    (s) => { s.answers[3].answer = 'not-an-object'; },
  ]) {
    const sub = sample();
    change(sub);
    await category(inspectSample(sub), 'invalid_stripe_payment_field_structure');
  }
});

test('rejects missing, ambiguous and malformed PaymentIntent candidates', async () => {
  const cases = [
    [{}, 'payment_intent_candidate_missing'],
    [{ payment_intent: INTENT, paymentArray: JSON.stringify({ transaction_id: INTENT }) },
      'payment_intent_candidate_ambiguous'],
    [{ transaction_id: 'pi_short' }, 'payment_intent_candidate_malformed'],
  ];
  for (const [answer, expected] of cases) {
    const sub = sample();
    sub.answers[3].answer = answer;
    await assert.rejects(inspectSample(sub), (error) => {
      assert.equal(error.category, expected);
      assert.equal(error.message, expected);
      for (const privateValue of [INTENT, SID, 'private_customer_key']) {
        assert.ok(!String(error).includes(privateValue));
      }
      return true;
    });
  }
  for (const paymentArray of [INTENT, '{bad json', '[]', [{ transaction_id: INTENT }], 123]) {
    const sub = sample();
    sub.answers[3].answer = { paymentArray };
    await category(inspectSample(sub), 'paymentArray_parsing_failure');
  }
});

test('reports a unique unallowlisted candidate path without exposing its value', async () => {
  const sub = sample();
  sub.answers[3].answer = { unlisted_gateway_reference: INTENT };
  const report = await inspectSample(sub);
  assert.deepEqual(report, {
    path: 'content.answers["3"].answer.unlisted_gateway_reference',
    type: 'string',
    format: 'pi_<alphanumeric>',
  });
  for (const privateValue of [INTENT, SID, options.apiKey, 'SYNTHETIC_CUSTOMER_DATA']) {
    assert.ok(!JSON.stringify(report).includes(privateValue));
  }
});

test('CLI reports a unique unallowlisted path without exposing candidate values', () => {
  const script = fileURLToPath(new URL('./jotform-payment-readonly.mjs', import.meta.url));
  const env = {
    ...process.env, JOTFORM_API_REGION: options.region,
    JOTFORM_READ_API_KEY: options.apiKey, JOTFORM_INSPECTION_SUBMISSION_ID: SID,
  };
  const submission = sample();
  submission.answers[3].answer = { unlisted_gateway_reference: INTENT };
  const response = JSON.stringify({ responseCode: 200, content: submission });
  const mock = `globalThis.fetch = async () => new Response(${JSON.stringify(response)});`;
  const preload = `data:text/javascript,${encodeURIComponent(mock)}`;
  const result = spawnSync(process.execPath, ['--import', preload, script], { env, encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.deepEqual(JSON.parse(result.stdout), {
    path: 'content.answers["3"].answer.unlisted_gateway_reference',
    type: 'string',
    format: 'pi_<alphanumeric>',
  });
  assert.equal(result.stderr, '');
  for (const privateValue of [SID, INTENT, options.apiKey, 'SYNTHETIC_CUSTOMER_DATA']) {
    assert.ok(!(result.stdout + result.stderr).includes(privateValue));
  }

  const malformedSubmission = sample();
  malformedSubmission.answers[3].answer = { transaction_id: 'pi_short' };
  const malformedResponse = JSON.stringify({ responseCode: 200, content: malformedSubmission });
  const malformedMock = `globalThis.fetch = async () => new Response(${JSON.stringify(malformedResponse)});`;
  const malformedPreload = `data:text/javascript,${encodeURIComponent(malformedMock)}`;
  const malformedResult = spawnSync(process.execPath, ['--import', malformedPreload, script], { env, encoding: 'utf8' });
  assert.equal(malformedResult.status, 1);
  assert.equal(malformedResult.stdout, '');
  assert.equal(malformedResult.stderr.trim(), 'Inspection blocked: PaymentIntent candidate identifier format is invalid.');
  for (const privateValue of [SID, 'pi_short', options.apiKey, 'SYNTHETIC_CUSTOMER_DATA']) {
    assert.ok(!(malformedResult.stdout + malformedResult.stderr).includes(privateValue));
  }
});

test('API failure does not expose the response or credentials', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error(`PRIVATE_RESPONSE ${INTENT} ${SID} ${options.apiKey}`); };
  try {
    await category(inspect(options), 'api_retrieval_failure');
  } finally {
    globalThis.fetch = original;
  }
});

test('CLI emits only allowlisted metadata or a generic failure', () => {
  const script = fileURLToPath(new URL('./jotform-payment-readonly.mjs', import.meta.url));
  const env = {
    ...process.env, JOTFORM_API_REGION: options.region,
    JOTFORM_READ_API_KEY: options.apiKey, JOTFORM_INSPECTION_SUBMISSION_ID: SID,
  };
  for (const fail of [false, true]) {
    const mock = fail
      ? `globalThis.fetch = async () => { throw new Error(${JSON.stringify(`PRIVATE_RESPONSE ${INTENT} ${SID} ${options.apiKey}`)}); };`
      : `globalThis.fetch = async () => new Response(${JSON.stringify(JSON.stringify({ responseCode: 200, content: sample() }))});`;
    const preload = `data:text/javascript,${encodeURIComponent(mock)}`;
    const result = spawnSync(process.execPath, ['--import', preload, script], { env, encoding: 'utf8' });
    assert.equal(result.status, fail ? 1 : 0);
    if (fail) assert.equal(result.stdout, '');
    else assert.deepEqual(JSON.parse(result.stdout), {
      path: 'JSON.parse(content.answers["3"].answer.paymentArray).transaction_id',
      type: 'string',
      format: 'pi_<alphanumeric>',
    });
    for (const secret of [SID, INTENT, options.apiKey, 'SYNTHETIC_CUSTOMER_DATA', 'PRIVATE_RESPONSE']) {
      assert.ok(!(result.stdout + result.stderr).includes(secret));
    }
    if (fail) assert.equal(result.stderr.trim(), 'Inspection blocked: API retrieval failure.');
  }
});
