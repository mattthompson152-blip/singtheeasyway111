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

function sourceValue(value) {
  return typeof value === 'string' && value !== '' && value.length <= 500
    && !/[\u0000-\u001f\u007f]/.test(value) ? value : null;
}

function clickId(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{10,200}$/.test(value) ? value : null;
}

function sourceSnapshot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return sourceValue(value);
  const snapshot = {};
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id']) {
    const candidate = sourceValue(value[key]);
    if (candidate) snapshot[key] = candidate;
  }
  return Object.keys(snapshot).length ? snapshot : null;
}

function consented(value) {
  return value === true || value === 1 || value === '1';
}

function sourceConsentGranted(value) {
  return value === 'granted';
}

function sourceName(value) {
  return typeof value === 'string' ? value : value?.utm_source || null;
}

function sourceMediumValue(value) {
  return typeof value === 'object' && value ? value.utm_medium || null : null;
}

function bookingDate(value) {
  if (!value) return 'unknown';
  const day = String(value).slice(0, 10);
  const date = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) return 'unknown';
  return day;
}

function weekStart(value) {
  const day = bookingDate(value);
  if (day === 'unknown') return 'unknown';
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}

function normalizedJotform(row) {
  return {
    submission_id: text(row.submission_id ?? row.submissionID ?? row.id),
    payment_intent_id: text(row.payment_intent_id ?? row.paymentIntentId),
    service: text(row.service ?? row.booking_type),
    amount_gbp_minor: safeInteger(row.amount_gbp_minor),
    currency: text(row.currency)?.toUpperCase() || null,
    booking_date: text(row.booking_date ?? row.submitted_at),
    booking_source_consent: sourceConsentGranted(row.booking_source_consent),
    booking_source_consent_verified: row.booking_source_consent_verified === true,
    advertising_consent: consented(row.ads_consent),
    advertising_consent_verified: row.advertising_consent_verified === true,
    first_source: sourceSnapshot(row.first_source),
    latest_source: sourceSnapshot(row.latest_source),
    booking_session_source: sourceSnapshot(row.booking_session_source),
    campaign: sourceValue(row.utm_campaign ?? row.campaign),
    gclid: clickId(row.gclid),
    wbraid: clickId(row.wbraid),
    gbraid: clickId(row.gbraid),
    utm_source: sourceValue(row.utm_source),
    utm_medium: sourceValue(row.utm_medium),
    utm_content: sourceValue(row.utm_content),
    utm_term: sourceValue(row.utm_term),
    utm_id: sourceValue(row.utm_id),
  };
}

