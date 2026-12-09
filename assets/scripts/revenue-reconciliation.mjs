import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const SERVICES = Object.freeze({
  consultation: { value: 2500, label: 'Consultation' },
  single_lesson: { value: 15000, label: 'Private Vocal Coaching' },
  development_programme: { value: 140000, label: 'Development Programme' },
});

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function text(value) {
  return value === undefined || value === null ? null : String(value);
}

function safeInteger(value) {
  return Number.isSafeInteger(value) ? value : null;
}

function normalizedJotform(row) {
  return {
    submission_id: text(row.submission_id ?? row.submissionID ?? row.id),
    payment_intent_id: text(row.payment_intent_id ?? row.paymentIntentId),
    service: text(row.service ?? row.booking_type),
    amount_gbp_minor: safeInteger(row.amount_gbp_minor),
    currency: text(row.currency)?.toUpperCase() || null,
    booking_date: text(row.booking_date ?? row.submitted_at),
    first_source: text(row.first_source),
    latest_source: text(row.latest_source),
    booking_session_source: text(row.booking_session_source),
    campaign: text(row.campaign),
    gclid: text(row.gclid),
    wbraid: text(row.wbraid),
    gbraid: text(row.gbraid),
    utm_source: text(row.utm_source),
    utm_medium: text(row.utm_medium),
  };
}

function normalizedStripe(row) {
  const refunds = asArray(row.refunds);
  return {
    payment_intent_id: text(row.payment_intent_id ?? row.id),
    status: text(row.status)?.toLowerCase() || 'unknown',
    amount_minor: safeInteger(row.amount_minor ?? row.amount),
    amount_received_minor: safeInteger(row.amount_received_minor ?? row.amount_received),
    currency: text(row.currency)?.toLowerCase() || null,
    refunded_amount_minor: refunds.reduce((sum, refund) => sum + (safeInteger(refund.amount) || 0), 0),
    fee_minor: safeInteger(row.fee_minor ?? row.balance_transaction_fee),
    refunded: refunds.length > 0,
    disputed: Boolean(row.disputed),
  };
}

