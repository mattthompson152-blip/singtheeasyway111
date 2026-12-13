// Verified booking conversion Worker.
// Jotform webhook -> verify paid submission via Jotform API -> identify product
// -> consent check -> atomic dedupe -> GA4 Measurement Protocol.
//
// Webhook payload data is NEVER trusted beyond submissionID and formID.
// Nothing from the payload or the submission is ever logged.

import { loadConfig, HIDDEN_FIELDS, CURRENCY } from './config.js';
import { getPaymentIntentId, hasNoJotformPaymentContradiction, getPaymentDetails } from './payment.js';
import { buildPayload, sendEvent } from './ga4.js';
import { dedupeClient, SubmissionDedupe } from './dedupe.js';
import { createStripeVerifier, isStripeFailureCategory, STRIPE_FAILURE } from './stripe.js';

export { SubmissionDedupe };

const CLIENT_ID_RE = /^\d{5,12}\.\d{5,12}$/;
const DIGITS_RE = /^\d{1,20}$/;
const SUBMISSION_ID_RE = /^\d{6,25}$/;
const FORM_ID_RE = /^\d{6,25}$/;
const DEDUPE_UNAVAILABLE = 'dedupe_unavailable';
const REFUND_RECONCILIATION_CATEGORIES = new Set([
  STRIPE_FAILURE.REFUND_PENDING,
  STRIPE_FAILURE.REFUND_FAILED,
  STRIPE_FAILURE.REFUNDED,
  STRIPE_FAILURE.PARTIAL_REFUND,
  STRIPE_FAILURE.REFUND_CONFLICT,
]);

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function log(outcome, submissionId) {
  const entry = { outcome };
  if (submissionId && !outcome.startsWith('stripe_') && outcome !== 'refund_reconciliation_required') {
    entry.submission_id = submissionId;
  }
  console.log(JSON.stringify(entry));
}

