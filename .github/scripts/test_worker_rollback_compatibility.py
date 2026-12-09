import subprocess
import unittest
from pathlib import Path


REPO = Path(__file__).resolve().parents[2]
BASELINE = "3b79abfd3db73149e6d6c058459e27bba9de5156"
APPROVED = "7a04e3c3918be68fc35454e5699b82d8472a9587"


class RollbackCompatibilityTests(unittest.TestCase):
    def test_historical_store_reclaims_stale_pending_and_masks_new_states(self):
        source = """
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';

async function load(ref) {
  const source = execFileSync('git', ['show', `${ref}:worker/src/dedupe.js`]);
  return import(`data:text/javascript;base64,${source.toString('base64')}`);
}
const old = await load(process.argv[1]);
const current = await load(process.argv[2]);
function sql() {
  const db = new DatabaseSync(':memory:');
  return {
    exec(query, ...params) {
      const statement = db.prepare(query);
      const rows = /^\\s*select/i.test(query)
        ? statement.all(...params)
        : (statement.run(...params), []);
      return { toArray: () => rows };
    },
  };
}
let now = 0;
const oldSql = sql();
const newSql = sql();
const legacy = new old.DedupeStore(oldSql, () => now);
const modern = new current.DedupeStore(newSql, () => now);
assert.deepEqual(legacy.claim('pending'), { claimed: true });
assert.deepEqual(modern.claim('pending'), { claimed: true });
now = current.PENDING_TTL_MS + 1;
assert.deepEqual(legacy.claim('pending'), { claimed: true });
assert.deepEqual(modern.claim('pending'), { claimed: false, state: 'delivery_uncertain' });
for (const state of ['dispatching', 'delivery_uncertain', 'refund_reconciliation_required']) {
  oldSql.exec('INSERT INTO dedupe (key, outcome, ts) VALUES (?, ?, ?)', state, state, now);
  assert.deepEqual(legacy.claim(state), { claimed: false, state });
}
"""
        result = subprocess.run(
            ["node", "--no-warnings", "--input-type=module", "-e", source, BASELINE, APPROVED],
            cwd=REPO, text=True, capture_output=True,
        )
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == "__main__":
    unittest.main()