export function reconcile({ jotform = [], stripe = [], adSpend = [] }) {
  const jotRows = asArray(jotform).map(normalizedJotform);
  const stripeRows = asArray(stripe).map(normalizedStripe);
  const submissions = new Map();
  const intents = new Map();
  const duplicateSubmissions = new Set();
  const duplicateIntents = new Set();
  const exceptions = [];

  for (const row of jotRows) {
    if (!row.submission_id) {
      exceptions.push({ code: 'missing_submission_id', submission_id: null, payment_intent_id: row.payment_intent_id });
      continue;
    }
    if (submissions.has(row.submission_id)) {
      duplicateSubmissions.add(row.submission_id);
      exceptions.push({ code: 'duplicate_submission', submission_id: row.submission_id, payment_intent_id: row.payment_intent_id });
    } else submissions.set(row.submission_id, row);
  }
  for (const row of stripeRows) {
    if (!row.payment_intent_id) {
      exceptions.push({ code: 'missing_payment_intent', payment_intent_id: null });
      continue;
    }
    if (intents.has(row.payment_intent_id)) {
      duplicateIntents.add(row.payment_intent_id);
      exceptions.push({ code: 'duplicate_payment_intent', payment_intent_id: row.payment_intent_id });
    } else intents.set(row.payment_intent_id, row);
  }

  const transactions = [];
  for (const submission of submissions.values()) {
    if (duplicateSubmissions.has(submission.submission_id)) continue;
    if (duplicateIntents.has(submission.payment_intent_id)) continue;
    if (!submission.payment_intent_id) {
      exceptions.push({ code: 'unmatched_submission', submission_id: submission.submission_id, payment_intent_id: null });
      continue;
    }
    const payment = intents.get(submission.payment_intent_id);
    if (!payment) {
      exceptions.push({ code: 'unmatched_submission', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id });
      continue;
    }
    const service = SERVICES[submission.service];
    if (!submission.service || !service) {
      exceptions.push({ code: 'ambiguous_service', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id });
      continue;
    }
    if (submission.currency !== 'GBP' || payment.currency !== 'gbp') {
      exceptions.push({ code: 'currency_mismatch', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id });
      continue;
    }
    if (submission.amount_gbp_minor !== null && submission.amount_gbp_minor !== service.value) {
      exceptions.push({ code: 'jotform_amount_mismatch', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id });
      continue;
    }
    if (payment.amount_minor !== service.value || payment.amount_received_minor !== service.value) {
      exceptions.push({ code: 'stripe_amount_mismatch', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id });
      continue;
    }
    if (payment.status !== 'succeeded') {
      exceptions.push({ code: 'payment_not_succeeded', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id, payment_status: payment.status });
      continue;
    }
    if (payment.disputed) {
      exceptions.push({ code: 'payment_disputed', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id });
      continue;
    }
    const refundStatus = payment.refunded_amount_minor > 0
      ? (payment.refunded_amount_minor >= payment.amount_received_minor ? 'fully_refunded' : 'partially_refunded')
      : 'not_refunded';
    const netBeforeFees = payment.amount_received_minor - payment.refunded_amount_minor;
    const source = submission.gclid || submission.gbraid || submission.wbraid
      ? 'google_ads'
      : (submission.utm_source === 'google' && submission.utm_medium && ['cpc', 'ppc', 'paid'].includes(submission.utm_medium)
        ? 'google_ads'
        : submission.booking_session_source || submission.latest_source || submission.first_source || 'unknown');
    const confidence = submission.gclid ? 'high' : source === 'unknown' ? 'unknown' : 'low';
    transactions.push({
      booking_id: submission.submission_id,
      service: submission.service,
      booking_date: submission.booking_date,
      payment_intent_id: submission.payment_intent_id,
      payment_status: payment.status,
      original_payment_amount_minor: payment.amount_minor,
      refunded_amount_minor: payment.refunded_amount_minor,
      refund_status: refundStatus,
      net_retained_before_fees_minor: netBeforeFees,
      fee_minor: payment.fee_minor,
      net_after_fees_minor: payment.fee_minor === null ? null : netBeforeFees - payment.fee_minor,
      disputed: payment.disputed,
      marketing_source: source,
      campaign: submission.campaign,
      attribution_confidence: confidence,
      double_count_key: submission.payment_intent_id,
    });
  }

  for (const payment of intents.values()) {
    const matched = transactions.some((row) => row.payment_intent_id === payment.payment_intent_id);
    if (!matched && !jotRows.some((row) => row.payment_intent_id === payment.payment_intent_id)) {
      exceptions.push({ code: 'unmatched_payment', payment_intent_id: payment.payment_intent_id });
    }
  }

  const platforms = new Map();
  const campaigns = new Map();
  const services = new Map();
  const weeks = new Map();
  for (const transaction of transactions) {
    if (transaction.payment_status !== 'succeeded' || transaction.refund_status === 'fully_refunded' || transaction.disputed) continue;
    const platform = transaction.marketing_source || 'unknown';
    const campaign = transaction.campaign || 'unknown';
    const service = transaction.service || 'unknown';
    const week = transaction.booking_date ? String(transaction.booking_date).slice(0, 10) : 'unknown';
    for (const [map, key] of [[platforms, platform], [campaigns, campaign], [services, service], [weeks, week]]) {
      const current = map.get(key) || { count: 0, gross_minor: 0, refunds_minor: 0, net_before_fees_minor: 0, net_after_fees_minor: 0 };
      current.count++;
      current.gross_minor += transaction.original_payment_amount_minor;
      current.refunds_minor += transaction.refunded_amount_minor;
      current.net_before_fees_minor += transaction.net_retained_before_fees_minor;
      if (transaction.net_after_fees_minor !== null) current.net_after_fees_minor += transaction.net_after_fees_minor;
      map.set(key, current);
    }
  }

  const normalizedAdSpend = asArray(adSpend).map((row) => ({
    period: text(row.period),
    platform: text(row.platform),
    campaign: text(row.campaign),
    spend_minor: safeInteger(row.spend_minor),
  })).filter((row) => row.spend_minor !== null);

  return {
    platform_summary: Object.fromEntries(platforms),
    campaign_summary: Object.fromEntries(campaigns),
    service_summary: Object.fromEntries(services),
    weekly_summary: Object.fromEntries(weeks),
    transactions,
    exceptions,
    ad_spend: normalizedAdSpend,
  };
}

async function loadJson(file) {
  if (!file) return [];
  const parsed = JSON.parse(await readFile(file, 'utf8'));
  return Array.isArray(parsed) ? parsed : (parsed.records || []);
}

export async function main(argv = process.argv.slice(2)) {
  const args = new Map();
  for (let i = 0; i < argv.length; i += 2) args.set(argv[i], argv[i + 1]);
  const [jotform, stripe, adSpend] = await Promise.all([
    loadJson(args.get('--jotform')),
    loadJson(args.get('--stripe')),
    loadJson(args.get('--ad-spend')),
  ]);
  const report = reconcile({ jotform, stripe, adSpend });
  const outDir = args.get('--out-dir');
  if (outDir) {
    await mkdir(outDir, { recursive: true });
    await writeFile(path.join(outDir, 'reconciliation.json'), JSON.stringify(report, null, 2));
  } else {
    process.stdout.write(JSON.stringify(report, null, 2));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(`Reconciliation failed: ${error instanceof Error ? error.name : 'unknown_error'}\n`);
    process.exitCode = 1;
  });
}
