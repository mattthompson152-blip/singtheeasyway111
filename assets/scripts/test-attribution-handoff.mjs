import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import * as attribution from '../js/attribution-source.mjs';

const require = createRequire(new URL('../../worker/package.json', import.meta.url));
const { JSDOM } = require('jsdom');
const mainSource = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
const main = mainSource
  .replace("import('/assets/js/attribution-source.mjs')", 'Promise.resolve(window.testAttributionModule)');
const consentScript = readFileSync(new URL('../js/cookie-consent.js', import.meta.url), 'utf8');
const privacyPolicy = readFileSync(new URL('../../privacy-policy.html', import.meta.url), 'utf8');
const lessonsPage = readFileSync(new URL('../../lessons.html', import.meta.url), 'utf8');
const booking = 'https://pci.jotform.com/form/262622799830063';
const params = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
const ids = ['gclid', 'gbraid', 'wbraid'];

async function page({ search = '', consent = { consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z',
  analytics: true, bookingSourceAnalysis: true, bookingSourceChoiceMade: true,
  advertising: false, advertisingChoiceMade: true }, stored, href = booking,
  enabled = true, gets = [], rawConsent, cookies = [], analyticsLoaded = true } = {}) {
  const dom = new JSDOM(`<head></head><body>
    <button id="mobileMenuToggle" aria-expanded="false">Menu</button>
    <nav id="mainNav"><a id="booking" href="${href}">Book</a></nav>
    <a id="general" href="https://form.jotform.com/263014255269052">General</a>
    <a id="professional" href="https://form.jotform.com/263013855697062">Professional</a></body>`, {
    url: 'https://singtheeasyway.com/book-online.html' + search,
    runScripts: 'outside-only',
  });
  const w = dom.window;
  const events = [];
  const tagCalls = [];
  const consentUpdates = [];
  const warnings = [];
  w.console.warn = (...args) => warnings.push(args);
  w.gtag = (...args) => {
    tagCalls.push(args);
    if (args[0] === 'event') events.push(args);
    if (args[0] === 'get') gets.push(args);
    if (args[0] === 'consent' && args[1] === 'update') consentUpdates.push(args[2]);
  };
  w.gaScriptLoaded = analyticsLoaded;
  w.testAttributionModule = attribution;
  if (rawConsent) w.document.cookie = rawConsent;
  else if (consent) w.document.cookie = 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify(consent)) + ';path=/';
  cookies.forEach((cookie) => { w.document.cookie = cookie + ';path=/'; });
  if (stored) w.sessionStorage.setItem('singtheeasyway_attribution', stored);
  w.eval(enabled ? main.replace('var BOOKING_ATTRIBUTION_ENABLED = false;', 'var BOOKING_ATTRIBUTION_ENABLED = true;') : main);
  w.eval(consentScript);
  await new Promise((resolve) => w.document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  await Promise.resolve();
  return { w, link: w.document.getElementById('booking'), events, tagCalls, warnings, consentUpdates };
}

test('new campaign handoff is disabled until the consent basis is approved', async () => {
  const p = await page({
    enabled: false,
    search: '?utm_source=google&utm_campaign=search&gclid=synthetic123456',
    href: booking + '?utm_source=forged&booking_source_consent=granted',
  });
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  const result = interact(p);
  for (const name of [...params, ...ids]) assert.equal(result.searchParams.has(name), false);
  assert.equal(result.searchParams.has('booking_source_consent'), false);
  assert.equal(result.origin + result.pathname, booking);
  assert.match(p.w.document.getElementById('cookie-settings-modal').textContent,
    /currently disabled.*does not collect or pass UTM values/i);
  p.w.close();
});

test('legacy analytics consent does not grant booking-source tracking', async () => {
  const p = await page({ search: '?utm_source=google&utm_medium=cpc',
    consent: { analytics: true, marketing: false } });
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  assert.equal(interact(p).searchParams.has('utm_source'), false);
  p.w.openCookieSettings();
  assert.equal(p.w.document.getElementById('analytics-toggle').checked, true);
  assert.equal(p.w.document.getElementById('booking-source-toggle').checked, false);
  p.w.acceptAllCookies();
  const saved = JSON.parse(decodeURIComponent(p.w.document.cookie.split('; ')
    .find((cookie) => cookie.startsWith('SingTheEasyWay_Consent=')).split('=')[1]));
  assert.equal(saved.analytics, true);
  assert.equal(saved.bookingSourceAnalysis, false);
  assert.equal(saved.bookingSourceChoiceMade, false);
  assert.equal(interact(p).searchParams.has('utm_source'), false);
  assert.equal(interact(p).searchParams.has('booking_source_consent'), false);
  p.w.close();
});

