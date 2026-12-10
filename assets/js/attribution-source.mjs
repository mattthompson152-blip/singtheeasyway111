export const SOURCE_PARAMS = Object.freeze([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'utm_id',
  'gclid',
  'gbraid',
  'wbraid',
]);

const MAX_VALUE_LENGTH = 500;
const CONSENT_VERSION = 1;
const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const UK_PHONE_PATTERN = /(?:\+44|^0)[\d(). -]{8,}/;

function validConsentRecord(consent) {
  if (!consent || consent.consentVersion !== CONSENT_VERSION
    || typeof consent.timestamp !== 'string') return false;
  const timestamp = new Date(consent.timestamp);
  return Number.isFinite(timestamp.getTime()) && timestamp.toISOString() === consent.timestamp;
}

function containsLikelyPersonalData(value) {
  const digits = value.replace(/\D/g, '');
  return EMAIL_PATTERN.test(value)
    || (digits.length >= 10 && digits.length <= 15 && UK_PHONE_PATTERN.test(value));
}

export function captureSourceParams(search) {
  const params = new URLSearchParams(search || '');
  const captured = {};
  const suppliedUtmValues = SOURCE_PARAMS
    .filter((name) => name.startsWith('utm_'))
    .flatMap((name) => params.getAll(name));
  if (suppliedUtmValues.some(containsLikelyPersonalData)) return captured;

  for (const name of SOURCE_PARAMS) {
    const values = params.getAll(name);
    const value = values[0];
    const validClickId = !['gclid', 'gbraid', 'wbraid'].includes(name)
      || (typeof value === 'string' && /^[A-Za-z0-9_-]{10,200}$/.test(value));
    if (values.length === 1 && values[0] !== '' && values[0].length <= MAX_VALUE_LENGTH
      && !/[\u0000-\u001f\u007f]/.test(values[0]) && validClickId) {
      captured[name] = values[0];
    }
  }
  return captured;
}

export function classifySource(captured, referrer = '') {
  if ([captured.gclid, captured.gbraid, captured.wbraid]
    .some((value) => typeof value === 'string' && /^[A-Za-z0-9_-]{10,200}$/.test(value))) {
    return { platform: 'google_ads', medium: captured.utm_medium || 'cpc', confidence: 'high' };
  }
  const source = String(captured.utm_source || '').trim().toLowerCase();
  const medium = String(captured.utm_medium || '').trim().toLowerCase();
  if (!source && !medium) {
    if (Object.keys(captured).length) return { platform: 'unknown', medium: 'unknown', confidence: 'low' };
    if (!referrer) return { platform: 'direct', medium: 'none', confidence: 'medium' };
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, '').toLowerCase();
      if (/(^|\.)google\./.test(host)) return { platform: 'google_organic', medium: 'organic', confidence: 'medium' };
      if (/(^|\.)tiktok\./.test(host)) return { platform: 'tiktok', medium: 'referral', confidence: 'medium' };
      if (/(^|\.)instagram\./.test(host) || /(^|\.)facebook\./.test(host) || /(^|\.)youtube\./.test(host)) {
        return { platform: host.includes('instagram') ? 'instagram' : host.includes('facebook') ? 'facebook' : 'youtube', medium: 'referral', confidence: 'medium' };
      }
      return { platform: 'referral', medium: 'referral', confidence: 'medium', referrer_host: host };
    } catch {
      return { platform: 'unknown', medium: 'unknown', confidence: 'low' };
    }
  }
  if (source === 'google' && ['cpc', 'ppc', 'paid'].includes(medium)) {
    return { platform: 'google_ads', medium, confidence: 'high' };
  }
  if (source === 'google' && medium === 'organic') return { platform: 'google_organic', medium, confidence: 'medium' };
  if (source === 'tiktok') return { platform: 'tiktok', medium: medium || 'referral', confidence: 'medium' };
  if (source === 'instagram') return { platform: 'instagram', medium: medium || 'referral', confidence: 'medium' };
  if (source === 'facebook') return { platform: 'facebook', medium: medium || 'referral', confidence: 'medium' };
  if (source === 'youtube') return { platform: 'youtube', medium: medium || 'referral', confidence: 'medium' };
  if (['email', 'newsletter'].includes(source) || medium === 'email') {
    return { platform: 'email', medium: medium || 'email', confidence: 'medium' };
  }
  if (source === 'google') return { platform: 'unknown', medium: medium || 'unknown', confidence: 'low' };
  return { platform: source, medium: medium || 'unknown', confidence: 'low' };
}

