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

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function paymentIntentPath(answer, fieldKey) {
  if (!object(answer)) throw new Error('shape');
  const found = [];
  let visited = 0;

  function visit(value, path, safe, depth, key) {
    if (++visited > 2000 || depth > 12) throw new Error('shape');
    if (typeof value === 'string') {
      if (key === 'paymentArray') {
        let parsed;
        try {
          parsed = JSON.parse(value);
        } catch {
          throw new Error('shape');
        }
        if (!object(parsed)) throw new Error('shape');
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
          throw new Error('shape');
        }
        if (!object(parsed) && !Array.isArray(parsed)) throw new Error('shape');
        visit(parsed, `JSON.parse(${path})`, safe, depth + 1);
      }
      return;
    }
    if (Array.isArray(value)) {
      if (key === 'paymentArray') throw new Error('shape');
      value.forEach((entry, index) => visit(entry, `${path}[${index}]`, safe, depth + 1));
    } else if (object(value)) {
      for (const [name, entry] of Object.entries(value)) {
        visit(entry, `${path}.${name}`, safe && PATH_KEYS.has(name), depth + 1, name);
      }
    } else if (key === 'paymentArray') {
      throw new Error('shape');
    }
  }

  visit(answer, `content.answers["${fieldKey}"].answer`, true, 0);
  if (found.length !== 1 || !found[0].safe) throw new Error('unavailable');
  return { path: found[0].path, type: 'string', format: 'pi_<alphanumeric>' };
}

async function getSubmission(host, submissionId, apiKey) {
  const response = await fetch(`${host}/submission/${submissionId}`, {
    method: 'GET', headers: { APIKEY: apiKey, Accept: 'application/json' },
    redirect: 'error', signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error('api');
  const data = await response.json();
  if (!object(data) || data.responseCode !== 200 || !object(data.content)) throw new Error('api');
  return data.content;
}

export async function inspect({ region, apiKey, submissionId, get = getSubmission }) {
  if (!Object.hasOwn(HOSTS, region) || !apiKey || typeof submissionId !== 'string' || !ID.test(submissionId)) {
    throw new Error('config');
  }
  let submission;
  try {
    submission = await get(HOSTS[region], submissionId, apiKey);
  } catch {
    throw new Error('api');
  }
  if (!object(submission) || String(submission.id) !== submissionId ||
      String(submission.form_id) !== FORM_ID || !object(submission.answers)) throw new Error('mismatch');
  const stripe = Object.entries(submission.answers).filter(([, answer]) =>
    object(answer) && answer.type === 'control_stripe');
  if (stripe.length !== 1 || !/^\d{1,4}$/.test(stripe[0][0]) ||
      stripe[0][1].name !== 'bookingOptions') throw new Error('shape');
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
  main().catch(() => {
    console.error('Inspection blocked: selection, access, or payment structure could not be verified.');
    process.exitCode = 1;
  });
}
