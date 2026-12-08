import { pathToFileURL } from 'node:url';
import { identifyProduct } from '../../worker/src/index.js';
import { loadConfig } from '../../worker/src/config.js';
import { findPaymentAnswers, getPaymentDetails, isPaymentVerified } from '../../worker/src/payment.js';

const FORM_ID = '262622799830063';
const HOSTS = { standard: 'https://api.jotform.com', eu: 'https://eu-api.jotform.com' };
const PAID = new Set(['PAID', 'COMPLETED', 'COMPLETE', 'SUCCEEDED', 'SUCCESS', 'SUCCESSFUL', 'CAPTURED', 'SETTLED']);
const KNOWN_STATUS = new Set([...PAID, 'PENDING', 'FAILED', 'CANCELLED', 'CANCELED', 'REFUNDED', 'PARTIALLY_REFUNDED']);
const KEYS = ['status', 'paymentStatus', 'payment_status', 'total', 'amount', 'currency', 'product', 'paymentArray'];

function objectOf(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim().startsWith('{')) {
    try { return objectOf(JSON.parse(value)); } catch { return null; }
  }
  return null;
}

function shape(value) {
  if (value === undefined || value === null) return 'absent';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'string' && objectOf(value)) return 'json_object_string';
  return ['string', 'number', 'object', 'boolean'].includes(typeof value) ? typeof value : 'other';
}

function fields(object) {
  return Object.fromEntries(KEYS.map((key) => [key, shape(object?.[key])]));
}

function containsConsultation(value, depth = 0, productContext = false, key = '') {
  if (depth > 8 || value == null) return false;
  if (typeof value === 'string') {
    const parsed = objectOf(value);
    if (parsed) return containsConsultation(parsed, depth + 1, productContext, key);
    if (/^(product_id|productId)$/i.test(key) || (productContext && key === 'id')) return value === '1000';
    return (productContext || depth === 0) && /\bconsultation\b/i.test(value);
  }
  if (typeof value === 'number') return (/^(product_id|productId)$/i.test(key) || (productContext && key === 'id')) && value === 1000;
  if (Array.isArray(value)) return value.some((entry) => containsConsultation(entry, depth + 1, productContext, key));
  if (typeof value === 'object') {
    return Object.entries(value).some(([k, v]) => {
      const product = /^(product|products|item|items)$/i.test(k);
      if (!product && !/^(paymentArray|product_id|productId)$/i.test(k)
          && !(productContext && /^(id|name|label|title)$/i.test(k))) return false;
      return containsConsultation(v, depth + 1, productContext || product, k);
    });
  }
  return false;
}

function statuses(payment) {
  const inner = objectOf(payment.answer);
  const array = objectOf(payment.paymentArray) || objectOf(inner?.paymentArray);
  return [payment, inner, array].flatMap((value) =>
    ['status', 'paymentStatus', 'payment_status'].map((key) => value?.[key])
  ).filter((value) => typeof value === 'string' && value.trim())
    .map((value) => value.trim().toUpperCase().replace(/[\s-]+/g, '_'));
}

function safeStatuses(payment) {
  return [...new Set(statuses(payment).map((value) => KNOWN_STATUS.has(value) ? value : 'OTHER_REDACTED'))];
}

function paymentShape(payment) {
  const inner = objectOf(payment.answer);
  const array = objectOf(payment.paymentArray) || objectOf(inner?.paymentArray);
  return {
    payment_field_type_is_control_stripe: payment.type === 'control_stripe',
    payment_field_name_is_bookingOptions: payment.name === 'bookingOptions',
    payment_field_name_is_control_stripe: payment.name === 'control_stripe',
    payment_answer_shape: shape(payment.answer),
    payment_control_known_fields: fields(payment),
    payment_answer_known_fields: fields(inner),
    payment_array_known_fields: fields(array),
  };
}