test('a source flag without a recorded affirmative-choice marker fails closed', async () => {
  const p = await page({
    search: '?utm_source=google&utm_medium=cpc',
    consent: { analytics: false, bookingSourceAnalysis: true, advertising: false },
  });
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  assert.equal(interact(p).searchParams.has('utm_source'), false);
  assert.equal(interact(p).searchParams.has('booking_source_consent'), false);
  p.w.openCookieSettings();
  assert.equal(p.w.document.getElementById('booking-source-toggle').checked, false);
  p.w.close();

  const incomplete = await page({
    search: '?utm_source=google&utm_medium=cpc',
    consent: { bookingSourceChoiceMade: true, advertising: false },
  });
  assert.equal(interact(incomplete).searchParams.has('utm_source'), false);
  assert.equal(interact(incomplete).searchParams.has('booking_source_consent'), false);
  incomplete.w.close();
});

test('source and advertising permissions require a current versioned, timestamped choice', async () => {
  const stale = await page({
    search: '?utm_source=google&utm_medium=cpc&gclid=CLICKIDENTIFIER123',
    consent: {
      analytics: true,
      bookingSourceAnalysis: true,
      bookingSourceChoiceMade: true,
      advertising: true,
      advertisingChoiceMade: true,
    },
  });
  const staleUrl = interact(stale);
  assert.equal(staleUrl.searchParams.has('utm_source'), false);
  assert.equal(staleUrl.searchParams.has('gclid'), false);
  assert.equal(staleUrl.searchParams.has('booking_source_consent'), false);
  assert.equal(stale.w['ga-disable-G-72QBZSZZBP'], false);
  stale.w.close();

  const invalid = await page({
    search: '?utm_source=google&utm_medium=cpc',
    consent: {
      consentVersion: 1,
      timestamp: 'not-a-timestamp',
      analytics: true,
      bookingSourceAnalysis: true,
      bookingSourceChoiceMade: true,
      advertising: true,
      advertisingChoiceMade: true,
    },
  });
  assert.equal(interact(invalid).searchParams.has('utm_source'), false);
  assert.equal(invalid.w['ga-disable-G-72QBZSZZBP'], true);
  assert.equal(invalid.w.document.getElementById('cookie-banner').classList.contains('hidden'), false);
  invalid.w.close();
});

test('corrupt legacy timestamp cannot enable analytics identifiers in a booking URL', async () => {
  const p = await page({
    rawConsent: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({
      analytics: true,
      timestamp: 'not-a-timestamp',
    })) + ';path=/',
    cookies: ['_ga=GA1.1.12345.67890', '_ga_72QBZSZZBP=GS1.1.123456789.1.1.1234567890.0.0.0'],
  });
  const url = interact(p);
  assert.equal(p.w['ga-disable-G-72QBZSZZBP'], true);
  assert.equal(url.searchParams.has('analytics_consent'), false);
  assert.equal(url.searchParams.has('ga_client_id'), false);
  assert.equal(url.searchParams.has('ga_session_id'), false);
  p.w.close();
});

test('malformed saved consent fails closed and leaves the booking route available', async () => {
  const p = await page({ rawConsent: 'SingTheEasyWay_Consent=%E0%A4%A;path=/' });
  assert.equal(p.w.document.getElementById('booking-source-toggle').checked, false);
  assert.equal(p.w.document.getElementById('advertising-toggle').checked, false);
  assert.equal(interact(p).searchParams.has('utm_source'), false);
  assert.equal(p.w.document.getElementById('cookie-banner').classList.contains('hidden'), false);
  assert.ok(p.warnings.length > 0);
  p.w.close();
});

test('a tampered booking URL cannot grant consent or create a consent receipt', async () => {
  const p = await page({
    consent: null,
    href: booking + '?utm_source=forged&booking_source_consent=granted&consent_version=99&consent_timestamp=2026-12-10T07%3A00%3A00.000Z&consent_receipt_id=forged-id',
  });
  const result = interact(p);
  for (const name of [...params, ...ids, 'booking_source_consent', 'consent_version',
    'consent_timestamp', 'consent_receipt_id', 'submission_id', 'customer_id']) {
    assert.equal(result.searchParams.has(name), false, name);
  }
  assert.equal(p.w.document.getElementById('booking-source-toggle').checked, false);
  p.w.close();
});

