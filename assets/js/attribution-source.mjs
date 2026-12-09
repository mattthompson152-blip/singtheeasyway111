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

export function captureSourceParams(search) {
  const params = new URLSearchParams(search || '');
  const captured = {};
  for (const name of SOURCE_PARAMS) {
    const values = params.getAll(name).filter((value) => value !== '' && value.length <= MAX_VALUE_LENGTH);
    if (values.length === 1) {
      captured[name] = values[0];
    }
  }
  return captured;
}

export function classifySource(captured, referrer = '') {
  if (captured.gclid || captured.gbraid || captured.wbraid) {
    return { platform: 'google_ads', medium: captured.utm_medium || 'cpc', confidence: 'high' };
  }
  const source = String(captured.utm_source || '').trim().toLowerCase();
  const medium = String(captured.utm_medium || '').trim().toLowerCase();
  if (!source && !medium) {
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
  if (source === 'google') return { platform: 'google_organic', medium: medium || 'organic', confidence: 'medium' };
  if (source === 'tiktok') return { platform: 'tiktok', medium: medium || 'referral', confidence: 'medium' };
  if (source === 'instagram') return { platform: 'instagram', medium: medium || 'referral', confidence: 'medium' };
  if (source === 'facebook') return { platform: 'facebook', medium: medium || 'referral', confidence: 'medium' };
  if (source === 'youtube') return { platform: 'youtube', medium: medium || 'referral', confidence: 'medium' };
  if (['email', 'newsletter'].includes(source) || medium === 'email') {
    return { platform: 'email', medium: medium || 'email', confidence: 'medium' };
  }
  return { platform: source, medium: medium || 'unknown', confidence: 'low' };
}

export function mergeBookingSource(existing, captured, referrer) {
  const classification = classifySource(captured, referrer);
  const latest = { ...existing?.latest, ...captured };
  const first = existing?.first && Object.keys(existing.first).length
    ? existing.first
    : { ...captured };
  if (captured.gclid || captured.gbraid || captured.wbraid || captured.utm_source || captured.utm_campaign) {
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
  if (attribution?.booking_session_source) {
    url.searchParams.set('booking_session_source', attribution.booking_session_source);
  }
  return url.toString();
}

export function initAttributionCapture(browser = {}) {
  const doc = browser.document;
  const win = browser.window;
  const storage = browser.sessionStorage;
  if (!doc || !win || !storage) return { state: 'unknown', first: {}, latest: {}, captured: {} };

  let consent = { analytics: false, marketing: false };
  try {
    const match = String(doc.cookie || '').match(/(?:^|;\s*)SingTheEasyWay_Consent=([^;]*)/);
    if (match) consent = JSON.parse(decodeURIComponent(match[1]));
  } catch {
    consent = { analytics: false, marketing: false };
  }
  if (consent.analytics !== true) return { state: 'consent_denied', first: {}, latest: {}, captured: {} };

  const supplied = captureSourceParams(win.location?.search || '');
  if (consent.marketing !== true) {
    delete supplied.gclid;
    delete supplied.gbraid;
    delete supplied.wbraid;
  }
  let existing = {};
  try {
    existing = JSON.parse(storage.getItem('singtheeasyway_attribution') || '{}');
  } catch {
    existing = {};
  }
  const merged = mergeBookingSource(existing, supplied, doc.referrer || '');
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
    state.state = 'storage_unavailable';
  }
  return state;
}
