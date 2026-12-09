import { pathToFileURL } from 'node:url';

const FORM_ID = '262622799830063';
const HOSTS = { standard: 'https://api.jotform.com', eu: 'https://eu-api.jotform.com' };
const ID = /^\d{6,25}$/;
const INTENT = /^pi_[A-Za-z0-9]{8,120}$/;
const PATH_KEYS = new Set([
  'paymentArray', 'payment', 'payments', 'payment_id', 'paymentId', 'paymentID',
  'payment_intent', 'payment_intent_id', 'paymentIntent', 'paymentIntentId', 'paymentIntentID',
  'stripe', 'stripe_id', 'stripeId', 'stripe_payment_intent', 'stripePaymentIntent',
  'transaction', 'transaction_id', 'transactionId', 'transactionID',
  'id', 'data', 'details', 'response', 'result', 'gateway', 'charge',
]);
const FAILURE = Object.freeze({
  CONFIGURATION: 'configuration_failure',
  AUTHORIZATION: 'authentication_or_permission_failure',
  API_RETRIEVAL: 'api_retrieval_failure',
  RESPONSE_STRUCTURE: 'invalid_api_response_structure',
  SUBMISSION_MISMATCH: 'submission_or_form_mismatch',
  STRIPE_FIELD: 'invalid_stripe_payment_field_structure',
  PAYMENT_ARRAY: 'paymentArray_parsing_failure',
  INTENT_MISSING: 'payment_intent_candidate_missing',
  INTENT_AMBIGUOUS: 'payment_intent_candidate_ambiguous',
  INTENT_UNALLOWLISTED: 'payment_intent_candidate_unallowlisted',
});
const FAILURE_MESSAGES = Object.freeze({
  [FAILURE.CONFIGURATION]: 'Inspection blocked: configuration failure.',
  [FAILURE.AUTHORIZATION]: 'Inspection blocked: authentication or permission failure.',
  [FAILURE.API_RETRIEVAL]: 'Inspection blocked: API retrieval failure.',
  [FAILURE.RESPONSE_STRUCTURE]: 'Inspection blocked: invalid API response structure.',
  [FAILURE.SUBMISSION_MISMATCH]: 'Inspection blocked: submission or form mismatch.',
  [FAILURE.STRIPE_FIELD]: 'Inspection blocked: invalid Stripe payment-field structure.',
  [FAILURE.PAYMENT_ARRAY]: 'Inspection blocked: paymentArray parsing failure.',
  [FAILURE.INTENT_MISSING]: 'Inspection blocked: no PaymentIntent candidate path exists.',
  [FAILURE.INTENT_AMBIGUOUS]: 'Inspection blocked: multiple PaymentIntent candidate paths exist.',
  [FAILURE.INTENT_UNALLOWLISTED]: 'Inspection blocked: PaymentIntent candidate path is not allowlisted.',
});

class InspectionFailure extends Error {
  constructor(category) {
    super(category);
    this.name = 'InspectionFailure';
    this.category = category;
  }
}

