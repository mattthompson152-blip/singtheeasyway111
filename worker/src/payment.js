// Jotform-side payment status/refund screening for a submission. This is not
// independent Stripe settlement/refund verification; the request handler
// requires a separate verifier before any conversion can be dispatched.
//
// ASSUMPTION (owner must confirm with one real paid test, see docs): the
// payment gateway answer is a field whose type is a payment control
// (control_stripe, control_paypal, control_square, ...), and its `answer`
// reports the gateway result in `status` / `paymentStatus` (directly or inside
// the JSON `paymentArray`). Jotform's public documentation does not
// guarantee one status vocabulary across gateways, so any value that is not
// in PAID_STATUSES is treated as NOT paid.

const PAYMENT_TYPE = /pay|stripe|square|authnet|braintree|mollie|worldpay|klarna|gocardless|eway|razorpay|2checkout|sofort|ideal/i;
const PAYMENT_INTENT_ID = /^pi_[A-Za-z0-9]{8,120}$/;
const PAYMENT_INTENT_KEYS = new Set(['transactionid', 'paymentintent', 'paymentintentid']);

const PAID_STATUSES = new Set(['PAID', 'COMPLETED', 'COMPLETE', 'SUCCEEDED', 'SUCCESS', 'SUCCESSFUL', 'CAPTURED', 'SETTLED']);

function asObject(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value === 'string' && value.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }
  return null;
}

export function findPaymentAnswers(submission) {
  const answers = submission && submission.answers;
  if (!answers || typeof answers !== 'object') return [];
  return Object.values(answers).filter((a) => a && typeof a === 'object' && PAYMENT_TYPE.test(String(a.type || '')));
}

// The PaymentIntent is a lookup key only. This function validates the exact
// Jotform mapping but does not establish settlement or refund state.
export function getPaymentIntentId(submission) {
  const stripePayments = findPaymentAnswers(submission)
    .filter((answer) => String(answer.type).toLowerCase() === 'control_stripe');
  if (stripePayments.length !== 1) return null;

  const payment = stripePayments[0];
  const answer = asObject(payment.answer);
  const paymentArray = answer && asObject(answer.paymentArray);
  if (!paymentArray) return null;

  const paymentIntentId = paymentArray.transactionid;
  if (typeof paymentIntentId !== 'string' || !PAYMENT_INTENT_ID.test(paymentIntentId)) return null;

  for (const source of [payment, answer, paymentArray]) {
    for (const [key, value] of Object.entries(source)) {
      if (!PAYMENT_INTENT_KEYS.has(key.toLowerCase().replace(/[_-]/g, ''))) continue;
      if (source === paymentArray && key === 'transactionid') continue;
      if (value !== undefined && value !== null && value !== '' && value !== paymentIntentId) return null;
    }
  }
  return paymentIntentId;
}

function statusCandidates(answer) {
  const out = [];
  let malformed = false;
  const add = (v) => {
    if (v === undefined || v === null || v === '') return;
    if (typeof v === 'string' && v.trim()) out.push(v.trim().toUpperCase().replace(/[\s-]+/g, '_'));
    else malformed = true;
  };
  const inner = asObject(answer.answer);
  const arr = asObject(answer.paymentArray) || (inner && asObject(inner.paymentArray));
  [answer, inner, arr].forEach((o) => {
    if (!o) return;
    add(o.status); add(o.paymentStatus); add(o.payment_status);
  });
  return { statuses: out, malformed };
}

function refundFlag(answer) {
  const inner = asObject(answer.answer) || {};
  const arr = asObject(answer.paymentArray) || asObject(inner.paymentArray) || {};
  return [answer, inner, arr].some((o) => o && (o.refunded === true || o.refunded === '1' || o.refunded === 1 || o.refund === true));
}

// True only when a payment block exists and every status it reports is a
// success state, with at least one success status present and no refund flag.
// This only screens Jotform-reported state; the separate Stripe verifier is
// still required before conversion dispatch.
export function isPaymentVerified(submission) {
  const payments = findPaymentAnswers(submission);
  if (payments.length === 0) return false;
  let sawPaid = false;
  for (const p of payments) {
    if (refundFlag(p)) return false;
    const { statuses, malformed } = statusCandidates(p);
    if (malformed) return false;
    for (const s of statuses) {
      if (!PAID_STATUSES.has(s)) return false; // PENDING, FAILED, CANCELLED, REFUNDED, ...
      sawPaid = true;
    }
  }
  return sawPaid;
}

// Jotform's Stripe control may report no payment status at all (confirmed for
// submission 6729640187423129100). This screen therefore rejects only explicit
// evidence against payment: no Stripe payment control, a refund indicator, or
// any status that is not a paid state. A missing status is NOT proof of
// payment: it is acceptable only because the caller has already obtained a
// passing independent Stripe verification for the exact PaymentIntent that
// getPaymentIntentId extracted. Never call this before that verification.
export function hasNoJotformPaymentContradiction(submission) {
  if (!getPaymentIntentId(submission)) return false;
  const payments = findPaymentAnswers(submission);
  if (payments.length === 0) return false;
  for (const p of payments) {
    if (refundFlag(p)) return false;
    const { statuses, malformed } = statusCandidates(p);
    if (malformed) return false;
    if (statuses.some((s) => !PAID_STATUSES.has(s))) return false;
  }
  return true;
}

function parseAmount(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string') return null;
  const m = /(-?\d+(?:[.,]\d+)?)/.exec(value.replace(/,(?=\d{3}\b)/g, ''));
  if (!m) return null;
  const n = Number(m[1].replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

// Extracts the paid amount, currency and product names from the payment block.
export function getPaymentDetails(submission) {
  const details = { amount: null, currency: null, products: [] };
  const currencies = new Set();
  for (const p of findPaymentAnswers(submission)) {
    const inner = asObject(p.answer) || {};
    const arr = asObject(p.paymentArray) || asObject(inner.paymentArray) || {};
    const total = [arr.total, inner.total, inner.amount, p.total, p.amount].find((v) => v !== undefined && v !== null && v !== '');
    if (details.amount === null && total !== undefined) {
      details.amount = parseAmount(total);
    }
    const c = typeof total === 'string' ? /\b([A-Za-z]{3})\b/.exec(total) : null;
    for (const currency of [c && c[1], p.currency, inner.currency, arr.currency]) {
      if (currency !== undefined && currency !== null && currency !== '') currencies.add(String(currency).trim().toUpperCase());
    }
    const products = arr.product || inner.product || [];
    (Array.isArray(products) ? products : [products]).forEach((x) => {
      if (typeof x === 'string' && x.trim()) details.products.push(x);
    });
  }
  if (currencies.size === 1) details.currency = [...currencies][0];
  return details;
}