export function candidate(submission) {
  const stripe = findPaymentAnswers(submission).filter((p) => p.type === 'control_stripe');
  if (stripe.length !== 1 || !containsConsultation(stripe[0].answer)) return null;
  return {
    payment: stripe[0],
    paid: String(submission.status).toUpperCase() === 'ACTIVE' && isPaymentVerified(submission),
  };
}

export function summarize(submission, draft) {
  const selected = candidate(submission);
  if (!selected) return null;
  const payment = selected.payment;
  const details = getPaymentDetails(submission);
  const names = Object.values(submission.answers || {});
  const config = loadConfig({ PRODUCT_FIELD_NAME: 'bookingOptions' });
  const draftConfig = draft.loadConfig({ PRODUCT_FIELD_NAME: 'bookingOptions' });
  return {
    result: selected.paid ? 'jotform_paid_consultation_candidate' : 'consultation_candidate_payment_not_verified',
    submission_status_is_active: String(submission.status).toUpperCase() === 'ACTIVE',
    ...paymentShape(payment),
    separate_bookingOptions_field_present: names.some((a) => a && a !== payment && a.name === 'bookingOptions'),
    payment_status_categories: safeStatuses(payment),
    parser_amount_is_25: details.amount === 25,
    parser_currency_is_explicit_gbp: details.currency === 'GBP',
    main_parser_accepts_paid_status: isPaymentVerified(submission),
    main_product_match: identifyProduct(submission, config)?.booking_type === 'consultation',
    draft_product_match: draft.identifyProduct(submission, draftConfig)?.booking_type === 'consultation',
  };
}

async function getJson(host, path, apiKey) {
  const response = await fetch(host + path, {
    method: 'GET', headers: { APIKEY: apiKey, Accept: 'application/json' },
    redirect: 'error', signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('api');
  const data = await response.json();
  if (!data || data.responseCode !== 200 || !data.content) throw new Error('api');
  return data.content;
}

export async function inspect({ host, apiKey, draft, get = getJson }) {
  let fallback = null;
  let paid = null;
  let observedShape = null;
  for (let offset = 0; offset < 500 && !paid; offset += 100) {
    const submissions = await get(host, `/form/${FORM_ID}/submissions?limit=100&offset=${offset}`, apiKey);
    if (!Array.isArray(submissions)) throw new Error('shape');
    for (const submission of submissions) {
      if (String(submission?.form_id) !== FORM_ID || !/^\d{6,25}$/.test(String(submission?.id || ''))) continue;
      if (!observedShape) {
        const stripe = findPaymentAnswers(submission).find((p) => p.type === 'control_stripe');
        if (stripe) observedShape = paymentShape(stripe);
      }
      const selected = candidate(submission);
      if (!selected) continue;
      if (!fallback) fallback = String(submission.id);
      if (selected.paid) { paid = String(submission.id); break; }
    }
    if (submissions.length < 100) break;
  }
  const id = paid || fallback;
  if (!id) return {
    result: 'no_classifiable_consultation_in_first_500_submissions',
    unselected_stripe_structure: observedShape,
  };
  const submission = await get(host, `/submission/${id}`, apiKey);
  if (String(submission?.form_id) !== FORM_ID || String(submission?.id) !== id) throw new Error('mismatch');
  return summarize(submission, draft) || { result: 'candidate_changed_or_cannot_be_classified' };
}

async function main() {
  const apiKey = process.env.JOTFORM_READ_API_KEY;
  const host = HOSTS[process.env.JOTFORM_API_REGION];
  if (!apiKey || !host) throw new Error('config');
  const draftIndex = await import('../../.draft-mapping/worker/src/index.js');
  const draftConfig = await import('../../.draft-mapping/worker/src/config.js');
  const report = await inspect({ host, apiKey, draft: { ...draftIndex, ...draftConfig } });
  console.log(JSON.stringify(report, null, 2));
  console.log('Only Jotform-reported status is inspected; Stripe settlement and refund state require independent verification.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    console.error('Inspection blocked: verify the Jotform read key, API region, form access and API response privately.');
    process.exitCode = 1;
  });
}
