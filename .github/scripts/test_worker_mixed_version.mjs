import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

import * as current from '../../worker/src/dedupe.js';

const historicalSource = execFileSync('git', [
  'show', '3b79abfd3db73149e6d6c058459e27bba9de5156:worker/src/dedupe.js',
]);
const historical = await import(`data:text/javascript;base64,${historicalSource.toString('base64')}`);

function sql() {
  const db = new DatabaseSync(':memory:');
  return {
    exec(query, ...params) {
      const statement = db.prepare(query);
      const rows = /^\s*select/i.test(query)
        ? statement.all(...params)
        : (statement.run(...params), []);
      return { toArray: () => rows };
    },
  };
}

function request(path, key) {
  return new Request(`https://dedupe.internal${path}`, {
    method: 'POST',
    body: JSON.stringify({ key }),
  });
}

test('mixed versions do not implement each other\'s dispatch and release routes', async () => {
  const storage = sql();
  const oldObject = new historical.SubmissionDedupe({ storage: { sql: storage } });
  const newObject = new current.SubmissionDedupe({ storage: { sql: storage } });
  const oldResponse = await oldObject.fetch(request('/prepare-dispatch', 'booking'));
  const newResponse = await newObject.fetch(request('/release', 'booking'));
  assert.equal(oldResponse.status, 404);
  assert.equal(newResponse.status, 404);
  await assert.rejects(oldResponse.json(), SyntaxError);
  await assert.rejects(newResponse.json(), SyntaxError);
});

test('concurrent modern claims admit only one caller', async () => {
  const object = new current.SubmissionDedupe({ storage: { sql: sql() } });
  const responses = await Promise.all([
    object.fetch(request('/claim', 'booking')),
    object.fetch(request('/claim', 'booking')),
  ]);
  const claims = await Promise.all(responses.map((response) => response.json()));
  assert.equal(claims.filter((claim) => claim.claimed).length, 1);
  assert.equal(claims.filter((claim) => claim.state === 'pending').length, 1);
});

test('a stale historical claim can overlap a modern prepared dispatch', () => {
  let now = 0;
  const storage = sql();
  const oldStore = new historical.DedupeStore(storage, () => now);
  const newStore = new current.DedupeStore(storage, () => now);
  assert.deepEqual(oldStore.claim('booking'), { claimed: true });
  assert.deepEqual(oldStore.claim('booking'), { claimed: false, state: 'pending' });

  now += historical.PENDING_TTL_MS + 1;
  // A modern caller receives this claim from the still-historical object.
  assert.deepEqual(oldStore.claim('booking'), { claimed: true });
  assert.deepEqual(newStore.prepareDispatch('booking'), { prepared: true });

  // The original historical caller already has permission to send and never
  // checks ownership again; the new caller is also prepared to send.
  assert.equal(newStore.row('booking').outcome, 'dispatching');
});

test('uncertain delivery remains held after a transition and historical rollback', () => {
  let now = 0;
  const storage = sql();
  const oldStore = new historical.DedupeStore(storage, () => now);
  const newStore = new current.DedupeStore(storage, () => now);
  assert.deepEqual(newStore.claim('booking'), { claimed: true });
  assert.deepEqual(newStore.prepareDispatch('booking'), { prepared: true });
  now += current.PENDING_TTL_MS + 1;
  assert.deepEqual(newStore.claim('booking'), { claimed: false, state: 'delivery_uncertain' });
  assert.deepEqual(oldStore.claim('booking'), { claimed: false, state: 'delivery_uncertain' });
  oldStore.release('booking');
  assert.deepEqual(newStore.claim('booking'), { claimed: false, state: 'delivery_uncertain' });
});

test('historical rollback can release a fresh pending claim and enable a new claim', () => {
  let now = 0;
  const storage = sql();
  const oldStore = new historical.DedupeStore(storage, () => now);
  const newStore = new current.DedupeStore(storage, () => now);
  assert.deepEqual(newStore.claim('booking'), { claimed: true });
  now += current.PENDING_TTL_MS + 1;
  assert.deepEqual(oldStore.claim('booking'), { claimed: true });
  assert.deepEqual(oldStore.release('booking'), { ok: true });
  assert.deepEqual(newStore.claim('booking'), { claimed: true });
});
