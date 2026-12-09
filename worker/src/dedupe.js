// Permanent, atomic dedupe keyed on the Jotform submission ID.
//
// A Durable Object (SQLite-backed) is used because it is single-threaded and
// its SQL is synchronous, so claim() is a true atomic put-if-absent. KV cannot
// do that. One object exists per dedupe key (submission ID, or an event key
// such as "<submission ID>:lead" or "<submission ID>:consultation").
//
// States: pending -> dispatching -> sent | delivery_uncertain
// Pending verification can also end in a terminal non-dispatch outcome.
// A later Stripe refund can mark a sent booking for manual reconciliation.
// Only the key, outcome, booking type and timestamp are stored. No personal data.

export const TERMINAL = [
  'sent',
  'delivery_uncertain',
  'no_consent',
  'needs_review',
  'consented_missing_identifiers',
  'refund_reconciliation_required',
];

// A stale pending claim may have been sent before a crash. It requires review
// rather than an automatic retry, which could create a duplicate event.
export const PENDING_TTL_MS = 2 * 60 * 1000;

export class DedupeStore {
  constructor(sql, now = () => Date.now()) {
    this.sql = sql;
    this.now = now;
    this.sql.exec('CREATE TABLE IF NOT EXISTS dedupe (key TEXT PRIMARY KEY, outcome TEXT NOT NULL, booking_type TEXT, ts INTEGER NOT NULL)');
  }

  row(key) {
    return this.sql.exec('SELECT outcome, ts FROM dedupe WHERE key = ?', key).toArray()[0] || null;
  }

  // Returns { claimed: true } or { claimed: false, state }.
  claim(key) {
    const existing = this.row(key);
    if (existing) {
      if (['pending', 'dispatching'].includes(existing.outcome) && this.now() - existing.ts > PENDING_TTL_MS) {
        this.sql.exec(
          "UPDATE dedupe SET outcome = 'delivery_uncertain', ts = ? WHERE key = ? AND outcome = ?",
          this.now(),
          key,
          existing.outcome,
        );
        return { claimed: false, state: 'delivery_uncertain' };
      }
      return { claimed: false, state: existing.outcome };
    }
    this.sql.exec("INSERT INTO dedupe (key, outcome, booking_type, ts) VALUES (?, 'pending', NULL, ?)", key, this.now());
    return { claimed: true };
  }

  prepareDispatch(key) {
    const existing = this.row(key);
    if (!existing || existing.outcome !== 'pending') {
      return { prepared: false, state: existing?.outcome || null };
    }
    if (this.now() - existing.ts > PENDING_TTL_MS) {
      this.sql.exec(
        "UPDATE dedupe SET outcome = 'delivery_uncertain', ts = ? WHERE key = ? AND outcome = 'pending'",
        this.now(),
        key,
      );
      return { prepared: false, state: 'delivery_uncertain' };
    }
    this.sql.exec(
      "UPDATE dedupe SET outcome = 'dispatching', ts = ? WHERE key = ? AND outcome = 'pending'",
      this.now(),
      key,
    );
    return this.row(key)?.outcome === 'dispatching'
      ? { prepared: true }
      : { prepared: false, state: this.row(key)?.outcome || null };
  }

  finalize(key, outcome, bookingType = null) {
    if (!TERMINAL.includes(outcome)) throw new Error('invalid outcome');
    this.sql.exec(
      "UPDATE dedupe SET outcome = ?, booking_type = ?, ts = ? WHERE key = ? AND outcome IN ('pending', 'dispatching')",
      outcome,
      bookingType,
      this.now(),
      key,
    );
    return { ok: this.row(key)?.outcome === outcome };
  }

  recordRefundForReconciliation(key) {
    const existing = this.row(key);
    if (!existing || existing.outcome !== 'sent') {
      return { recorded: false, state: existing?.outcome || null };
    }
    this.sql.exec(
      "UPDATE dedupe SET outcome = 'refund_reconciliation_required', ts = ? WHERE key = ? AND outcome = 'sent'",
      this.now(),
      key,
    );
    return { recorded: this.row(key)?.outcome === 'refund_reconciliation_required' };
  }
}

// Durable Object class (bound as SUBMISSION_DEDUPE in wrangler.toml).
export class SubmissionDedupe {
  constructor(state) {
    this.store = new DedupeStore(state.storage.sql);
  }

  async fetch(request) {
    const url = new URL(request.url);
    const body = await request.json();
    const key = String(body.key || '');
    let result;
    if (url.pathname === '/claim') result = this.store.claim(key);
    else if (url.pathname === '/prepare-dispatch') result = this.store.prepareDispatch(key);
    else if (url.pathname === '/finalize') result = this.store.finalize(key, body.outcome, body.booking_type || null);
    else if (url.pathname === '/refund-reconciliation') result = this.store.recordRefundForReconciliation(key);
    else return new Response('not found', { status: 404 });
    return Response.json(result);
  }
}

// Client used by the Worker.
export function dedupeClient(namespace) {
  const call = async (path, payload) => {
    const stub = namespace.get(namespace.idFromName(payload.key));
    const res = await stub.fetch('https://dedupe.internal' + path, { method: 'POST', body: JSON.stringify(payload) });
    return res.json();
  };
  return {
    claim: (key) => call('/claim', { key }),
    prepareDispatch: (key) => call('/prepare-dispatch', { key }),
    finalize: (key, outcome, booking_type) => call('/finalize', { key, outcome, booking_type }),
    recordRefundForReconciliation: (key) => call('/refund-reconciliation', { key }),
  };
}
