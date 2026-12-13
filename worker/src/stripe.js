const STRIPE_API_BASE = 'https://api.stripe.com/v1';
const PAYMENT_INTENT_ID = /^pi_[A-Za-z0-9]{8,120}$/;
const SUBMISSION_ID = /^\d{6,25}$/;
const ACCOUNT_ID = /^acct_[A-Za-z0-9]+$/;
const APPLICATION_ID = /^ca_[A-Za-z0-9]+$/;
const RESTRICTED_KEY = /^rk_(live|test)_[A-Za-z0-9]+$/;
const AMOUNTS_MINOR = Object.freeze({
  consultation: 2500,
  single_lesson: 15000,
  development_programme: 140000,
});
const REQUEST_TIMEOUT_MS = 5000;
const MAX_RESPONSE_BYTES = 1_500_000;
const REFUNDS_PER_PAGE = 100;
const MAX_REFUND_PAGES = 25;

export const STRIPE_FAILURE = Object.freeze({
  NOT_CONFIGURED: 'stripe_not_configured',
  CONFIGURATION_INVALID: 'stripe_configuration_invalid',
  ACCOUNT_SCOPE_UNVERIFIED: 'stripe_account_scope_unverified',
  ACCOUNT_SCOPE_MISMATCH: 'stripe_account_scope_mismatch',
  ENVIRONMENT_MISMATCH: 'stripe_environment_mismatch',
  AUTHENTICATION_FAILED: 'stripe_authentication_failed',
  PERMISSION_DENIED: 'stripe_permission_denied',
  RATE_LIMITED: 'stripe_rate_limited',
  TIMEOUT: 'stripe_timeout',
  UNAVAILABLE: 'stripe_unavailable',
  PAYMENT_NOT_FOUND: 'stripe_payment_not_found',
  PAYMENT_INVALID: 'stripe_payment_invalid',
  SUBMISSION_MISMATCH: 'stripe_submission_mismatch',
  PAYMENT_IDENTITY_CONFLICT: 'stripe_payment_identity_conflict',
  JOTFORM_EVIDENCE_CONFLICT: 'stripe_jotform_evidence_conflict',
  SERVICE_MISMATCH: 'stripe_service_mismatch',
  AMOUNT_MISMATCH: 'stripe_amount_mismatch',
  CURRENCY_MISMATCH: 'stripe_currency_mismatch',
  PAYMENT_REQUIRES_ACTION: 'stripe_payment_requires_action',
  PAYMENT_PROCESSING: 'stripe_payment_processing',
  PAYMENT_CANCELLED: 'stripe_payment_cancelled',
  PAYMENT_FAILED: 'stripe_payment_failed',
  PAYMENT_UNSETTLED: 'stripe_payment_unsettled',
  NOT_CAPTURED: 'stripe_not_captured',
  PARTIALLY_CAPTURED: 'stripe_partially_captured',
  REFUND_PENDING: 'stripe_refund_pending',
  REFUND_FAILED: 'stripe_refund_failed',
  REFUNDED: 'stripe_refunded',
  PARTIAL_REFUND: 'stripe_partial_refund',
  REFUND_CONFLICT: 'stripe_refund_evidence_conflict',
  REFUND_PAGINATION_INCOMPLETE: 'stripe_refund_pagination_incomplete',
  REFUND_UNAVAILABLE: 'stripe_refund_evidence_unavailable',
  REFUND_RECONCILIATION_UNAVAILABLE: 'stripe_refund_reconciliation_unavailable',
  UNEXPECTED_RESPONSE: 'stripe_unexpected_response',
  VERIFICATION_UNAVAILABLE: 'stripe_verification_unavailable',
});

const FAILURE_VALUES = new Set(Object.values(STRIPE_FAILURE));

export function isStripeFailureCategory(value) {
  return FAILURE_VALUES.has(value);
}

function configFailure(env) {
  if (env.STRIPE_VERIFIER_ENABLED !== 'true' ||
      typeof env.STRIPE_RESTRICTED_API_KEY !== 'string' ||
      !env.STRIPE_RESTRICTED_API_KEY ||
      typeof env.STRIPE_EXPECTED_LIVEMODE !== 'string' ||
      !['true', 'false'].includes(env.STRIPE_EXPECTED_LIVEMODE) ||
      typeof env.STRIPE_EXPECTED_ACCOUNT_ID !== 'string' ||
      !ACCOUNT_ID.test(env.STRIPE_EXPECTED_ACCOUNT_ID)) {
    return STRIPE_FAILURE.NOT_CONFIGURED;
  }
  if (env.STRIPE_ACCOUNT_SCOPE_CONFIRMED !== 'true') {
    return STRIPE_FAILURE.ACCOUNT_SCOPE_UNVERIFIED;
  }
  const key = RESTRICTED_KEY.exec(env.STRIPE_RESTRICTED_API_KEY);
  if (!key || (key[1] === 'live') !== (env.STRIPE_EXPECTED_LIVEMODE === 'true')) {
    return STRIPE_FAILURE.CONFIGURATION_INVALID;
  }
  return null;
}