test('fresh affirmative booking-source choice captures, hands off, and withdraws independently', async () => {
  const p = await page({ search: '?utm_source=tiktok&utm_medium=social&utm_campaign=voice',
    consent: { analytics: false, marketing: false } });
  assert.doesNotMatch(p.w.document.getElementById('cookie-settings-modal').textContent,
    /currently disabled.*does not collect or pass UTM values/i);
  assert.equal(interact(p).searchParams.has('utm_source'), false);
  p.w.openCookieSettings();
  const sourceChoice = p.w.document.getElementById('booking-source-toggle');
  sourceChoice.checked = true;
  p.w.saveCookiePreferences();
  const savedCookie = p.w.document.cookie.split('; ')
    .find((cookie) => cookie.startsWith('SingTheEasyWay_Consent='));
  const savedConsent = JSON.parse(decodeURIComponent(savedCookie.split('=')[1]));
  assert.equal(savedConsent.consentVersion, 1);
  assert.equal(new Date(savedConsent.timestamp).toISOString(), savedConsent.timestamp);
  assert.equal(Object.hasOwn(savedConsent, 'consentReceiptId'), false);
  assert.equal(interact(p).searchParams.get('utm_source'), 'tiktok');
  assert.equal(interact(p).searchParams.get('utm_campaign'), 'voice');
  assert.equal(interact(p).searchParams.get('booking_source_consent'), 'granted');
  assert.equal(interact(p).searchParams.has('analytics_consent'), false);
  for (const name of ['consent_version', 'consent_timestamp', 'consent_receipt_id', 'submission_id', 'customer_id']) {
    assert.equal(interact(p).searchParams.has(name), false, name);
  }
  assert.ok(p.w.sessionStorage.getItem('singtheeasyway_attribution'));

  p.w.openCookieSettings();
  sourceChoice.checked = false;
  p.w.saveCookiePreferences();
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  const withdrawn = interact(p);
  assert.equal(withdrawn.searchParams.has('utm_source'), false);
  assert.equal(withdrawn.searchParams.has('utm_campaign'), false);
  assert.equal(withdrawn.searchParams.get('booking_source_consent'), 'denied');
  assert.equal(withdrawn.origin + withdrawn.pathname, booking);
  p.w.close();
});

test('reject optional clears analytics and attribution but preserves the booking route', async () => {
  const p = await page({ search: '?utm_source=google&utm_medium=cpc' });
  assert.equal(interact(p).searchParams.get('utm_source'), 'google');
  p.w.openCookieSettings();
  p.w.rejectAllCookies();
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  for (const name of [...params, ...ids, 'analytics_consent', 'ga_client_id']) {
    assert.equal(new URL(p.link.href).searchParams.has(name), false, name);
  }
  assert.equal(new URL(p.link.href).searchParams.get('booking_source_consent'), 'denied');
  assert.equal(p.link.href.split('?')[0], booking);
  p.w.close();

  const noSavedChoice = await page({ consent: null });
  noSavedChoice.link.href = booking + '?utm_source=old&gclid=CLICKIDENTIFIER123&ads_consent=1&booking_source_consent=granted';
  const untrusted = interact(noSavedChoice);
  for (const name of [...params, ...ids]) assert.equal(untrusted.searchParams.has(name), false, name);
  assert.equal(untrusted.searchParams.has('booking_source_consent'), false);
  noSavedChoice.link.href = booking + '?utm_source=old&gclid=CLICKIDENTIFIER123&ads_consent=1&booking_source_consent=granted';
  noSavedChoice.w.rejectAllCookies();
  for (const name of [...params, ...ids, 'ads_consent']) {
    assert.equal(new URL(noSavedChoice.link.href).searchParams.has(name), false, name);
  }
  assert.equal(new URL(noSavedChoice.link.href).searchParams.get('booking_source_consent'), 'denied');
  noSavedChoice.w.close();
});