async function constantTimeEqual(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function answerByName(submission, name) {
  const answers = (submission && submission.answers) || {};
  for (const a of Object.values(answers)) {
    if (a && typeof a === 'object' && a.name === name) return a.answer;
  }
  return undefined;
}

function textOf(value) {
  if (value === undefined || value === null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(textOf).join(' ');
  if (typeof value === 'object') return Object.values(value).map(textOf).join(' ');
  return '';
}

function matchProducts(text, productMap) {
  const t = text.toLowerCase();
  return Object.keys(productMap).filter((k) => productMap[k].labels.some((l) => t.includes(l.toLowerCase())));
}

// Product comes from the VERIFIED submission only (product field and/or the
// payment block product names), never from client-supplied data. Returns a
// product map entry or null (unknown/ambiguous/inconsistent -> needs_review).
export function identifyProduct(submission, config) {
  const candidates = [];
  // The selected Booking Option field is mandatory: no field value, no product.
  const fieldText = textOf(answerByName(submission, config.productFieldName));
  if (!fieldText.trim()) return null;
  candidates.push(matchProducts(fieldText, config.productMap));
  const payText = getPaymentDetails(submission).products.join(' ');
  if (payText) candidates.push(matchProducts(payText, config.productMap));
  if (candidates.length === 0) return null;
  if (candidates.some((c) => c.length !== 1)) return null;
  const keys = new Set(candidates.map((c) => c[0]));
  if (keys.size !== 1) return null;
  return config.productMap[[...keys][0]];
}

function amountMatches(submission, product) {
  const d = getPaymentDetails(submission);
  if (d.amount === null || Math.abs(d.amount - product.value) > 0.001) return false;
  if (d.currency !== CURRENCY) return false;
  return true;
}

async function fetchSubmission(config, submissionId, fetchImpl) {
  try {
    const res = await fetchImpl(`${config.jotformApiBase}/submission/${submissionId}`, {
      headers: { APIKEY: config.jotformApiKey },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data && data.content && typeof data.content === 'object' ? data.content : null;
  } catch (e) {
    return null;
  }
}

async function verifyStripe(verifier, request) {
  try {
    const result = await verifier(request);
    if (result === true) return null;
    return isStripeFailureCategory(result) ? result : STRIPE_FAILURE.VERIFICATION_UNAVAILABLE;
  } catch {
    return STRIPE_FAILURE.VERIFICATION_UNAVAILABLE;
  }
}

async function sendOnce(dedupe, key, config, payload, bookingType, fetchImpl, verifyBeforeDispatch, reconciliationKey) {
  let claim;
  try {
    claim = await dedupe.claim(key);
  } catch {
    return DEDUPE_UNAVAILABLE;
  }
  if (!claim.claimed) {
    if (['pending', 'dispatching'].includes(claim.state)) return 'in_progress';
    if (claim.state === 'delivery_uncertain') return 'delivery_uncertain';
    if (claim.state === 'needs_review') return 'needs_review';
    return 'duplicate';
  }
  const verificationFailure = await verifyBeforeDispatch();
  if (verificationFailure) {
    try {
      await dedupe.finalize(key, 'needs_review', bookingType);
    } catch {
      return DEDUPE_UNAVAILABLE;
    }
    await noteRefundForReconciliation(dedupe, reconciliationKey, verificationFailure);
    return verificationFailure;
  }
  let dispatch;
  try {
    dispatch = await dedupe.prepareDispatch(key);
  } catch {
    return DEDUPE_UNAVAILABLE;
  }
  if (!dispatch.prepared) {
    if (['pending', 'dispatching'].includes(dispatch.state)) return 'in_progress';
    if (dispatch.state === 'delivery_uncertain') return 'delivery_uncertain';
    if (dispatch.state === 'needs_review') return 'needs_review';
    return DEDUPE_UNAVAILABLE;
  }
  const ok = await sendEvent(config, payload, fetchImpl);
  if (!ok) {
    try {
      await dedupe.finalize(key, 'delivery_uncertain', bookingType);
    } catch {
      return 'delivery_uncertain';
    }
    return 'delivery_uncertain';
  }
  let final;
  try {
    final = await dedupe.finalize(key, 'sent', bookingType);
  } catch {
    return 'delivery_uncertain';
  }
  return final.ok ? 'sent' : 'delivery_uncertain';
}

async function terminal(dedupe, key, outcome, bookingType) {
  try {
    const claim = await dedupe.claim(key);
    if (!claim.claimed) {
      if (['pending', 'dispatching'].includes(claim.state)) return 'in_progress';
      if (claim.state === 'delivery_uncertain') return 'delivery_uncertain';
      if (claim.state === 'needs_review') return 'needs_review';
      return 'duplicate';
    }
    const final = await dedupe.finalize(key, outcome, bookingType || null);
    return final.ok ? outcome : DEDUPE_UNAVAILABLE;
  } catch {
    return DEDUPE_UNAVAILABLE;
  }
}

async function noteRefundForReconciliation(dedupe, submissionId, category) {
  if (!REFUND_RECONCILIATION_CATEGORIES.has(category)) return;
  try {
    const recorded = await dedupe.recordRefundForReconciliation(submissionId);
    if (recorded.recorded) log('refund_reconciliation_required');
  } catch {
    log(STRIPE_FAILURE.REFUND_RECONCILIATION_UNAVAILABLE);
  }
}

export async function handleRequest(request, env, deps = {}) {
  const url = new URL(request.url);
  if (url.pathname === '/_diagnostics/config-presence') {
    const secret = env.WEBHOOK_SECRET || '';
    const authorization = request.headers.get('authorization') || '';
    const headers = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
    if (request.method !== 'POST' || url.search || !secret ||
        !(await constantTimeEqual(authorization, `Bearer ${secret}`))) {
      return new Response(null, { status: 404, headers });
    }
    const config = loadConfig(env);
    return new Response(JSON.stringify({
      jotform_api_key_present: Boolean(config.jotformApiKey),
      ga4_api_secret_present: Boolean(config.apiSecret),
      product_field_name_present: Boolean(config.productFieldName),
    }), { status: 200, headers: { ...headers, 'content-type': 'application/json' } });
  }

  const fetchImpl = deps.fetch || fetch;
  const config = loadConfig(env);
  const dedupe = deps.dedupe || dedupeClient(env.SUBMISSION_DEDUPE);

  if (url.pathname !== '/jotform') return json(404, { status: 'not_found' });
  if (request.method !== 'POST') return json(405, { status: 'method_not_allowed' });

  const token = url.searchParams.get('token') || '';
  if (!config.webhookSecret || !(await constantTimeEqual(token, config.webhookSecret))) {
    return json(401, { status: 'unauthorized' });
  }

  let submissionId = '';
  let formId = '';
  try {
    const form = await request.formData();
    submissionId = String(form.get('submissionID') || '').trim();
    formId = String(form.get('formID') || '').trim();
  } catch (e) {
    return json(400, { status: 'bad_request' });
  }
  if (!SUBMISSION_ID_RE.test(submissionId) || !FORM_ID_RE.test(formId)) return json(400, { status: 'bad_request' });
  if (formId !== config.formId) { log('wrong_form'); return json(400, { status: 'wrong_form' }); }
  if (!config.jotformApiKey || !config.apiSecret || !config.productFieldName) {
    console.log(JSON.stringify({
      outcome: 'not_configured',
      jotform_api_key_present: Boolean(config.jotformApiKey),
      ga4_api_secret_present: Boolean(config.apiSecret),
      product_field_name_present: Boolean(config.productFieldName),
    }));
    return json(500, { status: 'not_configured' });
  }
  if (!config.productMap) { log('invalid_product_map'); return json(500, { status: 'invalid_product_map' }); }

  const submission = await fetchSubmission(config, submissionId, fetchImpl);
  if (!submission) { log('verification_unavailable', submissionId); return json(502, { status: 'verification_unavailable' }); }

  // Verified record must be this submission, on this form, and active.
  if (String(submission.form_id) !== config.formId || String(submission.id) !== submissionId ||
      String(submission.status).toUpperCase() !== 'ACTIVE') {
    // Does NOT consume the dedupe slot, so a redelivery after payment still works.
    log('unpaid_or_unverified', submissionId);
    return json(200, { status: 'unpaid_or_unverified' });
  }

  const paymentIntentId = getPaymentIntentId(submission);
  if (!paymentIntentId) {
    log('unpaid_or_unverified', submissionId);
    return json(200, { status: 'unpaid_or_unverified' });
  }

  const product = identifyProduct(submission, config);
  if (!product || !amountMatches(submission, product)) {
    const r = await terminal(dedupe, submissionId, 'needs_review', null);
    log(r, submissionId);
    return json(200, { status: r });
  }

  const verifyStripeSettlementAndRefund = deps.verifyStripeSettlementAndRefund;
  const verifier = typeof verifyStripeSettlementAndRefund === 'function'
    ? verifyStripeSettlementAndRefund
    : createStripeVerifier(env, deps.stripeFetch || fetchImpl);
  const stripeRequest = {
    paymentIntentId,
    submissionId,
    bookingType: product.booking_type,
    amount: product.value,
    amountMinor: Math.round(product.value * 100),
    currency: CURRENCY,
  };
  const verifyLatest = () => verifyStripe(verifier, stripeRequest);
  const initialFailure = await verifyLatest();
  if (initialFailure) {
    await noteRefundForReconciliation(dedupe, submissionId, initialFailure);
    log(initialFailure, submissionId);
    return json(200, { status: initialFailure });
  }
  // Stripe has just verified settlement; Jotform may only contradict it.
  if (!hasNoJotformPaymentContradiction(submission)) {
    log(STRIPE_FAILURE.JOTFORM_EVIDENCE_CONFLICT, submissionId);
    return json(200, { status: STRIPE_FAILURE.JOTFORM_EVIDENCE_CONFLICT });
  }

  const f = HIDDEN_FIELDS;
  if (textOf(answerByName(submission, f.analyticsConsent)).trim() !== '1') {
    const r = await terminal(dedupe, submissionId, 'no_consent', product.booking_type);
    log(r, submissionId);
    return json(200, { status: r });
  }

  const clientId = textOf(answerByName(submission, f.clientId)).trim();
  const sessionId = textOf(answerByName(submission, f.sessionId)).trim();
  const sessionNumber = textOf(answerByName(submission, f.sessionNumber)).trim();
  if (!CLIENT_ID_RE.test(clientId) || !DIGITS_RE.test(sessionId) || (sessionNumber && !DIGITS_RE.test(sessionNumber))) {
    const r = await terminal(dedupe, submissionId, 'consented_missing_identifiers', product.booking_type);
    log(r, submissionId);
    return json(200, { status: r });
  }

  const adsConsent = textOf(answerByName(submission, f.adsConsent)).trim() === '1';
  const base = { clientId, sessionId, sessionNumber, adsConsent, transactionId: submissionId, product, currency: CURRENCY, formId: config.formId };
  const bookingResult = await sendOnce(
    dedupe,
    submissionId,
    config,
    buildPayload({ ...base, eventName: 'booking_complete' }),
    product.booking_type,
    fetchImpl,
    verifyLatest,
    submissionId,
  );
  const consultationResult = ['sent', 'duplicate'].includes(bookingResult) &&
      product.booking_type === 'consultation' && product.value === 25 && CURRENCY === 'GBP'
    ? await sendOnce(
      dedupe,
      submissionId + ':consultation',
      config,
      buildPayload({ ...base, eventName: 'consultation_booking_complete' }),
      product.booking_type,
      fetchImpl,
      verifyLatest,
      submissionId,
    )
    : null;
  const leadResult = ['sent', 'duplicate'].includes(bookingResult)
    ? await sendOnce(
      dedupe,
      submissionId + ':lead',
      config,
      buildPayload({ ...base, eventName: 'generate_lead' }),
      product.booking_type,
      fetchImpl,
      verifyLatest,
      submissionId,
    )
    : null;
  const results = [bookingResult, consultationResult, leadResult].filter((result) => result !== null);

  let status = 'duplicate';
  if (results.includes('delivery_uncertain')) status = 'delivery_uncertain';
  else if (results.includes('sent')) status = 'sent';
  else if (results.includes('in_progress')) status = 'in_progress';
  else if (results.includes('needs_review')) status = 'needs_review';
  else if (results.includes(DEDUPE_UNAVAILABLE)) status = DEDUPE_UNAVAILABLE;
  else if (results.some(isStripeFailureCategory)) status = results.find(isStripeFailureCategory);
  for (const result of results) {
    if (isStripeFailureCategory(result)) log(result, submissionId);
    else if (result === DEDUPE_UNAVAILABLE) log(DEDUPE_UNAVAILABLE, submissionId);
  }
  log(status, submissionId);
  return json(status === 'delivery_uncertain' ? 502 : 200, { status });
}

export default {
  fetch(request, env) {
    return handleRequest(request, env);
  },
};