function normalizedStripe(row) {
  const refunds = asArray(row.refunds);
  const feeMinor = safeInteger(row.fee_minor ?? row.balance_transaction_fee);
  const refundEntries = refunds.map((refund) => ({
    amount: safeInteger(refund && refund.amount),
    status: text(refund && refund.status)?.toLowerCase() || 'unknown',
  }));
  const successfulRefunds = refundEntries.filter((refund) => refund.status === 'succeeded');
  const unresolvedRefunds = refundEntries.some((refund) =>
    refund.status === 'unknown' || refund.amount === null || refund.amount < 0
    || ['pending', 'requires_action'].includes(refund.status));
  const failedRefunds = refundEntries.filter((refund) => ['failed', 'canceled', 'cancelled'].includes(refund.status));
  return {
    payment_intent_id: text(row.payment_intent_id ?? row.id),
    status: text(row.status)?.toLowerCase() || 'unknown',
    amount_minor: safeInteger(row.amount_minor ?? row.amount),
    amount_received_minor: safeInteger(row.amount_received_minor ?? row.amount_received),
    currency: text(row.currency)?.toLowerCase() || null,
    refunded_amount_minor: successfulRefunds.reduce((sum, refund) => sum + refund.amount, 0),
    unresolved_refunds: unresolvedRefunds,
    failed_refund_status: failedRefunds.length ? failedRefunds[failedRefunds.length - 1].status : null,
    fee_minor: row.fee_verified === true && feeMinor !== null && feeMinor >= 0 ? feeMinor : null,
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
    const hasVerifiedSourceConsent = submission.booking_source_consent
      && submission.booking_source_consent_verified;
    const hasVerifiedAdvertisingConsent = submission.advertising_consent
      && submission.advertising_consent_verified;
    const hasSourceData = [
      submission.utm_source, submission.utm_medium, submission.utm_campaign, submission.utm_content,
      submission.utm_term, submission.utm_id, submission.campaign,
      submission.first_source, submission.latest_source, submission.booking_session_source,
    ].some(Boolean);
    const hasClickId = [submission.gclid, submission.gbraid, submission.wbraid].some(Boolean);
    if (submission.booking_source_consent && !submission.booking_source_consent_verified) {
      exceptions.push({ code: 'source_consent_unverified', submission_id: submission.submission_id });
    } else if (!submission.booking_source_consent && hasSourceData) {
      exceptions.push({ code: 'source_without_booking_source_consent', submission_id: submission.submission_id });
    }
    if (hasClickId && !submission.advertising_consent) {
      exceptions.push({ code: 'click_id_without_advertising_consent', submission_id: submission.submission_id });
    } else if (hasClickId && !submission.advertising_consent_verified) {
      exceptions.push({ code: 'click_id_without_verified_advertising_consent', submission_id: submission.submission_id });
    }
    const payment = intents.get(submission.payment_intent_id);
    if (!payment) {
      exceptions.push({ code: 'unmatched_submission', submission_id: submission.submission_id, payment_intent_id: submission.payment_intent_id });
      continue;
    }
    if (payment.unresolved_refunds) {
      exceptions.push({ code: 'refund_status_unresolved', submission_id: submission.submission_id, payment_intent_id: payment.payment_intent_id });
      continue;
    }
    if (payment.failed_refund_status) {
      exceptions.push({ code: `refund_${payment.failed_refund_status}`, submission_id: submission.submission_id, payment_intent_id: payment.payment_intent_id });
    }
    if (payment.refunded_amount_minor > payment.amount_received_minor) {
      exceptions.push({ code: 'refund_amount_mismatch', submission_id: submission.submission_id, payment_intent_id: payment.payment_intent_id });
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
      : payment.failed_refund_status ? `refund_${payment.failed_refund_status}` : 'not_refunded';
    const netBeforeFees = payment.amount_received_minor - payment.refunded_amount_minor;
    const source = hasVerifiedAdvertisingConsent && hasClickId
      ? 'google_ads'
      : hasVerifiedSourceConsent
        ? (submission.utm_source === 'google' && submission.utm_medium && ['cpc', 'ppc', 'paid'].includes(submission.utm_medium)
          ? 'google_ads'
          : submission.utm_source === 'google' && submission.utm_medium === 'organic'
            ? 'google_organic'
            : sourceName(submission.booking_session_source) || sourceName(submission.latest_source)
              || sourceName(submission.first_source) || 'unknown')
        : 'unknown';
    const confidence = hasVerifiedAdvertisingConsent && hasClickId
      ? 'high' : source === 'unknown' ? 'unknown' : 'low';
    const sourceMedium = hasVerifiedSourceConsent
      ? (submission.utm_source || sourceName(submission.latest_source) || sourceName(submission.booking_session_source) || sourceName(submission.first_source) || 'unknown')
      : 'unknown';
    const medium = hasVerifiedSourceConsent
      ? (submission.utm_medium || sourceMediumValue(submission.latest_source) || sourceMediumValue(submission.booking_session_source) || 'unknown')
      : 'unknown';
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
      booking_source_consent_verified: hasVerifiedSourceConsent,
      advertising_consent_verified: hasVerifiedAdvertisingConsent,
      marketing_source: source,
      source: sourceMedium,
      medium,
      first_source: hasVerifiedSourceConsent ? submission.first_source : null,
      latest_source: hasVerifiedSourceConsent ? submission.latest_source : null,
      booking_session_source: hasVerifiedSourceConsent ? submission.booking_session_source : null,
      utm_source: hasVerifiedSourceConsent ? submission.utm_source : null,
      utm_medium: hasVerifiedSourceConsent ? submission.utm_medium : null,
      utm_content: hasVerifiedSourceConsent ? submission.utm_content : null,
      utm_term: hasVerifiedSourceConsent ? submission.utm_term : null,
      utm_id: hasVerifiedSourceConsent ? submission.utm_id : null,
      campaign: hasVerifiedSourceConsent ? submission.campaign : null,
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
  const sourceMediums = new Map();
  const campaigns = new Map();
  const services = new Map();
  const weeks = new Map();
  const bookingDates = new Map();
  for (const transaction of transactions) {
    if (transaction.payment_status !== 'succeeded' || transaction.refund_status === 'fully_refunded' || transaction.disputed) continue;
    const platform = transaction.marketing_source || 'unknown';
    const campaign = transaction.campaign || 'unknown';
    const service = transaction.service || 'unknown';
    const date = bookingDate(transaction.booking_date);
    const week = weekStart(date);
    const sourceMedium = `${transaction.source || 'unknown'} / ${transaction.medium || 'unknown'}`;
    for (const [map, key] of [[platforms, platform], [sourceMediums, sourceMedium], [campaigns, campaign],
      [services, service], [weeks, week], [bookingDates, date]]) {
      const current = map.get(key) || {
        count: 0, gross_minor: 0, refunds_minor: 0, net_before_fees_minor: 0,
        fees_minor_known: 0, fees_known_count: 0, fees_unknown_count: 0,
      };
      current.count++;
      current.gross_minor += transaction.original_payment_amount_minor;
      current.refunds_minor += transaction.refunded_amount_minor;
      current.net_before_fees_minor += transaction.net_retained_before_fees_minor;
      if (transaction.fee_minor === null) current.fees_unknown_count++;
      else {
        current.fees_minor_known += transaction.fee_minor;
        current.fees_known_count++;
      }
      map.set(key, current);
    }
  }

  const normalizedAdSpend = asArray(adSpend).map((row) => {
    const period = text(row.period);
    const platform = text(row.platform);
    const campaign = text(row.campaign);
    const spend = safeInteger(row.spend_minor);
    const spendVerified = row.verified === true && spend !== null && spend >= 0;
    const spendMinor = spendVerified ? spend : null;
    const paidBookingCount = /^\d{4}-\d{2}$/.test(period || '') && platform && campaign
      ? transactions.filter((transaction) =>
        transaction.marketing_source === platform && transaction.campaign === campaign
        && bookingDate(transaction.booking_date) !== 'unknown'
        && bookingDate(transaction.booking_date).slice(0, 7) === period
        && transaction.refund_status !== 'fully_refunded' && !transaction.disputed).length
      : null;
    return {
      period,
      platform,
      campaign,
      spend_verified: spendVerified,
      spend_minor: spendMinor,
      paid_booking_count: paidBookingCount,
      cost_per_paid_booking_minor: spendMinor !== null && paidBookingCount > 0
        ? spendMinor / paidBookingCount : null,
    };
  });

  const summarize = (map) => Object.fromEntries([...map].map(([key, row]) => [key, {
    ...row,
    net_after_fees_minor: row.fees_unknown_count === 0
      ? row.net_before_fees_minor - row.fees_minor_known : null,
  }]));

  return {
    platform_summary: summarize(platforms),
    source_medium_summary: summarize(sourceMediums),
    campaign_summary: summarize(campaigns),
    service_summary: summarize(services),
    weekly_summary: summarize(weeks),
    booking_date_summary: summarize(bookingDates),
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