test('consent settings expose separate accessible analytics, attribution, and ad states', async () => {
  const p = await page({ consent: null });
  const modal = p.w.document.getElementById('cookie-settings-modal');
  assert.equal(modal.getAttribute('role'), 'dialog');
  assert.equal(modal.getAttribute('aria-modal'), 'true');
  assert.ok(modal.querySelector('#analytics-toggle[aria-label]'));
  assert.ok(modal.querySelector('#booking-source-toggle[aria-label]'));
  assert.ok(modal.querySelector('#advertising-toggle[aria-label]'));
  assert.equal(modal.querySelector('#advertising-toggle').checked, false);
  assert.match(modal.textContent, /Advertising identifiers/);
  assert.match(modal.textContent, /first-party consent preference cookie/i);
  assert.doesNotMatch(modal.textContent, /JotForm enquiry forms/i);
  assert.ok(p.w.document.querySelector('#cookie-banner button.cookie-btn-reject'));
  const opener = p.w.document.querySelector('#cookie-banner .cookie-btn-settings');
  opener.focus();
  p.w.openCookieSettings();
  assert.equal(p.w.document.activeElement.id, 'analytics-toggle');
  const first = p.w.document.activeElement;
  const last = p.w.document.querySelector('.cookie-settings-footer .cookie-btn-accept');
  last.focus();
  last.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
  assert.equal(p.w.document.activeElement, first);
  first.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
  assert.equal(p.w.document.activeElement, last);
  p.w.document.activeElement.dispatchEvent(new p.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(modal.classList.contains('active'), false);
  assert.equal(p.w.document.activeElement, opener);
  p.w.close();
});

test('analytics consent does not grant booking-source consent or Jotform UTM handoff', async () => {
  const p = await page({
    enabled: true,
    consent: null,
    search: '?utm_source=google&utm_medium=cpc&utm_campaign=synthetic&gclid=SYNTHETICCLICK123&gbraid=SYNTHETICGBRAID&wbraid=SYNTHETICWBRAID',
    analyticsLoaded: false,
  });
  p.w.openCookieSettings();
  p.w.document.getElementById('analytics-toggle').checked = true;
  p.w.document.getElementById('booking-source-toggle').checked = false;
  p.w.document.getElementById('advertising-toggle').checked = false;
  p.w.saveCookiePreferences();

  const saved = JSON.parse(decodeURIComponent(p.w.document.cookie.split('; ')
    .find((cookie) => cookie.startsWith('SingTheEasyWay_Consent=')).split('=')[1]));
  assert.equal(saved.analytics, true);
  assert.equal(saved.bookingSourceAnalysis, false);
  assert.equal(saved.bookingSourceChoiceMade, true);
  assert.equal(saved.advertising, false);
  const gaConfig = p.tagCalls.find(([type]) => type === 'config');
  assert.ok(gaConfig);
  assert.match(gaConfig[2].page_location, /utm_source=google/);
  for (const identifier of ['gclid', 'gbraid', 'wbraid']) {
    assert.equal(new URL(gaConfig[2].page_location).searchParams.has(identifier), false, identifier);
  }
  const bookingUrl = interact(p);
  assert.equal(bookingUrl.searchParams.has('utm_source'), false);
  assert.equal(bookingUrl.searchParams.get('booking_source_consent'), 'denied');
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  p.link.dispatchEvent(new p.w.Event('click', { bubbles: true }));
  assert.ok(p.events.some(([type, name]) => type === 'event' && name === 'paid_service_booking_click'));
  p.w.close();
});

test('selected campaign landing page leads with the paid Consultation without medical claims', () => {
  const hero = lessonsPage.match(/<section class="hero">([\s\S]*?)<\/section>/)?.[1];
  assert.ok(hero);
  assert.ok(hero.includes('href="https://pci.jotform.com/form/262622799830063"'));
  assert.ok(hero.includes('data-booking-option="consultation"'));
  assert.ok(hero.includes('aria-label="Book the paid £25, 30-minute Consultation"'));
  assert.ok(hero.includes('The paid Consultation is £25 for 30 minutes on Microsoft Teams'));
  assert.ok(hero.includes('individual vocal assessment and a recommendation on next steps'));
  assert.ok(hero.includes('Coaching is available from age 16; a parent or guardian books for 16- and 17-year-olds.'));
  assert.doesNotMatch(hero, /form\/263014255269052|form\/263013855697062/);
  assert.doesNotMatch(lessonsPage, /diagnos/i);
  assert.match(lessonsPage, /<title>Vocal Coaching \| Matt Thompson<\/title>/);
  assert.match(lessonsPage, /<meta name="robots" content="index, follow">/);
  assert.match(lessonsPage, /<link rel="canonical" href="https:\/\/singtheeasyway\.com\/lessons\.html">/);
  assert.match(lessonsPage, /<script type="application\/ld\+json">/);
});

test('proposed consent and privacy copy distinguish purposes and state data-flow limits', () => {
  assert.ok(consentScript.includes('If this feature is separately enabled, and you choose it, supported campaign details from the link you followed may be stored in this browser session and passed to the paid Jotform form.'));
  assert.ok(consentScript.includes('This choice is optional and is not required to book.'));
  assert.match(consentScript, /not independent proof or an audit record of consent/);
  assert.match(consentScript, /Google Ads click identifiers are a separate optional choice/);
  assert.match(consentScript, /Google Analytics may receive the page URL, including campaign parameters such as UTMs/);
  assert.match(consentScript, /Google Ads click identifiers are removed from that analytics URL/);
  assert.match(consentScript, /does not enable the separate booking-source handoff to Jotform/);
  assert.match(privacyPolicy, /GA4 may also receive the page URL, including campaign parameters such as UTMs/);
  assert.match(privacyPolicy, /Google Ads click identifiers are removed from this analytics URL/);
  assert.match(privacyPolicy, /Withdrawing analytics stops future GA4 measurement/);
  assert.match(privacyPolicy, /Analytics, optional booking-source analysis and advertising identifiers are separate choices/);
  assert.match(privacyPolicy, /A link click is not a booking, form submission or payment/);
  assert.match(privacyPolicy, /does not send campaign values to Stripe/);
  assert.match(privacyPolicy, /do not delete information already sent to Google, submitted to Jotform or held by Stripe/);
  assert.match(privacyPolicy, /international transfers may vary/);
  assert.match(privacyPolicy, /CONTROLLER DECISION RECORDED: 10 December 2026/);
});

test('advertising identifier choice grants ad storage only, not user-data or personalization', async () => {
  const p = await page({ consent: null });
  p.w.openCookieSettings();
  p.w.document.getElementById('advertising-toggle').checked = true;
  p.w.saveCookiePreferences();
  const consentUpdate = p.consentUpdates.at(-1);
  assert.equal(consentUpdate.ad_storage, 'granted');
  assert.equal(consentUpdate.ad_user_data, 'denied');
  assert.equal(consentUpdate.ad_personalization, 'denied');
  p.w.close();
});

test('withdrawing advertising consent clears stored click identifiers when attribution capture is disabled', async () => {
  const p = await page({
    enabled: false,
    consent: {
      consentVersion: 1,
      timestamp: '2026-12-10T07:00:00.000Z',
      analytics: false,
      bookingSourceAnalysis: true,
      bookingSourceChoiceMade: true,
      advertising: true,
      advertisingChoiceMade: true,
    },
    stored: JSON.stringify({
      first: { utm_source: 'google', gclid: 'SYNTHETICCLICK123' },
      latest: { utm_source: 'google', gclid: 'SYNTHETICCLICK123' },
    }),
  });
  p.w.openCookieSettings();
  p.w.document.getElementById('advertising-toggle').checked = false;
  p.w.saveCookiePreferences();
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  assert.equal(interact(p).searchParams.has('gclid'), false);
  p.w.close();
});

test('GA4 interaction events are not queued before analytics consent or after withdrawal', async () => {
  const p = await page({ consent: null });
  p.link.dispatchEvent(new p.w.Event('click', { bubbles: true }));
  assert.equal(p.events.length, 0);

  p.w.acceptAllCookies();
  p.link.dispatchEvent(new p.w.Event('click', { bubbles: true }));
  assert.ok(p.events.length > 0);
  const consentedEventCount = p.events.length;

  p.w.rejectAllCookies();
  p.link.dispatchEvent(new p.w.Event('click', { bubbles: true }));
  assert.equal(p.events.length, consentedEventCount);
  p.w.close();
});

test('attribution module loads only through the disabled-by-default feature gate', () => {
  const root = new URL('../../', import.meta.url);
  const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: root, encoding: 'utf8' }).trim().split('\n');
  for (const path of pages) {
    const html = readFileSync(new URL(path, root), 'utf8');
    const moduleIndex = html.indexOf('<script type="module" src="/assets/js/attribution-source.mjs"></script>');
    assert.equal(moduleIndex, -1, path);
  }
  assert.match(mainSource, /var BOOKING_ATTRIBUTION_ENABLED = false;/);
  assert.match(mainSource, /BOOKING_ATTRIBUTION_ENABLED\s*\?\s*import\('\/assets\/js\/attribution-source\.mjs'\)/);
});