function requestFailure(response, endpoint) {
  if (response.status === 401) return STRIPE_FAILURE.AUTHENTICATION_FAILED;
  if (response.status === 403) return STRIPE_FAILURE.PERMISSION_DENIED;
  if (response.status === 429) return STRIPE_FAILURE.RATE_LIMITED;
  if (response.status === 404) {
    return endpoint === 'payment' ? STRIPE_FAILURE.PAYMENT_NOT_FOUND : STRIPE_FAILURE.REFUND_UNAVAILABLE;
  }
  if (response.status >= 500) return STRIPE_FAILURE.UNAVAILABLE;
  return STRIPE_FAILURE.UNEXPECTED_RESPONSE;
}

async function readJson(response) {
  const declaredLength = Number(response.headers.get('content-length'));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_RESPONSE_BYTES) {
    return { ok: false };
  }
  if (!response.body) return { ok: false };

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_RESPONSE_BYTES) {
      await reader.cancel();
      return { ok: false };
    }
    chunks.push(value);
  }

  try {
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { ok: false };
  }
}

async function stripeGet(path, apiKey, fetchImpl, endpoint, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(`${STRIPE_API_BASE}${path}`, {
      method: 'GET',
      headers: { authorization: `Bearer ${apiKey}` },
      redirect: 'manual',
      signal: controller.signal,
    });
    if (!response.ok) return { ok: false, category: requestFailure(response, endpoint) };
    const body = await readJson(response);
    return body.ok ? { ok: true, value: body.value } : { ok: false, category: STRIPE_FAILURE.UNEXPECTED_RESPONSE };
  } catch (error) {
    return {
      ok: false,
      category: controller.signal.aborted ? STRIPE_FAILURE.TIMEOUT : STRIPE_FAILURE.UNAVAILABLE,
    };
  } finally {
    clearTimeout(timer);
  }
}

function idOf(value) {
  return typeof value === 'string' ? value : value && typeof value.id === 'string' ? value.id : null;
}

const CONNECT_FIELDS = ['on_behalf_of', 'transfer_data', 'application_fee_amount'];

function hasUnexpectedConnectContext(value, source, expectedApplicationId) {
  const field = CONNECT_FIELDS.find((key) => value[key] !== undefined && value[key] !== null);
  if (field) {
    logScopeField(field, source);
    return true;
  }
  const application = value.application;
  if (application === undefined || application === null) return false;
  if (expectedApplicationId && idOf(application) === expectedApplicationId) return false;
  logScopeField('application', source);
  return true;
}

// Diagnostic: field name and source only, never values.
function logScopeField(field, source) {
  console.log(JSON.stringify({ stripe_scope_field: field, source }));
}

