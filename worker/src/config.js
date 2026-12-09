// Central configuration for the booking conversion Worker.
// Nothing here is secret. Secrets come from `wrangler secret put`.

export const DEFAULT_FORM_ID = '262622799830063';
export const DEFAULT_MEASUREMENT_ID = 'G-72QBZSZZBP';
export const DEFAULT_API_BASE = 'https://api.jotform.com';
export const CURRENCY = 'GBP';

// Unique names of the hidden Jotform fields (created by the owner in Jotform).
export const HIDDEN_FIELDS = {
  analyticsConsent: 'analytics_consent',
  adsConsent: 'ads_consent',
  clientId: 'ga_client_id',
  sessionId: 'ga_session_id',
  sessionNumber: 'ga_session_number',
};

// The unique name of the existing Booking Options field is NOT defaulted. The
// owner must read it from Jotform and set PRODUCT_FIELD_NAME (secret or var);
// until then the Worker refuses to process anything (not_configured).

// Exact mapping of Booking Options. `labels` are matched case-insensitively
// against the verified submission (never against client data). Override with
// PRODUCT_MAP_JSON using the same shape.
export const DEFAULT_PRODUCT_MAP = {
  consultation: { labels: ['Consultation'], booking_type: 'consultation', value: 25 },
  single_lesson: { labels: ['Private Vocal Coaching'], booking_type: 'single_lesson', value: 150 },
  development_programme: { labels: ['Development Programme'], booking_type: 'development_programme', value: 1400 },
};

function validProductMap(map) {
  if (!map || typeof map !== 'object' || Array.isArray(map)) return false;
  const keys = Object.keys(map);
  if (keys.length === 0) return false;
  const allowed = {
    consultation: { label: 'consultation', value: 25 },
    single_lesson: { label: 'private vocal coaching', value: 150 },
    development_programme: { label: 'development programme', value: 1400 },
  };
  const seen = new Set();
  return keys.every((k) => {
    const p = map[k];
    if (!p || typeof p.booking_type !== 'string' || !Object.hasOwn(allowed, p.booking_type) || seen.has(p.booking_type)) return false;
    seen.add(p.booking_type);
    const expected = allowed[p.booking_type];
    return p.value === expected.value && Array.isArray(p.labels) && p.labels.length > 0 &&
      p.labels.every((l) => typeof l === 'string' && l.trim().toLowerCase() === expected.label);
  });
}

function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 0 && value[end - 1] === '/') end--;
  return value.slice(0, end);
}

export function loadConfig(env) {
  let productMap = DEFAULT_PRODUCT_MAP;
  if (env.PRODUCT_MAP_JSON) {
    try {
      const parsed = JSON.parse(env.PRODUCT_MAP_JSON);
      productMap = validProductMap(parsed) ? parsed : null;
    } catch (e) {
      productMap = null;
    }
  }
  return {
    webhookSecret: env.WEBHOOK_SECRET || '',
    jotformApiKey: env.JOTFORM_API_KEY || '',
    jotformApiBase: trimTrailingSlashes(env.JOTFORM_API_BASE || DEFAULT_API_BASE),
    measurementId: env.GA4_MEASUREMENT_ID || DEFAULT_MEASUREMENT_ID,
    apiSecret: env.GA4_API_SECRET || '',
    formId: env.JOTFORM_FORM_ID || DEFAULT_FORM_ID,
    productFieldName: (env.PRODUCT_FIELD_NAME || '').trim(),
    productMap,
  };
}