function interact(p, event = 'mousedown') {
  const options = { bubbles: true, cancelable: true };
  p.link.dispatchEvent(event === 'keydown'
    ? new p.w.KeyboardEvent(event, { ...options, key: 'Enter' })
    : new p.w.Event(event, options));
  return new URL(p.link.href);
}

test('supplied campaign values reach only the paid booking link for each platform', async () => {
  for (const [source, medium] of [['google', 'cpc'], ['tiktok', 'paid_social'], ['instagram', 'social'],
    ['facebook', 'social'], ['youtube', 'video'], ['google', 'organic']]) {
    const campaign = 'Summer + voices & singers';
    const query = new URLSearchParams({ utm_source: source, utm_medium: medium, utm_campaign: campaign,
      utm_content: 'A/B', utm_term: 'vocal coaching', utm_id: 'ID+42' });
    const p = await page({ search: '?' + query });
    const result = interact(p);
    assert.equal(result.origin + result.pathname, booking);
    for (const name of params) assert.equal(result.searchParams.get(name), query.get(name), name);
    for (const id of ids) assert.equal(result.searchParams.has(id), false);
    for (const name of ['general', 'professional']) {
      const link = p.w.document.getElementById(name);
      const original = link.href;
      link.dispatchEvent(new p.w.Event('touchstart', { bubbles: true }));
      assert.equal(link.href, original);
    }
    p.w.close();
  }
});