function validatePaymentIntent(intent, request, config) {
  if (!intent || typeof intent !== 'object' || Array.isArray(intent) ||
      intent.object !== 'payment_intent' || intent.id !== request.paymentIntentId) {
    return STRIPE_FAILURE.UNEXPECTED_RESPONSE;
  }
  if (intent.livemode !== config.expectedLiveMode) return STRIPE_FAILURE.ENVIRONMENT_MISMATCH;
  if (hasUnexpectedConnectContext(intent, 'payment_intent', config.expectedApplicationId)) return STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH;

  if (intent.status !== 'succeeded') {
    if (intent.status === 'requires_action') return STRIPE_FAILURE.PAYMENT_REQUIRES_ACTION;
    if (intent.status === 'processing') return STRIPE_FAILURE.PAYMENT_PROCESSING;
    if (intent.status === 'canceled') return STRIPE_FAILURE.PAYMENT_CANCELLED;
    if (intent.status === 'requires_payment_method') return STRIPE_FAILURE.PAYMENT_FAILED;
    if (intent.status === 'requires_capture') return STRIPE_FAILURE.NOT_CAPTURED;
    return STRIPE_FAILURE.PAYMENT_UNSETTLED;
  }
  if (intent.currency !== 'gbp') return STRIPE_FAILURE.CURRENCY_MISMATCH;
  if (intent.amount !== request.amountMinor || intent.amount_received !== request.amountMinor) {
    if (Number.isSafeInteger(intent.amount_received) && intent.amount_received > 0 &&
        intent.amount_received < request.amountMinor) {
      return STRIPE_FAILURE.PARTIALLY_CAPTURED;
    }
    return STRIPE_FAILURE.AMOUNT_MISMATCH;
  }
  if (intent.amount_capturable !== 0) return STRIPE_FAILURE.NOT_CAPTURED;

  const charge = intent.latest_charge;
  if (!charge || typeof charge !== 'object' || Array.isArray(charge) ||
      charge.object !== 'charge' || typeof charge.id !== 'string' ||
      !charge.id.startsWith('ch_')) {
    return STRIPE_FAILURE.UNEXPECTED_RESPONSE;
  }
  if (hasUnexpectedConnectContext(charge, 'charge', config.expectedApplicationId)) return STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH;
  if (idOf(charge.payment_intent) !== request.paymentIntentId) {
    return STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT;
  }
  let hasExactPaymentIntentSubmissionId = false;
  for (const [source, metadata] of [['payment_intent', intent.metadata], ['charge', charge.metadata]]) {
    if (metadata === undefined || metadata === null) continue;
    if (typeof metadata !== 'object' || Array.isArray(metadata)) {
      return STRIPE_FAILURE.UNEXPECTED_RESPONSE;
    }
    for (const [key, value] of Object.entries(metadata)) {
      const normalizedKey = key.toLowerCase().replace(/[^a-z]/g, '');
      if (normalizedKey === 'submissionid') {
        if (value !== request.submissionId) return STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT;
        if (source === 'payment_intent' && key === 'submissionID') {
          hasExactPaymentIntentSubmissionId = true;
        }
      } else if (normalizedKey === 'accountid' && value !== config.expectedAccountId) {
        logScopeField('metadata.accountID', source);
        return STRIPE_FAILURE.ACCOUNT_SCOPE_MISMATCH;
      }
    }
  }
  if (!hasExactPaymentIntentSubmissionId) return STRIPE_FAILURE.SUBMISSION_MISMATCH;
  if (charge.currency !== 'gbp') return STRIPE_FAILURE.CURRENCY_MISMATCH;
  if (charge.amount !== request.amountMinor) return STRIPE_FAILURE.AMOUNT_MISMATCH;
  if (!Number.isSafeInteger(charge.amount_captured) || charge.amount_captured < 0 ||
      charge.amount_captured > request.amountMinor) {
    return STRIPE_FAILURE.PAYMENT_IDENTITY_CONFLICT;
  }
  if (charge.captured !== true || charge.paid !== true ||
      charge.amount_captured !== request.amountMinor) {
    return charge.amount_captured > 0 && charge.amount_captured < request.amountMinor
      ? STRIPE_FAILURE.PARTIALLY_CAPTURED
      : STRIPE_FAILURE.NOT_CAPTURED;
  }
  if (charge.status !== 'succeeded') return STRIPE_FAILURE.PAYMENT_UNSETTLED;
  if (!Number.isSafeInteger(charge.amount_refunded) || charge.amount_refunded < 0 ||
      typeof charge.refunded !== 'boolean') {
    return STRIPE_FAILURE.UNEXPECTED_RESPONSE;
  }
  return null;
}

async function listRefunds(paymentIntentId, apiKey, fetchImpl, timeoutMs, maxPages) {
  const refunds = [];
  const seen = new Set();
  let cursor = null;
  for (let page = 0; page < maxPages; page++) {
    const query = new URLSearchParams({ payment_intent: paymentIntentId, limit: String(REFUNDS_PER_PAGE) });
    if (cursor) query.set('starting_after', cursor);
    const result = await stripeGet(`/refunds?${query}`, apiKey, fetchImpl, 'refund', timeoutMs);
    if (!result.ok) return result;

    const body = result.value;
    if (!body || body.object !== 'list' || !Array.isArray(body.data) ||
        typeof body.has_more !== 'boolean' || body.data.length > REFUNDS_PER_PAGE) {
      return { ok: false, category: STRIPE_FAILURE.UNEXPECTED_RESPONSE };
    }
    for (const refund of body.data) {
      if (!refund || typeof refund !== 'object' || Array.isArray(refund) ||
          refund.object !== 'refund' || typeof refund.id !== 'string' ||
          !refund.id.startsWith('re_') || seen.has(refund.id) ||
          idOf(refund.payment_intent) !== paymentIntentId ||
          !Number.isSafeInteger(refund.amount) || refund.amount <= 0 ||
          refund.currency !== 'gbp') {
        return { ok: false, category: STRIPE_FAILURE.REFUND_CONFLICT };
      }
      seen.add(refund.id);
      refunds.push(refund);
    }

    if (!body.has_more) return { ok: true, value: refunds };
    const nextCursor = body.data.length ? body.data[body.data.length - 1].id : null;
    if (!nextCursor || nextCursor === cursor) {
      return { ok: false, category: STRIPE_FAILURE.REFUND_CONFLICT };
    }
    cursor = nextCursor;
  }
  return { ok: false, category: STRIPE_FAILURE.REFUND_PAGINATION_INCOMPLETE };
}