function fail(category) {
  throw new InspectionFailure(category);
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function paymentIntentPath(answer, fieldKey) {
  if (!object(answer)) fail(FAILURE.STRIPE_FIELD);
  const found = [];
  let visited = 0;

  function visit(value, path, safe, depth, key) {
    if (++visited > 2000 || depth > 12) fail(FAILURE.STRIPE_FIELD);
    if (typeof value === 'string') {
      if (key === 'paymentArray') {
        let parsed;
        try {
          parsed = JSON.parse(value);
        } catch {
          fail(FAILURE.PAYMENT_ARRAY);
        }
        if (!object(parsed)) fail(FAILURE.PAYMENT_ARRAY);
        visit(parsed, `JSON.parse(${path})`, safe, depth + 1);
        return;
      }
      if (INTENT.test(value)) {
        found.push({ path, safe });
        return;
      }
      const trimmed = value.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        let parsed;
        try {
          parsed = JSON.parse(value);
        } catch {
          fail(FAILURE.STRIPE_FIELD);
        }
        if (!object(parsed) && !Array.isArray(parsed)) fail(FAILURE.STRIPE_FIELD);
        visit(parsed, `JSON.parse(${path})`, safe, depth + 1);
      }
      return;
    }
    if (Array.isArray(value)) {
      if (key === 'paymentArray') fail(FAILURE.PAYMENT_ARRAY);
      value.forEach((entry, index) => visit(entry, `${path}[${index}]`, safe, depth + 1));
    } else if (object(value)) {
      for (const [name, entry] of Object.entries(value)) {
        visit(entry, `${path}.${name}`, safe && PATH_KEYS.has(name), depth + 1, name);
      }
    } else if (key === 'paymentArray') {
      fail(FAILURE.PAYMENT_ARRAY);
    }
  }

  visit(answer, `content.answers["${fieldKey}"].answer`, true, 0);
  if (found.length === 0) fail(FAILURE.INTENT_MISSING);
  if (found.length > 1) fail(FAILURE.INTENT_AMBIGUOUS);
  if (!found[0].safe) fail(FAILURE.INTENT_UNALLOWLISTED);
  return { path: found[0].path, type: 'string', format: 'pi_<alphanumeric>' };
}

async function getSubmission(host, submissionId, apiKey) {
  const response = await fetch(`${host}/submission/${submissionId}`, {
    method: 'GET', headers: { APIKEY: apiKey, Accept: 'application/json' },
    redirect: 'error', signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) fail(FAILURE.AUTHORIZATION);
    fail(FAILURE.API_RETRIEVAL);
  }
  let data;
  try {
    data = await response.json();
  } catch {
    fail(FAILURE.RESPONSE_STRUCTURE);
  }
  if (!object(data) || !Number.isInteger(data.responseCode)) fail(FAILURE.RESPONSE_STRUCTURE);
  if (data.responseCode === 401 || data.responseCode === 403) fail(FAILURE.AUTHORIZATION);
  if (data.responseCode !== 200) fail(FAILURE.API_RETRIEVAL);
  if (!object(data.content)) fail(FAILURE.RESPONSE_STRUCTURE);
  return data.content;
}

export async function inspect({ region, apiKey, submissionId, get = getSubmission }) {
  if (!Object.hasOwn(HOSTS, region) || !apiKey || typeof submissionId !== 'string' || !ID.test(submissionId)) {
    fail(FAILURE.CONFIGURATION);
  }
  let submission;
  try {
    submission = await get(HOSTS[region], submissionId, apiKey);
  } catch (error) {
    if (error instanceof InspectionFailure) throw error;
    fail(FAILURE.API_RETRIEVAL);
  }
  if (!object(submission)) {
    fail(FAILURE.RESPONSE_STRUCTURE);
  }
  if (String(submission.id) !== submissionId || String(submission.form_id) !== FORM_ID) {
    fail(FAILURE.SUBMISSION_MISMATCH);
  }
  if (!object(submission.answers)) {
    fail(FAILURE.RESPONSE_STRUCTURE);
  }
  const stripe = Object.entries(submission.answers).filter(([, answer]) =>
    object(answer) && answer.type === 'control_stripe');
  if (stripe.length !== 1 || !/^\d{1,4}$/.test(stripe[0][0]) ||
      stripe[0][1].name !== 'bookingOptions' || !object(stripe[0][1].answer)) {
    fail(FAILURE.STRIPE_FIELD);
  }
  return paymentIntentPath(stripe[0][1].answer, stripe[0][0]);
}

async function main() {
  const report = await inspect({
    region: process.env.JOTFORM_API_REGION,
    apiKey: process.env.JOTFORM_READ_API_KEY,
    submissionId: process.env.JOTFORM_INSPECTION_SUBMISSION_ID,
  });
  console.log(JSON.stringify(report));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    const category = error instanceof InspectionFailure ? error.category : FAILURE.API_RETRIEVAL;
    console.error(FAILURE_MESSAGES[category] || FAILURE_MESSAGES[FAILURE.API_RETRIEVAL]);
    process.exitCode = 1;
  });
}