test('UTM values resembling email addresses or phone numbers are rejected', async () => {
  for (const search of [
    '?utm_source=google&utm_medium=cpc&utm_campaign=person%40example.com',
    '?utm_source=google&utm_medium=cpc&utm_term=%2B447700900123',
  ]) {
    const p = await page({ search });
    const result = interact(p);
    for (const name of params) assert.equal(result.searchParams.has(name), false, name);
    assert.equal(result.origin + result.pathname, booking);
    p.w.close();
  }
});

test('direct and missing source do not fabricate fields', async () => {
  const p = await page();
  const result = interact(p);
  for (const name of [...params, ...ids]) assert.equal(result.searchParams.has(name), false);
  p.w.close();
});

test('source classification separates paid, organic, social, referral, direct, and unknown', () => {
  assert.equal(attribution.classifySource({ gclid: 'SYNTHETICCLICK123' }).platform, 'google_ads');
  assert.equal(attribution.classifySource({ utm_source: 'google', utm_medium: 'cpc' }).platform, 'google_ads');
  assert.equal(attribution.classifySource({ utm_source: 'google', utm_medium: 'organic' }).platform, 'google_organic');
  assert.equal(attribution.classifySource({ utm_source: 'tiktok', utm_medium: 'paid_social' }).platform, 'tiktok');
  assert.equal(attribution.classifySource({ utm_source: 'instagram', utm_medium: 'social' }).platform, 'instagram');
  assert.equal(attribution.classifySource({ utm_source: 'facebook', utm_medium: 'social' }).platform, 'facebook');
  assert.equal(attribution.classifySource({ utm_source: 'youtube', utm_medium: 'video' }).platform, 'youtube');
  assert.equal(attribution.classifySource({}, 'https://www.google.com/search').platform, 'google_organic');
  assert.equal(attribution.classifySource({}, 'https://www.tiktok.com/').platform, 'tiktok');
  assert.equal(attribution.classifySource({}, 'https://www.instagram.com/').platform, 'instagram');
  assert.equal(attribution.classifySource({}, 'https://www.facebook.com/').platform, 'facebook');
  assert.equal(attribution.classifySource({}, 'https://www.youtube.com/').platform, 'youtube');
  assert.equal(attribution.classifySource({}, 'https://example.com/article').platform, 'referral');
  assert.equal(attribution.classifySource({}).platform, 'direct');
  assert.equal(attribution.classifySource({ utm_source: 'google' }).platform, 'unknown');
  assert.equal(attribution.classifySource({ utm_source: 'google', utm_medium: 'display' }).platform, 'unknown');
  assert.equal(attribution.classifySource({ utm_campaign: 'campaign' }).platform, 'unknown');
  assert.equal(attribution.classifySource({}, 'not a URL').platform, 'unknown');
  assert.equal(attribution.mergeBookingSource(null, {}, '', true).platform, 'unknown');
});

test('first source persists, latest replaces a campaign, and direct navigation retains latest', async () => {
  const first = await page({ search: '?utm_source=tiktok&utm_medium=social&utm_campaign=first' });
  const a = first.w.sessionStorage.getItem('singtheeasyway_attribution');
  const second = await page({ search: '?utm_source=google&utm_medium=organic', stored: a });
  let state = JSON.parse(second.w.sessionStorage.getItem('singtheeasyway_attribution'));
  assert.equal(state.first.utm_source, 'tiktok');
  assert.deepEqual(state.latest, { utm_source: 'google', utm_medium: 'organic' });
  const direct = await page({ stored: JSON.stringify(state) });
  const result = interact(direct, 'touchstart');
  assert.equal(result.searchParams.get('utm_source'), 'google');
  assert.equal(result.searchParams.has('utm_campaign'), false);
  state = JSON.parse(direct.w.sessionStorage.getItem('singtheeasyway_attribution'));
  assert.equal(state.first.utm_source, 'tiktok');
  first.w.close(); second.w.close(); direct.w.close();
});

test('duplicate parameters and invalid duplicates are rejected without mixing previous campaigns', async () => {
  const prior = JSON.stringify({ first: { utm_source: 'tiktok' }, latest: { utm_source: 'tiktok', utm_campaign: 'old' } });
  const p = await page({ search: '?utm_source=google&utm_source=&utm_campaign=new&utm_id=x&utm_id=y', stored: prior,
    href: booking + '?utm_source=old&utm_source=duplicate&other=keep' });
  const result = interact(p);
  assert.equal(result.searchParams.has('utm_source'), false);
  assert.equal(result.searchParams.has('utm_id'), false);
  assert.equal(result.searchParams.get('utm_campaign'), 'new');
  assert.equal(result.searchParams.get('other'), 'keep');
  p.w.close();
});

