import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import fallback, { SubmissionDedupe } from './index.mjs';
import { DedupeStore, PENDING_TTL_MS, SubmissionDedupe as ApprovedDedupe, dedupeClient } from '../../worker/src/dedupe.js';
import { handleRequest } from '../../worker/src/index.js';
import { STRIPE_FAILURE } from '../../worker/src/stripe.js';
import { ENV, SID, fakeNamespace, mocks, submission, webhook as primaryWebhook } from '../../worker/test/helpers.js';

function database() {
  const db = new DatabaseSync(':memory:');
  const sql = {
    exec(query, ...params) {
      const statement = db.prepare(query);
      const rows = /^\s*select/i.test(query) ? statement.all(...params) : (statement.run(...params), []);
      return { toArray: () => rows };
    },
  };
  return { db, sql };
}

function webhook(fields = {}) {
  return new Request('https://worker.example/jotform?token=synthetic', {
    method: 'POST',
    body: new URLSearchParams({ submissionID: '123456789', formID: '262622799830063', ...fields }),
  });
}

const noBindings = new Proxy({}, {
  get() {
    throw new Error('fallback must not access runtime bindings');
  },
});

async function assertPaused(request) {
  const response = await fallback.fetch(request, noBindings);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(await response.json(), { status: 'conversion_delivery_paused' });
  assert.equal(request.bodyUsed, false);
}

test('fallback retains the approved Durable Object class and leaves existing states untouched', async () => {
  assert.equal(SubmissionDedupe, ApprovedDedupe);
  const { db, sql } = database();
  try {
    let now = 0;
    const store = new DedupeStore(sql, () => now);
    for (const key of ['pending', 'stale-owner', 'uncertain', 'refund', 'already-sent']) {
      assert.deepEqual(store.claim(key), { claimed: true });
    }
    for (const key of ['stale-owner', 'uncertain', 'refund', 'already-sent']) {
      assert.deepEqual(store.prepareDispatch(key), { prepared: true });
    }
    assert.equal(store.finalize('uncertain', 'delivery_uncertain', 'consultation').ok, true);
    for (const key of ['refund', 'already-sent']) {
      assert.equal(store.finalize(key, 'sent', 'consultation').ok, true);
    }
    assert.equal(store.recordRefundForReconciliation('refund').recorded, true);
    now = PENDING_TTL_MS + 1;
    const before = db.prepare('SELECT * FROM dedupe ORDER BY key').all();
    for (const key of ['pending', 'stale-owner', 'uncertain', 'refund', 'already-sent', 'already-sent']) {
      await assertPaused(webhook({ submissionID: key }));
    }
    assert.deepEqual(db.prepare('SELECT * FROM dedupe ORDER BY key').all(), before);
    assert.deepEqual(store.claim('pending'), { claimed: false, state: 'delivery_uncertain' });
    assert.deepEqual(store.claim('uncertain'), { claimed: false, state: 'delivery_uncertain' });
    assert.deepEqual(store.claim('stale-owner'), { claimed: false, state: 'delivery_uncertain' });
  } finally {
    db.close();
  }
});

test('refund, missing Stripe verification and denied consent never reach external services', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = () => { throw new Error('fallback must not dispatch external requests'); };
  try {
    for (const fields of [
      { payment_status: 'refunded' },
      { stripe_verification: 'missing' },
      { analytics_consent: '0' },
    ]) {
      await assertPaused(webhook(fields));
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('concurrent duplicate requests remain paused without touching bindings', async () => {
  await Promise.all(Array.from({ length: 10 }, () => assertPaused(webhook())));
});

test('other paths and non-POST requests fail without processing', async () => {
  assert.equal((await fallback.fetch(new Request('https://worker.example/other'), noBindings)).status, 404);
  assert.equal((await fallback.fetch(new Request('https://worker.example/jotform'), noBindings)).status, 405);
});

test('a refused delivery is not retained; independently retained synthetic records can be recovered without duplicates', async () => {
  const record = submission();
  const ns = fakeNamespace();
  const m = mocks(record);
  const deps = { fetch: m.fetch, dedupe: dedupeClient(ns), verifyStripeSettlementAndRefund: async () => true };
  await assertPaused(primaryWebhook());
  assert.equal(ns.count(), 0);
  assert.equal(m.calls.ga.length + m.calls.jotform, 0);

  // The fake Jotform record is assumed to exist independently of the fallback.
  assert.equal(record.id, SID);
  assert.equal((await (await handleRequest(primaryWebhook(), ENV, deps)).json()).status, 'sent');
  assert.equal((await (await handleRequest(primaryWebhook(), ENV, deps)).json()).status, 'duplicate');
  assert.deepEqual(m.calls.ga.map((payload) => payload.events[0].name), [
    'booking_complete', 'consultation_booking_complete', 'generate_lead',
  ]);
});

test('an uncertain send remains fenced through a fallback pause and restored Worker', async () => {
  const ns = fakeNamespace();
  const m = mocks(submission(), { ga: 500 });
  const deps = { fetch: m.fetch, dedupe: dedupeClient(ns), verifyStripeSettlementAndRefund: async () => true };
  assert.equal((await (await handleRequest(primaryWebhook(), ENV, deps)).json()).status, 'delivery_uncertain');
  assert.equal(m.calls.ga.length, 1);
  await assertPaused(primaryWebhook());
  assert.equal((await (await handleRequest(primaryWebhook(), ENV, deps)).json()).status, 'delivery_uncertain');
  assert.equal(m.calls.ga.length, 1);
});

test('an in-flight claim is held, then becomes uncertain rather than redispatched', async () => {
  const originalNow = Date.now;
  let now = originalNow();
  Date.now = () => now;
  try {
    const ns = fakeNamespace();
    const dedupe = dedupeClient(ns);
    const m = mocks(submission());
    const deps = { fetch: m.fetch, dedupe, verifyStripeSettlementAndRefund: async () => true };
    assert.deepEqual(await dedupe.claim(SID), { claimed: true });
    assert.deepEqual(await dedupe.prepareDispatch(SID), { prepared: true });
    await assertPaused(primaryWebhook());
    assert.equal((await (await handleRequest(primaryWebhook(), ENV, deps)).json()).status, 'in_progress');
    now += PENDING_TTL_MS + 1;
    assert.equal((await (await handleRequest(primaryWebhook(), ENV, deps)).json()).status, 'delivery_uncertain');
    assert.equal(m.calls.ga.length, 0);
  } finally {
    Date.now = originalNow;
  }
});

test('restored processing continues to reject refunded and consent-denied bookings', async () => {
  const denied = submission({ answers: { 5: { name: 'analytics_consent', answer: '0' } } });
  for (const [record, verifier, status] of [
    [submission(), async () => STRIPE_FAILURE.REFUNDED, STRIPE_FAILURE.REFUNDED],
    [denied, async () => true, 'no_consent'],
  ]) {
    const ns = fakeNamespace();
    const m = mocks(record);
    await assertPaused(primaryWebhook());
    const deps = { fetch: m.fetch, dedupe: dedupeClient(ns), verifyStripeSettlementAndRefund: verifier };
    assert.equal((await (await handleRequest(primaryWebhook(), ENV, deps)).json()).status, status);
    assert.equal(m.calls.ga.length, 0);
  }
});