function validateRefunds(refunds, charge, expectedAmount) {
  let successfulTotal = 0;
  let hasPending = false;
  let hasFailed = false;
  for (const refund of refunds) {
    if (refund.status === 'succeeded') successfulTotal += refund.amount;
    else if (refund.status === 'pending' || refund.status === 'requires_action') hasPending = true;
    else if (refund.status === 'failed' || refund.status === 'canceled') hasFailed = true;
    else return STRIPE_FAILURE.REFUND_CONFLICT;
    if (!Number.isSafeInteger(successfulTotal) || successfulTotal > expectedAmount) {
      return STRIPE_FAILURE.REFUND_CONFLICT;
    }
  }

  if (charge.amount_refunded !== successfulTotal ||
      charge.refunded !== (successfulTotal === expectedAmount)) {
    return STRIPE_FAILURE.REFUND_CONFLICT;
  }
  if (hasPending) return STRIPE_FAILURE.REFUND_PENDING;
  if (hasFailed) return STRIPE_FAILURE.REFUND_FAILED;
  if (successfulTotal === expectedAmount) return STRIPE_FAILURE.REFUNDED;
  if (successfulTotal > 0) return STRIPE_FAILURE.PARTIAL_REFUND;
  return null;
}

function validRequest(request) {
  if (!request || !PAYMENT_INTENT_ID.test(request.paymentIntentId || '') ||
      !SUBMISSION_ID.test(request.submissionId || '')) {
    return STRIPE_FAILURE.PAYMENT_INVALID;
  }
  if (!Object.hasOwn(AMOUNTS_MINOR, request.bookingType)) return STRIPE_FAILURE.SERVICE_MISMATCH;
  if (request.currency !== 'GBP') return STRIPE_FAILURE.CURRENCY_MISMATCH;
  if (!Number.isSafeInteger(request.amountMinor) ||
      request.amountMinor !== AMOUNTS_MINOR[request.bookingType] ||
      request.amount !== request.amountMinor / 100) {
    return STRIPE_FAILURE.AMOUNT_MISMATCH;
  }
  return null;
}

export function createStripeVerifier(
  env,
  fetchImpl = fetch,
  { timeoutMs = REQUEST_TIMEOUT_MS, maxRefundPages = MAX_REFUND_PAGES } = {},
) {
  return async (request) => {
    const configProblem = configFailure(env);
    if (configProblem) return configProblem;

    const requestProblem = validRequest(request);
    if (requestProblem) return requestProblem;

    const config = {
      expectedLiveMode: env.STRIPE_EXPECTED_LIVEMODE === 'true',
      expectedAccountId: env.STRIPE_EXPECTED_ACCOUNT_ID,
      expectedApplicationId: typeof env.STRIPE_EXPECTED_APPLICATION_ID === 'string' &&
        APPLICATION_ID.test(env.STRIPE_EXPECTED_APPLICATION_ID)
        ? env.STRIPE_EXPECTED_APPLICATION_ID
        : null,
    };
    const paymentIntent = await stripeGet(
      `/payment_intents/${encodeURIComponent(request.paymentIntentId)}?expand%5B%5D=latest_charge`,
      env.STRIPE_RESTRICTED_API_KEY,
      fetchImpl,
      'payment',
      timeoutMs,
    );
    if (!paymentIntent.ok) return paymentIntent.category;

    const intentFailure = validatePaymentIntent(paymentIntent.value, request, config);
    if (intentFailure) return intentFailure;

    const refunds = await listRefunds(
      request.paymentIntentId,
      env.STRIPE_RESTRICTED_API_KEY,
      fetchImpl,
      timeoutMs,
      maxRefundPages,
    );
    if (!refunds.ok) return refunds.category;
    const refundFailure = validateRefunds(
      refunds.value,
      paymentIntent.value.latest_charge,
      request.amountMinor,
    );
    return refundFailure || true;
  };
}