test('consent denial and withdrawal clear stored and decorated attribution', async () => {
  const p = await page({ search: '?utm_source=google&gclid=synthetic123456', consent: null });
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  assert.equal(interact(p).href, booking);
  p.w.acceptAllCookies();
  assert.equal(interact(p).searchParams.has('utm_source'), false);
  assert.equal(interact(p).searchParams.has('gclid'), false);
  p.w.openCookieSettings();
  p.w.document.getElementById('booking-source-toggle').checked = true;
  p.w.saveCookiePreferences();
  assert.equal(interact(p).searchParams.get('utm_source'), 'google');
  p.w.rejectAllCookies();
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  const rejected = new URL(p.link.href);
  assert.equal(rejected.origin + rejected.pathname, booking);
  assert.equal(rejected.searchParams.get('booking_source_consent'), 'denied');
  for (const name of [...params, ...ids]) assert.equal(rejected.searchParams.has(name), false);
  p.w.close();
});

test('withdrawal clears cached GA identifiers and rejects callbacks from before withdrawal', async () => {
  const gets = [];
  const p = await page({ gets, enabled: false });
  const initial = gets.slice();
  for (const request of initial) {
    if (request[2] === 'client_id') request[3]('1234567890.1700000000');
  }
  assert.equal(interact(p).searchParams.get('ga_client_id'), '1234567890.1700000000');
  p.w.rejectAllCookies();
  p.w.acceptAllCookies();
  for (const request of initial) {
    if (request[2] === 'client_id') request[3]('2222222222.1800000000');
  }
  assert.equal(interact(p).searchParams.has('ga_client_id'), false);
  p.w.close();
});

test('advertising identifiers require separate affirmative consent; duplicate IDs are not resolved from cookies', async () => {
  const query = '?utm_source=google&utm_medium=cpc&gclid=CLICKIDENTIFIER123&gbraid=GBRAIDVALUE12345&wbraid=WBRAIDVALUE12345';
  const p = await page({ search: query });
  for (const id of ids) assert.equal(interact(p).searchParams.has(id), false);
  p.w.close();
  const q = await page({ search: query });
  q.w.openCookieSettings();
  q.w.document.getElementById('advertising-toggle').checked = true;
  q.w.saveCookiePreferences();
  const result = interact(q, 'contextmenu');
  for (const id of ids) assert.equal(result.searchParams.get(id), new URLSearchParams(query).get(id));
  const saved = q.w.sessionStorage.getItem('singtheeasyway_attribution');
  const later = await page({ stored: saved, consent: { consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z',
    analytics: true, bookingSourceAnalysis: true, bookingSourceChoiceMade: true, advertising: true, advertisingChoiceMade: true } });
  later.w.sessionStorage.setItem('singtheeasyway_attribution', saved);
  for (const id of ids) assert.equal(interact(later).searchParams.get(id), new URLSearchParams(query).get(id));
  later.w.close();
  q.w.close();
  const r = await page({ search: '?gclid=FIRSTVALUE12345&gclid=SECONDVALUE12345' });
  r.w.openCookieSettings();
  r.w.document.getElementById('advertising-toggle').checked = true;
  r.w.saveCookiePreferences();
  r.w.document.cookie = '_gcl_aw=GCL.123.COOKIEVALUE12345;path=/';
  assert.equal(interact(r).searchParams.has('gclid'), false);
  r.w.close();
});

test('advertising consent works independently and withdrawal clears click IDs but not booking source', async () => {
  const freshChoice = await page({ search: '?gclid=CLICKIDENTIFIER123',
    consent: { analytics: false, bookingSourceAnalysis: false, advertising: false } });
  freshChoice.w.openCookieSettings();
  freshChoice.w.document.getElementById('advertising-toggle').checked = true;
  freshChoice.w.saveCookiePreferences();
  assert.equal(new URL(freshChoice.link.href).searchParams.get('gclid'), 'CLICKIDENTIFIER123');
  assert.equal(new URL(freshChoice.link.href).searchParams.get('ads_consent'), '1');
  assert.equal(new URL(freshChoice.link.href).searchParams.has('utm_source'), false);
  freshChoice.w.close();

  const noOtherConsent = await page({ search: '?utm_source=google&utm_medium=cpc&gclid=CLICKIDENTIFIER123',
    consent: { consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z', analytics: false,
      bookingSourceAnalysis: false, bookingSourceChoiceMade: true, advertising: true, advertisingChoiceMade: true } });
  const adsOnly = interact(noOtherConsent);
  assert.equal(adsOnly.searchParams.get('gclid'), 'CLICKIDENTIFIER123');
  assert.equal(adsOnly.searchParams.has('utm_source'), false);
  assert.equal(adsOnly.searchParams.get('ads_consent'), '1');
  noOtherConsent.w.close();

  const p = await page({ search: '?utm_source=google&utm_medium=cpc&gclid=CLICKIDENTIFIER123',
    consent: { consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z', analytics: false,
      bookingSourceAnalysis: true, bookingSourceChoiceMade: true, advertising: true, advertisingChoiceMade: true } });
  assert.equal(interact(p).searchParams.get('gclid'), 'CLICKIDENTIFIER123');
  p.w.openCookieSettings();
  p.w.document.getElementById('advertising-toggle').checked = false;
  p.w.saveCookiePreferences();
  const withdrawn = new URL(p.link.href);
  assert.equal(withdrawn.searchParams.has('gclid'), false);
  assert.equal(withdrawn.searchParams.has('ads_consent'), false);
  assert.equal(withdrawn.searchParams.get('utm_source'), 'google');
  const state = JSON.parse(p.w.sessionStorage.getItem('singtheeasyway_attribution'));
  assert.equal(state.latest.gclid, undefined);
  p.w.close();
});

