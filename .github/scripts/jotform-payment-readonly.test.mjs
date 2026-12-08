import test from 'node:test';
import assert from 'node:assert/strict';
import { candidate, inspect, summarize } from './jotform-payment-readonly.mjs';
import { identifyProduct } from '../../worker/src/index.js';
import { loadConfig } from '../../worker/src/config.js';

const FORM_ID = '262622799830063';
const draft = { identifyProduct, loadConfig };
const sample = () => ({
  id: '5555555555555555555',
  form_id: FORM_ID,
  status: 'ACTIVE',
  answers: {
    1: { name: 'customer', answer: 'SECRET_CUSTOMER_DATA' },
    2: { name: 'bookingOptions', type: 'control_radio', answer: 'Consultation' },
    3: {
      name: 'stripe', type: 'control_stripe',
      answer: { status: 'COMPLETED', paymentArray: JSON.stringify({
        total: '25.00 GBP', product: ['Consultation'], payment_id: 'SECRET_TRANSACTION',
      }) },
    },
  },
});

test('paid Consultation is reported with only allowlisted facts and field shapes', () => {
  const result = summarize(sample(), draft);
  assert.equal(result.result, 'jotform_paid_consultation_candidate');
  assert.equal(result.payment_field_type_is_control_stripe, true);
  assert.equal(result.separate_bookingOptions_field_present, true);
  assert.equal(result.parser_amount_is_25, true);
  assert.equal(result.parser_currency_is_explicit_gbp, true);
  assert.equal(result.main_product_match, true);
  const text = JSON.stringify(result);
  for (const forbidden of ['SECRET_CUSTOMER_DATA', 'SECRET_TRANSACTION', '5555555555555555555']) {
    assert.ok(!text.includes(forbidden));
  }
});

test('unpaid and unknown payment statuses are not described as paid', () => {
  const sub = sample();
  sub.answers[3].answer.status = 'customer supplied text';
  const result = summarize(sub, draft);
  assert.equal(result.result, 'consultation_candidate_payment_not_verified');
  assert.deepEqual(result.payment_status_categories, ['OTHER_REDACTED']);
  assert.ok(!JSON.stringify(result).includes('customer supplied text'));
  sub.answers[3].answer.status = 'REFUNDED';
  assert.equal(candidate(sub).paid, false);
  sub.answers[3].answer.status = 'COMPLETED';
  sub.status = 'DELETED';
  assert.equal(candidate(sub).paid, false);
});

test('non-consultation, missing or ambiguous payment controls are excluded', () => {
  const sub = sample();
  sub.answers[3].answer.paymentArray = JSON.stringify({ product: ['Private Vocal Coaching'] });
  assert.equal(candidate(sub), null);
  sub.answers[3].answer.paymentArray = JSON.stringify({ product: ['Consultation'] });
  sub.answers[4] = { ...sub.answers[3] };
  assert.equal(candidate(sub), null);
});

test('unrelated payment fields cannot identify a Consultation product', () => {
  const sub = sample();
  sub.answers[3].answer.paymentArray = JSON.stringify({ transaction: { id: 1000 }, customer: 'Consultation' });
  assert.equal(candidate(sub), null);
});

test('inspection uses read-only form list then submission detail, preferring paid candidate', async () => {
  const unpaid = sample();
  unpaid.id = '6666666666666666666';
  unpaid.answers[3].answer.status = 'PENDING';
  const paid = sample();
  const paths = [];
  const get = async (_host, path) => {
    paths.push(path);
    return path.startsWith('/form/') ? [unpaid, paid] : paid;
  };
  const result = await inspect({ host: 'mock', apiKey: 'secret', draft, get });
  assert.equal(result.result, 'jotform_paid_consultation_candidate');
  assert.deepEqual(paths, [`/form/${FORM_ID}/submissions?limit=100&offset=0`, `/submission/${paid.id}`]);
  assert.ok(!JSON.stringify(result).includes(paid.id));
});

test('missing candidates and mismatched detailed records fail closed', async () => {
  const empty = await inspect({ host: 'mock', apiKey: 'secret', draft, get: async () => [] });
  assert.equal(empty.result, 'no_classifiable_consultation_in_first_500_submissions');
  const get = async (_host, path) => path.startsWith('/form/') ? [sample()] : { ...sample(), id: '7777777777777777777' };
  await assert.rejects(inspect({ host: 'mock', apiKey: 'secret', draft, get }));
});

test('unclassified Stripe answers reveal only field shapes, not their data', async () => {
  const sub = sample();
  sub.answers[3].name = 'PRIVATE_FIELD_NAME';
  sub.answers[3].answer = { customer: 'PRIVATE_CUSTOMER', status: 'PRIVATE_STATUS' };
  const result = await inspect({ host: 'mock', apiKey: 'secret', draft, get: async () => [sub] });
  assert.equal(result.result, 'no_classifiable_consultation_in_first_500_submissions');
  assert.equal(result.unselected_stripe_structure.payment_answer_known_fields.status, 'string');
  for (const secret of ['PRIVATE_FIELD_NAME', 'PRIVATE_CUSTOMER', 'PRIVATE_STATUS', sub.id]) {
    assert.ok(!JSON.stringify(result).includes(secret));
  }
});