export function mergeBookingSource(existing, captured, referrer, hasSourceParams = Object.keys(captured).length > 0) {
  const classification = hasSourceParams && !Object.keys(captured).length
    ? { platform: 'unknown', medium: 'unknown', confidence: 'low' }
    : classifySource(captured, referrer);
  const latest = hasSourceParams ? { ...captured } : { ...existing?.latest };
  const first = existing?.first && Object.keys(existing.first).length
    ? existing.first
    : { ...captured };
  if (hasSourceParams) {
    return {
      first,
      latest,
      platform: classification.platform,
      medium: classification.medium,
      confidence: classification.confidence,
    };
  }
  return {
    first,
    latest,
    platform: existing?.platform || classification.platform,
    medium: existing?.medium || classification.medium,
    confidence: existing?.confidence || classification.confidence,
  };
}

export function decorateBookingUrl(href, attribution, allowedBase = 'https://pci.jotform.com/form/262622799830063') {
  const url = new URL(href, 'https://singtheeasyway.com');
  if (url.origin !== 'https://pci.jotform.com' || url.pathname !== '/form/262622799830063') return url.toString();
  for (const name of SOURCE_PARAMS) url.searchParams.delete(name);
  for (const name of SOURCE_PARAMS) {
    if (attribution?.captured?.[name]) url.searchParams.set(name, attribution.captured[name]);
  }
  return url.toString();
}

export function initAttributionCapture(browser = {}) {
  const doc = browser.document;
  const win = browser.window;
  const storage = browser.sessionStorage;
  if (!doc || !win || !storage) return { state: 'unknown', first: {}, latest: {}, captured: {} };

  let consent = { bookingSourceAnalysis: false, advertising: false };
  try {
    const match = String(doc.cookie || '').match(/(?:^|;\s*)SingTheEasyWay_Consent=([^;]*)/);
    if (match) consent = JSON.parse(decodeURIComponent(match[1]));
  } catch {
    consent = { bookingSourceAnalysis: false, advertising: false };
  }
  const currentConsent = validConsentRecord(consent);
  if (!currentConsent || consent.bookingSourceAnalysis !== true
    || consent.bookingSourceChoiceMade !== true) {
    try {
      storage.removeItem('singtheeasyway_attribution');
    } catch {
      console.warn('Booking-source attribution could not be cleared.');
    }
    return { state: 'consent_denied', first: {}, latest: {}, captured: {} };
  }

  const supplied = captureSourceParams(win.location?.search || '');
  const query = new URLSearchParams(win.location?.search || '');
  const advertisingAllowed = currentConsent && consent.advertising === true
    && consent.advertisingChoiceMade === true && win.singTheEasyWayMarketingDenied !== true;
  const hasSourceParams = SOURCE_PARAMS.some((name) =>
    query.has(name) && (name.startsWith('utm_') || advertisingAllowed));
  if (!advertisingAllowed) {
    delete supplied.gclid;
    delete supplied.gbraid;
    delete supplied.wbraid;
  }
  let existing = {};
  try {
    existing = JSON.parse(storage.getItem('singtheeasyway_attribution') || '{}');
    if (!existing || typeof existing !== 'object' || Array.isArray(existing)) existing = {};
  } catch {
    console.warn('Saved attribution could not be read.');
    existing = {};
  }
  if (!advertisingAllowed) {
    let removedClickId = false;
    for (const source of [existing.first, existing.latest]) {
      if (source && typeof source === 'object') {
        removedClickId ||= Boolean(source.gclid || source.gbraid || source.wbraid);
        delete source.gclid;
        delete source.gbraid;
        delete source.wbraid;
      }
    }
    if (removedClickId) {
      const classification = Object.keys(existing.latest || {}).length
        ? classifySource(existing.latest)
        : { platform: 'unknown', medium: 'unknown', confidence: 'low' };
      Object.assign(existing, classification);
    }
  }
  const merged = mergeBookingSource(existing, supplied, doc.referrer || '', hasSourceParams);
  const state = {
    state: 'captured',
    first: merged.first,
    latest: merged.latest,
    captured: supplied,
    platform: merged.platform,
    medium: merged.medium,
    confidence: merged.confidence,
  };
  try {
    storage.setItem('singtheeasyway_attribution', JSON.stringify({
      first: state.first,
      latest: state.latest,
      platform: state.platform,
      medium: state.medium,
      confidence: state.confidence,
    }));
  } catch {
    console.warn('Attribution could not be saved for later pages.');
    state.state = 'storage_unavailable';
  }
  return state;
}