test('legacy marketing consent does not grant advertising identifiers', async () => {
  const p = await page({ consent: { analytics: true, marketing: true },
    search: '?utm_source=google&gclid=CLICKIDENTIFIER123&gbraid=GBRAIDVALUE12345&wbraid=WBRAIDVALUE12345' });
  const result = interact(p);
  for (const id of [...ids, 'ads_consent']) assert.equal(result.searchParams.has(id), false);
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  p.w.close();
});

test('withdrawing advertising consent removes stored click identifiers', () => {
  const data = new Map([['singtheeasyway_attribution', JSON.stringify({
    first: { utm_source: 'google', gclid: 'CLICKIDENTIFIER123' },
    latest: { utm_source: 'google', gclid: 'CLICKIDENTIFIER123' },
  })]]);
  const storage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
  const state = attribution.initAttributionCapture({
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({
      consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z',
      bookingSourceAnalysis: true, bookingSourceChoiceMade: true, advertising: false,
    })) },
    window: { location: { search: '' } }, sessionStorage: storage,
  });
  assert.equal(state.first.gclid, undefined);
  assert.equal(state.latest.gclid, undefined);
  assert.equal(JSON.parse(data.get('singtheeasyway_attribution')).latest.gclid, undefined);

  data.set('singtheeasyway_attribution', JSON.stringify({
    first: { gclid: 'CLICKIDENTIFIER123' }, latest: { gclid: 'CLICKIDENTIFIER123' },
    platform: 'google_ads', medium: 'cpc', confidence: 'high',
  }));
  const anonymous = attribution.initAttributionCapture({
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({
      consentVersion: 1, timestamp: '2026-12-10T07:00:00.000Z',
      bookingSourceAnalysis: true, bookingSourceChoiceMade: true, advertising: false,
    })) },
    window: { location: { search: '' } }, sessionStorage: storage,
  });
  assert.equal(anonymous.platform, 'unknown');
});

test('keyboard and mobile interactions retain booking and paid click measurement', async () => {
  for (const type of ['touchstart', 'keydown', 'mousedown', 'contextmenu', 'click']) {
    const p = await page({ search: '?utm_source=instagram' });
    const url = interact(p, type);
    assert.equal(url.origin + url.pathname, booking);
    assert.equal(url.searchParams.get('utm_source'), 'instagram');
    if (type === 'click') assert.ok(p.events.some((event) => event[1] === 'paid_service_booking_click'));
    p.w.close();
  }
});

test('mobile menu remains accessible and booking works from its open navigation', async () => {
  const p = await page({ search: '?utm_source=tiktok' });
  const toggle = p.w.document.getElementById('mobileMenuToggle');
  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(interact(p, 'touchstart').searchParams.get('utm_source'), 'tiktok');
  interact(p, 'click');
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  p.w.close();
});

test('Consultation landing keeps the paid form separate from enquiry forms', () => {
  const root = new URL('../../', import.meta.url);
  const bookingPage = readFileSync(new URL('book-online.html', root), 'utf8');
  const contactPage = readFileSync(new URL('contact.html', root), 'utf8');
  const professionalPage = readFileSync(new URL('professional-services.html', root), 'utf8');

  assert.match(bookingPage, /<h2 id="consultation">Consultation<\/h2>/);
  assert.match(bookingPage, /href="https:\/\/pci\.jotform\.com\/form\/262622799830063" class="btn primary" data-booking-option="consultation">Request a Consultation/);
  assert.doesNotMatch(bookingPage, /href="https:\/\/form\.jotform\.com\/(?:263014255269052|263013855697062)"/);
  assert.match(contactPage, /https:\/\/form\.jotform\.com\/263014255269052/);
  assert.match(professionalPage, /https:\/\/form\.jotform\.com\/263013855697062/);
});
