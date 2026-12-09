import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import * as attribution from '../js/attribution-source.mjs';

const require = createRequire(new URL('../../worker/package.json', import.meta.url));
const { JSDOM } = require('jsdom');
const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8')
  .replace("import('/assets/js/attribution-source.mjs')", 'Promise.resolve(window.testAttributionModule)');
const consentScript = readFileSync(new URL('../js/cookie-consent.js', import.meta.url), 'utf8');
const booking = 'https://pci.jotform.com/form/262622799830063';
const params = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];
const ids = ['gclid', 'gbraid', 'wbraid'];

async function page({ search = '', consent = { analytics: true, marketing: false }, stored, href = booking,
  enabled = true, gets = [] } = {}) {
  const dom = new JSDOM(`<head><script type="module" src="/assets/js/attribution-source.mjs"></script></head><body>
    <button id="mobileMenuToggle" aria-expanded="false">Menu</button>
    <nav id="mainNav"><a id="booking" href="${href}">Book</a></nav>
    <a id="general" href="https://form.jotform.com/263014255269052">General</a>
    <a id="professional" href="https://form.jotform.com/263013855697062">Professional</a></body>`, {
    url: 'https://singtheeasyway.com/book-online.html' + search,
    runScripts: 'outside-only',
  });
  const w = dom.window;
  const events = [];
  w.gtag = (...args) => {
    if (args[0] === 'event') events.push(args);
    if (args[0] === 'get') gets.push(args);
  };
  w.gaScriptLoaded = true;
  w.testAttributionModule = attribution;
  if (consent) w.document.cookie = 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify(consent)) + ';path=/';
  if (stored) w.sessionStorage.setItem('singtheeasyway_attribution', stored);
  w.eval(enabled ? main.replace('var BOOKING_ATTRIBUTION_ENABLED = false;', 'var BOOKING_ATTRIBUTION_ENABLED = true;') : main);
  w.eval(consentScript);
  await new Promise((resolve) => w.document.addEventListener('DOMContentLoaded', resolve, { once: true }));
  await Promise.resolve();
  return { w, link: w.document.getElementById('booking'), events };
}

test('new campaign handoff is disabled until the consent basis is approved', async () => {
  const p = await page({ enabled: false, search: '?utm_source=google&utm_campaign=search&gclid=synthetic123456' });
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  const result = interact(p);
  for (const name of [...params, ...ids]) assert.equal(result.searchParams.has(name), false);
  assert.equal(result.origin + result.pathname, booking);
  p.w.close();
});

test('eligible pages load the module before main; thank-you pages are untouched', () => {
  const root = new URL('../../', import.meta.url);
  const pages = execFileSync('git', ['ls-files', '*.html'], { cwd: root, encoding: 'utf8' }).trim().split('\n');
  for (const path of pages) {
    const html = readFileSync(new URL(path, root), 'utf8');
    const mainIndex = html.indexOf('<script src="/assets/js/main.js"></script>');
    if (mainIndex < 0) continue;
    const moduleIndex = html.indexOf('<script type="module" src="/assets/js/attribution-source.mjs"></script>');
    if (/(^|\/)(general-enquiry-thank-you|professional-enquiry-thank-you|thank-you)\.html$/.test(path)) {
      assert.equal(moduleIndex, -1, path);
    } else {
      assert.ok(moduleIndex >= 0 && moduleIndex < mainIndex, path);
    }
  }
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

test('direct and missing source do not fabricate fields', async () => {
  const p = await page();
  const result = interact(p);
  for (const name of [...params, ...ids]) assert.equal(result.searchParams.has(name), false);
  p.w.close();
});

test('ambiguous Google and incomplete campaign tags are not classified as organic or direct', () => {
  assert.equal(attribution.classifySource({ utm_source: 'google' }).platform, 'unknown');
  assert.equal(attribution.classifySource({ utm_source: 'google', utm_medium: 'display' }).platform, 'unknown');
  assert.equal(attribution.classifySource({ utm_campaign: 'campaign' }).platform, 'unknown');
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
  assert.equal(interact(p).searchParams.get('utm_source'), 'google');
  assert.equal(interact(p).searchParams.has('gclid'), false);
  p.w.rejectAllCookies();
  assert.equal(p.w.sessionStorage.getItem('singtheeasyway_attribution'), null);
  assert.equal(p.link.href, booking);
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

test('click identifiers require both consents; duplicate IDs are not resolved from cookies', async () => {
  const query = '?utm_source=google&utm_medium=cpc&gclid=CLICKIDENTIFIER123&gbraid=GBRAIDVALUE12345&wbraid=WBRAIDVALUE12345';
  const p = await page({ search: query });
  for (const id of ids) assert.equal(interact(p).searchParams.has(id), false);
  p.w.close();
  // The current UI never grants marketing; this exercises the existing gated branch only.
  const q = await page({ search: query });
  q.w.singTheEasyWayMarketingDenied = false;
  q.w.document.cookie = 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: true, marketing: true })) + ';path=/';
  const result = interact(q, 'contextmenu');
  for (const id of ids) assert.equal(result.searchParams.get(id), new URLSearchParams(query).get(id));
  const saved = q.w.sessionStorage.getItem('singtheeasyway_attribution');
  const later = await page({ stored: saved, consent: { analytics: true, marketing: true } });
  later.w.singTheEasyWayMarketingDenied = false;
  later.w.sessionStorage.setItem('singtheeasyway_attribution', saved);
  for (const id of ids) assert.equal(interact(later).searchParams.get(id), new URLSearchParams(query).get(id));
  later.w.close();
  q.w.close();
  const r = await page({ search: '?gclid=FIRSTVALUE12345&gclid=SECONDVALUE12345' });
  r.w.singTheEasyWayMarketingDenied = false;
  r.w.document.cookie = 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: true, marketing: true })) + ';path=/';
  r.w.document.cookie = '_gcl_aw=GCL.123.COOKIEVALUE12345;path=/';
  assert.equal(interact(r).searchParams.has('gclid'), false);
  r.w.close();
});

test('the current consent manager denies ad identifiers even with a stale marketing cookie', async () => {
  const p = await page({ consent: { analytics: true, marketing: true },
    search: '?utm_source=google&gclid=CLICKIDENTIFIER123&gbraid=GBRAIDVALUE12345&wbraid=WBRAIDVALUE12345' });
  const result = interact(p);
  for (const id of [...ids, 'ads_consent']) assert.equal(result.searchParams.has(id), false);
  const state = JSON.parse(p.w.sessionStorage.getItem('singtheeasyway_attribution'));
  for (const id of ids) assert.equal(state.latest[id], undefined);
  p.w.close();
});

test('withdrawing marketing consent removes stored click identifiers', () => {
  const data = new Map([['singtheeasyway_attribution', JSON.stringify({
    first: { utm_source: 'google', gclid: 'CLICKIDENTIFIER123' },
    latest: { utm_source: 'google', gclid: 'CLICKIDENTIFIER123' },
  })]]);
  const storage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
  const state = attribution.initAttributionCapture({
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: true, marketing: false })) },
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
    document: { cookie: 'SingTheEasyWay_Consent=' + encodeURIComponent(JSON.stringify({ analytics: true, marketing: false })) },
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
