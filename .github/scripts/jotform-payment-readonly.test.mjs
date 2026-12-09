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
    await assert.rejects(inspect({ ...options, ...override, get: async () => { calls++; } }));
  }
  assert.equal(calls, 0);
});

test('rejects wrong submission or form and missing or ambiguous payment fields', async () => {
  for (const change of [
    (s) => { s.id = '6666666666666666666'; },
    (s) => { s.form_id = '999999999'; },
    (s) => { s.answers[3].name = 'other'; },
    (s) => { s.answers[3].type = 'control_radio'; },
    (s) => { s.answers[4] = { ...s.answers[3] }; },
    (s) => { s.answers = []; },
  ]) {
    const sub = sample();
    change(sub);
    await assert.rejects(inspectSample(sub));
  }
});

test('rejects missing, malformed, ambiguous or unsafe paths without returning values', async () => {
  for (const answer of [
    {},
    { paymentArray: INTENT },
    { paymentArray: '{bad json' },
    { paymentArray: '[]' },
    { paymentArray: [{ transaction_id: INTENT }] },
    { paymentArray: 123 },
    { paymentArray: JSON.stringify({ transaction_id: 'pi_x_secret_not_an_intent' }) },
    { payment_intent: INTENT, paymentArray: JSON.stringify({ transaction_id: INTENT }) },
    { private_customer_key: INTENT },
    { paymentArray: JSON.stringify({ transaction_id: INTENT, private_customer_key: INTENT }) },
  ]) {
    const sub = sample();
    sub.answers[3].answer = answer;
    await assert.rejects(inspectSample(sub), (error) => {
      assert.ok(!String(error).includes(INTENT));
      assert.ok(!String(error).includes('private_customer_key'));
      return true;
    });
  }
});

test('API failure does not expose the response or credentials', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error(`PRIVATE_RESPONSE ${INTENT} ${SID} ${options.apiKey}`); };
  try {
    await assert.rejects(inspect(options), { message: 'api' });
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
  }
});
